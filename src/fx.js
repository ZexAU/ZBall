// fx.js: Presentation only. Synthesized sound (WebAudio), arcade callouts, camera shake and punch, the arena dressing
// (stands and crowd, LED boards, centre logo, rim flashes, shot clocks over the boards) and the arcade scoreboard style.
//
// Nothing here changes play. It reads the game's state once per drawn frame (fxFrame, called from src/loop.js) and
// never writes it. It never logs during play and never calls Math.random (it has its own generator), so the
// regression check, which draws no frames, and the headless sim, which never starts the frame loop, are untouched.
// The one hook inside the game is fxShotEnd() in endShot (src/scoring.js), which only queues the result once
// frames are being drawn. Settings are kept apart from the tuning values (P), in their own saved entry.
'use strict';

const FX_STORE = 'zball.fx';
const FX_DEFAULTS = { sound: true, volume: 7, crowd: true, callouts: true, shake: true, arena: 'arcade', board: 'arcade' };
const FX = Object.assign({}, FX_DEFAULTS);
try { const s = JSON.parse(localStorage.getItem(FX_STORE) || '{}'); for (const k in FX_DEFAULTS) if (typeof s[k] === typeof FX_DEFAULTS[k]) FX[k] = s[k]; } catch (e) {}
const fxSave = () => { try { const d = {}; for (const k in FX_DEFAULTS) if (FX[k] !== FX_DEFAULTS[k]) d[k] = FX[k]; localStorage.setItem(FX_STORE, JSON.stringify(d)); } catch (e) {} };
function fxSet(k, v) { FX[k] = v; fxSave(); fxApply(); }

// Our own generator: the game's Math.random is seeded for tests and must not be drawn from here.
let fxSeed = 0x2f6b1d;
const frand = () => { fxSeed |= 0; fxSeed = fxSeed + 0x6D2B79F5 | 0; let t = Math.imul(fxSeed ^ fxSeed >>> 15, 1 | fxSeed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const fxPick = a => a[Math.floor(frand() * a.length)];
const clamp01 = v => Math.max(0, Math.min(1, v));

let fxLive = false;              // true once the browser draws frames; until then (tests, headless) every hook is a no-op
const fxQ = [];

// Called by endShot (src/scoring.js) with the shot's tracker, before the rules have scored it.
function fxShotEnd(t, made, type, why) {
  if (!fxLive || fxQ.length > 32) return;
  const lr = ctl.lastRelease;
  const dk = fxS.dunk; if (dk && dk.t === t) { dk.end = simTime; dk.made = made; if (why === 'stuffed' || why === 'blocked') fxS.dunk = null; }   // M133
  fxS.ended = { t, at: simTime, made, finish: fxFinishOf(t) };   // M76: a rim touch in the same frame is still this shot's
  fxQ.push({ made, type, why, kind: t.kind, rim: t.rim, board: t.board, dist: t.dist, rules: t.rules ? Object.assign({}, t.rules) : null,
    pts0: fxPts(), by: STATS.cur && (why === 'blocked' ? STATS.cur.blockBy : why === 'stuffed' ? STATS.cur.contestBy : null),   // M113: the score before this basket counts, and whose hand stopped it
    finish: t.kind === 'shot' && lr && lr.finish ? lr.finish : null });
}
// Called by stepHoop (src/scoring.js) at each rim touch: how far the ball's centre is beyond the ring's radius and above the ring, m. (A frame later it can have bounced across.)
// On the outside of the rim, or on top of it (M121: 5 cm or more above; misses just inside the radius land 8 to 13 cm above, shots that drop in touch level with the ring or below)?
// Otherwise it is on the inside face.
function fxRimTouch(beyond, above) { if (!fxLive) return; fxS.rimOut = beyond >= 0 || above >= 0.05; if (fxDunkOn()) fxS.dunk.ring = true; }
// M133 (P.dunkCueTouch): THE SLAM WAITS FOR THE TOUCH. Called as a dunk leaves the hand (src/finishing.js), with whether the hand took hold of the ring. The dunk is kept here and not read from
// ctl.lastRelease: ctl is the state of whoever has the ball, so it changes with the ball, and a dunk of minutes ago looked new each time its man got the ball again.
function fxDunkGo(grip) { if (fxLive) fxS.dunk = { t: track, end: null, made: false, ring: grip, rang: false, thud: false, skip: false, ooh: false }; }
// Is the ball still this dunk's? From the release until the shot has ended, and after a make until it is out of the net.
const fxDunkOn = () => { const d = fxS.dunk; return !!d && (track === d.t || d.made && !!netBall && netBall.t === d.end); };
// The dunk's cue, each part once: the ring (the ball or the gripping hand) gets the whole slam, the glass alone its thud, and the crowd answers a slam on the ring or a dunk that goes in.
function fxDunkCue(atB, sp) {
  const d = fxS.dunk; if (!d) return;
  if (d.ring && !d.rang) { d.rang = true; fxPlay('rim', 1, atB); if (!d.thud) fxPlay('board', 0.55, atB); fxShake(0.55, 1); }
  else if (d.t.board && !d.rang && !d.thud) { d.thud = d.skip = true; fxPlay('board', Math.max(0.55, clamp01(sp / 8) * 0.85 + 0.15), atB); }   // skip: the ordinary thud of this same touch
  if ((d.rang || d.made) && !d.ooh) { d.ooh = true; fxPlay('ooh', 0.7); }
  if (!fxDunkOn()) fxS.dunk = null;
}
const fxFinishOf = t => t.kind === 'shot' && ctl.lastRelease && ctl.lastRelease.finish || null;   // 'dunk', 'layup' or null
// M76 (P.brickByShot): how loud this rim touch clanks, 0 to 1 of what the ball's speed gives, from the shot the ball came from: a shot from P.brickLong m or further
// in full, from P.brickShort up to there P.brickMid of it; nearer, a dunk, a lay-up, or a ball with no shot behind it (a tap, a loose ball, one that has already counted or
// been missed): none. The first touch of a shot only.
// M112 (P.brickMissOnly): and only for a miss, off the outside or the top of the rim (fxRimTouch, M121). Whether it goes in: the result, if the shot has just ended, else what was rolled at its
// release (t.planned); a shot with no roll (a test shot, or one the make map has no aim for) is read as a miss. A silent inside touch does not use up the shot's clank.
function fxBrick() {
  const e = fxS.ended, t = track && lastRimHit >= track.t0 ? track : e && lastRimHit >= e.t.t0 && lastRimHit <= e.at ? e.t : null;
  if (!t || t.kind === 'free' || t === fxS.rang || (t === track ? fxFinishOf(t) : e.finish)) return 0;
  if (P.brickMissOnly > 0 && (!fxS.rimOut || (t === track ? t.planned : e.made))) return 0;
  fxS.rang = t;
  return t.dist >= P.brickLong ? 1 : t.dist >= P.brickShort ? P.brickMid : 0;
}

/* ============================================================
   SOUND: every effect is synthesized at play time, except the net swish, a short recorded sample bundled as base64 (src/swishdata.js) with the synthesized swish as fallback.
   ============================================================ */
const fxA = { ctx: null, master: null, sfx: null, verb: null, crowdG: null, crowdF: null, noise: null, claps: null, crowdLevel: 0 };

function fxNoiseBuffer(ctx, secs, stereo, shape) {
  const n = Math.floor(ctx.sampleRate * secs), buf = ctx.createBuffer(stereo ? 2 : 1, n, ctx.sampleRate);
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const d = buf.getChannelData(c); let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < n; i++) {
      const w = frand() * 2 - 1;
      if (shape === 'pink') { b0 = 0.997 * b0 + w * 0.029591; b1 = 0.985 * b1 + w * 0.032534; b2 = 0.95 * b2 + w * 0.048056; d[i] = (b0 + b1 + b2 + w * 0.05) * 2.2; }
      else d[i] = w;
    }
  }
  return buf;
}
// The crowd bed: pink noise with a slow, uneven swell in each ear, looped, so it murmurs instead of hissing.
function fxCrowdBuffer(ctx) {
  const secs = 6, buf = fxNoiseBuffer(ctx, secs, true, 'pink'), n = buf.length, sr = ctx.sampleRate;
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c), ph = [frand(), frand(), frand()].map(p => p * Math.PI * 2);
    for (let i = 0; i < n; i++) {
      const t = i / sr, k = 2 * Math.PI / secs;   // whole cycles per loop so the seam does not click
      d[i] *= 0.75 + 0.12 * Math.sin(k * 3 * t + ph[0]) + 0.08 * Math.sin(k * 7 * t + ph[1]) + 0.05 * Math.sin(k * 13 * t + ph[2]);
    }
  }
  return buf;
}
// Applause: a few hundred short, random hand claps that thin out over three seconds.
function fxClapBuffer(ctx) {
  const secs = 3.2, sr = ctx.sampleRate, n = Math.floor(sr * secs), buf = ctx.createBuffer(2, n, sr), L = buf.getChannelData(0), R = buf.getChannelData(1);
  const claps = 900;
  for (let k = 0; k < claps; k++) {
    const t = Math.pow(frand(), 1.7) * (secs - 0.05), at = Math.floor(t * sr), len = Math.floor(sr * (0.004 + frand() * 0.006));
    const amp = (0.25 + frand() * 0.75) * (1 - t / secs) * 0.5, pan = frand();
    for (let i = 0; i < len && at + i < n; i++) { const e = Math.exp(-i / (len * 0.35)), w = (frand() * 2 - 1) * amp * e; L[at + i] += w * (1 - pan); R[at + i] += w * pan; }
  }
  return buf;
}
function fxVerbBuffer(ctx) {   // a big room: 1.8 s of decaying noise, a little darker as it fades
  const secs = 1.8, buf = fxNoiseBuffer(ctx, secs, true), n = buf.length;
  for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { const f = i / n, a = 0.6 - 0.45 * f; lp += (d[i] - lp) * a; d[i] = lp * Math.pow(1 - f, 2.6); } }
  return buf;
}

