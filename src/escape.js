// Mở từ Facebook, Messenger, Instagram hay Zalo thì mời sang trình duyệt thật của máy.
function inAppName(ua=navigator.userAgent){
 if(/zalo/i.test(ua))return 'Zalo'
 if(/Instagram/.test(ua))return 'Instagram'
 if(/MessengerForiOS|MessengerLite|Orca-Android|FB_IAB\/(MESSENGER|Orca)/i.test(ua))return 'Messenger'
 return /FBAN|FBAV|FB_IAB|FBIOS|FB4A/.test(ua)?'Facebook':''
}
function outsideURL(kind){
 // Bỏ mã theo dõi như fbclid, giữ phần sau dấu # để mở đúng bài.
 const page=location.host+location.pathname+location.hash
 const scheme=location.protocol.slice(0,-1)
 return kind==='android'
  ?'intent://'+page+'#Intent;scheme='+scheme+';action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end'
  :'x-safari-'+scheme+'://'+page
}
// Trả về true khi đã hiện lời mời.
function leaveApp(){
 const app=inAppName(),kind=deviceKind()
 if(!app||kind==='desktop')return false
 try{if(sessionStorage.getItem('suviet-stay'))return false}catch{}
 const box=document.createElement('dialog')
 box.className='leaveApp'
 box.setAttribute('aria-labelledby','leaveTitle')
 box.innerHTML='<h2 id="leaveTitle">Mở bằng trình duyệt của máy</h2>'
  +'<p>Bạn đang xem trong '+app+'. Sang trình duyệt, trang rộng hơn và các mục bạn lưu còn đó cho lần sau.</p>'
  +'<button class="primary leaveGo">'+(kind==='ios'?'Mở bằng Safari':'Mở trình duyệt')+'</button>'
  +'<p class="leaveHow">Bấm mà chưa thấy chuyển? Bấm nút <b>'+(kind==='ios'?'⋯':'⋮ hoặc ⋯')+'</b> của '+app+' ở góc màn hình, rồi chọn mục <b>mở bằng trình duyệt</b>.</p>'
  +'<div class="leaveMore"><button class="leaveCopy">Sao chép liên kết</button><button class="leaveStay">Vẫn xem ở đây</button></div>'
 document.body.append(box)
 const get=s=>box.querySelector(s)
 get('.leaveGo').onclick=()=>{location.href=outsideURL(kind)}
 get('.leaveCopy').onclick=async()=>{
  const link=location.origin+location.pathname+location.hash
  let done=true
  try{await navigator.clipboard.writeText(link)}catch{
   const field=document.createElement('textarea')
   field.value=link
   box.append(field)
   field.select()
   done=document.execCommand('copy')
   field.remove()
  }
  get('.leaveCopy').textContent=done?'Đã sao chép':'Chưa sao chép được'
 }
 get('.leaveStay').onclick=()=>box.close()
 box.onclose=()=>{try{sessionStorage.setItem('suviet-stay','1')}catch{}box.remove()}
 box.showModal()
 if(kind==='android')tryLeave()
 return true
}
// Tự chuyển một lần. Gọi qua khung ẩn để ứng dụng nào không hiểu thì trang vẫn còn nguyên.
function tryLeave(){
 try{if(sessionStorage.getItem('suviet-left'))return;sessionStorage.setItem('suviet-left','1')}catch{return}
 const frame=document.createElement('iframe')
 frame.hidden=true
 frame.src=outsideURL('android')
 document.body.append(frame)
 setTimeout(()=>frame.remove(),3000)
}
