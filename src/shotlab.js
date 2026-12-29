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

// pick: the five choices as they stand on the screen; run: what goes on now (null between two); tally: this visit's shots by choice
const SL = { on: true, sel: 0, pick: { set: 0, shooter: 1, tall: 1, hops: 1, model: 0 }, run: null, tally: {}, said: '', pad: {}, rest: false, two: false, drawn: '', ui: null };
const slSet = () => SL_SETS[SL.pick.set];
const SL_ITEMS = [
  { k: 'set', n: SL_SETS.length, text: () => slSet().name },
  { k: 'shooter', n: 3, text: () => 'Shooter ' + SL_SHOOTERS[SL.pick.shooter] },
  { k: 'tall', n: 3, guard: true, text: () => 'Guard ' + SL_TALL[SL.pick.tall][0] },
  { k: 'hops', n: 3, guard: true, text: () => { const [w, r] = SL_HOPS[SL.pick.hops], v = slHop(SL_TALL[SL.pick.tall][1], r); return 'Block and vertical ' + w + (v < r ? ' (vertical ' + v + ')' : ''); } },
  { k: 'model', n: 2, text: () => SL.pick.model ? SL_SHOOTERS[SL.pick.shooter] > P.competentRating ? 'New' : 'New: same as now' : 'Now' }];