function fxAudioStart() {
  if (fxA.ctx) { if (fxA.ctx.state === 'suspended') fxA.ctx.resume().catch(() => {}); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  let ctx; try { ctx = new AC(); } catch (e) { return; }
  fxA.ctx = ctx;
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 8; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
  comp.connect(ctx.destination);
  fxA.master = ctx.createGain(); fxA.master.connect(comp);
  fxA.sfx = ctx.createGain(); fxA.sfx.connect(fxA.master);
  const verb = ctx.createConvolver(); verb.buffer = fxVerbBuffer(ctx);
  fxA.verb = ctx.createGain(); fxA.verb.gain.value = 0.22; fxA.verb.connect(verb); verb.connect(fxA.master);
  fxA.noise = fxNoiseBuffer(ctx, 2, false);
  fxA.claps = fxClapBuffer(ctx);
  try {
    const bin = atob(FX_SWISH_MP3), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const done = b => { fxA.swish = b; };
    const pr = ctx.decodeAudioData(u8.buffer, done, () => {}); if (pr && pr.catch) pr.catch(() => {});
  } catch (e) {}
  // crowd bed, always running, its level set by fxCrowdTick
  const src = ctx.createBufferSource(); src.buffer = fxCrowdBuffer(ctx); src.loop = true;
  fxA.crowdF = ctx.createBiquadFilter(); fxA.crowdF.type = 'bandpass'; fxA.crowdF.frequency.value = 650; fxA.crowdF.Q.value = 0.5;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
  fxA.crowdG = ctx.createGain(); fxA.crowdG.gain.value = 0;
  src.connect(fxA.crowdF); fxA.crowdF.connect(lp); lp.connect(fxA.crowdG); fxA.crowdG.connect(fxA.master); fxA.crowdG.connect(fxA.verb);
  src.start();
  fxVolume();
}
// The first key, click or touch starts the sound (browsers block audio until the page is used).
for (const ev of ['keydown', 'pointerdown', 'touchstart']) addEventListener(ev, () => { if (FX.sound) fxAudioStart(); }, true);
addEventListener('keydown', e => {
  if (e.code !== 'KeyM' || e.repeat || (e.target.closest && e.target.closest('.lil-gui, #logp, input'))) return;
  fxSet('sound', !FX.sound); toast(FX.sound ? 'Sound on' : 'Sound off');
}, true);

function fxVolume() {
  if (!fxA.ctx) return;
  const v = FX.sound ? Math.pow(FX.volume / 10, 2) * (gameMenu.backdrop ? 0 : gameMenu.open ? 0.45 : 1) : 0;
  fxA.master.gain.setTargetAtTime(v, fxA.ctx.currentTime, 0.05);
}
const fxReady = () => fxA.ctx && fxA.ctx.state === 'running' && FX.sound && FX.volume > 0;

// An output for one sound: panned, to the dry mix and the room.
function fxOut(pan, wet) {
  const ctx = fxA.ctx, p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan || 0));
  p.connect(fxA.sfx);
  if (wet !== 0) { const w = ctx.createGain(); w.gain.value = wet === undefined ? 1 : wet; p.connect(w); w.connect(fxA.verb); }
  return p;
}
function fxEnv(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
function fxTone(out, t, type, f0, f1, a, peak, d, glide) {
  const ctx = fxA.ctx, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + (glide || a + d));
  fxEnv(g, t, a, peak, d); o.connect(g); g.connect(out); o.start(t); o.stop(t + a + d + 0.05);
  return o;
}
function fxHiss(out, t, ftype, f0, f1, q, a, peak, d) {
  const ctx = fxA.ctx, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = fxA.noise; s.loop = true; f.type = ftype; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, t + a + d);
  fxEnv(g, t, a, peak, d); s.connect(f); f.connect(g); g.connect(out); s.start(t, frand() * 1.5); s.stop(t + a + d + 0.05);
}

