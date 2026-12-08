// Service worker van het Studentenkompas: maakt de app installeerbaar en offline bruikbaar.
// Alleen de startpagina wordt als "de pagina" bewaard; andere navigaties (werkboek, manifest, submappen) gaan langs de worker heen.
// De pagina zelf komt eerst van het netwerk (dus altijd de nieuwste versie) en pas uit de cache
// als er geen of traag internet is. Iconen en lettertypes komen uit de cache en verversen op de achtergrond.
const CACHE = 'studentenkompas-v3';
const START = new URL('./', self.location).pathname;      // de map waarin de app staat
const BASIS = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASIS)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('studentenkompas-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const metTijdslot = (belofte, ms) => new Promise((ok, fout) => {
  const t = setTimeout(() => fout(new Error('te traag')), ms);
  belofte.then(r => { clearTimeout(t); ok(r); }, e => { clearTimeout(t); fout(e); });
});

self.addEventListener('fetch', e => {
  const r = e.request, url = new URL(r.url);
  if (r.method !== 'GET' || r.headers.has('range') || url.pathname.endsWith('.mp4')) return;

  if (r.mode === 'navigate') {
    // Alleen de startpagina van de app. Elke andere navigatie handelt de browser zelf af en wordt niet bewaard.
    const isStart = url.origin === self.location.origin && (url.pathname === START || url.pathname === START + 'index.html');
    if (!isStart) return;
    // Pagina: netwerk eerst, met de cache als vangnet na 3 seconden of zonder internet. Alleen HTML wordt bewaard.
    const net = fetch(r, { cache: 'no-cache' }).then(async res => {
      if (res && res.ok && (res.headers.get('content-type') || '').includes('text/html')) (await caches.open(CACHE)).put('./', res.clone());
      return res;
    });
    e.waitUntil(net.catch(() => {}));
    e.respondWith(metTijdslot(net, 3000).catch(async () => (await (await caches.open(CACHE)).match('./')) || net));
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
