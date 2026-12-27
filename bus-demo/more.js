// Мои места, главная, «Поехали», поделиться, украинский язык

// ---------- Виды мест: подпись, значок и по каким словам узнаём ----------
const G = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const KINDS = [
  ['Дом', '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'],
  ['Работа', '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V4.8h6V7M3 12.5h18"/>'],
  ['Спортзал', '<path d="M7 7v10M17 7v10M4 9.5v5M20 9.5v5M7 12h10"/>', /спортзал|спорткомплекс|фитнес|стадион|gym|fit/i],
  ['Учёба', '<path d="M2.5 9.5L12 5l9.5 4.5L12 14zM6.5 11.6V16c1.6 1.4 3.4 2 5.5 2s3.9-.6 5.5-2v-4.4"/>', /университет|школа|библиотека/i],
  ['Магазин', '<path d="M5 8h14l-1 12H6zM9 8V6.5a3 3 0 0 1 6 0V8"/>', /супермаркет|торговый центр|рынок|магазин/i],
  ['Кафе', '<path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8.5 3.5v2M12.5 3.5v2"/>', /кафе|ресторан|бар|паб|пекарня/i],
  ['Врач', '<path d="M12 5v14M5 12h14"/>', /больница|клиника|врач|стоматология|аптека/i],
  ['Друзья', '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.4-3.4 2.6-5 5.5-5s5.100 1.600 5.500 5M15.500 5.700a3.200 3.200 0 0 1 0 5.700M17.500 14.500c1.800.7 2.800 2.200 3 4.500"/>'],
  ['Другое', '<path d="M12 3.8l2.500 5.200 5.700.8-4.100 4 1 5.700L12 16.800l-5.100 2.700 1-5.700-4.100-4 5.700-.8z"/>']
];
const kindIcon = i => G((KINDS.find(k => k[0] === i) || KINDS[8])[1]);
const iconOf = p => kindIcon(p.ic || (KINDS.some(k => k[0] === p.label) ? p.label : 'Другое'));
const guessKind = p => (KINDS.find(k => k[2] && k[2].test([p.cat, p.n].join(' '))) || KINDS[8])[0];

// ---------- Главная: куда я езжу и ближайший автобус туда ----------
const quick = {};
// Лучший вариант до места; пересчитываем не чаще раза в 20 секунд
function best(p) {
  const f = here(); if (!f) return null;
  const k = [p.la, p.lo].join(), q = quick[k], t = Date.now();
  if (q && t - q.t < 20000 && dist(q.la, q.lo, f.la, f.lo) < 60) return q.r;
  const at = dist(f.la, f.lo, p.la, p.lo) < 120, ps = at ? [] : plan(f, toPoint(p), null, S.pref || {});
  quick[k] = { t, la: f.la, lo: f.lo, r: { at, o: ps.find(o => o.legs.length && !o.morning) || ps[0], base: ps.base } };
  return quick[k].r;
}
function bestCell(p) {
  const b = best(p); if (!b) return '';
  if (b.at) return '<div class="tm"><small>ты здесь</small></div>';
  const o = b.o; if (!o) return '';
  if (!o.legs.length) return `<div class="tm"><b>${mn(o.wa)}</b><small>пешком</small></div>`;
  const l = o.legs[0], m = l.w.t - (nowMin() - b.base);
  return `<span class="qn">${o.legs.slice(0, 2).map(x => num(x.d.r, 'm')).join('')}</span><div class="tm">${l.w.live ? `<b class="g">${m < .8 ? 'сейчас' : mn(m)}</b>` : `<b>${hhmm(b.base + l.w.t)}</b>`}<small>там в ${hhmm(b.base + o.t)}</small></div>`;
}
const shownPlaces = () => S.places.filter(p => p.label === 'Дом' || p.label === 'Работа' ? tileOn(p.label) : !p.off);
// Место, куда ездили трижды, но ещё не сохранили, — предлагаем сами
const often = () => (S.seen || []).find(x => x.c >= 3 && !x.no && !S.places.some(p => dist(p.la, p.lo, x.la, x.lo) < 60));
function seen(p) {
  if (p.n === 'Я здесь' || p.n === 'Точка на карте') return;
  S.seen = S.seen || []; let x = S.seen.find(x => dist(x.la, x.lo, p.la, p.lo) < 40);
  const day = new Date(Date.now() + 144e5).toISOString().slice(0, 13);
  if (!x) S.seen.push(x = { n: p.n, la: p.la, lo: p.lo, cat: p.cat || '', c: 0 });
  // Один раз в час, чтобы повторные нажатия не считались поездками
  if (x.d !== day) { x.c++; x.d = day; }
  S.seen = S.seen.sort((a, b) => b.c - a.c).slice(0, 30); save();
}
function homeV() {
  const rows = shownPlaces().map(p => `<button class="it" data-go="${S.places.indexOf(p)}"><span class="ic gold">${iconOf(p)}</span><span class="i"><b>${esc(p.label || p.n)}</b>${p.label ? `<span class="s nm">${esc(p.n)}</span>` : ''}</span>${bestCell(p)}</button>`);
  if (tileOn('Работа') && !place('Работа')) rows.unshift(`<button class="it" data-set="Работа"><span class="ic">${kindIcon('Работа')}</span><span class="i"><b>Работа</b><span class="s">Указать адрес</span></span></button>`);
  if (tileOn('Дом') && !place('Дом')) rows.unshift(`<button class="it" data-set="Дом"><span class="ic">${kindIcon('Дом')}</span><span class="i"><b>Дом</b><span class="s">Указать адрес</span></span></button>`);
  S.fav.map(k => D.byKey[k]).filter(Boolean).forEach(s => {
    const a = board(s).out[0];
    rows.push(`<button class="it" data-stop="${s.i}"><span class="ic blue">${ICON.bus}</span><span class="i"><b>${esc(s.n)}</b><span class="s">остановка</span></span>${a ? `<span class="qn">${num(a.d.r, 'm')}</span><div class="tm">${a.list[0].live ? `<b class="g">${a.list[0].m < .8 ? 'сейчас' : mn(a.list[0].m)}</b>` : `<b>${clock(a.list[0].m)}</b>`}</div>` : ''}</button>`);
  });
  const of = often();
  return [`<div class="find"><button class="pill" data-find>${ICON.search}<span>Куда едем?</span></button><button class="rb" data-routes aria-label="Все маршруты">${ICON.bus}</button><button class="rb" data-settings aria-label="Настройки">${ICON.gear}</button></div>`,
  `${rows.length ? `<div class="brd pls">${rows.join('')}</div>` : ''}${of ? `<div class="brd oft"><div class="i"><small>Часто ездишь сюда</small><b>${esc(of.n)}</b></div><button class="chip on" data-often>Сохранить</button><button class="rb" data-nooften aria-label="Не предлагать">${ICON.x}</button></div>` : ''}`];
}
function routesV() {
  const run = new Set(buses.filter(b => !b.park).map(b => b.r)), now = nowMin();
  const works = r => run.has(r) || r.dirs.some(d => d.dep.some(t => t >= now - 1 && t < now + 90));
  return [head('Маршруты', ''), `<div class="grid">${D.routes.map(r => `<button data-route="${r.i}"${works(r) ? '' : ' class="off"'} aria-label="Маршрут ${esc(r.ref)}">${num(r)}</button>`).join('')}</div>`];
}

