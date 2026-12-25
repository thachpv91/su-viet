// Trên desktop lược đồ hiện ngay trong bài; màn hình hẹp chỉ giữ nút mở hộp lược đồ.
function inlineMap(id,full=true){
 const c=db[id].record.campaign
 const steps=c.steps.map((s,i)=>`<div data-caption="${i}"><small>${i+1} / ${c.steps.length} · ${safe(s.when)}</small><h3>${safe(s.place)}</h3>${full?'<p>'+safe(s.text)+'</p>':''}</div>`).join('')
 return `<button class="map mapOpen" data-map="${id}">Lược đồ ${safe(c.span)} · ${safe(c.title)} ↗</button><figure class="inlineMap" data-id="${id}" data-step="0"><div class="mapHead"><b>Lược đồ ${safe(c.span)} · ${safe(c.title)}</b><button data-map="${id}">Xem lớn ↗</button></div><div class="mapBox"></div><figcaption><button class="turn" data-turn="-1" aria-label="Mốc trước">‹</button><div class="captions" aria-live="polite">${steps}</div><button class="turn" data-turn="1" aria-label="Mốc tiếp">›</button></figcaption>${mapNote}</figure>`
}
function drawInlineMap(figure){
 const id=Number(figure.dataset.id),n=Number(figure.dataset.step),box=figure.querySelector('.mapBox')
 if(!box.clientWidth)return
 box.innerHTML=mapView(id,n,i=>'inlineMapStep(this,'+i+')',box.clientWidth)
 figure.querySelectorAll('[data-caption]').forEach((el,i)=>el.classList.toggle('now',i===n))
 figure.querySelector('[data-turn="-1"]').disabled=!n
 figure.querySelector('[data-turn="1"]').disabled=n===db[id].record.campaign.steps.length-1
}
function inlineMapStep(el,n){
 const figure=el.closest('.inlineMap'),onMap=el.closest('.geo')
 figure.dataset.step=n
 drawInlineMap(figure)
 if(onMap)figure.querySelector('.geo [data-step="'+n+'"]').focus({preventScroll:true})
}
// Dùng cho lược đồ nằm ngoài trang đọc, tức khung bên.
function inlineMapClick(event){
 const map=event.target.closest('button[data-map]')
 if(map)return battle(Number(map.dataset.map),Number(map.closest('.inlineMap')?.dataset.step||0))
 const turn=event.target.closest('[data-turn]')
 if(turn)inlineMapStep(turn,Number(turn.closest('.inlineMap').dataset.step)+Number(turn.dataset.turn))
}
const inlineMaps=new ResizeObserver(items=>{
 for(const {target:figure} of items){
  const width=String(figure.clientWidth)
  if(figure.dataset.width===width)continue
  figure.dataset.width=width
  drawInlineMap(figure)
 }
})
