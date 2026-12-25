// Keep the overview mounted so dismissing a detail restores its layout and scroll position.
function syncOverview(){
 const panel=$('overviewPane')
 panel.hidden=!solo()||!side.hidden||readerOpen()
 if(panel.hidden)return
 const range=fmt(start)+' – '+fmt(end)
 if(!panel.firstChild){
  panel.innerHTML='<div class="resizeRail"><div class="resizeHandle" role="separator" aria-label="Độ rộng Tổng quan" aria-orientation="vertical" tabindex="0" title="Kéo để chỉnh độ rộng hoặc dùng phím ← →"></div></div><div class="paneBar"><button class="mobileTitle" aria-controls="overviewBody">Tổng quan</button><button class="widen"></button></div><div id="overviewBody" class="bodyPane"><h2></h2><div id="yearContext" hidden></div><div class="storyText"></div></div>'
  const handle=panel.querySelector('.resizeHandle')
  function normalWidth(){
   return Math.round(limit(innerWidth*.26,295,365))
  }
  function resizeToWidth(px){
   const normal=normalWidth()
   const wide=px>normal
   if(wide)$('workspace').style.setProperty('--overview-width',Math.min(innerWidth*.8,px)+'px')
   else $('workspace').style.removeProperty('--overview-width')
   if(panel.classList.contains('expanded')&&panel.classList.contains('wide')===wide)return
   panel.classList.add('expanded')
   panel.classList.toggle('wide',wide)
   syncOverview()
   if(panel.snapshot)updateStory(panel.snapshot)
  }
  new ResizeObserver(()=>{
   handle.style.height=panel.clientHeight+'px'
   handle.setAttribute('aria-valuemin',Math.min(normalWidth(),panel.offsetWidth))
   handle.setAttribute('aria-valuemax',Math.round(innerWidth*.8))
   handle.setAttribute('aria-valuenow',panel.offsetWidth)
  }).observe(panel)
  handle.onpointerdown=e=>{
   if(e.button!==0)return
   e.preventDefault()
   const x=e.clientX,w=panel.offsetWidth
   handle.setPointerCapture(e.pointerId)
   handle.classList.add('dragging')
   handle.onpointermove=ev=>{if(Math.abs(x-ev.clientX)>2||panel.classList.contains('expanded'))resizeToWidth(w+x-ev.clientX)}
  }
  handle.onlostpointercapture=()=>{handle.onpointermove=null;handle.classList.remove('dragging')}
  handle.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return
   e.preventDefault();e.stopPropagation()
   resizeToWidth(panel.offsetWidth+(e.key==='ArrowLeft'?24:-24))
  }
  panel.querySelector('.mobileTitle').onclick=()=>{panel.classList.toggle('expanded');syncOverview()}
  panel.querySelector('.widen').onclick=()=>{
   const anchor=Array.from(panel.querySelectorAll('.storyGroup')).find(g=>g.getBoundingClientRect().bottom>panel.getBoundingClientRect().top+60)
   panel.classList.toggle('wide')
   syncOverview()
   if(panel.snapshot)updateStory(panel.snapshot)
   if(anchor&&panel.scrollTop>5){
    const group=panel.querySelector('[data-track="'+anchor.dataset.track+'"]')
    if(group)panel.scrollTop+=group.getBoundingClientRect().top-panel.getBoundingClientRect().top-54
   }
  }
 }
 panel.querySelector('h2').textContent=range
 const mobile=panel.querySelector('.mobileTitle'),wide=panel.querySelector('.widen')
 const expanded=panel.classList.contains('expanded')
 mobile.setAttribute('aria-expanded',expanded)
 mobile.title=(expanded?'Thu gọn':'Mở')+' Tổng quan'
 mobile.setAttribute('aria-label',mobile.title)
 wide.textContent=panel.classList.contains('wide')?'↙ Thu hẹp':'↗ Mở rộng'
 wide.setAttribute('aria-pressed',panel.classList.contains('wide'))
}
// Use exactly the rows and pre-clustering data from study(), including hidden members of markers.
function overviewSnapshot(sections,visible){
 const groups=[]
 for(const i of visible){
  const list=sections[i]
  if(!list.length)continue
  const distance=e=>Math.max(e.a-year,year-e.b,0)
  const lead=list.find(e=>e.id===selected)||list.find(e=>containsYear(e,year))||
   list.reduce((a,b)=>distance(b)<distance(a)?b:a)
  const title=i===0&&[0,2].includes(rows[0])?'Triều đại':tracks[i][0]
  const items=list.map(({id,record:r})=>({
   id,title:r.title,type:r.type,start:r.start,end:r.end,dateLabel:r.dateLabel,
   approximate:r.approximate,ongoing:r.ongoing,summary:r.summary,sources:r.sources
  }))
  groups.push({track:i,title,leadId:lead.id,items})
 }
 return {line:rows[0],start,end,year,selected,groups}
}
function updateStory(snapshot){
 const panel=$('overviewPane')
 if(panel.hidden)return
 panel.snapshot=snapshot
 updateYearContext(snapshot)
 const container=panel.querySelector('.storyText')
 const groups=snapshot.groups
 const wide=panel.classList.contains('wide'),size=wide?6:3
 const key=[wide,snapshot.line,snapshot.selected,...groups.map(g=>g.track+':'+g.leadId+':'+g.items.map(x=>x.id).join(','))].join('/')
 if(container.dataset.story===key)return
 container.dataset.story=key
 const old=new Map(Array.from(container.querySelectorAll('.storyGroup'),d=>[d.dataset.track,d]))
 const top=panel.scrollTop
 function snippet(item,g,highlight){
  const click=g.track===0?'openReader('+item.id+',true)':'detail('+item.id+')'
  const tools=g.track===0&&(wide||item.id===g.leadId)?'<div class="storyTools"><button onclick="gotoYears('+item.start+','+item.end+')">Phóng vào</button><button onclick="bandInfo('+item.id+',true)">Các mốc trong kỳ</button></div>':''
  const text=wide||item.id===highlight?'<p>'+safe(item.summary)+'</p>':''
  return '<div data-story-id="'+item.id+'"><button class="storyLead" aria-current="'+(item.id===snapshot.selected)+'" onclick="'+click+'"><small>'+stamp(db[item.id])+'</small>'+safe(item.title)+'</button>'+text+tools+'</div>'
 }
 container.replaceChildren()
 for(const g of groups){
  const prev=old.get(String(g.track))
  const group=document.createElement('details')
  group.className='storyGroup'
  group.dataset.track=g.track
  group.dataset.lead=g.leadId
  group.open=prev?prev.open:true
  group.style.setProperty('--track',g.track===0?colors[snapshot.line]:tracks[g.track][2])
  group.innerHTML='<summary>'+safe(g.title)+' <span>'+g.items.length+'</span></summary><div class="cards"></div>'
  const count=Math.ceil(g.items.length/size)
  const pager=document.createElement('div')
  pager.className='pager'
  pager.innerHTML='<button aria-label="Trang trước">‹</button><span></span><button aria-label="Trang sau">›</button>'
  if(count>1)group.append(pager)
  const cards=group.querySelector('.cards')
  function page(n){
   const index=Math.max(0,Math.min(n,count-1))
   const items=g.items.slice(index*size,(index+1)*size)
   group.dataset.first=items[0].id
   const highlight=items.some(x=>x.id===g.leadId)?g.leadId:items[0].id
   cards.innerHTML=items.map(item=>snippet(item,g,highlight)).join('')
   pager.firstChild.disabled=index===0
   pager.lastChild.disabled=index===count-1
   pager.querySelector('span').textContent=(index*size+1)+'–'+(index*size+items.length)+' / '+g.items.length
   function go(to){
    page(to)
    if(group.getBoundingClientRect().top<panel.getBoundingClientRect().top+54)group.scrollIntoView({block:'start'})
   }
   pager.firstChild.onclick=()=>go(index-1)
   pager.lastChild.onclick=()=>go(index+1)
  }
  group.showItem=id=>{
   const i=g.items.findIndex(item=>item.id===id)
   if(i<0)return false
   page(Math.floor(i/size));return true
  }
  if(!prev||prev.dataset.lead!==String(g.leadId)||!group.showItem(Number(prev.dataset.first)))group.showItem(g.leadId)
  container.append(group)
 }
 if(!groups.length)container.innerHTML='<p>Chưa có mốc trong khoảng này.</p>'
 panel.scrollTop=top
}