const SND = {
  // the ball on hardwood: a low thump with a hollow ring and a sharp slap
  bounce(lv, pan) {
    const t = fxA.ctx.currentTime, o = fxOut(pan, 0.5);
    fxTone(o, t, 'sine', 165, 72, 0.002, 0.85 * lv, 0.13, 0.09);
    fxTone(o, t, 'triangle', 360, 290, 0.001, 0.12 * lv, 0.06);
    fxHiss(o, t, 'bandpass', 2600, 1800, 1.2, 0.001, 0.3 * lv, 0.02);
  },
  // steel rim: a few out-of-tune partials that ring, louder and longer when hit harder
  rim(lv, pan) {
    const t = fxA.ctx.currentTime, o = fxOut(pan, 1.2);
    for (const [f, a, d] of [[520, 1, 0.55], [1270, 0.62, 0.42], [2140, 0.45, 0.3], [3310, 0.3, 0.2], [4730, 0.18, 0.12]])
      fxTone(o, t, 'sine', f * (1 + (frand() - 0.5) * 0.04), 0, 0.001, 0.26 * a * lv, d * (0.5 + lv));
    fxHiss(o, t, 'bandpass', 3200, 2000, 1, 0.001, 0.35 * lv, 0.03);
    if (lv > 0.5) fxTone(o, t, 'sine', 170, 110, 0.002, 0.4 * lv, 0.09);
  },
  // backboard: a deep thud and a short frame rattle
  board(lv, pan) {
    const t = fxA.ctx.currentTime, o = fxOut(pan, 1);
    fxTone(o, t, 'sine', 92, 58, 0.002, 0.8 * lv, 0.2);
    fxHiss(o, t, 'lowpass', 900, 500, 0.7, 0.001, 0.5 * lv, 0.1);
    for (const f of [1650, 2730]) fxTone(o, t + 0.004, 'sine', f, 0, 0.001, 0.1 * lv, 0.12);
    fxHiss(o, t + 0.05, 'bandpass', 1400, 1100, 3, 0.002, 0.12 * lv, 0.06);
  },
  // the net: a falling breath of noise, then the strings settling
  swish(lv, pan) {
    const t = fxA.ctx.currentTime, o = fxOut(pan, 0.4);
    if (fxA.swish) {   // the recorded swish (src/swishdata.js); the synthesized one below is the fallback until it has decoded
      const s = fxA.ctx.createBufferSource(), g = fxA.ctx.createGain(); s.buffer = fxA.swish; g.gain.value = lv; s.connect(g); g.connect(o); s.start(t);
      return;
    }
    fxHiss(o, t, 'bandpass', 4600, 1300, 1.1, 0.025, 0.55 * lv, 0.3);
    fxHiss(o, t + 0.09, 'bandpass', 2400, 1600, 2, 0.02, 0.18 * lv, 0.2);
  },
  // sneakers on the floor: a short, wobbling chirp
  squeak(lv, pan) {
    const ctx = fxA.ctx, t = ctx.currentTime, o = fxOut(pan, 0.7), dur = 0.08 + frand() * 0.09, f = 1800 + frand() * 1100;
    const osc = ctx.createOscillator(), bp = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    osc.type = 'sawtooth'; osc.frequency.setValueAtTime(f, t); osc.frequency.linearRampToValueAtTime(f * (1.1 + frand() * 0.15), t + dur * 0.4); osc.frequency.linearRampToValueAtTime(f * 0.92, t + dur);
    lfo.frequency.value = 45 + frand() * 35; lg.gain.value = 60 + frand() * 80; lfo.connect(lg); lg.connect(osc.frequency);
    bp.type = 'bandpass'; bp.frequency.value = f * 1.2; bp.Q.value = 5;
    fxEnv(g, t, 0.006, 0.2 * lv, dur); osc.connect(bp); bp.connect(g); g.connect(o);
    osc.start(t); lfo.start(t); osc.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
  },
  // landing from a jump
  land(lv, pan) { const t = fxA.ctx.currentTime, o = fxOut(pan, 0.4); fxHiss(o, t, 'lowpass', 500, 260, 0.7, 0.002, 0.45 * lv, 0.08); fxTone(o, t, 'sine', 80, 55, 0.002, 0.3 * lv, 0.07); },
  // the ball meeting hands
  catch(lv, pan) { const t = fxA.ctx.currentTime, o = fxOut(pan, 0.4); fxHiss(o, t, 'bandpass', 1300, 900, 0.9, 0.001, 0.35 * lv, 0.035); fxTone(o, t, 'sine', 220, 150, 0.001, 0.25 * lv, 0.04); },
  // a pass leaving the hands
  whoosh(lv, pan) { const t = fxA.ctx.currentTime, o = fxOut(pan, 0.3); fxHiss(o, t, 'bandpass', 700, 1500, 1.4, 0.04, 0.16 * lv, 0.12); },
  // the referee's whistle
  whistle() {
    const ctx = fxA.ctx, t = ctx.currentTime, o = fxOut(0, 1);
    for (const [st, len] of [[0, 0.16], [0.22, 0.42]]) {
      const osc = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      osc.type = 'sine'; osc.frequency.value = 2950; lfo.frequency.value = 27; lg.gain.value = 120; lfo.connect(lg); lg.connect(osc.frequency);
      g.gain.setValueAtTime(0.0001, t + st); g.gain.linearRampToValueAtTime(0.16, t + st + 0.02); g.gain.setValueAtTime(0.16, t + st + len - 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + st + len);
      osc.connect(g); g.connect(o); osc.start(t + st); lfo.start(t + st); osc.stop(t + st + len + 0.05); lfo.stop(t + st + len + 0.05);
      fxHiss(o, t + st, 'bandpass', 3000, 3000, 2, 0.02, 0.04, len);
    }
  },
  // the arena horn
  buzzer(len) {
    const ctx = fxA.ctx, t = ctx.currentTime, o = fxOut(0, 1), lp = ctx.createBiquadFilter(), g = ctx.createGain();
    lp.type = 'lowpass'; lp.frequency.value = 1500; lp.connect(g); g.connect(o);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.22, t + 0.015); g.gain.setValueAtTime(0.22, t + len); g.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.12);
    for (const f of [116, 232, 235.5, 348]) { const s = ctx.createOscillator(); s.type = 'square'; s.frequency.value = f; s.connect(lp); s.start(t); s.stop(t + len + 0.15); }
  },
  // shot clock, last five seconds
  tick() { const t = fxA.ctx.currentTime; fxTone(fxOut(0, 0.3), t, 'square', 1180, 0, 0.002, 0.06, 0.06); },
  // the crowd: a swell of the bed, applause, and for big moments a vowel ("ooh", "aww") sung by noise
  cheer(lv) {
    const ctx = fxA.ctx, t = ctx.currentTime;
    fxA.crowdLevel = Math.max(fxA.crowdLevel, lv); fxA.crowdT = 0;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = fxA.claps; s.playbackRate.value = 0.9 + frand() * 0.2; f.type = 'bandpass'; f.frequency.value = 1700; f.Q.value = 0.6;
    g.gain.value = 0.9 * lv; s.connect(f); f.connect(g); g.connect(fxA.crowdOut()); s.start(t + 0.08);
    fxVowel(t, [[520, 950], [700, 1150], [620, 1050]], 1.4 + lv, 0.16 * lv);
  },
  ooh(lv) { fxVowel(fxA.ctx.currentTime, [[330, 800], [420, 870], [300, 760]], 1.2, 0.2 * lv); },
  aww(lv) { fxVowel(fxA.ctx.currentTime, [[740, 1180], [620, 1050], [480, 900]], 1.3, 0.16 * lv); },
};
// The crowd (bed, applause, ooh and aww) is only for live games with rules on: not Practice, Free play, the animation viewer or the menu's background game. To be reworked (issue).
const fxCrowdOn = () => rules.on && !gameMenu.backdrop && !document.body.classList.contains('av-on');
fxA.crowdOut = () => { const g = fxA.ctx.createGain(); g.gain.value = FX.crowd && fxCrowdOn() ? 1 : 0; g.connect(fxA.master); const w = fxA.ctx.createGain(); w.gain.value = 0.6; g.connect(w); w.connect(fxA.verb); return g; };
// Many voices on one vowel: two formant filters on noise, gliding through the given [F1, F2] points.
function fxVowel(t, path, len, peak) {
  const ctx = fxA.ctx, out = fxA.crowdOut(), g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + 0.18); g.gain.setTargetAtTime(0.0001, t + len * 0.45, len * 0.25);
  g.connect(out);
  for (const k of [0, 1]) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), fg = ctx.createGain();
    s.buffer = fxA.noise; s.loop = true; f.type = 'bandpass'; f.Q.value = k ? 6 : 4; fg.gain.value = k ? 0.6 : 1;
    path.forEach((p, i) => { const at = t + (i / (path.length - 1)) * len * 0.8; i ? f.frequency.linearRampToValueAtTime(p[k], at) : f.frequency.setValueAtTime(p[k], at); });
    s.connect(f); f.connect(fg); fg.connect(g); s.start(t, frand() * 1.5); s.stop(t + len + 0.6);
  }
}
// Every cue (sound, callout, shake, rim flash) goes through these, so an online host can send them to its guest (fxNetTake).
// Sounds carry a court position, not a pan: each screen pans them from its own camera.
const fxNet = { out: [], in: [] };
const fxHosting = () => typeof net !== 'undefined' && net.role === 'host' && !!net.link;
const fxGuest = () => typeof net !== 'undefined' && net.role === 'guest';
const fxRelay = c => { if (fxHosting() && fxNet.out.length < 48) fxNet.out.push(c); };
function fxPlay(name, lv, at) {
  fxRelay({ s: name, l: lv, p: at });
  if (!fxReady()) return;
  const pan = at && fxCam.cur ? fxPan(fxCam.cur, at[0], at[1], at[2]) : 0;
  try { SND[name](lv, pan); } catch (e) {}
}
// HOST: the cues since the last snapshot (src/net.js puts them in it). GUEST: cues from a snapshot, played next frame.
function fxNetTake() { if (!fxNet.out.length) return null; const o = fxNet.out; fxNet.out = []; return o; }
function fxNetGive(list) { if (fxLive && Array.isArray(list)) for (const c of list) if (fxNet.in.length < 64) fxNet.in.push(c); }
function fxNetPlay() {
  while (fxNet.in.length) {
    const c = fxNet.in.shift();
    if (c.s && SND[c.s]) fxPlay(c.s, c.l, c.p);
    else if (c.c) fxCallout(c.c[0], c.c[1], c.c[2], c.c[3]);
    else if (c.k) fxShake(c.k[0], c.k[1]);
    else if (c.f !== undefined && fxW.flash[c.f]) fxW.flash[c.f].t = 1;
  }
}

