// Hướng dẫn cài Sử Việt lên màn hình chính, mở sẵn phần đúng với máy đang dùng.
let installPrompt=null
window.addEventListener('beforeinstallprompt',e=>{installPrompt=e})
window.addEventListener('appinstalled',()=>{installPrompt=null})
const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true
function deviceKind(){
 const ua=navigator.userAgent
 // iPad mới tự nhận là máy Mac, chỉ khác ở màn hình cảm ứng.
 if(/iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)return 'ios'
 return /Android/.test(ua)?'android':'desktop'
}
const installSteps=[
 ['ios','iPhone, iPad',[
  'Mở trang này bằng <b>Safari</b>.',
  'Bấm nút <b>Chia sẻ</b> (ô vuông có mũi tên lên). Nếu chưa thấy, bấm nút <b>⋯</b> (ba chấm ngang) trước.',
  'Kéo xuống, chọn <b>Thêm vào Màn hình chính</b>. Có máy ghi là “Thêm vào MH chính”.',
  'Bấm <b>Thêm</b>. Nếu có mục mở dưới dạng ứng dụng web, hãy để bật.']],
 ['android','Điện thoại Android',[
  'Mở trang này bằng <b>Chrome</b>.',
  'Bấm nút <b>⋮</b> (ba chấm dọc) ở góc trên bên phải.',
  'Chọn <b>Thêm vào màn hình chính</b> hoặc <b>Cài đặt ứng dụng</b>.',
  'Bấm <b>Cài đặt</b> để xác nhận.']],
 ['desktop','Máy tính',[
  'Chrome hoặc Edge: bấm biểu tượng cài đặt ở cuối thanh địa chỉ.',
  'Safari trên máy Mac: mở menu <b>Tệp</b>, chọn <b>Thêm vào Dock</b>.']]
]
function installGuide(){
 const kind=deviceKind()
 const parts=[...installSteps].sort((a,b)=>(b[0]===kind)-(a[0]===kind)).map(([id,name,steps])=>
  '<details'+(id===kind?' open':'')+'><summary>'+name+'</summary>'+(id==='desktop'?'<ul>':'<ol>')+steps.map(s=>'<li>'+s+'</li>').join('')+(id==='desktop'?'</ul>':'</ol>')+'</details>').join('')
 show('Cài Sử Việt lên máy','<div class="installGuide"><p>'+(installed()?'Bạn đang mở Sử Việt từ bản đã cài.':'Thêm Sử Việt vào màn hình chính để mở nhanh như một ứng dụng. Không cần tải từ App Store hay Google Play.')+'</p>'
  +(installPrompt&&!installed()?'<button class="primary installNow" onclick="installNow()">Cài ngay</button>':'')
  +(kind==='desktop'?'':'<p class="installNote">Nếu mở trang từ Zalo, Facebook hoặc Messenger, hãy chọn mở bằng trình duyệt trước rồi mới cài.</p>')
  +parts+'<p class="muted">Đã mở trang một lần khi có mạng thì khi mất mạng vẫn xem lại được. Ảnh chưa từng xem và video vẫn cần mạng.</p></div>')
}
async function installNow(){
 const prompt=installPrompt
 if(!prompt)return
 // Mỗi lời mời của trình duyệt chỉ dùng được một lần.
 installPrompt=null
 prompt.prompt()
 await prompt.userChoice
 modal.close()
}
if(installed())$('install').hidden=true
