// Chỉ tải trình phát khi bấm xem. Hết đoạn thì gỡ khung để không hiện video gợi ý.
let playing=null
const videoTime=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
function stopVideo(){
 if(!playing)return
 const {frame,button,size}=playing
 playing=null
 size.disconnect()
 frame.remove()
 button.hidden=false
}
function playVideo(button,id,from,to){
 stopVideo()
 const frame=document.createElement('iframe')
 frame.src='https://www.youtube-nocookie.com/embed/'+id+'?start='+from+'&end='+to+'&autoplay=1&rel=0&playsinline=1&enablejsapi=1'+(location.protocol==='http:'||location.protocol==='https:'?'&origin='+encodeURIComponent(location.origin):'')
 frame.title=button.getAttribute('aria-label')
 frame.allow='autoplay; encrypted-media; fullscreen'
 frame.referrerPolicy='strict-origin-when-cross-origin'
 frame.onload=()=>frame.contentWindow?.postMessage('{"event":"listening"}','https://www.youtube-nocookie.com')
 // Đóng trang đọc hoặc khung bên thì khung video mất kích thước, dừng luôn tiếng.
 const size=new ResizeObserver(()=>{if(!frame.getClientRects().length)stopVideo()})
 button.hidden=true
 button.after(frame)
 playing={frame,button,size}
 size.observe(frame)
 frame.focus()
}
addEventListener('message',event=>{
 if(!playing||event.source!==playing.frame.contentWindow||event.origin!=='https://www.youtube-nocookie.com')return
 let data
 try{data=JSON.parse(event.data)}catch{return}
 if((data.event==='onStateChange'?data.info:data.info?.playerState)===0)stopVideo()
})
// Dấu hiệu trên thẻ, ô trong dải ảnh và dòng báo ở đầu trang để biết mốc có video.
const playShape='<rect width="22" height="16" rx="4.5" fill="currentColor"/><path d="M8.6 4.4v7.2l6-3.6Z" fill="#fff"/>'
function videoMark(e){
 return e.record.videos?' <svg class="videoMark" viewBox="0 0 22 16" role="img" aria-label="Có video">'+playShape+'</svg>':''
}
function videoTile(e){
 const v=e.record.videos?.[0]
 return v?'<button class="videoTile" onclick="showVideo(this)" aria-label="Xem video · '+safe(v.title)+'"><svg viewBox="0 0 22 16" aria-hidden="true">'+playShape+'</svg><strong>Video · '+videoTime(v.end-v.start)+'</strong></button>':''
}
function videoInfo(e){
 const list=e.record.videos
 return list?'<button class="videoInfo" onclick="showVideo(this)"><svg class="videoMark" viewBox="0 0 22 16" aria-hidden="true">'+playShape+'</svg> Có '+list.length+' video · '+safe(list[0].label)+' của '+safe(list[0].channel)+'</button>':''
}
function showVideo(from){
 const box=from.closest('dialog,#article').querySelector('.video')
 const group=box.closest('details')
 if(group)group.open=true
 box.scrollIntoView({block:'center'})
 box.querySelector('button').click()
}
function videoBox(e){
 return (e.record.videos||[]).map(v=>{
  const span=videoTime(v.start)+'–'+videoTime(v.end)
  return '<figure class="video"><div><button aria-label="Xem video · '+safe(v.title)+'" onclick="playVideo(this,\''+v.id+'\','+v.start+','+v.end+')"><b aria-hidden="true">▶</b> Xem đoạn '+span+'</button></div><figcaption><b>'+safe(v.title)+'</b><small>'+safe(v.label)+' · '+safe(v.channel)+(v.status==='draft'?' · Bản nháp':'')+'</small>'+(v.note?'<small>'+safe(v.note)+'</small>':'')+'<small>Video để xem thêm, không dùng làm nguồn của bài. Bấm xem sẽ tải trình phát YouTube. <a href="https://www.youtube.com/watch?v='+v.id+'&amp;t='+v.start+'s" target="_blank" rel="noopener">Mở trên YouTube ↗</a></small></figcaption></figure>'
 }).join('')
}
