// Keeps the whole game room on the phone. Everything comes from the copy here first, so it opens in a tunnel; a new version is fetched
// quietly behind it and used the next time the app is opened.
const V = 'gameroom-' + "VERSION", FILES = ["FILES"];
self.addEventListener('install', e => e.waitUntil((async () => {
  const k = await caches.open(V); let n = 0; const tell = async () => { for (const c of await self.clients.matchAll({ includeUncontrolled: true })) c.postMessage({ n, of: FILES.length }); };
  const todo = FILES.slice(); await Promise.all(Array.from({ length: 6 }, async () => { while (todo.length) { const f = todo.shift(); await k.add(new Request(f, { cache: 'reload' })); if (++n % 12 === 0) tell(); } })); n = FILES.length; await tell(); self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('gameroom-') && k !== V) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return; e.respondWith((async () => { const k = await caches.open(V); return await k.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }) || fetch(e.request); })()); });
