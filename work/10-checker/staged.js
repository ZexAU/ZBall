// staged.js: a check ball to a bot with a PERSON's player (scripted stick) put GAP m in front of him, again and again.
//   node staged.js ROOT SIZE SIDE(red|blue: the bot's) GAP SCRIPT SET N
// SCRIPT: still | in (walks into the bot) | back (backs off to over 4 m) | side | reach (holds still, flicks the right stick sideways: a poke, every 0.5 s) | late (steps in after 0.15 s) | cross (stands 4.1 m off, steps to 3.9 and back)
'use strict';
const path = require('path'); const [ROOT, SIZE, SIDE, GAP, SCRIPT, SET, N] = process.argv.slice(2);
const { createContext } = require(path.resolve(ROOT, 'sim/context'));
const set = {}; if (SET !== '-') for (const kv of SET.split(',')) { const [k, v] = kv.split('='); set[k] = +v; }
const GAME = `(() => { const S = ${JSON.stringify(SCRIPT)};
  P.rulesMode = 'half'; P.oppIQ = 100; P.explore = 0; teamSizeSet(${SIZE}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);
  const T = ${JSON.stringify(SIDE === 'blue' ? 'home' : 'away')}, me = players.find(p => p.id === (T === 'home' ? 'away1' : 'home1')); me.ctrl = 'pad';
  for (const p of players) if (p.bot) p.bot.iqSpec = 100; __reseed();
  const Z = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, out = [], PS = ['Chest pass', 'Bounce pass', 'Lob']; let r = null;
  const pl0 = rulesPlaceYou; rulesPlaceYou = function (a, H, kind) { pl0.apply(this, arguments); if (!/^Check ball/.test(kind) || CTX.att.team !== T) return;
    const p = playerBody.translation(), l = Math.hypot(H.x - p.x, H.z - p.z), y = defBody.translation().y, q = { x: p.x + (H.x - p.x) / l * ${GAP}, y, z: p.z + (H.z - p.z) / l * ${GAP} };
    defBody.setTranslation(q, true); defBody.setNextKinematicTranslation(q); def.px = q.x; def.pz = q.z;
    r = { t: simTime, who: CTX.att.id, g: CTX.dfn.id, x: p.x, z: p.z, went: null, looks: null, min: 99, touch: 0, onT: 0, first: null, act: null, q }; };
  const dc = Bot.prototype.decide; Bot.prototype.decide = function () { const o = dc.apply(this, arguments); if (r && CTX.att.id === r.who && !r.first && this.choice) r.first = this.choice.k; return o; };
  for (let i = 0; i < ${N}; i++) { r = null; rules.gameT = rules.gameT; rulesDead(T, 'staged', 'check'); let k = 0;
    while (!r && k++ < 1200) window.__demo.play(1, Z); if (!r) { out.push(null); continue; }
    const H = HOOPS[0]; let mv = 0;
    for (let j = 0; j < 240; j++) { const dt = simTime - r.t, p = playerBody.translation(), d = fivePos(me); let pad = Z; const ux = p.x - d.x, uz = p.z - d.z;
      if (S === 'in' || (S === 'late' && dt > 0.15)) pad = { ...Z, ...botStick(ux, uz) }; if (S === 'back') pad = { ...Z, ...botStick(-ux, -uz), sprint: true }; if (S === 'side') pad = { ...Z, ...botStick(-uz, ux) };
      if (S === 'reach') pad = { ...Z, rs: j % 60 < 6 ? { x: 1, y: 0, m: 1 } : Z.rs }; if (S === 'cross') pad = { ...Z, ...botStick(ux * (Math.floor(dt / 0.12) % 2 ? -1 : 1), uz * (Math.floor(dt / 0.12) % 2 ? -1 : 1)) };
      window.__demo.play(1, pad); if (r.looks !== null && !r.end && (ctl.state === 'free' || CTX.att.team !== T)) { r.end = PS.includes(loose.src) ? 'pass' : ctl.lastRelease && ctl.lastRelease.t > r.t && ctl.lastRelease.kind === 'shot' ? 'shot' : 'LOST'; } if (CTX.att.id !== r.who || rules.phase !== 'live') break;
      const P2 = playerBody.translation(), D = fivePos(me), nd = Math.hypot(P2.x - D.x, P2.z - D.z), G = CTX.att.bot.got, look = G && G.wait;
      if (r.looks === null) { r.min = Math.min(r.min, nd); let on = false; for (const q in contact.pairs) if (contact.pairs[q].on && [contact.pairs[q].a, contact.pairs[q].b].sort().join() === 'def,you') on = true; if (on) r.onT += 1 / P.hz; if (nd < 2 * PR + CONTACT_GAP * 2) r.touch += 1 / P.hz;
        if (!look) { r.looks = simTime - r.t; r.went = Math.hypot(P2.x - r.x, P2.z - r.z); r.toward = ((P2.x - r.x) * (H.x - r.x) + (P2.z - r.z) * (H.z - r.z)) / Math.hypot(H.x - r.x, H.z - r.z); r.gap1 = nd; r.moved = Math.hypot(D.x - r.q.x, D.z - r.q.z); } }
      if (!r.act) { const st = ctl.state; const a = ctl.pending ? ctl.pending.kind === 'shot' || ctl.pending.finish ? 'shot' : 'pass' : pl.finGather ? 'finish' : st === 'dribble' ? 'dribble' : null; if (a) { r.act = a; r.actT = simTime - r.t; } }
    }
    out.push(r); }
  return JSON.stringify(out); })()`;
(async () => {
  const g = await createContext({ seed: 131, logMax: 1000, settings: { fiveOn: 0, mateOn: SIZE !== '1', defOn: true, rulesMode: 'half', gameMinutes: 60, explore: 0, oppIQ: 100, ...set } });
  const all = JSON.parse(g.run(GAME)), R = all.filter(r => r && r.looks !== null), m = f => { const v = R.map(f).sort((a, b) => a - b); return v.length ? `${v[v.length >> 1].toFixed(2)} (${v[0].toFixed(2)}-${v[v.length - 1].toFixed(2)})` : '-'; }, c = f => { const o = {}; for (const r of R) o[f(r)] = (o[f(r)] || 0) + 1; return JSON.stringify(o).replace(/"/g, ''); };
  console.log(`| ${path.basename(ROOT)} ${SET} | ${SIZE}v${SIZE} | ${SIDE} | ${GAP} | ${SCRIPT} | ${R.length}/${all.length} | ${m(r => r.went)} | ${m(r => r.looks)} | ${m(r => r.min)} | ${R.filter(r => r.touch > 0).length} | ${R.filter(r => r.onT > 0).length} | ${m(r => r.moved)} | ${c(r => r.first)} | ${c(r => r.act)} | ${m(r => r.actT || 9)} | ${c(r => r.end || 'has it')} |`);
})().catch(x => { console.error(x); process.exit(1); });
