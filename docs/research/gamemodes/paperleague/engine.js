// engine.js: the paper league. A season simulator built on the player model in ../player-model-report.md: a body,
// ratings (execution), tendencies (preference), IQ (judgement), personality (who he is), plus growth. It plays
// possessions as dots on a 2D half court, keeps an event log, derives the box score from it, and grows players from
// what they did. It never loads the game; its base rates come from calib (game or real, see calib.js).
//
// Works in the browser (globalThis.PL) and in Node (require). No dependencies. Deterministic for a seed.
//
// Labels used in comments: [calib] a base rate taken from calib.js; [report] the player-model report; [design] a
// choice made here, to be tested, with a slider in PL.knobs.
(function (root) {
  'use strict';

  // ---------- random ----------
  function rng(seed) {
    let a = seed >>> 0;
    const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    f.n = (m = 0, s = 1) => { let u = 0, v = 0; while (!u) u = f(); while (!v) v = f(); return m + s * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    f.pick = arr => arr[Math.floor(f() * arr.length)];
    f.int = (lo, hi) => lo + Math.floor(f() * (hi - lo + 1));
    return f;
  }
  const clamp = (x, lo, hi) => x < lo ? lo : x > hi ? hi : x;
  const logit = p => Math.log(p / (1 - p)), sig = x => 1 / (1 + Math.exp(-x));

  // ---------- the model's keys (a subset of the report's T.1; the hub lists what is not modelled yet) ----------
  const RATINGS = ['top_speed', 'acceleration', 'vertical', 'strength', 'stamina',
    'layup', 'dunking', 'mid_range', 'three_point', 'free_throw', 'off_dribble_shooting',
    'handle_control', 'pass_accuracy',
    'on_ball_defence', 'hands_defence', 'rim_contest', 'box_out', 'rebound_securing'];
  const CLOCK = {                                    // [report F] three ageing clocks: athletic, finishing, touch/knowledge
    top_speed: 'athletic', acceleration: 'athletic', vertical: 'athletic', strength: 'athletic', stamina: 'athletic',
    layup: 'finishing', dunking: 'athletic', mid_range: 'touch', three_point: 'touch', free_throw: 'touch', off_dribble_shooting: 'touch',
    handle_control: 'finishing', pass_accuracy: 'touch', on_ball_defence: 'athletic', hands_defence: 'finishing',
    rim_contest: 'athletic', box_out: 'finishing', rebound_securing: 'athletic' };
  const PEAK = { athletic: 24, finishing: 26, touch: 28 };
  const TENDENCIES = ['three_point_rate', 'zone_mid', 'zone_rim', 'pass_first', 'contested_shot_willingness', 'hold_time', 'offensive_crash', 'steal_gamble_rate', 'cut_rate', 'relocate_rate', 'transition_push', 'leak_out'];
  const IQ = ['shot_selection', 'pass_choice', 'advantage_recognition', 'decision_speed', 'help_positioning', 'rebound_position', 'off_ball_offence', 'spacing', 'off_ball_defence', 'transition_read', 'transition_defence'];
  const TRAITS = ['discipline', 'composure', 'drive', 'harmony', 'team_first', 'spotlight', 'curiosity'];
  const MOTIVES = ['winning', 'money', 'belonging'];
  // Which ratings, tendencies and IQ reads a decision or action uses: "growth only from play" [report F].
  const USES = {
    three: { r: ['three_point'], iq: ['shot_selection'] },
    three_pull: { r: ['three_point', 'off_dribble_shooting'], iq: ['shot_selection'] },
    mid: { r: ['mid_range'], iq: ['shot_selection'] },
    mid_pull: { r: ['mid_range', 'off_dribble_shooting'], iq: ['shot_selection'] },
    rim: { r: ['layup', 'dunking', 'vertical'], iq: ['shot_selection'] },
    drive: { r: ['handle_control', 'top_speed', 'acceleration'], iq: ['advantage_recognition'] },
    pass: { r: ['pass_accuracy'], iq: ['pass_choice'] },
    ft: { r: ['free_throw'], iq: [] },
    defend: { r: ['on_ball_defence', 'hands_defence'], iq: ['help_positioning'] },
    contest_rim: { r: ['rim_contest', 'vertical'], iq: ['help_positioning'] },
    rebound: { r: ['box_out', 'rebound_securing'], iq: ['rebound_position'] },
    play: { r: ['stamina', 'strength'], iq: [] },
    offball: { r: ['acceleration', 'top_speed'], iq: ['off_ball_offence', 'spacing'] },
    guard_off: { r: ['top_speed'], iq: ['off_ball_defence'] },
  };

  // Every [design] number is a knob, so the hub can show and change it (principle 7).
  const knobs = {
    ratingLogit: 0.9,        // logit shift of a make chance per 25 rating points above 75 (typical pro, CJ Q2)
    contestWeight: 1.0,      // how much of calib's contest gradient applies (0 = none)
    driveEdge: 2.6,          // how strongly speed + handle against on-ball defence decides a drive
    driveBias: 1.0,          // an even matchup beats its man sig(-driveBias) of the time
    helpBase: 0.55,          // chance help arrives on a drive that beat its man, before help IQ
    holdShare: 0.85,         // a hold is worth this share of the best option now, plus up to 0.1 with a full shot clock
    closeout: 0.4,           // share of the gap an average defender closes before a catch-and-shoot goes up
    stealBase: 0.022,        // turnover risk per pass before ratings
    driveTovBase: 0.05,      // turnover risk per drive that is stopped
    foulOnDrive: 0.24,       // shooting foul chance on a rim attempt
    beat: 3.2,               // seconds per decision beat at average decision speed
    bringUp: 6,              // seconds to bring the ball up and set before the first read
    looseTov: 0.011,         // per beat: travels, offensive fouls, bad handles (not steals), before handle rating
    foulJumper: 0.02, foulPaint: 0.12, foulStopped: 0.06, // shooting fouls on contested jumpers and paint shots; a bonus trip on a stopped drive
    iqNoise: 0.30,           // perceived value noise (points per shot) at IQ 0; scales down to ~0 at 99
    bandAt0: 0.45, bandAt99: 0.04, // tolerance band (points) around the best perceived option at IQ 0 and 99 [report G]
    growRating: 0.035,       // share of the gap to potential closed per 100 reps
    decayRating: 0.004,      // per game a rating goes unused (slow) [report F]
    growTend: 0.08,          // tendencies move this share toward this game's measured rate (fastest layer) [report G]
    growIq: 0.02, decayIq: 0.003,
    decide: 'band',          // 'band': the report's model (IQ narrows the options to a band, tendencies choose inside it); 'score': ZBall's bots (each option's score includes the tendency, IQ adds noise, the best score wins)
    tendScore: 0.4,          // 'score' mode: points of option value one full step of tendency (0 to 1) is worth
    offBall: 1,              // 1: off-ball players move every beat (space, relocate, cut) and defenders take time to follow; 0: the first version (they move only when the handler holds, defenders snap)
    offBallStay: 0.05,       // how much a player prefers the spot he is on (no dithering)
    offBallStayW: 0.35,      // weight of staying against relocating (0.2 + relocate_rate x 1.2) and cutting (0.2 + cut_rate x 1.6) inside the band
    cutLose: 0.3,            // an even cutter-against-defender matchup loses the defender sig(-cutLose) of the time
    defReact: 0.55,          // share of the way an average off-ball defender gets to his spot in one beat
    bringUpLive: 6,          // full court: seconds to bring it up and set after a rebound or steal when not pushing
    bringUpDead: 8,          // full court: after a make or dead ball (inbound, walk it up)
    backBias: 1.0,           // full court: an average defender who did not crash gets back sig(backBias) of the time
    runBias: 0.9,            // full court: an average attacker beats his man down the floor sig(-runBias) of the time
    pushBias: 0.5,           // full court: the base of the handler's choice to push
    heatSpotlight: 0.6,      // how much a hot hand raises shot weight, times spotlight
    tiltComposure: 0.5,      // how much missed shots raise contested-shot willingness, times (1 - composure)
  };

  // ---------- court (metres; hoop at 0,0; y out from the baseline side) ----------
  const ARC = 7.24, CORNER_X = 6.6, CORNER_Y = 2.99;
  const isThree = (x, y) => Math.hypot(x, y) >= ARC || (Math.abs(x) >= CORNER_X && y <= CORNER_Y);
  const FT = 0.3048;
  function zoneAt(x, y) {
    const d = Math.hypot(x, y);
    if (isThree(x, y)) return Math.abs(x) >= CORNER_X && y <= CORNER_Y ? 'corner3' : 'above3';
    return d < 3 * FT ? 'rim' : d < 10 * FT ? 'paint' : d < 16 * FT ? 'short_mid' : 'long_mid';
  }
  const SPOTS = {         // offensive spots for 5 players: two corners, two wings, top; elbows and dunker spots for movement
    c_l: [-6.9, 0.8], c_r: [6.9, 0.8], w_l: [-5.4, 5.3], w_r: [5.4, 5.3], top: [0, 7.7],
    e_l: [-2.4, 4.6], e_r: [2.4, 4.6], b_l: [-2.0, 0.6], b_r: [2.0, 0.6], m_l: [-4.2, 3.0], m_r: [4.2, 3.0],
  };
  const BASE_SPOTS = { 1: ['top'], 2: ['w_l', 'w_r'], 3: ['w_l', 'top', 'c_r'], 4: ['w_l', 'w_r', 'c_l', 'e_r'], 5: ['top', 'w_l', 'w_r', 'c_l', 'b_r'] };   // four out, the tallest on the dunker spot

  // ---------- calibration ----------
  function makeCalib(src) {
    // Contest multipliers: band FG over the band-weighted average, so the average shot of each kind keeps its zone's FG.
    // Twos and threes are normalised separately when the source splits them (threes are mostly open, so a plain
    // all-shot average would give open threes a bonus they do not have).
    const norm = (bf, bs) => { const avg = Object.keys(bf).reduce((a, b) => a + (bf[b] || 0) * (bs[b] || 0), 0) || 1; const m = {}; for (const b in bf) m[b] = bf[b] != null ? bf[b] / avg : 1; return m; };
    const bf = src.band_fg_jumpers || src.band_fg, bs = src.band_share_jumpers || src.band_share;
    const all = norm(bf, bs);
    const two = src.band_fg_2 && !src.band_fg_jumpers ? norm(src.band_fg_2, src.band_share) : all;
    const three = src.band_fg_3 && !src.band_fg_jumpers ? norm(src.band_fg_3, src.band_share_3) : all;
    return { src, mult: all, mult2: two, mult3: three, offset: {} };
  }
  function band(dd) { return dd < 2 * FT ? 'very_tight' : dd < 4 * FT ? 'tight' : dd < 6 * FT ? 'open' : 'wide_open'; }

  // ---------- players ----------
  const FIRST = ['Ari', 'Bo', 'Cal', 'Dex', 'Eli', 'Finn', 'Gus', 'Hal', 'Ike', 'Jax', 'Kip', 'Lou', 'Max', 'Ned', 'Oz', 'Pip', 'Quin', 'Rex', 'Sol', 'Tad', 'Uly', 'Vic', 'Wes', 'Xan', 'Yul', 'Zed'];
  const LAST = ['Abbott', 'Boone', 'Crane', 'Duffy', 'Emery', 'Frost', 'Gale', 'Hardy', 'Irwin', 'Jett', 'Keane', 'Lowe', 'Marsh', 'Nash', 'Orr', 'Pike', 'Quill', 'Rook', 'Stone', 'Tate', 'Vance', 'Wolfe', 'Yates', 'Zane'];
  let nextId = 1;
  // A player. `level` is the mean rating (about 75 = typical pro, CJ Q2). Ratings, tendencies and IQ are independent
  // draws; traits are independent (CJ Q13). Height shapes the body ratings a little: a tall player jumps less quickly,
  // contests the rim better and is slower laterally [design, to replace with data/reference limits].
  function makePlayer(R, o = {}) {
    const level = o.level != null ? o.level : 70, spread = o.spread != null ? o.spread : 9;
    const h = o.height || clamp(R.n(1.99, 0.085), 1.78, 2.24);
    const tall = (h - 1.99) / 0.085;
    const r = {};
    for (const k of RATINGS) r[k] = Math.round(clamp(R.n(level, spread), 25, 97));
    r.rim_contest = Math.round(clamp(r.rim_contest + tall * 6, 25, 97));
    r.box_out = Math.round(clamp(r.box_out + tall * 5, 25, 97));
    r.rebound_securing = Math.round(clamp(r.rebound_securing + tall * 5, 25, 97));
    r.top_speed = Math.round(clamp(r.top_speed - tall * 5, 25, 97));
    r.handle_control = Math.round(clamp(r.handle_control - tall * 5, 25, 97));
    r.three_point = Math.round(clamp(r.three_point - tall * 3, 25, 97));
    const t = {};
    for (const k of TENDENCIES) t[k] = +clamp(R.n(0.5, 0.15), 0.05, 0.95).toFixed(3);
    const iq = {};
    const iqLevel = o.iq != null ? o.iq : level;
    for (const k of IQ) iq[k] = Math.round(clamp(R.n(iqLevel, spread), 20, 97));
    const p = {};
    for (const k of TRAITS.concat(MOTIVES)) p[k] = Math.round(clamp(R() * 98 + 1, 1, 99));
    const age = o.age != null ? o.age : R.int(20, 33);
    const potential = {}, hints = {};
    for (const k of RATINGS) {           // [CJ Q11] potential randomised per rating, with a rough hint
      const room = age <= 23 ? R.n(12, 7) : age <= 27 ? R.n(5, 4) : R.n(1, 2);
      potential[k] = Math.round(clamp(r[k] + Math.max(0, room), r[k], 99));
      const g = potential[k] - r[k];
      hints[k] = g >= 15 ? 'a real talent' : g >= 7 ? 'has potential' : g >= 2 ? 'some room' : 'seems lacking';
    }
    if (o.ratings) Object.assign(r, o.ratings);
    if (o.tendencies) Object.assign(t, o.tendencies);
    if (o.iqs) Object.assign(iq, o.iqs);
    if (o.traits) Object.assign(p, o.traits);
    if (o.potential) Object.assign(potential, o.potential);
    return { id: o.id || 'p' + (nextId++), name: o.name || R.pick(FIRST) + ' ' + R.pick(LAST), age, body: { height: +h.toFixed(2) },
      r, t, iq, p, growth: { potential, hints }, energy: 1, career: [], hist: [] };
  }
  function overall(pl) { return Math.round(RATINGS.reduce((a, k) => a + pl.r[k], 0) / RATINGS.length); }
  function iqOverall(pl) { return Math.round(IQ.reduce((a, k) => a + pl.iq[k], 0) / IQ.length); }
  // Personality label (derived, never a driver) [report D5, simplified: first match wins].
  function label(pl) {
    const p = pl.p;
    if (p.spotlight > 75 && p.team_first < 35) return 'Star turn';
    if (p.team_first > 75 && p.discipline > 60) return 'Glue guy';
    if (p.drive > 75 && p.harmony < 30) return 'Burning bright';
    if (p.drive > 70 && p.discipline > 70) return 'Gym rat';
    if (p.composure > 75) return 'Ice';
    if (p.curiosity > 75) return 'Tinkerer';
    if (p.composure < 25) return 'Hothead';
    if (p.drive < 25) return 'Coaster';
    return 'Steady';
  }
  function makeTeam(R, o = {}) {
    const size = o.roster || 8;
    const players = [];
    for (let i = 0; i < size; i++) players.push(makePlayer(R, { level: (o.level != null ? o.level : 70) + (i < 5 ? 3 : -4), spread: o.spread, iq: o.iq }));
    return { id: o.id || 't' + (nextId++), name: o.name || 'Team', color: o.color || '#4a7fd4', players, w: 0, l: 0, pf: 0, pa: 0 };
  }

  // ---------- a game ----------
  // Shot make chance: zone base [calib], contest gradient [calib] scaled by knobs.contestWeight, the shooter's rating
  // against 75 [design], the contesting defender's rating at the rim [design].
  function makeP(C, zone, dd, shooter, kind, defender) {
    let p = C.src.zone_fg[zone] != null ? C.src.zone_fg[zone] : 0.45;
    const m = ((zone === 'corner3' || zone === 'above3') ? C.mult3 : C.mult2)[band(dd)] || 1;
    p = p * (1 + (m - 1) * knobs.contestWeight);
    p = clamp(p, 0.02, 0.97);
    let rating;
    if (zone === 'rim') rating = Math.max(shooter.r.layup, (shooter.r.dunking + shooter.r.vertical) / 2);
    else if (zone === 'corner3' || zone === 'above3') rating = kind === 'pull' ? (shooter.r.three_point + shooter.r.off_dribble_shooting) / 2 : shooter.r.three_point;
    else rating = kind === 'pull' ? (shooter.r.mid_range + shooter.r.off_dribble_shooting) / 2 : shooter.r.mid_range;
    let l = logit(p) + (C.offset && C.offset[zone] || 0) + knobs.ratingLogit * (rating - 75) / 25;
    if (defender && dd < 4 * FT) l -= knobs.ratingLogit * ((zone === 'rim' ? defender.r.rim_contest : defender.r.on_ball_defence) - 75) / 25 * 0.6;
    l -= (1 - shooter.energy) * 0.8;                     // tired legs [design]
    return clamp(sig(l), 0.01, 0.98);
  }

  function playGame(home, away, opts = {}) {
    const R = rng(opts.seed || 1), C = opts.calib, record = !!opts.record;
    const size = opts.size || 5, qlen = (opts.qmin || (opts.court === 'full' ? 12 : 5)) * 60;
    let quarters = opts.quarters || 4;
    const full = opts.court === 'full';
    let liveNext = false; const crashed = {};
    const box = {}, log = [], frames = [];
    const teams = [home, away];
    for (const T of teams) for (const p of T.players) { p.energy = 1; box[p.id] = { team: T.id, min: 0, pts: 0, fga: 0, fgm: 0, tpa: 0, tpm: 0, fta: 0, ftm: 0, oreb: 0, dreb: 0, ast: 0, stl: 0, tov: 0, blk: 0, pf: 0, dec: {}, best: 0, chose: 0, n: 0, reps: {}, iqreps: {} }; }
    const rank = p => (p.starter ? 1000 : 0) + overall(p);
    const on = teams.map(T => T.players.slice().sort((a, b) => rank(b) - rank(a)).slice(0, size));
    const heat = {};
    const rep = (p, use, n = 1) => { const u = USES[use]; const b = box[p.id]; for (const k of u.r) b.reps[k] = (b.reps[k] || 0) + n; for (const k of u.iq) b.iqreps[k] = (b.iqreps[k] || 0) + n; };
    const score = [0, 0];
    let clock = qlen, q = 1, off = R() < 0.5 ? 0 : 1, gameT = 0;
    const pos = {};                                           // dot positions
    const snap = (txt, ball) => { if (record) frames.push({ t: +gameT.toFixed(1), full, q, clock: +clock.toFixed(1), off, score: score.slice(), pos: JSON.parse(JSON.stringify(pos)), ball: ball ? ball.slice() : null, txt }); };

    function subs() {                                         // rotation by energy [design]
      for (let s = 0; s < 2; s++) {
        const bench = teams[s].players.filter(p => !on[s].includes(p));
        for (let i = 0; i < on[s].length; i++) {
          const cur = on[s][i], best = bench.sort((a, b) => (b.energy + overall(b) / 400) - (a.energy + overall(a) / 400))[0];
          if (best && best.energy > cur.energy + 0.22) { on[s][i] = best; bench.splice(bench.indexOf(best), 1, cur); }
        }
      }
    }
    function setup() {
      const spots = BASE_SPOTS[size];
      const order = on[off].slice().sort((a, b) => a.body.height - b.body.height);   // tallest takes the last spot (inside)
      order.forEach((p, i) => { pos[p.id] = SPOTS[spots[i]].slice(); });
      on[1 - off].forEach((d, i) => { const m = pos[on[off][i].id]; pos[d.id] = guardSpot(m, d, false); });
    }
    function guardSpot(m, d, onBall) {
      const dist = Math.hypot(m[0], m[1]) || 1;
      const k = onBall ? clamp(0.9 + (d.r.on_ball_defence - 75) / 200, 0.6, 1.3) : clamp(1.6 + (d.iq.help_positioning - 50) / 50, 1.0, 3.2);
      const f = Math.max(0, (dist - k) / dist);
      return [m[0] * f, m[1] * f];
    }
    // A closeout: the defender of a man who just caught the ball starts from where he was helping and covers part of
    // the gap this beat, by his speed and closeout read [design].
    function closeFrac(d) { return clamp(knobs.closeout + (d.r.top_speed + d.r.on_ball_defence - 150) / 250 + (d.iq.help_positioning - 70) / 300, 0.15, 0.95); }
    let lostCut = {};                                    // cutters who lost their man this beat: their defender is still behind
    function closeSpot(m, d) { const a = lostCut[m.id] ? pos[d.id] : guardSpot(pos[m.id], d, false), b2 = guardSpot(pos[m.id], d, true), c = lostCut[m.id] ? 0.15 : closeFrac(d); return [a[0] + (b2[0] - a[0]) * c, a[1] + (b2[1] - a[1]) * c]; }
    function nearestDef(x, y, except) {
      let best = null, bd = 1e9;
      for (const d of on[1 - off]) { if (d === except) continue; const dd = Math.hypot(pos[d.id][0] - x, pos[d.id][1] - y); if (dd < bd) { bd = dd; best = d; } }
      return { d: best, dist: bd };
    }
    function shotValue(p, kind, ox, oy) {                     // true expected points of a shot from (x, y)
      const z = zoneAt(ox, oy), nd = nearestDef(ox, oy);
      const pr = makeP(C, z, nd.dist, p, kind, nd.d);
      const pts = isThree(ox, oy) ? 3 : 2;
      return { v: pr * pts, p: pr, z, pts, dd: nd.dist, def: nd.d };
    }
    function shootAndResolve(p, kind, ast, play) {
      const b = box[p.id], [x, y] = pos[p.id], sv = shotValue(p, kind, x, y);
      const three = sv.pts === 3, zone = sv.z;
      let fouled = false;
      const fp = zone === 'rim' ? knobs.foulOnDrive : zone === 'paint' ? knobs.foulPaint : sv.dd < 4 * FT ? knobs.foulJumper : 0;
      if (R() < fp) fouled = true;
      const made = R() < sv.p;
      const use = zone === 'rim' ? 'rim' : three ? (kind === 'pull' ? 'three_pull' : 'three') : (kind === 'pull' ? 'mid_pull' : 'mid');
      rep(p, use);
      if (sv.def && sv.dd < 4 * FT) rep(sv.def, zone === 'rim' ? 'contest_rim' : 'defend');
      heat[p.id] = (heat[p.id] || 0) * 0.6 + (made ? 1 : -1);
      if (fouled && !made) {
        const fts = three ? 3 : 2; snap(p.name + ' fouled on the ' + zone + ' shot', [x, y]);
        let mm = 0; for (let i = 0; i < fts; i++) { rep(p, 'ft'); b.fta++; if (R() < ftP(p)) { b.ftm++; b.pts++; mm++; } }
        score[off] += mm; log.push({ t: gameT, type: 'ft', p: p.id, n: fts, m: mm });
        if (sv.def) box[sv.def.id].pf++;
        return 'end';
      }
      b.fga++; if (three) b.tpa++;
      if (zone === 'rim') b.rimA = (b.rimA || 0) + 1; else if (!three) b.midA = (b.midA || 0) + 1;
      log.push({ t: gameT, type: 'shot', p: p.id, zone, kind, play: play || 'self', dd: +sv.dd.toFixed(2), chance: +sv.p.toFixed(3), made, x: +x.toFixed(2), y: +y.toFixed(2), ast: ast ? ast.id : null });
      if (made) {
        b.fgm++; b.pts += sv.pts; if (three) b.tpm++; score[off] += sv.pts;
        if (ast) box[ast.id].ast++;
        snap(p.name + ' scores ' + (three ? 'a three' : zone === 'rim' ? 'at the rim' : 'from ' + zone.replace('_', ' ')) + (ast ? ' (' + ast.name + ' assist)' : ''), [0, 0]);
        if (fouled) { snap('and one'); rep(p, 'ft'); b.fta++; if (R() < ftP(p)) { b.ftm++; b.pts++; score[off]++; } if (sv.def) box[sv.def.id].pf++; }
        return 'end';
      }
      if (sv.def && zone === 'rim' && sv.dd < 2 * FT && R() < 0.12 * (sv.def.r.rim_contest / 75)) box[sv.def.id].blk++;
      snap(p.name + ' misses ' + (three ? 'a three' : 'at ' + zone.replace('_', ' ')), [x * 0.3, y * 0.3 + 0.4]);
      return rebound();
    }
    function ftP(p) { return clamp(sig(logit(C.src.ft_pct) + knobs.ratingLogit * (p.r.free_throw - 75) / 25), 0.3, 0.97); }
    function rebound() {
      for (const p of on[off]) crashed[p.id] = R() < p.t.offensive_crash * 0.7;   // who went to the glass (full court: they are late back)
      // [calib] base ORB rate, shifted by both sides' rebounding and crash [design].
      const o = on[off], d = on[1 - off];
      const rs = arr => arr.reduce((a, p) => a + (p.r.box_out + p.r.rebound_securing) / 2 + (p.iq.rebound_position - 70) * 0.3, 0) / arr.length;
      const crash = o.reduce((a, p) => a + p.t.offensive_crash, 0) / o.length;
      const pr = clamp(sig(logit(C.src.oreb_rate) + (rs(o) - rs(d)) / 25 + (crash - 0.5) * 0.8), 0.03, 0.7);
      const offReb = R() < pr;
      const pool = offReb ? o : d;
      const w = pool.map(p => Math.max(1, (p.r.rebound_securing + p.r.box_out) / 2 - 40 + (offReb ? p.t.offensive_crash * 30 : 0) + p.body.height * 10 - 19));
      let x = R() * w.reduce((a, b) => a + b, 0), who = pool[0];
      for (let i = 0; i < pool.length; i++) { x -= w[i]; if (x <= 0) { who = pool[i]; break; } }
      for (const p of o.concat(d)) rep(p, 'rebound', 0.3);
      if (offReb) { box[who.id].oreb++; log.push({ t: gameT, type: 'oreb', p: who.id }); pos[who.id] = [clamp(R.n(0, 1.2), -2, 2), clamp(R.n(1, 0.6), 0.3, 2.5)]; snap(who.name + ' offensive rebound', pos[who.id]); return 'oreb:' + who.id; }
      box[who.id].dreb++; liveNext = true; log.push({ t: gameT, type: 'dreb', p: who.id }); snap(who.name + ' defensive rebound', [0, 1]); return 'end';
    }

    // Off the ball [design; report tendencies cut_rate, relocate_rate and IQ off_ball_offence, spacing, off_ball_defence].
    // Each player picks, every beat: stay where he is, relocate to an open spot, or cut to the rim. A spot is worth more
    // the further it is from the ball and his teammates (spacing) and from the nearest defender (open). A cut is worth
    // its chance of losing his man (his read and burst against the defender's read and speed). IQ adds noise and a
    // band; tendencies choose inside it, as for the ball handler. A cutter left in the lane clears out the next beat.
    function moveOffBall(handler, cutNow) {
      const mates = on[off].filter(p => p !== handler), hp = pos[handler.id];
      for (const m of mates) {
        const me = pos[m.id], d = on[1 - off][on[off].indexOf(m)];
        const others = on[off].filter(p => p !== m).map(p => pos[p.id]);
        const spacingAt = (x, y) => Math.min(5, ...others.map(o => Math.hypot(o[0] - x, o[1] - y))) / 5;
        const openAt = (x, y) => { let b = 9; for (const q of on[1 - off]) b = Math.min(b, Math.hypot(pos[q.id][0] - x, pos[q.id][1] - y)); return Math.min(4, b) / 4; };
        const inLane = Math.hypot(me[0], me[1]) < 2.2;
        const opts = [];
        if (!inLane) opts.push({ k: 'stay', x: me[0], y: me[1], v: 0.6 * spacingAt(me[0], me[1]) + 0.4 * openAt(me[0], me[1]) + knobs.offBallStay + (isThree(me[0], me[1]) ? 0.08 : 0) });
        for (const key in SPOTS) {
          const [x, y] = SPOTS[key]; if (Math.hypot(x - me[0], y - me[1]) < 1) continue;
          if (Math.hypot(x - hp[0], y - hp[1]) < 3) continue;
          opts.push({ k: 'relocate', x, y, v: 0.6 * spacingAt(x, y) + 0.4 * openAt(x, y) + (isThree(x, y) ? 0.08 : 0) - 0.02 * Math.hypot(x - me[0], y - me[1]) });
        }
        const laneBusy = others.some(o => Math.hypot(o[0], o[1]) < 2.3);
        if (!inLane && !laneBusy) {
          const lose = sig(((m.iq.off_ball_offence + m.r.acceleration / 2) - (d.iq.off_ball_defence + d.r.top_speed / 2)) / 20 - knobs.cutLose);
          const side = me[0] >= 0 ? 1 : -1;
          let help = 9; for (const q of on[1 - off]) if (q !== d) help = Math.min(help, Math.hypot(pos[q.id][0] - side * 0.45, pos[q.id][1] - 0.6));
          const clear = Math.min(1, help / 2.5);                // a defender already standing at the rim spoils the cut
          opts.push({ k: 'cut', x: side * 0.45, y: 0.6, v: 0.3 + 0.9 * lose * clear, lose });
        }
        const noise = 0.25 * (1 - m.iq.spacing / 100), tol = 0.3 - 0.25 * m.iq.off_ball_offence / 99;
        for (const o of opts) o.pv = o.v + R.n(0, noise);
        const best = Math.max(...opts.map(o => o.pv));
        const cand = opts.filter(o => o.pv >= best - tol);
        const w = o => o.k === 'stay' ? knobs.offBallStayW : o.k === 'cut' ? 0.2 + m.t.cut_rate * 1.6 : 0.2 + m.t.relocate_rate * 1.2;
        let x = R() * cand.reduce((a, o) => a + w(o), 0), ch = cand[0];
        for (const o of cand) { x -= w(o); if (x <= 0) { ch = o; break; } }
        if (ch.k === 'stay') {                                // staying is not standing: shift up to 0.8 m away from his defender to stay in the passer's sight [design]
          const dp = pos[d.id], ax = me[0] - dp[0], ay = me[1] - dp[1], al = Math.hypot(ax, ay) || 1, st = 0.3 + 0.5 * R();
          ch.x = clamp(me[0] + ax / al * st, -7.1, 7.1); ch.y = clamp(me[1] + ay / al * st, -0.8, 9.0);
        }
        const dist = Math.hypot(ch.x - me[0], ch.y - me[1]);
        pos[m.id] = [ch.x, ch.y];
        const b = box[m.id]; b.offm = (b.offm || 0) + dist; b.offBeats = (b.offBeats || 0) + 1; if (ch.k === 'stay') b.still = (b.still || 0) + 1;
        b.mv = b.mv || {}; b.mv[ch.k] = (b.mv[ch.k] || 0) + 1;
        if (ch.k !== 'stay') rep(m, 'offball', ch.k === 'cut' ? 1 : 0.5);
        if (ch.k === 'cut') { const lost = R() < ch.lose; cutNow[m.id] = { lost }; log.push({ t: gameT, type: 'cut', p: m.id, lost }); }
      }
    }

    // Full court: the ball comes from the other end [design; report tendencies transition_push, leak_out and IQ
    // transition_read, transition_defence]. After a make or dead ball the offence walks it up and sets. After a
    // defensive rebound or a steal it may push: attackers who beat their men down the floor against defenders who got
    // back (crashers are late) gives the advantage; the handler pushes by his tendency, and reads the advantage by IQ.
    // An advantage pushed ends at the rim (play 'transition'); a push with none becomes early offence against defenders
    // still finding their men; otherwise the offence sets up.
    function transition(live) {
      const O = on[off], D = on[1 - off], all = O.concat(D);
      const fresh = all.some(p => !pos[p.id]);
      for (const p of all) { const q0 = pos[p.id] || [R.n(0, 3), 4]; pos[p.id] = [-q0[0], 25.5 - q0[1]]; }   // everyone is at the other end
      const handler = O.slice().sort((a, b) => b.r.handle_control - a.r.handle_control)[0];
      if (!live || fresh) {
        snap(handler.name + ' brings it up', [pos[handler.id][0], pos[handler.id][1]]);
        setup(); return { kind: 'set', t: knobs.bringUpDead, handler };
      }
      const back = D.filter(d => R() < sig((d.r.top_speed - 70) / 12 + (d.iq.transition_defence - 70) / 15 - (crashed[d.id] ? 1.5 : 0) + knobs.backBias)).length;
      const runners = O.filter(p => p !== handler && R() < sig((p.r.top_speed - 70) / 12 + (p.t.leak_out - 0.5) * 2 + (p.t.transition_push - 0.5) - knobs.runBias));
      const adv = 1 + runners.length - back;
      const pushP = sig(knobs.pushBias + 2 * (handler.t.transition_push - 0.5) + (adv > 0 ? 1 : -1) * (handler.iq.transition_read - 60) / 20 + adv * 0.6);
      const push = R() < pushP;
      log.push({ t: gameT, type: 'trans', p: handler.id, push, adv, runners: runners.length, back });
      snap(handler.name + (push ? ' pushes' : ' slows it down') + (adv > 0 ? ', ' + adv + ' on the break' : ''), pos[handler.id]);
      if (push && adv > 0) {
        // the break: the best finisher among the handler and his runners goes at the rim; the defenders who got back
        // are on the way; with a two-man advantage nobody is there in time
        const fin = [handler].concat(runners).sort((a, b) => Math.max(b.r.layup, b.r.dunking) - Math.max(a.r.layup, a.r.dunking))[0];
        const passer = fin === handler ? null : handler;
        for (const [i, p] of O.entries()) pos[p.id] = p === fin ? [R.n(0, 0.4), 0.6] : [(i - 2) * 2.4, 5 + R() * 5];
        D.forEach((d, i) => { pos[d.id] = adv >= 2 || i > 0 ? [(i - 2) * 1.8, 6 + R() * 6] : [pos[fin.id][0] + 0.6, 1.4]; });
        if (adv === 1) { const fast = D.slice().sort((a, b) => b.r.top_speed - a.r.top_speed)[0]; pos[fast.id] = [pos[fin.id][0] + 0.5, 1.2]; }
        return { kind: 'break', t: 4, fin, passer };
      }
      setup();
      if (push) {   // early offence: defenders are still on their way to their men
        for (const d of D) { const q0 = pos[d.id]; pos[d.id] = [q0[0] * 0.6, q0[1] + 3]; }
        return { kind: 'early', t: 4, handler };
      }
      return { kind: 'set', t: knobs.bringUpLive, handler };
    }

    function possession(startHandler, pre) {
      let shot = pre ? 24 - pre.t : 24, handler = startHandler || (pre && pre.handler) || on[off].slice().sort((a, b) => b.r.handle_control - a.r.handle_control)[0], ast = null, catchShot = false, play = startHandler ? 'putback' : 'self', carryLost = false;
      if (!startHandler && !pre) setup();
      if (!pre) snap(handler.name + ' brings it up', pos[handler.id]);
      for (let beat = 0; beat < 40; beat++) {
        // off the ball: every beat each player without the ball picks where to be (stay, relocate, cut) [design, offBall knob]
        const cutNow = {};
        if (knobs.offBall && beat > 0) moveOffBall(handler, cutNow);
        if (carryLost) { cutNow[handler.id] = { lost: true }; carryLost = false; }
        lostCut = {}; for (const id in cutNow) if (cutNow[id].lost) lostCut[id] = true;
        // defenders: the man with the ball is guarded close, the rest sag by help IQ; off the ball they take time to
        // follow (a cutter who lost his man is still ahead of him this beat)
        on[1 - off].forEach((d, i) => {
          const m = on[off][i];
          if (m === handler) { pos[d.id] = catchShot ? closeSpot(m, d) : guardSpot(pos[m.id], d, true); return; }
          const tgt = guardSpot(pos[m.id], d, false);
          if (!knobs.offBall || (beat === 0 && !(pre && pre.kind === 'early'))) { pos[d.id] = tgt; return; }
          const k = cutNow[m.id] ? (cutNow[m.id].lost ? 0.2 : 0.9) : clamp(knobs.defReact + (d.iq.off_ball_defence - 70) / 120 + (d.r.top_speed - 70) / 300, 0.15, 0.95);
          pos[d.id] = [pos[d.id][0] + (tgt[0] - pos[d.id][0]) * k, pos[d.id][1] + (tgt[1] - pos[d.id][1]) * k];
          rep(d, 'guard_off', 0.3);
        });
        const cutIn = Object.keys(cutNow);
        const b = box[handler.id], [hx, hy] = pos[handler.id];
        const late = shot < 4;
        // --- options and their true values
        const opts = [];
        const sv = shotValue(handler, catchShot ? 'catch' : 'pull', hx, hy);
        opts.push({ a: 'shoot', v: sv.v, zone: sv.z, contested: sv.dd < 4 * FT });
        const myDef = on[1 - off][on[off].indexOf(handler)];
        const edge = ((handler.r.top_speed + handler.r.acceleration + handler.r.handle_control * 2) / 4 - (myDef.r.on_ball_defence * 1.5 + myDef.r.top_speed * 0.5) / 2) / 25;
        const beatP = sig(knobs.driveEdge * edge - knobs.driveBias);
        const helper = nearestDef(0, 1, myDef).d;
        const helpP = clamp(knobs.helpBase + (helper.iq.help_positioning - 70) / 100, 0.05, 0.9);
        const rimOpen = makeP(C, 'rim', 2.5, handler, 'pull', null) * 2, rimHelp = makeP(C, 'rim', 0.5, handler, 'pull', helper) * 2;
        const driveV = beatP * ((1 - helpP) * rimOpen + helpP * (rimHelp * 0.8 + 0.25)) + (1 - beatP) * (sv.v * 0.9 - knobs.driveTovBase);
        if (!(hx * hx + hy * hy < 2)) opts.push({ a: 'drive', v: driveV, zone: 'rim' });
        for (const m of on[off]) {
          if (m === handler) continue;
          const md = on[1 - off][on[off].indexOf(m)], keep = pos[md.id]; pos[md.id] = closeSpot(m, md);
          const mv = shotValue(m, 'catch', pos[m.id][0], pos[m.id][1]); pos[md.id] = keep;
          const risk = clamp(knobs.stealBase * (1 + (75 - handler.r.pass_accuracy) / 40) * (1 + on[1 - off].reduce((a, d) => a + d.t.steal_gamble_rate, 0) / size), 0.002, 0.2);
          opts.push({ a: 'pass', to: m, v: Math.max(mv.v, 0.95 * mv.v + 0.05) * (1 - risk) - risk * 1.0, risk, zone: mv.z });
        }
        // Holding is worth about what the next beat could bring: a share of the best option now, more with time left [design].
        opts.push({ a: 'hold', v: late ? 0 : Math.max(...opts.map(o => o.v)) * (knobs.holdShare + 0.1 * shot / 24) });
        // --- perception: IQ adds noise; reads of his own shot use shot_selection, of a pass pass_choice [report C]
        const noise = k => knobs.iqNoise * (1 - handler.iq[k] / 100);
        for (const o of opts) o.pv = o.v + R.n(0, o.a === 'pass' ? noise('pass_choice') : noise('shot_selection'));
        const bestP = Math.max(...opts.map(o => o.pv)), bestTrue = Math.max(...opts.map(o => o.v));
        const tol = knobs.bandAt0 + (knobs.bandAt99 - knobs.bandAt0) * handler.iq.advantage_recognition / 99;
        let cand = opts.filter(o => o.pv >= bestP - tol);
        if (late) cand = cand.filter(o => o.a !== 'hold' && o.a !== 'pass').concat(opts.filter(o => o.a === 'shoot')).filter((o, i, a) => a.indexOf(o) === i);
        // --- tendencies choose inside the band; personality shifts them in visible states [report G, D]
        const t = handler.t, P = handler.p, h = heat[handler.id] || 0;
        const tilt = Math.max(0, -h) * knobs.tiltComposure * (1 - P.composure / 100);
        const hot = Math.max(0, h) * knobs.heatSpotlight * (P.spotlight / 100);
        const wOf = o => {
          let w;
          if (o.a === 'shoot') w = (o.zone === 'corner3' || o.zone === 'above3') ? t.three_point_rate : o.zone === 'rim' ? t.zone_rim : t.zone_mid;
          else if (o.a === 'drive') w = t.zone_rim;
          else if (o.a === 'pass') w = t.pass_first * (0.6 + 0.8 * P.team_first / 100) / Math.max(1, size - 1) * 2;
          else w = t.hold_time;
          if (o.a === 'shoot') { if (o.contested) w *= t.contested_shot_willingness * 2 + tilt; w *= 1 + hot; }
          return Math.max(0.001, w);
        };
        let ch = cand[0];
        if (knobs.decide === 'score') {
          // ZBall's way (src/bot.js: "score every option, keep the best"): the tendency is part of each option's score,
          // IQ adds noise to it, and the highest score wins. No band. [design, mirrors the game]
          const tOf = o => {
            let v = o.a === 'shoot' ? ((o.zone === 'corner3' || o.zone === 'above3') ? t.three_point_rate : o.zone === 'rim' ? t.zone_rim : t.zone_mid) : o.a === 'drive' ? t.zone_rim : o.a === 'pass' ? t.pass_first * (0.6 + 0.8 * P.team_first / 100) : t.hold_time;
            let extra = 0;
            if (o.a === 'shoot') { if (o.contested) extra += t.contested_shot_willingness - 0.5 + tilt; extra += hot; }
            return v - 0.5 + extra;
          };
          const pool = late ? cand : opts;
          let bs = -1e9; for (const o of pool) { const sc = o.pv + knobs.tendScore * tOf(o); if (sc > bs) { bs = sc; ch = o; } }
        } else {
          const tw = cand.reduce((a, o) => a + wOf(o), 0);
          let x = R() * tw;
          for (const o of cand) { x -= wOf(o); if (x <= 0) { ch = o; break; } }
        }
        b.dec[ch.a] = (b.dec[ch.a] || 0) + 1; b.n++; b.best += bestTrue; b.chose += ch.v;
        for (const k of ['shot_selection', 'advantage_recognition', 'decision_speed']) b.iqreps[k] = (b.iqreps[k] || 0) + 1;
        const cutOpt = opts.filter(o => o.a === 'pass' && lostCut[o.to.id]).sort((x, y) => y.v - x.v)[0];
        log.push({ t: gameT, type: 'decide', p: handler.id, a: ch.a, v: +ch.v.toFixed(3), best: +bestTrue.toFixed(3), shot: +shot.toFixed(1), zone: ch.zone || null, cutV: cutOpt ? +cutOpt.v.toFixed(3) : null, toCut: !!(ch.a === 'pass' && lostCut[ch.to.id]) });
        const dt = knobs.beat * (1.4 - handler.iq.decision_speed / 125) * (ch.a === 'hold' ? 1.3 : 1);
        shot -= dt; clock -= dt; gameT += dt;
        for (const p of on[0].concat(on[1])) { p.energy = clamp(p.energy - dt * 0.0009 * (1.6 - p.r.stamina / 100), 0.2, 1); box[p.id].min += dt / 60; rep(p, 'play', dt / 30); }
        if (clock <= 0) return 'end';
        if (R() < knobs.looseTov * (1 + (75 - handler.r.handle_control) / 50) * (ch.a === 'drive' ? 1.6 : ch.a === 'pass' ? 1.3 : 0.6)) { b.tov++; log.push({ t: gameT, type: 'tov', p: handler.id, why: 'loose' }); snap(handler.name + ' turns it over', pos[handler.id]); return 'end'; }
        if (shot <= 0) { b.tov++; log.push({ t: gameT, type: 'tov', p: handler.id, why: 'shot clock' }); snap('shot clock violation'); return 'end'; }
        if (ch.a === 'shoot') return shootAndResolve(handler, catchShot ? 'catch' : 'pull', ast, play);
        if (ch.a === 'pass') {
          rep(handler, 'pass');
          if (R() < ch.risk) {
            const thief = nearestDef(pos[ch.to.id][0], pos[ch.to.id][1]).d;
            b.tov++; box[thief.id].stl++; liveNext = true; rep(thief, 'defend'); log.push({ t: gameT, type: 'tov', p: handler.id, why: 'steal', by: thief.id });
            snap(thief.name + ' steals the pass', pos[thief.id]); return 'end';
          }
          ast = handler; handler = ch.to; catchShot = true; play = cutIn.includes(handler.id) ? 'cut' : 'spot_up'; carryLost = !!lostCut[handler.id];
          snap('pass to ' + handler.name, pos[handler.id]); continue;
        }
        if (ch.a === 'drive') {
          rep(handler, 'drive'); rep(myDef, 'defend');
          if (R() < beatP) {
            const helped = R() < helpP;
            const floater = helped && R() < 0.45, rr = floater ? 1.4 + R() * 1.3 : 0.25 + R() * 0.5, ang = Math.atan2(hx, Math.max(0.2, hy));
            pos[handler.id] = [rr * Math.sin(ang), Math.max(0.2, rr * Math.cos(ang))];
            if (helped) { pos[helper.id] = [pos[handler.id][0] * 0.7, pos[handler.id][1] + 0.35]; }
            snap(handler.name + ' beats ' + myDef.name + (helped ? ', ' + helper.name + ' helps' : ', lane open'), pos[handler.id]);
            // a helped drive may kick out: the band decides at the next beat, so re-evaluate from the rim with the helper on him
            const r = shootAndResolve(handler, 'pull', ast, 'drive');
            return r;
          }
          if (R() < knobs.driveTovBase * (1 + (myDef.r.hands_defence - 75) / 50 + myDef.t.steal_gamble_rate)) {
            b.tov++; box[myDef.id].stl++; liveNext = true; log.push({ t: gameT, type: 'tov', p: handler.id, why: 'stripped', by: myDef.id });
            snap(myDef.name + ' strips ' + handler.name, pos[handler.id]); return 'end';
          }
          if (R() < knobs.foulStopped) { const fts = 2; let mm = 0; for (let i = 0; i < fts; i++) { rep(handler, 'ft'); b.fta++; if (R() < ftP(handler)) { b.ftm++; b.pts++; mm++; } } score[off] += mm; box[myDef.id].pf++; log.push({ t: gameT, type: 'ft', p: handler.id, n: fts, m: mm, why: 'bonus' }); snap(myDef.name + ' fouls ' + handler.name + ', two shots', pos[handler.id]); return 'end'; }
          pos[handler.id] = [hx * 0.8, hy * 0.8]; ast = null; catchShot = false;
          snap(handler.name + ' drives, ' + myDef.name + ' stays in front', pos[handler.id]); continue;
        }
        // hold: in the first version one off-ball player relocates now; with offBall on, everyone moves at the next beat
        let mover = null;
        if (!knobs.offBall) {
          const free = Object.keys(SPOTS).filter(s => !on[off].some(p => Math.hypot(pos[p.id][0] - SPOTS[s][0], pos[p.id][1] - SPOTS[s][1]) < 0.8));
          mover = R.pick(on[off].filter(p => p !== handler));
          if (mover && free.length) pos[mover.id] = SPOTS[R.pick(free)].slice();
        }
        catchShot = false; ast = null; play = 'self';
        snap(handler.name + ' holds' + (mover ? ', ' + mover.name + ' relocates' : ''), pos[handler.id]);
      }
      return 'end';
    }

    let possCount = [0, 0];
    while (q <= quarters) {
      clock = qlen;
      while (clock > 0) {
        subs();
        possCount[off]++;
        const before = score.slice(), onNow = [on[0].slice(), on[1].slice()];
        const live = liveNext; liveNext = false;
        let r;
        if (full) {
          const tr = transition(live);
          gameT += tr.t; clock -= tr.t; for (const p of on[0].concat(on[1])) box[p.id].min += tr.t / 60;
          if (tr.kind === 'break') { snap((tr.passer ? tr.passer.name + ' finds ' : '') + tr.fin.name + ' on the break', pos[tr.fin.id]); r = shootAndResolve(tr.fin, 'pull', tr.passer, 'transition'); }
          else r = possession(null, tr);
        } else {
          gameT += knobs.bringUp; clock -= knobs.bringUp;       // bring it up [design]
          for (const p of on[0].concat(on[1])) box[p.id].min += knobs.bringUp / 60;
          r = possession(null);
        }
        let guard = 0;
        while (typeof r === 'string' && r.startsWith('oreb:') && guard++ < 6) { const who = on[off].find(p => p.id === r.slice(5)); r = possession(who); }
        // on-floor tracking: every player on the floor gets this possession's points for and against (plus-minus)
        const dd = [score[0] - before[0], score[1] - before[1]];
        for (let s2 = 0; s2 < 2; s2++) for (const p of onNow[s2]) { const b = box[p.id]; b.onPoss = (b.onPoss || 0) + 1; b.onFor = (b.onFor || 0) + dd[s2]; b.onAg = (b.onAg || 0) + dd[1 - s2]; }
        off = 1 - off;
        for (const p of on[0].concat(on[1])) p.energy = clamp(p.energy + 0.002, 0.2, 1);
        for (const T of teams) for (const p of T.players) if (!on[0].includes(p) && !on[1].includes(p)) p.energy = clamp(p.energy + 0.02, 0.2, 1);
      }
      q++;
      if (q > quarters && score[0] === score[1]) { quarters++; }   // overtime: another period
    }
    const res = { home: home.id, away: away.id, score: score.slice(), poss: possCount, box, log, frames, secs: gameT };
    return res;
  }

  // ---------- measured tendencies and IQ (from the log, never from the model's own values) ----------
  function measured(boxes) {
    const tot = { fga: 0, tpa: 0, rim: 0, mid: 0, dec: {}, n: 0, best: 0, chose: 0, ast: 0, fgm: 0, pts: 0, poss: 0 };
    for (const b of boxes) {
      tot.fga += b.fga; tot.tpa += b.tpa; tot.fgm += b.fgm; tot.pts += b.pts; tot.ast += b.ast;
      tot.n += b.n; tot.best += b.best; tot.chose += b.chose;
      for (const k in b.dec) tot.dec[k] = (tot.dec[k] || 0) + b.dec[k];
      tot.rim += b.rimA || 0; tot.mid += b.midA || 0;
    }
    const d = tot.dec, n = tot.n || 1;
    return {
      shoot_share: (d.shoot || 0) / n, pass_share: (d.pass || 0) / n, drive_share: (d.drive || 0) / n, hold_share: (d.hold || 0) / n,
      three_rate: tot.fga ? tot.tpa / tot.fga : null,
      iq_gap: tot.n ? (tot.best - tot.chose) / tot.n : null,        // value chosen minus best available, per decision [report C]
    };
  }

  // ---------- growth after a game [report F and G: tendencies fastest, then IQ, then ratings, then personality] ----------
  function growAfterGame(pl, b, ctx) {
    const P = pl.p;
    const coach = (P.discipline + P.composure + P.curiosity + (100 - P.spotlight)) / 400;  // derived coachability [report D]
    const work = 0.5 + (P.drive / 100) * 0.7 + (P.discipline / 100) * 0.3;
    const why = [];
    // Ratings: reps close part of the gap to potential, scaled by age against the rating's clock; unused ratings decay.
    for (const k of RATINGS) {
      const reps = b.reps[k] || 0, peak = PEAK[CLOCK[k]];
      const ageF = pl.age <= peak ? 1 : Math.max(0, 1 - (pl.age - peak) * 0.25);
      const gap = Math.max(0, pl.growth.potential[k] - pl.r[k]);
      let dr = knobs.growRating * gap * Math.min(1, reps / 100) * work * ageF * (0.7 + 0.6 * coach);
      if (reps < 0.5) dr -= knobs.decayRating * (pl.age > peak ? 2 : 1);
      if (Math.abs(dr) > 0) { pl.r[k] = clamp(pl.r[k] + dr, 20, 99); if (Math.abs(dr) > 0.05) why.push(k + (dr > 0 ? ' up from ' : ' down from ') + (reps < 0.5 ? 'no use' : Math.round(reps) + ' reps')); }
    }
    // Tendencies: move toward what he did this game (a measured frequency), at a rate set by curiosity [report D].
    const n = b.n;
    if (n >= 3) {
      const lr = knobs.growTend * (0.5 + P.curiosity / 100);
      // A measured rate against the league's rate in the same game: 0.5 means "plays like the league" [design].
      const lg = ctx.lg, share = k => (b.dec[k] || 0) / n, rel = (mine, league) => league > 0 ? 0.5 * mine / league : null;
      const target = { pass_first: rel(share('pass'), lg.pass), hold_time: rel(share('hold'), lg.hold), zone_rim: rel(share('drive'), lg.drive) };
      if (b.fga >= 3) { target.three_point_rate = rel(b.tpa / b.fga, lg.three); target.zone_mid = rel((b.midA || 0) / b.fga, lg.mid); }
      for (const k in target) if (target[k] == null) delete target[k];
      for (const k in target) { const v = clamp(target[k], 0.03, 0.97); const old = pl.t[k]; pl.t[k] = +(old + lr * (v - old)).toFixed(4); if (Math.abs(pl.t[k] - old) > 0.01) why.push(k + ' toward ' + v.toFixed(2)); }
    }
    // IQ: reads grow with use, fade without [report C and F].
    for (const k of IQ) {
      const reps = b.iqreps[k] || 0;
      const room = Math.max(0, 95 - pl.iq[k]);
      const dq = reps > 0 ? knobs.growIq * room * Math.min(1, reps / 30) * (0.7 + 0.6 * coach) : -knobs.decayIq * 10;
      pl.iq[k] = clamp(pl.iq[k] + dq, 15, 99);
    }
    pl.hist.push({ g: ctx.g, season: ctx.season, team: ctx.team, r: { ...pl.r }, t: { ...pl.t }, iq: { ...pl.iq }, pts: b.pts, fga: b.fga, tpa: b.tpa, ast: b.ast, dec: { ...b.dec }, n: b.n, gap: b.n ? (b.best - b.chose) / b.n : null, why: why.slice(0, 6) });
  }
  function ageSeason(pl) {
    pl.age++;
    pl.p.composure = clamp(pl.p.composure + 0.5, 1, 99);   // [report D] emotional stability rises with age
    for (const k of RATINGS) { const peak = PEAK[CLOCK[k]]; if (pl.age > peak + 1) pl.r[k] = clamp(pl.r[k] - (CLOCK[k] === 'athletic' ? 1.6 : CLOCK[k] === 'finishing' ? 0.9 : 0.3) * (pl.age - peak - 1) / 3, 20, 99); }
  }

  // ---------- season ----------
  const TEAM_NAMES = ['Harbour Gulls', 'Dustbowl Coyotes', 'Neon Herons', 'Ironbark Owls', 'Saltpan Rays', 'Thunder Wombats', 'Copper Kites', 'Riverbend Possums', 'Granite Geckos', 'Bluegum Bandits'];
  const TEAM_COLORS = ['#4a7fd4', '#d4574a', '#3fa66b', '#c99a2e', '#8a5fd0', '#d06aa0', '#2fa6b3', '#7a8a3c', '#b06a3a', '#5a6a8a'];
  function makeLeague(seed, o = {}) {
    const R = rng(seed);
    const n = o.teams || 10;
    const teams = [];
    for (let i = 0; i < n; i++) teams.push(makeTeam(R, { id: 't' + i, name: TEAM_NAMES[i % TEAM_NAMES.length], color: TEAM_COLORS[i % TEAM_COLORS.length], level: (o.level || 70) + R.n(0, o.teamSpread != null ? o.teamSpread : 3), roster: o.roster }));
    return { seed, teams, season: 1, games: [], R };
  }
  function schedule(teams, rounds) {
    const list = [], ids = teams.map((_, i) => i);
    if (ids.length % 2) ids.push(-1);
    const m = ids.length;
    for (let r = 0; r < rounds * (m - 1); r++) {
      for (let i = 0; i < m / 2; i++) {
        const a = ids[i], b = ids[m - 1 - i];
        if (a >= 0 && b >= 0) list.push(r % 2 ? [b, a] : [a, b]);
      }
      ids.splice(1, 0, ids.pop());
    }
    return list;
  }
  // A season played game by game, so a page can play it in chunks and stay responsive.
  function seasonRunner(L, o = {}) {
    const C = o.calib, rounds = o.rounds || 2;
    for (const T of L.teams) { T.w = 0; T.l = 0; T.pf = 0; T.pa = 0; }
    const sched = schedule(L.teams, rounds), results = [];
    let g = 0;
    const one = () => {
      const [a, b] = sched[g];
      const H = L.teams[a], A = L.teams[b];
      const res = playGame(H, A, { seed: L.seed * 100003 + L.season * 1009 + g, calib: C, size: o.size || 5, qmin: o.qmin, court: o.court, quarters: 4 });
      H.pf += res.score[0]; H.pa += res.score[1]; A.pf += res.score[1]; A.pa += res.score[0];
      if (res.score[0] > res.score[1]) { H.w++; A.l++; } else { A.w++; H.l++; }
      const lg = (() => { const d = { pass: 0, shoot: 0, drive: 0, hold: 0 }; let n = 0, fga = 0, tpa = 0, mid = 0; for (const id in res.box) { const bx = res.box[id]; for (const k in d) { d[k] += bx.dec[k] || 0; } n += bx.n; fga += bx.fga; tpa += bx.tpa; mid += bx.midA || 0; } for (const k in d) d[k] /= n || 1; d.three = fga ? tpa / fga : 0; d.mid = fga ? mid / fga : 0; return d; })();
      for (const T of [H, A]) for (const p of T.players) {
        const bx = res.box[p.id];
        p.career.push({ season: L.season, g, team: T.id, ...pick(bx, ['min', 'pts', 'fga', 'fgm', 'tpa', 'tpm', 'fta', 'ftm', 'oreb', 'dreb', 'ast', 'stl', 'tov', 'blk']) });
        if (o.grow !== false) growAfterGame(p, bx, { g, season: L.season, team: T.id, lg });
      }
      results.push({ g, home: H.id, away: A.id, score: res.score, poss: res.poss, secs: res.secs, log: o.keepLogs ? res.log : undefined, box: o.keepBox ? res.box : undefined });
      g++;
    };
    return {
      total: sched.length, results,
      get played() { return g; },
      next(k = 1) { for (let i = 0; i < k && g < sched.length; i++) one(); if (g >= sched.length && !this.done) { this.done = true; L.games.push(results); } return g < sched.length; },
    };
  }
  function playSeason(L, o = {}) {
    const run = seasonRunner(L, o);
    while (run.next(1e9)) { /* all at once */ }
    return run.results;
  }
  function endSeason(L) { for (const T of L.teams) for (const p of T.players) ageSeason(p); L.season++; }
  function pick(o, ks) { const r = {}; for (const k of ks) r[k] = o[k]; return r; }

  // ---------- league-wide numbers (for calibration checks and the crab check) ----------
  function leagueNumbers(results, L) {
    const s = { fga: 0, fgm: 0, tpa: 0, tpm: 0, fta: 0, ftm: 0, oreb: 0, dreb: 0, tov: 0, stl: 0, ast: 0, pts: 0, poss: 0, secs: 0, zone: {}, zoneM: {}, play: {}, playPts: {}, trans: 0, push: 0, breaks: 0, offm: 0, offBeats: 0, still: 0, cuts: 0, cutsLost: 0 };
    for (const r of results) {
      s.poss += r.poss[0] + r.poss[1]; s.secs += r.secs;
      if (r.box) for (const id in r.box) { const b = r.box[id]; for (const k of ['fga', 'fgm', 'tpa', 'tpm', 'fta', 'ftm', 'oreb', 'dreb', 'tov', 'stl', 'ast', 'pts']) s[k] += b[k]; s.offm += b.offm || 0; s.offBeats += b.offBeats || 0; s.still += b.still || 0; }
      if (r.log) for (const e of r.log) { if (e.type === 'shot') { s.play[e.play] = (s.play[e.play] || 0) + 1; s.playPts[e.play] = (s.playPts[e.play] || 0) + (e.made ? (e.zone === 'corner3' || e.zone === 'above3' ? 3 : 2) : 0); } if (e.type === 'cut') { s.cuts++; if (e.lost) s.cutsLost++; } if (e.type === 'trans') { s.trans++; if (e.push) s.push++; if (e.push && e.adv > 0) s.breaks++; } }
      if (r.log) for (const e of r.log) if (e.type === 'shot') { s.zone[e.zone] = (s.zone[e.zone] || 0) + 1; s.zoneM[e.zone] = (s.zoneM[e.zone] || 0) + (e.made ? 1 : 0); const bb = band(e.dd); s.band = s.band || {}; s.band[bb] = (s.band[bb] || 0) + 1; }
    }
    const zt = Object.values(s.zone).reduce((a, b) => a + b, 0) || 1;
    return {
      three_rate: s.fga ? s.tpa / s.fga : null, efg: s.fga ? (s.fgm + 0.5 * s.tpm) / s.fga : null,
      ft_rate: s.fga ? s.fta / s.fga : null, ft_pct: s.fta ? s.ftm / s.fta : null,
      tov_rate: s.poss ? s.tov / s.poss : null, oreb_rate: (s.fga - s.fgm) ? s.oreb / (s.fga - s.fgm) : null,
      pts_per_poss: s.poss ? s.pts / s.poss : null, secs_per_poss: s.poss ? s.secs / s.poss : null,
      assist_rate: s.fgm ? s.ast / s.fgm : null, steal_share_of_tov: s.tov ? s.stl / s.tov : null,
      play_share: Object.fromEntries(Object.keys(s.play).map(k => [k, s.play[k] / zt])),
      play_pts_per_shot: Object.fromEntries(Object.keys(s.play).map(k => [k, s.playPts[k] / s.play[k]])),
      offball_m_per_beat: s.offBeats ? s.offm / s.offBeats : null, offball_still_share: s.offBeats ? s.still / s.offBeats : null,
      // a push counts as transition (Synergy: attacking before the defence is set); a break is a push with more attackers than defenders back
      transition_share: s.poss ? s.push / s.poss : null, break_share: s.poss ? s.breaks / s.poss : null, push_share_of_live: s.trans ? s.push / s.trans : null,
      cuts_per_poss: s.poss ? s.cuts / s.poss : null, cut_lost_share: s.cuts ? s.cutsLost / s.cuts : null,
      band_share: Object.fromEntries(Object.keys(s.band || {}).map(b => [b, s.band[b] / zt])),
      zone_share: Object.fromEntries(Object.keys(s.zone).map(z => [z, s.zone[z] / zt])),
      zone_fg: Object.fromEntries(Object.keys(s.zone).map(z => [z, s.zoneM[z] / s.zone[z]])),
    };
  }
  // Style spread: how different the league's players play (the crab check, training-diversity.md). Standard deviation
  // across players with enough decisions of shoot, pass, drive shares and three rate, from their own measured play.
  function styleSpread(L, season) {
    const rows = [];
    for (const T of L.teams) for (const p of T.players) {
      const h = p.hist.filter(x => x.season === season);
      const n = h.reduce((a, x) => a + x.n, 0); if (n < 40) continue;
      const dec = {}; for (const x of h) for (const k in x.dec) dec[k] = (dec[k] || 0) + x.dec[k];
      const fga = h.reduce((a, x) => a + x.fga, 0), tpa = h.reduce((a, x) => a + x.tpa, 0);
      rows.push({ shoot: (dec.shoot || 0) / n, pass: (dec.pass || 0) / n, drive: (dec.drive || 0) / n, three: fga ? tpa / fga : 0 });
    }
    const sd = k => { const v = rows.map(r => r[k]); const m = v.reduce((a, b) => a + b, 0) / (v.length || 1); return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, v.length - 1)); };
    return { players: rows.length, shoot: sd('shoot'), pass: sd('pass'), drive: sd('drive'), three: sd('three') };
  }

  // ---------- the John A / John B experiment (growth.md) ----------
  // One rookie, copied onto a strong team and onto a weak team in the same league, one season. Returns both Johns'
  // histories so the hub can chart them. Repeat over seeds for the spread.
  function johnExperiment(seed, calib, o = {}) {
    const R0 = rng(seed * 7919 + 1);
    const john = makePlayer(R0, { level: 62, spread: 3, age: 19, id: 'john', name: 'John',
      tendencies: { three_point_rate: 0.45, zone_mid: 0.45, zone_rim: 0.45, pass_first: 0.55, contested_shot_willingness: 0.45, hold_time: 0.5, offensive_crash: 0.5, steal_gamble_rate: 0.4 },
      traits: { discipline: 50, composure: 50, drive: 60, harmony: 50, team_first: 55, spotlight: 50, curiosity: 55 }, iq: 62 });
    const L = makeLeague(seed, { teams: 10, level: 70, teamSpread: 2 });
    const strong = L.teams[0], weak = L.teams[1];
    const R = rng(seed + 99);
    strong.players = strong.players.map((p, i) => i < 7 ? makePlayer(R, { level: o.strong || 80, spread: 4 }) : p);
    weak.players = weak.players.map((p, i) => i < 7 ? makePlayer(R, { level: o.weak || 58, spread: 4 }) : p);
    const A = JSON.parse(JSON.stringify(john)); A.id = 'johnA'; A.name = 'John A'; A.starter = true;
    const B = JSON.parse(JSON.stringify(john)); B.id = 'johnB'; B.name = 'John B'; B.starter = true;
    strong.players[7] = A; weak.players[7] = B;
    strong.name = 'Strong (John A)'; weak.name = 'Weak (John B)';
    playSeason(L, { calib, rounds: o.rounds || 2 });
    return { L, A, B, start: john };
  }

  // Solve each zone's make-chance offset so the league's average make rate by zone equals the calibration's: the source
  // is a league average that already includes who takes which shots, so the engine's base is solved, not copied.
  function autoCalibrate(C, o = {}) {
    const iters = o.iters || 5, seeds = o.seeds || [4242, 4243, 4244], trace = [];
    for (let it = 0; it < iters; it++) {
      let all = [];
      for (const sd of seeds) { const L = makeLeague(sd); all = all.concat(playSeason(L, { calib: C, grow: false, keepLogs: true, rounds: 1, court: o.court })); }
      const n = leagueNumbers(all), cnt = {};
      for (const r of all) for (const e of r.log) if (e.type === 'shot') cnt[e.zone] = (cnt[e.zone] || 0) + 1;
      const row = {};
      for (const z in C.src.zone_fg) {
        const t = C.src.zone_fg[z], got = n.zone_fg[z];
        if (t == null || got == null || (cnt[z] || 0) < 150) continue;
        C.offset[z] = (C.offset[z] || 0) + 0.7 * clamp(logit(clamp(t, 0.02, 0.98)) - logit(clamp(got, 0.02, 0.98)), -1, 1);
        row[z] = +got.toFixed(3);
      }
      trace.push(row);
      if (o.onStep) o.onStep(it + 1, iters);
    }
    C.trace = trace;
    return C;
  }

  const PL = { rng, autoCalibrate, seasonRunner, knobs, makeCalib, makePlayer, makeTeam, makeLeague, playGame, playSeason, endSeason, measured, leagueNumbers,
    styleSpread, johnExperiment, overall, iqOverall, label, zoneAt, isThree, RATINGS, TENDENCIES, IQ, TRAITS, MOTIVES, SPOTS, ARC, CORNER_X, CORNER_Y, schedule };
  root.PL = PL;
  if (typeof module !== 'undefined') module.exports = PL;
})(typeof globalThis !== 'undefined' ? globalThis : this);
