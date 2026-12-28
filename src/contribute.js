// The checklist uses the same in-memory records as the timeline.
let contributionDialog
function showContributions(){
 if(!contributionDialog)contributionDialog=createContributionDialog(pack.records,names,eraList)
 const page=contributionDialog
 page.querySelector('#backToTimeline').textContent=tocOpen()?'← Mục lục':'← Dòng thời gian'
 const tocTop=tocDialog.scrollTop
 const fit=()=>page.style.top=timelineHeader.getBoundingClientRect().bottom+'px'
 const resize=new ResizeObserver(fit)
 fit()
 resize.observe(timelineHeader)
 $('workspace').inert=$('signature').inert=true
 function leave(){
  resize.disconnect()
  timelineHeader.removeEventListener('click',leave,true)
  document.removeEventListener('keydown',escape,true)
  $('workspace').inert=$('signature').inert=tocOpen()
  page.close()
  if(tocOpen()){
   tocDialog.querySelector('.join').focus({preventScroll:true})
   tocDialog.scrollTop=tocTop
  }else $('contribute').focus()
 }
 function escape(e){
  if(e.key==='Escape'&&!modal.open){e.stopPropagation();leave()}
 }
 page.leave=leave
 timelineHeader.addEventListener('click',leave,true)
 document.addEventListener('keydown',escape,true)
 page.show()
}
// Xếp các mốc của một dòng vào thời kỳ. Mục lục và trang đóng góp dùng chung.
function periodGroups(rows){
 const periods=rows.filter(r=>r.type==='Giai đoạn').map(period=>({period,items:[period]}))
 const rest=[]
 for(const r of rows.filter(r=>r.type!=='Giai đoạn')){
  const g=(r.closesPeriod&&periods.find(g=>g.period.end===r.start))||periods.findLast(g=>g.period.start<=r.start&&g.period.end>=r.start)
  if(g)g.items.push(r);else rest.push(r)
 }
 if(rest.length)periods.push({period:{title:'Chưa xếp thời kỳ'},items:rest})
 return periods
}
function createContributionDialog(input,labels,eras){
 const records=input.filter(r=>r.status!=='draft').sort((a,b)=>a.start-b.start)
 const host=document.createElement('div')
 document.body.append(host)
 const root=host.attachShadow({mode:'open'})
 const style=document.createElement('style')
 style.textContent=CONTRIBUTE_STYLE
 const dialog=document.createElement('dialog')
 dialog.setAttribute('aria-labelledby','contributeTitle')
 dialog.innerHTML=`<header><button autofocus id="backToTimeline">← Dòng thời gian</button></header>
<main>
<h1 id="contributeTitle">Cùng đóng góp</h1>
<p>Chọn một thời kỳ để xem các mốc đã có, tìm bài cần viết hoặc giúp đối chiếu bản nháp.</p>
<div class="totals"><button data-to="#vnTitle" id="vnTotal"><strong>Lịch sử Việt Nam</strong></button><button data-to="#worldTitle" id="worldTotal"><strong>Lịch sử thế giới</strong></button></div>
<div class="legend"><span><i class="done"></i>Đã duyệt</span><span><i class="partial"></i>Bản nháp</span><span><i></i>Mới có tóm tắt</span></div>
<h2 id="vnTitle">Lịch sử Việt Nam</h2>
<div class="list" id="vn"></div>
<h2 id="worldTitle">Lịch sử thế giới</h2>
<div class="list" id="world"></div>
<details id="new-line"><summary>＋ Đề xuất thêm quốc gia</summary>
<p>Đề xuất cách phân kỳ và một vài mốc tiêu biểu kèm nguồn qua Pull Request.</p>
<input id="nation" aria-label="Tên quốc gia" placeholder="Tên quốc gia" maxlength="80"><div id="proposal"></div></details>
<footer>Mỗi thanh cho biết bao nhiêu mốc đã có bài đọc riêng: xanh lá là bài đã duyệt, vàng là bản nháp cần đối chiếu nguồn, xám là mốc mới có tóm tắt. Không phải mốc nào cũng cần bài riêng, một số mốc chỉ cần tóm tắt hoặc liên kết.<p>Đóng góp qua <a href="https://github.com/thachpv91/su-viet/blob/main/CONTRIBUTING.md" target="_blank" rel="noopener">hướng dẫn Pull Request</a>. Các ô trạng thái được điền tự động từ dữ liệu.</p></footer>
</main>
`
 root.append(style,dialog)
 dialog.querySelector('#backToTimeline').onclick=()=>dialog.leave()
 dialog.querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>dialog.querySelector(b.dataset.to).scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}))
 const names=labels.slice()
 names[1]='Thế giới chung'
 const $=s=>dialog.querySelector(s)
 function el(tag,text,cls){
  const n=document.createElement(tag)
  if(text)n.textContent=text
  if(cls)n.className=cls
  return n
 }
 const year=n=>n<0?-n+' TCN':String(n)
 const approved=r=>r.article?.status==='published'
 dialog.addEventListener('keydown',e=>e.stopPropagation())
 // Đếm mốc theo tình trạng bài đọc; thanh và chữ cùng lấy từ đây để luôn khớp nhau.
 function tally(rows){
  const done=rows.filter(approved).length
  const drafts=rows.filter(r=>r.hasArticleDraft&&!approved(r)).length
  const missing=rows.filter(r=>!r.article&&!r.hasArticleDraft&&!r.summary?.trim()).length
  return {done,drafts,missing,all:rows.length}
 }
 function meter({done,drafts,all}){
  const bar=el('span',null,'meter')
  bar.setAttribute('aria-hidden','true')
  for(const [n,cls] of [[done,'done'],[drafts,'partial']])if(n){
   const part=el('i',null,cls)
   part.style.width=n/all*100+'%'
   bar.append(part)
  }
  return bar
 }
 function counts({done,drafts,missing,all}){
  const text=el('span',null,'counts'),parts=[]
  if(done)parts.push(el('b',done+' đã duyệt','done'))
  if(drafts)parts.push(el('b',drafts+' bản nháp','partial'))
  if(missing)parts.push(el('b',missing+' thiếu tóm tắt'))
  if(!done&&!drafts)parts.unshift('Chưa có bài đọc')
  parts.forEach((part,i)=>text.append(i?' · ':'',part))
  text.append((done||drafts?' / ':' · ')+all+'\u00a0mốc')
  return text
 }
 function groupLine(title,range,rows){
  const n=tally(rows),item=el('summary'),name=el('span',title)
  if(range)name.append(el('span',range,'years'))
  item.append(name,counts(n),meter(n))
  return item
 }
 function entryLine(title,info,r){
  const {done,drafts,missing}=tally([r]),stage=done?'done':drafts?'partial':''
  const item=el('div',null,'entry'),name=el('span'),status=el('span',null,'status')
  name.append(title,el('small',info))
  status.append(el('b',done?'Đã duyệt':drafts?'Bản nháp':missing?'Thiếu tóm tắt':'Có tóm tắt',stage))
  if(!done)status.append(el('small',drafts?'Đối chiếu nguồn':missing?'Viết tóm tắt':r.type==='Giai đoạn'?'Viết tổng quan':'Bổ sung chi tiết'))
  item.append(el('i',null,stage),name,status)
  return item
 }
 function actions(title){
  const bar=el('div',null,'actions'),copy=el('button','Sao chép mẫu PR'),link=el('a','Mở Pull Request ↗')
  link.href='https://github.com/thachpv91/su-viet/compare';link.target='_blank';link.rel='noopener'
  copy.onclick=async()=>{
   const text=[title,'Mốc và nội dung đề xuất: ','Lý do: ','| ID và thay đổi | Nguồn, URL, trang hoặc mục | Căn cứ trực tiếp | Đối chiếu độc lập | Điểm chưa rõ |','|---|---|---|---|---|','| | | | | |','Quyền sử dụng tư liệu: ','Phần AI hỗ trợ và phần chưa kiểm chứng: ','Kết luận đề xuất và lý do: '].join('\n')
   try{await navigator.clipboard.writeText(text);copy.textContent='Đã sao chép ✓'}
   catch{const t=bar.querySelector('textarea')||el('textarea');bar.append(t);t.value=text;t.select()}
  }
  bar.append(copy,link);return bar
 }
 function group(country,rows,root){
  const periods=periodGroups(rows)
  // Việt Nam gom theo đúng các nhóm trên thanh dòng thời gian; nhóm chỉ có một thời kỳ thì hiện thẳng thời kỳ đó.
  const eraOf=p=>p.id==null?-1:eras.findLastIndex(([,from])=>from<=p.start)
  const boxes=new Map()
  function boxFor(period){
   const mates=country?[]:periods.filter(g=>eraOf(g.period)===eraOf(period))
   if(mates.length<2)return root
   const n=eraOf(period)
   if(!boxes.has(n)){
    const d=el('details',null,'era'),box=el('div',null,'periods')
    const from=mates[0].period.start,to=mates.at(-1).period.end
    d.append(groupLine(eras[n][0],[/^\d+–\d+$/.test(eras[n][0])?'':year(from)+' – '+year(to),mates.length+'\u00a0thời\u00a0kỳ'].filter(Boolean).join(' · '),mates.flatMap(g=>g.items)),box)
    root.append(d);boxes.set(n,box)
   }
   return boxes.get(n)
  }
  for(const {period,items} of periods){
   const d=el('details',null,'period'),box=el('div',null,'inside')
   d.id='period-'+(period.id??'other-'+country)
   const range=period.id==null?'':year(period.start)+' – '+year(period.end)
   d.append(groupLine(period.title,range,items),box)
   for(const r of items){
    const label=r===period?'Tổng quan · '+r.title:r.title
    const title=el('button',label)
    if(r.article)title.onclick=()=>{dialog.leave();openReader(r.id)}
    const entry=entryLine(title,'#'+r.id+' · '+(r===period?r.type:year(r.start)+' · '+r.type),r)
    entry.id='moc-'+r.id
    box.append(entry)
    if(!r.article){
     const text=el('p',r.summary,'summaryText')
     text.hidden=true
     title.setAttribute('aria-expanded','false')
     title.onclick=()=>{text.hidden=!text.hidden;title.setAttribute('aria-expanded',String(!text.hidden))}
     box.append(text)
    }
   }
   box.append(actions(names[country]+' · '+period.title));boxFor(period).append(d)
  }
 }
 function renderLists(){
 $('#vn').replaceChildren();$('#world').replaceChildren()
 for(const [id,rows] of [['#vnTotal',records.filter(r=>!r.country)],['#worldTotal',records.filter(r=>r.country)]]){
  const n=tally(rows)
  $(id).append(meter(n),counts(n))
 }
 group(0,records.filter(r=>!r.country),$('#vn'))
 for(const n of [...new Set(records.map(r=>r.country))].sort().filter(Boolean)){
  const rows=records.filter(r=>r.country===n)
  const d=el('details'),inside=el('div',null,'inside')
  d.id='dong-'+n;d.append(groupLine(names[n],'',rows),inside)
  group(n,rows,inside)
  inside.append(actions('Thêm mốc · '+names[n]));$('#world').append(d)
 }
 }
 renderLists()
 const clean=s=>s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d')
 $('#nation').oninput=()=>{
  const v=$('#nation').value.trim(),n=names.findIndex(t=>clean(t)===clean(v)),box=$('#proposal')
  box.replaceChildren()
  if(!v)return
  if(n<0)box.append(actions('Đề xuất quốc gia mới · '+v))
  else{
   const a=el('button','Đã có '+names[n]+'. Xem danh sách')
   a.onclick=()=>{
    const target=n?$('#dong-'+n):$('#vn')
    if(n)target.open=true
    target.scrollIntoView({block:'center'})
   }
   box.append(a)
  }
 }
 return dialog
}
