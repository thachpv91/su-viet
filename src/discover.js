// Mốc sự kiện dùng cho thước năm, danh sách thời kỳ và tìm kiếm.
const searchRecords=db.filter(Boolean)
const moments=searchRecords.filter(e=>e.r===0&&e.type==='Sự kiện'&&e.a===e.b)
 .sort((a,b)=>a.a-b.a||a.id-b.id)
// Hai mốc trước, bài đang đọc và hai mốc sau trên cùng dòng lịch sử.
function nearbyMoments(e){
 if(e.a!==e.b)return []
 const list=searchRecords.filter(x=>x===e||x.r===e.r&&x.type==='Sự kiện'&&x.a===x.b)
  .sort((a,b)=>a.a-b.a||a.id-b.id)
 const from=Math.max(0,Math.min(list.indexOf(e)-2,list.length-5))
 return list.slice(from,from+5).map(x=>({id:x.id,year:x.a,when:stamp(x),title:x.record.title,current:x===e}))
}
let stopPanelRuler
function mountPanelRuler(e){
 stopPanelRuler?.()
 stopPanelRuler=null
 const root=article.querySelector('.ruler'),near=nearbyMoments(e)
 root.hidden=near.length<2
 if(root.hidden)return
 const periods=db.filter(x=>x.r===e.r&&x.type==='Giai đoạn').sort((a,b)=>a.a-b.a).map(x=>x.record)
 stopPanelRuler=mountRuler(root,{title:e.record.title,start:e.a,end:e.b},periods,near,{pick:jump,others:contemporaryLines(e),browse:e.r===0&&browseMoments})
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
 const q=normalizeSearch(value).replace(/^nam\s+(?=-?\d)/,''),results=$('results')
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
    ...(e.record.undatedWorks||[]).flatMap(w=>[w.title,w.author]),...legendsOf(e).map(w=>w.title)].join(' ')).includes(q))other.push(e)
  }
  results.innerHTML=group('Theo tên',titles)+group('Liên quan',other)
 }
 if(!results.childElementCount)results.textContent='Chưa tìm thấy. Thử tên ngắn hơn hoặc nhập một năm.'
}
