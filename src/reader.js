// Keep the timeline mounted and isolate the reading view from its styles.
const readerHost=document.createElement('div')
document.body.append(readerHost)
const readerRoot=readerHost.attachShadow({mode:'open'})
const readerStyle=document.createElement('style')
readerStyle.textContent=READER_STYLE
const readerDialog=document.createElement('dialog')
readerDialog.className='page'
readerDialog.setAttribute('aria-labelledby','readerTitle')
readerRoot.append(readerStyle,readerDialog)
const readerOpen=()=>readerDialog.open
const timelineHeader=document.querySelector('body>header')
function fitReader(){
 readerHost.style.setProperty('--header-height',timelineHeader.getBoundingClientRect().bottom+'px')
}
const headerSize=new ResizeObserver(fitReader)
let stopRuler
function closeReader(){
 if(!readerOpen())return
 headerSize.disconnect()
 inlineMaps.disconnect()
 stopRuler?.()
 $('workspace').inert=$('signature').inert=tocOpen()
 // Đóng hộp thoại sẽ trả tiêu điểm về mục lục và có thể làm cuộn mất chỗ đang tra.
 const tocTop=tocDialog.scrollTop
 readerDialog.close()
 tocDialog.scrollTop=tocTop
 syncOverview()
}
timelineHeader.addEventListener('click',event=>{
 if((readerOpen()||tocOpen())&&event.target.closest('.brand,nav [data-i=time]')){
  event.stopPropagation()
  closeReader()
  closeToc()
 }
},true)
READER_RULER
READER_GALLERY
READER_MAP
READER_WORK
READER_VIDEO

