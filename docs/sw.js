// Always prefers the newest page; keeps one copy so the app still opens if the network hiccups.
const C = 'roku-link', SHELL = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', location).pathname) || u.pathname.includes('/gameroom/')) return;
  const nav = e.request.mode === 'navigate', key = nav ? './' : e.request;
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(C).then(k => k.put(key, c))); } return r; }).catch(() => caches.match(key)));
});
