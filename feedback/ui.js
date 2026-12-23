let identity='guest',feed=[],members=[],busy=false
const states={new:'Mới',review:'Đang xem',done:'Đã xử lý',closed:'Đã đóng'}
const roles={reader:'Người góp ý',reviewer:'Người duyệt',blocked:'Tạm khóa gửi'}
async function api(route,payload){
 if(location.protocol==='file:')throw Error('Mở bản trực tuyến để dùng hộp thư.')
 const res=await fetch('/api/'+route,payload?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}:{cache:'no-store'})
 const data=await res.json()
 if(!res.ok)throw Error(data.error||'Không thể kết nối.')
 return data
}
function loginLink(dest){return '<a class="box primary" target="_top" href="/signin-with-chatgpt?return_to='+encodeURIComponent(dest)+'">Đăng nhập bằng ChatGPT</a>'}
function feedbackFor(id=null){
 let e=db[id],name=e?e.t:'Giao diện chung',dest='/?feedback='+(e?id:'ui')+'&from='+start+'&to='+end+(solo()?'#viet-nam':'')
 let label=e?e.type+' · '+stamp(e):'Trải nghiệm sử dụng'
 let html='<p><small>'+label+'</small><br><b>'+name+'</b></p>'
 if(location.protocol==='file:')html+='<a href="https://su-viet-dong-thoi-gian.obiotech-0180.chatgpt.site'+dest+'">Góp ý trên bản trực tuyến</a>'
 else if(identity==='guest')html+='<p>Đăng nhập để gửi và theo dõi góp ý. Nội dung chỉ hiển thị với bạn và nhóm duyệt.</p>'+loginLink(dest)
 else if(identity==='blocked')html+='<p>Tài khoản đang bị tạm khóa gửi góp ý.</p>'
 else html+='<form id="sendForm"><label for="message">Bạn muốn đề xuất thay đổi gì?</label><textarea required minlength="5" maxlength="2000" id="message" placeholder="'+(e?'Nêu điểm cần sửa và nguồn tham khảo nếu có…':'Mô tả trải nghiệm, thiết bị và điều bạn muốn cải thiện…')+'"></textarea><p class="privacy">Nhóm duyệt thấy nội dung và khoảng năm đang xem. Chủ trang thấy email để quản lý quyền. Vui lòng tránh gửi thông tin riêng tư.</p><button class="box primary">Gửi góp ý</button><p role="status" id="response"></p></form>'
 show('Góp ý',html+'<p><a href="/admin">Theo dõi góp ý</a></p>')
 const form=$('sendForm')
 if(form)form.onsubmit=async ev=>{
  ev.preventDefault();if(busy)return;busy=true
  const button=form.querySelector('button');button.disabled=true
  try{await api('send',{id,start,end,message:$('message').value})
   if(form.isConnected)show('Đã nhận góp ý','<p>Cảm ơn bạn đã góp ý cho <b>'+name+'</b>.</p><a href="/admin">Xem trạng thái góp ý</a>')
  }catch(err){form.querySelector('#response').textContent=err.message}
  finally{busy=false;button.disabled=false}
 }
}
function options(map,value){return Object.entries(map).map(([k,v])=>'<option value="'+safe(k)+'" '+(value===k?'selected':'')+'>'+safe(v)+'</option>').join('')}
function drawFeedback(){
 let q=$('query').value.trim().toLowerCase(),state=$('state').value,kind=$('kind').value
 let list=feed.filter(f=>(!state||state===f.state)&&(!kind||kind===f.kind)&&[f.message,f.title,f.id,f.uid].join(' ').toLowerCase().includes(q))
 $('count').textContent=list.length+' / '+feed.length+' góp ý'
 $('entries').innerHTML=list.map(f=>`<article><div class="meta">#${f.id} · ${safe(f.kind)} · ${new Date(f.created).toLocaleString('vi-VN')} · ${fmt(f.first_year)}–${fmt(f.last_year)}</div><h3>${f.article===null?'Giao diện chung':'<a href="/?article='+f.article+'">'+safe(f.title)+'</a> · v'+f.revision}</h3><p>${safe(f.message)}</p><div class="flex">${f.uid?'<small>Mã người gửi · '+safe(f.uid.slice(-8))+'</small>':''}${f.uid?'<select class="right" aria-label="Trạng thái #'+f.id+'" onchange="changeState('+f.id+',this)">'+options(states,f.state)+'</select>':'<b>'+states[f.state]+'</b>'}</div></article>`).join('')||'<p>Chưa có góp ý phù hợp.</p>'
}
async function changeState(id,field){
 const r=feed.find(f=>f.id===id);field.disabled=true
 try{await api('status',{id,state:field.value});r.state=field.value;drawFeedback();$('notice').textContent='Đã cập nhật góp ý #'+id}
 catch(e){field.value=r.state;$('notice').textContent=e.message}
 finally{field.disabled=false}
}
async function changeRole(index,field){
 let m=members[index]
 if(!confirm('Đổi quyền của '+m.email+' thành '+roles[field.value]+'?')){field.value=m.role;return}
 field.disabled=true
 try{await api('role',{uid:m.uid,role:field.value});m.role=field.value;$('notice').textContent='Đã cập nhật quyền.'}
 catch(e){field.value=m.role;$('notice').textContent=e.message}
 finally{field.disabled=false}
}
async function admin(){
 const can=['owner','reviewer'].includes(identity)
 document.title='Góp ý · Sử Việt'
 document.body.innerHTML='<div id="inbox"><div class="flex"><a href="/">Sử Việt</a><a class="right" href="/signout-with-chatgpt?return_to=/">Đăng xuất</a></div><h1>'+(can?'Tổng hợp góp ý':'Góp ý của tôi')+'</h1><div id="notice" role="status">Đang tải…</div><div id="accounts"></div><div id="list"></div></div>'
 if(identity==='guest'){$('inbox').querySelector('.right').remove();$('notice').innerHTML='<p>Đăng nhập để xem các góp ý bạn đã gửi hoặc quản lý hộp thư nếu được cấp quyền.</p>'+loginLink('/admin');return}
 let page
 do{
  page=await api((can?'inbox':'mine')+(feed.length?'?before='+feed.at(-1).id:''))
  feed.push(...page)
 }while(page.length===100)
 $('notice').textContent=can?'Chỉ nhóm duyệt xem được hộp thư chung.':'Bạn chỉ xem được các góp ý của mình.'
 $('list').innerHTML='<div class="filters"><input type="search" id="query" placeholder="Tìm nội dung, tên bài, mã người gửi…" oninput="drawFeedback()"><select aria-label="Loại" id="kind" onchange="drawFeedback()"><option value="">Mọi chủ đề</option>'+options(Object.fromEntries([...new Set(feed.map(f=>f.kind))].map(k=>[k,k==='UI'?'Giao diện':k])))+'</select><select aria-label="Trạng thái" id="state" onchange="drawFeedback()"><option value="">Mọi trạng thái</option>'+options(states)+'</select></div><b id="count"></b><section id="entries"></section>'
 drawFeedback()
 if(identity==='owner'){
  members=await api('members')
  $('accounts').innerHTML='<details><summary>Quản lý quyền · '+members.length+' tài khoản</summary><p>Tài khoản xuất hiện sau lần góp ý đầu tiên. Người duyệt có thể xem toàn bộ góp ý và đổi trạng thái.</p>'+members.map((m,i)=>`<div class="flex"><span>${safe(m.email)} · ${safe(m.uid.slice(-8))}</span><select class="right" aria-label="Quyền tài khoản" onchange="changeRole(${i},this)">${options(roles,m.role)}</select></div>`).join('')+'</details>'
 }
}
async function initFeedback(){
 let params=new URLSearchParams(location.search),i=params.get('feedback'),a=params.get('article')
 const manage=/^\/admin\/?$/.test(location.pathname)
 if(manage){document.body.innerHTML='<div id="inbox">Đang mở hộp thư…</div>'}
 try{
 if(location.protocol!=='file:')identity=(await api('me')).role
 if(manage){await admin();return}
 if(i!==null){
  if(+params.get('from')>=MIN&&+params.get('to')<=MAX)set(+params.get('from'),+params.get('to'))
  if(i!=='ui'&&db[+i])detail(+i)
  feedbackFor(i==='ui'?null:+i)
 }else if(a!==null&&db[+a])jump(+a)
 }catch(e){if(manage)($('notice')||$('inbox')).textContent=e.message;else if(i!==null)show('Góp ý',safe(e.message))}
}
