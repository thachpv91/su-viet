// A chronological reading view. Keep the timeline mounted for existing deep links.
const discovery=$('discover')
const searchRecords=db.filter(Boolean)
const moments=searchRecords.filter(e=>e.r===0&&e.type==='Sự kiện'&&e.a===e.b)
 .sort((a,b)=>a.a-b.a||a.id-b.id)
function showMoment(){
 const hash=location.hash
 const event=hash?moments.find(e=>hash==='#moc-'+e.id):moments.find(e=>e.a===1288)
 discovery.hidden=!event
 if(!event)return false
 modal.close()
 closeReader()
 const pos=moments.indexOf(event)
 const photo=firstPhoto(event)
 const period=periodOf(event)
 const rulers=db.filter(e=>e.r===0&&e.type==='Vua'&&e.a<=event.a&&event.a<=e.b)
 const context=[period&&safe(period.t),rulers.length===1&&safe(rulers[0].t)].filter(Boolean).join(' · ')
 const from=Math.max(0,Math.min(pos-2,moments.length-5))
 const links=moments.slice(from,from+5).map(e=>
  '<a href="#moc-'+e.id+'" '+(e===event?'aria-current="page"':'')+'><span>'+stamp(e)+'</span><b>'+safe(e.t)+'</b></a>').join('')
 discovery.innerHTML=`
  <div class="discoverWrap">
   <div class="discoverIntro">
    <div class="momentDate">${stamp(event)}</div>
    <div class="momentContext">${context}</div>
    <h1 tabindex="-1">${safe(event.t)}</h1>
    <p>${safe(event.record.summary)}</p>
    <div class="momentActions">
     <button onclick="openReader(${event.id})">Đọc chi tiết →</button>
     <button onclick="showOnTimeline(${event.id})">Xem trên trục năm</button>
    </div>
   </div>
   ${photo?'<figure><img alt="'+safe(photo.caption)+'" src="'+photoURL(photo.id)+'"><figcaption>'+safe(photo.caption)+'</figcaption></figure>':''}
   <div class="momentList"><div class="momentHeading"><h2>Các mốc sự kiện</h2><button onclick="browseMoments()">Chọn thời kỳ ▾</button></div>${links}</div>
  </div>`
 discovery.scrollTop=0
 if(hash)discovery.querySelector('h1').focus({preventScroll:true})
 return true
}
function showOnTimeline(id){
 const y=db[id].a
 const a=limit(y-60,MIN,MAX-120)
 location.hash='view=1&rows=0&from='+a+'&to='+(a+120)+'&year='+y+'&panel='+(innerWidth<=800?'closed':'open')
}

function browseMoments(){
 const groups=new Map()
 for(const event of moments){
  const name=periodOf(event)?.t||'Các mốc khác'
  if(!groups.has(name))groups.set(name,[])
  groups.get(name).push(event)
 }
 show('Sự kiện Việt Nam',Array.from(groups,([name,list])=>
  '<details class="momentPeriod"><summary>'+safe(name)+'<small>'+stamp(list[0])+
  (list.length>1?' – '+stamp(list.at(-1)):'')+'</small></summary>'+items(list)+'</details>'
 ).join(''))
}

const normalizeSearch=text=>text.trim().toLowerCase().normalize('NFD')
 .replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d')
function find(value){
 const q=normalizeSearch(value),results=$('results')
 if(!q){
  results.innerHTML='<p>Thử tìm theo tên hoặc năm</p>'+['Bạch Đằng','Nhà Trần','1288','208 TCN'].map(label=>
   '<button class="suggestion">'+label+'</button>').join('')
  for(const button of results.querySelectorAll('button'))button.onclick=()=>{
   $('q').value=button.textContent
   find(button.textContent)
   $('q').focus()
  }
  return
 }
 const match=q.match(/^(-?\d+)\s*(tcn)?$/)
 const y=match&&Number(match[1])*(match[2]?-1:1)
 const group=(title,list)=>list.length?'<h3>'+title+'</h3>'+items(list):''
 if(y){
  const exact=[],spanning=[]
  for(const e of searchRecords){
   if(e.a===y&&e.b===y)exact.push(e)
   else if(e.a<=y&&y<=e.b)spanning.push(e)
  }
  results.innerHTML=group('Mốc năm '+fmt(y),exact)+group('Cùng thời',spanning)
 }else{
  const titles=[],other=[]
  for(const e of searchRecords){
   if(normalizeSearch(e.t).includes(q))titles.push(e)
   else if(normalizeSearch([stamp(e),names[e.r],e.record.work?.author,
    ...(e.record.undatedWorks||[]).flatMap(w=>[w.title,w.author])].join(' ')).includes(q))other.push(e)
  }
  results.innerHTML=group('Theo tên',titles)+group('Liên quan',other)
 }
 if(!results.childElementCount)results.textContent='Chưa tìm thấy. Thử tên ngắn hơn hoặc nhập một năm.'
}
