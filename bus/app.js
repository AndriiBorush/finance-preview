// Экран приложения: панель, поиск, табло, маршрут, поездка
// Версия — называть Андрею перед каждой публикацией
const VERSION = '3.7';
// Пробная ссылка живёт рядом с другими приложениями — у неё своя память
const PREVIEW = true;
// Тренировочная ссылка: место и автобусы ненастоящие, чтобы пробовать приложение не в Батуми
const DEMO = false;
const KEY = DEMO ? 'bus-demo-data' : PREVIEW ? 'bus-preview-data' : 'bus-data';
const DEMO_ME = { n: 'Александра Пушкина, 35', la: 41.64377, lo: 41.64165 };
const DEFAULT_LIVE = 'https://bus-proxy.andriiborush.workers.dev';
const I = (d, w = 2.1) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICON = {
  x: I('<path d="M6 6l12 12M18 6L6 18"/>', 2.6), back: I('<path d="M15 5l-7 7 7 7"/>', 2.6), star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>',
  search: I('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>', 2.4), gear: I('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'),
  home: I('<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'), work: I('<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V4.8h6V7M3 12.5h18"/>'), swap: I('<path d="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4"/>'),
  bus: '<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M6 3h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2v2h-3v-2H9v2H6v-2a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm0 3v5h12V6z"/></svg>',
  walk: I('<circle cx="13" cy="4.3" r="1.5" fill="currentColor"/><path d="M10 21l2-6 3 3v3M9 12l2-4 4 2 2 3M11 8l-3 2-1 3"/>'), flag: I('<path d="M6 21V4M6 4h11l-2 4 2 4H6"/>'), pin: I('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  me: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.6 3.4L3.9 10.2c-.9.4-.8 1.6.1 1.8l6.6 1.4 1.4 6.6c.2.9 1.4 1 1.8.1l6.8-16.7z"/></svg>', clock: I('<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.2 2"/>'), opp: I('<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>'), road: I('<path d="M8 3L5 21M16 3l3 18M12 4v3M12 11v3M12 18v3"/>'), go: I('<path d="M5 12h13M13 6l6 6-6 6"/>', 2.5), ch: '<svg class="ch" viewBox="0 0 8 14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 2l5 5-5 5"/></svg>'
};
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const load = () => { try { return Object.assign({ fav: [], places: [], recent: [], live: DEFAULT_LIVE }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return { fav: [], places: [], recent: [], live: DEFAULT_LIVE }; } };
let S = load(), me = null, view = { k: 'home' }, back = [], liveOk = null, fails = 0, pick = null, det = 'mid';
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const toast = t => { const e = $('toast'); e.textContent = L(t); e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2200); };
const num = (r, c = '') => `<span class="num ${c}" style="--h:${r.h}">${esc(r.ref)}</span>`;
const fmtD = m => m < 1000 ? Math.max(10, Math.round(m / 10) * 10) + ' м' : (m / 1000).toFixed(1).replace('.', ',') + ' км';
const mn = m => Math.max(1, Math.round(m)) + ' мин';
const dur = m => m < 60 ? mn(m) : Math.floor(Math.round(m) / 60) + ' ч ' + (Math.round(m) % 60 ? Math.round(m) % 60 + ' мин' : '');
const plural = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? b : c;
// Я в Батуми или далеко (например, в рейсе) — тогда «от меня» не имеет смысла
const inCity = () => me && dist(me.la, me.lo, 41.64, 41.65) < 45000;
const stopName = s => esc(s.n) + (s.m ? ` · ${esc(s.m)}` : '');

// ---------- Избранное ----------
// До версии 3.0 остановки хранились по порядковому номеру — переводим на постоянный код
function migrate() {
  if (S.v3) return;
  const conv = i => { const n = D.old[i]; return n >= 0 ? D.stops[n].k : null; };
  S.fav = (S.fav || []).map(conv).filter(Boolean);
  (S.places || []).forEach(p => { if (p.stop != null) { const k = conv(p.stop); if (k) { p.sk = k; p.n = D.byKey[k].n; } delete p.stop; } });
  S.v3 = 1; save();
}
const place = l => S.places.find(p => p.label === l);
// Плитки на главной: «Дом» есть сразу, «Работа» — если включить в настройках или сохранить её адрес
const tileOn = l => S.tiles?.[l] ?? (l === 'Дом' || !!place(l));
const same = (a, b) => Math.abs(a.la - b.la) < 2e-5 && Math.abs(a.lo - b.lo) < 2e-5;
const toPoint = p => ({ n: p.n, la: p.la, lo: p.lo, ...(p.sk && D.byKey[p.sk] ? { stop: D.byKey[p.sk].i } : p.stop != null ? { stop: p.stop } : {}) });
function setLabel(pt0, label) {
  if (label === 'Дом' || label === 'Работа') S.places = S.places.filter(p => p.label !== label);
  const p = { n: pt0.n, la: pt0.la, lo: pt0.lo, label }; if (pt0.stop != null) p.sk = D.stops[pt0.stop].k;
  if (label === 'Дом') S.places.unshift(p); else S.places.push(p);
  if (S.tiles && label in S.tiles) S.tiles[label] = true;
  save(); toast(label ? `Сохранил: ${label}` : 'В избранном');
}

// ---------- Экраны ----------
const head = (h, sub, btns = '', lead = '') => `<div class="top">${back.length ? `<button class="rb" data-back aria-label="Назад">${ICON.back}</button>` : ''}${lead}<div class="tt"><h1>${h}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${btns}</div>`;
const clock = m => hhmm(nowMin() + m);
function timeCell(l) {
  const a = l[0], rest = l.slice(1, 3).map(x => x.live || x.m < 60 ? Math.round(x.m) + (x.live ? '' : '*') : clock(x.m));
  const big = a.live ? `<b class="g"><i class="lv"></i>${a.m < .8 ? 'сейчас' : mn(a.m)}</b>` : `<b>${a.m < 60 ? clock(a.m) : clock(a.m)}</b>`;
  const mins = l.slice(1, 3).filter(x => x.live).map(x => Math.round(x.m)), sch = l.slice(1, 3).filter(x => !x.live).map(x => clock(x.m));
  return `<div class="tm">${big}${rest.length ? `<small>${[mins.length ? 'ещё ' + mins.join(', ') + ' мин' : '', sch.join(', ')].filter(Boolean).join(' · ')}</small>` : ''}</div>`;
}
// Табло: каждый номер и куда он едет, ближайшие сверху
function board(s) {
  const rows = s.on.map(([d, k]) => arrivals(d, k)), out = rows.filter(x => x.list.length).sort((a, b) => a.list[0].m - b.list[0].m), no = rows.filter(x => !x.list.length);
  return { out, no };
}
function opposite(s) {
  // Напротив: рядом, те же номера, но в другую сторону
  const my = new Set(s.on.map(([d]) => d.id)), rs = new Set(s.on.map(([d]) => d.r));
  return D.stops.filter(y => y !== s && Math.abs(y.la - s.la) < .003).map(y => [y, dist(s.la, s.lo, y.la, y.lo), y.on.filter(([d]) => rs.has(d.r) && !my.has(d.id)).length]).filter(x => x[1] < 260 && x[2]).sort((a, b) => a[1] - 40 * a[2] - b[1] + 40 * b[2])[0]?.[0];
}
function stopV() {
  const s = D.stops[view.s], { out, no } = board(s), op = opposite(s), fav = S.fav.includes(s.k), m = inCity() ? dist(me.la, me.lo, s.la, s.lo) : null;
  const sub = [s.m && esc(s.m), m != null && m < 20000 && `${fmtD(m)}${m < 2500 ? ` · ${mn(walkMin(m))} пешком` : ''}`].filter(Boolean).join(' · ') || 'Остановка';
  return [head(esc(s.n), sub, `<button class="rb${fav ? ' on' : ''}" data-fav aria-label="В избранное">${ICON.star}</button>`) + `<div class="acts"><button class="act p" data-tostop>${ICON.go}Сюда</button><button class="act" data-fromstop>${ICON.bus}Отсюда</button>${op ? `<button class="act" data-opp="${op.i}">${ICON.opp}Напротив</button>` : ''}</div>`,
  (out.length ? `<div class="brd">${out.map(x => `<button class="br" data-route="${x.d.r.i}" data-dir="${x.d.i}" data-hi="${s.i}">${num(x.d.r)}<span class="to">${esc(x.d.to)}</span>${timeCell(x.list)}</button>`).join('')}</div>` : `<div class="empty">${morning(s)}</div>`)
  + (no.length ? `<div class="lbl">Сейчас не видно</div><div class="bar" style="margin:0 0 6px">${[...new Set(no.map(x => x.d.r))].map(r => `<button data-route="${r.i}">${num(r, 'm')}</button>`).join('')}</div>` : '')
  + `<div class="nt"><span style="color:var(--green)">Зелёное</span> — автобус уже едет, время по его месту. Белое — по расписанию.</div>`];
}
function morning(s) {
  const f = s.on.flatMap(([d, k]) => d.dep.length ? [[d.dep[0] + d.run[k], d.r]] : []).sort((a, b) => a[0] - b[0])[0];
  return f ? `Сегодня автобусов больше нет. Первый утром: №${esc(f[1].ref)} в ${hhmm(f[0])}.` : 'Сейчас автобусов не видно, а расписания у этих номеров нет.';
}
const selBus = () => view.k === 'route' && view.p ? buses.find(b => b.p === view.p && b.r.i === view.r) : null;
function routeV() {
  const r = D.routes[view.r], d = r.dirs[view.d], on = buses.filter(b => b.d === d && !b.park).sort((a, b) => a.at - b.at), sb = selBus();
  const w = d.dep.length ? `с ${hhmm(d.dep[0])} до ${hhmm(d.dep[d.dep.length - 1])}` : '';
  const n = on.length, sub = [liveOk === false ? 'нет связи с автобусами' : n ? `${n} ${plural(n, 'автобус', 'автобуса', 'автобусов')} сейчас` : 'автобусов сейчас нет', w].filter(Boolean).join(' · ');
  const near = view.hi ?? (inCity() ? d.st.slice(0, -1).map(i => [i, dist(me.la, me.lo, D.stops[i].la, D.stops[i].lo)]).filter(x => x[1] < 1500).sort((a, b) => a[1] - b[1])[0]?.[0] : null);
  const seg = r.dirs.length > 1 ? `<div class="seg" style="--h:${r.h}">${r.dirs.map((x, i) => `<button data-swap="${i}" class="${i === view.d ? 'on' : ''}">→ ${esc(x.to)}</button>`).join('')}</div>` : '';
  let h = '', bi = 0;
  const nextK = b => { let k = d.at.findIndex(a => a > b.at + 20); return k < 0 ? d.st.length - 1 : k; };
  d.st.forEach((si, k) => {
    // Автобусы стоят в списке между теми остановками, где они сейчас едут
    while (bi < on.length && nextK(on[bi]) <= k) { const b = on[bi++]; if (k) h += `<button class="bs${b.p === view.p ? ' on' : ''}" data-bus="${esc(b.p)}"><i>${ICON.bus}</i></button>`; else h += ''; }
    const s = D.stops[si], ps = sb && sb.d === d && k < nextK(sb);
    let w0 = '', g = '';
    if (sb && sb.d === d) { if (!ps) { w0 = clock(Math.max(0, (d.go[k] - runAt(d, sb.at)) * jam)); g = ' g'; } }
    else if (k < d.st.length - 1) { const a = arrivals(d, k, 1).list[0]; if (a) { w0 = a.live ? (a.m < .8 ? 'сейчас' : mn(a.m)) : clock(a.m); g = a.live ? ' g' : ''; } }
    h += `<button class="st${k ? '' : ' f'}${k === d.st.length - 1 ? ' e' : ''}${ps ? ' ps' : ''}${si === near ? ' me' : ''}" data-stop="${si}"><span class="n">${esc(s.n)}${si === near && view.hi == null ? '<small>ближайшая к тебе</small>' : s.m ? `<small>${esc(s.m)}</small>` : ''}</span><span class="w${g}">${w0}</span></button>`;
  });
  const title = sb && sb.d === d ? `Автобус ${esc(r.ref)}` : `Маршрут ${esc(r.ref)}`;
  const sub2 = sb && sb.d === d ? `Следующая: ${esc(D.stops[d.st[nextK(sb)]].n)}` : sub;
  return [head(title, sub2, '', num(r, 'l')) + seg, `<div class="ln" style="--h:${r.h}">${h}</div>`];
}
// ---------- Поездка ----------
let pc = null;
function plans() {
  const t = view.at, key = [view.from.la, view.from.lo, view.to.la, view.to.lo, t ?? Math.floor(nowMin() * 2), S.pref?.walk, S.pref?.one].join();
  if (!pc || pc.key !== key) {
    const was = pc && pc.id === view.id ? pc.res[view.o] : null, res = plan(view.from, view.to, t, S.pref || {});
    // Время обновилось — выбранный вариант остаётся выбранным
    if (was) { const k = o => o.legs.map(l => l.d.r.id).join('>'); const i = res.findIndex(o => k(o) === k(was)); view.o = Math.max(0, i); }
    pc = { key, res, id: view.id };
  }
  if (view.o >= pc.res.length) view.o = 0;
  return pc.res;
}
function tripV() {
  const ft = `<div class="ft"><div class="rows"><button class="r" data-pick="from"><i></i><span>${view.from ? esc(view.from.n) : '<span style="color:var(--muted)">Откуда?</span>'}</span></button><button class="r b" data-pick="to"><i></i><span>${esc(view.to.label || view.to.n)}</span></button></div><button class="rb" data-rev aria-label="Поменять местами">${ICON.swap}</button></div>`;
  const known = S.places.find(p => same(p, view.to));
  const hd = head(known && known.label ? esc(known.label) : 'Поездка', '', `<button class="rb${known ? ' on' : ''}" data-star aria-label="Сохранить место">${ICON.star}</button>`) + ft;
  if (view.share) return [hd, `<div class="brd"><button class="it" data-share="0"><span class="ic gold">${ICON.pin}</span><span class="i"><b>Отправить место</b><span class="s">Человек поедет от себя</span></span></button>${view.from ? `<button class="it" data-share="1"><span class="ic gold">${ICON.bus}</span><span class="i"><b>Отправить маршрут</b><span class="s">Тот же путь, что у тебя</span></span></button>` : ''}</div>`];
  if (!view.from) return [hd, `<div class="empty">${me ? 'Ты сейчас не в Батуми, поэтому выбери, откуда ехать.' : 'Не вижу, где ты. Разреши геопозицию или выбери, откуда ехать.'}</div><div class="acts"><button class="act p" data-pick="from">Выбрать, откуда</button></div>`];
  const ps = plans(), base = ps.base, tm = m => hhmm(base + m);
  const chips = `<div class="chips"><button class="chip${view.at == null ? ' on' : ''}" data-now>Сейчас</button><label class="chip${view.at != null ? ' on' : ''}">${ICON.clock.replace('<svg', '<svg width="17"')}<input type="time" id="at" value="${view.at != null ? hhmm(view.at) : hhmm(nowMin())}" aria-label="Выехать в"></label><button class="chip${S.pref?.walk ? ' on' : ''}" data-pref="walk">Меньше ходить</button><button class="chip${S.pref?.one ? ' on' : ''}" data-pref="one">Без пересадок</button></div>`;
  if (!ps.length) return [hd, chips + `<div class="empty">Автобусом сюда не добраться: рядом нет остановок. Выбери точку ближе к дороге.</div>`];
  const o = ps[view.o] || ps[0];
  let h = chips + (ps.noOne ? '<div class="empty" style="padding-bottom:10px">Без пересадок сюда не доехать. Вот варианты с пересадкой:</div>' : '') + (ps.later ? '<div class="empty" style="padding-bottom:10px">Сегодня автобусов уже нет. Вот первые утром:</div>' : '');
  h += ps.map((p, i) => {
    const l = p.legs[0], w = l && (l.w.live ? `<em class="g"><i class="lv" style="display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--green);margin-right:6px;vertical-align:2px"></i>через ${mn(l.w.t)}</em>` : `<em>автобус в ${tm(l.w.t)}</em>`);
    const bar = p.legs.length ? `<span class="wk">${ICON.walk}${Math.max(1, Math.round(p.wa))}</span>${p.legs.map((l, q) => `${ICON.ch}${num(l.d.r, 'm')}${l.wt ? `${ICON.ch}<span class="wk">${ICON.walk}${Math.ceil(l.wt)}</span>` : ''}`).join('')}${p.wb >= .5 ? `${ICON.ch}<span class="wk">${ICON.walk}${Math.max(1, Math.round(p.wb))}</span>` : ''}` : `<span class="wk">${ICON.walk}пешком, ${fmtD(dist(view.from.la, view.from.lo, view.to.la, view.to.lo) * 1.3)}</span>`;
    const len = p.legs.length ? p.t - p.leave : p.t;
    return `<button class="op${i === view.o ? ' on' : ''}" data-op="${i}"><div class="a"><b>${dur(len)}</b><span>${p.legs.length ? tm(p.leave) + ' – ' : 'на месте в '}${tm(p.t)}</span>${w || ''}</div><div class="bar">${bar}</div></button>${i === view.o ? `<div class="acts gob">${view.at == null && !ps.later ? `<button class="act p" data-ride>${ICON.go}Поехали</button>` : ''}<button class="act" data-share="1">${SHARE}Поделиться</button></div>` : ''}`;
  }).join('');
  return [hd, h + steps(o, tm)];
}
function steps(o, tm) {
  const row = (ic, line, t) => `<div class="sx"><div class="c">${ic}${line}</div><div class="t">${t}</div></div>`, dot = '<div class="q dt"></div>', w = d => `<div class="o">${d}</div>`;
  if (!o.legs.length) return `<div class="lbl">Как идти</div><div class="stp2">${row(w(ICON.walk), dot, `Пешком до места<small>${mn(o.wa)}</small>`)}${row(w(ICON.flag), '', `<b>${esc(view.to.label || view.to.n)}</b><small>в ${tm(o.t)}</small>`)}</div>`;
  let h = '';
  o.legs.forEach((l, q) => {
    const a = D.stops[l.d.st[l.k]], b = D.stops[l.d.st[l.j]], arr = l.w.t + l.r, n = l.j - l.k;
    if (!q) { if (o.wa >= .5) h += row(w(ICON.walk), dot, `Дойди до остановки <b>${stopName(a)}</b><small>выйти в ${tm(o.leave)} · ${mn(o.wa)}</small>`); }
    else h += row(w(o.legs[q - 1].wt ? ICON.walk : ICON.bus), dot, `Пересадка${o.legs[q - 1].wt ? `: перейди на <b>${stopName(a)}</b>` : ' на этой же остановке'}<small>${o.legs[q - 1].wt ? mn(o.legs[q - 1].wt) + ' пешком · ' : ''}ждать ${mn(l.w.t - (o.legs[q - 1].w.t + o.legs[q - 1].r) - (o.legs[q - 1].wt || 0))}</small>`);
    const later = arrivals(l.d, l.k, 3).list.filter(x => x.m > l.w.t + 2).slice(0, 2).map(x => clock(x.m));
    h += `<div class="sx" style="--h:${l.d.r.h}"><div class="c">${num(l.d.r)}<div class="q"></div></div><div class="t">в сторону <b>${esc(l.d.to)}</b><small>${l.w.live ? `<span class="g">едет, будет через ${mn(l.w.t)}</span>` : `по расписанию в ${tm(l.w.t)}`}${!q && view.at == null && !o.morning && later.length ? `<br>потом ${later.join(', ')}` : ''}</small><small><button class="via" data-via="${q}">${n} ${plural(n, 'остановка', 'остановки', 'остановок')}, ${mn(arr - l.w.t)} ${view.via === q ? '▴' : '▾'}</button>${view.via === q ? '<br>' + l.d.st.slice(l.k + 1, l.j).map(i => esc(D.stops[i].n)).join('<br>') : ''}</small></div></div>`;
    h += `<div class="sx"><div class="c">${w(ICON.pin)}${dot}</div><div class="t">Выйди на <b>${stopName(b)}</b><small>в ${tm(arr)}</small></div></div>`;
  });
  h += row(w(ICON.flag), '', `<b>${esc(view.to.label || view.to.n)}</b><small>${o.wb >= .5 ? `${mn(o.wb)} пешком · ` : ''}на месте в ${tm(o.t)}</small>`);
  return `<div class="lbl">Как ехать</div><div class="stp2">${h}</div>`;
}
function setV() {
  const row = (p, l) => { const i = p ? S.places.indexOf(p) : -1, on = l ? tileOn(l) : !p.off; return `<div class="tg"><button class="it" ${p ? `data-edit="${i}"` : `data-set="${l}"`}><span class="ic gold">${p ? iconOf(p) : kindIcon(l)}</span><span class="i"><b>${esc(l || p.label || p.n)}</b><span class="s${p ? ' nm' : ''}">${p ? esc(p.n) : 'Указать адрес'}</span></span></button><button class="sw${on ? ' on' : ''}" ${l ? `data-tile="${l}"` : `data-off="${i}"`} role="switch" aria-checked="${on}" aria-label="На главной"></button></div>`; };
  return ['', `<div class="lbl">Мои места на главной</div><div class="brd">${row(place('Дом'), 'Дом')}${row(place('Работа'), 'Работа')}${S.places.filter(p => p.label !== 'Дом' && p.label !== 'Работа').map(p => row(p)).join('')}<button class="it" data-add style="border-top:1px solid var(--line)"><span class="ic">${G('<path d="M12 5v14M5 12h14"/>')}</span><span class="i"><b>Добавить</b></span></button></div><div class="lbl">Язык</div><div class="seg" style="--h:38"><button data-lang="ru" class="nm${S.lang !== 'uk' ? ' on' : ''}">Русский</button><button data-lang="uk" class="nm${S.lang === 'uk' ? ' on' : ''}">Українська</button></div><div class="lbl">Копия избранного</div><div class="acts"><button class="act" id="bk">Скопировать</button><button class="act" id="rs">Восстановить</button></div><input class="field" id="bkt" placeholder="Вставь сюда копию"><div class="nt">Автобусы и расписание — с сервера перевозчика Батуми. Соглашения с ним нет, поэтому он может перестать отвечать, тогда останется расписание. Карта и адреса — OpenStreetMap.<br><br>Данные от ${D.v.split('-').reverse().join('.')} · Bus, версия ${VERSION}${PREVIEW ? ' (пробная)' : ''}</div>`];
}
const V = { home: homeV, stop: stopV, route: routeV, trip: tripV, set: setV, routes: routesV, edit: editV, ride: rideV };

// ---------- Панель ----------
const H = () => window.innerHeight;
function sizes() {
  const g = $('grab').offsetHeight + $('hd').offsetHeight, b = $('body'), full = H() - 70, sab = parseFloat(getComputedStyle(b).paddingBottom) || 20;
  const all = g + [...b.children].reduce((s, e) => s + e.offsetHeight + (parseFloat(getComputedStyle(e).marginBottom) || 0) + (parseFloat(getComputedStyle(e).marginTop) || 0), 0) + sab;
  const mid = Math.min(all, Math.round(H() * (view.k === 'trip' ? .58 : view.k === 'home' ? .55 : .5)));
  // Главная — без панели, высота одна
  if (view.k === 'home') return { min: g + sab, mid: g + sab, full: g + sab };
  return { min: g + (view.k === 'ride' ? Math.max(16, sab - 14) : sab - 6), mid, full: Math.max(mid, Math.min(all, full)) };
}
function setDet(d) { det = d; $('body').style.opacity = view.k === 'ride' && d === 'min' ? 0 : ''; const h = sizes()[d]; $('sheet').style.height = h + 'px'; $('side').style.bottom = Math.min(h, H() * .62) + 14 + 'px'; $('pills').style.bottom = $('side').style.bottom; }
padBottom = () => sizes()[det === 'full' ? 'mid' : det];
function render(keep = true) {
  const y = $('body').scrollTop, x = $('hd').querySelector('.hs')?.scrollLeft, [a, b] = V[view.k]();
  if ($('hd')._h !== a) { $('hd').innerHTML = a; tr($('hd')); $('hd')._h = a; if (keep && x) { const h = $('hd').querySelector('.hs'); if (h) h.scrollLeft = x; } }
  if ($('body')._h !== b) { $('body').innerHTML = b; tr($('body')); $('body')._h = b; }
  $('body').scrollTop = keep ? y : 0; pills();
  if (!drag) setDet(det);
}
const typing = () => /INPUT/.test(document.activeElement?.tagName || '') && $('sheet').contains(document.activeElement);
const refresh = () => { if (!drag && !typing() && D && view.k !== 'edit') render(); };
function go(v, push = true) { if (push && view.k !== 'home') { view.det = det; back.push(view); } if (back.length > 12) back.shift(); view = v; det = v.det || 'mid'; open(); }
function goBack() { view = back.pop() || { k: 'home' }; det = view.det || 'mid'; open(true); }
const closeV = () => { mapPick = null; back = []; view = { k: 'home' }; det = 'mid'; open(); };
function open(isBack) {
  if (R && view.k !== 'ride') stopRide();
  render(false); draw();
  if (view.k === 'route') { const e = $('body').querySelector(view.p ? '.bs.on' : '.me'); if (e) $('body').scrollTop = Math.max(0, e.offsetTop - $('body').offsetTop - 90); }
  if (isBack || !ready) return;
  aim();
}
function aim() {
  if (view.k === 'stop') { const s = D.stops[view.s]; show(s.la, s.lo, 15.5); }
  if (view.k === 'route') { const b = selBus(); if (b) show(b.la, b.lo, 13.5); else fit(D.routes[view.r].dirs[view.d].g); }
  if (view.k === 'trip') { const o = view.from && plans()[view.o], p = [[view.to.la, view.to.lo]]; if (view.from) p.push([view.from.la, view.from.lo]); if (o) o.legs.forEach((l, q) => { p.push(...ride(l)); if (!q && l.w.b && l.d.at[l.k] - l.w.b.at < 5000) p.push(...coming(l)); }); if (p.length > 1) fit(p, 16.5); else show(view.to.la, view.to.lo, 15.5); }
}

// ---------- Что нарисовано на карте ----------
const ride = l => l.d.g.slice(l.d.gi[l.k], l.d.gi[l.j] + 1);
// Путь автобуса от того места, где он сейчас, до моей остановки
const coming = l => { const b = l.w.b, d = l.d, end = d.at[l.k]; if (!b || b.at >= end - 20) return []; const k = d.c.findIndex(x => x > b.at); return [posAt(d, b.at).slice(0, 2), ...d.g.slice(k, d.gi[l.k] + 1)]; };
const foot = {};
// Пеший путь по улицам — OpenStreetMap; пока ответа нет, бледная прямая
function walkPath(a, b) {
  if (dist(a[0], a[1], b[0], b[1]) < 35) return [[a, b], 1];
  const k = [...a, ...b].map(x => x.toFixed(5)).join();
  if (foot[k]) return [foot[k], 1];
  if (foot[k] === undefined) {
    foot[k] = null;
    fetch(`https://routing.openstreetmap.de/routed-foot/route/v1/foot/${a[1]},${a[0]};${b[1]},${b[0]}?overview=full&geometries=geojson`).then(r => r.json())
      .then(j => { foot[k] = [a, ...j.routes[0].geometry.coordinates.map(c => [c[1], c[0]]), b]; if (view.k === 'trip' || view.k === 'ride') draw(); }).catch(() => { setTimeout(() => delete foot[k], 20000); });
  }
  return [[a, b], .45];
}
function draw() {
  if (!ready) return;
  const lines = [], walks = [], comes = [], mine = new Set();
  const pins = [], sel = []; let only = null; const dim = new Set();
  busSel = null; busShow = () => 1;
  if (view.k === 'route') {
    const r = D.routes[view.r], d = r.dirs[view.d], b = selBus(), c = col(r);
    only = new Set(d.st);
    busShow = x => x.r === r ? (x.d === d ? 1 : .4) : 0;
    if (b && b.d === d) {
      busSel = b.p;
      // Пройденное бледно, впереди ярко
      const p = posAt(d, b.at), k = d.c.findIndex(x => x > b.at);
      lines.push(ln([...d.g.slice(0, k), p], { c, o: .28, a: 0 }), ln([p, ...d.g.slice(k)], { c, o: 1, a: 1 }));
      d.st.forEach((s, i) => { if (d.at[i] < b.at - 20) dim.add(s); });
    } else lines.push(ln(d.g, { c, o: 1, a: 1 }));
    if (view.hi != null) sel.push(D.stops[view.hi]);
  }
  if (view.k === 'stop') {
    const s = D.stops[view.s]; sel.push(s);
    // Ярко — только автобусы, которые сюда приедут
    const ds = new Map(s.on.map(([d, k]) => [d, d.at[k]]));
    busShow = b => ds.has(b.d) && b.at < ds.get(b.d) + 25 && !b.park ? 1 : .22;
  }
  if (view.k === 'trip' || view.k === 'ride') {
    only = new Set(); pins.push(pt(view.to.la, view.to.lo, { i: 'pin' }));
    const o = view.k === 'ride' ? R.o : view.from && plans()[view.o], now = view.k === 'ride' ? phase()[1] : 0; busShow = () => 0;
    if (view.from && view.k !== 'ride') pins.push(pt(view.from.la, view.from.lo, { i: 'from' }));
    if (o) {
      let cur = [view.from.la, view.from.lo];
      const ds = new Map(), wk = b => { const [p, q] = walkPath(cur, b); walks.push(ln(p, { o: q })); };
      o.legs.forEach(l => {
        const a = D.stops[l.d.st[l.k]], b = D.stops[l.d.st[l.j]]; wk([a.la, a.lo]);
        lines.push(ln(ride(l), { c: col(l.d.r), o: 1, a: 1 })); l.d.st.slice(l.k, l.j + 1).forEach(i => only.add(i)); sel.push(a, b); ds.set(l.d, l.d.at[l.j]); cur = [b.la, b.lo];
        if (l.w.b) { const c = view.k === 'ride' && phase()[0] === 'ride' && l === o.legs[now] ? [] : coming(l), one = l === o.legs[now ?? 0]; if (one) busSel = l.w.b.p; mine.add(l.w.b.p); if (c.length > 1) comes.push(ln(c, { c: col(l.d.r), o: one ? 1 : .5 })); }
      });
      wk([view.to.la, view.to.lo]);
      busShow = b => ds.has(b.d) && b.at < ds.get(b.d) && !b.park ? (mine.has(b.p) || !mine.size ? 1 : .35) : 0;
    }
  }
  src('line', lines); src('come', comes); src('walk', walks); src('pins', pins); src('sel', sel.map(s => pt(s.la, s.lo, { i: s.i })));
  src('stops', D.stops.filter(s => s.on.length || only?.has(s.i)).filter(s => !only || only.has(s.i)).map(s => pt(s.la, s.lo, { i: s.i, o: dim.has(s.i) ? .35 : 1 })));
  drawMe(); paintBuses(performance.now());
}
const drawMe = () => src('me', me && inCity() ? [pt(me.la, me.lo)] : []);

// ---------- Живые автобусы ----------
async function poll() {
  if (DEMO) { if (document.hidden) return; mvT = R && R.x > 1 ? 1000 : 8000; placeBuses(simBuses()); moveBuses(); liveOk = true; pc = null; refresh(); if (view.k === 'route' && view.p || view.k === 'trip') draw(); return; }
  if (document.hidden) return;
  try {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 12000), r = await fetch(DEFAULT_LIVE + '/buses', { cache: 'no-store', signal: c.signal }), j = await r.json(); clearTimeout(t);
    if (!Array.isArray(j.buses)) throw 0;
    placeBuses(j.buses); moveBuses(); liveOk = true; fails = 0;
  } catch (e) { if (++fails >= 3) { buses = []; moveBuses(); liveOk = false; } }
  const n = buses.filter(b => !b.park).length, l = $('live');
  l.classList.toggle('on', liveOk === false || liveOk && !n);
  l.textContent = L(liveOk === false ? 'Нет связи с автобусами, показываю расписание' : 'Сейчас автобусы не ходят');
  pc = null; refresh();
  if (view.k === 'route' && view.p || view.k === 'trip') draw();
}