// ---------- Добавить или изменить место ----------
function editPlace(p, old = -1) {
  const k = old >= 0 ? S.places[old] : null, g = k ? k.ic || (KINDS.some(x => x[0] === k.label) ? k.label : 'Другое') : guessKind(p);
  // Такая подпись уже занята — называем самим местом
  const name = k ? k.label || k.n : g === 'Другое' || place(g) ? p.n : g;
  go({ k: 'edit', p, old, ic: g, name });
}
function editV() {
  const v = view, ic = `<span class="ic gold big">${kindIcon(v.ic)}</span>`;
  return [head(v.old >= 0 ? 'Моё место' : 'Новое место', `<span class="nm">${esc(v.p.n)}</span>`, '', ic),
  `<input class="field" id="own" placeholder="Название" value="${esc(v.name)}" maxlength="40"><div class="kinds">${KINDS.map(k => `<button class="kd${k[0] === v.ic ? ' on' : ''}" data-kind="${k[0]}"><i>${G(k[1])}</i><span>${k[0]}</span></button>`).join('')}</div><div class="acts" style="margin-top:14px"><button class="act p" data-own>Сохранить</button>${v.old >= 0 ? '<button class="act" data-unsave>Удалить</button>' : ''}</div>${v.old >= 0 ? `<div class="acts"><button class="act" data-chaddr>Другой адрес</button><button class="act" data-share="0">${SHARE}Поделиться</button></div>${v.old > 0 ? '<div class="acts"><button class="act" data-up>Выше в списке</button></div>' : ''}` : ''}`];
}
function pickKind(k) {
  // Название меняем вместе со значком, только если человек не вписал своё
  const auto = KINDS.some(x => x[0] === view.name) || view.name === view.p.n || !view.name.trim();
  view.ic = k; if (auto) view.name = k === 'Другое' ? view.p.n : k; render();
}
// Звёздочка: сохранить одним нажатием, название и значок подбираем сами
function quickSave(x) {
  const g = guessKind(x), p = { n: x.n, la: x.la, lo: x.lo, label: g === 'Другое' || place(g) ? x.n : g, ic: g };
  if (x.stop != null) p.sk = D.stops[x.stop].k;
  S.places.push(p); save(); toast('Сохранено. Звёздочка ещё раз — изменить');
}
const savedAt = x => S.places.findIndex(p => same(p, x));
function savePlace() {
  const v = view, label = (v.name || '').trim() || v.p.n, solo = label === 'Дом' || label === 'Работа';
  const p = { n: v.p.n, la: v.p.la, lo: v.p.lo, label, ic: v.ic }; if (v.p.stop != null) p.sk = D.stops[v.p.stop].k; else if (v.p.sk) p.sk = v.p.sk;
  const was = v.old >= 0 ? S.places[v.old] : null;
  let l = S.places.filter(x => x !== was && !(solo && x.label === label) && !(x.label === label && same(x, p)));
  const at = was ? Math.min(l.length, v.old) : label === 'Дом' ? 0 : l.length; l.splice(at, 0, p);
  if (was?.off) p.off = 1;
  S.places = l; if (solo && S.tiles) S.tiles[label] = true;
  save(); toast('Сохранено');
  if (back.length) goBack(); else closeV();
}

