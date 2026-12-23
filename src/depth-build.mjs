import fs from 'node:fs'
import assert from 'node:assert/strict'
const read=name=>JSON.parse(fs.readFileSync('data/'+name+'.json'))
export function enhance(data){
 const records=new Map(data.records.map(r=>[r.id,r]))
 const groups=['early','middle','late','ancient','colonial','modern'].map(k=>read('depth-'+k))
 const maps=read('maps')
 const sources=row=>{assert(row.sources.length);for(let s of row.sources)assert(s.label&&new URL(s.url).protocol==='https:')}
 const affected=new Set()
 function attach(id,k,value){let r=records.get(id);if(!r)return
  if(!affected.has(id)){r.revision++;affected.add(id)}
  ;(r[k]??=[]).push(value)
 }
 for(let group of groups){
  for(let p of group.profiles){sources(p);attach(p.id,'notes',p)}
  for(let c of group.campaigns){
   sources(c);assert(maps[c.id].points.length===c.steps.length)
   for(let p of c.steps)assert(p.place&&p.when&&p.text&&Number.isFinite(p.lat)&&Number.isFinite(p.lon))
   if(!records.has(c.id))continue
   attach(c.id,'campaigns',c.id);attach(c.period,'campaigns',c.id)
   records.get(c.id).campaign=c
   for(let extra of ({115:[114,1410,110],120:[116,122,123],129:[130],128:[130],234:[335,1420,1421,1422],253:[380],258:[251],259:[251],260:[251,364,365],267:[1435,372]})[c.id]||[])attach(extra,'campaigns',c.id)
   if(c.id===165)attach(1,'campaigns',165)
   if(c.id===88){attach(8,'campaigns',88);attach(9,'campaigns',88)}
   if(c.id===55)attach(9,'campaigns',55)
   if(c.id===228)attach(163,'campaigns',228)
  }
  for(let edge of group.relations){
   sources(edge)
   if(!records.has(edge.a)||!records.has(edge.b))continue
   for(let id of new Set([edge.a,edge.b,edge.period]))attach(id,'relations',edge)
  }
 }
 const aliases={300:164,83:49,85:166,92:30,170:303,173:72,184:327,187:328,189:329,190:330}
 for(let [a,b] of Object.entries(aliases))for(let rel of records.get(+a)?.relations||[])attach(b,'relations',rel)
 for(let p of read('photos')){
  assert(p.author&&p.license&&new URL(p.source).hostname==='commons.wikimedia.org')
  for(let id of p.ids)attach(id,'photos',p.id)
 }
 data.photos=read('photos');data.maps=maps
}
