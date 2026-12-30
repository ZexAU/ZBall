// shotlab.js (M213, ?try=shots): THE SHOOTING COURT. Little set-ups that start again by themselves, a shooter and a guard whose numbers CJ picks, and today's shooting beside the proposed one (P.shotElite, SHOT_ELITE in
// src/shotmodel.js). Loaded only in that visit, after main.js (src/boot.js), so nothing else in the game knows of it: what it has to hear or say it gets by standing in front of a few of the game's own functions (slHook).
// The shot, the bar, the guard's read, his jump and his hand are the game's. No help by set-up, and nothing here knows how many went in before.
'use strict';
const SL_WAIT = 1.5, SL_CLOCK = 10, SL_RIM = HOOPS[0];
const slAt = (d, deg) => ({ x: SL_RIM.x - d * Math.cos(deg * Math.PI / 180), z: d * Math.sin(deg * Math.PI / 180) });
// at: where he stands. guard: m in front of him, on his line to the rim (0: nobody). real: what real players make of it (docs/shooting-stats.md); three: such a shot counts only from behind the arc, or only from inside it
const SL_SETS = [
  { id: 'open', name: 'Open three', at: slAt(7.2, 0), guard: 0, three: true, real: 'Real players, open: 39%' },
  { id: 'elbow', name: 'Open from the elbow', at: { x: 8.2, z: 2.45 }, guard: 0, three: false, real: 'Real players from here: 44%' },
  { id: 'front', name: 'Guard in front', at: slAt(7.2, 0), guard: 1.2, three: true, real: 'Real players, man close: 29%' },
  { id: 'close', name: 'Closeout', at: slAt(7.2, 40), guard: 4.5, three: true, pass: slAt(7.6, -12), real: 'Real players, man close: 29%' },
  { id: 'live', name: 'Off the dribble', at: slAt(8.2, 0), guard: 1.8, clock: true, real: 'Real players, threes off the dribble: 33%', real2: 'Real players, long twos: 40%' }];
const SL_SHOOTERS = [40, 75, 99], SL_TALL = [['short', 1.80], ['medium', 1.98], ['tall', 2.15]], SL_HOPS = [['low', 30], ['medium', 60], ['high', 95]];
const SL_BEST = { 99: 'The best real shooters: 44 to 47%', 40: 'Poor real shooters: 28 to 31%' };
const slHop = (h, want) => Math.min(want, Math.floor(ratingCeiling('vertical', h) + 1e-6));   // the vertical rating a man of that height can have

// pick: the five choices as they stand on the screen; run: what goes on now (null between two); book: every counted shot, by choice (slNote); it stays in this browser until he clears it
const SL = { on: true, sel: 0, pick: { set: 0, shooter: 1, tall: 1, hops: 1, model: 0 }, run: null, book: {}, said: '', pad: {}, rest: false, two: false, drawn: '', ui: null };
const slSet = () => SL_SETS[SL.pick.set];
const SL_ITEMS = [
  { k: 'set', n: SL_SETS.length, text: () => slSet().name },
  { k: 'shooter', n: 3, text: () => 'Shooter ' + SL_SHOOTERS[SL.pick.shooter] },
  { k: 'tall', n: 3, guard: true, text: () => 'Guard ' + SL_TALL[SL.pick.tall][0] },
  { k: 'hops', n: 3, guard: true, text: () => { const [w, r] = SL_HOPS[SL.pick.hops], v = slHop(SL_TALL[SL.pick.tall][1], r); return 'Block and vertical ' + w + (v < r ? ' (vertical ' + v + ')' : ''); } },
  { k: 'model', n: 2, text: () => SL.pick.model ? 'New' : 'Now' }];
