// Tìm mục liên quan từ chính nội dung bài: bài của mục này nhắc tên mục kia thì hai mục được nối.
// Cùng một quy tắc cho mọi mục. Kết quả chỉ nói "có nhắc tới", không khẳng định nhân quả.
const YEARS=60
// Tên người đứng sau các từ này là tên gọi của nơi chốn, chiến dịch hoặc tổ chức.
const placeBefore=/(chiến dịch|đường|đường mòn|thành phố|lăng|bảo tàng|quảng trường|trường|tư tưởng|giải thưởng|huân chương|đoàn|đội)\s$/iu
// Tên tác phẩm có thể trùng địa danh nên cần từ báo hiệu đứng ngay trước.
const workBefore=/(tác phẩm|bài|thơ|cuốn|tập|sách|bản|truyện|bộ|kịch|phú|hịch|cáo|chiếu|viết|soạn|đọc)\s["“']?$/iu
const letter=/[\p{L}\p{N}]/u
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
const gap=(a,b)=>Math.max(0,a.start-b.end,b.start-a.end)

function passages(r){
 const list=[]
 const add=(text,refs)=>{if(text)list.push({text,refs})}
 if(r.article){
  add(r.article.intro)
  for(const s of r.article.sections)for(const b of s.blocks){
   if(b.type==='work')continue
   for(const t of b.paragraphs||[b.text])add(t,b.refs)
  }
 }else{
  add(r.summary)
  for(const s of r.campaign?.steps||[])add(s.text)
 }
 return list
}
const sentence=(text,at)=>{
 const parts=text.match(/[^.!?]+(?:[.!?]+["”’)]*|$)/g)||[text]
 let end=0
 for(const p of parts){end+=p.length;if(at<end)return p.trim()}
 return text
}

export function linkRecords(records){
 const items=records.filter(r=>r.type!=='Giai đoạn')
 const names=new Map()
 const name=(text,r)=>{if(text.length>=6&&/\s/.test(text)){if(!names.has(text))names.set(text,new Set());names.get(text).add(r)}}
 for(const r of items)name(r.title,r)
 // Tên gọi khác trong tiêu đề ghép chỉ dùng khi không trùng tiêu đề của mục nào.
 const titles=new Set(names.keys())
 for(const r of items)for(const part of r.title.split(' – '))if(!titles.has(part)&&r.type!=='Sự kiện')name(part,r)
 const pattern=new RegExp([...names.keys()].sort((a,b)=>b.length-a.length).map(escape).join('|'),'gu')
 const links=new Map()
 for(const r of items)for(const {text,refs} of passages(r)){
  for(const hit of text.matchAll(pattern)){
   const before=text[hit.index-1]||' ',after=text[hit.index+hit[0].length]||' '
   if(letter.test(before)||letter.test(after))continue
   const lead=text.slice(0,hit.index)
   for(const other of names.get(hit[0])){
    if(['Vua','Nhân vật'].includes(other.type)&&placeBefore.test(lead))continue
    if(other.type==='Văn học'&&!workBefore.test(lead))continue
    if(other.title===r.title)continue
    // Người và sách cách quá xa về năm thường chỉ được dẫn làm nguồn.
    if(other===r||gap(r,other)>YEARS)continue
    const key=[r.id,other.id].sort((a,b)=>a-b).join('-')
    if(!links.has(key))links.set(key,[])
    links.get(key).push({in:r.id,to:other.id,text:sentence(text,hit.index),...refs&&{refs}})
   }
  }
 }
 const byId=new Map(records.map(r=>[r.id,r]))
 for(const [key,found] of links){
  // Ưu tiên câu trong bài đọc vì có dẫn nguồn theo từng đoạn.
  const best=found.find(l=>l.refs)||found[0]
  for(const id of key.split('-'))(byId.get(+id).links??=[]).push(best)
 }
 return links.size
}
