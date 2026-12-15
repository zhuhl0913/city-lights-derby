// Restrict cache reads and cleanup to this game, even on a shared Pages origin.
const base=self.registration.scope
const prefix='city-lights:'+new URL(base).pathname+':'
const version=prefix+'2734b60e831eb5'
const files=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png']
const assets=new Map(files.map(f=>[new URL(f,base).href,f]))
assets.set(base,'index.html')
for(const path of ['play.html','match.html','kickoff.html','touch.html'])
 assets.set(new URL(path,base).href,'index.html')
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const store=await caches.open(version)
  await store.addAll(files.map(f=>new Request(new URL(f,base),{cache:'reload'})))
  await self.skipWaiting()
 })())
})
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  await self.clients.claim()
  const keys=await caches.keys()
  await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k)))
 })())
})
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const url=new URL(event.request.url)
 const explicitUpdate=url.searchParams.has('v')
 url.search='';url.hash=''
 const name=assets.get(url.href)
 if(!name)return
 const cached=()=>caches.open(version).then(c=>c.match(new URL(name,base)))
 // A versioned share link opts into a fresh document. Ordinary launches and
 // offline play still use the installed five-file cache, including old paths.
 if(explicitUpdate&&name==='index.html'){
  event.respondWith(fetch(event.request,{cache:'reload'}).then(async response=>
   response.ok?response:(await cached())||response).catch(()=>cached()))
 }else event.respondWith(cached().then(hit=>hit||fetch(event.request)))
})

