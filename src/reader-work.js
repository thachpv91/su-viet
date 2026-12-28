// Chú thích tên người, địa danh lấy từ data/ghi-chu.json. Mỗi tên chỉ gắn ở lần đầu trong bài.
const noteIndex=new Map(pack.notes.flatMap((n,i)=>n.terms.map(t=>[t,i])))
const notePattern=new RegExp('(?<![\\p{L}])('+[...noteIndex.keys()].sort((a,b)=>b.length-a.length).join('|')+')(?![\\p{L}])','gu')
function noted(text,seen){
 return safe(text).replace(notePattern,name=>{
  const i=noteIndex.get(name)
  if(seen.has(i))return name
  seen.add(i)
  return `<button class="term" aria-expanded="false" onclick="toggleNote(this,${i})">${name}</button>`
 })
}
function toggleNote(button,i){
 const open=button.getAttribute('aria-expanded')==='true'
 button.setAttribute('aria-expanded',String(!open))
 const host=button.closest('p')
 if(open)return host.querySelector(`[data-note="${i}"]`).remove()
 const n=pack.notes[i],link=x=>`<a href="${safe(x.url)}" target="_blank" rel="noopener">${safe(x.label)} ↗</a>`
 host.insertAdjacentHTML('beforeend',`<span class="termNote" role="note" data-note="${i}"><b>${safe(n.terms[0])}.</b> ${safe(n.note)}<small>Nguồn: ${n.sources.map(link).join(' · ')}${n.more?'<br>Đọc thêm: '+link(n.more):''}</small></span>`)
}
// Các phần của bài đọc, dùng chung cho trang đọc và khung bên.
function articleSections(article){
 const numbers=new Map(article.sources.map((s,i)=>[s.id,i+1]))
 const marks=new Map((article.footnotes||[]).map((n,i)=>[n.id,i+1]))
 const seen=new Set()
 return article.sections.map(section=>{
  const body=section.blocks.map(b=>{
   if(b.type==='step')return `<div class="step"><small>${safe(b.when)}</small><h3>${safe(b.title)}</h3>${b.paragraphs.map(p=>'<p>'+noted(p.text,seen)+'</p>').join('')}</div>`
   const links=(b.refs||[]).map(key=>{
    const n=numbers.get(key),label=safe(article.sources[n-1].label)
    return `<a href="${safe(article.sources[n-1].url)}" target="_blank" rel="noopener" title="${label}" aria-label="${label}">[${n}]</a>`
   }).join(' ')
   if(b.type==='work')return workText(pack.works[b.workId],links)
   const notes=(b.notes||[]).map(key=>`<button class="noteMark" data-note-mark="${marks.get(key)}" aria-label="Xem chú thích ${marks.get(key)}" onclick="goNote(this,'item')">${marks.get(key)}</button>`).join('')
   return '<p>'+noted(b.text,seen)+notes+(links?' <sup>'+links+'</sup>':'')+'</p>'
  }).join('')
  return {title:safe(section.title),body:(db[section.mapId]?.record.campaign?inlineMap(section.mapId):'')+body}
 })
}
// Chú thích đánh số, đặt cuối trang. Dùng cho chỗ các nguồn chép khác nhau và chi tiết không hợp để trong bài chính.
function articleFootnotes(article){
 const numbers=new Map(article.sources.map((s,i)=>[s.id,i+1]))
 const items=(article.footnotes||[]).map((note,i)=>{
  const links=note.refs.map(key=>{
   const n=numbers.get(key),label=safe(article.sources[n-1].label)
   return `<a href="${safe(article.sources[n-1].url)}" target="_blank" rel="noopener" title="${label}" aria-label="${label}">[${n}]</a>`
  }).join(' ')
  return `<p class="footnote" tabindex="-1" data-note-item="${i+1}"><button class="noteMark" aria-label="Về chỗ có chú thích ${i+1} trong bài" onclick="goNote(this,'mark')">${i+1}</button> ${safe(note.text)} <sup>${links}</sup></p>`
 })
 return items.join('')
}
function goNote(button,kind){
 const target=button.getRootNode().querySelector(`[data-note-${kind}="${button.textContent}"]`)
 if(!target)return
 for(let box=target.closest('details');box;box=box.parentElement.closest('details'))box.open=true
 target.scrollIntoView({block:'center'})
 target.focus({preventScroll:true})
}
// Bài của từng mốc hiện trọn trong khung bên. Bài dài và bài về cả giai đoạn có trang đọc riêng.
function shortArticle(e){
 const article=e.record.article
 if(!article||e.type==='Giai đoạn')return false
 const text=article.sections.flatMap(s=>s.blocks.map(b=>b.text||(b.paragraphs||[]).map(p=>p.text).join(' '))).join(' ')
 return text.length<4800
}
// Văn bản thơ, chiếu đọc ngay trong bài. Thơ xếp phiên âm cạnh phần nghĩa, văn xuôi đặt phần nghĩa trước.
// Tác phẩm tiếng Việt chỉ có nguyên văn. Bài dài đăng đoạn trích kèm liên kết tới toàn văn.
function workText(w,links){
 const join=lines=>'<p>'+lines.map(safe).join(w.verse?'<br>':'</p><p>')+'</p>'
 const col=(title,key,lang)=>'<div'+(lang?' lang="'+lang+'"':'')+'>'+(title?'<small>'+title+'</small>':'')+join(w.parts.map(p=>p[key]))+'</div>'
 const han=w.parts.every(p=>p.han)?col('Chữ Hán','han','zh-Hant'):''
 const old=w.translation?'<div><small>Bản dịch thơ của '+safe(w.translation.by)+'</small>'+join(w.translation.lines)+'</div>':''
 const body=w.parts[0].text?col('','text'):w.verse
  ?'<div class="verse">'+col('Phiên âm','sino')+col('Nghĩa','vi')+'</div>'+old+(han?'<details><summary>Xem chữ Hán</summary>'+han+'</details>':'')
  :col('Nghĩa tiếng Việt','vi')+'<details><summary>Xem phiên âm'+(han?' và chữ Hán':'')+'</summary>'+col('Phiên âm','sino')+han+'</details>'
 const words=(w.words||[]).map(x=>'<b>'+safe(x.word)+'</b>: '+safe(x.meaning)).join(' ')
 const link=(s,cls)=>'<a'+(cls?' class="'+cls+'"':'')+' href="'+safe(s.url)+'" target="_blank" rel="noopener">'+safe(s.label)+' ↗</a>'
 return '<div class="workText"><small class="kicker">'+(w.excerpt?'Đọc đoạn trích':'Đọc tác phẩm')+(w.status==='draft'?' · Chờ thẩm định':'')+'</small><h3>'+safe(w.title)+'</h3><small>'+safe(w.byline)+'</small>'+body+(w.full?link(w.full,'fullText'):'')+(words?'<p class="words">'+words+'</p>':'')+'<p class="credit">'+safe(w.credit)+(links?' <sup>'+links+'</sup>':'<br>Nguồn: '+w.sources.map(s=>link(s)).join(' · '))+'</p></div>'
}
// Thẻ tác phẩm. Trong trang đọc, nút đi tới mốc khác dùng data-record để đóng trang trước.
function workCard(w,{from,open=false,reader=false}={}){
 const go=(id,label)=>'<button '+(reader?'data-record="'+id+'"':'onclick="jump('+id+')"')+'>'+label+' ›</button>'
 const work=pack.works[w.workId]
 if(open&&work)return workText(work)+(w.authorId!=null?'<div class="work">Tác giả: '+go(w.authorId,safe(w.author))+'</div>':'')
 return '<div class="work"><b>'+safe(w.title)+'</b><br>'+(w.authorId!=null?go(w.authorId,safe(w.author)):safe(w.author))+(from!=null?' '+go(from,'Hoàn cảnh ra đời'):'')+
  (work?'<details class="readWork"><summary>'+(work.excerpt?'Đọc đoạn trích':'Đọc tác phẩm')+'</summary>'+workText(work)+'</details>':w.url?'<a href="'+safe(w.url)+'" rel="noopener" target="_blank">Đọc tác phẩm ↗</a>':'')+'</div>'
}
// Tác phẩm đã nằm trong bài đọc thì không lặp lại ở thẻ.
const workInArticle=r=>!!r.article?.sections.some(s=>s.blocks.some(b=>b.type==='work'&&b.workId===r.work?.workId))
function periodWorks(e,reader=false){
 const list=db.filter(j=>j.r===e.r&&j.a===j.b&&j.type==='Văn học'&&relatedYear(e,j)).sort((a,b)=>a.a-b.a)
 const undated=e.record.undatedWorks||[]
 const plain=j=>reader?'<button class="jump" data-record="'+j.id+'"><small>'+stamp(j)+' · '+j.type+'</small>'+j.t+'</button>':items([j])
 return list.map(j=>j.record.work?workCard(j.record.work,{from:j.id,reader}):plain(j)).join('')+
  (undated.length?'<p>Chưa gắn năm sáng tác</p>'+undated.map(w=>workCard(w,{reader})).join(''):'')
}
const legendsOf=e=>(e.record.legends||[]).map(id=>pack.works[id]).filter(Boolean)
function legendPhoto(p){
 return '<figure class="talePhoto"><img loading="lazy" width="'+p.w+'" height="'+p.h+'" src="'+photoURL(p.id)+'" alt="'+safe(p.caption)+'"><figcaption>'+safe(p.caption)+' <small>'+safe(p.author)+' · '+(p.terms?'<a href="'+safe(p.terms)+'" target="_blank" rel="noopener">'+safe(p.license)+'</a>':safe(p.license))+' · <a href="'+safe(p.source)+'" target="_blank" rel="noopener">Wikimedia Commons ↗</a></small></figcaption></figure>'
}
function legendList(e){
 const list=legendsOf(e)
 if(!list.length)return ''
 return '<p class="taleNote">Đây là chuyện kể dân gian, được chép vào sách nhiều thế kỷ sau. Truyện cho biết người xưa nghĩ gì về buổi đầu dựng nước, không phải là sự kiện đã được xác nhận. Trên trục thời gian, truyện nối bằng nét đứt, chia đều theo thứ tự các đời vua. Vị trí đó chỉ là ước lệ, không phải năm xảy ra.</p>'+
  list.map(w=>'<details class="work tale" data-tale="'+w.id+'"><summary>'+(w.photos?'<img loading="lazy" src="'+photoURL(w.photos[0].id,true)+'" alt="">':'')+'<b>'+safe(w.title)+'</b><small>'+safe(w.byline)+(w.status==='draft'?' · Chờ thẩm định':'')+'</small></summary>'+
   (w.photos?legendPhoto(w.photos[0]):'')+
   '<div class="taleShort">'+(w.story?'<h4>Tóm tắt</h4>':'')+w.parts.map(p=>'<p>'+safe(p.text)+'</p>').join('')+'</div>'+
   (w.story?'<details class="taleFull"><summary><span>Xem đầy đủ</span><span>Thu về tóm tắt</span></summary>'+w.story.map(p=>(p.title?'<h4>'+safe(p.title)+'</h4>':'')+'<p>'+safe(p.text)+'</p>').join('')+'</details>':'')+
   (w.photos||[]).slice(1).map(legendPhoto).join('')+
   (w.full?.length?'<p class="taleMore">Đọc thêm bản kể khác: '+w.full.map(s=>'<a href="'+safe(s.url)+'" target="_blank" rel="noopener">'+safe(s.label)+' ↗</a>').join(' · ')+'</p>':'')+
   '<div class="taleInfo"><p><b>Ý nghĩa và dấu vết ngày nay.</b> '+safe(w.meaning)+'</p><p><b>Sách xưa chép thế nào.</b> '+safe(w.fact)+'</p>'+
   (w.words?.length?'<p>'+w.words.map(x=>'<b>'+safe(x.word)+'</b>: '+safe(x.meaning)).join(' ')+'</p>':'')+
   '<p class="credit">'+safe(w.credit)+'<br>Nguồn: '+w.sources.map(s=>'<a href="'+safe(s.url)+'" target="_blank" rel="noopener">'+safe(s.label)+' ↗</a>').join(' · ')+'</p></div></details>').join('')
}
function legendButton(e){
 const n=legendsOf(e).length
 return n?'<button class="box topicBtn toTales">Đọc '+n+' truyền thuyết thời này ↓</button>':''
}
function goTales(root){
 const box=root.querySelector('.tale').parentElement.closest('details,section')
 if(box.localName==='details')box.open=true
 box.scrollIntoView({block:'start'})
}
const taleBox=160
const taleOrder=['thanh-giong','con-rong-chau-tien','son-tinh-thuy-tinh','mi-chau-trong-thuy','banh-chung-banh-giay','thanh-co-loa-rua-vang','chu-dong-tu-tien-dung','mai-an-tiem','trau-cau']
const taleCard=(e,w,style='')=>'<button class="taleCard"'+style+' title="'+safe(w.title+' · '+w.era)+'" onclick="openTale('+e.id+',\''+w.id+'\')"><img src="'+photoURL(w.photos[0].id,true)+'" alt=""><span><small>'+safe(style?w.era.replace('Đời ','').replace('thứ ',''):w.era)+'</small><b>'+safe(w.title)+'</b></span></button>'
const taleEras=()=>db.filter(e=>e.r===0&&e.type==='Giai đoạn'&&e.record.legends).sort((a,b)=>a.a-b.a)
// Vị trí ước lệ: chia đều các truyện trong thời kỳ theo thứ tự đời vua. Không phải năm xảy ra.
function talesInView(r){
 if(r!==0||cat||end-start>2500)return []
 return taleEras().flatMap(e=>legendsOf(e).map((w,i,all)=>({e,w,at:e.a+(i+.5)/all.length*(e.b-e.a)}))).filter(t=>t.at>=start&&t.at<=end)
}
function taleTrack(tales,x,w,drop){
 if(!tales.length)return ''
 const room=Math.max(1,Math.min(tales.length,Math.floor(w/(w<600?84:104)))),chosen=[]
 const ranked=[...tales].sort((a,b)=>taleOrder.indexOf(a.w.id)-taleOrder.indexOf(b.w.id))
 for(const gap of [.7,.3,0])for(const t of ranked)if(chosen.length<room&&!chosen.includes(t)&&!chosen.some(o=>Math.abs(x(o.at)-x(t.at))<gap*w/room))chosen.push(t)
 chosen.sort((a,b)=>a.at-b.at)
 const cw=Math.min(136,(w+6)/chosen.length-6)
 let last=0,lines='',cards=''
 chosen.forEach((t,i)=>{
  const p=x(t.at),l=limit(p-cw/2,last,w-(chosen.length-i)*(cw+6)+6)
  last=l+cw+6
  lines+='<path d="M'+p+' 0 L'+limit(p,l+10,l+cw-10)+' '+drop+'"/>'
  cards+=taleCard(t.e,t.w,' style="left:'+l+'px;top:'+drop+'px;width:'+cw+'px"')
 })
 return '<div class="taleTrack'+(cw<100?' narrow':'')+'"><svg style="height:'+drop+'px">'+lines+'</svg>'+tales.map(t=>'<button class="talePin" style="left:'+x(t.at)+'px" title="'+safe(t.w.title)+' · vị trí ước lệ" aria-label="'+safe(t.w.title)+'" onclick="openTale('+t.e.id+',\''+t.w.id+'\')"></button>').join('')+cards+
  '<p style="top:'+(drop+134)+'px"><span><b>Truyền thuyết</b> · vị trí ước lệ</span><button onclick="taleIndex()">Xem tất cả ›</button></p></div>'
}
function taleIndex(){
 show('Truyền thuyết','<p>Chuyện kể dân gian, được chép vào sách nhiều thế kỷ sau. Truyện xếp theo thứ tự các đời vua trong sách, vị trí trên trục chỉ là ước lệ, không phải năm xảy ra.</p>'+taleEras().map(e=>'<h3>Thời '+e.t+'</h3><div class="taleIndex">'+legendsOf(e).map(w=>taleCard(e,w)).join('')+'</div>').join(''))
}
function openTale(era,id){
 detail(era)
 const tale=article.querySelector('[data-tale="'+id+'"]')
 tale.parentElement.closest('details').open=true
 tale.open=true
 tale.scrollIntoView({block:'start'})
}