// ---------- Поделиться ----------
const SHARE = G('<path d="M12 15V4M8 7.5L12 3.500l4 4M6 11H5v9h14v-9h-1"/>');
const shareUrl = whole => {
  const e = p => [p.la.toFixed(5), p.lo.toFixed(5), encodeURIComponent(p.n === 'Я здесь' ? '' : p.n)].join(','), base = location.href.split('#')[0].split('?')[0];
  return `${base}#to=${e(view.to || view.p)}${whole && view.from ? '&from=' + e(view.from) : ''}`;
};
// Из поездки уходит весь путь и время, из «Моего места» — только место
async function share(whole) {
  const url = shareUrl(whole), o = whole && (view.k === 'ride' ? R.o : view.from && plans()[view.o]);
  const at = o && hhmm(view.k === 'ride' ? rideEta() : plans().base + o.t), bus = o && o.legs.map(l => l.d.r.ref).join(' → ');
  const text = o ? `${bus ? L('Автобус') + ' ' + bus : L('Иду пешком')}, ${L('буду в')} ${at}. ${L('Куда')}: ${view.to.n}` : L('Встречаемся здесь: ') + (view.to || view.p).n;
  if (navigator.share) { try { await navigator.share({ text, url }); } catch (e) {} return; }
  try { await navigator.clipboard.writeText(text + '\n' + url); toast('Ссылка скопирована'); } catch (e) { toast('Не получилось скопировать'); }
}
function fromHash() {
  const get = k => { const m = location.hash.match(new RegExp('[#&]' + k + '=(-?[\\d.]+),(-?[\\d.]+),([^&]*)')); if (!m || dist(+m[1], +m[2], 41.64, 41.65) > 60000) return null; let n = ''; try { n = decodeURIComponent(m[3]); } catch (e) {} return { n: n.slice(0, 80), la: +m[1], lo: +m[2] }; };
  const to = get('to'), from = get('from'); if (!to) return false;
  to.n = to.n || 'Точка на карте'; if (from) from.n = from.n || 'Точка отправления';
  history.replaceState(null, '', location.pathname + location.search);
  back = []; view = { k: 'home' }; trip(to, from || here()); return true;
}

