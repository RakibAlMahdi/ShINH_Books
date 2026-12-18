const version="shelf-b7e63c1d9670",assets=["./", "./app.js?v=unlock1", "./app.webmanifest", "./audio/click.wav", "./audio/min.wav", "./audio/restore.wav", "./audio/shutdown.wav", "./audio/startup.mp3", "./covers/0.webp", "./covers/1.webp", "./covers/13.webp", "./covers/14.webp", "./covers/15.webp", "./covers/18.webp", "./covers/19.webp", "./covers/2.webp", "./covers/20.webp", "./covers/21.webp", "./covers/23.webp", "./covers/25.webp", "./covers/26.webp", "./covers/28.webp", "./covers/29.webp", "./covers/3.webp", "./covers/30.webp", "./covers/31.webp", "./covers/32.webp", "./covers/34.webp", "./covers/36.webp", "./covers/37.webp", "./covers/38.webp", "./covers/39.webp", "./covers/40.webp", "./covers/41.webp", "./covers/5.webp", "./covers/6.webp", "./covers/8.webp", "./covers/9.webp", "./data.js", "./fflate.LICENSE", "./icon.png", "./index.html", "./pdf.mjs", "./pdf.worker.mjs", "./pdfjs.LICENSE", "./sky.svg", "./study.js?v=unlock1", "./style.css?v=unlock1", "./unlock.js", "./zip.js"]
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('shelf-')&&k!==version).map(k=>caches.delete(k)))).then(()=>clients.claim())))
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url)
 if(r.method!=='GET'||u.origin!==location.origin)return
 e.respondWith(caches.match(r).then(hit=>hit||fetch(r)))
})
