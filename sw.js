const prefix = 'cabin-mobile-' + self.registration.scope + ':'
const revision='e408356bd4fa0347'
const current = prefix + revision
const assets = ["index.html","app.js","app.css","manifest.webmanifest","logo.svg","icon180.png","icon192.png","icon512.png","NOTICES.txt"]
const base = self.registration.scope
const known = new Set(assets.map(f=>new URL(f,base).href))
self.addEventListener('install', event=>event.waitUntil((async()=>{
 const cache=await caches.open(current)
 await Promise.all([...known].map(async url=>{
   const response=await fetch(url+'?v='+revision,{cache:'reload',credentials:'omit',redirect:'error'})
   if(!response.ok)throw Error('Asset update failed')
   await cache.put(url,response)
 }))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==current)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const address = new URL(event.request.url)
 if (address.origin !== self.location.origin) return
 address.hash = ''
 address.search = ''
 const url = address.href===base ? new URL('index.html',base).href : address.href
 if(!known.has(url))return
 event.respondWith((async()=>{
  const cache=await caches.open(current)
  return (await cache.match(url))||fetch(event.request)
 })())
})
