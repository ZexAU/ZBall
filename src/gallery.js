// gallery.js: My Player, the player gallery (docs/menu-spec-players.md). A strip of players drawn with the game's own skeleton rig
// (skelPose in src/skeleton.js, projected flat) standing on a court floor, the focused one always in the middle. L2 / R2 (Q / E) switch
// collection: Play Now, MyZBall, ZBall defaults, Ranked ladder (placeholder). Cross opens Details (category sections, ratings as bars with an
// average-for-position tick; in MyZBall the same screen edits). Options (O) opens the actions menu.
//
// DATA. A stored player is { id, name, colour, b } where b is the BUILD_KEYS values (src/ratings.js). Defaults are PLAYER_PRESETS and are read
// only. GP.playNow is THE Quick Game player list (src/menuplay.js reads it through gpPlayNow). Everything is saved to localStorage
// ('zball.gallery'). Ratings are read and written by loading a build into P for a moment (withBuild), so the budget code stays the one
// source of truth. Loaded after src/menuplay.js; src/menu.js only calls galleryOpen() and checks galleryView.open.
'use strict';

const GP_KEY = 'zball.gallery';
const GP_COLOURS = ['#ff7a2f', '#4aa8ff', '#ffd23f', '#6fdc8c', '#c28bff', '#ff6f91', '#5fe0d0', '#e8e2d0'];
const galleryView = { open: false };

// ---- data ----
const gpFull = b => { const o = {}; for (const k of BUILD_KEYS) o[k] = b[k] != null ? b[k] : DEFAULTS[k]; if (b.decel == null && b.accel != null) o.decel = Math.round(b.accel * DEFAULTS.decel / DEFAULTS.accel); return o; };
const gpDefaults = () => Object.keys(PLAYER_PRESETS).map((k, i) => ({ id: k, name: PLAYER_PRESETS[k].label, colour: GP_COLOURS[(i + 1) % GP_COLOURS.length], b: gpFull(PLAYER_PRESETS[k]), def: true }));
let GP = (() => {
  try { const s = JSON.parse(localStorage.getItem(GP_KEY) || 'null'); if (s && s.v === 1) return s; } catch (e) {}
  let mine = null; try { mine = JSON.parse(localStorage.getItem('zball.myPlayer') || 'null'); } catch (e) {}
  const b = mine || (playerPresetNow() === 'custom' ? buildSnap() : PLAYER_PRESETS.balanced);
  return { v: 1, mine: [{ id: 'mine', name: 'My Player', colour: GP_COLOURS[0], b: gpFull(b) }], playNow: ['mine', ...Object.keys(PLAYER_PRESETS)], fav: [] };
})();
const gpSave = () => { try { localStorage.setItem(GP_KEY, JSON.stringify(GP)); } catch (e) {} };
const gpAll = () => [...GP.mine.map(p => ({ ...p, own: true })), ...gpDefaults()];
const gpGet = id => gpAll().find(p => p.id === id) || null;
// WHO YOU ARE PLAYING AS (M144): the gallery player in your seat, and whether you have changed a default since (then your seat keeps the change).
// A change in My ratings while you play is yours: it goes to that player if it is one of your own, only what you changed, at once.
const MY = { id: (gpAll().find(p => BUILD_KEYS.every(k => Math.abs(P[k] - p.b[k]) < 1e-6)) || { id: null }).id, now: false };
function myTweak(was) {
  if (watch.on) return;
  const keys = BUILD_KEYS.filter(k => P[k] !== was[k]), mine = GP.mine.find(p => p.id === MY.id);
  if (!keys.length) return;
  if (mine && !MY.now) { for (const k of keys) mine.b[k] = P[k]; gpSave(); } else MY.now = true;
}
function myPreset(k) { if (!watch.on) { MY.id = k; MY.now = !gpPlayNow().includes(k); } }
const gpPlayNow = () => { const l = GP.playNow.filter(id => gpGet(id)); return l.length ? l : [gpAll()[0].id]; };
const gpFav = id => GP.fav.includes(id);
const gpOrder = list => [...list.filter(p => gpFav(p.id)), ...list.filter(p => !gpFav(p.id))];
const GP_TABS = [{ key: 'now', label: 'Play Now' }, { key: 'mine', label: 'MyZBall' }, { key: 'defaults', label: 'ZBall defaults' }, { key: 'ladder', label: 'Ranked ladder' }];
const gpList = key => gpOrder(key === 'now' ? gpPlayNow().map(gpGet) : key === 'mine' ? GP.mine.map(p => ({ ...p, own: true })) : key === 'defaults' ? gpDefaults() : []);

