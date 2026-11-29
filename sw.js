/* Guide Camp Nairobi service worker. Version 0fadef2716 */
const CORE = 'gc-core-0fadef2716';
const CARDS = 'gc-cards';
const ASSETS = [
 "./",
 "index.html",
 "app.css",
 "app.js",
 "content.json",
 "manifest.webmanifest",
 "fonts/inter-latin-wght-normal.woff2",
 "fonts/inter-latin-ext-wght-normal.woff2",
 "icons/icon-192.png",
 "icons/icon-512.png",
 "icons/apple-touch-icon.png",
 "icons/maskable-512.png",
 "img/f-image1.webp",
 "img/p-image1.webp",
 "img/p-image10.webp",
 "img/p-image11.webp",
 "img/p-image2.webp",
 "img/p-image3.webp",
 "img/p-image4.webp",
 "img/p-image5.webp",
 "img/p-image6.webp",
 "img/p-image7.webp",
 "img/p-image8.webp",
 "img/p-image9.webp",
 "img/t-image1.webp",
 "img/t-image10.webp",
 "img/t-image11.webp",
 "img/t-image12.webp",
 "img/t-image2.webp",
 "img/t-image3.webp",
 "img/t-image4.webp",
 "img/t-image5.webp",
 "img/t-image6.webp",
 "img/t-image7.webp",
 "img/t-image8.webp",
 "img/t-image9.webp"
];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CORE);
    await c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })));
    const cards = await caches.open(CARDS);
    const en = Array.from({ length: 22 }, (_, i) => `cards/en/${String(i + 1).padStart(2, '0')}.webp`);
    await Promise.all(en.map(u => cards.match(u).then(hit => hit || cards.add(u)).catch(() => {})));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('gc-core') && k !== CORE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  const path = url.pathname.replace(/^\//, '');

  if (path.startsWith('cards/')) {
    e.respondWith((async () => {
      const c = await caches.open(CARDS);
      const hit = await c.match(req, { ignoreSearch: true });
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) c.put(req, res.clone());
      return res;
    })());
    return;
  }

  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(async () => (await caches.match('index.html')) || (await caches.match('./'))));
    return;
  }

  // Cache first for everything we shipped; content updates arrive with a new service worker version.
  e.respondWith((async () => {
    const hit = await caches.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try { return await fetch(req); } catch { return new Response('', { status: 504 }); }
  })());
});