// ---------- «Поехали»: одна подсказка на весь путь ----------
let R = null;
function startRide() {
  const o = plans()[view.o]; if (!o) return;
  const ph = [];
  o.legs.forEach((l, q) => { if (q ? o.legs[q - 1].wt : o.wa >= .5) ph.push(['walk', q]); ph.push(['wait', q], ['ride', q]); });
  ph.push(['end'], ['done']);
  // Звук разрешён только после нажатия — включаем его здесь
  try { const A = window.AudioContext || window.webkitAudioContext; R = { snd: new A() }; } catch (e) { R = {}; }
  Object.assign(R, { to: view.to, from: view.from, o, ph, i: 0, at: null, said: {}, x: 1, last: nowMin(), start: plans().base });
  if (!DEMO && navigator.geolocation) R.w = navigator.geolocation.watchPosition(p => { me = { la: p.coords.latitude, lo: p.coords.longitude }; drawMe(); tick(); }, () => {}, { enableHighAccuracy: true, maximumAge: 3000 });
  awake();
  R.t = setInterval(tick, DEMO ? 500 : 4000);
  toast('Не закрывай приложение: подам сигнал, когда выходить');
  go({ k: 'ride', to: view.to, from: view.from, det: 'min' }); enter();
}
async function awake() { try { R.wl = await navigator.wakeLock.request('screen'); } catch (e) {} }
function stopRide() {
  if (!R) return; const r = R; R = null; clearInterval(r.t);
  if (r.w != null) navigator.geolocation.clearWatch(r.w);
  try { r.wl?.release(); r.snd?.close(); } catch (e) {}
  if (DEMO) { S.me = r.me0 || S.me; mvT = 8000; locate(); poll(); }
}
function beep(key) {
  if (R.said[key]) return; R.said[key] = 1;
  if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  try { [0, .25].forEach(t => { const c = R.snd, o = c.createOscillator(), g = c.createGain(), n = c.currentTime + t; o.frequency.value = 880; g.gain.setValueAtTime(.0001, n); g.gain.exponentialRampToValueAtTime(.3, n + .02); g.gain.exponentialRampToValueAtTime(.0001, n + .2); o.connect(g).connect(c.destination); o.start(n); o.stop(n + .22); }); } catch (e) {}
}
const phase = () => R.ph[R.i], leg = () => R.o.legs[phase()[1]];
function next() { if (!R || R.i >= R.ph.length - 1) return; R.i++; enter(); }
function enter() {
  const [k] = phase();
  if (k === 'wait') { const l = leg(), n = nextAt(l.d, l.k, 0, { now: nowMin() }); if (n) l.w = n; }
  if (k === 'ride') { const l = leg(); R.at = l.d.at[l.k]; R.t0 = nowMin(); }
  render(false); draw(); if (ready) rideAim();
}
// Что держать в кадре на каждом шаге
function rideAim() {
  const [k] = phase(), m = inCity() ? [[me.la, me.lo]] : [], l = k === 'end' || k === 'done' ? null : leg(), s = l && D.stops[l.d.st[k === 'ride' ? l.j : l.k]];
  const p = l ? [...m, [s.la, s.lo]] : [...m, [R.to.la, R.to.lo]];
  if (k === 'wait' && l.w.b && l.d.at[l.k] - l.w.b.at < 5000) p.push(...coming(l));
  if (p.length > 1) fit(p, 16.5); else show(p[0][0], p[0][1], 15.5);
}
function tick() {
  if (!R || view.k !== 'ride') return;
  if (DEMO) demoMove();
  const [k] = phase(), near = (p, m) => inCity() && dist(me.la, me.lo, p.la, p.lo) < m;
  if (k === 'walk' && near(D.stops[leg().d.st[leg().k]], 40)) return next();
  if (k === 'wait') {
    const l = leg(), n = nextAt(l.d, l.k, 0, { now: nowMin() }); if (n) l.w = n;
    if (l.w.live && l.w.t < 2) beep('bus' + R.i);
    // Уехал от остановки вдоль маршрута — значит, сел
    if (inCity()) { const p = project(l.d, me.la, me.lo, l.d.at[l.k]); if (p.m < 60 && p.at > l.d.at[l.k] + 130) return next(); }
  }
  if (k === 'ride') {
    const l = leg(), end = l.d.at[l.j];
    if (inCity()) { const p = project(l.d, me.la, me.lo, R.at); if (p.m < 80 && p.at > R.at) R.at = p.at; }
    else R.at = Math.min(end - 60, Math.max(R.at, atRun(l.d, l.d.go[l.k] + (nowMin() - R.t0) / jam)));
    if (left(l) === 1) beep('out' + R.i);
    if (R.at >= end - 40 || near(D.stops[l.d.st[l.j]], 35)) { R.bus = null; return next(); }
  }
  if (k === 'end' && near(R.to, 50)) return next();
  if (!drag) render(); draw(); drawMe();
  if (inCity() && !R.stay) { const p = map.project([me.lo, me.la]); if (p.x < 30 || p.x > innerWidth - 30 || p.y < 100 || p.y > H() - padBottom() - 20) rideAim(); }
}
const left = l => l.d.at.filter((a, i) => i > l.k && i <= l.j && a > R.at + 25).length;
// Место на линии через m минут езды от начала
function atRun(d, m) { let k = 0; while (k < d.go.length - 2 && d.go[k + 1] <= m) k++; const L0 = d.go[k + 1] - d.go[k]; return d.at[k] + (d.at[k + 1] - d.at[k]) * (L0 > 0 ? Math.max(0, Math.min(1, (m - d.go[k]) / L0)) : 1); }
// Тренировка: иду сам, сажусь в свой автобус и выхожу где надо
function demoMove() {
  if (!R.me0) R.me0 = S.me || DEMO_ME;
  shift += .5 / 60 * (R.x - 1);
  const t = nowMin(), dt = Math.max(0, Math.min(5, t - R.last)), [k] = phase(); R.last = t;
  const walk = g => { const a = dist(me.la, me.lo, g.la, g.lo), f = a ? Math.min(1, dt * 62 / a) : 1; me = { la: me.la + (g.la - me.la) * f, lo: me.lo + (g.lo - me.lo) * f }; };
  if (k === 'walk') { const l = leg(); if (R.o.leave - (t - R.o.base0) < .2 || R.i) walk(D.stops[l.d.st[l.k]]); }
  if (k === 'end') walk(R.to);
  if (R.x > 1 && Date.now() - (R.p || 0) > 900) { R.p = Date.now(); poll(); }
  if (k === 'wait') {
    const l = leg(), b = simBuses().find(b => b.r === l.d.r.id && b.s === l.d.i + 1 && (() => { const a = project(l.d, b.la, b.lo, l.d.at[l.k]).at - l.d.at[l.k]; return a >= 0 && a < 60 + dt * 500; })() && l.w.t < 1.5);
    if (b) { R.bus = b.p; const l0 = leg(); R.b0 = t; next(); R.at = l0.d.at[l0.k]; }
  } else if (k === 'ride') { const l = leg(), p = posAt(l.d, atRun(l.d, l.d.go[l.k] + t - (R.b0 ?? R.t0))); me = { la: p[0], lo: p[1] }; }
}
// Во сколько буду на месте (часы города, минуты)
function rideEta() {
  const [k, q] = phase(), now = nowMin(), o = R.o, wb = o.wb || 0;
  if (k === 'done') return now;
  if (k === 'end') return now + (inCity() ? dist(me.la, me.lo, R.to.la, R.to.lo) * 1.3 / 80 : o.legs.length ? wb : o.wa);
  // Впереди пересадка — время из плана
  if (q < o.legs.length - 1) return Math.max(now + 1, R.start + o.t);
  const l = leg();
  return now + (k === 'ride' ? Math.max(0, (l.d.go[l.j] - runAt(l.d, R.at)) * jam) : l.w.t + l.r) + wb;
}
// Линия пути: пешком — точки, автобус — его цвет, моя точка едет по ней
function trackV() {
  const part = p => { const i = R.ph.findIndex(x => x[0] === p[0] && x[1] === p[1]); return R.i > i ? 1 : R.i < i ? 0 : null; };
  const segs = R.ph.filter(p => p[0] !== 'wait' && p[0] !== 'done').map(p => {
    let f = part(p); const l = R.o.legs[p[1]], me0 = f === null;
    if (me0) {
      if (p[0] === 'ride') f = (R.at - l.d.at[l.k]) / (l.d.at[l.j] - l.d.at[l.k]);
      else if (inCity()) { const g = l ? D.stops[l.d.st[l.k]] : R.to, m = dist(me.la, me.lo, g.la, g.lo), k = 'm' + R.i; R[k] = Math.max(R[k] || 1, m); f = 1 - m / R[k]; }
      f = Math.max(0, Math.min(1, f || 0));
    }
    return { bus: p[0] === 'ride' && l, f, me: me0 };
  });
  // Жду автобус — точка стоит в начале его отрезка
  if (phase()[0] === 'wait') { const s = segs[R.ph.slice(0, R.i).filter(p => p[0] !== 'wait').length]; if (s) s.me = true; }
  return `<div class="tk"><div class="tl">${segs.map(s => `<i class="${s.bus ? 'bs' : 'wk'}"${s.bus ? ` style="--h:${s.bus.d.r.h}"` : ''}><u style="width:${(s.f * 100).toFixed(1)}%"></u>${s.me ? `<em style="left:${(s.f * 100).toFixed(1)}%"></em>` : ''}</i>`).join('')}</div>${ICON.flag}<b>${hhmm(rideEta())}</b></div>`;
}
// Одна карточка: где я, одна большая цифра, куда. fill — пора действовать, карточка заливается цветом
let look = {};
function rideV() {
  const [k] = phase(), l = k === 'end' || k === 'done' ? null : leg(), now = nowMin(), nm = s => `<span class="nm">${esc(s)}</span>`, un = m => [Math.max(1, Math.round(m)), 'мин'];
  // st — где я, n — цифра и подпись к ней, t — слова вместо цифры, s — строка под ней, by — время у номера автобуса
  let st, n, t, s, by = '', b = '', ic = ICON.walk, h = 212, fill = 0;
  if (k === 'walk') {
    const p = D.stops[l.d.st[l.k]], w = inCity() ? walkMin(dist(me.la, me.lo, p.la, p.lo)) : R.i ? 2 : R.o.wa, x = nextAt(l.d, l.k, w, { now }) || l.w, slack = x.t - w - 1;
    const home = !R.i && (!inCity() || dist(me.la, me.lo, R.from.la, R.from.lo) < 60);
    s = `<span class="k">Остановка</span>${nm(p.n)}`; by = x.live ? `через ${mn(x.t)}` : `в ${clock(x.t)}`; b = 'Я на остановке';
    if (!home) { st = 'Идёшь к остановке'; n = un(w); }
    else if (slack > 59) { st = 'Выходи в'; n = [clock(slack), '']; ic = ICON.clock; }
    else if (slack > 1) { st = 'Выходи через'; n = un(slack); ic = ICON.clock; }
    else { st = 'Пора на остановку'; t = 'Выходи сейчас'; h = 38; fill = 1; }
  } else if (k === 'wait') {
    const m = l.w.t; h = l.d.r.h; ic = ICON.pin; b = 'Я в автобусе'; st = 'Ты на остановке'; s = `<span class="k">${l.w.live ? 'в сторону' : 'по расписанию, в сторону'}</span>${nm(l.d.to)}`;
    if (!l.w.live) n = [clock(m), '']; else if (m < .8) { t = 'Подъезжает'; fill = 1; } else n = un(m);
  } else if (k === 'ride') {
    const c = left(l), m = Math.max(0, (l.d.go[l.j] - runAt(l.d, R.at)) * jam); h = l.d.r.h; ic = ICON.bus; b = 'Уже на улице'; st = 'Ты в автобусе'; s = `<span class="k">Выйти</span>${nm(D.stops[l.d.st[l.j]].n)}`; by = `в ${clock(m)}`;
    if (c <= 1) { st = 'Пора выходить'; t = 'На следующей'; h = 150; fill = 1; } else n = [c, plural(c, 'остановка', 'остановки', 'остановок')];
  } else if (k === 'end') { st = 'Идёшь к месту'; n = un(rideEta() - now); s = nm(R.to.label || R.to.n); b = 'Я на месте'; }
  else { st = 'Приехали'; t = 'Ты на месте'; s = nm(R.to.label || R.to.n); h = 150; ic = ICON.flag; }
  look = { h, fill };
  return [`<div class="rs1"><span class="st">${ic}${st}</span><button class="rb" data-x aria-label="Закончить">${ICON.x}</button></div><div class="rs2"><div class="bg${t ? ' tx' : ''}">${t || `${n[0]}${n[1] ? `<small>${n[1]}</small>` : ''}`}</div>${l ? `<div class="by">${num(l.d.r, 'x')}${by ? `<small>${by}</small>` : ''}</div>` : ''}</div><div class="rs3">${s}</div>${k === 'done' ? '' : trackV()}`,
  b ? `<div class="acts" style="padding:14px 0 0"><button class="act" data-next>${b}</button></div>` : ''];
}
// Кнопки над строкой. Без геопозиции шаги сами не переключаются — тогда кнопка шага тоже здесь
function pills() {
  const e = $('pills'), on = view.k === 'ride' && R, k = on && phase()[0];
  const step = on && !inCity() && { walk: 'Я на остановке', wait: 'Я в автобусе', ride: 'Уже на улице', end: 'Я на месте' }[k];
  const h = !on || k === 'done' ? '' : `<button class="glass" data-share="1">${SHARE}Поделиться</button>${step ? `<button class="glass" data-next>${step}</button>` : ''}${DEMO ? `<button class="glass nm${R.x > 1 ? ' on' : ''}" data-fast aria-label="Ускорить">×15</button>` : ''}`;
  if (e._h !== h) { e.innerHTML = h; tr(e); e._h = h; }
  const c = $('sheet').classList; c.toggle('ride', !!on); c.toggle('home', view.k === 'home'); c.toggle('fill', !!on && !!look.fill); if (on) $('sheet').style.setProperty('--h', look.h);
  if (DEMO) $('demo').hidden = !!on;
}

