// Офлайн-кэш приложения. При каждом изменении файлов меняйте версию CACHE.
const CACHE = 'bus-demo-v3.4-0101';
const TILES = 'bus-demo-tiles';
const OFM = 'https://tiles.openfreemap.org/';
const ASSETS = ['./', './index.html', './style.css', './core.js', './map.js', './more.js', './app.js', './maplibre-gl.js', './maplibre-gl.css', './data.json', './places.json', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  // cache: 'reload' — берём файлы прямо с сайта, мимо памяти браузера
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
// На этом же адресе живут другие приложения — удаляем только свои старые версии
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => (k.startsWith('bus-demo-v') && k !== CACHE)).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
let puts = 0;
const keep = (c, url, res) => {
  if (!res.ok) return;
  c.put(url, res.clone()).catch(() => {});
  // Не копим карту бесконечно: оставляем около 1500 последних кусочков
  if (++puts % 100 === 0) c.keys().then(k => k.slice(0, Math.max(0, k.length - 1500)).filter(r => /\.pbf/.test(r.url) && !/fonts/.test(r.url)).forEach(r => c.delete(r)));
};
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = e.request.url;
  if (url.startsWith(OFM)) {
    e.respondWith(caches.open(TILES).then(c => c.match(url).then(r => {
      // Адрес свежей карты меняется каждую неделю: его — сначала из сети, без сети — из памяти
      if (url === OFM + 'planet') return fetch(e.request).then(res => { keep(c, url, res); return res; }).catch(x => { if (r) return r; throw x; });
      return r || fetch(e.request).then(res => { keep(c, url, res); return res; })
        // Без сети подойдёт и кусочек прошлой недели
        .catch(x => { const m = url.match(/\/(\d+\/\d+\/\d+\.pbf)/); if (!m) throw x; return c.keys().then(ks => { const k = ks.find(q => q.url.endsWith('/' + m[1])); if (!k) throw x; return c.match(k); }); });
    })));
    return;
  }
  // Живые автобусы и чужие адреса — только из сети
  if (url.endsWith('/buses') || !url.startsWith(self.registration.scope)) return;
  // Файлы приложения — из кэша; если кэш стёрт, при интернете он восстановится
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(res => { if (res.ok) c.put(e.request, res.clone()); return res; }))));
});