const SL_NEW = 3;   // which New: the next number when the table or the steps change (src/shotmodel.js), so its shots start afresh and those on Now stay
const slKey = two => { const p = SL.pick, s = slSet(); return [s.id + (two ? ' two' : ''), p.shooter, ...(s.guard ? [p.tall, p.hops] : []), p.model ? SL_NEW : 0].join('|'); };
/* The book. A shot: e: s before (-) or after (+) the green when he let go, 0 in it; g: where in the green, -1 to 1; c: the hand (contest); p: the chance the game gave it; in, b: made, blocked; v: m/s as he tilted the stick,
   a: which way that was (0 at the rim, 180 away), k: 1 off the dribble; r: m/s as the ball left; d: m from the rim; h: 1 held until the bar was full. */
const SL_BOOK = 'zball.shotcourt.v1';   // a change to what a set-up or a shot's note is: the next number
try { SL.book = JSON.parse(localStorage.getItem(SL_BOOK)) || {}; } catch { SL.book = {}; }
const slSave = () => { try { localStorage.setItem(SL_BOOK, JSON.stringify(SL.book)); } catch { /* no room or no storage: this visit only */ } };
// z: the step a shot was let go in, -3 a miss, too early, to 3 a miss, too late, 0 the green. On New it is the shooter's own (shotStep, src/shotmodel.js); Now has no steps, so there they are 0.03 s wide for everybody
const slZ = q => q.z ?? Math.sign(q.e) * (q.e === 0 ? 0 : Math.abs(q.e) <= 0.03 ? 1 : Math.abs(q.e) <= 0.06 ? 2 : 3);
const SL_WHEN = [['Miss', -3], ['Early', -2], ['Just early', -1], ['Green', 0], ['Just late', 1], ['Late', 2], ['Miss', 3]].map(([n, z]) => [n, q => slZ(q) === z, z]);
const SL_TINT = ['#2fd26e', '#ffd23f', '#ff7a2f'];   // the green, just off, off
// where the steps lie on the bar for this shooter: [from, to] as shares of it, by z. half: half his green
function slSteps(r, contest = 0) {
  const half = greenWindow(P.meterGreenSize, r, contest, P) / 2, w = (SL.pick.model ? eliteRow(r).room : 1 / 6) * P.meterFalloff, at = P.meterGreenAt, on = v => Math.min(1, Math.max(0, v));
  return Object.fromEntries([[-3, 0, at - half - 2 * w], [-2, at - half - 2 * w, at - half - w], [-1, at - half - w, at - half], [0, at - half, at + half], [1, at + half, at + half + w], [2, at + half + w, at + half + 2 * w], [3, at + half + 2 * w, 1]].map(([z, a, b]) => [z, [on(a), on(Math.max(a, b))]]));
}
const SL_HOW = [['Standing', q => q.v < 0.5], ['Moving', q => q.v >= 0.5 && q.v < 3], ['Running', q => q.v >= 3]];
// of these shots: how many, how many in, and the share the game's own chances add up to; a blocked one has no chance to be held against, it is only counted
function slSum(list) { const f = list.filter(q => !q.b); return { n: f.length, made: f.filter(q => q.in).length, want: f.length ? f.reduce((a, q) => a + q.p, 0) / f.length : 0, blocked: list.length - f.length }; }
function slText() {   // all of it in words and numbers, to paste into a chat
  const pc = v => Math.round(100 * v) + '%', part = (rows, L) => rows.map(([n, f]) => { const t = slSum(L.filter(f)); return t.n ? (n === 'Miss' ? f({ e: 1, z: 3 }) ? 'Too late' : 'Too early' : n) + ' ' + t.made + '/' + t.n + ' (expected ' + pc(t.want) + ')' : ''; }).filter(Boolean).join(', ');
  return 'ZBall shooting court\n' + Object.entries(SL.book).filter(([, L]) => L.length).map(([k, L]) => { const [set, sh, ...z] = k.split('|'), model = z.pop(), t = slSum(L);
    return '\n' + set + ', shooter ' + SL_SHOOTERS[sh] + (z.length ? ', guard ' + SL_TALL[z[0]][0] + ', block ' + SL_HOPS[z[1]][0] : '') + ', ' + (+model ? 'New ' + model : 'Now') + ': ' + L.filter(q => q.in).length + ' of ' + L.length + (t.blocked ? ', ' + t.blocked + ' blocked' : '') + '\n  ' + part(SL_WHEN, L) + '\n  ' + part(SL_HOW, L)
      + '\n  shots [e,step,g,c,p,in,b,v,a,k,r,d,h]: ' + L.map(q => [q.e, slZ(q), q.g, q.c, q.p, q.in, q.b, q.v, q.a, q.k, q.r, q.d, q.h].join(',')).join(' '); }).join('\n');
}

