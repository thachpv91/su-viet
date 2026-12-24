let compact=false
try{compact=localStorage.getItem('sv13-compact')==='1'}catch{}
function density(on){
 compact=on;cat=''
 try{localStorage.setItem('sv13-compact',on?'1':'0')}catch{}
 modal.close();draw()
}
const sequence=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i)
const houses=[
 [108,'Âu Lạc',[109]],[113,'Trưng Vương',[114]],[121,'Vạn Xuân',[122]],
 [127,'Buổi đầu tự chủ',[]],[0,'Nhà Ngô',[300,301,302]],[1,'12 sứ quân',[]],
 [2,'Nhà Đinh',[83,84]],[3,'Tiền Lê',[85,86,87]],[4,'Nhà Lý',sequence(63,71)],
 [5,'Nhà Trần',sequence(28,40)],[6,'Nhà Hồ',[303,304]],[7,'Thuộc Minh',[]],[8,'Chuyển tiếp',[]],
 [9,'Lê sơ',sequence(72,82)],[10,'Nhà Mạc',sequence(305,309)],
 [161,'Lê Trung hưng',sequence(310,326),1533],[162,'Tây Sơn',[327,328,329],1778],
 [163,'Nhà Nguyễn',[330,331,332,333,350,351,...sequence(334,340)],1802,1945]
].filter(([id])=>db[id]).map(([id,name,ids,a=db[id].a,b=db[id].b])=>({id,name,a,b,ids:ids.filter(i=>db[i])}))
function goHouse(id){
 const h=houses.find(h=>h.id===id)
 trackContent(id)
 if(solo()&&rows[0]!==0)rows=[0];else if(!rows.includes(0))rows.unshift(0)
 gotoYears(h.a,h.b)
}
function goKing(id){
 jump(id);if(innerWidth<=800)side.style.height='190px'
}
function houseIndex(active){
 const fold=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll('đ','d')
 const target=active??houses.find(h=>h.ids.includes(selected)||h.id===selected)?.id
 show('Triều đại và các đời vua','<input id="houseFind" type="search" placeholder="Tìm triều đại, tên vua hoặc năm" aria-label="Tìm triều đại, tên vua hoặc năm"><div id="tree"></div>')
 modal.classList.add('houseIndex')
 const tree=$('tree')
 function refresh(){
 const q=fold($('houseFind').value.trim())
 tree.innerHTML=houses.map(h=>{
 const dates=fmt(h.a)+'–'+fmt(h.b),match=fold(h.name+' '+dates).includes(q)||(/^\d+$/.test(q)&&h.a<=+q&&h.b>+q)
 const ids=h.ids.filter(id=>match||fold(db[id].t+' '+stamp(db[id])).includes(q)).sort((a,b)=>Number(fold(db[b].t)===q)-Number(fold(db[a].t)===q))
 if(!match&&!ids.length)return ''
 const title='<strong>'+h.name+'</strong><small>'+dates+'</small>'
 if(!ids.length)return '<button class="interlude" onclick="goHouse('+h.id+')">'+title+'</button>'
 return `<details data-house="${h.id}" ${q||target===h.id?'open':''}><summary>${title}</summary><button class="focusHouse" onclick="goHouse(${h.id})">Xem toàn giai đoạn trên trục</button>${ids.map(id=>`<button class="kingLink" onclick="goKing(${id})"><span>${db[id].t}</span><small>${stamp(db[id])}</small></button>`).join('')}</details>`
 }).join('')||'<p>Không tìm thấy. Thử tên khác hoặc bỏ dấu.</p>'
 }
 $('houseFind').oninput=refresh;refresh()
 const current=tree.querySelector('details[open]')
 if(current)tree.scrollTop=current.offsetTop-tree.offsetTop
}
const measure=document.createElement('canvas').getContext('2d')
const widths=new Map()
function textSize(name){
 if(!widths.has(name)){measure.font='bold 13px Arial';widths.set(name,Math.ceil(measure.measureText(name).width))}
 return widths.get(name)
}
function dynastyBars(data,w,x,reigns=false){
 const narrow=[],parts=[]
 const inside={0:'Ngô',2:'Đinh',4:'Lý',5:'Trần',6:'Hồ',10:'Mạc'}
 for(const e of data.filter(e=>e.type===(reigns?'Vua':'Giai đoạn')).sort((a,b)=>a.a-b.a)){
  const l=Math.max(0,x(e.a)),u=Math.min(w,x(e.b))-l
  if(u<=0&&!e.record.briefReign)continue
  const full=reigns?e.record.title:e.record.short||e.record.title
  const name=textSize(full)+14<=u?full:inside[e.id]||full
  const display=textSize(name)+10<=u
  if(!display)narrow.push({ids:[e.id],name,width:Math.min(w-6,textSize(name)+(w<270?6:14)),p:l+u/2})
  parts.push({e,l,u,name,display})
 }
 const cost=a=>a.reduce((s,v)=>s+v.width+4,0)
 const split=()=>{
  if(cost(narrow)<=w-2)return [narrow,[]]
  let best=Infinity,pair
  for(let i=1;i<narrow.length;i++){
   let a=narrow.slice(0,i),b=narrow.slice(i),score=Math.max(cost(a),cost(b))
   if(score<best){pair=[a,b];best=score}
  }
  return pair||[narrow,[]]
 }
 let bands=split()
 while(narrow.length>1&&bands.some(a=>cost(a)>w-2)){
  let i=0,best=Infinity
  for(let j=0;j<narrow.length-1;j++){
   const a=narrow[j],b=narrow[j+1],score=b.p-a.p+(a.ids.includes(selected)||b.ids.includes(selected)?1e5:0)
   if(score<best){best=score;i=j}
  }
  let a=narrow[i],b=narrow[i+1],ids=a.ids.concat(b.ids),name=ids.length+(reigns?' vua':' kỳ')
  narrow.splice(i,2,{ids,name,p:(a.p+b.p)/2,width:textSize(name)+18})
  bands=split()
 }
 const top=bands[0].length?54:19,bottom=bands[1].length?52:0
 let html=parts.map(({e,l,u,name,display})=>{
 const [bg,fg]=pal[reigns?(e.id%2?0:3):e.c]
 return `<button class="bar houseBar ${selected===e.id?'selected':''}" style="left:${l}px;width:${Math.max(1,u-(u>5?2:0))}px;top:${top}px;background:${bg};color:${fg};font-size:${textSize(name)*1.35+12<=u?15:13}px" title="${e.t} · ${stamp(e)}" aria-label="${e.t} · ${stamp(e)}" onclick="detail(${e.id})">${display?'<span>'+safe(name)+'</span>':''}${display&&u>102?'<small>'+stamp(e)+'</small>':''}</button>`
 }).join('')
 bands.forEach((band,k)=>{
  let left=3,room=cost(band)
  for(const o of band){
   let l=limit(o.p-o.width/2,left,w-room+1),mid=l+o.width/2
   room-=o.width+4;left=l+o.width+4
   const y=k?top+54:top,dy=k?1:-1,id=o.ids[0],many=o.ids.length>1
   const title=o.ids.map(i=>db[i].t+' · '+stamp(db[i])).join(', ')
   const cmd=many&&reigns?"show('Các đời vua',items(["+o.ids+"].map(i=>db[i])))":many?"show('Các thời kỳ',items(["+o.ids+"].map(i=>db[i])))":"goKing("+id+")"
   html+=`<svg class="leader" width="${w}" height="${top+54+bottom}" aria-hidden="true"><path d="M${o.p} ${y} L${mid} ${y+dy*16}"/><circle cx="${o.p}" cy="${y}" r="2"/></svg><button title="${title}" aria-label="${title}" class="houseTag ${o.ids.includes(selected)?'selected':''}" style="left:${l}px;width:${o.width}px;top:${k?y+16:y-49}px" onclick="${cmd}">${safe(o.name)}</button>`
  }
 })
 return {html,offset:top-19+bottom}
}
