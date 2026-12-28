import {existsSync,readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {enhance} from './src/depth-build.mjs'
import {linkRecords} from './src/links-build.mjs'
import assert from 'node:assert/strict'
const data=JSON.parse(readFileSync('data/history.json','utf8'))
assert.equal(data.schemaVersion,1)
data.records.push(...JSON.parse(readFileSync('data/buddhism-v13.json','utf8')))
const pages=process.argv[2]==='--pages'
const preview=pages?null:process.argv[2]
const patch=preview?JSON.parse(readFileSync(preview,'utf8')):null
if(patch){
 assert.equal(patch.schemaVersion,1)
 for(const r of patch.records){
  let i=data.records.findIndex(j=>j.id===r.id)
  if(i===-1)data.records.push(r)
  else{assert(r.revision>data.records[i].revision,'Increase revision');data.records[i]=r}
 }
}
const records=data.records
// Kho tác phẩm dùng chung cho thẻ ở trang thời kỳ, trang tác phẩm và bài đọc.
const works={}
for(const file of readdirSync('data/works').filter(f=>f.endsWith('.json'))){
 const w=JSON.parse(readFileSync('data/works/'+file,'utf8'))
 assert(w.schemaVersion===1&&w.id+'.json'===file&&w.title&&w.byline&&w.credit&&w.sources?.length&&w.parts?.length,file)
 assert(w.parts.every(p=>p.text||p.sino&&p.vi)&&new Set(w.parts.map(p=>!!p.text)).size===1,file)
 assert(!w.translation||w.translation.by&&w.translation.lines?.length,file)
 assert(!w.excerpt||w.full,file)
 for(const s of w.sources.concat(w.full||[])){assert(s.label,file);url(s.url)}
 if(w.status==='published'||w.status==='draft'&&w.visibility==='public')works[w.id]=w
}
const ids=new Set(records.map(e=>e.id))
assert.equal(ids.size,records.length)
function url(s){assert.equal(new URL(s).protocol,'https:')}
for(const r of records){
 assert(Number.isSafeInteger(r.id)&&r.id>=0&&r.id<100000)
 assert(Number.isInteger(r.revision)&&r.revision>0)
 assert(['sample','draft','published'].includes(r.status))
 assert(['Giai đoạn','Vua','Nhân vật','Sự kiện','Văn học','Nghệ thuật','Văn hóa'].includes(r.type))
 assert([r.start,r.end].every(Number.isInteger)&&r.start<=r.end)
 assert((r.start<r.end||!!r.briefReign)===['Giai đoạn','Vua'].includes(r.type))
 assert([0,1,2,3,4].includes(r.country)&&[0,1,2,3,4].includes(r.color))
 assert(r.image==null||[0,1,2,3,4,5].includes(r.image))
 assert(r.title&&r.summary)
 for(const source of r.sources??[])url(source.url)
 for(const id of r.legends??[])assert(works[id]?.kind==='Truyền thuyết'&&works[id].meaning&&works[id].fact&&works[id].era&&(works[id].story??[]).every(p=>p.text),id)
 for(const id of r.legends??[])for(const p of works[id].photos??[]){
  assert(p.caption&&p.author&&p.license,id);url(p.source);if(p.terms)url(p.terms)
  for(const k of 'pt')assert(existsSync('assets/'+k+p.id+'.webp'),id+' '+p.id)
 }
 for(const w of [r.work,...r.undatedWorks??[]].filter(Boolean)){
  assert(w.title&&w.author)
  if(w.url)url(w.url)
  if(w.workId)assert(works[w.workId],w.workId)
  if(w.authorId!=null)assert(records.some(a=>a.id===w.authorId&&a.type==='Nhân vật'&&(preview||r.status==='draft'||a.status!=='draft')))
 }
}
data.records=records.filter(r=>r.status!=='draft'||patch?.records.some(p=>p.id===r.id))
enhance(data)
// Draft visibility is independent of editorial approval. Default to private.
const articleAssets=new Set()
const reviewIds=new Set(patch?.reviewArticles||[])
if(existsSync('data/articles')){
 for(const file of readdirSync('data/articles',{recursive:true}).filter(f=>f.endsWith('.json'))){
  const a=JSON.parse(readFileSync('data/articles/'+file,'utf8'))
  const record=data.records.find(r=>r.id===a.recordId)
  if(a.status==='draft'&&record)record.hasArticleDraft=true
  if(a.status!=='published'&&!(a.status==='draft'&&(a.visibility==='public'||reviewIds.has(a.recordId))))continue
  assert(record&&!record.article&&a.schemaVersion===1&&a.sections?.length&&a.sources?.length,file)
  if(a.period)assert(Number.isInteger(a.period.start)&&Number.isInteger(a.period.end)&&a.period.start<=a.period.end,file)
  const sourceIds=new Set()
  for(const s of a.sources){
   assert(s.label);url(s.url)
   if(s.id){assert(!sourceIds.has(s.id),file);sourceIds.add(s.id)}
  }
  for(const photo of a.photos||[]){
   if(!photo.file){assert(data.photos.some(p=>p.id===photo.id),file);continue}
   assert(/^[a-z0-9-]+$/.test(photo.file)&&photo.caption&&photo.license&&photo.author,file)
   url(photo.source)
   if(photo.terms)url(photo.terms)
   for(const size of [480,1600]){
    const path='assets/articles/'+photo.file+'-'+size+'.webp'
    assert(existsSync(path),path)
    articleAssets.add(path)
   }
  }
  for(const section of a.sections){
   assert(section.title&&section.blocks?.length,file)
   if(section.mapId!=null)assert(Number.isInteger(section.mapId)&&data.records.some(r=>r.id===section.mapId&&r.campaign),file)
   for(const b of section.blocks){
    assert(b.type==='text'&&b.text||b.type==='step'&&b.paragraphs?.length||b.type==='work'&&works[b.workId]&&b.refs?.length,file)
    for(const key of b.refs||[])assert(sourceIds.has(key),file+' '+key)
    assert(!b.notes||b.type==='text',file)
   }
  }
  // Số chú thích phải tăng dần theo thứ tự đọc và mỗi chú thích được gọi đúng một lần.
  const marks=a.sections.flatMap(s=>s.blocks.flatMap(b=>b.notes||[]))
  assert.deepEqual(marks,(a.footnotes||[]).map(n=>n.id),file+': chú thích sai thứ tự')
  for(const n of a.footnotes||[])assert(n.text&&n.refs?.length&&n.refs.every(key=>sourceIds.has(key)),file+' '+n.id)
  record.article={status:a.status,title:a.title,photos:a.photos,photoNote:a.photoNote,intro:a.intro,period:a.period,sections:a.sections,sources:a.sources,footnotes:a.footnotes}
 }
}
linkRecords(data.records)
// Video chỉ lấy từ kênh trong danh sách. Video nháp chỉ hiện ở draft.html.
{
 const {schemaVersion,channels,videos}=JSON.parse(readFileSync('data/videos.json','utf8'))
 assert.equal(schemaVersion,1)
 assert.equal(new Set(videos.map(v=>v.recordId+' '+v.id)).size,videos.length,'Video trùng')
 for(const v of videos){
  assert(/^[\w-]{11}$/.test(v.id)&&v.title,v.id)
  assert(Object.hasOwn(channels,v.channelId),v.id+': kênh chưa được duyệt')
  assert(ids.has(v.recordId),v.id)
  assert(['Tư liệu','Phim tài liệu','Phóng sự','Bài giảng','Phim truyện'].includes(v.label),v.id)
  assert(['draft','published'].includes(v.status),v.id)
  assert(Number.isInteger(v.start)&&Number.isInteger(v.end)&&v.start>=0&&v.start<v.end&&v.end<=v.duration,v.id)
  assert(/^\d{4}-\d\d-\d\d$/.test(v.checked),v.id)
  if(v.status==='draft'&&!preview)continue
  const record=data.records.find(r=>r.id===v.recordId)
  if(!record)continue
  const {id,title,start,end,label,note,status}=v
  ;(record.videos??=[]).push({id,title,start,end,label,note,status,channel:channels[v.channelId].name})
 }
}
data.works=works
data.notes=JSON.parse(readFileSync('data/ghi-chu.json','utf8')).notes
for(const n of data.notes){
 assert(n.terms.length&&n.terms.every(t=>/^[\p{L} ]+$/u.test(t))&&n.note&&n.sources.length)
 for(const s of n.sources.concat(n.more||[])){assert(s.label);url(s.url)}
}
data.hcmLibrary=JSON.parse(readFileSync('data/hcm-library.json','utf8'))
data.hcmLibrary.license=readFileSync('LICENSE','utf8')
data.hcmLibrary.land=readFileSync('src/hcm-land.svgpath','utf8')
assert(/^[MZ0-9 .,-]+$/.test(data.hcmLibrary.land))
for(const link of Object.values(data.hcmLibrary.sources))url(link)
for(const [id,,key,img] of data.hcmLibrary.images){
 assert(ids.has(id)&&data.hcmLibrary.sources[key]);url(img)
}
for(const [id,,,,,link] of data.hcmLibrary.works){assert(!id||ids.has(id));url(link)}
for(const route of data.hcmLibrary.routes)for(const [,,x,y,id] of route)assert(ids.has(id)&&Number.isFinite(x)&&Number.isFinite(y))
{
 const giap=JSON.parse(readFileSync('data/giap.json','utf8'))
 const recordsById=new Map(data.records.map(r=>[r.id,r]))
 const photos=JSON.parse(readFileSync('data/giap-photos.json','utf8'))
 for(const photo of photos){
  assert(photo.caption&&photo.credit&&Number.isInteger(photo.year)&&photo.year>=giap.start&&photo.year<=giap.end)
  assert(!photo.url);url(photo.source)
 }
 for(const id of giap.linkedIds)assert(recordsById.has(id))
 for(const campaign of giap.campaigns){
  assert(recordsById.get(campaign.id)?.campaign&&giap.linkedIds.includes(campaign.id)&&campaign.text&&campaign.sources.length)
  for(const source of campaign.sources)url(source.url)
 }
 for(const source of [giap.bio,giap.death])url(source.url)
 data.giap={...giap,photos}
}
const gtmHead=pages?`<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-M35LSCDF"></script>
<script>
window.dataLayer=window.dataLayer||[]
function gtag(){dataLayer.push(arguments)}
gtag('js',new Date())
</script>
`:''
// Phần cài lên màn hình chính chỉ có trên trang công khai, vì bản mở từ tệp không chạy được service worker.
const appHead=pages?`<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="theme-color" content="#fffefa">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Sử Việt">
<script>
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))
</script>
`:''
const pageStyle=readFileSync('src/page.css','utf8')
const html=readFileSync('src/template.html','utf8')
 .replace('<!-- GTM_HEAD -->',()=>gtmHead+appHead)
 .replace('V13</title>',preview?'V17 · Bản nháp</title>':'V17</title>')
 .replace('DISCOVER_CSS',()=>readFileSync('src/discover.css','utf8'))
 .replace('DISCOVER_JS',()=>readFileSync('src/discover.js','utf8'))
 .replace('LINKS_CSS',()=>readFileSync('src/links.css','utf8'))
 .replace('LINKS_JS',()=>readFileSync('src/links.js','utf8'))
 .replace('FULL_CSS',()=>readFileSync('src/full.css','utf8'))
 .replace('FULL_JS',()=>readFileSync('src/full.js','utf8'))
 .replace('INSTALL_CSS',()=>readFileSync('src/install.css','utf8'))
 .replace('INSTALL_JS',()=>readFileSync('src/install.js','utf8'))
 .replace('ESCAPE_CSS',()=>readFileSync('src/escape.css','utf8'))
 .replace('ESCAPE_JS',()=>readFileSync('src/escape.js','utf8'))
 .replace('HELP_CSS',()=>readFileSync('src/help.css','utf8'))
 .replace('HELP_JS',()=>readFileSync('src/help-demo.js','utf8')+readFileSync('src/help.js','utf8'))
 .replace('OVERVIEW_CSS',()=>readFileSync('src/overview.css','utf8'))
 .replace('SHARE_JS',()=>readFileSync('src/share.js','utf8'))
 .replace('TOC_JS',()=>readFileSync('src/toc.js','utf8')
   .replace('TOC_STYLE',()=>JSON.stringify(readFileSync('src/toc.css','utf8'))))
 .replace('OVERVIEW_JS',()=>readFileSync('src/overview.js','utf8'))
 .replace('CONTRIBUTE_JS',()=>readFileSync('src/contribute.js','utf8')
   .replace('CONTRIBUTE_STYLE',()=>JSON.stringify(readFileSync('src/contribute.css','utf8'))))
 .replace('DYNASTY_CSS',()=>readFileSync('src/dynasties.css','utf8'))
 .replace('DYNASTY_JS',()=>readFileSync('src/dynasties.js','utf8'))
 .replace('DEPTH_CSS',()=>pageStyle+readFileSync('src/depth.css','utf8'))
 .replace('HCM_JS',()=>readFileSync('src/hcm.js','utf8'))
 .replace('GIAP_JS',()=>readFileSync('src/giap.js','utf8'))
 .replace('READER_JS',()=>readFileSync('src/reader.js','utf8')
   .replace('READER_GALLERY',()=>readFileSync('src/reader-gallery.js','utf8'))
   .replace('READER_MAP',()=>readFileSync('src/reader-map.js','utf8').trim())
   .replace('READER_WORK',()=>readFileSync('src/reader-work.js','utf8').trim())
   .replace('READER_VIDEO',()=>readFileSync('src/reader-video.js','utf8').trim())
   .replace('READER_STYLE',()=>JSON.stringify(readFileSync('src/reader.css','utf8')+pageStyle))
   .replace('READER_RULER',()=>readFileSync('src/reader-ruler.js','utf8')))
 .replace('DEPTH_JS',()=>readFileSync('src/depth.js','utf8')
   .replace('MAP_VIEW',()=>readFileSync('src/map-view.js','utf8').trim()))
 .replace('FEEDBACK_STYLE',()=>readFileSync('feedback/ui.css','utf8'))
 .replace('FEEDBACK_SCRIPT',()=>readFileSync(pages?'feedback/pages.js':'feedback/ui.js','utf8'))
 .replace('ART_DATA',()=>readFileSync('art.jpg').toString('base64'))
 .replace('HISTORY_DATA',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
if(pages){
 const fs=await import('node:fs')
 fs.mkdirSync('docs/assets',{recursive:true})
 if(articleAssets.size)fs.mkdirSync('docs/assets/articles',{recursive:true})
 for(const path of articleAssets)fs.copyFileSync(path,'docs/'+path)
 for(const name of fs.readdirSync('assets'))if(/^[pt]\d+\.webp$/.test(name))fs.copyFileSync('assets/'+name,'docs/assets/'+name)
 writeFileSync('docs/.nojekyll','')
 fs.copyFileSync('src/404.html','docs/404.html')
 for(const name of fs.readdirSync('src/app').filter(n=>!n.startsWith('.')))fs.copyFileSync('src/app/'+name,'docs/'+name)
}
writeFileSync(pages?'docs/index.html':preview?'draft.html':'index.html',html)
console.log(data.records.length,'records')
