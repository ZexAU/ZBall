// inject.js (brief H1): put into a running copy of the game (sim/context.js), after src/ has loaded. Nothing in src/ is changed on disk.
// CATCH.mode: 0 A as it is; 1 B reaction + decision time after every ball he gets; 2 C the same, but the ball's time in the air counts;
// 3 D as C, but what he does first is settled a hand-time before he does it, and is not looked at again.
// CATCH.hands: s from the catch to the first act, at the least (C and D). CATCH.runOn: how he spends the wait if he is running (over CATCH.run m/s):
// 1 keeps the line he was running (a dribble starts, as a stick push does from a catch); 0 lets the stick go; 2 keeps the line unless it takes him over a boundary.
// It also records every spell on the ball (in mode 0 too, where it only reads: run.js --same proves it).
(() => {
  const C = globalThis.CATCH = { mode: 0, hands: 0.2, runOn: 1, run: 2.5, sp: null, spells: [], prev: null, lastBox: null, film: null, frames: [], hist: [] };
  const r3 = v => v == null ? null : Math.round(v * 1000) / 1000, pos = p => { const t = fivePos(p); return { x: t.x, z: t.z }; };
  const posOf = p => { if (p === CTX.att) return playerBody.translation(); if (p === CTX.dfn) return defBody.translation(); if (p === CTX.off) return mate; return p.h; };
  const velOf = p => p === CTX.att ? pl : p === CTX.dfn ? def : p === CTX.off ? mate : p.h;
  const gapOf = p => { const a = posOf(p); let g = 99; for (const q of players) if (playerOn(q) && q.team !== p.team) { const t = posOf(q); g = Math.min(g, Math.hypot(t.x - a.x, t.z - a.z)); } return g; };
  // what ended a hold: the reason the game gives
  const ss0 = setState; let lastWhy = '';
  // the last two things the ball came off (a hand letting go, a body, the rim, the board): a man's own fumble before he has it does not start the clock again
  const T = C.off = [{ t: -1, p: null }]; const touch = p => { const l = T[0]; if (l.p && l.p === p) { l.last = simTime; return; } T.unshift({ t: simTime, p }); if (T.length > 4) T.pop(); };
  const manOf = (w, p) => p && p.id ? p : w === 'you' ? CTX.att : w === 'mate' ? CTX.off : w === 'def' ? CTX.dfn : w === 'help' ? CTX.help : null;
  const airOf = p => { const l = T.find(x => x.p !== p); return l ? Math.max(0, simTime - l.t) : 0; };
  setState = function (st, why) { if (ctl.state !== st) { lastWhy = why || ''; if (st === 'free') touch(null); } return ss0(st, why); };
  const rt0 = rulesTouch; rulesTouch = function (...a) { if (ctl.state === 'free') touch(manOf(a[0], a[1])); return rt0.apply(this, a); };   // off a body
  let trk = null, rim = false, board = false;

  // ---- after every physics step ----
  C.step = () => {
    if (track !== trk) { trk = track; rim = board = false; }
    if (track && ctl.state === 'free') { if (track.rim && !rim) { rim = true; touch(null); } if (track.board && !board) { board = true; touch(null); } }
    if (C.mode > 1) { C.hist.push({ t: simTime, m: players.filter(playerOn).map(q => { const t = posOf(q), v = velOf(q); return { q, x: t.x, z: t.z, vx: v.vx || 0, vz: v.vz || 0 }; }) }); while (C.hist.length > 2 && C.hist[1].t < simTime - 0.7) C.hist.shift(); }
    const held = (ctl.state === 'held' || ctl.state === 'dribble') && rules.phase === 'live', on = held ? CTX.att : null, b = rules.box, ib = rules.inbound;
    const now = { on, reb: b.home.oreb + b.home.dreb + b.away.oreb + b.away.dreb, stl: b.home.stl + b.away.stl, ib: ib ? ib.stage : null,
      out: b.home.tovOut + b.away.tovOut, tov: b.home.tov + b.away.tov, viol: b.home.tovViol + b.away.tovViol, clk: b.home.tovClock + b.away.tovClock, blk: 0, src: loose.src, am: !!rules.afterMake };
    const was = C.prev || now; let s = C.sp;
    if (s && on !== s.p) {                                  // the spell is over
      s.end = simTime; s.why = rules.phase !== 'live' ? (now.viol > was.viol ? 'violation' : now.clk > was.clk ? 'shot clock' : 'whistle') : ctl.state === 'free' ? lastWhy : on ? 'taken' : 'other';
      if (now.out > was.out && was.on === s.p) s.why = 'carried out';
      C.last = s; C.sp = null;
    }
    if (C.last && now.tov > was.tov && simTime - C.last.end < 6) { const l = C.last; if (!l.tov) l.tov = l.why === 'carried out' ? 'carried out' : now.stl > was.stl ? (/pass|lob/.test(l.why) ? 'pass taken' : /knocked|poke|strip/.test(l.why) ? 'poked' : 'lost: ' + l.why) : now.out > was.out ? (/pass|lob/.test(l.why) ? 'pass out' : 'ball out') : now.viol > was.viol ? 'violation' : now.clk > was.clk ? 'shot clock' : 'foul'; }
    if (on && !C.sp) {
      const fetch = now.ib === 'hold' || (now.ib === 'fetch') || was.am, L = C.last, stl = now.stl > was.stl, reb = now.reb > was.reb, pass = L && PASS_SOURCES.includes(loose.src) && L.p.team === on.team && L.p !== on;
      const how = fetch ? 'fetch' : was.ib === 'pass' ? (stl ? 'steal' : 'throw-in') : reb ? 'rebound' : stl ? 'steal' : pass ? 'pass' : L && L.p === on && simTime - L.end < 1.5 ? 'regained' : 'loose';
      const direct = was.on && was.on !== on, t = posOf(on);
      s = C.sp = { n: C.spells.length, p: on, id: on.id, t: simTime, how, air: direct ? 0 : airOf(on), from: L ? L.id : null, fromT: L ? L.end : null, x: t.x, z: t.z, vx: pl.vx, vz: pl.vz, v: Math.hypot(pl.vx, pl.vz), gap: gapOf(on), up: !pl.grounded, mode: C.mode, first: null, dr: null, act: null };
      C.spells.push(s);
      const bot = on.bot || (on.id === 'home1' && typeof homeBot !== 'undefined' ? homeBot : null);
      if (C.mode > 0 && how !== 'fetch' && bot) {
        const iq = bot.iq, need = bot.react + iq.readLag() + P.botDecide * (0.7 + 0.6 * Math.random()) + iq.decideLag();
        s.need = need; s.ready = C.mode === 1 ? simTime + need : Math.max(simTime + C.hands, simTime - s.air + need); s.lookT = C.mode === 3 ? Math.max(simTime, s.ready - C.hands) : s.ready; s.wait = true;
        bot.choice = null; bot.pend = null; bot.shot = null; bot.spot = null;
        if (C.mode > 1) { const lag = bot.react + iq.readLag(), H = C.hist.filter(h => h.t >= simTime - lag - 0.05);   // he watched the others while the ball came
          bot.hist5 = { me: on, last: simTime, s: H.map(h => ({ t: h.t, m: h.m.filter(o => o.q.team !== on.team) })) };
          bot.hist = H.map(h => { const g = h.m.find(o => o.q === CTX.dfn) || h.m[0]; return { t: h.t, x: g.x, z: g.z }; }); }
        else { bot.hist = []; bot.hist5 = null; }
      }
    }
    if (on && C.sp && ctl.state === 'dribble' && C.sp.dr == null) C.sp.dr = simTime;
    if (C.film && simTime >= C.film[0] && simTime <= C.film[1] && (!C.filmHz || Math.floor(simTime * C.filmHz) !== Math.floor((simTime - 1 / P.hz) * C.filmHz))) { const bb = ballBody.translation();
      C.frames.push({ t: r3(simTime), g: r3(rules.game), run: rules.phase === 'live' && !rules.inbound && !rules.afterMake, b: [r3(bb.x), r3(bb.y), r3(bb.z)], st: ctl.state, on: on && on.id, pend: ctl.pending ? ctl.pending.kind : null, wait: !!(C.sp && C.sp.wait), men: players.filter(playerOn).map(q => { const t = posOf(q), v = velOf(q); return [q.id, r3(t.x), r3(t.z), r3(v.yaw || 0), r3(Math.hypot(v.vx || 0, v.vz || 0))]; }) }); }
    C.prev = now;
  };

  // ---- the bot's input ----
  const move0 = Bot.prototype.offenceMove, keeps0 = fiveKeepsPass;
  fiveKeepsPass = function (pd) { const s = C.sp; if (C.mode === 3 && s && s.locked && !s.lockDone) { s.lockDone = true; return false; } const k = keeps0(pd); if (k && s) s.kept = (s.kept || 0) + 1; return k; };
  function hold(bot, s) {
    const V = bot.view(), near = V.dDef < bot.k.protectDist, o = { ...BOT_NEUTRAL, protect: near };
    if (simTime + 1e-9 >= s.lookT && C.mode === 3 && !s.locked) { bot.choice = null; bot.pend = null; bot.decide(V); s.locked = true; s.lockK = bot.choice && bot.choice.k; }
    if (s.v < C.run || !C.runOn || deadBall()) return o;
    if (C.runOn === 2) { const t = s.ready - simTime, d = pl.vx * pl.vx + pl.vz * pl.vz, stop = Math.sqrt(d) / (2 * Math.max(1, P.realDecel || 6)), p = playerBody.translation(), k = t + stop + 0.1; if (isOut(p.x + pl.vx * k, p.z + pl.vz * k, 0.3)) { s.braked = true; return o; } }
    const jog = P.jogSpeed; s.ran = true;
    return { ...o, ...botStick(s.vx, s.vz, Math.max(0.55, Math.min(1, s.v / jog))), sprint: s.v > jog * 1.1 && !near, protect: false };
  }
  Bot.prototype.offenceMove = function () {
    const s = C.sp, inHand = ctl.state === 'held' || ctl.state === 'dribble';
    if (!s || !inHand || s.p !== CTX.att || rules.phase !== 'live' || (rules.inbound && rules.inbound.stage === 'hold')) return move0.call(this);
    let o;
    if (C.mode > 0 && s.wait && !ctl.pending && !this.shot) {
      if (simTime + 1e-9 < s.ready) return hold(this, s);
      s.wait = false;
      if (this.thinkT < 0) { this.tempo = this.iq.tempo(); this.exNew = true; }
      if (C.mode === 3 && s.locked && this.choice) { this.thinkT = simTime + 0.1; this.since = simTime; } else { this.choice = null; this.pend = null; this.thinkT = simTime; }
    }
    o = move0.call(this);
    if (s.act == null && (o.pass || o.lob || o.bounce)) { s.act = simTime; s.actK = 'pass'; }
    if (s.act == null && this.shot) { s.act = simTime; s.actK = 'shot'; }
    if (s.first == null) {
      let k = null;
      if (o.pass || o.lob || o.bounce) k = 'pass'; else if (this.shot) k = 'shot';
      else { const m = Math.hypot(o.x, o.y); if (m > 0.3) { const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = -fz, rz = fx, wx = o.x * rx + o.y * fx, wz = o.x * rz + o.y * fz, c = (wx * s.vx + wz * s.vz) / (Math.hypot(wx, wz) * (s.v || 1));
        if (s.v < 1 || c < Math.cos(Math.PI / 6)) k = 'move ' + (this.choice ? this.choice.k : '?'); } }
      if (k) { s.first = simTime; s.firstK = k; s.gap1 = gapOf(s.p); }
    }
    return o;
  };
  C.out = () => C.spells.map(s => { const o = {}; for (const k in s) if (k !== 'p') o[k] = typeof s[k] === 'number' ? r3(s[k]) : s[k]; return o; });
})();
