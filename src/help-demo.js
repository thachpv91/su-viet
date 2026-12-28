// Hoạt cảnh ở trang Cách khám phá: vẽ một trục thời gian thu nhỏ và diễn lại các thao tác chính.
// Mỗi khung hình chỉ phụ thuộc vào thời điểm t nên có thể tua tới bất kỳ bước nào.
// Các cảnh: kéo, phóng to, đánh dấu năm, mở bài, xem video, lược đồ, chi tiết.
const demoScenes=[4600,3200,2800,4200,5400,6600,5800]
const demoTotal=demoScenes.reduce((a,b)=>a+b)
const demoStart=i=>demoScenes.slice(0,i).reduce((a,b)=>a+b,0)
// Mỗi nút bước mở đầu ở một cảnh. Kéo và phóng to chung một bước.
const demoSteps=[0,2,3,4,5,6].map((scene,i,all)=>({from:demoStart(scene),to:demoStart(all[i+1]??demoScenes.length)}))
// Các hàng khi mở Chi tiết. Mốc ghi số âm nằm bên trái điểm năm để khỏi đè nhau.
const demoRows=[['Đời vua',1,[28,29,30,31,32,33,34]],['Sự kiện',2,[-42,43]],['Nhân vật',3,[-92,52]],['Văn hóa',5,[-53,54]],['Văn học',4,[98]]]
// far: hiện ở mọi mức. wide: chỉ khi khung đủ rộng. near: chỉ khi phóng to.
const demoLanes=[
 {r:0,events:[[41,'far'],[42,'near'],[43,'far'],[174,'far'],[188,'far']]},
 {r:1,events:[[45,'wide'],[46,'far'],[424,'near wide'],[428,'far'],[438,'wide'],[440,'far']]}
]
const demoMark=1335
// Tên rút gọn cho vừa thẻ nhỏ trong hoạt cảnh.
const demoNames={42:'Chống Mông Cổ',46:'Magna Carta',428:'Columbus đến Caribe',438:'Nhà Thanh vào Bắc Kinh',440:'Hoa Kỳ độc lập'}
function demoCaptions(){
 const touch=matchMedia('(pointer:coarse)').matches
 return touch?[
  ['Vuốt và tách ngón','Vuốt để đổi năm. Tách hai ngón để phóng to, càng gần càng hiện nhiều mốc.'],
  ['Chạm chỗ trống','Vạch năm hiện ở mọi dòng để bạn so ngang.'],
  ['Chạm một thẻ','Mở bài viết, ảnh và nguồn. Kéo mép trên của bảng để xem rộng hơn.'],
  ['Xem video','Thẻ có dấu ▶ là có video, xem ngay trong bài.'],
  ['Mở lược đồ','Đi lần lượt từng mốc của một chiến dịch.'],
  ['Chạm Chi tiết','Tách riêng đời vua, sự kiện, nhân vật, văn hóa, văn học.']
 ]:[
  ['Kéo và phóng to','Kéo để đổi năm. Giữ Ctrl hoặc ⌘ rồi cuộn để phóng to, càng gần càng hiện nhiều mốc.'],
  ['Bấm chỗ trống','Vạch năm hiện ở mọi dòng để bạn so ngang.'],
  ['Bấm một thẻ','Mở bài viết, ảnh và nguồn. Thanh triều đại cũng bấm được.'],
  ['Xem video','Thẻ có dấu ▶ là có video, xem ngay trong bài.'],
  ['Mở lược đồ','Đi lần lượt từng mốc của một chiến dịch.'],
  ['Bấm Chi tiết','Tách riêng đời vua, sự kiện, nhân vật, văn hóa, văn học.']
 ]
}
function demoHTML(){
 return '<div class="helpDemo"><div class="demoStage"><canvas role="img" aria-label="Hoạt cảnh minh họa cách kéo, phóng to, đánh dấu năm, mở bài, xem video, lược đồ và chi tiết trên trục thời gian"></canvas><button class="demoPause"></button></div>'+
  '<ol>'+demoCaptions().map(([name,text],i)=>'<li><button data-step="'+i+'"><i><u></u></i><b>'+name+'</b><small>'+text+'</small></button></li>').join('')+'</ol></div>'
}
function mountDemo(root){
 const canvas=root.querySelector('canvas'),g=canvas.getContext('2d')
 const pause=root.querySelector('.demoPause'),steps=[...root.querySelectorAll('[data-step]')]
 const touch=matchMedia('(pointer:coarse)').matches
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches
 const photo=new Image()
 photo.onload=()=>{if(!playing)paintFrame()}
 photo.src=photoURL(5)
 let t=0,playing=!still,seen=true,last=0,W=0,H=0
 const clamp=v=>Math.max(0,Math.min(1,v))
 const ease=v=>{v=clamp(v);return v<.5?4*v*v*v:1-Math.pow(-2*v+2,3)/2}
 const part=(ms,from,to)=>ease((ms-from)/(to-from))
 const mix=(a,b,k)=>a+(b-a)*k
 const box=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)}
 const fade=(k,draw)=>{if(k<=0)return;g.save();g.globalAlpha*=clamp(k);draw();g.restore()}
 function text(s,x,y,{font='13px Arial',color='#302c25',align='left',max=0}={}){
  g.font=font;g.fillStyle=color;g.textAlign=align
  if(max&&g.measureText(s).width>max){
   while(s&&g.measureText(s+'…').width>max)s=s.slice(0,-1)
   s=s.trimEnd()+'…'
  }
  g.fillText(s,x,y)
 }
 function lines(s,max,font){
  g.font=font
  const out=['']
  for(const word of s.split(' ')){
   const next=(out.at(-1)+' '+word).trim()
   if(out.at(-1)&&g.measureText(next).width>max)out.push(word)
   else out[out.length-1]=next
  }
  return out
 }
 // Trạng thái của trục tại thời điểm t: khoảng năm, vạch năm, bảng đọc và vị trí tay.
 function stateAt(t){
  const ms=i=>t-demoStart(i)
  const drag1=part(ms(0),700,1800),drag2=part(ms(0),2500,3600)
  const zoomed=part(ms(1),600,2500)
  const span=600*Math.pow(160/600,zoomed),k=(1288-990)/600
  const from=zoomed?1288-k*span:1480-245*(drag1+drag2)
  return {ms,drag1,drag2,zoomed,span,from,x:y=>(y-from)/span*W,
   mark:part(ms(2),1150,1500),panel:part(ms(3),1200,1800)*(1-part(ms(6),0,500)),detail:part(ms(6),1500,2500)}
 }
 const laneTop=i=>14+i*(H-14)/2
 const cardHeight=()=>W<500?54:40
 function cardBox(e,s,i){
  const w=W<500?96:142,x=s.x(e.a)
  // Hai mốc sát năm tách về hai phía khi phóng to.
  const l=e.id===42?x-w+14:e.id===43?mix(x-w/2,x-14,s.zoomed):x-w/2
  return [l,laneTop(i)+85,w,cardHeight()]
 }
 function linkBox(i){
  g.font='bold 14px Georgia,serif'
  return [20+g.measureText(names[demoLanes[i].r]).width,laneTop(i)+13,42]
 }
 function drawLane(lane,i,s){
  const y=laneTop(i),ink=colors[lane.r],axis=y+72
  text(names[lane.r],10,y+13,{font:'bold 14px Georgia,serif',color:ink})
  const [lx,ly,lw]=linkBox(i)
  text('Chi tiết',lx,ly,{font:'12px Arial',color:ink})
  g.fillStyle=ink;g.fillRect(lx,ly+3,lw,1)
  for(const p of db)if(p&&p.r===lane.r&&p.type==='Giai đoạn'&&p.b>s.from&&p.a<s.from+s.span){
   const l=Math.max(0,s.x(p.a))+1,r=Math.min(W,s.x(p.b))-1
   if(r-l<2)continue
   const on=p.a<=1288&&p.b>1288
   box(l,y+20,r-l,24,5)
   g.fillStyle=ink;g.globalAlpha=on?.24:.11;g.fill();g.globalAlpha=1
   if(r-l>44)text(p.record.short||p.record.title,(l+r)/2,y+36,{font:'bold 12px Arial',color:ink,align:'center',max:r-l-12})
  }
  g.strokeStyle=ink;g.lineWidth=1
  g.beginPath();g.moveTo(0,axis);g.lineTo(W,axis)
  const gap=[10,20,50,100,200].find(n=>n/s.span*W>=52)||200
  for(let year=Math.ceil(s.from/gap)*gap;year<=s.from+s.span;year+=gap){
   const x=s.x(year)
   g.moveTo(x,axis-5);g.lineTo(x,axis)
   // Nhường chỗ cho nhãn của năm đang đánh dấu.
   fade(Math.abs(x-s.x(demoMark))<42?1-s.mark:1,()=>text(String(year),x,axis-9,{font:'12px Arial',color:'#6b6255',align:'center'}))
  }
  g.globalAlpha=.6;g.stroke();g.globalAlpha=1
  for(const [id,when] of lane.events){
   const e=db[id],wide=when.includes('wide')&&W<500,near=when.includes('near')
   // Mốc chỉ đủ chỗ ở khung rộng vẫn hiện trên khung hẹp khi đã phóng to.
   const alpha=near&&!(when.includes('wide')&&!wide)||wide?clamp((s.zoomed-.55)*3):1
   const [l,top,w,h]=cardBox(e,s,i),x=s.x(e.a)
   if(l>W||l+w<0)continue
   fade(alpha*(1-s.detail*1.6),()=>{
    const open=id===43&&s.ms(3)>900&&s.ms(6)<0
    g.strokeStyle=g.fillStyle=ink;g.lineWidth=1
    g.beginPath();g.moveTo(x,axis);g.lineTo(x,top);g.stroke()
    g.beginPath();g.arc(x,axis,4,0,7);g.fill()
    box(l,top,w,h,7);g.fillStyle=open?'#fbeee7':'#fffefa';g.fill()
    g.strokeStyle=open?ink:'#ddd5c6';g.lineWidth=open?1.8:1;g.stroke()
    text(String(e.a),l+9,top+16,{font:'bold 12px Arial',color:ink})
    if(e.record.videos)playBadge(l+42,top+7,15,11)
    const name=demoNames[id]||e.record.title
    if(W<500)lines(name,w-16,'12px Arial').slice(0,2).forEach((row,n)=>text(row,l+9,top+31+n*14,{font:'12px Arial',max:w-14}))
    else text(name,l+9,top+32,{font:'12px Arial',max:w-18})
   })
  }
  if(s.mark){
   const x=s.x(demoMark)
   fade(s.mark,()=>{
    box(x-22,axis-24,44,20,5);g.fillStyle=ink;g.fill()
    text(String(demoMark),x,axis-10,{font:'bold 12px Arial',color:'#fff',align:'center'})
   })
  }
 }
 function playBadge(x,y,w,h){
  box(x,y,w,h,h*.28);g.fillStyle='#a83724';g.fill()
  const k=h*.27
  g.beginPath();g.moveTo(x+w/2-k*.8,y+h/2-k);g.lineTo(x+w/2+k*1.1,y+h/2);g.lineTo(x+w/2-k*.8,y+h/2+k);g.closePath()
  g.fillStyle='#fff';g.fill()
 }
 // Ảnh phủ kín khung, có thể phóng và trượt nhẹ.
 function cover(x,y,w,h,r,zoomed=1,shift=0){
  if(!photo.complete||!photo.naturalWidth)return
  const k=Math.max(w/photo.naturalWidth,h/photo.naturalHeight)*zoomed
  const iw=photo.naturalWidth*k,ih=photo.naturalHeight*k
  g.save();box(x,y,w,h,r);g.clip()
  g.drawImage(photo,x+(w-iw)*(.5+shift),y+(h-ih)/2,iw,ih);g.restore()
 }
 function panelBox(s){
  const low=W<500,w=low?W:Math.min(270,W*.42),h=low?H*.68:H
  const l=low?0:W-w*s.panel,y=low?H-h*s.panel:0
  const ph=low?64:82,pw=low?88:w-28-86,px=l+14,py=y+(low?14:36)
  return {low,l,y,w,h,photo:[px,py,pw,ph],video:[px+pw+6,py,low?72:80,ph],map:[px,y+h-38,w-28,28]}
 }
 function drawPanel(s){
  if(!s.panel)return
  const e=db[43],p=panelBox(s),{low,l,y,w,h}=p,[px,py,pw,ph]=p.photo,[vx,vy,vw,vh]=p.video,[mx,my,mw,mh]=p.map
  g.save()
  g.shadowColor='rgba(60,40,20,.22)';g.shadowBlur=18
  box(l,y,w,h+12,low?[14,14,0,0]:0);g.fillStyle='#fffefa';g.fill()
  g.restore()
  cover(px,py,pw,ph,8)
  box(vx,vy,vw,vh,8);g.fillStyle='#2f2a24';g.fill()
  playBadge(vx+vw/2-15,vy+vh/2-19,30,21)
  text('Video',vx+vw/2,vy+vh/2+18,{font:'bold 12px Arial',color:'#fff',align:'center'})
  const tx=low?vx+vw+10:px,ty=low?py+18:py+ph+20
  text('1288',tx,ty,{font:'bold 13px Arial',color:colors[0]})
  if(low)lines(e.record.title,l+w-tx-8,'bold 16px Georgia,serif').forEach((row,i)=>text(row,tx,ty+20+i*19,{font:'bold 16px Georgia,serif'}))
  else text(e.record.title,tx,ty+21,{font:'bold 18px Georgia,serif',max:l+w-tx-10})
  const top=low?py+ph+21:ty+42,room=Math.max(1,Math.floor((my-8-top)/17)+1)
  const all=lines(e.record.summary,w-28,'13px Arial'),shown=all.slice(0,room)
  if(all.length>room)shown[room-1]=shown[room-1].replace(/[\s.,]*$/,'…')
  shown.forEach((row,i)=>fade((s.ms(3)-1600-i*110)/300,()=>text(row,px,top+i*17,{color:'#4e463b'})))
  box(mx,my,mw,mh,7);g.fillStyle='#f8ede4';g.fill()
  text('Lược đồ · '+e.record.campaign.steps.length+' mốc',mx+11,my+18,{font:'bold 13px Arial',color:'#a83724'})
  text('›',mx+mw-11,my+19,{font:'bold 17px Arial',color:'#a83724',align:'right'})
 }
 // Khung nở ra từ nút vừa bấm rồi thu lại ở cuối cảnh.
 function grow(scene,from,to){
  const ms=scene.ms,k=part(ms,1050,1550)*(1-part(ms,scene.length-380,scene.length-20))
  return [k,from.map((v,i)=>mix(v,to[i],k))]
 }
 function drawVideo(s){
  const ms=s.ms(4),v=db[43].record.videos?.[0]
  if(ms<1050||ms>demoScenes[4]||!v)return
  const w=Math.min(W-24,(H-24)*16/9),h=w*9/16
  const [k,[x,y,bw,bh]]=grow({ms,length:demoScenes[4]},panelBox(s).video,[(W-w)/2,(H-h)/2,w,h])
  fade(k*.45,()=>{g.fillStyle='#302c25';g.fillRect(0,0,W,H)})
  fade(k*4,()=>{
   const run=clamp((ms-1500)/(demoScenes[4]-1900))
   box(x,y,bw,bh,10);g.fillStyle='#2f2a24';g.fill()
   cover(x,y,bw,bh,10,1.12+run*.2,-.3+run*.6)
   g.save();box(x,y,bw,bh,10);g.clip()
   const shade=g.createLinearGradient(0,y+bh*.5,0,y+bh)
   shade.addColorStop(0,'rgba(20,16,12,0)');shade.addColorStop(1,'rgba(20,16,12,.85)')
   g.fillStyle=shade;g.fillRect(x,y,bw,bh);g.restore()
   fade((k-.7)*4,()=>{
    text(v.title,x+16,y+bh-44,{font:'bold 14px Arial',color:'#fff',max:bw-32})
    text(v.label+' · '+v.channel,x+16,y+bh-25,{font:'12px Arial',color:'#eee4d6',max:bw-32})
    box(x+16,y+bh-15,bw-32,4,2);g.fillStyle='rgba(255,255,255,.35)';g.fill()
    box(x+16,y+bh-15,Math.max(4,(bw-32)*run*.4),4,2);g.fillStyle='#e0563c';g.fill()
   })
   // Dấu phát hiện một nhịp rồi tan khi video bắt đầu chạy.
   fade(1-(ms-1500)/500,()=>playBadge(x+bw/2-27,y+bh/2-19,54,38))
  })
 }
 const mapShape=pack.maps[43],mapLand=new Path2D(mapShape.land),mapWater=new Path2D(mapShape.water)
 function drawMap(s){
  const ms=s.ms(5),stops=db[43].record.campaign.steps
  if(ms<1050||ms>demoScenes[5])return
  const low=W<500,[k,[x,y,w,h]]=grow({ms,length:demoScenes[5]},panelBox(s).map,[8,8,W-16,H-16])
  const at=Math.floor(limit((ms-1700)/1100,0,stops.length-1)),beat=((ms-1700)%1100)/1100
  fade(k*4,()=>{
   g.save();g.shadowColor='rgba(60,40,20,.3)';g.shadowBlur=20
   box(x,y,w,h,10);g.fillStyle='#fffefa';g.fill();g.restore()
   fade((k-.6)*3,()=>{
    g.save();box(x,y,w,h,10);g.clip()
    // Khung rộng: lược đồ bên trái, chữ bên phải. Khung hẹp: chữ nằm dưới.
    const mw=low?w:Math.min(w-190,h*360/226),mh=low?h*.56:h,z=Math.max(mw/360,mh/226)
    const ox=x+(mw-360*z)/2,oy=y+(mh-226*z)/2
    g.save();g.beginPath();g.rect(x,y,mw,mh);g.clip()
    g.fillStyle='#c4dfe6';g.fillRect(x,y,mw,mh)
    g.translate(ox,oy);g.scale(z,z)
    g.fillStyle='#f5f0e0';g.fill(mapLand);g.strokeStyle='#7fa3a8';g.lineWidth=1.2/z;g.stroke(mapLand)
    g.strokeStyle='#6fb0c4';g.lineWidth=2/z;g.stroke(mapWater);g.restore()
    const spots=mapShape.points.map(([a,b])=>[ox+a*z,oy+b*z])
    spots.forEach(([a,b],i)=>{
     const on=i===at
     if(on)fade(.35*(1-beat),()=>{g.beginPath();g.arc(a,b,12+beat*14,0,7);g.fillStyle='#a83724';g.fill()})
     g.beginPath();g.arc(a,b,on?12:9,0,7);g.fillStyle=on?'#a83724':i<at?'#d9b9a8':'#efe6d6';g.fill()
     g.strokeStyle=on?'#fff':'#8a745a';g.lineWidth=on?2:1;g.stroke()
     text(String(i+1),a,b+4,{font:'bold 12px Arial',color:on?'#fff':'#4d3b2c',align:'center'})
    })
    text('Vị trí ước lệ',x+10,y+mh-9,{font:'11px Arial',color:'#5b5245'})
    const tx=low?x+12:x+mw+14,room=x+w-tx-12,ty=low?y+mh+20:y+42,stop=stops[at]
    text(stop.when,tx,ty,{font:'bold 12px Arial',color:'#a83724',max:room})
    const heads=lines(stop.place,room,'bold 15px Georgia,serif').slice(0,3)
    heads.forEach((row,i)=>text(row,tx,ty+20+i*19,{font:'bold 15px Georgia,serif'}))
    const top=ty+22+heads.length*19,fit=Math.max(1,Math.floor((y+h-10-top)/17)+1)
    const all=lines(stop.text,room,'13px Arial'),shown=all.slice(0,fit)
    if(all.length>fit)shown[fit-1]=shown[fit-1].replace(/[\s.,]*$/,'…')
    shown.forEach((row,i)=>text(row,tx,top+i*17,{color:'#4e463b'}))
    g.restore()
   })
  })
 }
 function drawRows(s){
  if(!s.detail)return
  const top=laneTop(0)+80,tall=(H-top)/demoRows.length,side=W<500?66:70
  demoRows.forEach(([label,track,ids],n)=>{
   const k=part(s.ms(6),1700+n*170,2250+n*170),ink=tracks[track][2]
   const y=top+n*tall+(1-k)*16,mid=y+tall/2
   fade(k,()=>{
    g.strokeStyle='#e8e2d5';g.lineWidth=1;g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()
    for(const key of ids){
     const e=db[Math.abs(key)],x=s.x(e.a),name=demoNames[e.id]||e.record.title
     if(track===1){
      const l=Math.max(side,x)+1,rr=Math.min(W,s.x(e.b))-1
      if(rr-l<14)continue
      box(l,mid-13,rr-l,26,5);g.fillStyle='#f6eed9';g.fill()
      // Hẹp quá thì chỉ ghi chữ đầu của miếu hiệu.
      const reign=name.replace('Trần ',''),brief=reign.split(' ')[0]
      g.font='bold 12px Arial'
      const label=[reign,brief].find(v=>g.measureText(v).width<=rr-l-6)
      if(label)text(label,(l+rr)/2,mid+4,{font:'bold 12px Arial',color:ink,align:'center'})
      continue
     }
     if(key<0&&W<500)continue
     g.font='12px Arial'
     const w=Math.min(g.measureText(name).width+52,key<0?x-side:W-x-4),l=key<0?x-w:x
     box(l,mid-14,w,28,6);g.fillStyle='#fffefa';g.fill();g.strokeStyle='#ddd5c6';g.stroke()
     g.fillStyle=ink;g.fillRect(key<0?l+w-3:l,mid-14,3,28)
     text(String(e.a),l+10,mid+4,{font:'bold 12px Arial',color:ink})
     text(name,l+43,mid+4,{font:'12px Arial',max:w-46})
    }
    g.fillStyle='#fffdf7';g.fillRect(0,y+1,side-4,tall-1)
    text(label,10,mid+4,{font:'bold 12px Arial',color:ink})
   })
  })
 }
 function ring(x,y,k){
  if(k<=0||k>=1)return
  g.globalAlpha=1-k;g.strokeStyle='#a83724';g.lineWidth=2.5
  g.beginPath();g.arc(x,y,6+k*24,0,7);g.stroke();g.globalAlpha=1
 }
 function pointer(x,y,down){
  if(touch){
   g.beginPath();g.arc(x,y,down?13:16,0,7)
   g.fillStyle=down?'rgba(168,55,36,.5)':'rgba(168,55,36,.24)';g.fill()
   g.strokeStyle='#fff';g.lineWidth=2;g.stroke()
   return
  }
  g.save();g.translate(x,y);if(down)g.scale(.88,.88)
  g.beginPath()
  for(const [px,py] of [[0,0],[0,19],[4.6,15],[7.8,22],[11,20.6],[7.9,13.8],[14,13.4]])g.lineTo(px,py)
  g.closePath();g.fillStyle='#302c25';g.fill()
  g.strokeStyle='#fff';g.lineWidth=1.8;g.lineJoin='round';g.stroke();g.restore()
 }
 function drawHand(s){
  const {ms}=s,row=H*.5,left=W*.3,right=W*.3+W*245/600
  const down=(i,a,b)=>ms(i)>=a&&ms(i)<=b
  const axis=laneTop(0)+72,target=[s.x(demoMark),axis+6]
  const [cl,ct,cw,ch]=cardBox(db[43],s,0),card=[cl+cw*.6,ct+ch*.6]
  if(ms(1)<0){
   // Kéo, nhấc tay quay lại rồi kéo thêm một nhịp.
   const back=part(ms(0),1900,2400)
   const x=back<1&&!s.drag2?mix(mix(left,right,s.drag1),left,back):mix(left,right,s.drag2)
   pointer(x,row+Math.sin(back*Math.PI)*12,down(0,550,1850)||down(0,2430,3700))
  }else if(ms(2)<0){
   const home=part(ms(1),0,500),cx=s.x(1288)
   if(touch){
    const d=mix(20,W*.24,s.zoomed),pressed=down(1,400,2600)
    pointer(cx-d,row,pressed);pointer(cx+d,row,pressed)
   }else{
    pointer(mix(right,cx,home),mix(row,axis+8,home),false)
    fade(Math.min(home,(3300-ms(1))/300),()=>{
     const x=limit(cx+140,4,W-116),y=axis+28
     box(x,y,108,28,7);g.fillStyle='#302c25';g.fill()
     text('Ctrl + cuộn',x+12,y+18,{font:'bold 13px Arial',color:'#fff'})
     // Bánh xe chuột lăn theo nhịp phóng.
     box(x+88,y+6,11,16,5.5);g.strokeStyle='#fff';g.lineWidth=1.4;g.stroke()
     box(x+92.5,y+9+((s.zoomed*24)%6),2,4,1);g.fillStyle='#fff';g.fill()
    })
   }
  }else if(ms(3)<0){
   const go=part(ms(2),200,950),cx=s.x(1288)
   pointer(mix(cx,target[0],go),mix(touch?row:axis+8,target[1],go),down(2,1020,1220))
   ring(...target,(ms(2)-1100)/650)
  }else if(ms(4)>=0){
   // Bấm video, bấm lược đồ rồi bấm Chi tiết: tay hiện ra, tới nút, bấm và ẩn đi.
   const n=ms(6)>=0?6:ms(5)>=0?5:4,p=panelBox(s),mid=([a,b,c,d])=>[a+c*.55,b+d*.55]
   const [lx,ly,lw]=linkBox(0)
   const to=n===4?mid(p.video):n===5?mid(p.map):[lx+lw*.6,ly-1]
   const from=n===6?[W*.45,H*.55]:[to[0]-W*.12,to[1]+(n===4?70:-60)]
   const go=part(ms(n),200,850),late=n===6?1.35:1
   const k=n===6?part(ms(n),500,1250):go
   fade(Math.min(ms(n)/250,(1500*late-ms(n))/250),()=>pointer(mix(from[0],to[0],k),mix(from[1],to[1],k),down(n,930*late,1130*late)))
   ring(...to,(ms(n)-1000*late)/600)
  }else{
   const go=part(ms(3),100,820)
   fade(1-(ms(3)-1300)/300,()=>pointer(mix(target[0],card[0],go),mix(target[1],card[1],go),down(3,880,1080)))
   ring(...card,(ms(3)-950)/650)
  }
 }
 function paintFrame(){
  const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2)
  if(!w)return
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
  }
  W=w;H=h
  g.setTransform(dpr,0,0,dpr,0,0)
  g.fillStyle='#fffdf7';g.fillRect(0,0,W,H)
  const s=stateAt(t)
  g.strokeStyle='#e8e2d5';g.lineWidth=1
  fade(1-s.detail*1.3,()=>{g.beginPath();g.moveTo(0,laneTop(1)-6);g.lineTo(W,laneTop(1)-6);g.stroke()})
  if(s.mark)fade(s.mark*.55,()=>{
   const x=s.x(demoMark)
   g.strokeStyle='#a83724';g.lineWidth=1.5;g.setLineDash([4,4])
   g.beginPath();g.moveTo(x,20);g.lineTo(x,mix(80,H,s.mark));g.stroke()
  })
  demoLanes.forEach((lane,i)=>{
   if(!i)return drawLane(lane,i,s)
   // Dòng thế giới lùi xuống nhường chỗ khi mở Chi tiết.
   fade(1-s.detail*1.3,()=>{g.translate(0,s.detail*40);drawLane(lane,i,s)})
  })
  drawRows(s)
  drawPanel(s)
  if(s.ms(4)<1050||s.ms(5)>=0)drawMap(s)
  else drawVideo(s)
  drawHand(s)
  // Mờ dần ở hai đầu để vòng lặp không bị giật.
  const veil=still?0:Math.max(1-t/350,1-(demoTotal-t)/350)
  if(veil>0){g.globalAlpha=clamp(veil);g.fillStyle='#fffdf7';g.fillRect(0,0,W,H);g.globalAlpha=1}
  steps.forEach((b,i)=>{
   const {from,to}=demoSteps[i],k=clamp((t-from)/(to-from)),on=t>=from&&t<to
   b.toggleAttribute('data-on',on)
   b.querySelector('u').style.width=(on?k*100:0)+'%'
  })
 }
 function label(){
  pause.textContent=playing?'❚❚':'▶'
  pause.setAttribute('aria-label',playing?'Dừng hoạt cảnh':'Chạy hoạt cảnh')
 }
 function tick(now){
  if(!canvas.isConnected||!modal.open||!playing||!seen){last=0;return}
  if(last)t=(t+Math.min(now-last,60))%demoTotal
  last=now
  paintFrame()
  requestAnimationFrame(tick)
 }
 function run(on){
  const idle=!playing||!last
  playing=on;label()
  if(on&&idle){last=0;requestAnimationFrame(tick)}
  else if(!on)paintFrame()
 }
 pause.onclick=()=>run(!playing)
 // Người chọn giảm chuyển động chỉ thấy hình kết quả của từng bước.
 steps.forEach((b,i)=>b.onclick=()=>{
  t=still?demoSteps[i].to-420:demoSteps[i].from
  if(still)run(false)
  else run(true)
 })
 new IntersectionObserver(([entry])=>{
  const back=entry.isIntersecting&&!seen
  seen=entry.isIntersecting
  if(back&&playing&&!last)requestAnimationFrame(tick)
 },{root:modal}).observe(canvas)
 new ResizeObserver(()=>{if(!playing)paintFrame()}).observe(canvas)
 if(still)t=demoSteps[0].to-420
 label();paintFrame()
 if(playing)requestAnimationFrame(tick)
 return {seek(ms){run(false);t=ms;paintFrame()}}
}
