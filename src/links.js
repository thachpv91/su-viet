// Liên kết do build tìm từ nội dung bài (src/links-build.mjs), cộng tác giả và quan hệ đã khai báo.
// Nhãn chỉ nói thứ tự thời gian hoặc loại mục, không khẳng định nguyên nhân hay hệ quả.
const linkTypes={Vua:'Nhân vật','Nhân vật':'Nhân vật','Văn học':'Tác phẩm','Văn hóa':'Văn hóa','Nghệ thuật':'Nghệ thuật'}
const linkLabel=(e,other)=>linkTypes[other.type]||(other.a===e.a?'Cùng năm':other.a<e.a?'Trước đó':'Tiếp theo')
function linksOf(e){
 const found=new Map()
 const add=(id,label,extra={})=>{if(db[id]&&id!==e.id&&!found.has(id))found.set(id,{id,label:label||linkLabel(e,db[id]),...extra})}
 for(const l of e.record.links||[])add(l.in===e.id?l.to:l.in,'',{link:l})
 const author=e.record.work?.authorId
 if(author!=null)add(author,'Tác giả')
 for(const x of db)if(x&&x.record.work?.authorId===e.id)add(x.id,'Tác phẩm')
 for(const r of e.record.relations||[])if(r.a===e.id||r.b===e.id)add(r.a===e.id?r.b:r.a,'',{relation:r})
 return [...found.values()]
}
let linkCache={id:-1,map:new Map()}
function linkMap(){
 if(linkCache.id!==selected)linkCache={id:selected,map:new Map(db[selected]?linksOf(db[selected]).map(l=>[l.id,l]):[])}
 return linkCache.map
}
const linkTone=label=>label==='Trước đó'?'before':label==='Tiếp theo'?'after':'other'
const cardIds=el=>el.dataset.ids.split(',').map(Number)