/* ============================================================
   CALLOUTS: big arcade words for makes, dunks, blocks and the like.
   ============================================================ */
// M113 (P.calloutPoints): the small line under each word: what happened and what it was worth, or who did it. Plain text, read by somebody who does not know the game.
const fxPts = () => rules.on ? { home: rules.box.home.pts, away: rules.box.away.pts } : null;
// Names: Blue 3 while watching, as on the live panel; your own names in a game you play; seats (Blue 1, Red 1) when an online friend reads the same line.
function fxWho(id) {
  const p = players.find(q => q.id === id); if (!p) return '';
  const n = fxHosting() ? seatName(p.id) : liveName(p);
  return 'By ' + (n === 'You' ? 'you' : n === 'Teammate' ? 'your teammate' : n === 'Defender' ? 'the defender' : n);
}
const fxTeam = team => fxHosting() ? (team === 'home' ? 'Blue' : 'Red') : TEAM_NAME[team] === 'Defender' ? 'the defender' : TEAM_NAME[team] === 'You' ? 'you' : TEAM_NAME[team];
// What basket e really added to the score: from just before it counted to the next basket of the same frame, or now. team: who got the points.
function fxWorth(e) {
  const a = e.pts0, b = fxQ.length && fxQ[0].pts0 || fxPts(); if (!a || !b) return { n: 0, team: null };
  const h = b.home - a.home, w = b.away - a.away; return h > 0 ? { n: h, team: 'home' } : w > 0 ? { n: w, team: 'away' } : { n: 0, team: null };
}
// kind: what the word does not say itself ('Dunk' under JAM). With the rules off there are no points, only baskets.
function fxBasketLine(kind, won, e) {
  if (!rules.on) return kind || 'Basket';
  if (!won.n) return (kind || 'Basket') + ', no points';
  return (kind ? kind + ' ' : '') + '+' + won.n + (e.rules && won.team !== e.rules.team ? ' to ' + fxTeam(won.team) : '');   // into the wrong basket
}
const fxLine = s => P.calloutPoints > 0 ? s : '';
const fxCall = { el: null, q: [], until: 0 };
function fxCallout(word, sub, tone, size) {
  fxRelay({ c: [word, sub || '', tone || 'good', size || 'small'] });
  if (!FX.callouts) return;
  if (fxCall.q.length > 1) fxCall.q.shift();   // never a backlog: only the latest waits
  fxCall.q.push({ word, sub: sub || '', tone: tone || 'good', size: size || 'big' });
}
function fxCalloutTick() {
  if (!fxCall.el || fxT < fxCall.until || !fxCall.q.length) return;
  const c = fxCall.q.shift(), el = fxCall.el;
  el.className = ''; void el.offsetWidth;              // restart the animation
  el.querySelector('b').textContent = c.word; el.querySelector('span').textContent = c.sub;
  el.className = 'show ' + c.tone + ' ' + c.size;
  // where it always stood (24% down the screen), or just under the score where that is lower: on a phone held sideways the score is two lines tall and the word stood on it (M113)
  const bd = document.getElementById('board').getBoundingClientRect();
  el.style.top = P.calloutPoints > 0 && bd.bottom + el.offsetHeight * 0.6 + 4 > innerHeight * 0.24 ? Math.round(bd.bottom + el.offsetHeight * 0.6 + 4) + 'px' : '';
  fxCall.until = fxT + (c.size === 'big' ? 0.8 : 0.6);
}

