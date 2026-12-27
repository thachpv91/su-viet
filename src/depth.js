MAP_VIEW
const photos=new Map(pack.photos.map(p=>[p.id,p]))
const battles=pack.records.filter(r=>r.campaign).map(r=>r.campaign).sort((a,b)=>db[a.id].a-db[b.id].a)
const photoURL=(id,small=false)=>'./assets/'+(small?'t':'p')+id+'.webp'
const firstPhoto=e=>photos.get(e.record.photos?.[0])
function thumb(e){let p=firstPhoto(e);return p?`<img class="pic realPic" loading="lazy" alt="${safe(p.caption)}" src="${photoURL(p.id,true)}">`:null}
function citations(list){return '<div class="cite">'+list.map(s=>`<a target="_blank" rel="noopener" href="${safe(s.url)}">${safe(s.label)}</a>`).join('')+'</div>'}
let shelf=0,photoMode=false
const eras=['Tất cả','Trước 938','938–1857','1858–1944','Từ 1945']
function atlas(group=0,pictures=false){
 shelf=group;photoMode=pictures
 const match=id=>{let year=db[id].a;return !group||group===(year<938?1:year<1858?2:year<1945?3:4)}
 const controls='<button class="box" onclick="'+(pictures?'archivePhotos()':'journey()')+'">Hồ Chí Minh · '+(pictures?'Ảnh tư liệu':'Hành trình 1911–1941')+'</button><div class="resources">'+['Lược đồ','Ảnh tư liệu'].map((label,i)=>`<button aria-pressed="${pictures===!!i}" onclick="atlas(shelf,${!!i})">${label}</button>`).join('')+'</div><div class="eraChoice">'+eras.map((a,i)=>`<button aria-pressed="${group===i}" onclick="atlas(${i},photoMode)">${a}</button>`).join('')+'</div>'
 if(pictures){
  const items=pack.photos.filter(p=>match(p.ids[0])).sort((a,b)=>db[a.ids[0]].a-db[b.ids[0]].a)
  show('Ảnh tư liệu',controls+`<p class="muted">${items.length} ảnh · Chọn ảnh để xem nguồn và bài liên quan.</p><div class="photoShelf">${items.map(p=>`<button onclick="imageViewer(${p.ids[0]},${db[p.ids[0]].record.photos.indexOf(p.id)},true)"><img src="${photoURL(p.id,true)}" loading="lazy" alt="">${safe(p.caption)}</button>`).join('')}</div>`)
  modal.classList.add('atlas');return
 }
 const filtered=battles.filter(c=>match(c.id))
 show('Lược đồ lịch sử',controls+'<p class="muted">'+filtered.length+' lược đồ · Chọn để xem diễn biến từng mốc.</p><div class="atlasGrid">'+filtered.map(c=>{
 let e=db[c.id],p=firstPhoto(e),m=pack.maps[c.id]
 return `<button onclick="battle(${c.id})" class="atlasRow">${p?'<img src="'+photoURL(p.id,true)+'" alt="">':`<svg aria-hidden="true" viewBox="0 0 360 226" style="width:76px;height:54px;flex:none;background:#bbd9d9;border-radius:6px"><path d="${m.land}" fill="#ede7ce"/><path d="${m.water}" fill="none" stroke="#70a7b7" stroke-width="5"/>${m.points.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="12" fill="#a83724" stroke="white" stroke-width="3"/>`).join('')}</svg>`}<span><small>${c.span||stamp(e)} · ${c.steps.length} mốc</small>${safe(c.title)}</span></button>`
 }).join('')+'</div>');modal.classList.add('atlas')
}
function imageViewer(id,at=0,library=false){
 let ids=db[id].record.photos,p=photos.get(ids[at])
 show('Ảnh tư liệu',`<img class="original" src="${photoURL(p.id)}" alt="${safe(p.caption)}"><h3>${safe(p.caption)}</h3><p class="byline">${safe(p.author)} · <a target="_blank" rel="noopener" href="${safe(p.source)}">Wikimedia Commons</a> · ${p.terms?'<a target="_blank" rel="noopener" href="'+safe(p.terms)+'">'+safe(p.license)+'</a>':safe(p.license)} · Bản thu nhỏ WebP</p>
 ${ids.length>1?'<div class="photoPicker">'+ids.map((n,j)=>`<button aria-label="Ảnh ${j+1}" class="${j===at?'selected':''}" onclick="imageViewer(${id},${j},${library})"><img alt="" src="${photoURL(n,true)}"></button>`).join('')+'</div>':''}`)
 if(library)modal.insertAdjacentHTML('beforeend',`<div class="resources"><button onclick="atlas(shelf,true)">Thư viện ảnh</button><button onclick="jump(${p.ids[0]})">Xem trên trục</button></div>`)
 modal.classList.add('viewer')
}
function photoStrip(e){
 let ids=e.record.photos
 if(!ids?.length)return pic(e)+(e.img!=null?'<small>Tranh minh họa AI</small>':'')+videoInfo(e)
 const tile=videoTile(e),room=tile?2:3
 return `<div class="gallery g${Math.min(room,ids.length)+(tile?1:0)}">${ids.slice(0,room).map((id,j)=>`<button onclick="imageViewer(${e.id},${j})"><img src="${photoURL(id,j!==0)}" alt="${safe(photos.get(id).caption)}">${j===room-1&&ids.length>room?'<b>+'+(ids.length-room)+'</b>':''}</button>`).join('')}${tile}</div><button class="photoInfo" onclick="imageViewer(${e.id})">${ids.length} ảnh · Xem chú thích và nguồn</button>${videoInfo(e)}`
}
function profile(e){return (e.record.notes||[]).map(p=>'<p>'+safe(p.text)+'</p>'+citations(p.sources)).join('')}
function ties(e){
 const links=e.record.relations||[]
 if(!links.length)return ''
 return `<details class="ties" ${e.type!=='Giai đoạn'?'open':''}><summary>Quan hệ nhân vật · ${links.length}</summary>${links.map(r=>`<section class="tie"><div><button onclick="jump(${r.a})">${db[r.a].t}</button><i></i><button onclick="jump(${r.b})">${db[r.b].t}</button></div><p>${safe(r.text)}</p>${citations(r.sources)}</section>`).join('')}</details>`
}
function relatedMaps(e){
 // Lược đồ đã hiện sẵn trong khung bên thì không cần nút mở nữa.
 const a=e.record.article
 const shown=id=>a?shortArticle(e)&&a.sections.some(x=>x.mapId===id):id===e.id
 return (e.record.campaigns||[]).filter(id=>!shown(id)).map(id=>{
 let c=db[id].record.campaign
 return `<button class="openMap" onclick="battle(${id})"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 7l9-4 8 4 9-4v22l-9 4-8-4-9 4ZM12 3v22M20 7v22" stroke="currentColor" stroke-width="1.8" fill="none"/></svg><span><small>Lược đồ · ${c.steps.length} mốc</small>${safe(c.title)}</span><b>›</b></button>`
 }).join('')
}
// Khung bên hiện trọn nội dung. Chỉ bài dài mới cần mở trang đọc riêng.
function articleLead(e){
 const a=e.record.article
 const parts=a.sections.map((s,i)=>`<button class="chapter" onclick="openReader(${e.id},false,${i})"><b>${i+1}.</b> ${safe(s.title)}</button>`).join('')
 return (a.status==='draft'?'<small>Bản nháp · Chờ thẩm định</small>':'')+`<p>${safe(a.intro||e.record.summary)}</p>`+(shortArticle(e)?'':`<button class="box primary readFull" onclick="openReader(${e.id})">Đọc bài đầy đủ</button><div class="leadParts">${parts}</div>`)
}
function campaignSteps(e){
 const c=e.record.campaign
 if(!c)return ''
 return '<div class="mapSteps">'+inlineMap(e.id,false)+'<div>'+c.steps.map((s,i)=>`<div class="panelStep"><small>${i+1} · ${safe(s.when)}</small><strong>${safe(s.place)}</strong><p>${safe(s.text)}</p></div>`).join('')+'</div></div>'+citations(c.sources)
}
const periodOf=e=>db.filter(x=>x.r===e.r&&x.type==='Giai đoạn'&&x!==e).sort((a,b)=>a.a-b.a).find(x=>relatedYear(x,e))
function contextLead(context){
 return context?`<button class="chapter" onclick="jump(${context.id})"><strong>${stamp(context)} · ${context.t}</strong>${context.d}</button>`:''
}
const withinTypes={Vua:'Các đời vua','Sự kiện':'Mốc sự kiện','Nhân vật':'Nhân vật cùng thời','Văn học':'Văn học','Nghệ thuật':'Nghệ thuật','Văn hóa':'Văn hóa'}
function within(e){
 const list=db.filter(x=>x.r===e.r&&x!==e&&x.type!=='Giai đoạn'&&relatedYear(e,x)).sort((a,b)=>a.a-b.a)
 return Object.entries(withinTypes).map(([type,title])=>[title,list.filter(x=>x.type===type)]).filter(([,group])=>group.length)
}
function battle(id,n=0,fromGiap=false){
 let c=db[id].record.campaign,s=c.steps[n]
 const action=j=>'battle('+id+','+j+(fromGiap?',true':'')+')'
 show(safe(c.title),`${fromGiap?giapNav(1):''}<div class="mapGrid"><div><div class="mapBox"></div>${mapNote}</div><div class="story"><div class="stepBar">${c.steps.map((t,i)=>`<button class="${n===i?'now':''}" aria-label="Mốc ${i+1}" onclick="${action(i)}">${i+1}</button>`).join('')}</div><small>${safe(s.when)}</small><h3>${safe(s.place)}</h3><p>${safe(s.text)}</p>${fromGiap?giapCampaignRole(id):''}<details><summary>Nguồn tham khảo</summary>${citations(c.sources)}</details></div></div><div class="stepNav"><button class="box" onclick="${n?action(n-1):fromGiap?'giapIndex(1)':'atlas(shelf)'}">${n?'Mốc trước':'Các lược đồ'}</button><span>${n+1} / ${c.steps.length}</span><button class="box primary" onclick="${n<c.steps.length-1?action(n+1):(fromGiap?'giapJump(':'jump(')+id+')'}">${n<c.steps.length-1?'Mốc tiếp':'Xem trên trục'}</button></div>`)
 modal.classList.add('battle');modal.scrollTop=0
 const box=modal.querySelector('.mapBox')
 const small=innerWidth<=800
 box.innerHTML=mapView(id,n,action,small?Math.min(box.clientWidth,innerHeight*.38*360/226):box.clientWidth)
 let x0,y0
 const surface=box.firstChild
 surface.ontouchstart=event=>{x0=event.touches[0].clientX;y0=event.touches[0].clientY}
 surface.ontouchend=event=>{let dx=event.changedTouches[0].clientX-x0,dy=event.changedTouches[0].clientY-y0;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)){event.preventDefault();battle(id,limit(n+(dx<0?1:-1),0,c.steps.length-1),fromGiap)}}
}
