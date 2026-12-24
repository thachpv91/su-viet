import {createHash} from 'node:crypto'

export const norm = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
  .replaceAll('đ','d').replace(/[^\p{L}\d]+/gu,' ').trim()
const fingerprint = s => createHash('sha256').update(s).digest('hex').slice(0,12)
const sensitive = /chiến|trận|khởi nghĩa|biên giới|chủ quyền|xâm lược|thương vong|kháng |quân sự/i
export function discover(records, catalog=[], profiles=[], articles=[]) {
  return [...discoverLeads(records,catalog,profiles,articles),...contributions(records,articles)]
}

export function discoverLeads(records, catalog=[], profiles=[], articles=[]) {
  const vn=records.filter(r=>r.country===0 && r.status!=='draft')
  const index=new Map(vn.map(r=>[r.id,r]))
  const people=new Set(vn.filter(r=>['Nhân vật','Vua'].includes(r.type)).map(r=>norm(r.title)))
  const tasks=new Map()
  function suggest(title,type,kind,reason,source,start,links=[]) {
    const name=norm(title)
    if(!name || (type==='Nhân vật' && people.has(name))) return
    if(vn.some(r=>r.type===type && norm(r.title)===name &&
       (start==null || start===r.start || type==='Nhân vật'))) return
    const id='new-'+fingerprint([type,name,type==='Nhân vật'?'':start].join('|'))
    if(!tasks.has(id)) tasks.set(id,{id,title,type,kind,reason,start,related:[],leads:[],
      difficulty:kind==='coverage'||sensitive.test(title)?'khó':'vừa'})
    const task=tasks.get(id)
    if(source!=null && !task.related.includes(source)) task.related.push(source)
    for(const s of links) if(s.url?.startsWith('https://') && !task.leads.includes(s.url)) task.leads.push(s.url)
  }
  for(const r of vn) for(const w of [r.work,...r.undatedWorks??[]]) {
    if(!w || w.authorId!=null || !w.author || /khuyết danh|dân gian|nhiều tác giả/i.test(w.author)) continue
    for(const name of w.author.replace(/\s*\([^)]*\)/g,'').split(/ và |, |; /))
      suggest(name,'Nhân vật','author','Tác giả chưa khớp tên hồ sơ nhân vật hoặc vua',r.id,null,r.sources)
  }
  for(const r of catalog) {
    if(!r.title || !r.type || !Number.isInteger(r.start) || (r.country??0)!==0) continue
    suggest(r.title,r.type,'catalog','Mục trong danh mục đối chiếu chưa khớp tên, loại và năm',null,r.start,r.sources)
  }
  // A date in prose is a research lead, never an automatically dated event.
  for(const a of articles) {
    if(!index.has(a.recordId)) continue
    for(const section of a.sections) for(const block of section.blocks??[]) {
      if(!block.refs?.length || !block.text) continue
      for(const m of block.text.matchAll(/(?:^|[.!?]\s+)Năm (\d{3,4})\b[^.!?]*/gu)) {
        const year=Number(m[1])
        if(vn.some(r=>r.type==='Sự kiện' && r.start===year)) continue
        const links=a.sources.filter(s=>block.refs.includes(s.id))
        if(!links.length) continue
        suggest('Tra cứu mốc '+year,'Sự kiện','date','Có năm trong bài chi tiết nhưng chưa có thẻ sự kiện cùng năm',a.recordId,year,links)
        const t=[...tasks.values()].find(t=>t.kind==='date' && t.start===year)
        if(t) {
          t.difficulty='khó'
          ;(t.context??=[]).push({recordId:a.recordId,section:section.title,excerpt:m[0].trim().slice(0,250)})
        }
      }
    }
  }
  const names=new Map()
  for(const r of [...vn,...profiles]) {
    if(!index.has(r.id)) continue
    for(const [name] of (r.text??r.summary??'').matchAll(/(?<!\p{L})(?:Nguyễn|Trần|Lê|Phạm|Đặng|Phan|Võ|Vũ|Đinh|Bùi|Hoàng|Đỗ|Trương|Ngô|Hồ|Lý)(?: \p{Lu}\p{Ll}+){2,3}(?!\p{L})/gu)) {
      if(!names.has(name)) names.set(name,new Set())
      names.get(name).add(r.id)
    }
  }
  for(const [name,ids] of names) if(ids.size>=2)
    for(const id of ids) suggest(name,'Nhân vật','mention','Tên lặp trong nhiều bài, kiểm tra tên khác và chức danh',id,null,index.get(id).sources)
  for(const p of vn.filter(r=>r.type==='Giai đoạn' && r.end-r.start>=20)) {
    for(const type of ['Sự kiện','Nhân vật','Văn học','Văn hóa','Nghệ thuật']) {
      if(vn.some(r=>r.type===type && r.start>=p.start && r.start<p.end)) continue
      if(type==='Văn học' && (p.undatedWorks?.length || p.end<=0)) continue
      suggest(p.title+' · '+type,type,'coverage',
        'Chưa có mốc riêng trong khoảng ['+p.start+', '+p.end+'). Tìm tư liệu phù hợp, có thể không có mốc đủ căn cứ.',p.id,p.start,p.sources)
    }
  }
  for(const task of tasks.values()) if(task.type==='Nhân vật') {
    task.checkAliases=vn.filter(r=>norm(r.title).includes(norm(task.title)) ||
      (['Vua','Nhân vật'].includes(r.type) && task.related.includes(r.id))).map(r=>r.id)
  }
  return [...tasks.values()]
}