/* ---------- a set-up begins ---------- */
// the numbers he picked, on the men: P has the pair on the floor, their kits have the same (src/rules.js)
function slNumbers() {
  const r = SL_SHOOTERS[SL.pick.shooter], h = SL_TALL[SL.pick.tall][1], b = SL_HOPS[SL.pick.hops][1], v = slHop(h, b);
  const off = { rateClose: r, rateMid: r, rateThree: r }, d = { defPreset: 'custom', defHeight: h, defWingspan: +limitWingspan(h).toFixed(2), defWeight: Math.round(limitMassTypical(h)), defBlock: b, defPerim: b, defVertical: kitVertical({ jumpSpeed: 4.6 + (v - 75) / VERT_PTS }) };
  Object.assign(P, off, d, { shotElite: SL.pick.model }); Object.assign(H1.kit.off, off); Object.assign(A1.kit.def, d); SL.said = '';
}
function slStage() {
  const S = slSet(), H = SL_RIM; slNumbers();
  P.defOn = def.on = S.guard > 0; A1.botDefends = true; fatReset();
  ctl.pending = null; ctl.move = null; pl.finGather = null; pl.dunkGrip = null; pl.shotLand = null; pl.recoverT = 0; shotCall = null; meterShow = null;
  playerBody.setTranslation({ x: S.at.x, y: PLFEET, z: S.at.z }, true); Object.assign(pl, { grounded: true, vy: 0 });
  rulesPlaceYou(S.at, H, 'the shooting court'); defSetOn(def.on, true);
  if (S.guard) {
    const dx = H.x - S.at.x, dz = H.z - S.at.z, d = Math.hypot(dx, dz), x = S.at.x + dx / d * S.guard, z = S.at.z + dz / d * S.guard;
    defBody.setTranslation({ x, y: FEET, z }, true); defBody.setNextKinematicTranslation({ x, y: FEET, z }); Object.assign(def, { px: x, pz: z }); newsPlaced();
  }
  SL.run = { set: S, t0: simTime, key: null, over: 0, got: !S.pass, two: false }; SL.rest = true; SL.dirty = false;
  if (S.pass) {   // thrown to him from beside the top of the arc, as a team-mate's pass flies (src/passing.js)
    const a = S.pass, from = { x: a.x, y: 1.35, z: a.z }, D = Math.hypot(S.at.x - a.x, S.at.z - a.z), q = launchAngle(D, 1.2 - from.y, P.passSpeed, P.gravity) ?? 0.2, v = P.passSpeed * Math.cos(q);
    setState('free', 'chest pass'); ballBody.setTranslation(from, true); ballBody.setLinvel({ x: (S.at.x - a.x) / D * v, y: P.passSpeed * Math.sin(q), z: (S.at.z - a.z) / D * v }, true); ctl.cooldown = 0; ctl.lastRelease = null; ctl.incoming = { intent: 'set', t: simTime };
  }
  snapPrev(); log('LAB', 'Set-up: ' + SL_ITEMS.filter(i => !i.guard || S.guard).map(i => i.text()).join(', '));
}