function revealOverviewPeriod(id){
 const panel=$('overviewPane')
 if(panel.hidden)return false
 const group=panel.querySelector('[data-track="0"]')
 if(!group?.showItem(id))return false
 modal.close()
 panel.classList.add('expanded')
 group.open=true
 syncOverview()
 group.querySelector('[data-story-id="'+id+'"]').scrollIntoView({block:'nearest'})
 return true
}

function updateYearContext({line,year,groups}){
 const box=$('yearContext')
 box.hidden=line!==0
 const title=$('overviewPane').querySelector('.mobileTitle')
 title.textContent=line===0&&innerWidth<=800?'Tổng quan · '+fmt(year):'Tổng quan'
 if(box.hidden)return
 const atYear=track=>groups.find(g=>g.track===track)?.items.filter(item=>
  item.start<=year&&year<=item.end) || []
 const periods=atYear(0),kings=atYear(1),events=atYear(2)
 const key=[year,...periods.concat(kings,events).map(item=>item.id)].join('/')
 if(box.dataset.key===key)return
 box.dataset.key=key
 const labels=list=>list.map(item=>safe(item.title)).join(' · ')
 box.innerHTML='<div class="yearHeading"><strong>'+fmt(year)+'</strong></div>'+
  (periods.length?'<b>'+labels(periods)+'</b>':'')+
  (kings.length?'<div>'+labels(kings)+'</div>':'')+
  events.map(item=>'<button class="yearEvent" onclick="detail('+item.id+')">'+safe(item.title)+'</button>').join('')
}