/* ============================================================
   ARENA: stands and crowd, LED boards on the walls, the centre logo,
   rim and board flashes, shot clocks over the boards, a vignette.
   Built on the first drawn frame, so tests and the headless sim never build it.
   ============================================================ */
const STAND_GAP = 1.1;   // m: half the gap behind a basket
const fxW = { built: false, group: null, stands: [], fill: [], crowd: [], leds: [], ledTex: null, logo: null, clocks: [], flash: [], vignette: null, bob: 0, plain: null };
function fxText(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.cv = cv; return t; }
function fxBuildArena() {
  fxW.built = true;
  fxW.plain = { bg: scene.background.clone(), rough: floor.material.roughness, hemi: hemi.intensity };
  const G = fxW.group = new THREE.Group(); scene.add(G);
  // the arena floor beyond the apron
  const outer = new THREE.Mesh(new THREE.PlaneGeometry(90, 70), new THREE.MeshLambertMaterial({ color: '#0c141b' }));
  outer.rotation.x = -Math.PI / 2; outer.position.y = -0.02; G.add(outer);
  // stands: tiers of seats with a crowd on them, one block per side, hidden like the walls when between camera and court
  const seatMat = new THREE.MeshLambertMaterial({ color: '#1a2530' }), stepMat = new THREE.MeshLambertMaterial({ color: '#24323e' });
  const head = new THREE.BoxGeometry(0.36, 0.56, 0.3), headMat = new THREE.MeshLambertMaterial();
  const palette = ['#127c74', '#127c74', '#ff7a2f', '#ff7a2f', '#d23a3a', '#f3efe6', '#1f3b70', '#ffd23f', '#3a3f46', '#8a4fd8'];
  const ROWS = 7, DEPTH = 0.8, RISE = 0.42, GAP = 0.7, SP = 0.52;
  for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    const grp = new THREE.Group(); G.add(grp);
    const along = nz ? WALL_X + 0.3 : WALL_Z + 0.3, base = (nz ? WALL_Z : WALL_X) + 0.3 + GAP;
    const spots = [], gap = [], fill = nx ? new THREE.Group() : null;   // M115: the two front rows behind a basket leave a gap for its base (src/hoop.js); fill: the seats that stand there with hoopBack off
    if (fill) { grp.add(fill); fxW.fill.push(fill); }
    for (let k = 0; k < ROWS; k++) {
      const off = base + k * DEPTH + DEPTH / 2, top = 0.35 + k * RISE;
      const box = new THREE.Mesh(new THREE.BoxGeometry(nz ? along * 2 : DEPTH, top, nz ? DEPTH : along * 2), k % 2 ? stepMat : seatMat);
      box.position.set(nx * off, top / 2, nz * off);
      const cut = fill && k < 2; if (!cut) grp.add(box);
      else { const side = along - STAND_GAP, part = (len, z, g) => { const b = new THREE.Mesh(new THREE.BoxGeometry(DEPTH, top, len), box.material); b.position.set(nx * off, top / 2, z); g.add(b); }; part(side, STAND_GAP + side / 2, grp); part(side, -STAND_GAP - side / 2, grp); part(STAND_GAP * 2, 0, fill); }
      for (let u = -along + 0.4; u < along - 0.3; u += SP) if (frand() < 0.86) (cut && Math.abs(u) < STAND_GAP + 0.2 ? gap : spots).push({ x: nz ? u + (frand() - 0.5) * 0.12 : nx * off, z: nz ? nz * off : u + (frand() - 0.5) * 0.12, y: top + 0.28 + frand() * 0.06, ph: frand() * 6.28, amp: 0.6 + frand() * 0.6, c: fxPick(palette) });
    }
    for (const [sp, g] of [[spots, grp], [gap, fill]]) {
      if (!sp.length) continue;
      const im = new THREE.InstancedMesh(head, headMat, sp.length), m = new THREE.Matrix4(), col = new THREE.Color();
      sp.forEach((s, i) => { m.makeTranslation(s.x, s.y, s.z); im.setMatrixAt(i, m); im.setColorAt(i, col.set(s.c).multiplyScalar(0.55 + frand() * 0.35)); });
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      g.add(im); fxW.crowd.push({ im, spots: sp });
    }
    fxW.stands.push({ grp, nx, nz });
  }
  // LED boards on the court side of every wall, scrolling (they hide with their wall)
  fxW.ledTex = fxText(2048, 64, (g, w, h) => {
    g.fillStyle = '#05080b'; g.fillRect(0, 0, w, h);
    g.font = 'italic 700 44px "Barlow Condensed", system-ui, sans-serif'; g.textBaseline = 'middle';
    const words = ['ZBALL', 'PLAY IT REAL', 'ZBALL', 'NEXT BUCKET WINS'];
    let x = 20; for (let i = 0; x < w; i++) { const s = words[i % words.length]; g.fillStyle = i % 2 ? '#ffd23f' : '#ff7a2f'; g.fillText(s, x, h / 2 + 2); x += g.measureText(s).width + 26; g.fillStyle = '#127c74'; g.fillRect(x, h / 2 - 5, 10, 10); x += 36; }
  });
  fxW.ledTex.wrapS = THREE.RepeatWrapping;
  for (const w of wallVis) {
    const long = w.nz !== 0, len = long ? 2 * WALL_X : 2 * WALL_Z, tex = fxW.ledTex.clone(); tex.needsUpdate = true; tex.repeat.set(len / 32, 1);
    const mat = new THREE.MeshBasicMaterial({ map: tex, color: '#ffffff' });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.5), mat);
    if (long) { p.position.set(0, 0.48, w.nz * (WALL_Z - 0.006)); p.rotation.y = w.nz > 0 ? Math.PI : 0; }
    else { p.position.set(w.nx * (WALL_X - 0.006), 0.48, 0); p.rotation.y = w.nx > 0 ? -Math.PI / 2 : Math.PI / 2; }
    w.grp.add(p); fxW.leds.push({ p, tex, mat });
  }
  // centre-court logo
  const logoTex = fxText(1024, 512, (g, w, h) => {
    g.translate(w / 2, h / 2); g.transform(1, 0, -0.18, 1, 0, 0);
    g.font = 'italic 700 300px "Barlow Condensed", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.lineWidth = 26; g.strokeStyle = 'rgba(26,14,6,.85)'; g.strokeText('ZBALL', 0, 10);
    const gr = g.createLinearGradient(0, -110, 0, 120); gr.addColorStop(0, '#fff3d6'); gr.addColorStop(0.55, '#ffb35a'); gr.addColorStop(1, '#ff6a1f');
    g.fillStyle = gr; g.fillText('ZBALL', 0, 10);
  });
  fxW.logo = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 1.65), new THREE.MeshStandardMaterial({ map: logoTex, transparent: true, depthWrite: false, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2 }));
  fxW.logo.rotation.x = -Math.PI / 2; fxW.logo.position.y = 0.003; G.add(fxW.logo);
  // per-hoop: its own rim material (to flash on a make), a light strip on the board, a shot clock on top
  for (const h of HOOPS) {
    const rm = rimMat.clone(); h.rimGroup.traverse(o => { if (o.isMesh) o.material = rm; });
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 1.8), new THREE.MeshBasicMaterial({ color: '#ff7a2f' }));
    strip.position.set(h.boardX + h.s * 0.015, BOARD.y1 + 0.02, 0); G.add(strip);
    fxW.flash.push({ h, rm, strip, t: 0 });
    const tex = fxText(128, 80, () => {});
    const face = new THREE.MeshBasicMaterial({ map: tex }), side = new THREE.MeshLambertMaterial({ color: '#11181f' });
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.42), [face, face, side, side, face, face]);
    box.position.set(h.boardX + h.s * 0.18, BOARD.y1 + 0.26, 0); G.add(box);
    fxW.clocks.push({ box, tex, shown: null });
  }
  // a dark vignette around the screen edge
  const v = fxW.vignette = document.createElement('div'); v.id = 'fxvig'; canvas.after(v);   // right over the canvas, under every overlay
  fxApply();
}
function fxDrawClock(c, txt, low) {
  const g = c.tex.cv.getContext('2d'), w = c.tex.cv.width, h = c.tex.cv.height;
  g.fillStyle = '#07090b'; g.fillRect(0, 0, w, h);
  g.font = '700 70px "Barlow Condensed", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = low ? '#ff3b2f' : '#ffb000'; g.shadowBlur = 14; g.fillStyle = low ? '#ff5a4a' : '#ffc23a'; g.fillText(txt, w / 2, h / 2 + 4);
  c.tex.needsUpdate = true;
}

