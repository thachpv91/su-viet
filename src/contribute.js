// The checklist uses the same in-memory records as the timeline.
let contributionDialog
function showContributions(){
 if(!contributionDialog)contributionDialog=createContributionDialog(pack.records,names)
 const page=contributionDialog
 const fit=()=>page.style.top=timelineHeader.getBoundingClientRect().bottom+'px'
 const resize=new ResizeObserver(fit)
 fit()
 resize.observe(timelineHeader)
 $('workspace').inert=$('signature').inert=true
 function leave(){
  resize.disconnect()
  timelineHeader.removeEventListener('click',leave,true)
  document.removeEventListener('keydown',escape,true)
  $('workspace').inert=$('signature').inert=false
  page.close()
  $('contribute').focus()
 }
 function escape(e){
  if(e.key==='Escape'&&!modal.open){e.stopPropagation();leave()}
 }
 page.leave=leave
 timelineHeader.addEventListener('click',leave,true)
 document.addEventListener('keydown',escape,true)
 page.show()
}
function createContributionDialog(input,labels){
 const records=input.filter(r=>r.status!=='draft').sort((a,b)=>a.start-b.start)
 const host=document.createElement('div')
 document.body.append(host)
 const root=host.attachShadow({mode:'open'})
 const style=document.createElement('style')
 style.textContent=CONTRIBUTE_STYLE
 const dialog=document.createElement('dialog')
 dialog.setAttribute('aria-labelledby','contributeTitle')
 dialog.innerHTML=`<header><button autofocus id="backToTimeline">← Dòng thời gian</button></header>
<main>
<h1 id="contributeTitle">Cùng đóng góp</h1>
<p>Chọn một thời kỳ để xem các mốc đã có, tìm bài cần viết hoặc giúp đối chiếu bản nháp.</p>
<h2>Lịch sử Việt Nam <small id="vnCount"></small></h2>
<div class="progress"><progress aria-label="Thời kỳ có bài đọc"></progress><span></span></div>
<div class="list" id="vn"></div>
<h2>Lịch sử thế giới <small id="totalWorld"></small></h2>
<div class="list" id="world"></div>
<details id="new-line"><summary>＋ Đề xuất thêm quốc gia</summary>
<p>Đề xuất cách phân kỳ và một vài mốc tiêu biểu kèm nguồn qua Pull Request.</p>
<input id="nation" aria-label="Tên quốc gia" placeholder="Tên quốc gia" maxlength="80"><div id="proposal"></div></details>
<footer>Thanh tiến độ tính các thời kỳ có ít nhất một bài riêng, kể cả bản nháp. Hình tròn xanh lam biểu thị tóm tắt, hình tròn vàng là bản nháp cần đối chiếu. Dấu ✓ xanh lá chỉ bài đã duyệt. Một nhóm có dấu ✓ khi mọi mốc trong nhóm đều có bài đã duyệt. Một số mốc chỉ cần tóm tắt hoặc liên kết.<p>Đóng góp qua <a href="https://github.com/thachpv91/su-viet/blob/main/CONTRIBUTING.md" target="_blank" rel="noopener">hướng dẫn Pull Request</a>. Các ô trạng thái được điền tự động từ dữ liệu.</p></footer>
</main>
<div id="hint" role="tooltip" hidden></div>
`
 root.append(style,dialog)
 dialog.querySelector('#backToTimeline').onclick=()=>dialog.leave()
 dialog.onclose=()=>hideHint()
 const names=labels.slice()
 names[1]='Thế giới chung'
 const $=s=>dialog.querySelector(s)
 function el(tag,text,cls){
  const n=document.createElement(tag)
  if(text)n.textContent=text
  if(cls)n.className=cls
  return n
 }
 const year=n=>n<0?-n+' TCN':String(n)
 const approved=r=>r.article?.status==='published'
 function hideHint(){$('#hint').hidden=true}
 dialog.addEventListener('scroll',hideHint,true)
 addEventListener('resize',hideHint)
 dialog.addEventListener('keydown',e=>e.stopPropagation())
 function line(tag,title,range,rows){
  const group=tag==='summary'
  const done=rows.every(approved)
  const drafts=rows.filter(r=>r.hasArticleDraft&&!approved(r)).length
  const missing=rows.filter(r=>!r.article&&!r.hasArticleDraft&&!r.summary?.trim()).length
  const stage=done?'done':drafts?'partial':missing?'empty':'basic'
  const item=el(tag,null,(group?'':'entry ')+stage)
  const name=el('span')
  name.append(title)
  if(range)name.append(el(group?'span':'small',range,group?'years':''))
  const mark=el('span',done?'✓':'','check')
  mark.tabIndex=0;mark.setAttribute('role','img')
  const status=el('span',null,'status')
  const label=done?'Đã duyệt':drafts?(group?drafts+' bản nháp':'Bản nháp'):missing?'Thiếu tóm tắt':rows.some(approved)?rows.filter(approved).length+' đã duyệt':'Có tóm tắt'
  const action=done?'':drafts?'Đối chiếu nguồn':missing?'Viết tóm tắt':group?'Bổ sung bài đọc':rows[0].type==='Giai đoạn'?'Viết tổng quan':'Bổ sung chi tiết'
  const note=done?'Nội dung đã được duyệt.':drafts?'Đối chiếu từng nhận định với nguồn trước khi trình duyệt.':missing?'Bổ sung tóm tắt và nguồn cho mốc còn thiếu.':group?'Chọn một mốc để viết thêm bối cảnh hoặc liên kết bài liên quan.':'Bạn có thể bổ sung bối cảnh, diễn biến hoặc tài liệu tham khảo.'
  const desc=(group?rows.length+' mốc · '+rows.filter(r=>r.summary?.trim()).length+' có tóm tắt · '+drafts+' nháp · '+rows.filter(approved).length+' đã duyệt':label)+'\n'+note
  mark.setAttribute('aria-label',desc)
  function showHint(){
   const tip=$('#hint'),rect=mark.getBoundingClientRect()
   tip.textContent=desc;tip.hidden=false
   tip.style.left=Math.max(8,Math.min(innerWidth-tip.offsetWidth-8,rect.left-8))+'px'
   tip.style.top=(rect.top>tip.offsetHeight+16?rect.top-tip.offsetHeight-10:rect.bottom+10)+'px'
  }
  mark.onmouseenter=mark.onfocus=showHint
  mark.onmouseleave=mark.onblur=hideHint
  status.append(el('b',label))
  if(action)status.append(el('small',action))
  item.append(mark,name,status)
  return item
 }
 function actions(title){
  const bar=el('div',null,'actions'),copy=el('button','Sao chép mẫu PR'),link=el('a','Mở Pull Request ↗')
  link.href='https://github.com/thachpv91/su-viet/compare';link.target='_blank';link.rel='noopener'
  copy.onclick=async()=>{
   const text=[title,'Mốc và nội dung đề xuất: ','Lý do: ','| ID và thay đổi | Nguồn, URL, trang hoặc mục | Căn cứ trực tiếp | Đối chiếu độc lập | Điểm chưa rõ |','|---|---|---|---|---|','| | | | | |','Quyền sử dụng tư liệu: ','Phần AI hỗ trợ và phần chưa kiểm chứng: ','Kết luận đề xuất và lý do: '].join('\n')
   try{await navigator.clipboard.writeText(text);copy.textContent='Đã sao chép ✓'}
   catch{const t=bar.querySelector('textarea')||el('textarea');bar.append(t);t.value=text;t.select()}
  }
  bar.append(copy,link);return bar
 }
 function group(country,rows,root){
  const periods=rows.filter(r=>r.type==='Giai đoạn').map(period=>({period,items:[period]}))
  const rest=[]
  for(const r of rows.filter(r=>r.type!=='Giai đoạn')){
   const g=(r.closesPeriod&&periods.find(g=>g.period.end===r.start))||periods.findLast(g=>g.period.start<=r.start&&g.period.end>=r.start)
   if(g)g.items.push(r);else rest.push(r)
  }
  if(!country){
   const n=periods.filter(g=>g.items.some(r=>r.article||r.hasArticleDraft)).length
   $('progress').max=periods.length;$('progress').value=n
   $('.progress span').textContent=n+'/'+periods.length+' thời kỳ có bài riêng'
  }
  if(rest.length)periods.push({period:{title:'Chưa xếp thời kỳ'},items:rest})
  for(const {period,items} of periods){
   const d=el('details',null,'period'),box=el('div',null,'inside')
   d.id='period-'+(period.id??'other-'+country)
   const range=period.id==null?'':year(period.start)+' – '+year(period.end)
   d.append(line('summary',period.title,[range,items.length+' mốc'].filter(Boolean).join(' · '),items),box)
   for(const r of items){
    const label=r===period?'Tổng quan · '+r.title:r.title
    const title=el('button',label)
    if(approved(r))title.onclick=()=>{dialog.leave();openReader(r.id)}
    const entry=line('div',title,'#'+r.id+' · '+(r===period?r.type:year(r.start)+' · '+r.type),[r])
    entry.id='moc-'+r.id
    box.append(entry)
    if(!approved(r)){
     const text=el('p',r.summary,'summaryText')
     text.hidden=true
     title.setAttribute('aria-expanded','false')
     title.onclick=()=>{text.hidden=!text.hidden;title.setAttribute('aria-expanded',String(!text.hidden))}
     box.append(text)
    }
   }
   box.append(actions(names[country]+' · '+period.title));root.append(d)
  }
 }
 function renderLists(){
 $('#vn').replaceChildren();$('#world').replaceChildren()
 $('#vnCount').textContent=records.filter(r=>r.country===0).length+' mốc'
 $('#totalWorld').textContent=records.filter(r=>r.country!==0).length+' mốc'
 group(0,records.filter(r=>!r.country),$('#vn'))
 for(const n of [...new Set(records.map(r=>r.country))].sort().filter(Boolean)){
  const rows=records.filter(r=>r.country===n)
  const d=el('details'),inside=el('div',null,'inside')
  d.id='dong-'+n;d.append(line('summary',names[n],rows.length+' mốc',rows),inside)
  group(n,rows,inside)
  inside.append(actions('Thêm mốc · '+names[n]));$('#world').append(d)
 }
 }
 renderLists()
 const clean=s=>s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d')
 $('#nation').oninput=()=>{
  const v=$('#nation').value.trim(),n=names.findIndex(t=>clean(t)===clean(v)),box=$('#proposal')
  box.replaceChildren()
  if(!v)return
  if(n<0)box.append(actions('Đề xuất quốc gia mới · '+v))
  else{
   const a=el('button','Đã có '+names[n]+'. Xem danh sách')
   a.onclick=()=>{
    const target=n?$('#dong-'+n):$('#vn')
    if(n)target.open=true
    target.scrollIntoView({block:'center'})
   }
   box.append(a)
  }
 }
 return dialog
}