// load a build into P, run fn, put P back
function withBuild(b, fn) { const was = pickBuild(); try { for (const k of BUILD_KEYS) P[k] = b[k]; return fn(); } finally { Object.assign(P, was); } }
const gpPos = b => b.plHeight < 1.93 ? 'Guard' : b.plHeight < 2.03 ? 'Wing' : 'Big';
const GP_ATH = ['speed', 'quick', 'vertical', 'strength'];
const GP_SUMMARY = [['SHT', 'shooting'], ['FIN', 'finishing'], ['PLY', 'playmaking'], ['DEF', 'defence'], ['ATH', 'physicals']];
function gpInfo(b) {
  return withBuild(b, () => {
    const o = buildOverall(), face = {}; for (const id in RATINGS) face[id] = Math.round(ratingOf(id));
    const avg = ids => Math.round(ids.reduce((s, id) => s + face[id], 0) / ids.length), sum = {};
    for (const c of RATING_CATS) sum[c.key] = avg(c.key === 'physicals' ? GP_ATH : c.subs.flatMap(s => s.ids));
    const text = {}; for (const id in RATINGS) { const R = RATINGS[id]; text[id] = id === 'height' ? P.plHeight.toFixed(2) + ' m' : id === 'wingspan' ? P.plWingspan.toFixed(2) + ' m' : id === 'weight' ? Math.round(P.plWeight) + ' kg' : R.face ? R.face() : String(face[id]); }
    return { overall: o.overall, face, sum, text, special: buildCapOn() && o.exact > P.buildCap + 0.5, pos: gpPos(b) };
  });
}
// PLACEHOLDER averages for a position (spec section 5): replaced by measured data later
const GP_AVG = { Guard: { three: 72, mid: 70, free: 74, close: 62, dunk: 45, handle: 78, block: 35, perim: 66, rebound: 42, speed: 78, quick: 78, vertical: 65, strength: 45 },
  Wing: { three: 66, mid: 66, free: 70, close: 68, dunk: 62, handle: 62, block: 50, perim: 60, rebound: 55, speed: 70, quick: 68, vertical: 70, strength: 58 },
  Big: { three: 40, mid: 52, free: 58, close: 78, dunk: 78, handle: 42, block: 74, perim: 42, rebound: 74, speed: 58, quick: 52, vertical: 66, strength: 78 } };
const gpAvg = (pos, id) => GP_AVG[pos][id] != null ? GP_AVG[pos][id] : 55;
// change one rating of a build by dir (+1 / -1); the cap stays soft
function gpAdjust(b, id, dir) {
  withBuild(b, () => {
    if (id === 'height') { P.plHeight = +Math.max(P.heightMin, Math.min(P.heightMax, P.plHeight + 0.01 * dir)).toFixed(2); ratingsClampToBody(); }
    else if (id === 'wingspan') P.plWingspan = +Math.max(1.70, Math.min(2.50, P.plWingspan + 0.01 * dir)).toFixed(2);
    else if (id === 'weight') P.plWeight = Math.max(70, Math.min(150, Math.round(P.plWeight) + dir));
    else ratingSetRaw(id, Math.max(0, Math.min(99, Math.round(ratingOf(id)) + dir)));
    for (const k of BUILD_KEYS) b[k] = P[k];
  });
}
const gpNewId = () => 'u' + Date.now().toString(36) + Math.floor(Math.random() * 1e3).toString(36);
function gpDuplicate(p) {
  const n = { id: gpNewId(), name: p.name + (p.def ? '' : ' copy'), colour: p.colour, b: { ...p.b } };
  GP.mine.push(n); gpSave(); return n;
}

