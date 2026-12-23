// TikNote offline cache. เปลี่ยนเลขเมื่อปล่อยรุ่นใหม่ · ไฟล์ของแอปโหลดจากเน็ตก่อนเสมอ (ตรวจกับเซิร์ฟเวอร์ทุกครั้ง)
const C='tiknote-v13.6';
const CORE=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin===location.origin){
    // ไฟล์ของแอป: เอาจากเน็ตก่อน (ถามเซิร์ฟเวอร์ทุกครั้ง ไม่ใช้ของเก่าในเครื่อง) ถ้าออฟไลน์ใช้ที่เก็บไว้
    e.respondWith(fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(res=>{if(res.ok&&!u.searchParams.has('chk')){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))));
  }else if(/fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com/.test(u.host)){
    // ฟอนต์และไลบรารี PDF: ใช้ที่เก็บไว้ก่อน
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res})));
  }
});
