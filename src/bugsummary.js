// bugsummary.js: reads a bug log's tick table (src/buglog.js) and writes the short summary that sits at the top of
// the file: what happened in the window and what looks wrong. Pure functions of the file's data: no game state, so the
// game (at export) and tools/buglog.js (reading a file) run the same code and can never disagree.
'use strict';

// the file's columns back to numbers: { n, tick0, col(name) -> Float64Array (NaN = not known), word(name) -> array of strings }
function bugDecode(d) {
  const T = d.ticks, n = T.n, defs = {}; for (const c of d.schema.columns) defs[c.name] = c.step;
  const cache = {};
  const col = name => {
    if (cache[name]) return cache[name];
    const raw = T.cols[name], step = defs[name] === undefined ? 1 : defs[name], out = new Float64Array(n);
    if (!raw) { out.fill(NaN); return (cache[name] = out); }
    let prev = 0;
    for (let i = 0; i < n; i++) {
      const v = raw[i];
      if (v === null || v === undefined) { out[i] = NaN; continue; }
      if (step === 'w') out[i] = v; else { prev += v; out[i] = step === 1 ? prev : prev * step; }
    }
    return (cache[name] = out);
  };
  const word = name => Array.from(col(name), v => Number.isFinite(v) ? d.words[v] || '' : '');
  return { n, tick0: T.tick0, col, word };
}