// The return point belongs to this comparison only, never to a shared URL.
let comparisonOrigin=null
// Dải Cùng thời nằm dưới thước năm, vẽ lại cùng trục nên luôn theo năm và khoảng đang xem.
let contemporaryOpen=false
// Thứ tự chung cho mọi nơi: Thế giới, Trung Quốc rồi các nước khác.
const contemporaryOrder=[1,2,3,4]
// Mỗi dòng một ô: tên nước ở trên, thời kỳ ở dưới. Ô nào không đủ chỗ thì gộp vào "+N".
const contemporaryCells=list=>list.length?list.map(c=>'<span class="nowCell" style="--ink:'+c.color+'" title="'+safe(c.name+' · '+c.title)+'"><small>'+safe(c.name)+'</small><b>'+safe(c.title)+'</b></span>').join('')+'<span class="nowMore" hidden></span>':'<span>Chưa có dữ liệu cho năm này</span>'
function fitContemporary(line){
 const cells=line?[...line.querySelectorAll('.nowCell')]:[],more=line?.querySelector('.nowMore')
 if(!more||!line.clientWidth)return
 for(let n=cells.length-1;n>1&&line.scrollWidth>line.clientWidth;n--){
  cells[n].hidden=true
  more.hidden=false
  more.textContent='+'+(cells.length-n)
 }
 if(line.scrollWidth<=line.clientWidth)return
 // Khung hẹp vẫn giữ hai ô ưu tiên: nhường chỗ của "+N", chỉ ô dài mới co lại.
 more.hidden=true
 for(const cell of cells)cell.style.flexShrink=cell.offsetWidth>100?1:0
 line.classList.add('tight')
}
const contemporaries=y=>contemporaryOrder.map(r=>({r,phases:db.filter(e=>e.r===r&&e.type==='Giai đoạn'&&containsYear(e,y))}))
const contemporaryHeight=()=>solo()&&rows[0]===0?contemporaryOpen?44+4*30:44:0
function setContemporary(open){
 contemporaryOpen=open
 draw()
 chart.querySelector('.ctToggle')?.focus({preventScroll:true})
}
function contemporaryBand(w,x){
 if(!contemporaryHeight())return ''
 const now=contemporaries(year),toggle=' onclick="setContemporary('+!contemporaryOpen+')"'
 const line=contemporaryOpen?'':contemporaryCells(now.filter(c=>c.phases.length).map(({r,phases})=>({name:names[r],color:colors[r],title:phases.map(e=>e.record.title).join(', ')})))
 const tracks=!contemporaryOpen?'':now.map(({r,phases})=>{
  const bars=db.filter(e=>e.r===r&&e.type==='Giai đoạn'&&e.b>start&&e.a<end).map(e=>{
   const a=Math.max(0,x(e.a)),size=Math.min(w,x(e.record.ongoing?end:e.b))-a
   return size<1?'':'<span class="ctEra'+(phases.includes(e)?' now':'')+'" title="'+safe(e.record.title)+' · '+stamp(e)+'" style="left:'+a+'px;width:'+size+'px">'+(size>44?e.t:'')+'</span>'
  }).join('')
  const mark=year>=start&&year<=end?'<i style="left:'+x(year)+'px"></i>':''
  return '<div class="row ctRow" style="--ink:'+colors[r]+'"><div class="label">'+
   (phases.length?'<button onclick="compareWith('+r+')" title="Đặt cạnh Việt Nam trên trục">'+safe(names[r])+'<u> ›</u></button>':'<span>'+safe(names[r])+'</span>')+
   '</div><div class="plot">'+(bars||'<em>Chưa có dữ liệu trong khoảng này</em>')+mark+'</div></div>'
 }).join('')
 return '<div class="ctBand"><div class="ctHead"><button class="ctToggle" aria-expanded="'+contemporaryOpen+'"'+toggle+'>Cùng thời <i></i></button>'+
  '<button class="ctLine" tabindex="-1"'+toggle+'><strong>'+fmt(year)+'</strong>'+line+'</button></div>'+tracks+'</div>'
}
// Các dòng khác ở năm của bài, để thước năm trong panel và trang đọc tự vẽ.
function contemporaryLines(e){
 return [0,...contemporaryOrder].filter(r=>r!==e.r).map(r=>({
  name:names[r],color:colors[r],compare:e.r===0&&(()=>compareFromReader(e.id,r)),
  phases:db.filter(p=>p.r===r&&p.type==='Giai đoạn').map(p=>({title:p.record.title,start:p.a,end:p.record.ongoing?MAX+1:p.b,when:stamp(p),now:containsYear(p,e.a)}))
 }))
}
function compareFromReader(id,line){
 rows=[0]
 jump(id)
 compareWith(line)
}

function compareWith(line){
 const pair=[0,line]
 comparisonOrigin={pair,start,end,year,cat,compact,previousRows,overviewBounds,selected,trail,
  panelTop:$('overviewPane').scrollTop,articleTop:article.scrollTop,lanesTop:$('lanes').scrollTop}
 rows=pair
 modal.close()
 dismiss()
 $('lanes').scrollTop=0
 $('solo').focus({preventScroll:true})
}

function returnToVietnam(){
 const origin=comparisonOrigin
 comparisonOrigin=null
 rows=[0]
 start=origin.start
 end=origin.end
 year=origin.year
 cat=origin.cat
 compact=origin.compact
 previousRows=origin.previousRows
 overviewBounds=origin.overviewBounds
 dismiss()
 if(origin.selected>=0){
  detail(origin.selected,true,false)
  trail=origin.trail
  $('back').style.visibility=trail.length?'visible':'hidden'
  article.scrollTop=origin.articleTop
 }else $('overviewPane').scrollTop=origin.panelTop
 $('lanes').scrollTop=origin.lanesTop
 chart.querySelector('.ctToggle')?.focus({preventScroll:true})
}