// Apply the presentation settings: arena look, scoreboard style, volume.
function fxApply() {
  document.body.classList.toggle('fx-board', FX.board === 'arcade');
  fxVolume();
  if (fxApply.panel) for (const c of fxApply.panel.controllers) c.updateDisplay();
  if (!fxW.built) return;
  const arc = FX.arena === 'arcade';
  fxW.group.visible = arc; fxW.vignette.style.display = arc ? '' : 'none';
  for (const l of fxW.leds) l.p.visible = arc;
  scene.background.set(arc ? '#0a1117' : fxW.plain.bg);
  floor.material.roughness = arc ? 0.34 : fxW.plain.rough;
  hemi.intensity = arc ? fxW.plain.hemi * 0.92 : fxW.plain.hemi;
  for (const f of fxW.flash) if (!arc) f.rm.emissive.set(0);
}

/* ============================================================
   THE FRAME: read the game, make noise and pictures. Called from frame() in src/loop.js.
   ============================================================ */
let fxT = 0;
const fxS = { vy: 0, vx: 0, sp: 0, rim: null, rimOut: false, dunk: null, ctl: null, lr: null, makes: 0, box: null, phase: null, tick: null, horn: false, ft: null, bodies: {}, crowdW: 0 };
const fxCam = { trauma: 0, punch: 0, v: null };
const fxShake = (a, punch) => { fxRelay({ k: [a, punch || 0] }); if (!FX.shake) return; fxCam.trauma = Math.min(1, fxCam.trauma + a); if (punch) fxCam.punch = Math.max(fxCam.punch, punch); };
const fxBox = () => ({ h: rules.box.home.pts, a: rules.box.away.pts, pf: rules.box.home.pf + rules.box.away.pf, stl: { home: rules.box.home.stl, away: rules.box.away.stl },
  stlBy: Object.fromEntries(players.map(p => [p.id, (STATS.pbox[p.id] || {}).stl || 0])), late: { home: rules.box.home.tovClock, away: rules.box.away.tovClock },   // M113: who
  and: rules.box.home.andOne + rules.box.away.andOne, clk: rules.box.home.tovClock + rules.box.away.tovClock, ftm: rules.box.home.ftm + rules.box.away.ftm });
const fxScoreLine = () => rules.on ? TEAM_NAME.home.toUpperCase() + ' ' + rules.box.home.pts + ' : ' + rules.box.away.pts + ' ' + TEAM_NAME.away.toUpperCase() : score.makes + ' / ' + score.att;

function fxPan(cam, x, y, z) {
  if (!fxCam.v) fxCam.v = new THREE.Vector3();
  const v = fxCam.v.set(x, y, z).project(cam); return Math.max(-0.85, Math.min(0.85, v.x * 0.8));
}