// ---------- Украинский: переводим готовые надписи, названия улиц не трогаем ----------
const UK = {
  'Куда едем?': 'Куди їдемо?', 'Откуда едем?': 'Звідки їдемо?', 'Откуда?': 'Звідки?', 'Где ты сейчас?': 'Де ти зараз?', 'Какое место добавить?': 'Яке місце додати?', 'Дом: адрес или место': 'Дім: адреса або місце', 'Работа: адрес или место': 'Робота: адреса або місце', 'Адрес, место или остановка': 'Адреса, місце або зупинка',
  'Дом': 'Дім', 'Работа': 'Робота', 'Спортзал': 'Спортзал', 'Учёба': 'Навчання', 'Магазин': 'Магазин', 'Кафе': 'Кафе', 'Врач': 'Лікар', 'Друзья': 'Друзі', 'Другое': 'Інше',
  'Указать адрес': 'Вказати адресу', 'Добавить место': 'Додати місце', 'Маршруты': 'Маршрути', 'Часто ездишь сюда': 'Часто їздиш сюди', 'Сохранить': 'Зберегти', 'Не предлагать': 'Не пропонувати', 'Новое место': 'Нове місце', 'Моё место': 'Моє місце', 'Название': 'Назва', 'Удалить': 'Видалити', 'Другой адрес': 'Інша адреса', 'Выше в списке': 'Вище у списку',
  'ты здесь': 'ти тут', 'пешком': 'пішки', 'остановка': 'зупинка', 'Остановка': 'Зупинка', 'сейчас': 'зараз', 'Сейчас': 'Зараз', 'Я здесь': 'Я тут', 'Точка на карте': 'Точка на карті', 'Точка отправления': 'Точка відправлення', 'Выбрать на карте': 'Вибрати на карті', 'Нажми и подержи палец на нужном месте': 'Натисни й потримай палець на потрібному місці', 'Нажми и подержи палец на карте': 'Натисни й потримай палець на карті', 'Недавние': 'Недавні', 'Из интернета': 'З інтернету', 'улица': 'вулиця', 'дом': 'будинок', 'Ищу…': 'Шукаю…', 'Загружаю адреса…': 'Завантажую адреси…', 'Точка из ссылки': 'Точка з посилання', 'нажми, чтобы выбрать': 'натисни, щоб вибрати',
  'Ничего не нашлось. Попробуй только улицу и дом или выбери точку на карте: нажми и подержи палец.': 'Нічого не знайшлося. Спробуй лише вулицю й будинок або вибери точку на карті: натисни й потримай палець.', 'В короткой ссылке Google нет адреса. Скопируй в Google Картах сам адрес или координаты и вставь сюда.': 'У короткому посиланні Google немає адреси. Скопіюй у Google Картах саму адресу або координати й встав сюди.',
  'Сюда': 'Сюди', 'Отсюда': 'Звідси', 'Напротив': 'Навпроти', 'Сейчас не видно': 'Зараз не видно', 'Зелёное': 'Зелене', '— автобус уже едет, время по его месту. Белое — по расписанию.': '— автобус уже їде, час за його місцем. Біле — за розкладом.', 'Сейчас автобусов не видно, а расписания у этих номеров нет.': 'Зараз автобусів не видно, а розкладу в цих номерів немає.', 'ближайшая к тебе': 'найближча до тебе',
  'Поездка': 'Поїздка', 'Поехали': 'Поїхали', 'Меньше ходить': 'Менше ходити', 'Без пересадок': 'Без пересадок', 'Без пересадок сюда не доехать. Вот варианты с пересадкой:': 'Без пересадок сюди не доїхати. Ось варіанти з пересадкою:', 'Выбрать, откуда': 'Вибрати, звідки', 'Ты сейчас не в Батуми, поэтому выбери, откуда ехать.': 'Ти зараз не в Батумі, тому вибери, звідки їхати.', 'Не вижу, где ты. Разреши геопозицию или выбери, откуда ехать.': 'Не бачу, де ти. Дозволь геопозицію або вибери, звідки їхати.', 'Автобусом сюда не добраться: рядом нет остановок. Выбери точку ближе к дороге.': 'Автобусом сюди не дістатися: поруч немає зупинок. Вибери точку ближче до дороги.', 'Сегодня автобусов уже нет. Вот первые утром:': 'Сьогодні автобусів уже немає. Ось перші вранці:', 'Как ехать': 'Як їхати', 'Как идти': 'Як іти', 'Пешком до места': 'Пішки до місця', 'Дойди до остановки': 'Дійди до зупинки', 'в сторону': 'у бік', 'Выйди на': 'Вийди на', 'Пересадка: перейди на': 'Пересадка: перейди на', 'Пересадка на этой же остановке': 'Пересадка на цій самій зупинці',
  'Поделиться': 'Поділитися', 'мин': 'хв', 'Идёшь к остановке': 'Ідеш до зупинки', 'Выходи в': 'Виходь о', 'Пора на остановку': 'Час на зупинку', 'Ты на остановке': 'Ти на зупинці', 'по расписанию, в сторону': 'за розкладом, у бік', 'Подъезжает': 'Під’їжджає', 'Ты в автобусе': 'Ти в автобусі', 'Выйти': 'Вийти', 'Пора выходить': 'Час виходити', 'На следующей': 'На наступній', 'Идёшь к месту': 'Ідеш до місця', 'Не закрывай приложение: подам сигнал, когда выходить': 'Не закривай застосунок: подам сигнал, коли виходити', 'Все маршруты': 'Усі маршрути', 'Автобус': 'Автобус', 'Иду пешком': 'Іду пішки', 'буду в': 'буду о', 'Куда': 'Куди', 'до остановки': 'до зупинки', 'Автобус подъезжает': 'Автобус під’їжджає', 'Ты на месте': 'Ти на місці', 'Сохранено. Звёздочка ещё раз — изменить': 'Збережено. Зірочка ще раз — змінити', 'Добавить': 'Додати', 'Отправить место': 'Надіслати місце', 'Отправить маршрут': 'Надіслати маршрут', 'Человек поедет от себя': 'Людина поїде від себе', 'Тот же путь, что у тебя': 'Той самий шлях, що в тебе', 'Маршрут на автобусе: ': 'Маршрут автобусом: ', 'Встречаемся здесь: ': 'Зустрічаємося тут: ', 'Ссылка скопирована': 'Посилання скопійовано', 'Не получилось скопировать': 'Не вдалося скопіювати',
  'Выходи через': 'Виходь через', 'Выходи сейчас': 'Виходь зараз', 'Иди к остановке': 'Іди до зупинки', 'Жди автобус': 'Чекай автобус', 'подъезжает': 'під’їжджає', 'по расписанию': 'за розкладом', 'Я на остановке': 'Я на зупинці', 'Я в автобусе': 'Я в автобусі', 'Уже на улице': 'Вже на вулиці', 'Я на месте': 'Я на місці', 'Выходи на следующей': 'Виходь на наступній', 'Едем, выходить через': 'Їдемо, виходити через', 'Осталось дойти': 'Залишилося дійти', 'Приехали': 'Приїхали', 'На месте': 'На місці', 'Закончить': 'Завершити', 'Готово': 'Готово', 'Обычная скорость': 'Звичайна швидкість', 'Ускорить в 15 раз': 'Прискорити в 15 разів', 'Держи приложение открытым: сигнал «пора выходить» звучит только так.': 'Тримай застосунок відкритим: сигнал «час виходити» лунає лише так.',
  'Настройки': 'Налаштування', 'Мои места на главной': 'Мої місця на головній', 'Язык': 'Мова', 'Копия избранного': 'Копія обраного', 'Скопировать': 'Скопіювати', 'Восстановить': 'Відновити', 'Вставь сюда копию': 'Встав сюди копію', 'Скопировано': 'Скопійовано', 'Восстановлено': 'Відновлено', 'Это не похоже на копию': 'Це не схоже на копію', 'Сохранено': 'Збережено', 'Убрал': 'Прибрано', 'В избранном': 'В обраному', 'Убрал из избранного': 'Прибрано з обраного', 'Ты сейчас не в Батуми': 'Ти зараз не в Батумі', 'Телефон не даёт геопозицию': 'Телефон не дає геопозицію', 'Нет доступа к геопозиции. Включи её для Safari в настройках iPhone': 'Немає доступу до геопозиції. Увімкни її для Safari в налаштуваннях iPhone',
  'Автобусы и расписание — с сервера перевозчика Батуми. Соглашения с ним нет, поэтому он может перестать отвечать, тогда останется расписание. Карта и адреса — OpenStreetMap.': 'Автобуси й розклад — із сервера перевізника Батумі. Угоди з ним немає, тож він може перестати відповідати, тоді залишиться розклад. Карта й адреси — OpenStreetMap.',
  'Нет связи с автобусами, показываю расписание': 'Немає зв’язку з автобусами, показую розклад', 'Сейчас автобусы не ходят': 'Зараз автобуси не ходять', 'Назад': 'Назад', 'Закрыть': 'Закрити',
  'город': 'місто', 'район': 'район', 'гостевой дом': 'гостьовий будинок', 'мэрия': 'мерія', 'пекарня': 'пекарня', 'полиция': 'поліція', 'детский сад': 'дитячий садок', 'одежда': 'одяг', 'ресторан': 'ресторан', 'стоматология': 'стоматологія', 'парикмахерская': 'перукарня', 'ветклиника': 'ветклініка', 'связь': 'зв’язок', 'музей': 'музей', 'почта': 'пошта', 'электроника': 'електроніка', 'достопримечательность': 'пам’ятка', 'торговый центр': 'торговий центр', 'госучреждение': 'держустанова', 'клиника': 'клініка', 'компания': 'компанія', 'апартаменты': 'апартаменти', 'салон красоты': 'салон краси', 'больница': 'лікарня', 'смотровая': 'оглядовий майданчик', 'зоотовары': 'зоотовари', 'юрист': 'юрист', 'врач': 'лікар', 'университет': 'університет', 'библиотека': 'бібліотека', 'кинотеатр': 'кінотеатр', 'аэропорт': 'аеропорт', 'жилой комплекс': 'житловий комплекс', 'рынок': 'ринок', 'стадион': 'стадіон', 'отель': 'готель', 'вокзал': 'вокзал', 'автовокзал': 'автовокзал', 'хостел': 'хостел', 'гора': 'гора'
};
// Надписи с числами: каждая строка ниже — кусок, который меняем внутри
const UKR = [[/(\d) мин(?![а-я])/g, '$1 хв'], [/(\d) ч(?![а-я])/g, '$1 год'], [/остановку/g, 'зупинку'], [/остановки/g, 'зупинки'], [/остановок/g, 'зупинок'], [/остановка/g, 'зупинка'], [/едет, будет через/g, 'їде, буде через'], [/на месте в /g, 'на місці о '], [/по расписанию в /g, 'за розкладом о '], [/автобус в /g, 'автобус о '], [/выйти в /g, 'вийти о '], [/там в /g, 'там о '], [/^в (\d)/, 'о $1'], [/ждать/g, 'чекати'], [/^идти /, 'іти '], [/^потом /, 'потім '], [/^ещё /, 'ще '], [/^Ещё /, 'Ще '], [/^Выходи через /, 'Виходь через '], [/^Идти /, 'Іти '], [/^Автобус в /, 'Автобус о '], [/пешком/g, 'пішки'], [/автобусов сейчас нет/g, 'автобусів зараз немає'], [/(автобус\S*) сейчас/g, '$1 зараз'], [/автобуса/g, 'автобуси'], [/автобусов/g, 'автобусів'], [/нет связи с автобусами/g, 'немає зв’язку з автобусами'], [/с (\d\d:\d\d) до /g, 'з $1 до '], [/^Следующая: /, 'Наступна: '], [/^Сегодня автобусів больше нет\. Первый утром: /, 'Сьогодні автобусів більше немає. Перший уранці: '], [/(№\S+) в (\d)/g, '$1 о $2'], [/^Маршрут /, 'Маршрут '], [/^Данные от /, 'Дані від '], [/версия/g, 'версія'], [/ \(пробная\)/, ' (пробна)'], [/примерно, рядом дом/g, 'приблизно, поруч будинок'], [/^Ты здесь: /, 'Ти тут: ']];
const L = t => S.lang !== 'uk' || !t ? t : UK[t] || t;
function trText(t) {
  const m = t.match(/^(\s*)([\s\S]*?)(\s*)$/), s = m[2]; if (!s || !/[а-яё]/i.test(s)) return t;
  if (UK[s]) return m[1] + UK[s] + m[3];
  let r = s; if (s.includes(' · ')) r = s.split(' · ').map(x => UK[x] || x).join(' · ');
  for (const [a, b] of UKR) r = r.replace(a, b);
  return m[1] + r + m[3];
}
function tr(el) {
  if (S.lang !== 'uk') return;
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), l = []; while (w.nextNode()) l.push(w.currentNode);
  for (const n of l) { if (n.parentElement.closest('.nm')) continue; const v = trText(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
  el.querySelectorAll('[placeholder]').forEach(e => { e.placeholder = L(e.placeholder); });
}
