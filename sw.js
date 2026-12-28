// 有網路時一律拿最新版，沒網路時用上次存下來的版本。
const NAME = 'tokyo-train-sim-v1';
const CORE = ['./', 'three.min.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('tokyo-train-sim-') && k !== NAME).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  const keep = (key, res) => { if (res.ok || res.type === 'opaque') { const c = res.clone(); e.waitUntil(caches.open(NAME).then(s => s.put(key, c))); } return res; };
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r, { cache: 'no-cache' }).then(res => keep('./', res)).catch(() => caches.match('./')));
  } else if (u.origin === location.origin || /(^|\.)(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => keep(r, res))));
  }
});
