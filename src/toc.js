// Mục lục đầy đủ, dùng chung dữ liệu với dòng thời gian. Nằm dưới trang đọc để đóng bài là về đúng chỗ đang tra.
const tocHost=document.createElement('div')
document.body.append(tocHost)
const tocRoot=tocHost.attachShadow({mode:'open'})
const tocStyle=document.createElement('style')
tocStyle.textContent=TOC_STYLE
const tocDialog=document.createElement('dialog')
tocDialog.setAttribute('aria-labelledby','tocTitle')
tocRoot.append(tocStyle,tocDialog)
const tocOpen=()=>tocDialog.open
const tocState={line:'0',type:'',read:false,order:'time',q:''}
let tocScroll=0,tocEntries
new ResizeObserver(()=>tocHost.style.setProperty('--header-height',timelineHeader.getBoundingClientRect().bottom+'px')).observe(timelineHeader)
function markTocTab(){
 for(const b of document.querySelectorAll('nav button')){
  const here=tocOpen()?b.dataset.i==='list':b.dataset.i==='time'
  b.classList.toggle('active',here)
  if(here)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')
 }
}
function closeToc(){
 if(!tocOpen())return
 tocScroll=tocDialog.scrollTop
 tocDialog.close()
 $('workspace').inert=$('signature').inert=readerOpen()
 if(location.hash==='#muc-luc')try{history.replaceState(null,'',location.pathname+location.search)}catch{}
 markTocTab()
}
function showToc(){
 modal.close()
 closeReader()
 if(tocOpen())return
 if(!tocDialog.firstChild)buildToc()
 tocDialog.show()
 $('workspace').inert=$('signature').inert=true
 tocDialog.scrollTop=tocScroll
 try{history.replaceState(null,'','#muc-luc')}catch{}
 markTocTab()
}
// Mỗi mốc là một mục. Truyền thuyết và tác phẩm chưa rõ năm đi theo thời kỳ chứa chúng.
function listEntries(){
 const list=[]
 const add=(e,x)=>list.push({e,line:e.r,title:e.record.title,type:e.type,when:stamp(e),find:'',...x})
 for(const e of db.filter(Boolean).sort((a,b)=>a.a-b.a||a.b-b.b)){
  if(e.record.status==='draft')continue
  const r=e.record
  add(e,{read:!!r.article,text:!!pack.works[r.work?.workId],map:!!r.campaign,video:!!r.videos?.length,find:r.work?.author||''})
  for(const w of legendsOf(e))add(e,{title:w.title,type:'Truyền thuyết',when:'Thời '+e.t,read:true,tale:w.id})
  for(const w of r.undatedWorks||[])add(e,{title:w.title,type:'Văn học',when:'Chưa rõ năm',text:!!pack.works[w.workId],find:w.author||'',undated:true})
 }
 return list.map((x,i)=>({...x,i,key:normalizeSearch(x.title),find:normalizeSearch(x.find),note:normalizeSearch(x.tale||x.undated?'':x.e.record.summary)}))
}
function entryURL({e}){
 const pad=e.a===e.b?100:0,a=Math.max(MIN,e.a-pad),b=Math.min(MAX,Math.max(e.b+pad,a+24))
 return '#'+new URLSearchParams({view:'1',rows:String(e.r),from:Math.min(a,b-24),to:b,year:e.a,id:e.id,read:e.id})
}
function openEntry(x){
 openReader(x.e.id)
 if(!x.tale&&!x.undated)return
 const target=x.tale?readerDialog.querySelector('[data-tale="'+x.tale+'"]')
  :[...readerDialog.querySelectorAll('.workText h3,.work b')].find(n=>n.textContent===x.title)
 if(!target)return
 for(let box=target.closest('details');box;box=box.parentElement.closest('details'))box.open=true
 target.scrollIntoView({block:'start'})
}
function buildToc(){
 tocEntries=listEntries()
 const lines=[...new Set(tocEntries.map(x=>x.line))].sort((a,b)=>a-b)
 const types=['Giai đoạn','Vua','Nhân vật','Sự kiện','Văn học','Văn hóa','Nghệ thuật','Truyền thuyết']
 const count=f=>tocEntries.filter(f).length
 tocDialog.innerHTML=`<main>
<h1 id="tocTitle" tabindex="-1" autofocus>Mục lục</h1>
<p class="lead">${tocEntries.length} mục, từ tiền sử đến nay. Mục có nhãn <span class="tag read">Bài đọc</span> có bài viết riêng, ${tocEntries.some(x=>x.read&&x.e.record.article?.status==='published')?'một số còn':'hiện đều'} là bản nháp chờ thẩm định. Các mục khác có tóm tắt ngắn.</p>
<div class="controls">
<input type="search" id="tocFind" placeholder="Tên, tác giả hoặc năm (1288)" aria-label="Tìm trong mục lục" autocomplete="off">
<div class="pickers">
<label><span>Dòng</span><select id="tocLine">${lines.map(n=>`<option value="${n}">${names[n]} (${count(x=>x.line===n)})</option>`).join('')}<option value="">Tất cả (${tocEntries.length})</option></select></label>
<label><span>Loại</span><select id="tocType"><option value="">Mọi loại</option>${types.map(t=>`<option>${t}</option>`).join('')}</select></label>
<label class="goto"><span>Đến</span><select id="tocGoto"></select></label>
<label class="check"><input type="checkbox" id="tocRead"> Có bài đọc</label>
<div class="order" role="group" aria-label="Cách xếp"><button data-order="time">Theo thời kỳ</button><button data-order="name">A–Z</button></div>
</div></div>
<p id="tocCount" role="status"></p>
<div class="columns"><nav aria-label="Đi nhanh"></nav><div id="tocList"></div></div>
<aside><h2>Mục lục này còn dài thêm</h2>
<p>Nhiều mục mới có vài dòng tóm tắt, nhiều bài còn chờ đối chiếu nguồn. Nếu bạn yêu sử Việt, hãy góp một tay: viết một bài, bổ sung một nguồn, hay chỉ ra một chỗ sai. Mỗi đóng góp nhỏ giúp người đọc sau hiểu đúng hơn.</p>
<button class="join">Cùng đóng góp</button></aside>
</main>`
 const get=s=>tocDialog.querySelector(s)
 const redraw=()=>{drawToc();tocDialog.scrollTop=0}
 get('#tocFind').oninput=e=>{tocState.q=e.target.value;redraw()}
 get('#tocLine').onchange=e=>{tocState.line=e.target.value;redraw()}
 get('#tocType').onchange=e=>{tocState.type=e.target.value;redraw()}
 get('#tocRead').onchange=e=>{tocState.read=e.target.checked;redraw()}
 const go=id=>{
  const target=get('#'+id)
  target?.scrollIntoView({block:'start'})
  target?.focus({preventScroll:true})
 }
 get('#tocGoto').onchange=e=>go(e.target.value)
 tocDialog.onclick=ev=>{
  const order=ev.target.closest('[data-order]'),part=ev.target.closest('[data-part]'),link=ev.target.closest('a[data-entry]')
  if(ev.target.closest('.join'))showContributions()
  else if(order){tocState.order=order.dataset.order;redraw()}
  else if(part)go(part.dataset.part)
  else if(ev.target.closest('.reset')){
   Object.assign(tocState,{line:'',type:'',read:false})
   get('#tocLine').value=get('#tocType').value='';get('#tocRead').checked=false
   redraw()
  }else if(link&&!ev.metaKey&&!ev.ctrlKey&&!ev.shiftKey){
   ev.preventDefault()
   openEntry(tocEntries[link.dataset.entry])
  }
 }
 tocDialog.onkeydown=ev=>{
  if(ev.key==='Escape'&&ev.target.id==='tocFind'&&ev.target.value)ev.stopPropagation()
  else if(ev.key!=='Escape'&&!((ev.metaKey||ev.ctrlKey)&&ev.key==='k'))ev.stopPropagation()
 }
 drawToc()
}
function matchToc(x,q,y){
 if(!q)return 1
 if(y!=null)return !x.tale&&!x.undated&&x.e.a<=y&&y<=x.e.b?1:0
 return x.key.includes(q)||x.find.includes(q)?1:x.note.includes(q)?2:0
}
function drawToc(){
 const get=s=>tocDialog.querySelector(s),{line,type,read,order}=tocState
 const q=normalizeSearch(tocState.q).replace(/^nam\s+(?=-?\d)/,''),match=q.match(/^(-?\d+)\s*(tcn)?$/)
 const y=match?Number(match[1])*(match[2]?-1:1):null
 const hits=tocEntries.map(x=>({x,rank:matchToc(x,q,y)})).filter(h=>h.rank)
 const shown=hits.filter(({x})=>(line===''||x.line===+line)&&(!type||x.type===type)&&(!read||x.read))
 const groups=[]
 const collator=new Intl.Collator('vi')
 // Chữ cái đầu bỏ dấu, riêng Đ đứng sau D.
 const letter=t=>/^đ/i.test(t)?'Đ':/^[a-z]/.exec(normalizeSearch(t))?.[0].toUpperCase()||'0–9'
 const list=shown.filter(h=>h.rank===1).map(h=>h.x)
 if(order==='name'){
  for(const x of list.slice().sort((a,b)=>collator.compare(a.title,b.title)||a.e.a-b.e.a)){
   const name=letter(x.title)
   let g=groups.find(g=>g.name===name)
   if(!g)groups.push(g={name,items:[]})
   g.items.push(x)
  }
  groups.sort((a,b)=>(a.name==='0–9'?-1:b.name==='0–9'?1:collator.compare(a.name,b.name)))
 }else for(const n of [...new Set(list.map(x=>x.line))].sort((a,b)=>a-b)){
  // Xếp thời kỳ trên toàn bộ mốc rồi mới lọc, để mốc không đổi nhóm khi đổi bộ lọc.
  const mine=new Map()
  for(const x of list)if(x.line===n){if(!mine.has(x.e.id))mine.set(x.e.id,[]);mine.get(x.e.id).push(x)}
  const all=tocEntries.filter(x=>x.line===n&&!x.tale&&!x.undated).map(x=>x.e.record)
  for(const {period,items} of periodGroups(all)){
   const own=items.flatMap(r=>mine.get(r.id)||[])
   if(own.length)groups.push({
    name:period.id==null?(line===''?names[n]+' · ':'')+'Ngoài các thời kỳ trên':period.title,line:n,own:period.id,
    when:period.id==null?'':stamp(db[period.id]),items:own,
    top:n?names[n]:period.id==null?'Khác':eraList.findLast(([,from])=>from<=period.start)[0]
   })
  }
 }
 const near=shown.filter(h=>h.rank===2).map(h=>h.x)
 if(near.length)groups.push({name:'Có nhắc đến trong tóm tắt',items:near,top:'Liên quan'})
 const row=(x,own)=>{
  const lead=x.e.id===own&&!x.tale&&!x.undated
  const tag=(on,text,cls='')=>on?'<span class="tag '+cls+'">'+text+'</span>':''
  return '<li><a data-entry="'+x.i+'" href="'+safe(entryURL(x))+'"><span class="when">'+(lead?'Cả thời kỳ':x.when)+'</span><span class="what"><b>'+safe(x.title)+'</b><small>'+(lead?'Tổng quan':x.type)+(line===''?' · '+names[x.line]:'')+'</small><span class="tags">'+
   tag(x.read&&!x.tale,'Bài đọc','read')+tag(x.text,'Nguyên văn')+tag(x.map,'Lược đồ')+tag(x.video,'Video')+'</span></span></a></li>'
 }
 let top
 get('#tocList').innerHTML=groups.map((g,i)=>'<section><h2 id="muc-'+i+'" tabindex="-1">'+safe(g.name)+' <small>'+(g.when?g.when+' · ':'')+g.items.length+' mục</small></h2><ol>'+g.items.map(x=>row(x,g.own)).join('')+'</ol></section>').join('')
 get('nav').className=order==='name'?'letters':''
 get('nav').innerHTML=groups.map((g,i)=>{
  const head=order==='time'&&g.top&&g.top!==top?'<strong>'+(top=g.top)+'</strong>':''
  return head+'<button data-part="muc-'+i+'">'+safe(g.name)+'</button>'
 }).join('')
 get('#tocGoto').innerHTML='<option value="">'+(order==='name'?'Chữ cái…':'Thời kỳ…')+'</option>'+groups.map((g,i)=>'<option value="muc-'+i+'">'+safe(g.name)+'</option>').join('')
 for(const b of tocDialog.querySelectorAll('[data-order]'))b.setAttribute('aria-pressed',String(b.dataset.order===order))
 const other=hits.length-shown.length,filtered=line!==''||type||read
 const wider=q&&other&&filtered?' <button class="reset">Xem thêm '+other+' kết quả ngoài bộ lọc</button>':!shown.length&&filtered?' <button class="reset">Bỏ bộ lọc</button>':''
 get('#tocCount').innerHTML=(shown.length?shown.length+' mục':'Chưa tìm thấy mục nào.')+wider
}