// Mirror the per-entry labels and period boundaries in src/contribute.js.
// A timeline record and its long-form article have independent statuses.
export function contributions(records,articles) {
  const rows=records.filter(r=>r.status!=='draft').sort((a,b)=>a.start-b.start)
  const published=new Set(articles.filter(a=>a.status==='published').map(a=>a.recordId))
  const drafts=new Set(articles.filter(a=>a.status==='draft').map(a=>a.recordId))
  const labels=['Việt Nam','Thế giới chung','Trung Quốc','Nhật Bản','Anh']
  const tasks=[]
  for(const [country,line] of labels.entries()) {
    const local=rows.filter(r=>r.country===country)
    const periods=local.filter(r=>r.type==='Giai đoạn')
    for(const r of local) {
      if(published.has(r.id)) continue
      const overview=r.type==='Giai đoạn'
      const period=overview?r:(r.closesPeriod && periods.find(p=>p.end===r.start)) ||
        periods.findLast(p=>p.start<=r.start && p.end>=r.start)
      const kind=drafts.has(r.id)?'draft':!r.summary?.trim()?'summary':overview?'overview':'detail'
      const reason={draft:'Đối chiếu nguồn bản nháp',summary:'Viết tóm tắt',
        overview:'Viết tổng quan',detail:'Bổ sung chi tiết'}[kind]
      tasks.push({id:r.id,title:r.title,start:r.start,type:r.type,revision:r.revision,
        country,line,period:period?.title??'Chưa xếp thời kỳ',periodId:period?.id??null,
        kind,reason,recordStatus:r.status,group:'contribute',
        difficulty:sensitive.test(r.title+' '+r.summary)?'khó':
          kind==='overview'||kind==='draft'||!(r.sources?.length>=2)?'vừa':'dễ'})
    }
  }
  return tasks
}

export function overlaps(left,right) {
  const hits=[]
  for(const a of left) for(const b of right) {
    const sameId=Number.isInteger(a.id)&&a.id===b.id
    const sameName=a.title && b.title && norm(a.title)===norm(b.title)
    const tokens=s=>new Set(norm(s??'').split(' ').filter(Boolean))
    const x=tokens(a.summary),y=tokens(b.summary)
    const similarity=[...x].filter(t=>y.has(t)).length/new Set([...x,...y]).size
    if(sameId || sameName || (x.size>=10 && similarity>=0.75))
      hits.push({id:a.id,otherId:b.id,reason:sameId?'ID':sameName?'Tên':'Tóm tắt gần giống'})
  }
  return hits
}