/* ---------- each step, before anybody is asked for his stick ---------- */
function slStep(pad) {
  let R = SL.run; if (!R || pad.reset || R.over && simTime - R.over > SL_WAIT || SL.dirty && (R.over || !R.key && !ctl.pending)) { slStage(); R = SL.run; }
  if (!R.got && (ctl.state !== 'free' || ctl.pending)) { R.got = true; R.t0 = simTime; }
  if (!R.over) {
    const busy = ctl.pending || R.key || pl.finGather;
    if (ctl.state === 'free' && !busy && (R.got || simTime - R.t0 > 2)) R.lost = R.lost || simTime; else R.lost = 0;   // out of his hands and no shot
    if (R.lost && simTime - R.lost > 0.5 && !(track && track.kind === 'shot')) R.over = simTime;
    if (R.set.clock && !busy && simTime - R.t0 > SL_CLOCK) { SL.said = SL_CLOCK + ' seconds are up'; R.over = simTime; }
    if (R.key && simTime - R.shotAt > 6) R.over = simTime;
  }
  const rs = pad.rs || { x: 0, y: 0, m: 0 }; if (SL.rest && rs.m < 0.25) SL.rest = false;   // a stick still tilted from the last shot begins no new one
  // tilted while the pass is on its way: the game forgets a shot asked for longer than P.inputBuffer before the catch, so it hears of the tilt just before the ball is there
  const b = ballBody.translation(), p = playerBody.translation(), early = !R.got && Math.hypot(b.x - p.x, b.z - p.z) > P.passSpeed * P.inputBuffer * 0.6;
  return { ...pad, reset: false, ...(SL.rest || R.over || early ? { rs: { x: 0, y: 0, m: 0 }, shoot: false } : {}) };
}
// The guard waits in his place until there is something to guard: the ball in the shooter's hands (closeout), a step or a shot (in front of him). Then he is the game's own bot.
function slGuard() {
  const R = SL.run; if (!def.on || !def.input || R.go) return; const p = playerBody.translation();
  R.go = R.set.pass ? R.got : R.set.clock || !!ctl.pending || Math.hypot(p.x - R.set.at.x, p.z - R.set.at.z) > 0.25;
  if (!R.go) def.input = { ...BOT_NEUTRAL, protect: def.input.protect };
}

/* ---------- what came of it ---------- */
// how he was moving as he tilted the stick (the game brakes him for the shot from the next step on) and when he let go (gradeMeter, src/shooting.js)
function slWatch(v, dribbling) {
  const R = SL.run, pd = ctl.pending; if (!R || R.key || R.over) return; (R.ran ||= []).push({ t: simTime, x: v.x, z: v.z }); if (R.ran.length > 60) R.ran.shift(); if (dribbling) R.drib = simTime;
  if (!pd || pd.kind !== 'shot' || pd.finish) { R.v = null; return; } if (R.v) return; v = R.ran.findLast(q => q.t < pd.start) || R.ran[0];
  const p = playerBody.translation(), dx = SL_RIM.x - p.x, dz = SL_RIM.z - p.z, sp = Math.hypot(v.x, v.z), cos = (v.x * dx + v.z * dz) / Math.max(1e-6, sp * Math.hypot(dx, dz));
  R.v = { v: +sp.toFixed(2), a: sp < 0.5 ? 0 : Math.round(Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI), k: R.drib != null && simTime - R.drib < 0.5 ? 1 : 0 };
}
function slLetGo(m, how) {
  const R = SL.run; if (!R || R.key || R.over) return; const G = shooterRelease(pl), half = G.size / 2, off = m - G.at, out = Math.max(0, Math.abs(off) - half);
  R.rel = { e: out ? Math.sign(off) * Math.max(0.001, +(out * G.fill).toFixed(3)) : 0, g: out ? Math.sign(off) : +(off / half).toFixed(2), h: how === 'held too long' ? 1 : 0 };
}
function slShot(ch, meter, contest) {   // the ball leaves his hand (modelShotAim, src/shooting.js)
  const R = SL.run; if (R.key || R.over) return; const two = ch.range !== 'three', S = R.set, counts = S.three === undefined || S.three === !two;
  Object.assign(R, { shotAt: simTime, key: slKey(two && S.three === undefined), counts, meter: meter.result, contest, p: ch.p, step: ch.step, r: +Math.hypot(pl.vx, pl.vz).toFixed(2), d: +shotRangeRating(pl, shotFeet(), SL_RIM).d.toFixed(2) }); SL.two = two && S.three === undefined;
}
function slEnd(made, why) {
  const R = SL.run; if (!R || R.over) return; R.over = simTime;
  if (!R.key) { SL.said = 'A layup or dunk: not counted'; return; }
  const hand = why === 'blocked' ? 'blocked' : R.contest < 0.1 ? 'none' : R.contest < 0.5 ? 'some' : 'a lot';
  const rel = R.rel || { e: 0, g: 0, h: 0 }, mv = R.v || { v: 0, a: 0, k: 0 }, s = Math.max(0.01, Math.abs(rel.e)).toFixed(2) + ' s ';
  SL.said = (R.meter === 'green' ? 'Green' : R.step === 3 ? 'Too ' + R.meter : s + R.meter) + ', ' + SL_HOW.find(w => w[1](mv))[0].toLowerCase() + (R.set.guard ? '. Hand in the way: ' + hand : '') + (R.counts ? '' : R.set.three ? '. Inside the arc: not counted' : '. Behind the arc: not counted');
  const note = { ...rel, ...(R.step === undefined ? {} : { z: Math.sign(rel.e) * R.step }), c: +R.contest.toFixed(2), p: +R.p.toFixed(3), in: made ? 1 : 0, b: why === 'blocked' ? 1 : 0, ...mv, r: R.r, d: R.d }; if (R.counts) { (SL.book[R.key] ||= []).push(note); slSave(); }
  SL.last = { set: R.set.id, key: R.key, made, why: why || null, meter: R.meter, contest: R.contest, p: R.p, counts: R.counts, note };   // for tools/shot-lab.js
}

