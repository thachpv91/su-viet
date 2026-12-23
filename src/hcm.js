const library=pack.hcmLibrary
const repoURL='https://github.com/thachpv91/su-viet'
function projectInfo(){
 show('Giới thiệu Sử Việt',`
  <p>Dự án cộng đồng giúp bạn tìm hiểu lịch sử Việt Nam trong tương quan với thế giới.</p>
  <p>Khởi xướng và phát triển · <a href="https://github.com/thachpv91" target="_blank" rel="noopener">thachpv</a></p>
  <h3>Dùng trong lớp học</h3>
  <p>Giáo viên và học sinh được dùng Sử Việt miễn phí, kể cả ở trường tư có thu học phí. Bạn có thể trình chiếu, in tài liệu, soạn bài giảng và chia sẻ trong lớp trực tuyến của trường mà không cần xin phép từng lần.</p>
  <h3>Giấy phép</h3>
  <p><strong>Mã nguồn</strong> · PolyForm Noncommercial 1.0.0</p>
  <p><strong>Nội dung nguyên gốc</strong> · CC BY-NC 4.0 và quyền giảng dạy bổ sung. Khi chia sẻ, hãy ghi công, dẫn nguồn, kèm giấy phép và nêu thay đổi nếu có.</p>
  <p>Ảnh và tư liệu bên thứ ba có điều kiện riêng. Xem nguồn tại từng bài. Trang cũng sử dụng tranh minh họa AI.</p>
  <button class="box" onclick="showLicense()">Xem điều khoản sử dụng</button>
  ${citations(['CONTRIBUTING.md','CREDITS.md'].map((path,i)=>({url:repoURL+'/blob/main/'+path,label:['Cách đóng góp','Nguồn và ghi công'][i]})))}`)
}
function showLicense(){
 const links=citations([
  {label:'PolyForm Noncommercial 1.0.0',url:repoURL+'/blob/main/LICENSES/PolyForm-Noncommercial-1.0.0.md'},
  {label:'CC BY-NC 4.0',url:'https://creativecommons.org/licenses/by-nc/4.0/deed.vi'},
  {label:'Liên hệ về quyền sử dụng',url:repoURL+'/issues'}
 ])
 show('Giấy phép Sử Việt',links+'<div class="licenseText">'+safe(library.license)+'</div><button class="box" onclick="projectInfo()">‹ Giới thiệu</button>')
}
function libraryNav(active=-1){
 return '<div class="resources hnav">'+['Niên biểu','Hành trình','Ảnh tư liệu','Tác phẩm'].map((t,i)=>'<button aria-pressed="'+(active===i)+'" onclick="'+['hcmIndex()','journey()','archivePhotos()','shelfWorks()'][i]+'">'+t+'</button>').join('')+'</div>'
}
function collection(title,tab,body){
 show(title,libraryNav(tab)+body)
 modal.classList.add('atlas')
}
function archivePhotos(index=-1){
 const photos=library.images
 const cards=photos.map(([id,caption,source,url],i)=>{
 if(index>=0&&index!==i)return ''
 const credit=source==='ship'?'Bảo tàng Hồ Chí Minh':'Bảo tàng Lịch sử Quốc gia'
 return '<figure><button onclick="archivePhotos('+(index<0?i:-1)+')" aria-label="'+(index<0?'Phóng to':'Thu nhỏ')+'"><img referrerpolicy="no-referrer" src="'+url+'" alt="'+safe(caption)+'" onerror="this.replaceWith(document.createTextNode(\'Ảnh chưa tải được · Mở nguồn bên dưới\'))"></button><figcaption>'+safe(caption)+'<br><a target="_blank" rel="noopener" href="'+library.sources[source]+'">'+credit+' ↗</a><button class="box" onclick="jump('+id+')">Mốc '+db[id].a+'</button></figcaption></figure>'
 }).join('')
 collection('Ảnh tư liệu',2,(index<0?'':'<button class="box" onclick="archivePhotos()">‹ Tất cả ảnh</button>')+'<div class="archives '+(index<0?'':'expanded')+'">'+cards+'</div>')
}
function shelfWorks(){
 collection('Tác phẩm của Hồ Chí Minh',3,'<div class="booklist">'+library.works.map(([id,date,title,author,kind,url])=>'<section><small>'+date+'</small><h3>'+safe(title)+'</h3><p>'+safe(author)+'</p><a href="'+url+'" target="_blank" rel="noopener">'+kind+' ↗</a><button class="box" onclick="'+(id?'jump('+id+')':'gotoYears('+(+date-2)+','+(+date+3)+')')+'">Trên trục năm</button></section>').join('')+'</div>')
}
function journey(tab=0,n=0){
 const points=library.routes[tab], [when,name,lon,lat,id]=points[n]
 const at=([,,x,y])=>[(x+15)*6,(67-y)*6]
 const stops=points.map(at)
 const route=tab?stops:[stops[0],[737,367],[721,398],stops[1],[707,396],[690,381],[676,367],[648,371],[595,370],stops[2],[570,370],[545,367],[435,332],[398,331],[350,326],[312,270],[286,224],[285,215],stops[3],[279,207],[185,185],[160,180],[147,158],stops[4],[111,167],[89,187],[62,187],[54,186],[30,179],[29,142],[57,108],[79,103],[84,102],stops[5],stops[6]]
 const [x,y]=stops[n]
 const map='<svg viewBox="0 0 840 430" role="img" aria-label="Sơ đồ hành trình, đang chọn '+safe(name)+'"><rect width="840" height="430" fill="#deedf0"/><path d="'+library.land+'" fill="#f6edd8" stroke="#b8ab94"/><polyline fill="none" stroke="#a43622" stroke-width="3" stroke-dasharray="6 4" points="'+route.join(' ')+'"/>'+stops.map(([a,b],i)=>'<circle onclick="journey('+tab+','+i+')" cx="'+a+'" cy="'+b+'" r="7" fill="#175e56" stroke="white" stroke-width="2"/>').join('')+'<circle cx="'+x+'" cy="'+y+'" r="13" fill="#a43622" stroke="white" stroke-width="4"/><text x="'+(x>550?x-18:x+18)+'" y="'+(y+7)+'" text-anchor="'+(x>550?'end':'start')+'" font-size="23" font-weight="bold" stroke="#fffaf0" stroke-width="6" paint-order="stroke">'+safe(name)+'</text></svg>'
 const choices=points.map(([date,t],i)=>'<button aria-pressed="'+(n===i)+'" onclick="journey('+tab+','+i+')">'+(i+1)+' · '+safe(t)+'</button>').join('')
 collection('Hành trình tìm đường cứu nước',1,'<div class="resources"><button aria-pressed="'+(!tab)+'" onclick="journey()">Chuyến tàu 1911</button><button aria-pressed="'+(!!tab)+'" onclick="journey(1)">Các chặng 1911–1941</button></div><div class="hmap">'+map+'</div><div class="hstep"><button class="box" aria-label="Chặng trước" '+(!n?'disabled':'')+' onclick="journey('+tab+','+(n-1)+')">‹</button><strong>'+when+' · '+safe(name)+'</strong><button class="box" aria-label="Chặng tiếp" '+(n===points.length-1?'disabled':'')+' onclick="journey('+tab+','+(n+1)+')">›</button></div><div class="resources hstops">'+choices+'</div><button class="box" onclick="jump('+id+')">Xem mốc liên quan · '+db[id].a+'</button><p class="muted">'+(tab?'Các địa điểm tiêu biểu theo thứ tự thời gian. Nét nối không biểu thị tuyến đường thực tế.':'Sơ đồ hải trình tàu Amiral Latouche Tréville. Đường đi và vị trí các cảng chỉ mang tính minh họa.')+' Nền địa lý Natural Earth.</p>'+citations((tab?['life','museum']:['ship']).map((key,i)=>({label:tab?['Tiểu sử Hồ Chí Minh','Bảo tàng Hồ Chí Minh'][i]:'Bảo tàng Hồ Chí Minh · Hồ sơ con tàu',url:library.sources[key]}))))
}
function hcmLinks(id){
 if(!hcmIds.includes(id)&&db[id]?.record.topic!=='ho-chi-minh')return ''
 const photo=library.images.findIndex(row=>row[0]===id)
 const stop=library.routes[1].findIndex(r=>r[4]===id)
 const image=photo<0?'':'<button class="hpreview" onclick="archivePhotos('+photo+')"><img loading="lazy" referrerpolicy="no-referrer" src="'+library.images[photo][3]+'" onerror="this.hidden=true" alt=""><span>'+safe(library.images[photo][1])+' · Xem tư liệu ›</span></button>'
 return image+'<div class="resources"><button onclick="journey('+(id===238?'0':'1,'+Math.max(0,stop))+')">Hành trình</button><button onclick="archivePhotos('+photo+')">Ảnh tư liệu</button><button onclick="shelfWorks()">Tác phẩm</button></div>'
}
