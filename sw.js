// Service worker van het Studentenkompas: maakt de app installeerbaar en offline bruikbaar.
// De pagina zelf komt eerst van het netwerk (dus altijd de nieuwste versie) en pas uit de cache
// als er geen of traag internet is. Iconen en lettertypes komen uit de cache en verversen op de achtergrond.
const CACHE = 'studentenkompas-v2';
const BASIS = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASIS)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const metTijdslot = (belofte, ms) => new Promise((ok, fout) => {
  const t = setTimeout(() => fout(new Error('te traag')), ms);
  belofte.then(r => { clearTimeout(t); ok(r); }, e => { clearTimeout(t); fout(e); });
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || r.headers.has('range') || new URL(r.url).pathname.endsWith('.mp4')) return;

  if (r.mode === 'navigate') {
    // Pagina: netwerk eerst, met de cache als vangnet na 3 seconden of zonder internet
    const net = fetch(r, { cache: 'no-cache' }).then(async res => {
      if (res && res.ok) (await caches.open(CACHE)).put('./', res.clone());
      return res;
    });
    e.waitUntil(net.catch(() => {}));
    e.respondWith(metTijdslot(net, 3000).catch(async () => (await caches.match('./')) || net));
    return;
  }

  // Overige bestanden: uit de cache als ze er zijn, en op de achtergrond verversen
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(r);
    const net = fetch(r).then(res => {
      if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone());
      return res;
    });
    e.waitUntil(net.catch(() => {}));
    return hit || net;
  }));
});
