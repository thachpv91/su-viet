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
 const list=e.record.videos
 if(!list)return ''
 const [v]=list,many=list.length>1
 return '<button class="videoTile" onclick="showVideo(this)" aria-label="'+(many?'Xem danh sách '+list.length+' video':'Xem video · '+safe(v.title))+'"><svg viewBox="0 0 22 16" aria-hidden="true">'+playShape+'</svg><strong>'+(many?list.length+' video':'Video · '+videoTime(v.end-v.start))+'</strong></button>'
}
function videoInfo(e){
 const list=e.record.videos
 if(!list)return ''
 const about=list.length>1?[...new Set(list.map(v=>v.label))].map((s,i)=>i?s.toLowerCase():s).join(', '):list[0].label+' của '+list[0].channel
 return '<button class="videoInfo" onclick="showVideo(this)"><svg class="videoMark" viewBox="0 0 22 16" aria-hidden="true">'+playShape+'</svg> Có '+list.length+' video · '+safe(about)+'</button>'
}
// Một video thì phát luôn. Nhiều video thì đưa tới danh sách để người xem chọn.
function showVideo(from){
 const box=from.closest('dialog,#article').querySelector('.videos')
 const group=box.closest('details')
 if(group)group.open=true
 const many=box.querySelector('.videoList')
 box.scrollIntoView({block:many?'start':'center'})
 const first=box.querySelector('.video button')
 if(many)first.focus({preventScroll:true});else first.click()
}
function pickVideo(row,id,i){
 stopVideo()
 const box=row.closest('.videos')
 box.querySelector('.video').outerHTML=videoFigure(db[id].record.videos[i])
 for(const b of box.querySelectorAll('.videoList button'))b.setAttribute('aria-current',b===row)
 const figure=box.querySelector('.video')
 figure.scrollIntoView({block:'nearest'})
 figure.querySelector('button').click()
}
function videoFigure(v){
 return '<figure class="video"><div><button aria-label="Xem video · '+safe(v.title)+'" onclick="playVideo(this,\''+v.id+'\','+v.start+','+v.end+')"><b aria-hidden="true">▶</b> Xem đoạn '+videoTime(v.start)+'–'+videoTime(v.end)+'</button></div><figcaption><b>'+safe(v.title)+'</b><small>'+safe(v.label)+' · '+safe(v.channel)+(v.status==='draft'?' · Bản nháp':'')+'</small>'+(v.note?'<small>'+safe(v.note)+'</small>':'')+'<small>Video để xem thêm, không dùng làm nguồn của bài. Bấm xem sẽ tải trình phát YouTube. <a href="https://www.youtube.com/watch?v='+v.id+'&amp;t='+v.start+'s" target="_blank" rel="noopener">Mở trên YouTube ↗</a></small></figcaption></figure>'
}
// Thứ tự trong data/videos.json là thứ tự hiện, video đầu nằm sẵn trong khung phát.
function videoBox(e){
 const list=e.record.videos||[]
 if(!list.length)return ''
 const rows=list.map((v,i)=>'<button aria-current="'+(i===0)+'" onclick="pickVideo(this,'+e.id+','+i+')"><span><b>'+safe(v.title)+'</b><small>'+safe(v.label)+' · '+safe(v.channel)+(v.status==='draft'?' · Bản nháp':'')+'</small></span><time>'+videoTime(v.end-v.start)+'</time></button>')
 const shown=rows.length>5?4:rows.length
 return '<div class="videos">'+videoFigure(list[0])+(rows.length>1?'<div class="videoList">'+rows.slice(0,shown).join('')+(shown<rows.length?'<button class="moreVideos" onclick="this.nextElementSibling.hidden=false;this.remove()">Xem thêm '+(rows.length-shown)+' video</button><div hidden>'+rows.slice(shown).join('')+'</div>':'')+'</div>':'')+'</div>'
}
