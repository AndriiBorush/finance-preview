// Расчёты без карты и экрана: сеть, время прибытия, поездка, поиск. Проверяется отдельно (tools/проверка.js)
const dist = (a, b, c, d) => { const k = Math.PI / 180, x = (d - b) * k * Math.cos((a + c) / 2 * k), y = (c - a) * k; return Math.sqrt(x * x + y * y) * 6371000; };
const bearing = (a, b, c, d) => { const k = Math.PI / 180; return (Math.atan2((d - b) * Math.cos(a * k), c - a) / k + 360) % 360; };
// Пешком 4,8 км/ч; улицы длиннее прямой примерно на треть
const walkMin = m => m * 1.3 / 80;
// Батуми живёт по UTC+4 без перевода часов. Часы телефона могут стоять по другому поясу (рейс)
// shift — сдвиг часов, только для тренировки
let shift = 0;
const nowMin = () => (Date.now() / 60000 + 240 + shift) % 1440;
const hhmm = m => { m = Math.round(m); return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(((m % 60) + 60) % 60).padStart(2, '0'); };

let D;
function prepare(d) {
  D = d; D.byId = {}; D.byKey = {};
  D.stops.forEach((s, i) => { s.i = i; s.on = []; D.byKey[s.k] = s; });
  D.dirs = [];
  D.routes.forEach((r, i) => {
    D.byId[r.id] = r; r.i = i; r.h = Math.round(i * 137.5 + 10) % 360;
    r.dirs.forEach((x, di) => {
      x.r = r; x.i = di; x.id = D.dirs.length; D.dirs.push(x);
      // Метры вдоль линии: до каждой точки и до каждой остановки
      x.c = [0];
      for (let k = 1; k < x.g.length; k++) x.c.push(x.c[k - 1] + dist(x.g[k - 1][0], x.g[k - 1][1], x.g[k][0], x.g[k][1]));
      x.at = x.gi.map(k => x.c[k]);
      // run — по расписанию, go — как автобусы ездят на самом деле (измерено)
      x.go = x.run.map(v => v * (x.lf || 1));
      if (x.est) x.run = x.go;
      x.to = D.stops[x.st[x.st.length - 1]].n;
      x.st.forEach((si, k) => { if (k < x.st.length - 1) D.stops[si].on.push([x, k]); });
    });
  });
  D.stops.forEach(s => { s.nb = D.stops.filter(y => y !== s && Math.abs(y.la - s.la) < .003 && dist(s.la, s.lo, y.la, y.lo) < 260).map(y => [y, walkMin(dist(s.la, s.lo, y.la, y.lo)) + .5]); });
}
const refsAt = s => [...new Set(s.on.map(([d]) => d.r))].sort((a, b) => a.i - b.i);

// Место на линии направления. Линия может проходить по одной улице дважды — тогда верим прошлому месту или курсу
function project(d, la, lo, was, head) {
  const ky = 111320, kx = ky * Math.cos(la * Math.PI / 180), cand = [];
  let bm = 1e9;
  for (let k = 0; k < d.g.length - 1; k++) {
    const a = d.g[k], b = d.g[k + 1], bx = (b[1] - a[1]) * kx, by = (b[0] - a[0]) * ky, px = (lo - a[1]) * kx, py = (la - a[0]) * ky;
    const L = bx * bx + by * by, f = L ? Math.max(0, Math.min(1, (px * bx + py * by) / L)) : 0, m = Math.hypot(px - f * bx, py - f * by);
    if (m < bm) bm = m;
    if (m < 400) cand.push({ m, at: d.c[k] + f * Math.sqrt(L), k });
  }
  let best = null, bs = 1e9;
  for (const c of cand) {
    if (c.m > bm + 35) continue;
    let s = c.m;
    if (was != null) s += c.at < was - 80 ? 60 + (was - c.at) / 20 : Math.max(0, c.at - was - 600) / 20;
    else if (head != null) { const a = d.g[c.k], b = d.g[c.k + 1], df = Math.abs((bearing(a[0], a[1], b[0], b[1]) - head + 540) % 360 - 180); s += df / 4; }
    if (s < bs) { bs = s; best = c; }
  }
  return best || { m: bm, at: 0, k: 0 };
}
// Точка линии на расстоянии at и направление улицы в ней
function posAt(d, at) {
  let a = 0, b = d.c.length - 1;
  while (b - a > 1) { const m = (a + b) >> 1; if (d.c[m] <= at) a = m; else b = m; }
  const L = d.c[b] - d.c[a], f = L ? Math.max(0, Math.min(1, (at - d.c[a]) / L)) : 0, p = d.g[a], q = d.g[b];
  return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, bearing(p[0], p[1], q[0], q[1])];
}
// Минуты от начала линии до места at — по времени в пути между остановками
function runAt(d, at, run = d.go) {
  let k = 0; while (k < d.at.length - 2 && d.at[k + 1] <= at) k++;
  const L = d.at[k + 1] - d.at[k];
  return run[k] + (run[k + 1] - run[k]) * (L > 0 ? Math.max(0, Math.min(1, (at - d.at[k]) / L)) : 1);
}