// Gọi sau mỗi lần vẽ trục: gắn nhãn, làm mờ nhẹ phần còn lại, nối các sự kiện và báo mục ngoài khung.
function markLinks(){
 const links=linkMap(),lanes=$('lanes')
 if(!lanes||!links.size||side.hidden)return
 let shown=false
 for(const el of lanes.querySelectorAll('[data-ids]')){
  const ids=cardIds(el),hit=ids.find(id=>links.has(id))
  if(ids.includes(selected))continue
  if(hit==null){if(!el.classList.contains('milestone'))el.classList.add('unlinked');continue}
  shown=true
  const {label}=links.get(hit)
  el.classList.add('linked',linkTone(label))
  if(!el.classList.contains('milestone'))el.insertAdjacentHTML('beforeend','<em class="linkTag">'+label+'</em>')
 }
 if(!shown)lanes.querySelectorAll('.unlinked').forEach(el=>el.classList.remove('unlinked'))
 if(solo())for(const row of lanes.querySelectorAll('[data-track]')){
  const types=tracks[row.dataset.track][1]
  const away=[...links.keys()].map(id=>db[id]).filter(e=>types.includes(e.type)&&onLine(e,rows[0]))
  for(const [cls,list] of [['before',away.filter(e=>e.b<start)],['after',away.filter(e=>e.a>end)]]){
   if(!list.length)continue
   const text=list.length===1?links.get(list[0].id).label+' · '+stamp(list[0]):list.length+' mục liên quan'
   row.querySelector('.plot').insertAdjacentHTML('beforeend','<button class="linkAway '+cls+'" title="Thu nhỏ trục để thấy đủ" onclick="fitLinks()">'+(cls==='before'?'‹ ':'')+text+(cls==='after'?' ›':'')+'</button>')
  }
 }
 drawEventLines(lanes,links)
}
function fitLinks(){
 const all=[db[selected],...[...linkMap().keys()].map(id=>db[id])].filter(e=>onLine(e,rows[0]))
 const a=Math.min(...all.map(e=>e.a)),b=Math.max(...all.map(e=>e.a)),size=Math.max(24,Math.ceil((b-a)*1.3))
 set((a+b-size)/2,(a+b+size)/2)
}
function drawEventLines(lanes,links){
 const card=id=>[...lanes.querySelectorAll('.note[data-ids],.kingCluster[data-ids]')].find(el=>cardIds(el).includes(id))
 const origin=card(selected),frame=lanes.getBoundingClientRect()
 if(!origin)return
 const box=el=>{const b=el.getBoundingClientRect();return {l:b.left-frame.left,r:b.right-frame.left,t:b.top-frame.top+lanes.scrollTop,b:b.bottom-frame.top+lanes.scrollTop}}
 const mid=q=>(q.l+q.r)/2,home=box(origin)
 // Chỉ nối sự kiện với sự kiện. Xếp điểm nối theo vị trí thẻ kia để các đường không bắt chéo.
 const ends=[...links.values()].filter(l=>db[selected].type==='Sự kiện'&&db[l.id].type==='Sự kiện').map(l=>({label:l.label,el:card(l.id)}))
  .filter(l=>l.el&&l.el!==origin).map(l=>({...l,far:box(l.el)})).sort((a,b)=>mid(a.far)-mid(b.far))
 const paths=ends.map(({label,far},i)=>{
  const x1=home.l+(home.r-home.l)*(i+1)/(ends.length+1),y1=home.b,x2=mid(far),y2=far.b,drop=Math.max(y1,y2)+9
  return `<path class="${linkTone(label)}" d="M${x1} ${y1}C${x1} ${drop} ${x2} ${drop} ${x2} ${y2}"/>`
 }).join('')
 if(paths)lanes.insertAdjacentHTML('beforeend',`<svg class="eventLines" aria-hidden="true" style="height:${lanes.scrollHeight}px">${paths}</svg>`)
}
// Danh sách cho panel và trang đọc: gần năm hơn đứng trước, mỗi tên một lần.
function listedLinks(e){
 const titles=new Set([e.t])
 return linksOf(e).sort((a,b)=>Math.abs(db[a.id].a-e.a)-Math.abs(db[b.id].a-e.a)||a.id-b.id)
  .filter(l=>!titles.has(db[l.id].t)&&titles.add(db[l.id].t))
}
function linkQuote({link,relation}){
 if(relation)return {text:relation.text,sources:relation.sources}
 if(!link)return null
 const from=db[link.in].record
 return {text:link.text,at:link.at,title:from.article?.title||from.title,draft:from.article?from.article.status==='draft':from.status!=='published',
  sources:link.step?from.campaign.sources:link.refs?from.article.sources.filter(s=>link.refs.includes(s.id)):from.article?.sources||from.sources||[]}
}
function linkRow(l){
 const quote=linkQuote(l),e=db[l.id]
 return '<div class="linkRow '+linkTone(l.label)+'" data-link="'+l.id+'"><button onclick="jump('+l.id+')"><em>'+l.label+'</em><b>'+e.t+'</b><small>'+stamp(e)+'</small></button>'+
  (quote?(quote.at?'<small class="linkAt">'+safe(quote.at)+'</small>':'')+'<p>'+(quote.title?'“'+safe(quote.text)+'”':safe(quote.text))+'</p><details><summary>'+(quote.title?'Trích bài '+safe(quote.title)+(quote.draft?' · Chờ thẩm định':''):'Nguồn')+'</summary>'+citations(quote.sources)+'</details>':'')+'</div>'
}
function linkSection(e){
 if(e.type==='Giai đoạn')return ''
 const list=listedLinks(e).filter(l=>!l.relation)
 if(!list.length)return ''
 return '<details open class="linkBox"><summary>Mục liên quan · '+list.length+'</summary>'+list.slice(0,4).map(linkRow).join('')+
  (list.length>4?'<details class="linkMore"><summary>Xem thêm '+(list.length-4)+' mục</summary>'+list.slice(4).map(linkRow).join('')+'</details>':'')+'</details>'
}
function readerLinks(e){
 if(e.type==='Giai đoạn')return ''
 return listedLinks(e).filter(l=>!l.relation).map(l=>{
  const quote=linkQuote(l)
  return '<button class="jump" data-record="'+l.id+'"><small>'+l.label+' · '+stamp(db[l.id])+'</small>'+db[l.id].t+'</button>'+(quote?'<p>'+(quote.at?safe(quote.at)+': ':'')+'“'+safe(quote.text)+'”</p>':'')
 }).join('')
}
function heatLink(event,on){
 const row=event.target.closest?.('[data-link]')
 if(!row)return
 for(const el of document.querySelectorAll('#lanes [data-ids],#deck [data-ids]'))el.classList.toggle('hot',on&&cardIds(el).includes(Number(row.dataset.link)))
}
for(const [name,on] of [['mouseover',true],['mouseout',false],['focusin',true],['focusout',false]])article.addEventListener(name,ev=>heatLink(ev,on))