/* ---------- the choices ---------- */
function slPick(by) { const it = SL_ITEMS[SL.sel]; SL.pick[it.k] = (SL.pick[it.k] + by + it.n) % it.n; SL.two = false; SL.dirty = true; SL.said = ''; if (it.k === 'set' && !slSet().guard && SL_ITEMS[SL.sel].guard) SL.sel = 0; }
function slMove(by) { do SL.sel = (SL.sel + by + SL_ITEMS.length) % SL_ITEMS.length; while (SL_ITEMS[SL.sel].guard && !slSet().guard); }
const slFree = () => !gameMenu.open && !gameMenu.title && !logOpen && !animView.open && !statsView.open;
const SL_KEYS = { ArrowLeft: () => slMove(-1), ArrowRight: () => slMove(1), ArrowUp: () => slPick(1), ArrowDown: () => slPick(-1) };
function slPads() {
  for (const g of navigator.getGamepads ? navigator.getGamepads() : []) {
    if (!g || !g.connected) continue;
    for (const [i, k] of [[12, 'ArrowUp'], [13, 'ArrowDown'], [14, 'ArrowLeft'], [15, 'ArrowRight']]) { const d = !!(g.buttons[i] && g.buttons[i].pressed); if (d && !SL.pad[i] && slFree()) SL_KEYS[k](); SL.pad[i] = d; }
    return;
  }
}

