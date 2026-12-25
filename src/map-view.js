// Dùng chung cho hộp lược đồ và bài đọc. Trả về SVG tự chứa màu để hiện được trong shadow DOM.
// width: bề rộng thật trên màn hình, giúp chữ giữ cỡ dễ đọc ở mọi khung.
const mapPen=document.createElement('canvas').getContext('2d')
const mapSides=[[1,0],[-1,0],[0,1],[0,-1],[1,.5],[1,-.5],[-1,.5],[-1,-.5],[.5,1],[-.5,1],[.5,-1],[-.5,-1],[1,1],[-1,1],[1,-1],[-1,-1]]
const mapPlace=s=>s.split(/ \(|, /)[0]
function mapView(id,n,action,width=640){
 const steps=db[id].record.campaign.steps,m=pack.maps[id]
 const k=360/Math.max(280,width),small=width<480,font=small?11.5:13.5,line=small?21:25,badge=small?8:9.5,pad=small?5:7
 mapPen.font='bold '+font+'px Arial'
 // Các mốc gần nhau dùng chung một nhãn để số không đè lên nhau.
 const groups=[]
 m.points.forEach(([x,y],i)=>{
  const near=groups.filter(g=>g.some(p=>Math.hypot(p.x-x,p.y-y)<24*k))
  const merged=near.flat().concat({x,y,i})
  near.forEach(g=>groups.splice(groups.indexOf(g),1))
  groups.push(merged.sort((a,b)=>a.i-b.i))
 })
 const labels=groups.map(points=>{
  const rows=[]
  for(const {i} of points){
   const name=mapPlace(steps[i].place),row=rows.find(r=>r.name===name)
   if(row)row.ids.push(i);else rows.push({name,ids:[i]})
  }
  const w=Math.max(...rows.map(r=>r.ids.length*(badge*2+4)+mapPen.measureText(r.name).width))+pad*2+4
  const x=points.reduce((s,p)=>s+p.x,0)/points.length/k,y=points.reduce((s,p)=>s+p.y,0)/points.length/k
  return {points,rows,x,y,w,h:rows.length*line+6}
 })
 const W=360/k,H=226/k
 const furniture=[{x:0,y:0,w:38,h:52},{x:0,y:H-34,w:m.scale/k+76,h:34}]
 const dots=m.points.map(([x,y])=>({x:x/k-8,y:y/k-8,w:16,h:16}))
 const hit=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y))
 const spots=l=>{
  const {x,y,w,h}=l,out=[]
  // Ưu tiên bên phải, bên trái, dưới, trên; hết chỗ mới thử góc chéo và khoảng cách xa hơn.
  for(const gap of [14,30,48,70])for(const [u,v] of mapSides)out.push([x-w/2+u*(w/2+gap),y-h/2+v*(h/2+gap)])
  return out.map(([a,b],j)=>({x:limit(a,4,Math.max(4,W-w-4)),y:limit(b,4,Math.max(4,H-h-4)),w,h,cost:j%mapSides.length*2+Math.floor(j/mapSides.length)*30}))
 }
 // Đường dẫn từ điểm tới nhãn. Đếm phần đường dẫn chui dưới nhãn khác để tránh rối mắt.
 const tip=(l,b)=>[limit(l.x,b.x+6,b.x+b.w-6),limit(l.y,b.y+6,b.y+b.h-6)]
 const under=(l,b,o)=>{
  const [u,v]=tip(l,b)
  let n=0
  for(let t=0;t<=1;t+=.1){const x=l.x+(u-l.x)*t,y=l.y+(v-l.y)*t;if(x>o.x&&x<o.x+o.w&&y>o.y&&y<o.y+o.h)n++}
  return n
 }
 for(const l of labels)l.spots=spots(l).map(box=>({...box,cost:box.cost+dots.reduce((s,d)=>s+hit(box,d)*20,0)+furniture.reduce((s,f)=>s+hit(box,f)*3,0)}))
 const pair=(l,a,o,b)=>hit(a,b)*20+(under(l,a,b)+under(o,b,a))*150
 let least=Infinity
 for(let first=0;first<labels.length;first++){
  const order=labels.map((_,i)=>labels[(first+i)%labels.length]),pick=new Map()
  for(let pass=0;pass<4;pass++)for(const l of order){
   let best=Infinity,found
   for(const box of l.spots){
    let cost=box.cost
    for(const [o,b] of pick)if(o!==l&&cost<best)cost+=pair(l,box,o,b)
    if(cost<best){best=cost;found=box}
   }
   pick.set(l,found)
  }
  const all=[...pick]
  const total=all.reduce((s,[l,a],i)=>s+a.cost+all.slice(i+1).reduce((t,[o,b])=>t+pair(l,a,o,b),0),0)
  if(total<least){least=total;for(const [l,box] of pick)l.box=box}
 }
 const f=v=>+v.toFixed(1)
 const leaders=labels.map(l=>`<path d="M${f(l.x)} ${f(l.y)}L${tip(l,l.box).map(f).join(' ')}" stroke="#4d3b2c" stroke-width="1.4"/>`).join('')
 const marks=m.points.map(([x,y],i)=>i===n?'':`<circle cx="${f(x/k)}" cy="${f(y/k)}" r="4.5" fill="#4d3b2c" stroke="#fff" stroke-width="1.6"/>`).join('')
 const [ax,ay]=m.points[n].map(v=>f(v/k))
 const active=`<circle cx="${ax}" cy="${ay}" r="12" fill="#a83724" fill-opacity=".22"/><circle cx="${ax}" cy="${ay}" r="6" fill="#a83724" stroke="#fff" stroke-width="2"/>`
 const cards=labels.map(({box:b,rows})=>{
  const now=rows.some(r=>r.ids.includes(n))
  return `<rect x="${f(b.x)}" y="${f(b.y)}" width="${f(b.w)}" height="${b.h}" rx="8" fill="#fffefa" fill-opacity=".95" stroke="${now?'#a83724':'#b9ab94'}" stroke-width="${now?1.8:1}"/>`+rows.map((r,j)=>{
   const cy=b.y+3+line*(j+.5),end=b.x+pad+r.ids.length*(badge*2+4)
   return r.ids.map((i,q)=>{
    const on=i===n,cx=b.x+pad+badge+q*(badge*2+4),run=action(i)
    // Tên chung của nhiều mốc thuộc về số đầu tiên.
    const name=q?'':`<text x="${f(end+1)}" y="${f(cy+font*.35)}" font-size="${font}" font-weight="${r.ids.includes(n)?'bold':'600'}" fill="${r.ids.includes(n)?'#8f2c1b':'#33291f'}">${safe(r.name)}</text>`
    const area=q?`<rect x="${f(cx-badge-2)}" y="${f(cy-line/2)}" width="${badge*2+4}" height="${line}" fill="transparent"/>`:`<rect x="${f(b.x)}" y="${f(cy-line/2)}" width="${f(b.w)}" height="${line}" fill="transparent"/>`
    return `<g data-step="${i}" tabindex="0" role="button" ${on?'aria-current="step" ':''}aria-label="${i+1}. ${safe(steps[i].when)} · ${safe(steps[i].place)}" onclick="${run}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();${run}}">${area}<circle cx="${f(cx)}" cy="${f(cy)}" r="${badge}" fill="${on?'#a83724':'#efe6d6'}" stroke="${on?'#a83724':'#8a745a'}"/><text x="${f(cx)}" y="${f(cy+(small?3.8:4.3))}" text-anchor="middle" font-size="${small?10.5:12}" font-weight="bold" fill="${on?'#fff':'#46362a'}">${i+1}</text>${name}</g>`
   }).join('')
  }).join('')
 }).join('')
 const bar=m.scale/k
 return `<svg class="geo" viewBox="0 0 ${f(W)} ${f(H)}" font-family="Arial,sans-serif" role="group" aria-label="Lược đồ vị trí gần đúng của các mốc"><rect width="${f(W)}" height="${f(H)}" fill="#c4dfe6"/><g transform="scale(${(1/k).toFixed(4)})"><path d="${m.land}" fill="#f5f0e0" stroke="#7fa3a8" stroke-width="${(1.2*k).toFixed(2)}"/><path d="${m.water}" fill="none" stroke="#6fb0c6" stroke-linejoin="round" stroke-linecap="round" stroke-width="${(2.2*k).toFixed(2)}"/></g><g pointer-events="none"><path d="M20 10l-6 18 6-4 6 4Z" fill="#4d3b2c"/><text x="20" y="42" font-size="12" font-weight="bold" text-anchor="middle" fill="#4d3b2c">B</text><g transform="translate(12 ${f(H-13)})"><path d="M0 -5V0H${f(bar)}V-5" fill="none" stroke="#4d3b2c" stroke-width="2"/><text x="${f(bar+7)}" y="2" font-size="12" font-weight="bold" fill="#4d3b2c" stroke="#fff" stroke-width="3" stroke-opacity=".8" paint-order="stroke">${m.km} km</text></g>${leaders}${marks}${active}</g>${cards}</svg>`
}
const mapNote='<p class="mapNote">Vị trí ước lệ trên nền địa lý hiện đại. Số chỉ thứ tự diễn giải, không thể hiện đường hành quân hay biên giới. <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a></p>'
