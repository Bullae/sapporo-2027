// 인터넷이 약할 때도 열리도록: 먼저 네트워크, 안 되면 저장해 둔 것
const C = 'sp27-bbd08f5d95';
const PRE = ['./', 'index.html', 'data.bin', 'gal.bin', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable.min.css", "https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css", "https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js"];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(PRE))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && k.startsWith('sp27-')).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// 신호가 약하면 6초 기다린 뒤 저장해 둔 것을 쓴다 (사진첩 gal.bin 은 크기가 커서 기다림 없이 네트워크)
const late = (p, ms) => Promise.race([p, new Promise((_, j) => setTimeout(() => j(new Error('slow')), ms))]);
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.hostname.endsWith('tile.openstreetmap.org') || (u.hostname === 'tiles.openfreemap.org' && !u.pathname.startsWith('/styles') && !u.pathname.startsWith('/fonts'))) return;
  const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r; });
  const slow = u.pathname.endsWith('gal.bin') ? net : late(net, 6000);
  e.respondWith(slow.catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || net)));
});