/* ---------- the screen ---------- */
function slBuild() {
  const css = document.createElement('style'); css.textContent = `
#netbtn{display:none!important}
#meter{width:26px;height:184px;margin-top:-92px}
#meter .f{right:55%}
#slline{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);display:flex;gap:4px;padding:4px;background:rgba(10,20,22,.85);border-radius:6px;font-size:20px;font-weight:600;white-space:nowrap;max-width:calc(100vw - 24px);touch-action:manipulation}
#slline span{position:relative;padding:5px 13px;border-radius:4px;color:#dfe8e6;cursor:pointer}
#slline span.sel{background:#ff7a2f;color:#1a0e06}
#slline span.sel::before,#slline span.sel::after{content:"";position:absolute;left:50%;margin-left:-6px;border:6px solid transparent}
#slline span.sel::before{bottom:100%;border-bottom-color:#ff7a2f;margin-bottom:5px}
#slline span.sel::after{top:100%;border-top-color:#ff7a2f;margin-top:4px}
#slline span.off{opacity:.3;cursor:default}
#slboard{position:fixed;right:14px;top:14px;width:440px;padding:12px 14px 12px;background:rgba(10,20,22,.85);border-radius:6px;pointer-events:none;color:#fbf7ef;line-height:1.25}
#slboard b{display:block;font-size:46px;line-height:1;font-weight:700;font-variant-numeric:tabular-nums}
#slboard p{margin:3px 0 0;font-size:19px;font-weight:600;font-variant-numeric:tabular-nums}
#slboard p.real{margin-top:9px;padding-top:9px;border-top:1px solid rgba(255,255,255,.18);color:#ffd23f}
#slboard small{display:block;margin-top:2px;font-size:14px;color:#b9c7c4}
#slboard table{width:100%;margin-top:4px;border-collapse:collapse;table-layout:fixed;font-size:16px;font-weight:600;font-variant-numeric:tabular-nums;text-align:center}
#slboard th{font-size:13px;font-weight:600;color:#b9c7c4;padding:1px 0;white-space:nowrap}
#slboard td{padding:1px 0}#slboard tr.want td{color:#b9c7c4;font-size:12px;font-weight:500;white-space:nowrap}#slboard .none{opacity:.3}#slboard .g{color:#4fd67a}
#slboard svg{display:block;width:100%;height:44px;margin-top:8px}
#slboard .do{position:absolute;right:12px;top:12px;display:flex;gap:6px}
#slboard button{pointer-events:auto;font:600 15px inherit;font-family:inherit;color:#dfe8e6;background:rgba(255,255,255,.12);border:0;border-radius:4px;padding:4px 10px;cursor:pointer}
#slsaid{position:fixed;left:50%;bottom:74px;transform:translateX(-50%);padding:3px 14px;background:rgba(10,20,22,.85);border-radius:4px;font-size:22px;font-weight:600;white-space:nowrap;pointer-events:none}
#slsaid:empty{display:none}
@media (max-width:900px){#slline{font-size:14px;gap:2px}#slline span{padding:5px 6px}#slboard{width:310px;padding:8px 8px}#slboard table{font-size:12px}#slboard th{font-size:9px}#slboard tr.want td{font-size:10px}#slboard svg{height:28px}#slboard small{display:none}#slboard b{font-size:30px}#slboard p{font-size:15px}#slboard small{font-size:12px}#slsaid{font-size:16px;bottom:62px}}`;
  document.head.appendChild(css); const add = id => { const e = document.createElement('div'); e.id = id; document.body.appendChild(e); return e; };
  SL.ui = { line: add('slline'), board: add('slboard'), said: add('slsaid'), css, steps: [-2, -1, 1, 2].map(z => { const e = document.createElement('i'); e.dataset.z = z; e.style.cssText = 'position:absolute;left:0;right:0;background:' + SL_TINT[Math.abs(z)]; meterG.before(e); return e; }) };
  SL.ui.board.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault();
    if (b.dataset.do === 'clear') { delete SL.book[slKey(SL.two)]; slSave(); } else try { navigator.clipboard.writeText(slText()).then(() => toast('Copied'), () => toast('The browser would not copy')); } catch { toast('The browser would not copy'); } });
  SL.ui.line.addEventListener('pointerdown', e => { const i = [...SL.ui.line.children].indexOf(e.target.closest('span')); e.preventDefault(); if (i < 0 || SL_ITEMS[i].guard && !slSet().guard) return; if (i === SL.sel) slPick(1); else SL.sel = i; });
  addEventListener('keydown', e => { if (!SL.on || !SL_KEYS[e.code] || !slFree() || e.target.closest && e.target.closest('.lil-gui, #logp')) return; e.preventDefault(); e.stopImmediatePropagation(); SL_KEYS[e.code](); }, true);   // the arrows choose; W A S D move him
}
// Every shot as a dot from too early to late, filled when it went in, the last one bigger; under it what went in and what the game's chances come to
function slTable(rows, L, dots) {
  const T = rows.map(([n, f]) => ({ name: n, ...slSum(L.filter(f)) })), W = 60, pc = v => Math.round(100 * v) + '%';
  const row = (k, f) => '<tr class="' + k + '">' + T.map(t => '<td class="' + (!t.n ? 'none' : t.name === 'Green' ? 'g' : '') + '">' + (t.n ? f(t) : '-') + '</td>').join('') + '</tr>';
  // the bar lying down, to scale, from its middle to its end: his green and his steps; on Now, which has none, a fade
  const Z = slSteps(SL_SHOOTERS[SL.pick.shooter]), X = m => 420 * Math.max(0, (m - 0.5) / 0.5), New = SL.pick.model, box = (z, c, o) => '<rect x="' + X(Z[z][0]).toFixed(1) + '" width="' + (X(Z[z][1]) - X(Z[z][0])).toFixed(1) + '" height="44" fill="' + c + '" opacity="' + o + '"/>';
  const at = q => { const z = slZ(q), [a, b] = Z[z], w = P.meterFill; return X(z === 0 ? (a + b) / 2 + q.g * (b - a) / 2 : Math.min(0.995, Math.max(0.51, z < 0 ? Z[0][0] + q.e / w : Z[0][1] + q.e / w))); };
  const fade = (id, a, b, x) => '<linearGradient id="' + id + '"><stop offset="0" stop-color="#ffd23f" stop-opacity="' + a + '"/><stop offset="1" stop-color="#ffd23f" stop-opacity="' + b + '"/></linearGradient><rect x="' + X(x[0]) + '" width="' + (X(x[1]) - X(x[0])) + '" height="44" fill="url(#' + id + ')"/>';
  const svg = !dots ? '' : '<svg viewBox="0 0 420 44" preserveAspectRatio="none">' + box(0, SL_TINT[0], 0.55) + (New ? [-2, -1, 1, 2].map(z => box(z, SL_TINT[Math.abs(z)], 0.5)).join('') : fade('sla', 0, 0.5, [Z[0][0] - P.meterFalloff, Z[0][0]]) + fade('slb', 0.5, 0.3, [Z[0][1], 1]))
    + L.slice(-80).map((q, i, A) => '<circle cx="' + at(q).toFixed(1) + '" cy="' + (7 + i * 13 % 31) + '" r="' + (i === A.length - 1 ? 6 : 4) + '" stroke-width="1.5" stroke="' + (q.in ? '#0a1416' : '#fbf7ef') + '" fill="' + (q.in ? '#fbf7ef' : '#0a1416') + '"/>').join('') + '</svg>';
  return svg + '<table><tr>' + rows.map(([n, , z]) => '<th' + (New && Math.abs(z) < 3 ? ' style="color:' + SL_TINT[Math.abs(z)] + '"' : '') + '>' + n + '</th>').join('') + '</tr>' + row('', t => t.made + '/' + t.n) + row('', t => pc(t.made / t.n)) + row('want', t => t.name === 'Miss' && SL.pick.model ? '' : 'exp. ' + pc(t.want)) + '</table>';
}
function slDraw() {
  const S = slSet(), L = SL.book[slKey(SL.two)] || [], made = L.filter(q => q.in).length, blocked = L.filter(q => q.b).length, r = SL_SHOOTERS[SL.pick.shooter], real = SL.two ? S.real2 : S.three && SL_BEST[r] || S.real;
  const line = SL_ITEMS.map((it, i) => '<span class="' + (i === SL.sel ? 'sel' : it.guard && !S.guard ? 'off' : '') + '">' + it.text() + '</span>').join('');
  const all = line + slKey(SL.two) + L.length + SL.said; if (all === SL.drawn) return; SL.drawn = all;
  SL.ui.line.innerHTML = line; SL.ui.said.textContent = SL.said;
  SL.ui.board.innerHTML = '<b>' + (L.length ? Math.round(100 * made / L.length) + '%' : '-') + '</b><p>' + made + ' of ' + L.length + ' in, ' + L.filter(q => q.e === 0).length + ' green' + (blocked ? ', ' + blocked + ' blocked' : '') + '</p><div class="do"><button data-do="copy">Copy all</button><button data-do="clear">Clear this</button></div>'
    + slTable(SL_WHEN, L, true) + slTable(SL_HOW, L) + '<p class="real">' + real + '</p><small>Counts every shot, also the badly timed ones. Hold it against your share made, not against your greens.</small>';
}
// the steps on the bar beside him, as they are at this moment (a hand in the way narrows the green)
function slBar() {
  const R = shooterRelease(pl), Z = slSteps(R.rating ?? SL_SHOOTERS[SL.pick.shooter], R.contest || 0);
  for (const e of SL.ui.steps) { const [a, b] = Z[e.dataset.z]; e.style.bottom = 100 * a + '%'; e.style.height = 100 * (b - a) + '%'; e.style.display = SL.pick.model ? '' : 'none'; }
}
function slShow(on) { for (const k of ['line', 'board', 'said']) SL.ui[k].style.visibility = on ? '' : 'hidden'; }
// He has gone to the main menu: the court is over, and the game is the normal one again
function slLeave() { SL.on = false; SL.run = null; for (const e of Object.values(SL.ui).flat()) e.remove(); Object.assign(P, SL.was); A1.botDefends = false; defSetOn(false, true); log('LAB', 'The shooting court is closed'); }