// ---------- Поиск ----------
let fromS = null, P = null, web = {}, webT = null, sel0 = null;
const loadP = () => P || (P = fetch('places.json?v=3.7-1022').then(r => r.json()).then(j => { buildIndex(j); if ($('search').classList.contains('on')) results(); }).catch(() => { P = null; }));
function openSearch(what) {
  // what: 'to' — куда, 'from' — откуда, 'Дом'/'Работа' — сохранить место
  fromS = null; sel0 = what; $('search').classList.add('on'); $('q').value = ''; $('q').placeholder = what === 'from' ? 'Откуда едем?' : what === 'to' ? 'Куда едем?' : what === 'me' ? 'Где ты сейчас?' : `${what}: адрес или место`;
  if (what === 'add') $('q').placeholder = 'Какое место добавить?';
  $('q').placeholder = L($('q').placeholder);
  $('q').focus(); loadP(); results();
}
function closeSearch() { $('search').classList.remove('on'); $('q').blur(); sel0 = null; }
const item = (ic, t, s, data, d = '', c = '') => `<button class="it" ${data}><span class="ic ${c}">${ic}</span><span class="i"><b>${t}</b>${s ? `<span class="s">${s}</span>` : ''}</span>${d ? `<span class="d">${d}</span>` : ''}</button>`;
let list = [];
const far = x => inCity() ? fmtD(dist(me.la, me.lo, x.la, x.lo)) : '';
const row = x => { list.push(x); const h = item(x.kind === 3 ? ICON.bus : x.kind === 1 ? ICON.road : x.lab != null ? iconOf({ label: x.lab, ic: x.ic }) : x.rec ? ICON.clock : ICON.pin, esc(x.lab || x.n), esc([x.lab ? x.n : '', x.kind === 1 ? 'улица' : x.kind === 2 && !x.cat ? 'дом' : x.cat, x.sub].filter(Boolean).join(' · ')), `data-r="${list.length - 1}"`, far(x), x.lab != null ? 'gold' : x.kind === 3 ? 'blue' : ''); 
  // Звёздочка в поиске: сохранить место, не открывая его. У остановок своя — на табло
  return sel0 === 'to' && !fromS && x.lab == null && x.kind !== 3 ? `<div class="rs">${h}<button class="sv${savedAt(x) >= 0 ? ' on' : ''}" data-sv="${list.length - 1}" aria-label="Сохранить место">${ICON.star}</button></div>` : h; };