function openReader(id,story=false,section=-1){
 readerDialog.dataset.record=String(id)
 readerDialog.dataset.story=story?'1':'0'
 closeReader()
 stopVideo()
 const e=db[id],r=e.record,c=r.campaign
 const periods=db.filter(x=>x.r===e.r&&x.type==='Giai đoạn').sort((a,b)=>a.a-b.a)
 const context=periodOf(e)
 const content=[]
 const article=r.article
 const refs=new Map()
 const addRefs=arr=>{for(const s of arr||[])refs.set(s.url,safe(s.label))}
 const para=t=>t?'<p>'+safe(t)+'</p>':''
 const add=(title,body)=>{if(body)content.push({title,body})}
 function jumpList(list){
  return list.map(x=>`<button class="jump" data-record="${x.id}"><small>${stamp(x)} · ${x.type}</small>${x.t}</button>`).join('')
 }
 if(!article)addRefs(r.sources)
 const eraItems=story?db.filter(x=>x.r===e.r&&x.type!=='Giai đoạn'&&
  (x.record.closesPeriod?x.a===e.b:containsYear(e,x.a))).sort((a,b)=>a.a-b.a):[]
 function weave(text){
  const names=new Map(eraItems.filter(x=>x.record.title.length>=5).map(x=>[x.record.title,x]))
  let tail=text,out=''
  while(tail){
   const hit=[...names.keys()].filter(k=>tail.includes(k)).sort((a,b)=>tail.indexOf(a)-tail.indexOf(b)||b.length-a.length)[0]
   if(!hit)break
   const index=tail.indexOf(hit)
   out+=safe(tail.slice(0,index))+'<button class="inline" data-record="'+names.get(hit).id+'">'+safe(hit)+'</button>'
   tail=tail.slice(index+hit.length)
   names.delete(hit)
  }
  return '<p>'+out+safe(tail)+'</p>'
 }
 function storyWindow(){
  const visible=eraItems.filter(inView)
  const ruler='<div class="storyRange"><b>'+fmt(start)+' – '+fmt(end)+'</b> · Năm đang chọn '+fmt(year)+'<div class="zooms">'+[600,150,30,5].map(n=>'<button data-width="'+n+'" aria-pressed="'+(end-start===n)+'">'+n+' năm</button>').join('')+'</div></div>'
  const snippets=visible.map(x=>{
   return '<div class="step"><button class="inline" data-record="'+x.id+'">'+stamp(x)+' · '+x.t+'</button>'+para(x.record.summary)+'</div>'
  }).join('')
  return ruler+(snippets||'<p>Chưa có mốc ở khoảng này. Hãy mở rộng khoảng năm.</p>')
 }
 if(story&&!article){
  const paragraphs=(r.notes||[]).map(n=>{addRefs(n.sources);return weave(n.text)})
  add('Nhìn lại thời kỳ',paragraphs.concat([r.politics,r.people,r.events].filter(Boolean).map(weave)).join(''))
 }else if(article){
  addRefs(article.sources.map((s,i)=>({...s,label:'['+(i+1)+'] '+s.label})))
  for(const {title,body} of articleSections(article))add(title,body)
  if(c&&!article.sections.some(s=>s.mapId===id))add('Lược đồ',inlineMap(id))
  if(r.work&&!workInArticle(r))add('Tác phẩm',workCard(r.work,{open:true,reader:true}))
 }else{
  if(context&&context!==e){
   add('Bối cảnh · '+context.t,para(context.record.summary)+jumpList([context]))
   addRefs(context.record.sources)
  }
  if(r.work)add('Tác phẩm',workCard(r.work,{open:true,reader:true}))
  const notes=(r.notes||[]).map(n=>{addRefs(n.sources);return para(n.text)}).join('')
  add('Tổng quan',notes)
  add('Chính trị và văn hóa',para(r.politics))
  add('Nhân vật',para(r.people))
  add('Sự kiện chính',para(r.events))
  if(c){
   addRefs(c.sources)
   add('Diễn biến',inlineMap(id,false)+c.steps.map(step=>
    `<div class="step"><small>${safe(step.when)}</small><h3>${safe(step.place)}</h3>${para(step.text)}</div>`).join(''))
  }
  if(r.relations?.length)add('Quan hệ nhân vật',r.relations.map(edge=>{
   addRefs(edge.sources)
   return para(edge.text)
  }).join(''))
 }
 add('Truyền thuyết',legendList(e))
 if(e.type==='Giai đoạn')add('Văn học và thơ ca',periodWorks(e,true))
 if(story){
  add('Mốc trong khoảng đang xem','<div id="nearYear">'+storyWindow()+'</div>')
  add('Các mốc trong thời kỳ',jumpList(eraItems))
  for(const x of eraItems)addRefs(x.record.sources)
 }
 if(!story&&!article&&(e.type==='Giai đoạn'||e.type==='Vua')){
  for(const [title,group] of within(e))add(title,jumpList(group))
 }
 add('Video',videoBox(e))
 add('Mục liên quan',readerLinks(e))
 add('Nguồn tham khảo','<div class="sources">'+Array.from(refs,([url,title])=>`<a href="${safe(url)}" target="_blank" rel="noopener">${title} ↗</a>`).join('')+'</div>')
 if(article)add('Chú thích',articleFootnotes(article))
 const range=c?.span.match(/^(\d+)–(\d+)$/)
 const timeline={title:article?.title||r.title,start:range?Number(range[1]):e.a,end:range?Number(range[2]):e.b,...article?.period}
 if(!range&&!article?.period)timeline.label=r.dateLabel||((r.approximate?'≈ ':'')+fmt(e.a)+(e.a===e.b?'':' – '+(r.ongoing?'nay':fmt(e.b))))
 readerDialog.innerHTML=`<header><button autofocus class="back">‹ Quay lại</button><a target="_blank" rel="noopener" href="https://github.com/thachpv91/su-viet/blob/HEAD/CONTRIBUTING.md">Hướng dẫn góp bài qua PR ↗</a></header>
 <main><div class="ruler"></div>
 <div class="intro"><div class="label">${safe(names[e.r])} / ${e.type}${article?(article.status==='draft'?' · Bản nháp · Chờ thẩm định':''):r.status==='sample'?' · Dữ liệu mẫu':r.status==='draft'?' · Bản nháp':''}</div>
 <h1 id="readerTitle" class="pageTitle">${article?.title?safe(article.title):e.t}</h1>${story&&!article?weave(r.summary):para(article?.intro||r.summary)}${videoInfo(e)}${legendButton(e)}</div>
 ${periodPhotos(e)}
 <div class="layout"><article>${content.map(({title,body})=>`<section tabindex="-1"><h2>${title}</h2>${body}</section>`).join('')}</article>
 <details open class="toc"><summary>Mục lục</summary>${content.map(({title},i)=>`<button><small>${String(i+1).padStart(2,'0')}</small>${title}</button>`).join('')}</details></div></main>`
 const get=s=>readerDialog.querySelector(s)
 get('.back').onclick=closeReader
 const tales=get('.toTales')
 if(tales)tales.onclick=()=>goTales(readerDialog)
 readerDialog.querySelectorAll('.inlineMap').forEach(f=>inlineMaps.observe(f))
 readerDialog.onclick=ev=>{
  if(ev.target.closest('button[data-map],[data-turn]'))return inlineMapClick(ev)
  const link=ev.target.closest('button[data-record]')
  if(link){
   closeReader()
   jump(Number(link.dataset.record))
   return
  }
  const zoom=ev.target.closest('[data-width]')
  if(!story||!zoom)return
  const n=Number(zoom.dataset.width)
  const a=limit(year-Math.floor(n/2),MIN,MAX-n)
  set(a,a+n)
  const windowBox=get('#nearYear')
  const top=windowBox.getBoundingClientRect().top
  windowBox.innerHTML=storyWindow()
  readerDialog.scrollTop+=windowBox.getBoundingClientRect().top-top
  windowBox.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
 }
 if(content.length>6&&innerWidth<=830)get('.toc').open=false
 const sections=readerDialog.querySelectorAll('section'),buttons=readerDialog.querySelectorAll('.toc button')
 buttons.forEach((b,i)=>b.onclick=()=>{
  sections[i].focus({preventScroll:true})
  sections[i].scrollIntoView({block:'start'})
 })
 readerDialog.onscroll=()=>{
  let current=-1
  sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<=Math.max(100,innerHeight*.25))current=i})
  if(readerDialog.scrollTop+readerDialog.clientHeight>=readerDialog.scrollHeight-1)current=sections.length-1
  buttons.forEach((b,i)=>{if(i===current)b.setAttribute('aria-current','location');else b.removeAttribute('aria-current')})
 }
 fitReader()
 headerSize.observe(timelineHeader)
 readerDialog.show()
 if(side.hidden||selected!==id)trackContent(id)
 syncOverview()
 $('workspace').inert=true
 $('signature').inert=true
 readerDialog.scrollTop=0
 stopRuler=mountRuler(get('.ruler'),timeline,periods.map(x=>x.record),nearbyMoments(e),{back:closeReader,others:e.a===e.b&&e.r<5?contemporaryLines(e):null,browse:e.r===0&&browseMoments,pick:i=>{const fromToc=tocOpen();jump(i);if(fromToc)showToc();openReader(i)}})
 buttons[section]?.click()
 readerDialog.onscroll()
}
