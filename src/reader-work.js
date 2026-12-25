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
 const seen=new Set()
 return article.sections.map(section=>{
  const body=section.blocks.map(b=>{
   if(b.type==='step')return `<div class="step"><small>${safe(b.when)}</small><h3>${safe(b.title)}</h3>${b.paragraphs.map(p=>'<p>'+noted(p.text,seen)+'</p>').join('')}</div>`
   const links=(b.refs||[]).map(key=>{
    const n=numbers.get(key),label=safe(article.sources[n-1].label)
    return `<a href="${safe(article.sources[n-1].url)}" target="_blank" rel="noopener" title="${label}" aria-label="${label}">[${n}]</a>`
   }).join(' ')
   if(b.type==='work')return workText(b,links)
   return '<p>'+noted(b.text,seen)+(links?' <sup>'+links+'</sup>':'')+'</p>'
  }).join('')
  return {title:safe(section.title),body:(db[section.mapId]?.record.campaign?inlineMap(section.mapId):'')+body}
 })
}
// Bài của từng mốc hiện trọn trong khung bên. Bài dài và bài về cả giai đoạn có trang đọc riêng.
function shortArticle(e){
 const article=e.record.article
 if(!article||e.type==='Giai đoạn')return false
 const text=article.sections.flatMap(s=>s.blocks.map(b=>b.text||(b.paragraphs||[]).map(p=>p.text).join(' '))).join(' ')
 return text.length<4800
}
// Văn bản thơ, chiếu đọc ngay trong bài. Thơ xếp phiên âm cạnh phần nghĩa, văn xuôi đặt phần nghĩa trước.
function workText(b,links){
 const col=(title,key,lang)=>'<div'+(lang?' lang="'+lang+'"':'')+'><small>'+title+'</small><p>'+b.parts.map(p=>safe(p[key])).join(b.verse?'<br>':'</p><p>')+'</p></div>'
 const han=b.parts.every(p=>p.han)?col('Chữ Hán','han','zh-Hant'):''
 const body=b.verse
  ?'<div class="verse">'+col('Phiên âm','sino')+col('Nghĩa','vi')+'</div>'+(han?'<details><summary>Xem chữ Hán</summary>'+han+'</details>':'')
  :col('Nghĩa tiếng Việt','vi')+'<details><summary>Xem phiên âm'+(han?' và chữ Hán':'')+'</summary>'+col('Phiên âm','sino')+han+'</details>'
 const words=(b.words||[]).map(w=>'<b>'+safe(w.word)+'</b>: '+safe(w.meaning)).join(' ')
 return '<div class="workText"><small class="kicker">Đọc tác phẩm</small><h3>'+safe(b.title)+'</h3><small>'+safe(b.byline)+'</small>'+body+(words?'<p class="words">'+words+'</p>':'')+'<p class="credit">'+safe(b.credit)+' <sup>'+links+'</sup></p></div>'
}