// ---------- Живые автобусы ----------
// Пробки: сравниваем, сколько весь город едет сейчас и сколько ехал при измерении. 1 — как обычно
let jam = 1, jamA = 60, jamB = 60;
let sim = 0;
function traffic(h, d, at, t) {
  if (sim) return;
  const y = h.tr;
  if (!y || y.d !== d || t - y.t > 150000) { h.tr = { d, at, t }; return; }
  if (t - y.t < 55000) return;
  const end = d.c[d.c.length - 1];
  if (at - y.at > -30 && at - y.at < 2500 && y.at > 100 && at < end - 100) {
    jamA += (t - y.t) / 60000; jamB += runAt(d, at) - runAt(d, y.at);
    // Старые наблюдения понемногу забываем
    if (jamB > 500) { jamA *= .8; jamB *= .8; }
    jam = Math.max(.6, Math.min(1.8, jamA / jamB));
  }
  h.tr = { d, at, t };
}
let buses = [];
const hist = {};
function placeBuses(list, t = Date.now()) {
  buses = list.filter(b => D.byId[b.r]).map(b => {
    const r = D.byId[b.r], h = hist[b.p] || (hist[b.p] = { la: b.la, lo: b.lo, pla: b.la, plo: b.lo, moved: t, at: {} });
    if (dist(h.pla, h.plo, b.la, b.lo) > 12) { h.head = bearing(h.pla, h.plo, b.la, b.lo); h.pla = b.la; h.plo = b.lo; }
    if (dist(h.la, h.lo, b.la, b.lo) > 30) { h.moved = t; h.la = b.la; h.lo = b.lo; h.run = 1; }
    const pr = r.dirs.map(d => project(d, b.la, b.lo, h.at[d.id], h.head));
    let di;
    if ((b.s === 1 || b.s === 2) && r.dirs[b.s - 1]) di = b.s - 1;
    else {
      // Направление не пришло — смотрим, вдоль какой линии автобус продвинулся вперёд
      const fwd = pr.map((p, i) => { const w = h.at[r.dirs[i].id]; return w != null && p.m < 80 && p.at - w > 15; });
      di = fwd.filter(Boolean).length === 1 ? fwd.indexOf(true) : h.di != null && pr[h.di] ? h.di : pr.reduce((x, p, i) => p.m < pr[x].m ? i : x, 0);
    }
    const d = r.dirs[di];
    pr.forEach((p, i) => { if (p.m < 80) h.at[r.dirs[i].id] = p.at; });
    // Сменил направление — прошлое место на новой линии уже не важно
    if (h.di != null && h.di !== di) { h.at = {}; h.at[d.id] = pr[di].at; }
    h.di = di;
    if (pr[di].m < 60 && t - h.moved < 600000) traffic(h, d, pr[di].at, t); else h.tr = null;
    // Стоит дольше 10 минут или далеко от линии — рейс не считаем
    return { p: b.p, r, d, la: b.la, lo: b.lo, at: pr[di].at, off: pr[di].m, park: t - h.moved > 600000 || pr[di].m > 300, head: h.head };
  });
  return buses;
}
// Тренировка: автобусы, которые сами едут по линиям и расписанию
function simBuses() {
  const now = nowMin(), out = [];
  for (const d of D.dirs) {
    const dep = d.dep.length ? d.dep : Array.from({ length: 58 }, (_, i) => 420 + i * 15), end = d.go[d.go.length - 1];
    dep.forEach((v, q) => {
      const e = now - v; if (e < 0 || e > end) return;
      let k = 0; while (k < d.go.length - 2 && d.go[k + 1] <= e) k++;
      const L = d.go[k + 1] - d.go[k], p = posAt(d, d.at[k] + (d.at[k + 1] - d.at[k]) * (L > 0 ? (e - d.go[k]) / L : 1));
      out.push({ r: d.r.id, la: p[0], lo: p[1], s: d.i + 1, p: `BT ${100 + d.id * 7 + q} ${d.i ? 'B' : 'A'}${String.fromCharCode(65 + q % 26)}` });
    });
  }
  return out;
}
// Живые прибытия к остановке k: минуты и сам автобус
function liveEta(d, k) {
  const out = [], now = nowMin();
  for (const b of buses) {
    if (b.d !== d || b.park || b.at > d.at[k] + 25) continue;
    let m = Math.max(0, (d.go[k] - runAt(d, b.at)) * jam);
    // Ждёт на конечной — выйдет по расписанию
    if (b.at < 60) { const x = d.dep.find(v => v >= now - 1); if (x != null && x - now < 40) m = d.go[k] * jam + Math.max(0, x - now); }
    out.push({ m, b });
  }
  return out.sort((a, b) => a.m - b.m);
}
// Прибытия к остановке: сначала живые, потом по расписанию (без тех рейсов, что уже видны вживую)
function arrivals(d, k, n = 4) {
  const now = nowMin(), live = liveEta(d, k).filter(x => x.m < 75);
  const last = live.length ? live[live.length - 1].m : -1;
  const sch = d.dep.map(x => x + d.run[k] - now).filter(m => m >= (last < 0 ? 0 : last + 5)).slice(0, n);
  return { d, k, live, sch, list: [...live.map(x => ({ m: x.m, live: 1, b: x.b })), ...sch.map(m => ({ m }))].slice(0, n) };
}

