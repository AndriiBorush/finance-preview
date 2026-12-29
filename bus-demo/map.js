// Карта: свой ночной стиль поверх данных OpenFreeMap (бесплатно, без ключа), маршруты, остановки, автобусы
const NAME = ['coalesce', ['get', 'name:ru'], ['get', 'name:latin'], ['get', 'name']];
const F = c => ['match', ['get', 'class'], c, true, false];
const W = (...s) => ['interpolate', ['exponential', 1.5], ['zoom'], ...s];
const road = (id, cls, color, w, min = 0) => ({ id, type: 'line', source: 'o', 'source-layer': 'transportation', minzoom: min, filter: F(cls), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': color, 'line-width': w } });
const HALO = { 'text-halo-color': '#10151e', 'text-halo-width': 1.4 };
const STYLE = {
  version: 8, glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
  sources: { o: { type: 'vector', url: 'https://tiles.openfreemap.org/planet', attribution: '© <a href="https://openfreemap.org">OpenFreeMap</a> © OpenStreetMap' } },
  layers: [
    { id: 'bg', type: 'background', paint: { 'background-color': '#151b26' } },
    { id: 'green', type: 'fill', source: 'o', 'source-layer': 'landcover', filter: F(['wood', 'grass', 'wetland', 'farmland']), paint: { 'fill-color': '#16261f', 'fill-opacity': .75 } },
    { id: 'sand', type: 'fill', source: 'o', 'source-layer': 'landcover', filter: F(['sand']), paint: { 'fill-color': '#2b2a24' } },
    { id: 'park', type: 'fill', source: 'o', 'source-layer': 'park', paint: { 'fill-color': '#17291f', 'fill-opacity': .6 } },
    { id: 'use', type: 'fill', source: 'o', 'source-layer': 'landuse', filter: F(['school', 'university', 'hospital', 'stadium', 'commercial', 'retail', 'industrial', 'cemetery', 'pitch']), paint: { 'fill-color': '#1a2230' } },
    { id: 'water', type: 'fill', source: 'o', 'source-layer': 'water', paint: { 'fill-color': '#0b2136' } },
    { id: 'river', type: 'line', source: 'o', 'source-layer': 'waterway', paint: { 'line-color': '#0f2c47', 'line-width': W(10, .5, 16, 4) } },
    { id: 'aero', type: 'line', source: 'o', 'source-layer': 'aeroway', paint: { 'line-color': '#232d3f', 'line-width': W(11, 1, 16, 26) } },
    { id: 'house', type: 'fill', source: 'o', 'source-layer': 'building', minzoom: 14, paint: { 'fill-color': '#1e2635', 'fill-outline-color': '#27314400', 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 14, 0, 15, 1] } },
    { ...road('path', ['path', 'track'], '#2a3447', W(14, .6, 18, 3), 14), paint: { 'line-color': '#2d384c', 'line-width': W(14, .6, 18, 2.5), 'line-dasharray': [2, 2] } },
    road('small', ['service'], '#242e3f', W(13, .3, 18, 9), 13),
    road('minor', ['minor'], '#2a3548', W(11, .4, 14, 2, 18, 16), 11),
    road('mid', ['secondary', 'tertiary'], '#34415a', W(9, .5, 14, 4, 18, 22), 9),
    road('main', ['primary', 'trunk', 'motorway'], '#3f4f6d', W(7, .6, 14, 5.5, 18, 26)),
    { ...road('rail', ['rail'], '#394358', W(11, .5, 17, 2), 11) },
    { id: 'hn', type: 'symbol', source: 'o', 'source-layer': 'housenumber', minzoom: 17, layout: { 'text-field': ['get', 'housenumber'], 'text-font': ['Noto Sans Regular'], 'text-size': 11 }, paint: { 'text-color': '#6c788d' } },
    { id: 'street', type: 'symbol', source: 'o', 'source-layer': 'transportation_name', minzoom: 13, layout: { 'symbol-placement': 'line', 'text-field': NAME, 'text-font': ['Noto Sans Regular'], 'text-size': ['interpolate', ['linear'], ['zoom'], 13, 10, 17, 13.5], 'symbol-spacing': 320 }, paint: { 'text-color': '#93a0b6', ...HALO } },
    { id: 'poi', type: 'symbol', source: 'o', 'source-layer': 'poi', minzoom: 15.5, filter: ['all', ['has', 'name'], ['!=', ['get', 'class'], 'bus'], ['<=', ['get', 'rank'], 25]], layout: { 'text-field': NAME, 'text-font': ['Noto Sans Regular'], 'text-size': 11.5, 'text-max-width': 8, 'text-padding': 10 }, paint: { 'text-color': '#c2a97f', ...HALO } },
    { id: 'sea', type: 'symbol', source: 'o', 'source-layer': 'water_name', layout: { 'text-field': NAME, 'text-font': ['Noto Sans Italic'], 'text-size': 13, 'text-max-width': 6 }, paint: { 'text-color': '#3f6a92' } },
    { id: 'place', type: 'symbol', source: 'o', 'source-layer': 'place', maxzoom: 15.5, filter: F(['city', 'town', 'village', 'suburb', 'neighbourhood', 'hamlet', 'quarter']), layout: { 'text-field': NAME, 'text-font': ['Noto Sans Bold'], 'text-size': ['match', ['get', 'class'], ['city'], 17, ['town'], 14, 12], 'text-max-width': 8 }, paint: { 'text-color': '#c9d1de', ...HALO } }
  ]
};
let map, ready = false, held = 0, onPick = () => {}, onPoint = () => {};
const fc = f => ({ type: 'FeatureCollection', features: f });
const ln = (p, props = {}) => ({ type: 'Feature', properties: props, geometry: { type: 'LineString', coordinates: p.map(q => [q[1], q[0]]) } });
const pt = (la, lo, props = {}) => ({ type: 'Feature', properties: props, geometry: { type: 'Point', coordinates: [lo, la] } });
const col = (r, s = 68, l = 62) => `hsl(${r.h},${s}%,${l}%)`;

// Рисунки меток: чётко на экране iPhone (3×)
function img(name, w, h, draw) {
  const c = document.createElement('canvas'); c.width = w * 3; c.height = h * 3;
  const x = c.getContext('2d'); x.scale(3, 3); draw(x);
  map.addImage(name, x.getImageData(0, 0, w * 3, h * 3), { pixelRatio: 3 });
}
function images() {
  D.routes.forEach(r => {
    // «Нос» смотрит по курсу, круг с номером не вращается — номер всегда ровный
    img('n' + r.i, 48, 48, x => { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(24, 1); x.quadraticCurveTo(29, 7, 34.5, 13); x.lineTo(13.5, 13); x.quadraticCurveTo(19, 7, 24, 1); x.fill(); x.fillStyle = col(r); x.beginPath(); x.moveTo(24, 4.6); x.lineTo(31, 13); x.lineTo(17, 13); x.fill(); });
    img('b' + r.i, 48, 48, x => {
      x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 5; x.shadowOffsetY = 2; x.fillStyle = '#fff'; x.beginPath(); x.arc(24, 24, 15.5, 0, 7); x.fill(); x.shadowColor = 'transparent';
      x.fillStyle = col(r); x.beginPath(); x.arc(24, 24, 13.3, 0, 7); x.fill();
      x.fillStyle = '#0b1017'; x.font = `800 ${r.ref.length > 2 ? 11.5 : 14}px -apple-system,"SF Pro Text",system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(r.ref, 24, 24.6);
    });
  });
  const stop = (x, bg, fg, s) => { x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 4; x.shadowOffsetY = 1; x.fillStyle = bg; x.beginPath(); x.roundRect(4, 4, s - 8, s - 8, (s - 8) * .32); x.fill(); x.shadowColor = 'transparent'; x.strokeStyle = fg; x.lineWidth = 1.2; x.stroke(); x.translate(s / 2 - (s - 8) * .32, s / 2 - (s - 8) * .33); x.scale((s - 8) * .64 / 24, (s - 8) * .64 / 24); x.fillStyle = fg; x.fill(new Path2D('M6 3h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2v2h-3v-2H9v2H6v-2a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm0 3v5h12V6z'), 'evenodd'); };
  img('stop', 30, 30, x => stop(x, '#1b2331', '#e8c99c', 30));
  img('stopOn', 42, 42, x => stop(x, '#e8c99c', '#15100a', 42));
  img('arr', 14, 14, x => { x.strokeStyle = '#0b1017'; x.lineWidth = 2.3; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(5, 3); x.lineTo(9.3, 7); x.lineTo(5, 11); x.stroke(); });
  img('pin', 40, 48, x => { x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 5; x.shadowOffsetY = 2; x.fillStyle = '#e8c99c'; x.beginPath(); x.moveTo(20, 44); x.bezierCurveTo(16, 35, 6, 29, 6, 18); x.arc(20, 18, 14, Math.PI, 0); x.bezierCurveTo(34, 29, 24, 35, 20, 44); x.fill(); x.shadowColor = 'transparent'; x.fillStyle = '#15100a'; x.beginPath(); x.arc(20, 18, 5.2, 0, 7); x.fill(); });
  img('from', 26, 26, x => { x.fillStyle = '#fff'; x.beginPath(); x.arc(13, 13, 9, 0, 7); x.fill(); x.fillStyle = '#5aa9ff'; x.beginPath(); x.arc(13, 13, 6, 0, 7); x.fill(); });
}
function initMap(c, z) {
  map = new maplibregl.Map({ container: 'map', style: STYLE, center: [c.lo, c.la], zoom: z, minZoom: 9.5, maxZoom: 19, maxBounds: [[40.9, 40.9], [42.4, 42.3]], attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false, fadeDuration: 120 });
  map.addControl(new maplibregl.AttributionControl({ compact: false }), 'top-left');
  map.touchZoomRotate.disableRotation();
  map.on('load', () => {
    images();
    for (const s of ['line', 'come', 'walk', 'stops', 'buses', 'pins', 'me', 'sel']) map.addSource(s, { type: 'geojson', data: fc([]) });
    const add = l => map.addLayer(l), LR = { 'line-cap': 'round', 'line-join': 'round' };
    add({ id: 'l0', type: 'line', source: 'line', layout: LR, paint: { 'line-color': '#0b1017', 'line-width': W(10, 5, 14, 10, 18, 18), 'line-opacity': ['get', 'o'] } });
    add({ id: 'l1', type: 'line', source: 'line', layout: LR, paint: { 'line-color': ['get', 'c'], 'line-width': W(10, 3, 14, 6.5, 18, 13), 'line-opacity': ['get', 'o'] } });
    add({ id: 'l2', type: 'symbol', source: 'line', minzoom: 10.5, filter: ['==', ['get', 'a'], 1], layout: { 'symbol-placement': 'line', 'symbol-spacing': 70, 'icon-image': 'arr', 'icon-size': ['interpolate', ['linear'], ['zoom'], 11, .75, 17, 1.3], 'icon-allow-overlap': true, 'icon-ignore-placement': true } });
    // Путь автобуса, который ещё едет к моей остановке, — пунктир его цвета
    add({ id: 'c0', type: 'line', source: 'come', layout: LR, paint: { 'line-color': '#0b1017', 'line-width': W(10, 4, 14, 7.5, 18, 13), 'line-opacity': ['*', .7, ['get', 'o']] } });
    add({ id: 'c1', type: 'line', source: 'come', layout: LR, paint: { 'line-color': ['get', 'c'], 'line-width': W(10, 2.6, 14, 4.6, 18, 9), 'line-dasharray': [1.1, 2], 'line-opacity': ['get', 'o'] } });
    add({ id: 'w', type: 'line', source: 'walk', layout: LR, paint: { 'line-color': '#eef2f8', 'line-width': 4.5, 'line-dasharray': [.1, 1.9], 'line-opacity': ['get', 'o'] } });
    add({ id: 's0', type: 'circle', source: 'stops', maxzoom: 15.3, minzoom: 12, paint: { 'circle-radius': W(12, 1.6, 15, 4.5), 'circle-color': '#e8c99c', 'circle-stroke-color': '#10151e', 'circle-stroke-width': 1.3, 'circle-opacity': ['get', 'o'], 'circle-stroke-opacity': ['get', 'o'] } });
    add({ id: 's1', type: 'symbol', source: 'stops', minzoom: 15.3, layout: { 'icon-image': 'stop', 'icon-allow-overlap': true, 'icon-ignore-placement': true, 'icon-size': ['interpolate', ['linear'], ['zoom'], 15.3, .75, 17, 1] }, paint: { 'icon-opacity': ['get', 'o'] } });
    add({ id: 'sel', type: 'symbol', source: 'sel', layout: { 'icon-image': 'stopOn', 'icon-allow-overlap': true, 'icon-ignore-placement': true } });
    add({ id: 'pins', type: 'symbol', source: 'pins', layout: { 'icon-image': ['get', 'i'], 'icon-anchor': ['match', ['get', 'i'], 'pin', 'bottom', 'center'], 'icon-allow-overlap': true, 'icon-ignore-placement': true } });
    add({ id: 'me0', type: 'circle', source: 'me', paint: { 'circle-radius': 17, 'circle-color': '#5aa9ff', 'circle-opacity': .22 } });
    add({ id: 'me1', type: 'circle', source: 'me', paint: { 'circle-radius': 7, 'circle-color': '#5aa9ff', 'circle-stroke-color': '#fff', 'circle-stroke-width': 3 } });
    const size = ['interpolate', ['linear'], ['zoom'], 11, ['*', .5, ['get', 'z']], 14, ['*', .8, ['get', 'z']], 16, ['get', 'z']];
    add({ id: 'bn', type: 'symbol', source: 'buses', layout: { 'icon-image': ['concat', 'n', ['get', 'r']], 'icon-rotate': ['get', 'h'], 'icon-rotation-alignment': 'map', 'icon-allow-overlap': true, 'icon-ignore-placement': true, 'icon-size': size, 'symbol-sort-key': ['get', 'k'] }, paint: { 'icon-opacity': ['get', 'o'] } });
    add({ id: 'bb', type: 'symbol', source: 'buses', layout: { 'icon-image': ['concat', 'b', ['get', 'r']], 'icon-allow-overlap': true, 'icon-ignore-placement': true, 'icon-size': size, 'symbol-sort-key': ['get', 'k'] }, paint: { 'icon-opacity': ['get', 'o'] } });
    ready = true; onReady();
  });
  // Нажатие: сначала автобус, потом остановка, потом подпись места на карте
  map.on('click', e => {
    // Палец отпустили после долгого нажатия — это не новое нажатие
    if (!ready || held) return;
    const q = (r, ls) => map.queryRenderedFeatures([[e.point.x - r, e.point.y - r], [e.point.x + r, e.point.y + r]], { layers: ls });
    const near = fs => fs.map(f => { const p = map.project(f.geometry.coordinates); return [Math.hypot(p.x - e.point.x, p.y - e.point.y), f]; }).sort((a, b) => a[0] - b[0])[0]?.[1];
    // Автобус и остановка рядом — открываем то, что ближе к пальцу
    const b = near(q(18, ['bb'])), s = near(q(17, ['s0', 's1'])), away = f => { const p = map.project(f.geometry.coordinates); return Math.hypot(p.x - e.point.x, p.y - e.point.y); };
    if (b && (!s || away(b) <= away(s) + 3)) return onPick('bus', b.properties.p);
    if (s) return onPick('stop', s.properties.i);
    const p = near(q(8, ['poi']).filter(f => f.geometry.type === 'Point')); if (p) return onPick('place', { n: p.properties['name:ru'] || p.properties['name:latin'] || p.properties.name, la: p.geometry.coordinates[1], lo: p.geometry.coordinates[0] });
    onPick('none');
  });
  // Долгое нажатие — поехать в эту точку
  let hold = null, hp = null;
  const stop = () => { clearTimeout(hold); hold = null; };
  map.on('touchstart', e => { stop(); clearTimeout(tapT); tapT = null; held = 0; if (e.points.length > 1) return; hp = e.point; hold = setTimeout(() => { hold = null; held = 1; onPoint(e.lngLat.lat, e.lngLat.lng); }, 550); });
  map.on('touchmove', e => { if (hold && Math.hypot(e.point.x - hp.x, e.point.y - hp.y) > 8) stop(); });
  map.on('touchend', stop); map.on('touchcancel', stop); map.on('dragstart', stop);
  map.on('contextmenu', e => { if (!('ontouchstart' in window)) onPoint(e.lngLat.lat, e.lngLat.lng); });
}
const src = (n, f) => ready && map.getSource(n).setData(fc(f));

// ---------- Автобусы едут плавно: между ответами сервера двигаем их вдоль линии ----------
const mv = {};
let mvT = 8000;
let busShow = () => 1, busSel = null, busRaf = 0;
function moveBuses() {
  const t = performance.now(), seen = {};
  for (const b of buses) {
    seen[b.p] = 1;
    const m = mv[b.p], on = b.off < 45 && !b.park;
    const now = m && m.d === b.d && on && m.on ? where(m, t) : null;
    const step = now ? b.at - now.at : 0;
    mv[b.p] = { b, d: b.d, on, t, a0: now && step > -60 && step < 900 ? now.at : b.at, a1: b.at, la0: m ? m.la : b.la, lo0: m ? m.lo : b.lo };
  }
  for (const p in mv) if (!seen[p]) delete mv[p];
}
function where(m, t) {
  const f = Math.min(1, (t - m.t) / mvT);
  if (m.on) { const at = m.a0 + (m.a1 - m.a0) * f, p = posAt(m.d, at); return { at, la: p[0], lo: p[1], h: p[2] }; }
  const g = Math.min(1, f * 4);
  return { at: m.a1, la: m.la0 + (m.b.la - m.la0) * g, lo: m.lo0 + (m.b.lo - m.lo0) * g, h: m.b.head ?? 0 };
}
function paintBuses(t) {
  const f = [];
  for (const p in mv) {
    const m = mv[p], w = where(m, t); m.la = w.la; m.lo = w.lo;
    const o = busShow(m.b); if (!o) continue;
    const s = p === busSel;
    f.push(pt(w.la, w.lo, { p, r: m.b.r.i, h: Math.round(w.h), o: m.b.park ? .35 : o, z: s ? 1.3 : 1, k: s ? 9 : m.b.park ? 0 : 1 }));
  }
  src('buses', f);
}
let lastPaint = 0;
function loop(t) { if (!document.hidden && t - lastPaint > 90) { lastPaint = t; paintBuses(t); } busRaf = requestAnimationFrame(loop); }

// ---------- Вид карты ----------
let padBottom = () => 0;
const pad = () => ({ top: 90, left: 44, right: 44, bottom: padBottom() + (view.k === 'ride' ? 74 : 40) });
function fit(pts, max = 16) { let b = new maplibregl.LngLatBounds(); pts.forEach(p => b.extend([p[1], p[0]])); map.fitBounds(b, { padding: pad(), maxZoom: max, duration: 700 }); }
function show(la, lo, z) {
  const p = map.project([lo, la]), H = map.getContainer().clientHeight, W0 = map.getContainer().clientWidth;
  z = Math.max(map.getZoom(), z);
  // Уже видно и масштаб подходит — карту не трогаем
  if (z === map.getZoom() && p.x > 40 && p.x < W0 - 40 && p.y > 110 && p.y < H - padBottom() - 40) return;
  map.easeTo({ center: [lo, la], zoom: z, offset: [0, -padBottom() / 2 + 20], duration: 600 });
}