function fxFrame(dt, cam) {
  try { fxFrameInner(dt, cam); }
  catch (e) { if (!fxFrame.err) { fxFrame.err = true; log('ERROR', 'Presentation (fx.js): ' + (e && e.message || e)); } }
}
function fxFrameInner(dt, cam) {
  if (!fxLive) {
    fxLive = true;
    fxCall.el = document.createElement('div'); fxCall.el.id = 'callout'; fxCall.el.innerHTML = '<b></b><span></span>'; document.body.appendChild(fxCall.el);
    fxBuildArena();
  }
  fxT += dt;
  const vk = gameMenu.open + ':' + gameMenu.backdrop;
  if (fxA.ctx && fxVolume.menu !== vk) { fxVolume.menu = vk; fxVolume(); }
  fxCam.cur = cam;
  const paused = gameMenu.paused;
  if (fxGuest()) { fxQ.length = 0; fxNetPlay(); fxS.box = null; fxS.lr = ctl.lastRelease; fxS.rim = null; fxS.bodies = {}; fxAfterCues(dt, cam); return; }
  const b = ballBody.translation(), v = ballBody.linvel(), r = P.ballRadius, sp = Math.hypot(v.x, v.y, v.z);
  const atB = [b.x, b.y, b.z];

  // --- shot results, combined with what the rules did with them in the same frame
  const box = rules.on ? fxBox() : null, pb = fxS.box;
  if (box && pb && (box.h < pb.h || box.a < pb.a || box.pf < pb.pf)) fxS.box = null;   // a new game reset the box score
  const prevBox = fxS.box || box;
  let stuffed = false, won = { n: 0, team: null };
  while (fxQ.length) {
    const e = fxQ.shift(), mine = !e.rules || e.rules.team === 'home';   // "home" is always your team
    if (e.why === 'stuffed' || e.why === 'blocked' && e.finish === 'dunk') stuffed = true;   // M128: no slam where a hand stopped it
    if (e.made) {
      won = fxWorth(e);
      const three = e.rules ? !!e.rules.three : e.kind === 'shot' && e.dist > 6.75, swish = !e.rim && !e.board, ft = e.rules && e.rules.ft;
      if (swish || e.finish === 'dunk') fxPlay('swish', e.finish === 'dunk' ? 0.7 : 1, atB);
      else fxPlay('swish', 0.55, atB);
      if (ft) { fxPlay('cheer', mine ? 0.35 : 0.12); continue; }
      // big words only for big moments (dunks, threes); a swish or bank gets a small one; everything else just sound
      let word = null, kind = '', size = 'small', lv = 0.5;
      if (e.finish === 'dunk') { word = fxPick(['SLAM', 'JAM']); kind = 'Dunk'; size = 'big'; lv = 1; fxShake(0.25); }
      else if (three) { word = swish ? 'SPLASH' : 'THREE'; kind = swish ? 'Three' : ''; size = 'big'; lv = 0.85; fxShake(0.12); }
      else if (swish && e.kind === 'shot') { word = 'SWISH'; lv = 0.65; }
      else if (e.board && !e.rim && e.kind === 'shot') { word = 'BANK'; lv = 0.6; }
      if (word) fxCallout(word, fxLine(fxBasketLine(kind, won, e)), mine ? 'good' : 'opp', size);
      if (mine) fxPlay('cheer', lv); else fxPlay('aww', 0.6);
      if (mine && score.streak >= 3 && (score.streak === 3 || score.streak % 2 === 1) && !e.rules) fxCallout(score.streak + ' STRAIGHT', fxLine('Baskets in a row'), 'hot', 'small');
      fxW.flash.forEach((f, i) => { if (Math.abs(b.x - f.h.x) < 4) { f.t = 1; fxRelay({ f: i }); } });
    } else if (e.why === 'blocked' || e.why === 'stuffed') {
      fxCallout(e.why === 'stuffed' ? 'STUFFED' : 'BLOCKED', fxLine(fxWho(e.by)), mine ? 'opp' : 'good', 'big');
      fxShake(0.35); fxPlay(mine ? 'aww' : 'ooh', 1); if (!mine) fxPlay('cheer', 0.6);
    } else if (e.type === 'Airball' && e.kind === 'shot') { fxPlay('ooh', 0.5); }
    else if (rules.on && e.kind === 'shot' && e.rim && mine && e.dist > 2) fxPlay('aww', 0.35);
  }

  // --- the rules: and-ones, steals, fouls, shot clock, the end of the game
  if (box && prevBox) {
    if (box.and > prevBox.and) fxCallout('AND ONE', fxLine('+' + won.n + ' and a free throw'), 'good', 'big');
    if (box.pf > prevBox.pf) fxPlay('whistle');
    if (box.stl.home > prevBox.stl.home) { fxCallout('STEAL', fxLine(fxWho((players.find(p => p.team === 'home' && box.stlBy[p.id] > (prevBox.stlBy[p.id] || 0)) || {}).id)), 'good', 'small'); fxPlay('cheer', 0.6); }
    if (box.stl.away > prevBox.stl.away) fxPlay('aww', 0.6);
    if (box.clk > prevBox.clk) fxCallout('SHOT CLOCK', fxLine(cap(fxTeam(box.late.home > prevBox.late.home ? 'home' : 'away')) + ' ran out of time'), 'cold', 'small');
  }
  fxS.box = box;
  if (rules.horn && !fxS.horn) { fxPlay('buzzer', 0.9); fxShake(0.08); }
  fxS.horn = rules.horn;
  if (rules.phase !== fxS.phase) {
    if (rules.phase === 'over' && fxS.phase) { fxPlay('buzzer', 1.6); fxCallout('FINAL', fxScoreLine(), rules.box.home.pts >= rules.box.away.pts ? 'good' : 'opp', 'big'); fxPlay('cheer', 1); }
    if (rules.on && fxS.phase === 'off') fxPlay('whistle');
    fxS.phase = rules.phase;
  }
  // shot clock: a tick for each of the last five seconds
  const scOn = rules.on && P.shotClock > 0 && rules.phase === 'live' && rules.shotRunning;
  const sc = scOn ? Math.ceil(Math.max(0, rules.shot) - 1e-9) : null;
  if (sc !== null && sc !== fxS.tick && sc <= 5 && sc > 0 && !paused) fxPlay('tick');
  fxS.tick = sc;

  // --- contacts: floor bounces, the rim, the board
  if (P.dunkCueTouch > 0) fxDunkCue(atB, Math.abs(fxS.vx)); else fxS.dunk = null;
  if (!paused) {
    if (fxS.vy < -0.6 && v.y > 0.15 && b.y - r < 0.12) fxPlay('bounce', clamp01(-fxS.vy / 7) * 0.9 + 0.1, atB);
    if (fxS.rim !== null && lastRimHit !== fxS.rim) {
      const lv = clamp01(Math.max(fxS.sp, sp) / 9);
      const clank = P.brickByShot > 0 ? fxBrick() : 1;
      if (clank > 0) fxPlay('rim', (0.15 + lv * 0.85) * clank, atB);
      if (lv > 0.75) fxShake(0.08);
    }
    for (const h of HOOPS) {
      if (Math.abs(b.x - h.boardX) < r + 0.1 && Math.abs(b.z) < BOARD.hw + 0.05 && b.y > BOARD.y0 - 0.05 && b.y < BOARD.y1 + 0.05 && fxS.vx * h.s > 0.4 && v.x * h.s < 0.1) {
        if (fxS.dunk && fxS.dunk.skip) { fxS.dunk.skip = false; continue; }   // M133: this touch has had its thud
        fxPlay('board', clamp01(Math.abs(fxS.vx) / 8) * 0.85 + 0.15, atB);
      }
    }
  }
  fxS.rim = lastRimHit; fxS.vy = v.y; fxS.vx = v.x; fxS.sp = sp;

  // --- hands: catches, passes, and the slam of a dunk
  if (fxS.ctl === 'free' && ctl.state !== 'free') fxPlay('catch', 0.8, atB);
  fxS.ctl = ctl.state;
  const lr = ctl.lastRelease;
  if (lr && lr !== fxS.lr) {
    if (lr.finish === 'dunk' && P.dunkCueTouch > 0) {}   // M133: fxDunkCue has it
    else if (lr.finish === 'dunk' && !stuffed) { fxPlay('rim', 1, atB); fxPlay('board', 0.55, atB); fxShake(0.55, 1); fxPlay('ooh', 0.7); }
    else if (lr.kind !== 'shot') fxPlay('whoosh', 0.8, atB);
  }
  fxS.lr = lr;

  // --- feet: squeaks on hard cuts and stops, thuds on landing
  if (!paused && dt > 0) {
    const bodies = [['you', player.position, pl.grounded]];
    if (def.on) bodies.push(['def', defGroup.position, def.grounded]);
    if (P.mateOn) bodies.push(['mate', mateGroup.position, true]);
    for (const [id, p, grounded] of bodies) {
      const s = fxS.bodies[id] || (fxS.bodies[id] = { x: p.x, z: p.z, vx: 0, vz: 0, g: grounded, cool: 0 });
      const vx = (p.x - s.x) / dt, vz = (p.z - s.z) / dt;
      const ax = vx - s.vx, az = vz - s.vz, acc = Math.hypot(ax, az) / dt, spd = Math.max(Math.hypot(vx, vz), Math.hypot(s.vx, s.vz));
      s.cool -= dt;
      if (grounded && s.g && s.cool <= 0 && acc > 22 && acc < 400 && spd > 2.2) { fxPlay('squeak', clamp01(acc / 60) * 0.7 + 0.3, [p.x, 0, p.z]); s.cool = 0.28 + frand() * 0.2; }
      if (grounded && !s.g) fxPlay('land', 0.7, [p.x, 0, p.z]);
      s.vx += (vx - s.vx) * 0.6; s.vz += (vz - s.vz) * 0.6; s.x = p.x; s.z = p.z; s.g = grounded;
    }
  }

  fxAfterCues(dt, cam);
}