// ---------- Поездка ----------
// Во сколько (минут от сейчас) автобус направления d будет у остановки k не раньше t
function nextAt(d, k, t, live) {
  if (live) {
    const x = (live[d.id] || (live[d.id] = liveEta(d, d.st.length - 1))).map(y => ({ m: y.m - (d.go[d.st.length - 1] - d.go[k]) * jam, b: y.b })).find(y => y.m >= t && y.b.at <= d.at[k] + 25);
    if (x && x.m < 75) return { t: x.m, live: 1, b: x.b };
  }
  const base = live ? live.now : 0;
  for (const v of d.dep) { const m = v + d.run[k] - base; if (m >= t) return { t: m }; }
  return null;
}
// Поиск самого раннего прибытия кругами: 1 автобус, 2 автобуса, 3 автобуса
function search1(acc, Bm, ban, live, pref = {}) {
  const INF = 1e9, N = D.stops.length, jf = live ? jam : 1;
  let prev = new Array(N).fill(INF); const best = new Array(N).fill(INF), P = [];
  acc.forEach((t, i) => { prev[i] = t; best[i] = t; });
  const res = [];
  for (let q = 0; q < (pref.one ? 1 : 3); q++) {
    const cur = new Array(N).fill(INF), par = {};
    for (const d of D.dirs) {
      if (ban.has(d.r.id)) continue;
      let on = null;
      for (let k = 0; k < d.st.length; k++) {
        const s = d.st[k];
        if (on) {
          const t = on.w.t + (d.go[k] - d.go[on.k]) * jf;
          if (t < cur[s] && t < best[s] + (q ? 0 : 3)) { cur[s] = t; best[s] = Math.min(best[s], t); par[s] = { d, k: on.k, j: k, w: on.w }; }
        }
        if (prev[s] < INF && k < d.st.length - 1) {
          const w = nextAt(d, k, prev[s] + (q ? 1 : .3), live);
          if (w) {
            const mine = on ? on.w.t + (d.go[k] - d.go[on.k]) * jf : INF;
            // Тот же автобус, но до этой остановки ближе идти — садимся здесь
            if (w.t < mine - .7 || (!q && w.t < mine + .7 && prev[s] < prev[d.st[on.k]] - .5)) on = { k, w };
          }
        }
      }
    }
    // Пересадка пешком на соседнюю остановку
    const next = cur.slice();
    for (const s in par) if (cur[s] < INF) for (const [y, w] of D.stops[s].nb) { const t = cur[s] + w; if (t < next[y.i]) { next[y.i] = t; if (!par[y.i] || cur[y.i] > t) par['w' + y.i] = { from: +s, w }; } }
    P.push({ par, cur });
    let bs = null, bc = INF;
    for (const [s, w] of Bm) if (cur[s] < INF) { const c = cur[s] + w * (pref.walk ? 4 : 1.5); if (c < bc) { bc = c; bs = s; } }
    if (bs != null) {
      // Собираем путь назад от последней остановки
      const legs = []; let s = bs, ok = true;
      for (let z = q; z >= 0; z--) {
        let x = P[z].par[s];
        if (z < q) { const wk = P[z].par['w' + s]; if (wk && P[z].cur[wk.from] + wk.w < P[z].cur[s] - .01) { legs[0].wt = wk.w; s = wk.from; x = P[z].par[s]; } }
        if (!x) { ok = false; break; }
        legs.unshift({ d: x.d, k: x.k, j: x.j, w: x.w, r: (x.d.go[x.j] - x.d.go[x.k]) * jf }); s = x.d.st[x.k];
      }
      if (ok) res.push({ legs, wa: acc.get(s), wb: Bm.get(bs), t: cur[bs] + Bm.get(bs), leave: Math.max(0, legs[0].w.t - acc.get(s) - 1) });
    }
    prev = next.map((t, i) => t < INF ? t : INF);
  }
  return res;
}
// Варианты поездки. start — минут от полуночи, если выезжаем не сейчас
// pref: walk — меньше ходить, one — без пересадок
function plan(from, to, start, pref = {}) {
  const cost = o => o.t + 5 * Math.max(0, o.legs.length - 1) + (pref.walk ? 2.5 : .5) * (o.wa + o.wb) + (o.legs[0] && !o.legs[0].w.live ? 2 : 0);
  const live = start == null ? { now: nowMin() } : null, base = start == null ? nowMin() : start;
  const direct = dist(from.la, from.lo, to.la, to.lo);
  const near = (p, R) => D.stops.map(s => [s.i, dist(p.la, p.lo, s.la, s.lo)]).filter(x => x[1] < R).sort((a, b) => a[1] - b[1]).slice(0, 30);
  const ring = (p, r0) => { for (const R of [r0, 700, 1200, 2200, 4000]) { const x = near(p, R); if (R >= r0 && (x.length >= (r0 < 700 ? 1 : 4) || R === 4000)) return x; } };
  let A, B;
  const area = r0 => {
  A = from.stop != null ? [[from.stop, 0]] : ring(from, r0); B = to.stop != null ? [[to.stop, 0], ...near(to, 500).filter(x => x[0] !== to.stop)] : ring(to, r0);
  };
  area(700);
  const run = (off, lv) => {
    const acc = new Map(A.map(([s, m]) => [s, walkMin(m) + off])), Bm = new Map(B.map(([s, m]) => [s, walkMin(m)])), all = [], bans = [new Set()], done = new Set();
    for (let n = 0; n < bans.length && n < 9; n++) {
      const key = [...bans[n]].sort().join(); if (done.has(key)) continue; done.add(key);
      const rs = search1(acc, Bm, bans[n], lv, pref); all.push(...rs);
      const b = rs.slice().sort((x, y) => cost(x) - cost(y))[0];
      if (b) b.legs.forEach(l => bans.push(new Set([...bans[n], l.d.r.id])));
    }
    all.forEach(o => { o.t -= 0; o.wa -= off; });
    const u = {};
    for (const o of all) { const k = o.legs.map(l => l.d.r.id).join('>'); if (!u[k] || cost(o) < cost(u[k])) u[k] = o; }
    let l = Object.values(u).sort((x, y) => cost(x) - cost(y));
    // Лишняя пересадка ради пары минут не нужна
    l = l.filter(o => !l.some(p => p !== o && p.legs.length < o.legs.length && p.t <= o.t + 4 && p.wa + p.wb <= o.wa + o.wb + 4));
    return l.filter(o => cost(o) < cost(l[0]) + 30).slice(0, 4);
  };
  // nextAt считает от base, поэтому расписание сдвигаем на время выезда
  let res = run(live ? 0 : base, live), later = false;
  // Меньше ходить: отдельно ищем только от самых близких остановок и сравниваем всё вместе
  if (pref.walk) {
    for (const r0 of [250, 450]) { area(r0); res.push(...run(live ? 0 : base, live)); }
    const u = {}; for (const o of res) { const k = o.legs.map(l => l.d.r.id).join('>'); if (!u[k] || cost(o) < cost(u[k])) u[k] = o; }
    res = Object.values(u).sort((x, y) => cost(x) - cost(y)).slice(0, 4); area(700);
  }
  if (!live) res.forEach(o => { o.t -= base; o.leave = Math.max(0, o.legs[0].w.t - base - o.wa - 1); o.legs.forEach(l => { l.w = { ...l.w, t: l.w.t - base }; }); });
  // Сегодня уже не уехать — показываем первые утренние
  if (!res.length && direct > 1200) {
    const m = run(330, null);
    if (m.length) { later = true; const sh = 1440 - base; m.forEach(o => { o.legs.forEach(l => { l.w = { ...l.w, t: l.w.t + sh }; }); o.t += sh; o.leave = o.legs[0].w.t - o.wa - 1; o.morning = 1; }); res = m; }
  }
  const wk = walkMin(direct);
  if (direct < 3000 && (!res.length || wk <= res[0].t + 6 || later)) { const o = { legs: [], wa: wk, wb: 0, t: wk, leave: 0 }; if (!res.length || later || wk <= (pref.walk ? 8 : res[0].t)) res.unshift(o); else res.push(o); }
  // Идти недолго и быстрее автобуса — автобусы не предлагаем
  if (wk <= 10 && res[0] && !res[0].legs.length) res.length = 1;
  // Без пересадок никак — показываем обычные варианты и говорим об этом
  if (pref.one && !res.some(o => o.legs.length) && !(res[0] && wk <= 10)) { const r = plan(from, to, start, { ...pref, one: 0 }); r.noOne = r.some(o => o.legs.length); return r; }
  res.forEach(o => { o.base0 = base; });
  res.base = base; res.later = later;
  return res;
}

