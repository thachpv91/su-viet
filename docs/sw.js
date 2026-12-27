// Giúp Sử Việt mở được khi mất mạng. Có mạng thì luôn lấy trang mới nhất, bản lưu chỉ để dự phòng.
const PREFIX='su-viet-'
const PAGE=PREFIX+'page-v1',IMAGES=PREFIX+'images-v1'
const HOME=new URL('./',self.location).href
const SHELL=['./','manifest.webmanifest','icon.svg','icon-192.png']

self.addEventListener('install',e=>{
 e.waitUntil(caches.open(PAGE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))
})
// Kho lưu dùng chung cho cả tên miền, nên chỉ dọn kho cũ của Sử Việt.
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys()
  .then(names=>Promise.all(names.filter(n=>n.startsWith(PREFIX)&&n!==PAGE&&n!==IMAGES).map(n=>caches.delete(n))))
  .then(()=>self.clients.claim()))
})

async function save(store,key,response){
 // Hết chỗ lưu thì bỏ qua, không làm hỏng việc đang xem.
 try{await (await caches.open(store)).put(key,response)}catch{}
}
async function page(e){
 try{
  const fresh=await fetch(e.request)
  if(fresh.ok)e.waitUntil(save(PAGE,HOME,fresh.clone()))
  return fresh
 }catch(error){
  const old=await caches.match(HOME,{cacheName:PAGE})
  if(old)return old
  throw error
 }
}
// Ảnh đã xem thì hiện ngay từ bản lưu, đồng thời tải lại ngầm phòng khi ảnh được thay.
async function image(e){
 const old=await caches.match(e.request,{cacheName:IMAGES})
 const fresh=fetch(e.request).then(async response=>{
  if(response.status===200)await save(IMAGES,e.request,response.clone())
  return response
 })
 if(!old)return fresh
 e.waitUntil(fresh.catch(()=>{}))
 return old
}
async function shell(e){
 try{return await fetch(e.request)}
 catch(error){
  const old=await caches.match(e.request,{cacheName:PAGE})
  if(old)return old
  throw error
 }
}

self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||!url.href.startsWith(HOME))return
 const path=url.href.slice(HOME.length).split(/[?#]/)[0]
 if(e.request.mode==='navigate'){if(!path||path==='index.html')e.respondWith(page(e))}
 else if(path.startsWith('assets/'))e.respondWith(image(e))
 else if(SHELL.includes(path))e.respondWith(shell(e))
})
