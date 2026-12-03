/* 앱 설치용 서비스 워커: 사이트 파일을 저장해 두고 인터넷이 약해도 열리게 함.
   발행 데이터(data/)와 GitHub·AI 요청은 항상 새로 받음. */
const V='archive-v2';
const FILES=['admin.html','index.html','common.css','admin.css','portfolio.css','store.js','music.js','cutout.js','ui.js','views1.js','views2.js','views3.js','views4.js','admin.js','portfolio.js','lock.js','admin.webmanifest','NanumSquareNeo-Lt.woff','NanumSquareNeo-Rg.woff','NanumSquareNeo-Bd.woff','NanumSquareNeo-Eb.woff','profile.jpg','cover.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/data/'))return;
  // 새 버전이 있으면 받아오고, 인터넷이 없으면 저장된 파일로
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(V).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request)))});