// What both screens run every frame, host or guest: the crowd, the arena, callouts on screen, the camera.
function fxAfterCues(dt, cam) {
  // --- crowd bed level and the visual crowd bob
  if (fxA.ctx && fxA.crowdG) {
    fxA.crowdT = (fxA.crowdT || 0) + dt;
    const base = !FX.crowd || !fxCrowdOn() ? 0 : 0.07;
    fxA.crowdLevel *= Math.exp(-dt / 1.6);
    const tgt = base * (1 + 2.8 * fxA.crowdLevel);
    fxA.crowdG.gain.setTargetAtTime(tgt, fxA.ctx.currentTime, 0.12);
    fxA.crowdF.frequency.setTargetAtTime(600 + 900 * fxA.crowdLevel, fxA.ctx.currentTime, 0.15);
  }
  fxArenaTick(dt);
  fxCalloutTick();

  // --- camera: shake from trauma, and a punch in on dunks
  fxCam.trauma = Math.max(0, fxCam.trauma - dt * 1.5); fxCam.punch = Math.max(0, fxCam.punch - dt * 2.2);
  if (FX.shake && (fxCam.trauma > 0 || fxCam.punch > 0)) {
    const s = fxCam.trauma * fxCam.trauma, amp = cam.isOrthographicCamera ? 0.45 : 0.3, k = fxT * 37;
    const ox = s * amp * (Math.sin(k) * 0.6 + Math.sin(k * 1.73 + 1.1) * 0.4), oy = s * amp * (Math.sin(k * 1.31 + 2.3) * 0.6 + Math.sin(k * 2.11) * 0.4);
    cam.position.add(new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0).multiplyScalar(ox));
    cam.position.add(new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1).multiplyScalar(oy));
    const pu = Math.sin(Math.min(1, fxCam.punch) * Math.PI / 2) * fxCam.punch;
    if (cam.isOrthographicCamera) { const z = 1 - 0.07 * pu; cam.left *= z; cam.right *= z; cam.top *= z; cam.bottom *= z; cam.updateProjectionMatrix(); }
    else cam.position.add(new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 2).multiplyScalar(-0.9 * pu));
  }
}

function fxArenaTick(dt) {
  if (!fxW.built || FX.arena !== 'arcade') return;
  // the stands hide with their walls (between the camera and the court)
  for (const s of fxW.stands) s.grp.visible = !viewHides(s.nx, s.nz);
  for (const g of fxW.fill) g.visible = !(P.hoopBack > 0);
  // LED boards scroll; they flash brighter with the crowd
  const glow = 0.75 + 0.6 * (fxA.crowdLevel || 0) * (0.5 + 0.5 * Math.sin(fxT * 18));
  for (const l of fxW.leds) { l.tex.offset.x = (l.tex.offset.x + dt * 0.035) % 1; l.mat.color.setScalar(Math.min(1.4, glow)); }
  // rim and strip flash after a make
  for (const f of fxW.flash) {
    f.t = Math.max(0, f.t - dt * 1.4);
    f.rm.emissive.setRGB(1, 0.42, 0.05).multiplyScalar(f.t * 1.6);
    f.strip.material.color.setRGB(1, 0.48 + 0.5 * f.t, 0.18 + 0.8 * f.t).multiplyScalar(0.55 + 0.9 * f.t);
  }
  // the crowd stands and bounces when it cheers
  const lv = fxA.ctx ? fxA.crowdLevel || 0 : 0;
  if (lv > 0.02 || fxW.bob > 0) {
    fxW.bob = lv > 0.02 ? 1 : 0;
    const m = new THREE.Matrix4();
    for (const c of fxW.crowd) {
      if (!c.im.parent.visible) continue;
      c.spots.forEach((s, i) => { m.makeTranslation(s.x, s.y + Math.max(0, Math.sin(fxT * 9 + s.ph)) * 0.22 * lv * s.amp, s.z); c.im.setMatrixAt(i, m); });
      c.im.instanceMatrix.needsUpdate = true;
    }
  }
  // shot clocks over the boards
  const on = rules.on && P.shotClock > 0;
  for (const c of fxW.clocks) {
    c.box.visible = on;
    if (!on) continue;
    const txt = rules.phase === 'over' ? '--' : String(Math.ceil(Math.max(0, rules.shot) - 1e-9)), low = +txt <= 5;
    if (txt !== c.shown) { c.shown = txt; fxDrawClock(c, txt, low); }
  }
}

fxApply();
// The Presentation folder in the tuning panel: the same settings as the game menu.
{
  const f = gui.addFolder('Presentation (sound, callouts, arena)').close();
  const on = (k, name, tip) => { const c = f.add(FX, k).name(name).onChange(v => fxSet(k, v)); c.domElement.title = tip; return c; };
  on('sound', 'Sound (M)', 'All sound effects. M toggles it.');
  f.add(FX, 'volume', 0, 10, 1).name('Volume').onChange(v => fxSet('volume', v)).domElement.title = 'Master volume.';
  on('crowd', 'Crowd', 'The crowd murmur, cheers and groans.');
  on('callouts', 'Callouts', 'Big words for dunks, threes, swishes, blocks and steals.');
  add(f, 'calloutPoints', 0, 1, 1, 'Callouts say what they were worth (0/1)', 'M113, words only. On: a small line under the big word says what happened and the points it gave, or who did it. Off: the big word alone.');
  on('shake', 'Camera shake', 'The camera shakes on dunks, blocks and hard rim hits.');
  f.add(FX, 'arena', { Arcade: 'arcade', Plain: 'plain' }).name('Arena').onChange(v => fxSet('arena', v)).domElement.title = 'Arcade: stands and crowd, LED boards, rim flashes. Plain: the bare court.';
  f.add(FX, 'board', { Arcade: 'arcade', Plain: 'plain' }).name('Scoreboard').onChange(v => fxSet('board', v)).domElement.title = 'The scoreboard style.';
  fxApply.panel = f;
}
