// The same panel moves into the details sidebar so a selection never creates two sidebars.
function syncOverview(){
 const panel=$('overviewPane')
 if(panel.hidden&&solo())panel.classList.add('expanded')
 panel.hidden=!solo()
 if(panel.hidden){panel.classList.remove('expanded');return}
 if(!side.hidden&&panel.dataset.selection!==String(selected)){
  panel.classList.remove('wide')
  if(innerWidth<=800)panel.classList.remove('expanded')
 }
 panel.dataset.selection=String(selected)
 const target=side.hidden?$('workspace'):side
 if(panel.parentElement!==target){
  target.insertBefore(panel,side.hidden?side:article)
 }
 const range=fmt(start)+' – '+fmt(end)
 if(!panel.firstChild){
  panel.innerHTML='<div class="resizeRail"><div class="resizeHandle" role="separator" aria-label="Độ rộng Tổng quan" aria-orientation="vertical" tabindex="0" title="Kéo để chỉnh độ rộng hoặc dùng phím ← →"></div></div><div class="paneBar"><button class="mobileTitle" aria-controls="overviewBody">Tổng quan</button><button class="widen"></button></div><div id="overviewBody" class="bodyPane"><h2></h2><div class="storyText"></div></div>'
  const handle=panel.querySelector('.resizeHandle')
  function normalWidth(){
   return Math.round(panel.parentElement===side?limit(innerWidth*.29,345,448):limit(innerWidth*.26,295,365))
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
 panel.snapshot=snapshot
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
