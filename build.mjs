import {readFileSync,writeFileSync} from 'node:fs'
import {enhance} from './src/depth-build.mjs'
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
 for(const w of [r.work,...r.undatedWorks??[]].filter(Boolean)){
  assert(w.title&&w.author)
  if(w.url)url(w.url)
  if(w.authorId!=null)assert(records.some(a=>a.id===w.authorId&&a.type==='Nhân vật'&&(preview||r.status==='draft'||a.status!=='draft')))
 }
}
data.records=records.filter(r=>r.status!=='draft'||patch?.records.some(p=>p.id===r.id))
enhance(data)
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
const html=readFileSync('src/template.html','utf8')
 .replace('V13</title>',preview?'V17 · Bản nháp</title>':'V17</title>')
 .replace('DYNASTY_CSS',()=>readFileSync('src/dynasties.css','utf8'))
 .replace('DYNASTY_JS',()=>readFileSync('src/dynasties.js','utf8'))
 .replace('DEPTH_CSS',()=>readFileSync('src/depth.css','utf8'))
 .replace('HCM_JS',()=>readFileSync('src/hcm.js','utf8'))
 .replace('GIAP_JS',()=>readFileSync('src/giap.js','utf8'))
 .replace('DEPTH_JS',()=>readFileSync('src/depth.js','utf8'))
 .replace('FEEDBACK_STYLE',()=>readFileSync('feedback/ui.css','utf8'))
 .replace('FEEDBACK_SCRIPT',()=>readFileSync(pages?'feedback/pages.js':'feedback/ui.js','utf8'))
 .replace('ART_DATA',()=>readFileSync('art.jpg').toString('base64'))
 .replace('HISTORY_DATA',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
if(pages){
 const fs=await import('node:fs')
 fs.mkdirSync('docs/assets',{recursive:true})
 for(const name of fs.readdirSync('assets'))if(/^[pt]\d+\.webp$/.test(name))fs.copyFileSync('assets/'+name,'docs/assets/'+name)
 writeFileSync('docs/.nojekyll','')
}
writeFileSync(pages?'docs/index.html':preview?'draft.html':'index.html',html)
console.log(data.records.length,'records')