const slKey = two => { const p = SL.pick, s = slSet(); return [s.id + (two ? ' two' : ''), p.shooter, ...(s.guard ? [p.tall, p.hops] : []), p.model].join('|'); };
const slTally = k => SL.tally[k] || (SL.tally[k] = { shots: 0, makes: 0, greens: 0 });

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
function slShot(ch, meter, contest) {   // the ball leaves his hand (modelShotAim, src/shooting.js)
  const R = SL.run; if (R.key || R.over) return; const two = ch.range !== 'three', S = R.set, counts = S.three === undefined || S.three === !two;
  Object.assign(R, { shotAt: simTime, key: slKey(two && S.three === undefined), counts, meter: meter.result, contest, p: ch.p }); SL.two = two && S.three === undefined;
}
function slEnd(made, why) {
  const R = SL.run; if (!R || R.over) return; R.over = simTime;
  if (!R.key) { SL.said = 'A layup or dunk: not counted'; return; }
  const hand = why === 'blocked' ? 'blocked' : R.contest < 0.1 ? 'none' : R.contest < 0.5 ? 'some' : 'a lot';
  SL.said = { green: 'Green', early: 'Early', late: 'Late' }[R.meter] + (R.set.guard ? '. Hand in the way: ' + hand : '') + (R.counts ? '' : R.set.three ? '. Inside the arc: not counted' : '. Behind the arc: not counted');
  if (R.counts) { const T = slTally(R.key); T.shots++; T.makes += made ? 1 : 0; T.greens += R.meter === 'green' ? 1 : 0; }
  SL.last = { set: R.set.id, key: R.key, made, why: why || null, meter: R.meter, contest: R.contest, p: R.p, counts: R.counts };   // for tools/shot-lab.js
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
#slline{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);display:flex;gap:4px;padding:4px;background:rgba(10,20,22,.85);border-radius:6px;font-size:20px;font-weight:600;white-space:nowrap;max-width:calc(100vw - 24px);touch-action:manipulation}
#slline span{position:relative;padding:5px 13px;border-radius:4px;color:#dfe8e6;cursor:pointer}
#slline span.sel{background:#ff7a2f;color:#1a0e06}
#slline span.sel::before,#slline span.sel::after{content:"";position:absolute;left:50%;margin-left:-6px;border:6px solid transparent}
#slline span.sel::before{bottom:100%;border-bottom-color:#ff7a2f;margin-bottom:5px}
#slline span.sel::after{top:100%;border-top-color:#ff7a2f;margin-top:4px}
#slline span.off{opacity:.3;cursor:default}
#slboard{position:fixed;right:14px;top:14px;width:292px;padding:12px 16px 13px;background:rgba(10,20,22,.85);border-radius:6px;pointer-events:none;color:#fbf7ef;line-height:1.25}
#slboard b{display:block;font-size:46px;line-height:1;font-weight:700;font-variant-numeric:tabular-nums}
#slboard p{margin:3px 0 0;font-size:19px;font-weight:600;font-variant-numeric:tabular-nums}
#slboard p.real{margin-top:9px;padding-top:9px;border-top:1px solid rgba(255,255,255,.18);color:#ffd23f}
#slboard small{display:block;margin-top:2px;font-size:14px;color:#b9c7c4}
#slsaid{position:fixed;left:50%;bottom:74px;transform:translateX(-50%);padding:3px 14px;background:rgba(10,20,22,.85);border-radius:4px;font-size:22px;font-weight:600;white-space:nowrap;pointer-events:none}
#slsaid:empty{display:none}
@media (max-width:900px){#slline{font-size:14px;gap:2px}#slline span{padding:5px 6px}#slboard{width:200px;padding:8px 10px}#slboard b{font-size:30px}#slboard p{font-size:15px}#slboard small{font-size:12px}#slsaid{font-size:16px;bottom:62px}}`;
  document.head.appendChild(css); const add = id => { const e = document.createElement('div'); e.id = id; document.body.appendChild(e); return e; };
  SL.ui = { line: add('slline'), board: add('slboard'), said: add('slsaid'), css };
  SL.ui.line.addEventListener('pointerdown', e => { const i = [...SL.ui.line.children].indexOf(e.target.closest('span')); e.preventDefault(); if (i < 0 || SL_ITEMS[i].guard && !slSet().guard) return; if (i === SL.sel) slPick(1); else SL.sel = i; });
  addEventListener('keydown', e => { if (!SL.on || !SL_KEYS[e.code] || !slFree() || e.target.closest && e.target.closest('.lil-gui, #logp')) return; e.preventDefault(); e.stopImmediatePropagation(); SL_KEYS[e.code](); }, true);   // the arrows choose; W A S D move him
}
function slDraw() {
  const S = slSet(), T = SL.tally[slKey(SL.two)] || { shots: 0, makes: 0, greens: 0 }, r = SL_SHOOTERS[SL.pick.shooter], real = SL.two ? S.real2 : S.three && SL_BEST[r] || S.real;
  const line = SL_ITEMS.map((it, i) => '<span class="' + (i === SL.sel ? 'sel' : it.guard && !S.guard ? 'off' : '') + '">' + it.text() + '</span>').join('');
  const board = '<b>' + (T.shots ? Math.round(100 * T.makes / T.shots) + '%' : '-') + '</b><p>' + T.makes + ' of ' + T.shots + ' in, ' + T.greens + ' green</p><p class="real">' + real + '</p><small>Counts every shot, also the badly timed ones. Hold it against your share made, not against your greens.</small>';
  const all = line + board + SL.said; if (all === SL.drawn) return; SL.drawn = all; SL.ui.line.innerHTML = line; SL.ui.board.innerHTML = board; SL.ui.said.textContent = SL.said;
}
function slShow(on) { for (const k of ['line', 'board', 'said']) SL.ui[k].style.visibility = on ? '' : 'hidden'; }
// He has gone to the main menu: the court is over, and the game is the normal one again
function slLeave() { SL.on = false; SL.run = null; for (const k in SL.ui) SL.ui[k].remove(); Object.assign(P, SL.was); A1.botDefends = false; defSetOn(false, true); log('LAB', 'The shooting court is closed'); }

/* ---------- in front of the game's own functions ---------- */
function slHook() {
  const step = controlFrame, end = endShot, call = showShotCall, meter = updateMeter, focus = camFocus;
  controlFrame = function (pad, now) { if (!SL.on) return step(pad, now); const q = slStep(pad); step(q, now); slGuard(); };
  endShot = function (made, why) { const t = track, mine = SL.on && t && t.kind === 'shot'; end(made, why); if (mine) slEnd(made, why); };
  showShotCall = function (ch, m, contest) { if (SL.on) slShot(ch, m, contest); else call(ch, m, contest); };   // the chance is not shown: the plain line says what there was to see
  updateMeter = function (pp) { if (SL.on) { if (gameMenu.title) slLeave(); else { slPads(); slShow(!gameMenu.open); slDraw(); } } meter(pp); };
  camFocus = function (pp, bp) { return SL.on ? camMid.set((pp.x + SL_RIM.x) / 2 - 1.3 * Math.sin(camYaw), 0, (pp.z + SL_RIM.z) / 2 - 1.3 * Math.cos(camYaw)) : focus(pp, bp); };   // he and the rim, and the picture stays while the ball flies, with room above them for it
}
function slStart() {
  SL.was = { ballBias: P.ballBias, isoZoom: P.isoZoom, shotElite: P.shotElite, ...pickKeys(OFF_KEYS), ...pickKeys(DEF_KEYS) };
  P.mateOn = false; P.defOn = false; setup.type = 'free'; setup.format = '1v1'; setup.slots.b2 = 'none'; setup.slots.r1 = 'none'; setupStart();
  P.ballBias = 0; P.isoZoom = 10; slHook(); slBuild(); setHelp(true, true); slStage(); camTarget.copy(camFocus(playerBody.translation()));
}
slStart();
