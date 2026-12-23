const giap=pack.giap
const giapLine=7
const isGiap=e=>Boolean(giap&&(e.record.topic==='vo-nguyen-giap'||giap.linkedIds.includes(e.id)))
const giapEvents=()=>db.filter(isGiap).sort((a,b)=>a.a-b.a||Number(b.record.topic==='vo-nguyen-giap')-Number(a.record.topic==='vo-nguyen-giap'))

function giapYears(a,b){
 if(!rows.includes(giapLine))inspectLine(giapLine)
 gotoYears(a,b)
}

function giapJump(id){
 if(!rows.includes(giapLine))inspectLine(giapLine)
 jump(id)
}

function giapNav(tab){
 const tabs=[['Niên biểu','giapIndex()'],['Lược đồ chiến dịch','giapIndex(1)'],['Ảnh tư liệu','giapPhotos()']]
 return '<div class="resources hnav">'+tabs.map(([label,action],i)=>`<button aria-pressed="${i===tab}" onclick="${action}">${label}</button>`).join('')+'</div>'
}

function giapIndex(tab=0){
 let content
 if(tab===1){
  content='<div class="atlasGrid">'+giap.campaigns.map(({id,text})=>{
   const campaign=db[id].record.campaign
   return `<button class="atlasRow" onclick="battle(${id},0,true)">${icon('time')}<span><small>${safe(campaign.span)} · ${campaign.steps.length} mốc</small><strong>${safe(campaign.title)}</strong><br>${safe(text)}</span></button>`
  }).join('')+'</div>'
 }else{
  const chapters=giap.chapters.map(([a,b,label])=>{
   const events=giapEvents().filter(e=>e.a>=a&&e.a<=b)
   return `<h3>${label}</h3><button class="box" onclick="giapYears(${a},${b})">Phóng vào ${a}–${b}</button>`+items(events)
  }).join('')
  content=`<p>Võ Giáp · Bí danh Văn · 25/8/1911 – 4/10/2013</p><button class="box" onclick="giapYears(${giap.start},${giap.end})">Xem trọn giai đoạn ${giap.start}–${giap.end}</button>`+citations([giap.bio,giap.death])+chapters
 }
 show(names[giapLine],giapNav(tab)+content)
 modal.classList.add('atlas')
}

function giapPhotos(index=-1){
 const photos=giap.photos
 const zoomed=index>=0
 const photoCards=photos.map(({caption,url,source,credit,year},i)=>{
  if(zoomed&&i!==index)return ''
  return `<figure><button onclick="giapPhotos(${zoomed?-1:i})" aria-label="${zoomed?'Thu nhỏ':'Phóng to'} · ${safe(caption)}"><img loading="${zoomed?'eager':'lazy'}" referrerpolicy="no-referrer" src="${safe(url)}" alt="${safe(caption)}" onerror="this.replaceWith(document.createTextNode('Mở nguồn để xem ảnh'))"></button><figcaption>${safe(caption)}<br><a target="_blank" rel="noopener" href="${safe(source)}">${safe(credit)} ↗</a><button class="box" onclick="giapYears(${year-3},${year+3})">Xem trục năm ${year}</button></figcaption></figure>`
 }).join('')
 const browse=zoomed?`<div class="stepNav"><button class="box" onclick="giapPhotos(${index-1})" ${index===0?'disabled':''}>Ảnh trước</button><button class="box" onclick="giapPhotos()">Tất cả ảnh (${photos.length})</button><button class="box" onclick="giapPhotos(${index+1})" ${index===photos.length-1?'disabled':''}>Ảnh tiếp</button></div>`:''
 show('Ảnh tư liệu · Võ Nguyên Giáp',giapNav(2)+browse+`<div class="archives ${zoomed?'expanded':''}">${photoCards}</div>`)
 modal.classList.add('atlas')
}

function giapLinks(e){
 if(!isGiap(e))return ''
 const campaign=giap.campaigns.find(c=>c.id===e.id||(e.id===1746&&c.id===260))
 const mapAction=campaign?`battle(${campaign.id},0,true)`:'giapIndex(1)'
 const photo=giap.photos.findIndex(p=>p.year===e.a)
 return `<div class="resources"><button onclick="giapIndex()">Niên biểu Võ Nguyên Giáp</button><button onclick="${mapAction}">Lược đồ chiến dịch</button><button onclick="giapPhotos(${photo})">Ảnh tư liệu</button></div>`
}

function giapCampaignRole(id){
 const campaign=giap.campaigns.find(c=>c.id===id)
 return '<p>'+safe(campaign.text)+'</p>'+citations(campaign.sources)
}