// ---------- Поиск адресов ----------
// Любая запись — русская, английская, грузинская — приводится к одному звучанию
const RU = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'j', з: 'z', и: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'p', х: 'h', ц: 'c', ч: 'q', ш: 'w', щ: 'w', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'iu', я: 'ia', і: 'i', ї: 'i', є: 'e', ґ: 'g' };
const GE = { ა: 'a', ბ: 'b', გ: 'g', დ: 'd', ე: 'e', ვ: 'v', ზ: 'z', თ: 't', ი: 'i', კ: 'k', ლ: 'l', მ: 'm', ნ: 'n', ო: 'o', პ: 'p', ჟ: 'j', რ: 'r', ს: 's', ტ: 't', უ: 'u', ფ: 'p', ქ: 'k', ღ: 'g', ყ: 'k', შ: 'w', ჩ: 'q', ც: 'c', ძ: 'z', წ: 'c', ჭ: 'q', ხ: 'h', ჯ: 'j', ჰ: 'h' };
function sound(w) {
  if (/^\d/.test(w)) return w.replace(/[а-яёა-ჰ]/g, c => ({ а: 'a', б: 'b', в: 'v', г: 'g', д: 'd' })[c] || GE[c] || RU[c] || c);
  if (/[a-z]/.test(w)) w = w.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/tch|ch/g, 'q').replace(/dzh|zh|dj/g, 'j').replace(/sh/g, 'w').replace(/kh/g, 'h').replace(/gh/g, 'g').replace(/dz/g, 'z').replace(/ph|f/g, 'p').replace(/ts|tz/g, 'c').replace(/x/g, 'ks').replace(/ck|q(?![a-z]*)/g, 'k').replace(/y/g, 'i');
  w = w.replace(/дж/g, 'j').replace(/дз/g, 'z').replace(/кс/g, 'ks').replace(/[а-яёіїєґ]/g, c => RU[c] ?? c).replace(/[ა-ჰ]/g, c => GE[c] ?? c);
  return w.replace(/(.)\1+/g, '$1').replace(/ii+/g, 'i');
}
const STOPW = new Set('улица ул проспект пр пр-т просп пер переулок шоссе площадь пл дом д street st str avenue ave av road rd kucha qucha ქუჩა ქ გამზირი батуми batumi ბათუმი грузия georgia საქართველო аджария adjara აჭარა no номер'.split(' '));
const tokens = t => t.toLowerCase().replace(/[.,#№"«»()\/|'’`]/g, ' ').replace(/(\d)\s+([а-яa-z])(?=\s|$)/g, '$1$2').split(/[\s\-–]+/).filter(w => w && !STOPW.has(w) && !/^\d{4,}$/.test(w)).map(sound).filter(Boolean);
let X = null;
// Поиск по виду места: «спортзал», «аптека», «де поїсти» — что рядом
const CATW = { спортзал: 'спорт зал фитнес тренажерный тренажерка gym fitness качалка', спорткомплекс: 'спортзал спорт зал sport', аптека: 'pharmacy ліки лекарства', супермаркет: 'продукты продукти магазин supermarket', магазин: 'shop крамниця', кафе: 'cafe coffee кофе кофейня кава кавярня', ресторан: 'restaurant', банк: 'bank банкомат', больница: 'hospital лікарня', клиника: 'clinic клініка врач', стоматология: 'dentist стоматолог стоматологія', 'торговый центр': 'тц', парикмахерская: 'barber стрижка перукарня', 'салон красоты': 'маникюр манікюр beauty салон краси', парк: 'park', пляж: 'beach', почта: 'post пошта', отель: 'hotel готель', хостел: 'hostel', кинотеатр: 'cinema кино кіно', пекарня: 'bakery', заправка: 'азс', рынок: 'market ринок базар', университет: 'university університет', школа: 'school', 'детский сад': 'садик дитячий садок', ветклиника: 'ветеринар' };
function buildIndex(pl) {
  const ct = pl.c.map(c => c ? tokens(c + ' ' + (CATW[c] || '')) : []);
  const items = pl.p.map((x, i) => ({ n: x[0], la: x[1], lo: x[2], kind: x[3], sub: x[5] && x[3] === 0 ? x[5] : '', cat: pl.c[x[6]] || '', full: (x[0] + ' ' + (x[4] || '')).toLowerCase(), o: i / pl.p.length, w: [tokens(x[0]), tokens(x[4] || ''), x[3] === 0 ? tokens(x[5] || '') : [], ct[x[6]] || []] }));
  D.stops.forEach(s => items.push({ n: s.n, la: s.la, lo: s.lo, kind: 3, stop: s.i, sub: s.m || '', cat: 'остановка', full: s.n.toLowerCase(), o: .5, w: [tokens(s.n + ' ' + (s.m || '')), [], [], []] }));
  const post = new Map();
  items.forEach((it, i) => it.w.forEach((ws, f) => ws.forEach(w => { let m = post.get(w); if (!m) post.set(w, m = new Map()); const c = m.get(i); if (c == null || f < c) m.set(i, f); })));
  // Дома по улицам — для «ближайшего дома», если точного номера нет
  const street = new Map();
  items.forEach(it => { if (it.kind === 2) { const k = it.n.replace(/,[^,]*$/, ''); (street.get(k) || street.set(k, []).get(k)).push(it); } });
  X = { items, post, vocab: [...post.keys()], street };
}
// Разница в буквах, не больше max
function lev(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return 9;
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const c = [i]; let lo = i;
    for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (c[j] < lo) lo = c[j]; }
    if (lo > max) return 9;
    p = c;
  }
  return p[b.length];
}
function wordScore(q, w) {
  if (q === w) return 0;
  if (/^\d/.test(q)) return /^\d/.test(w) && w.length === q.length + 1 && w.startsWith(q) && /[a-z]$/.test(w) ? .8 : 9;
  if (/^\d/.test(w)) return 9;
  if (w.startsWith(q)) return .3 + Math.min(.5, (w.length - q.length) * .05);
  if (q.length < 4) return 9;
  // Падежи: Горгиладзе — Горгиладзис
  const n = q.length > 5 ? 2 : 1;
  if (w.startsWith(q.slice(0, -n)) && w.length <= q.length + 2) return .7;
  const max = q.length >= 8 ? 2 : 1, e = Math.min(lev(q, w, max), w.length > q.length ? lev(q, w.slice(0, q.length), max) : 9);
  return e <= max ? 1 + e * .6 : 9;
}
function find(raw, me, limit = 25) {
  const qs = tokens(raw); if (!X || !qs.length) return [];
  let acc = null; const nums = qs.filter(q => /^\d/.test(q)), ws = qs.filter(q => !/^\d/.test(q));
  const look = list => {
    let a = null;
    for (const q of list) {
      const m = new Map();
      for (const w of X.vocab) { const s = wordScore(q, w); if (s < 9) for (const [i, f] of X.post.get(w)) { const v = s + (f === 3 ? .3 : f * .35 + (f === 2 ? .8 : 0)); const c = m.get(i); if (c == null || v < c) m.set(i, v); } }
      if (!a) a = m; else { const b = new Map(); for (const [i, v] of a) { const y = m.get(i); if (y != null) b.set(i, v + y); } a = b; }
      if (!a.size) break;
    }
    return a || new Map();
  };
  acc = look(qs);
  const rl = raw.trim().toLowerCase();
  const out = [];
  const rank = (it, s) => {
    const d = me ? dist(me.la, me.lo, it.la, it.lo) : 0;
    // Искали вид места, а не название, — ближние первыми
    if (it.w[3].length && qs.every(q => it.w[3].some(w => wordScore(q, w) < .9))) return .2 + Math.min(1.4, d / 2500) + it.o * .2;
    // Лишние слова в названии — чуть ниже; с номером дома — сначала дома; без номера — улицы и известные места
    return s - (rl.length > 4 && it.full.includes(rl) ? .5 : 0) + Math.max(0, it.w[0].length - qs.length) * .12 + it.o * .5 + Math.min(.4, d / 40000) + (nums.length ? (it.kind === 2 ? 0 : 1) : it.kind === 2 ? 1.6 : it.kind === 3 ? .5 : it.kind === 1 ? .15 : 0);
  };
  for (const [i, s] of acc) out.push([X.items[i], rank(X.items[i], s)]);
  // Такого дома в справочнике нет — ближайший номер на этой улице
  if (nums.length && ws.length && !out.some(([it]) => it.kind === 2)) {
    const want = parseInt(nums[0]), st = [...look(ws)].map(([i, s]) => [X.items[i], s]).filter(([it]) => it.kind === 1 && !/тупик|переул/i.test(it.n)).sort((a, b) => a[1] + a[0].w[0].length * .1 - b[1] - b[0].w[0].length * .1).slice(0, 2);
    st.forEach(([it, s], q) => {
      const hs = (X.street.get(it.n) || []).map(h => [h, Math.abs(parseInt(h.n.match(/, (\d+)/)?.[1] || 1e6) - want)]).sort((a, b) => a[1] - b[1]);
      if (hs[0] && hs[0][1] < 60) out.push([{ ...hs[0][0], n: it.n + ', ' + nums[0], cat: 'примерно, рядом дом ' + hs[0][0].n.split(', ').pop(), near: 1 }, s - 1 + q]);
      out.push([it, s + q]);
    });
  }
  out.sort((a, b) => a[1] - b[1]);
  const seen = {}, res = [];
  for (const [it, s] of out) {
    // Одно и то же название рядом (две стороны улицы) — одной строкой
    const k = it.n + '|' + (it.kind === 3 ? 's' : it.sub) + Math.round(it.la * 250) + ',' + Math.round(it.lo * 250);
    if (seen[k]) continue; seen[k] = 1; res.push({ ...it, score: s / qs.length }); if (res.length >= limit) break;
  }
  return res;
}
// Точка из вставленной ссылки Google Карт или координат
function fromLink(t) {
  const m = t.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || t.match(/[?&](?:q|query|destination|ll)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/i) || t.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || t.match(/(-?\d{2}\.\d{3,})[,;\s]+(-?\d{2}\.\d{3,})/);
  return m && Math.abs(m[1] - 41.65) < .5 && Math.abs(m[2] - 41.65) < .6 ? { la: +m[1], lo: +m[2] } : null;
}
if (typeof module !== 'undefined') module.exports = { prepare, plan, find, buildIndex, placeBuses, liveEta, arrivals, project, runAt, posAt, tokens, fromLink, dist, get D() { return D; }, get buses() { return buses; }, get jam() { return jam; }, nowMin, hhmm };
