// Full view keeps only the slim toolbar and the timeline. iPhone lacks the Fullscreen API, so the class does the work.
const isFull=()=>document.body.classList.contains('full')
const smallScreen=()=>innerWidth<=800||innerHeight<=520
let overviewBeforeFull=false
function setFull(on=!isFull()){
 if(on===isFull())return
 const panel=$('overviewPane').classList,button=$('fullBtn')
 document.body.classList.toggle('full',on)
 if(on){
  overviewBeforeFull=panel.contains('expanded')
  panel.remove('expanded')
  document.documentElement.requestFullscreen?.().catch(()=>{})
 }else{
  if(overviewBeforeFull)panel.add('expanded')
  if(document.fullscreenElement)document.exitFullscreen()
 }
 button.innerHTML=icon(on?'shrink':'full')
 button.title=on?'Thoát toàn màn hình (Esc)':'Toàn màn hình'
 button.setAttribute('aria-label',on?'Thoát toàn màn hình':'Toàn màn hình')
 button.setAttribute('aria-pressed',on)
 syncOverview()
 draw()
}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)setFull(false)})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&isFull()&&!modal.open&&side.hidden&&!readerOpen())setFull(false)
},true)
// Phones open the detail view on the chart; the overview waits behind its button.
if(smallScreen())$('overviewPane').classList.remove('expanded')