/* ---------- in front of the game's own functions ---------- */
function slHook() {
  const grade = gradeMeter, step = controlFrame, end = endShot, call = showShotCall, meter = updateMeter, focus = camFocus;
  controlFrame = function (pad, now) { if (!SL.on) return step(pad, now); const q = slStep(pad), v = { x: pl.vx, z: pl.vz }, d = ctl.state === 'dribble'; step(q, now); slGuard(); slWatch(v, d); };
  gradeMeter = function (m, how, ...z) { if (SL.on) slLetGo(m, how); const q = grade(m, how, ...z); if (SL.on && SL.pick.model && how === 'held too long' && nextShot && nextShot.meter.result !== 'green') nextShot.meter.bad = 1; return q; };   // New: held until the bar is full is a miss, however wide his steps are
  endShot = function (made, why) { const t = track, mine = SL.on && t && t.kind === 'shot'; end(made, why); if (mine) slEnd(made, why); };
  showShotCall = function (ch, m, contest) { if (SL.on) slShot(ch, m, contest); else call(ch, m, contest); };   // the chance is not shown: the plain line says what there was to see
  updateMeter = function (pp) { if (SL.on) { if (gameMenu.title) slLeave(); else { slPads(); slShow(!gameMenu.open); slDraw(); slBar(); } } meter(pp); };
  camFocus = function (pp, bp) { return SL.on ? camMid.set((pp.x + SL_RIM.x) / 2 - 1.3 * Math.sin(camYaw), 0, (pp.z + SL_RIM.z) / 2 - 1.3 * Math.cos(camYaw)) : focus(pp, bp); };   // he and the rim, and the picture stays while the ball flies, with room above them for it
}
function slStart() {
  SL.was = { ballBias: P.ballBias, isoZoom: P.isoZoom, shotElite: P.shotElite, ...pickKeys(OFF_KEYS), ...pickKeys(DEF_KEYS) };
  P.mateOn = false; P.defOn = false; setup.type = 'free'; setup.format = '1v1'; setup.slots.b2 = 'none'; setup.slots.r1 = 'none'; setupStart();
  P.ballBias = 0; P.isoZoom = 10; slHook(); slBuild(); setHelp(true, true); slStage(); camTarget.copy(camFocus(playerBody.translation()));
}
slStart();