const BUG_SUM_PLAYERS = ['h1', 'a1', 'h2', 'a2'];
function bugSummarize(d) {
  const D = bugDecode(d), n = D.n, lines = [], anomalies = [];
  const sim0 = n > 1 ? D.col('sim') : null, span = sim0 ? sim0[n - 1] - sim0[0] : 0;
  const hz = span > 0 ? (n - 1) / span : (d.hz || 120);   // rows a second: the step rate, or the snapshot rate in a guest's file (its rows are the host's, as received)
  const out = { seconds: +(span > 0 ? span : n / hz).toFixed(1), ticks: n, frames: d.frames.length, lines, anomalies, counts: {} };
  if (!n) { lines.push('No physics steps in the window (the game was paused, or this is a guest with no rows yet).'); return out; }
  const sim = D.col('sim'), tAt = i => sim[i], ev = d.events;
  for (const e of ev) out.counts[e[2]] = (out.counts[e[2]] || 0) + 1;
  const sh = D.col('scoreHome'), sa = D.col('scoreAway'), last = n - 1;
  const mode = d.header.game, netw = d.header.net;
  lines.push((mode.teamSize === 2 ? '2v2' : '1v1') + ', rules ' + mode.rules + (mode.watchBots ? ', watching bots' : '') + ', ' + (netw.role === 'off' ? 'offline' : netw.role + ' online') + '. ' + out.seconds + ' s of play, ' + n + ' steps, ' + d.frames.length + ' frames.');
  if (Number.isFinite(sh[last])) lines.push('Score ' + (Number.isFinite(sh[0]) ? sh[0] + ':' + sa[0] + ' to ' : '') + sh[last] + ':' + sa[last] + '.');
  const c = out.counts, bits = [];
  for (const [k, label] of [['shot', 'shots'], ['block', 'blocks'], ['steal', 'steals'], ['rebound', 'rebounds'], ['foul', 'fouls'], ['violation', 'violations'], ['turnover', 'turnover counts'], ['catch', 'catches'], ['pickup', 'dribble pick-ups'], ['dribble_start', 'dribbles started'], ['pass', 'passes'], ['possession', 'possession changes']]) if (c[k]) bits.push(c[k] + ' ' + label);
  if (bits.length) lines.push('Events: ' + bits.join(', ') + '.');
  const made = ev.filter(e => e[2] === 'shot_result' && /^made/.test(e[4])).length, miss = ev.filter(e => e[2] === 'shot_result' && /^missed/.test(e[4])).length;
  if (made + miss) lines.push('Shots: ' + made + ' made, ' + miss + ' missed.');
  if (d.marks && d.marks.length) lines.push('Marked: ' + d.marks.map(m => 't ' + (m.t).toFixed(1) + (m.note ? ' "' + m.note + '"' : '') + ' (by ' + m.by + ')').join('; ') + '.');

  // ---- anomalies. Each one is a thing worth looking at, with the plain reasons it might be fine ("why").
  const add = (i0, i1, kind, who, text, why) => anomalies.push({ tick: D.tick0 + i0, t: +tAt(i0).toFixed(2), secs: +((i1 - i0 + 1) / hz).toFixed(2), kind, who, text, why: why || '' });
  const phase = D.word('phase'), bstate = D.word('bstate'), owner = D.word('owner'), pivot = D.col('pivot'), pvx = D.col('pivotX'), pvz = D.col('pivotZ');
  const poss = D.word('poss');
  for (const id of BUG_SUM_PLAYERS) {
    const on = D.col(id + '.on'), x = D.col(id + '.x'), z = D.col(id + '.z'), vx = D.col(id + '.vx'), vz = D.col(id + '.vz'), air = D.col(id + '.air');
    const ix = D.col(id + '.ix'), iy = D.col(id + '.iy'), btn = D.col(id + '.btn'), role = D.word(id + '.role'), ctrl = D.word(id + '.ctrl'), state = D.word(id + '.state');
    // 1. input held, no movement
    for (let i = 0, from = -1; i <= n; i++) {
      const held = i < n && on[i] === 1 && Math.hypot(ix[i] || 0, iy[i] || 0) > 0.5 && air[i] !== 1 && Math.hypot(vx[i], vz[i]) < 0.1;
      if (held) { if (from < 0) from = i; continue; }
      if (from >= 0 && (i - from) >= 0.75 * hz) {
        const m = Math.floor((from + i - 1) / 2);
        const why = [];
        if (phase[m] !== 'live' && phase[m] !== 'off') why.push('the rules phase is "' + phase[m] + '" (a dead ball or a free throw holds players)');
        if (owner[m] === id && ((pivot[m] !== 0 && Number.isFinite(pivot[m])) || bstate[m] === 'caught' || bstate[m] === 'dead')) why.push('holding a ' + (bstate[m] === 'dead' ? 'dead' : 'caught') + ' ball: the pivot rules keep the feet down and the stick only steps (look at the pivot columns if that looks wrong)');
        if (Math.abs(x[m]) > 13.5 || Math.abs(z[m]) > 7.1) why.push('against the boundary');
        if (/receiving|calling/.test(state[m])) why.push('waiting for a pass');
        add(from, i - 1, 'no_move', id, id + ' (' + ctrl[m] + ', ' + role[m] + ', ' + state[m] + ') held the stick ' + ((i - from) / hz).toFixed(2) + ' s (' + (ix[m] || 0).toFixed(2) + ', ' + (iy[m] || 0).toFixed(2) + ') and did not move (speed under 0.1 m/s)', why.join('; '));
      }
      from = -1;
    }
    // 2. a button pressed with no effect: only for the player who has the ball
    const bits = [[32, 'dribble', 'dribble_start'], [4, 'pass', 'release'], [2, 'shoot', 'release']];
    for (let i = 1; i < n; i++) {
      const b = btn[i] || 0, pb = btn[i - 1] || 0, pressed = b & ~pb;
      if (!pressed || on[i] !== 1 || owner[i] !== id || ctrl[i] === 'bot') continue;
      for (const [bit, name, want] of bits) {
        if (!(pressed & bit)) continue;
        const end = Math.min(n - 1, i + Math.round(0.6 * hz)); if (i + 0.6 * hz > n) continue;
        const t0 = tAt(i), t1 = tAt(end);
        const seen = ev.some(e => e[1] !== undefined && e[0] >= D.tick0 + i - 2 && e[0] <= D.tick0 + end && (e[2] === want || e[2] === 'shot' || e[2] === 'pass' || e[2] === 'catch' || e[2] === 'foul' || e[2] === 'violation'));
        const effect = name === 'dribble' ? seen || bstate[i] === 'live' : seen || state[end].indexOf('+') > 0 || /gather|shot/.test(state[i]);
        if (!effect) add(i, end, 'input_no_effect', id, id + ' pressed ' + name + ' (' + t0.toFixed(2) + ' s) with the ball (' + bstate[i] + ') and nothing followed within 0.6 s', phase[i] !== 'live' ? 'the rules phase is "' + phase[i] + '"' : bstate[i] === 'dead' && name === 'dribble' ? 'a dead ball cannot be dribbled again' : '');
      }
    }
    // 3. a foot that slides: the pivot foot is planted but the handler is far from it
    if (true) for (let i = 0, from = -1; i <= n; i++) {
      const bad = i < n && on[i] === 1 && owner[i] === id && Number.isFinite(pivot[i]) && pivot[i] !== 0 && air[i] !== 1 && Math.hypot(x[i] - pvx[i], z[i] - pvz[i]) > 0.9;
      if (bad) { if (from < 0) from = i; continue; }
      if (from >= 0 && (i - from) >= 0.15 * hz) add(from, i - 1, 'foot_slide', id, id + ' is ' + Math.hypot(x[from] - pvx[from], z[from] - pvz[from]).toFixed(2) + ' m from its planted pivot foot (the pivot foot stays put)', '');
      from = -1;
    }
    // 4. teleports and absurd speeds
    for (let i = 1; i < n; i++) {
      if (on[i] !== 1 || on[i - 1] !== 1) continue;
      const jump = Math.hypot(x[i] - x[i - 1], z[i] - z[i - 1]);
      if (jump > 0.8) { const reset = phase[i] !== phase[i - 1] || poss[i] !== poss[i - 1]; if (reset) out.resets = (out.resets || 0) + 1; else add(i, i, 'teleport', id, id + ' moved ' + jump.toFixed(2) + ' m in one step', ''); }   // a rules reset (a new possession, a dead ball) puts people back on purpose: counted, not listed
      const sp = Math.hypot(vx[i], vz[i]); if (sp > 12) add(i, i, 'speed', id, id + ' at ' + sp.toFixed(1) + ' m/s', '');
    }
  }
  const bx = D.col('bx'), by = D.col('by'), bz = D.col('bz');
  for (let i = 1; i < n; i++) {
    const j = Math.hypot(bx[i] - bx[i - 1], by[i] - by[i - 1], bz[i] - bz[i - 1]);
    if (j > 1.2) { if (phase[i] !== phase[i - 1] || bstate[i] !== bstate[i - 1]) out.resets = (out.resets || 0) + 1; else add(i, i, 'ball_jump', '', 'the ball moved ' + j.toFixed(2) + ' m in one step', ''); }
    if (!Number.isFinite(bx[i]) || Math.abs(bx[i]) > 40) add(i, i, 'ball_out', '', 'the ball is at ' + bx[i].toFixed(1) + ' m', '');
  }
  for (const e of ev) if (e[2] === 'hitch') anomalies.push({ tick: e[0], t: e[1], secs: 0, kind: 'hitch', who: '', text: 'frame hitch: ' + e[4], why: 'the browser, not the game' });
  // merge runs of the same kind on the same player that are close together, then order by time
  anomalies.sort((a, b) => a.tick - b.tick);
  const merged = [];
  for (const a of anomalies) { const p = merged[merged.length - 1]; if (p && p.kind === a.kind && p.who === a.who && a.tick - (p.tick + Math.round(p.secs * hz)) < 0.3 * hz && a.kind !== 'no_move' && a.kind !== 'input_no_effect') { p.n = (p.n || 1) + 1; p.secs = +(a.t - p.t + a.secs).toFixed(2); } else merged.push(Object.assign({}, a)); }
  out.anomalies = merged;
  const unexplained = merged.filter(a => !a.why);
  out.unexplained = unexplained.length;
  lines.push(merged.length ? merged.length + ' thing' + (merged.length === 1 ? '' : 's') + ' to look at (' + unexplained.length + ' with no obvious reason): ' + Object.entries(merged.reduce((m, a) => (m[a.kind] = (m[a.kind] || 0) + 1, m), {})).map(([k, v]) => v + ' ' + k).join(', ') + '.' : 'Nothing looks wrong: nobody stuck with the stick held, no foot slid, no teleport, no input without effect.');
  return out;
}
if (typeof module !== 'undefined' && module.exports) module.exports = { bugDecode, bugSummarize };
