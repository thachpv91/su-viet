// Trang Cách khám phá: vài chuyến đi thử, hoạt cảnh hướng dẫn và lưu ý khi đọc.
const helpTrips=[
 {photo:5,title:'Năm 1288, nơi khác đang có gì?',text:'Đặt Việt Nam, thế giới và Trung Quốc cạnh nhau quanh trận Bạch Đằng.',
  go(){rows=[0,1,2];gotoYears(1188,1388)}},
 {photo:16,title:'Nhà Trần có những vua nào?',text:'Phóng vào khoảng 1226–1400, xem các đời vua cùng sự kiện, nhân vật và thơ văn.',
  go(){rows=[0];gotoYears(1226,1400)}},
 {photo:75,title:'Trận Điện Biên Phủ diễn ra thế nào?',text:'Đi theo từng chặng của chiến dịch ngay trên lược đồ.',
  go(){battle(260)}},
 {photo:501,title:'Truyện Thánh Gióng kể gì?',text:'Đọc truyện, rồi xem sách xưa chép ra sao.',
  go(){rows=[0,1];gotoYears(-700,-208);openTale(104,'thanh-giong')}}
]
function randomMoment(){
 const rest=moments.filter(e=>e.id!==selected)
 jump(rest[Math.floor(Math.random()*rest.length)].id)
}
const helpDoors=[
 ['Tìm một cái tên hoặc một năm','Tìm kiếm',()=>search()],
 ['Tra một triều đại hay đời vua','Triều đại',()=>houseIndex()],
 ['So với nước khác, hoặc theo một nhân vật','Chọn dòng',()=>choose()],
 ['Xem trận đánh trên bản đồ','Lược đồ',()=>atlas()],
 ['Ôn bài theo chủ đề','Ôn tập',()=>course()],
 ['Xem trục gọn lại, bớt thẻ','Bộ lọc',()=>filters()]
]
let helpDemo
function help(notes=false){
 try{localStorage.setItem('suviet-help','1')}catch{}
 show('Cách khám phá',
  '<p class="helpLead">Ta thường nhớ một trận đánh, một vị vua, một bài thơ, mà khó hình dung chúng cách nhau bao lâu. Ở đây, tất cả nằm trên cùng một trục năm.</p>'+
  demoHTML()+
  '<p class="helpTip">Muốn đi xa thật nhanh, kéo thanh <b>Khoảng năm</b> ở cuối màn hình. Hai mốc sát nhau quá, không hiện đủ? Bấm <b>số mục</b> cạnh tên dòng để xem danh sách đầy đủ.</p>'+
  '<h3>Đi thử một chuyến</h3><div class="helpTrips">'+helpTrips.map((t,i)=>
   '<button data-trip="'+i+'"><img src="'+photoURL(t.photo)+'" alt=""><span><b>'+t.title+'</b><small>'+t.text+'</small></span></button>').join('')+'</div>'+
  '<button class="helpRandom">Hoặc đưa tôi tới một mốc bất kỳ'+icon('right')+'</button>'+
  '<h3>Bạn đang muốn…</h3><div class="helpDoors">'+helpDoors.map(([want,name],i)=>
   '<button data-door="'+i+'"><span>'+want+'</span><b>'+name+icon('right')+'</b></button>').join('')+'</div>'+
  '<section class="helpNotes" tabindex="-1"><h3>Cần biết khi đọc</h3><ul>'+
   '<li><b>Nội dung còn đang hoàn thiện.</b> Đây là dữ liệu chọn lọc, chưa qua hội đồng duyệt. Nguồn được ghi trong từng bài để bạn tự đối chiếu. Wikisource chỉ dùng để đọc tác phẩm.</li>'+
   '<li><b>Dấu ≈ là năm ước lệ.</b> Các giai đoạn có thể chồng lên nhau trong thực tế, mốc giao thời được nói rõ trong phần tóm tắt. Giai đoạn thế giới chỉ là khung để so sánh.</li>'+
   '<li><b>Năm của nhân vật</b> là mốc hoạt động tiêu biểu, không phải năm sinh.</li>'+
   '<li><b>Ảnh và tranh.</b> Ảnh có tác giả và nguồn trong phần chú thích. Tranh minh họa AI được ghi riêng.</li>'+
   '<li><b>Mục đã lưu</b> nằm trong trình duyệt này, đổi máy sẽ không thấy.</li></ul></section>')
 modal.classList.add('helpDialog')
 helpDemo=mountDemo(modal.querySelector('.helpDemo'))
 const wire=(key,run)=>modal.querySelectorAll('[data-'+key+']').forEach(b=>b.onclick=()=>run(+b.dataset[key]))
 wire('trip',i=>helpTrips[i].go())
 wire('door',i=>helpDoors[i][2]())
 modal.querySelector('.helpRandom').onclick=randomMoment
 if(notes){
  const box=modal.querySelector('.helpNotes')
  box.scrollIntoView({block:'start'})
  box.focus({preventScroll:true})
 }
}
// Tự mở một lần cho người mới. Ai vào bằng liên kết riêng thì để họ xem đúng thứ được gửi.
// Trình duyệt chặn lưu trữ thì thôi, kẻo lần nào vào cũng gặp.
function welcome(){
 if(location.hash||modal.open)return
 try{if(['suviet-help','suviet','sv13-compact'].some(k=>localStorage.getItem(k)!==null))return;localStorage.setItem('suviet-help','1')}catch{return}
 help()
}