// ---- drawing: the game's rig, projected flat ----
function gpDraw(cv, p, px) {
  const b = p.b, H = b.plHeight, W = b.plWingspan, dpr = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
  if (cv.width !== w * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
  const { J, k } = skelPose({ x: 0, feetY: 0, z: 0, yaw: 0, H, W, vx: 0, vz: 0, air: false, crouch: 0, gait: 0, hands: { L: null, R: null }, anim: null });
  const cam = -0.55, cs = Math.cos(cam), sn = Math.sin(cam), floor = h - 22, S = px;
  const pr = v => ({ x: w / 2 + (v.x * cs + v.z * sn) * S, y: floor - v.y * S + (-v.x * sn + v.z * cs) * S * 0.3 });
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(w / 2, floor + 3, 0.55 * S, 0.14 * S, 0, 0, 7); g.fill();
  g.lineCap = 'round'; g.strokeStyle = p.colour; g.lineWidth = Math.max(4, 0.045 * S);
  for (const [a, c] of SKEL_BONES) { const A = pr(J[a]), B = pr(J[c]); g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.stroke(); }
  g.fillStyle = '#fbf7ef'; for (const n of SKEL_JOINTS) { const q = pr(J[n]); g.beginPath(); g.arc(q.x, q.y, Math.max(3, 0.03 * S), 0, 7); g.fill(); }
  const hd = pr(J.head); g.fillStyle = p.colour; g.beginPath(); g.arc(hd.x, hd.y, k.headR * S, 0, 7); g.fill();
  const ns = pr(J.nose); g.fillStyle = '#fbf7ef'; g.beginPath(); g.arc(ns.x, ns.y, Math.max(2, 0.02 * S), 0, 7); g.fill();
}

// ---- the screen ----
const GV = (() => {
  const el = document.createElement('div'); el.id = 'gal'; el.style.display = 'none'; document.body.appendChild(el);
  const S = { tab: 0, idx: 0, pin: null, view: 'strip', det: null, act: null, toastT: 0 };
  let infos = {}, raf = 0, prev = [], held = { dir: 0, next: 0 };
  const info = p => { const key = p.id + JSON.stringify(p.b); return infos[key] || (infos[key] = gpInfo(p.b)); };
  const tabKey = () => GP_TABS[S.tab].key;
  const items = () => { const l = gpList(tabKey()); return tabKey() === 'mine' ? [...l, { create: true }] : l; };
  const cur = () => { const l = items(); S.idx = Math.max(0, Math.min(l.length - 1, S.idx)); return l[S.idx] || null; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const say = m => { if (typeof toast === 'function') toast(m); };

  function render() {
    const l = items(), p = cur(), tabs = GP_TABS.map((t, i) => '<button type="button" data-tab="' + i + '" class="' + (i === S.tab ? 'on' : '') + '">' + t.label + '</button>').join('');
    let h = '<div class="gal-top"><i>L2</i><nav>' + tabs + '</nav><i>R2</i></div><div class="gal-floor"></div><div class="gal-spot"></div>';
    if (tabKey() === 'ladder') h += '<div class="gal-empty"><b>Coming later</b><small>Players that earn a ladder place will stand here.</small></div>';
    else h += '<div class="gal-strip" style="--cw:27vh;--gap:3.5vh"><div class="gal-track">' + l.map((q, i) => {
      if (q.create) return '<div class="gal-card create' + (i === S.idx ? ' foc' : '') + '" data-i="' + i + '"><div class="plus">+</div><b>Create player</b></div>';
      const f = info(q), badges = (gpFav(q.id) ? '<u title="Favourite">★</u>' : '') + (f.special ? '<u class="sp">Special</u>' : '') + (S.pin === q.id ? '<u class="pin">Compare</u>' : '') + (tabKey() !== 'now' && GP.playNow.includes(q.id) ? '<u>Play Now</u>' : '');
      return '<div class="gal-card' + (i === S.idx ? ' foc' : '') + '" data-i="' + i + '"><div class="bd">' + badges + '</div><canvas data-c="' + i + '"></canvas><div class="nm">' + esc(q.name) + '</div><div class="ov">' + f.overall + '</div>' +
        '<div class="sum">' + GP_SUMMARY.map(([a, c]) => '<span><small>' + a + '</small>' + f.sum[c] + '</span>').join('') + '</div></div>';
    }).join('') + '</div></div>';
    if (p && !p.create && S.view === 'strip') h += '<div class="gal-help">' + (p.def ? 'A default: duplicate it to make your own. ' : '') + 'Cross for details, Options for actions.</div>';
    h += S.view === 'details' ? detailsHtml() : S.view === 'actions' ? actionsHtml() : '';
    el.innerHTML = h;
    const track = el.querySelector('.gal-track');
    if (track) { const cw = innerHeight * 0.27, gap = innerHeight * 0.035, vw = innerWidth; track.style.transform = 'translateX(' + Math.round(vw / 2 - (S.idx * (cw + gap) + cw / 2)) + 'px)'; }
    el.querySelectorAll('canvas[data-c]').forEach(c => { const q = l[+c.dataset.c]; gpDraw(c, q, Math.min(420, (c.clientHeight - 30) / 2.45)); });
    const dc = el.querySelector('canvas[data-d]'); if (dc && S.det) gpDraw(dc, S.det.p, Math.min(120, (dc.clientHeight - 30) / 2.45));
    bind();
  }

  // ---- details / edit ----
  const SECTIONS = () => [{ key: 'overview', label: 'Overview' }, ...RATING_CATS.map(c => ({ key: c.key, label: c.label, cat: c })), { key: 'played', label: 'Played with this player' }];
  function openDetails(p, edit) { S.det = { p: edit ? GP.mine.find(x => x.id === p.id) || p : p, sec: 0, row: 0, col: 0, edit: !!edit, create: false }; S.view = 'details'; render(); }
  const detRows = () => {
    const d = S.det, sec = SECTIONS()[d.sec];
    if (sec.key === 'overview') return d.edit ? [{ kind: 'name' }, ...(d.create ? [{ kind: 'tpl' }] : []), { kind: 'colour' }] : [];
    if (sec.cat) return sec.cat.subs.flatMap(s => [...(s.label ? [{ kind: 'head', label: s.label }] : []), ...s.ids.map(id => ({ kind: 'rating', id }))]);
    return [];
  };
  const editableRows = () => detRows().map((r, i) => ({ r, i })).filter(x => x.r.kind !== 'head');
  function detailsHtml() {
    const d = S.det, p = d.p, f = gpInfo(p.b), secs = SECTIONS(), sec = secs[d.sec], pin = S.pin && S.pin !== p.id ? gpGet(S.pin) : null, pf = pin ? gpInfo(pin.b) : null;
    const left = secs.map((s, i) => '<li data-sec="' + i + '" class="' + (i === d.sec ? 'sel' : '') + '">' + s.label + '</li>').join('');
    let right = '';
    const bar = id => {
      const R = RATINGS[id], v = f.face[id], avg = gpAvg(f.pos, id), diff = pf ? v - pf.face[id] : null;
      return '<div class="bar"><span class="lb">' + R.label + '</span><span class="tr"><i style="width:' + v + '%"></i><em style="left:' + avg + '%" title="Average ' + f.pos + ' (placeholder)"></em>' + (pf ? '<s style="left:' + pf.face[id] + '%"></s>' : '') + '</span><b>' + f.text[id] + (diff != null ? ' <small class="' + (diff > 0 ? 'up' : diff < 0 ? 'dn' : '') + '">' + (diff > 0 ? '+' : '') + diff + '</small>' : '') + '</b></div>';
    };
    if (sec.key === 'overview') {
      right = '<h3>' + esc(p.name) + '</h3><div class="ovr"><b>' + f.overall + '</b><span>/ ' + P.buildCap + ' cap' + (f.special ? ' · Special' : '') + '</span></div>' +
        RATING_CATS.map(c => '<div class="bar"><span class="lb">' + c.label + '</span><span class="tr"><i style="width:' + f.sum[c.key] + '%"></i></span><b>' + f.sum[c.key] + (pf ? ' <small class="' + (f.sum[c.key] > pf.sum[c.key] ? 'up' : 'dn') + '">' + (f.sum[c.key] - pf.sum[c.key] > 0 ? '+' : '') + (f.sum[c.key] - pf.sum[c.key]) + '</small>' : '') + '</b></div>').join('') +
        '<p class="note">' + f.pos + ' · ' + p.b.plHeight.toFixed(2) + ' m, ' + Math.round(p.b.plWeight) + ' kg, wingspan ' + p.b.plWingspan.toFixed(2) + ' m</p>';
      if (d.edit) right += '<div class="rows">' + detRows().map((r, i) => { const on = d.col === 1 && editableRows()[d.row] && editableRows()[d.row].i === i;
        if (r.kind === 'name') return '<div class="row' + (on ? ' sel' : '') + '" data-row="' + i + '"><span>Name</span><input value="' + esc(p.name) + '" maxlength="18"></div>';
        if (r.kind === 'tpl') return '<div class="row' + (on ? ' sel' : '') + '" data-row="' + i + '"><span>Template</span><b>‹ ' + esc(gpGet(d.tpl).name) + ' ›</b></div>';
        return '<div class="row' + (on ? ' sel' : '') + '" data-row="' + i + '"><span>Colour</span><b>‹ <i class="sw" style="background:' + p.colour + '"></i> ›</b></div>'; }).join('') + '</div>';
    } else if (sec.cat) {
      right = '<h3>' + sec.label + '</h3><p class="note">' + sec.cat.desc + '</p>' + detRows().map((r, i) => r.kind === 'head' ? '<h4>' + r.label + '</h4>' :
        '<div class="rw' + (d.edit && d.col === 1 && editableRows()[d.row] && editableRows()[d.row].i === i ? ' sel' : '') + '" data-row="' + i + '">' + (d.edit ? '<a class="st" data-step="-1">‹</a>' : '') + bar(r.id) + (d.edit ? '<a class="st" data-step="1">›</a>' : '') + '</div>').join('') +
        '<p class="legend"><em></em> average ' + f.pos + ' (placeholder)' + (pf ? ' · <s></s> ' + esc(pin.name) : '') + '</p>';
    } else right = '<h3>Played with this player</h3><p class="note">Recorded games and make rates will show here. Coming soon.</p>';
    return '<div class="gal-panel"><aside><canvas data-d="1"></canvas><div class="nm">' + esc(p.name) + '</div><ul>' + left + '</ul></aside><section>' + right + '</section></div>';
  }
  function detKey(k) {
    const d = S.det, secs = SECTIONS(), rows = editableRows(), sec = secs[d.sec];
    if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
    if (k === 'back') { if (d.edit && d.col === 1) { d.col = 0; return render(); } if (d.create && d.edit) { /* keep the new player */ } S.view = 'strip'; S.det = null; const l = items(); const at = l.findIndex(x => x.id === d.p.id); if (at >= 0) S.idx = at; return render(); }
    if (d.col === 0 || !d.edit) {
      if (k === 'up') d.sec = (d.sec + secs.length - 1) % secs.length; else if (k === 'down') d.sec = (d.sec + 1) % secs.length;
      else if (!d.edit && (k === 'left' || k === 'right')) { const l = items().filter(x => !x.create), at = l.findIndex(x => x.id === d.p.id); if (l.length) { d.p = l[(at + (k === 'right' ? 1 : -1) + l.length) % l.length]; S.idx = items().findIndex(x => x.id === d.p.id); } }
      else if (d.edit && (k === 'select' || k === 'right') && rows.length) { d.col = 1; d.row = 0; }
      d.row = 0;
    } else {
      if (k === 'up') d.row = (d.row + rows.length - 1) % rows.length; else if (k === 'down') d.row = (d.row + 1) % rows.length;
      else if (k === 'left' || k === 'right') editStep(rows[d.row].r, k === 'right' ? 1 : -1);
      else if (k === 'select' && rows[d.row].r.kind === 'name') focusName();
    }
    render(); if (d.edit && d.col === 1 && rows[d.row] && rows[d.row].r.kind === 'name' && k === 'select') focusName();
  }
  function focusName() { const i = el.querySelector('.row input'); if (i) { i.focus(); i.select(); } }
  function editStep(r, dir) {
    const d = S.det, p = d.p;
    if (r.kind === 'rating') { gpAdjust(p.b, r.id, dir); gpSave(); }
    else if (r.kind === 'colour') { p.colour = GP_COLOURS[(GP_COLOURS.indexOf(p.colour) + dir + GP_COLOURS.length) % GP_COLOURS.length]; gpSave(); }
    else if (r.kind === 'tpl') { const all = gpAll(), at = all.findIndex(x => x.id === d.tpl); const t = all[(at + dir + all.length) % all.length]; d.tpl = t.id; p.b = { ...t.b }; p.colour = t.colour; gpSave(); }
  }

  // ---- actions menu ----
  function actionList(p) {
    const own = !!p.own, inNow = GP.playNow.includes(p.id), lastNow = inNow && gpPlayNow().length <= 1;
    return [
      ...(own ? [{ label: 'Edit', run: () => openDetails(p, true) }, { label: 'Rename', run: () => { openDetails(p, true); S.det.col = 1; S.det.row = 0; render(); focusName(); } }] : []),
      { label: inNow ? 'Remove from Play Now' : 'Add to Play Now', off: lastNow ? 'Play Now cannot be empty. ' : '', run: () => { if (inNow) GP.playNow = GP.playNow.filter(x => x !== p.id); else GP.playNow.push(p.id); gpSave(); close2(); } },
      { label: 'Duplicate to MyZBall', run: () => { const n = gpDuplicate(p); say(n.name + ' added to MyZBall'); S.tab = 1; S.idx = gpList('mine').findIndex(x => x.id === n.id); close2(); } },
      { label: S.pin === p.id ? 'Stop comparing' : 'Compare', run: () => { S.pin = S.pin === p.id ? null : p.id; close2(); } },
      { label: gpFav(p.id) ? 'Remove favourite' : 'Favourite', run: () => { toggleFav(p); close2(); } },
      { label: 'Export as code', run: () => { const code = JSON.stringify({ name: p.name, b: p.b }); try { navigator.clipboard.writeText(code); say('Copied the code for ' + p.name); } catch (e) { say('Could not copy'); } close2(); } },
      ...(own ? [{ label: 'Delete', off: inNow && gpPlayNow().length <= 1 ? 'Play Now cannot be empty. ' : '', run: () => { S.act = { p, i: 0, list: [{ label: 'Delete ' + p.name + '?', head: true }, { label: 'Yes, delete', run: () => { GP.mine = GP.mine.filter(x => x.id !== p.id); GP.playNow = GP.playNow.filter(x => x !== p.id); GP.fav = GP.fav.filter(x => x !== p.id); if (S.pin === p.id) S.pin = null; gpSave(); close2(); } }, { label: 'No, keep', run: () => close2() }] }; S.act.i = 1; render(); } }] : []),
      { label: 'Cancel', run: () => close2() },
    ];
  }
  const close2 = () => { S.act = null; S.view = 'strip'; cur(); render(); };
  const toggleFav = p => { GP.fav = gpFav(p.id) ? GP.fav.filter(x => x !== p.id) : [...GP.fav, p.id]; gpSave(); };
  function openActions() { const p = cur(); if (!p || p.create) return; S.act = { p, i: 0, list: actionList(p) }; S.view = 'actions'; render(); }
  function actionsHtml() {
    const a = S.act; return '<div class="gal-actions"><h3>' + esc(a.p.name) + '</h3><ul>' + a.list.map((r, i) => r.head ? '<li class="hd">' + esc(r.label) + '</li>' : '<li data-a="' + i + '" class="' + (i === a.i ? 'sel' : '') + (r.off ? ' off' : '') + '">' + r.label + '</li>').join('') + '</ul>' + (a.list[a.i] && a.list[a.i].off ? '<p class="note">' + a.list[a.i].off + '</p>' : '') + '</div>';
  }
  function actKey(k) {
    const a = S.act, sel = a.list.map((r, i) => i).filter(i => !a.list[i].head);
    if (k === 'back') return close2();
    if (k === 'up' || k === 'down') { const at = sel.indexOf(a.i); a.i = sel[(at + (k === 'down' ? 1 : sel.length - 1)) % sel.length]; }
    else if (k === 'select') { const r = a.list[a.i]; if (r.off) return say(r.off.trim()); r.run(); return; }
    render();
  }

  // ---- strip ----
  function stripKey(k) {
    const l = items(), p = cur();
    if (k === 'left') S.idx = Math.max(0, S.idx - 1); else if (k === 'right') S.idx = Math.min(l.length - 1, S.idx + 1);
    else if (k === 'l2' || k === 'r2') { S.tab = (S.tab + (k === 'r2' ? 1 : GP_TABS.length - 1)) % GP_TABS.length; S.idx = 0; }
    else if (k === 'select' && p) { if (p.create) createPlayer(); else openDetails(p, !!p.own && tabKey() === 'mine' && false); return; }
    else if (k === 'edit' && p && p.own) return openDetails(p, true);
    else if (k === 'fav' && p && !p.create) toggleFav(p);
    else if (k === 'pin' && p && !p.create) S.pin = S.pin === p.id ? null : p.id;
    else if (k === 'options') return openActions();
    else if (k === 'back') return close();
    render();
  }
  function createPlayer() {
    const t = gpGet('balanced'), n = { id: gpNewId(), name: 'New player', colour: GP_COLOURS[GP.mine.length % GP_COLOURS.length], b: { ...t.b } };
    GP.mine.push(n); gpSave(); S.idx = gpList('mine').findIndex(x => x.id === n.id); openDetails({ ...n, own: true }, true); S.det.create = true; S.det.tpl = 'balanced'; S.det.col = 1; S.det.row = 0; render(); focusName();
  }
  const key = k => { if (S.view === 'details') detKey(k); else if (S.view === 'actions') actKey(k); else stripKey(k); };

  // ---- input ----
  const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', Enter: 'select', Space: 'select', Escape: 'back', Backspace: 'back', KeyQ: 'l2', KeyE: 'r2', KeyF: 'fav', KeyC: 'pin', KeyO: 'options' };
  addEventListener('keydown', e => {
    if (!galleryView.open) return;
    const inp = e.target && e.target.tagName === 'INPUT';
    if (inp) { if (e.code === 'Enter' || e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); commitName(); e.target.blur(); render(); } else e.stopImmediatePropagation(); return; }
    const k = KEYS[e.code]; if (!k) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (S.view !== 'strip' && (k === 'l2' || k === 'r2' || k === 'fav' || k === 'pin' || k === 'options')) return;
    if (S.view === 'strip' && k === 'options') return openActions();
    key(k === 'l2' || k === 'r2' || k === 'fav' || k === 'pin' || k === 'options' ? k : k);
  }, true);
  addEventListener('input', e => { if (galleryView.open && e.target.matches && e.target.matches('#gal .row input') && S.det) { S.det.p.name = e.target.value || 'Player'; gpSave(); } });
  function commitName() { const i = el.querySelector('.row input'); if (i && S.det) { S.det.p.name = i.value.trim() || 'Player'; gpSave(); } }
  const PAD = { select: 0, back: 1, fav: 2, pin: 3, l2: 6, r2: 7, options: 9, up: 12, down: 13, left: 14, right: 15 };
  function poll() {
    if (!galleryView.open) return;
    raf = requestAnimationFrame(poll);
    const g = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(x => x && x.connected); if (!g) return;
    const down = {}; for (const n in PAD) { const b = g.buttons[PAD[n]]; down[n] = !!(b && b.pressed); }
    const ax = g.axes[0] || 0, ay = g.axes[1] || 0; if (ax < -0.55) down.left = true; if (ax > 0.55) down.right = true; if (Math.abs(ay) > Math.abs(ax)) { if (ay < -0.55) down.up = true; if (ay > 0.55) down.down = true; }
    const now = performance.now();
    for (const n in PAD) {
      const dir = n === 'left' || n === 'right' || n === 'up' || n === 'down';
      if (down[n] && !prev[n]) { if (dir) held = { dir: n, next: now + 380 }; if (S.view !== 'strip' && (n === 'l2' || n === 'r2' || n === 'fav' || n === 'pin' || n === 'options')) { prev[n] = true; continue; } key(n); }
      else if (down[n] && dir && held.dir === n && now >= held.next) { held.next = now + (S.view === 'strip' ? 90 : 70); key(n); }
      prev[n] = down[n];
    }
  }
  function bind() {
    el.querySelectorAll('[data-tab]').forEach(n => n.addEventListener('click', () => { S.tab = +n.dataset.tab; S.idx = 0; render(); }));
    el.querySelectorAll('.gal-card').forEach(n => { n.addEventListener('click', () => { const i = +n.dataset.i; if (S.view !== 'strip') return; if (i === S.idx) key('select'); else { S.idx = i; render(); } });
      n.addEventListener('contextmenu', e => { e.preventDefault(); S.idx = +n.dataset.i; openActions(); }); });
    el.querySelectorAll('[data-sec]').forEach(n => n.addEventListener('click', () => { S.det.sec = +n.dataset.sec; S.det.col = 0; S.det.row = 0; render(); }));
    el.querySelectorAll('.rw[data-row],.row[data-row]').forEach(n => n.addEventListener('click', e => { if (!S.det.edit) return; const at = editableRows().findIndex(x => x.i === +n.dataset.row); if (at < 0) return; S.det.col = 1; S.det.row = at;
      const st = e.target.closest && e.target.closest('[data-step]'); if (st) editStep(editableRows()[at].r, +st.dataset.step); const inp = n.querySelector('input'); render(); if (inp) focusName(); }));
    el.querySelectorAll('[data-a]').forEach(n => n.addEventListener('click', () => { S.act.i = +n.dataset.a; key('select'); }));
  }
  el.addEventListener('wheel', e => { if (S.view === 'strip') { e.preventDefault(); key((e.deltaY || e.deltaX) > 0 ? 'right' : 'left'); } }, { passive: false });
  let sx = null; el.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  el.addEventListener('touchend', e => { if (sx == null || S.view !== 'strip') return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50) key(dx < 0 ? 'right' : 'left'); }, { passive: true });
  addEventListener('resize', () => { if (galleryView.open) render(); });

  function open() {
    if (galleryView.open) return;
    galleryView.open = true; el.style.display = 'block'; infos = {}; S.view = 'strip'; S.tab = 0; S.idx = 0; S.det = null; S.act = null; prev = []; held = { dir: 0, next: 0 };
    for (const g of navigator.getGamepads ? navigator.getGamepads() : []) if (g && g.connected) { for (const n in PAD) { const b = g.buttons[PAD[n]]; prev[n] = !!(b && b.pressed); } break; }
    render(); raf = requestAnimationFrame(poll); log('MENU', 'My Player gallery opened');
  }
  function close() { galleryView.open = false; el.style.display = 'none'; cancelAnimationFrame(raf); el.innerHTML = ''; }
  return { open, close, state: S, items, render };
})();
const galleryOpen = () => GV.open();
