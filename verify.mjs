import assert from 'node:assert/strict'
import fs from 'node:fs'
const rows=JSON.parse(fs.readFileSync('data/history.json')) .records.concat(JSON.parse(fs.readFileSync('data/buddhism-v13.json'))).filter(r=>r.status!=='draft')
for(let c of [0,1,2]){
 const phases=rows.filter(r=>r.country===c&&r.type==='Giai đoạn').sort((a,b)=>a.start-b.start)
 assert.equal(phases[0].start,-16000)
 assert.equal(phases.at(-1).end,2026)
 assert(phases.at(-1).ongoing)
 for(let i=1;i<phases.length;i++)assert.equal(phases[i].start,phases[i-1].end,phases[i].title)
}
for(const r of rows){
 assert(r.sources?.length,r.title)
 assert(r.start!==0&&r.end!==0&&r.start>=-16000&&r.end<=2026,r.title)
 for(const s of r.sources)assert(s.label&&s.url.startsWith('https://')&&!/wikipedia\.org/i.test(s.url),r.title)
}
const html=fs.readFileSync('index.html','utf8')
new Function(html.split('<script>')[1].split('</script>')[0])
console.log('Coverage, date, source metadata and script syntax checks passed')

const readJSON=p=>JSON.parse(fs.readFileSync(p,'utf8'))
const groups=fs.readdirSync('data').filter(n=>n.startsWith('depth-')).map(n=>readJSON('data/'+n))
const lookup=new Map(rows.map(r=>[r.id,r]))
const campaigns=groups.flatMap(g=>g.campaigns)
const maps=readJSON('data/maps.json')
assert.equal(new Set(campaigns.map(c=>c.id)).size,campaigns.length)
for(let c of campaigns){
 assert(lookup.has(c.id)&&lookup.get(c.period)?.type==='Giai đoạn',c.title)
 assert.equal(c.steps.length,maps[c.id].points.length)
}
for(let r of rows.filter(r=>r.country===0&&r.type==='Giai đoạn'))assert(groups.some(g=>g.profiles.some(p=>p.id===r.id)),r.title)
for(let p of readJSON('data/photos.json')){
 assert(p.ids.every(id=>lookup.has(id)),p.caption)
 for(let key of ['p','t'])assert(fs.statSync('assets/'+key+p.id+'.webp').size>0)
}
for(let g of groups)for(let r of g.relations)assert([r.a,r.b,r.period].every(id=>lookup.has(id)),r.text)
console.log(campaigns.length+' maps, all Vietnamese phases and image references checked')

const directoryCode=fs.readFileSync('src/dynasties.js','utf8').split('function goHouse')[0]
const db=[]
for(const r of rows)db[r.id]={id:r.id,a:r.start,b:r.end}
const houses=new Function('db','localStorage',directoryCode+';return houses')(db,{getItem(){return null}})
const kings=houses.flatMap(h=>h.ids)
assert.equal(new Set(kings).size,kings.length)
for(const r of rows.filter(r=>r.country===0&&r.type==='Vua'))assert(kings.includes(r.id),r.title)
for(const h of houses)for(const id of h.ids)assert(db[id].a>=h.a&&db[id].a<h.b,lookup.get(id).title)
console.log(kings.length+' reign entries checked')
