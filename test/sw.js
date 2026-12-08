// Service worker : l'appli s'ouvre même sans réseau. Version 20261208-1037-21bb5d
const V = 'ut-20261208-1037-21bb5d';
const SHELL = ['./', 'index.html', 'config.js', 'lib/qrcode.min.js', 'lib/xlsx.full.min.js', 'fonts/fonts.css', 'manifest.webmanifest', 'icons/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;           // le moteur n'est jamais mis en cache
  if (/version\.json$/.test(u.pathname)) return;                                  // la version en ligne est toujours lue sur le réseau
  const page = e.request.mode === 'navigate' || /\/(index\.html|config\.js)?$/.test(u.pathname);
  if (page) {                                                                         // page et réglages : réseau d'abord (mises à jour immédiates)
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
  } else e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(n => { const c = n.clone(); caches.open(V).then(x => x.put(e.request, c)); return n; })));
});