function results() { results0(); tr($('res')); }
function results0() {
  const raw = $('q').value.trim(), el = $('res'); list = []; $('qx').classList.toggle('on', !!raw); el.scrollTop = 0;
  if (!raw) {
    let h = '';
    if (sel0 !== 'to' && sel0 !== 'me' && inCity()) h += item(ICON.me, 'Я здесь', '', 'data-here', '', 'blue');
    h += item(ICON.pin, 'Выбрать на карте', 'Нажми и подержи палец на нужном месте', 'data-onmap');
    if (sel0 === 'to') h += item(ICON.bus, 'Все маршруты', '', 'data-routes');
    if (sel0 === 'to' || sel0 === 'from') h += S.places.map(p => row({ ...toPoint(p), lab: p.label || '', ic: p.ic })).join('');
    if (S.recent.length) h += '<div class="lbl">Недавние</div>' + S.recent.map(p => row({ ...p, rec: 1 })).join('');
    return el.innerHTML = h;
  }
  const pt0 = fromLink(raw);
  if (pt0) return el.innerHTML = row({ ...pt0, n: 'Точка из ссылки', cat: 'нажми, чтобы выбрать' });
  if (/maps\.app\.goo\.gl|goo\.gl\/maps/.test(raw)) return el.innerHTML = '<div class="empty">В короткой ссылке Google нет адреса. Скопируй в Google Картах сам адрес или координаты и вставь сюда.</div>';
  let h = '';
  if (sel0 === 'to') { const q = raw.toUpperCase().replace(/^(№|МАРШРУТ|АВТОБУС)\s*/, '').replace(/А/g, 'A'); h += D.routes.filter(r => r.ref === q || q.length < 3 && r.ref.startsWith(q)).slice(0, 4).map(r => `<button class="it" data-route="${r.i}">${num(r)}<span class="i"><b>Маршрут ${esc(r.ref)}</b><span class="s">${r.dirs.map(d => esc(d.to)).join(' ↔ ')}</span></span></button>`).join(''); }
  if (!X) { el.innerHTML = h + '<div class="empty">Загружаю адреса…</div>'; return; }
  const c = inCity() ? me : { la: 41.645, lo: 41.635 }, l = find(raw, c, 24), weak = !l.length || l[0].score > 1 || l[0].near;
  h += l.map(row).join('');
  // Своё не нашлось или нашлось неточно — спрашиваем OpenStreetMap в интернете
  if (raw.length > 3 && weak) {
    if (web[raw]) { const w = web[raw].filter(x => !l.some(y => dist(x.la, x.lo, y.la, y.lo) < 40)); if (w.length) h += '<div class="lbl">Из интернета</div>' + w.map(row).join(''); }
    else if (navigator.onLine) { clearTimeout(webT); webT = setTimeout(() => online(raw), 800); if (!l.length) h += '<div class="empty">Ищу…</div>'; }
  }
  el.innerHTML = h || '<div class="empty">Ничего не нашлось. Попробуй только улицу и дом или выбери точку на карте: нажми и подержи палец.</div>';
}
function online(q) {
  if (web[q]) return;
  fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&accept-language=ru&bounded=1&viewbox=41.50,41.78,41.86,41.50&q=${encodeURIComponent(q)}`).then(r => r.json())
    .then(j => { web[q] = j.map(x => ({ n: x.name || x.display_name.split(',').slice(0, 2).join(','), sub: x.display_name.split(',').slice(1, 3).join(',').trim(), la: +x.lat, lo: +x.lon, kind: 0 })); }).catch(() => { web[q] = []; })
    .then(() => { if ($('q').value.trim() === q) results(); });
}
function choose(x) {
  const p = { n: x.n, la: x.la, lo: x.lo, ...(x.lab ? { label: x.lab } : {}), ...(x.cat ? { cat: x.cat } : {}), ...(x.stop != null ? { stop: x.stop } : {}) }, what = sel0, fs = fromS;
  if (x.lab == null && x.n !== 'Я здесь') { S.recent = [{ n: x.n, la: x.la, lo: x.lo, sub: x.sub || '', cat: x.cat || '', kind: x.kind ?? 0, ...(x.stop != null ? { k3: D.stops[x.stop].k } : {}) }, ...S.recent.filter(r => !same(r, x))].slice(0, 8); save(); }
  closeSearch();
  if (what === 'me') { S.me = { n: p.n, la: p.la, lo: p.lo }; save(); return locate(true); }
  if (what === 'Дом' || what === 'Работа') { setLabel(p, what); return closeV(); }
  if (what === 'add') return editPlace({ ...p, cat: x.cat });
  if (what === 'chaddr') { view.p = p; return render(); }
  // Остановку из поиска открываем табло: с него одна кнопка до поездки
  if (what === 'to' && x.stop != null && view.k !== 'trip' && !fs) return go({ k: 'stop', s: x.stop });
  if (view.k === 'trip') { view = { ...view, [what]: p, o: 0, id: Math.random(), save: 0 }; return open(); }
  if (what === 'from') return;
  if (fs) return trip(p, fs);
  trip(p);
}
const here = () => inCity() ? { n: 'Я здесь', la: me.la, lo: me.lo } : null;
function trip(to, from = here()) { seen(to); go({ k: 'trip', from, to, o: 0, id: Math.random() }); }

// ---------- Где я ----------
let first = true;
const trText2 = t => S.lang === 'uk' ? trText(t) : t;
window.addEventListener('hashchange', () => D && fromHash());
function locate(fly) {
  if (DEMO) {
    if (R) return;
    const m = S.me || DEMO_ME, was = me; me = { la: m.la, lo: m.lo }; $('demo').textContent = trText2(`Ты здесь: ${m.n}`); drawMe();
    if (ready && (fly || !was && view.k === 'home')) map.easeTo({ center: [me.lo, me.la], zoom: Math.max(map.getZoom(), fly ? 16 : 15), offset: [0, -padBottom() / 2 + 20], duration: 700 });
    if (view.k === 'trip' && view.from?.n === 'Я здесь' && dist(view.from.la, view.from.lo, me.la, me.lo) > 5) { view.from = here(); view.o = 0; pc = null; open(); }
    return refresh();
  }
  if (!navigator.geolocation) return fly && toast('Телефон не даёт геопозицию');
  navigator.geolocation.getCurrentPosition(p => {
    me = { la: p.coords.latitude, lo: p.coords.longitude };
    drawMe();
    if (fly && !inCity()) toast('Ты сейчас не в Батуми');
    else if (ready && inCity() && (fly || first && view.k === 'home')) map.easeTo({ center: [me.lo, me.la], zoom: Math.max(map.getZoom(), fly ? 16 : 15), offset: [0, -padBottom() / 2 + 20], duration: 700 });
    first = false;
    // Поехал дальше — «Я здесь» идёт за мной
    if (view.k === 'trip' && inCity()) { if (!view.from) { view.from = here(); open(); } else if (view.from.n === 'Я здесь' && dist(view.from.la, view.from.lo, me.la, me.lo) > 60) { view.from = here(); pc = null; draw(); } }
    refresh();
  }, () => fly && toast('Нет доступа к геопозиции. Включи её для Safari в настройках iPhone'), { enableHighAccuracy: true, maximumAge: 15000, timeout: 15000 });
}

// ---------- Нажатия ----------
let tapT = null;
onPick = (k, v) => {
  // В пути случайное нажатие на карту не должно обрывать поездку
  if (R) return;
  clearTimeout(tapT); const twice = tapT; tapT = null;
  if (typing()) return document.activeElement.blur();
  // Списки и настройки закрывает нажатие в любом месте карты; остановку, маршрут и поездку — в пустом
  const list = ['routes', 'set', 'edit'].includes(view.k), empty = k === 'none' || k === 'place' && view.k !== 'home' && !(view.k === 'trip' && !view.from);
  if (mapPick && view.k !== 'home' && (list || empty)) return toast('Нажми и подержи палец на карте');
  if (list) return closeV();
  if (empty) {
    // Двойное нажатие — это приближение карты, а не закрытие
    if (view.k !== 'home' && !twice) tapT = setTimeout(() => { tapT = null; if (!R) closeV(); }, 320);
    return;
  }
  if (k === 'bus') { const b = buses.find(x => x.p === v); if (b) { const r = { k: 'route', r: b.r.i, d: b.d.i, p: b.p }; go(r, !(view.k === 'route' && view.r === b.r.i)); } }
  if (k === 'stop') { if (!(view.k === 'stop' && view.s === v)) go({ k: 'stop', s: v }, view.k !== 'stop'); }
  if (k === 'place') { if (view.k === 'trip' && !view.from) { view.from = v; return open(); } trip(v); }
};
let mapPick = null;
onPoint = (la, lo) => {
  if (R) return;
  if (navigator.vibrate) navigator.vibrate(10);
  const p = { n: 'Точка на карте', la, lo };
  // Подпись — ближайший дом из справочника
  if (X) { const h = X.items.reduce((a, x) => { if (x.kind !== 2) return a; const m = dist(la, lo, x.la, x.lo); return m < a[1] ? [x, m] : a; }, [null, 60]); if (h[0]) p.n = h[0].n; }
  const w = mapPick; mapPick = null;
  if (w === 'me') { S.me = p; save(); return locate(true); }
  if (w === 'Дом' || w === 'Работа') { setLabel(p, w); return closeV(); }
  if (w === 'add') return editPlace(p);
  if (w === 'chaddr' && view.k === 'edit') { view.p = p; setDet('mid'); return render(); }
  if (view.k === 'trip' && (w === 'from' || !view.from)) { view = { ...view, from: p, o: 0, id: Math.random() }; return open(); }
  if (view.k === 'trip' && w === 'to') { view = { ...view, to: p, o: 0, id: Math.random() }; return open(); }
  trip(p);
};
document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return; const a = t.dataset, has = k => k in a;
  if (moved) return;
  if (t.id === 'demo') return openSearch('me');
  if (t.id === 'meBtn') return locate(true);
  if (t.id === 'qc') return closeSearch();
  if (t.id === 'qx') { $('q').value = ''; $('q').focus(); return results(); }
  if (has('r')) return choose(list[+a.r]);
  if (has('here')) return choose({ ...here(), lab: null, kind: 0 });
  if (has('onmap')) { mapPick = sel0; closeSearch(); setDet('min'); return toast('Нажми и подержи палец на карте'); }
  if (has('find')) return openSearch('to');
  if (has('set')) return openSearch(a.set);
  if (has('pick')) return openSearch(a.pick);
  if (has('settings')) return go({ k: 'set' });
  if (has('back')) return goBack();
  if (has('x')) return closeV();
  if (has('tile')) { const on = !tileOn(a.tile); S.tiles = { ...S.tiles, [a.tile]: on }; save(); return render(); }
  if (has('add')) return openSearch('add');
  if (has('routes')) { closeSearch(); return go({ k: 'routes' }); }
  if (has('often')) { quickSave(often()); return render(); }
  if (has('nooften')) { often().no = 1; save(); return render(); }
  if (has('edit')) return editPlace(toPoint(S.places[+a.edit]), +a.edit);
  if (has('off')) { const p = S.places[+a.off]; p.off = p.off ? 0 : 1; save(); return render(); }
  if (has('kind')) return pickKind(a.kind);
  if (has('chaddr')) return openSearch('chaddr');
  if (has('up')) { const i = view.old, [p] = S.places.splice(i, 1); S.places.splice(i - 1, 0, p); view.old--; save(); toast('Сохранено'); return render(); }
  if (has('lang')) { S.lang = a.lang; save(); $('hd')._h = $('body')._h = null; locate(); return render(); }
  if (has('pref')) { S.pref = { ...S.pref, [a.pref]: S.pref?.[a.pref] ? 0 : 1 }; save(); view.o = 0; pc = null; for (const k in quick) delete quick[k]; render(); draw(); return aim(); }
  if (has('tog')) return setDet(det === 'min' ? 'mid' : 'min');
  if (has('share')) return share(+a.share);
  if (has('ride')) return startRide();
  if (has('next')) return next();
  if (has('fast')) { R.x = R.x > 1 ? 1 : 15; poll(); return render(); }
  if (has('go')) { const p = S.places[+a.go]; return trip({ ...toPoint(p), label: p.label }); }
  if (has('route')) {
    if ($('search').classList.contains('on')) closeSearch();
    const r = D.routes[+a.route]; let d = has('dir') ? +a.dir : 0;
    // Направление не выбрано — то, где сейчас больше автобусов
    if (!has('dir') && r.dirs.length > 1) { const n = r.dirs.map(x => buses.filter(b => b.d === x && !b.park).length); d = n[1] > n[0] ? 1 : 0; }
    return go({ k: 'route', r: r.i, d, hi: has('hi') ? +a.hi : null });
  }
  if (has('swap')) { if (+a.swap === view.d) return; view = { k: 'route', r: view.r, d: +a.swap }; return open(); }
  if (has('bus')) { view.p = view.p === a.bus ? null : a.bus; render(); draw(); const b = selBus(); if (b) show(b.la, b.lo, 14); return; }
  if (has('stop')) return go({ k: 'stop', s: +a.stop });
  if (has('opp')) { view = { k: 'stop', s: +a.opp }; return open(); }
  if (has('fav')) { const k = D.stops[view.s].k, i = S.fav.indexOf(k); if (i < 0) S.fav.push(k); else S.fav.splice(i, 1); save(); toast(i < 0 ? 'В избранном' : 'Убрал из избранного'); return render(); }
  if (has('tostop')) { const s = D.stops[view.s]; return trip({ n: s.n, la: s.la, lo: s.lo, stop: s.i }); }
  if (has('fromstop')) { const s = D.stops[view.s], h = place('Дом'), f = { n: s.n, la: s.la, lo: s.lo, stop: s.i }; if (h) return trip({ ...toPoint(h), label: 'Дом' }, f); openSearch('to'); fromS = f; return; }
  if (has('rev')) { if (!view.from) return; const { from, to } = view; view = { ...view, from: { ...to, n: to.label || to.n }, to: from, o: 0, id: Math.random() }; return open(); }
  if (has('now')) { delete view.at; view.o = 0; pc = null; return open(); }
  if (has('op')) { view.o = +a.op; view.via = null; render(); draw(); return aim(); }
  if (has('via')) { view.via = view.via === +a.via ? null : +a.via; return render(); }
  if (has('sv')) { const x = list[+a.sv], i = savedAt(x); if (i >= 0) { closeSearch(); return editPlace(toPoint(S.places[i]), i); } quickSave(x); t.classList.add('on'); return refresh(); }
  if (has('star')) { const i = savedAt(view.to); if (i >= 0) return editPlace(toPoint(S.places[i]), i); quickSave(view.to); return render(); }
  if (has('own')) { $('own').blur(); return savePlace(); }
  if (has('unsave')) { S.places.splice(view.old, 1); save(); toast('Убрал'); return back.length ? goBack() : closeV(); }
  if (t.id === 'bk') { const s = JSON.stringify({ v3: 1, lang: S.lang, fav: S.fav, places: S.places, tiles: S.tiles }); $('bkt').value = s; try { navigator.clipboard.writeText(s).then(() => toast('Скопировано'), () => {}); } catch (x) {} return; }
  if (t.id === 'rs') { try { const j = JSON.parse($('bkt').value); S.fav = j.fav || []; S.places = j.places || []; S.v3 = j.v3; S.tiles = j.tiles; migrate(); save(); toast('Восстановлено'); } catch (x) { toast('Это не похоже на копию'); } return; }
});
$('q').addEventListener('input', () => { clearTimeout(results.t); results.t = setTimeout(results, 90); });
$('q').addEventListener('keydown', e => { if (e.key === 'Enter') { const b = $('res').querySelector('[data-r]'); if (b && $('q').value.trim()) choose(list[0]); else $('q').blur(); } });
document.addEventListener('input', e => { if (e.target.id === 'own') view.name = e.target.value; });
document.addEventListener('change', e => {
  if (e.target.id === 'at' && e.target.value) { const [h, m] = e.target.value.split(':'); view.at = +h * 60 + +m; view.o = 0; pc = null; e.target.blur(); open(); }
});

// ---------- Палец на панели ----------
// Вверх и вниз — высота панели, в сторону — закрыть. Ленты мест листаются сами
let drag = null, moved = false;
const sh = $('sheet');
sh.addEventListener('touchstart', e => {
  const t = e.touches[0]; moved = false;
  drag = { x: t.clientX, y: t.clientY, h: sh.offsetHeight, hs: !!e.target.closest('.hs'), hd: !e.target.closest('#body'), inp: e.target.tagName === 'INPUT', t: Date.now(), top: $('body').scrollTop <= 0, z: sizes() };
}, { passive: true });
sh.addEventListener('touchmove', e => {
  if (!drag || drag.off) return;
  const t = e.touches[0], dx = t.clientX - drag.x, dy = t.clientY - drag.y;
  if (!drag.ax) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
    drag.ax = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    const up = dy < 0;
    // Список прокручивается сам; панель тянем за шапку, вниз от верха списка и вверх, пока она не раскрыта
    if (view.k === 'home' || drag.ax === 'x' && (drag.hs || drag.inp || view.k === 'ride') || drag.ax === 'y' && !drag.hd && (up ? drag.h >= drag.z.full - 2 : !drag.top)) { drag.off = 1; return; }
    moved = true; sh.classList.add('drag'); $('body').style.opacity = '';
  }
  e.preventDefault(); drag.dx = dx; drag.dy = dy;
  if (drag.ax === 'x') { sh.style.transform = `translateX(${dx}px)`; sh.style.opacity = 1 - Math.min(.5, Math.abs(dx) / 600); }
  else { let h = drag.h - dy; if (h > drag.z.full) h = drag.z.full + (h - drag.z.full) * .2; if (h < drag.z.min) h = drag.z.min - (drag.z.min - h) * .4; sh.style.height = h + 'px'; }
}, { passive: false });
function endDrag() {
  const g = drag; drag = null; if (!g || !g.ax || g.off) return;
  setTimeout(() => { moved = false; }, 60);
  sh.classList.remove('drag');
  if (g.ax === 'x') {
    if (Math.abs(g.dx) > 80) {
      sh.style.transform = `translateX(${g.dx > 0 ? 110 : -110}%)`; sh.style.opacity = 0;
      return setTimeout(() => { sh.classList.add('drag'); sh.style.transform = ''; sh.style.opacity = ''; g.dx > 0 && back.length ? goBack() : closeV(); requestAnimationFrame(() => requestAnimationFrame(() => sh.classList.remove('drag'))); }, 200);
    }
    sh.style.transform = ''; sh.style.opacity = ''; return;
  }
  const h = g.h - g.dy, z = sizes(), v = g.dy / Math.max(1, Date.now() - g.t), ord = ['min', 'mid', 'full'];
  // Быстрый взмах — на ступень дальше, медленно — к ближайшей высоте
  let d = ord.reduce((a, k) => Math.abs(z[k] - h) < Math.abs(z[a] - h) ? k : a, 'mid');
  if (Math.abs(v) > .45) { const lst = ord.filter(k => v > 0 ? z[k] < g.h - 4 : z[k] > g.h + 4); d = v > 0 ? lst[lst.length - 1] || 'min' : lst[0] || 'full'; }
  // Опущенная до конца панель закрывается; поездка и маршрут сначала сворачиваются, чтобы видеть карту
  if (d === 'min' && g.dy > 0 && view.k !== 'ride' && (!['trip', 'route'].includes(view.k) || g.h <= z.min + 4)) return closeV();
  setDet(d);
}
sh.addEventListener('touchend', endDrag); sh.addEventListener('touchcancel', endDrag);
// Поиск закрывается свайпом в сторону или вниз от верха списка
let sd = null;
$('search').addEventListener('touchstart', e => { const t = e.touches[0]; sd = { x: t.clientX, y: t.clientY, top: $('res').scrollTop <= 0 }; }, { passive: true });
$('search').addEventListener('touchend', e => { if (!sd) return; const t = e.changedTouches[0], dx = t.clientX - sd.x, dy = t.clientY - sd.y; if (Math.abs(dx) > 90 && Math.abs(dy) < 60 || sd.top && dy > 130 && Math.abs(dx) < 70) closeSearch(); sd = null; });
$('res').addEventListener('scroll', () => { if ($('res').scrollTop > 20 && document.activeElement === $('q')) $('q').blur(); });
window.addEventListener('resize', () => { if (D && !typing()) setDet(det); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { poll(); locate(); } });

let onReady = () => { draw(); moveBuses(); loop(0); if (view.k !== 'home') aim(); };
fetch('data.json?v=3.7-1022').then(r => r.json()).then(d => {
  prepare(d); migrate();
  // Ночью автобусов нет — на тренировке часы тогда идут с 13:00
  if (DEMO) { sim = 1; $('demo').hidden = false; const n = nowMin(); if (n < 450 || n > 1200) shift = 780 - n; }
  S.recent.forEach(r => { if (r.k3 && D.byKey[r.k3]) r.stop = D.byKey[r.k3].i; else if (r.kind === 3) r.kind = 0; });
  render(); initMap(S.last && dist(S.last.la, S.last.lo, 41.64, 41.65) < 45000 ? S.last : { la: 41.6455, lo: 41.638 }, 14.2); locate(); poll(); fromHash();
  setInterval(poll, 8000); setInterval(refresh, 20000); setInterval(() => { if (!document.hidden) locate(); }, 30000);
  setTimeout(loadP, 1500);
});
if ((!PREVIEW || DEMO) && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
