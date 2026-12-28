// scenes.js: a person at the pad (Blue 1), staged. Run in the game's own scope by play.js (Node, numbers) and look.js (a page, pictures). Each scene is a generator of pads, one a picture (two steps).
module.exports = `
const N0 = () => ({ x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }), UP = m => ({ x: 0, y: 1, m: m == null ? 1 : m });
const SCN = {
 // drive at the rim from (r, deg), the shot stick at d m from it for h pictures (press), then after: 'still' hands off the pad, 'run' he runs away again, 'again' the stick once more
 layup: o => (function* () { yield* avStart(avSpot(o.r, o.deg), { def: false, mate: o.mate ? avSpot(7, -40) : undefined }); const H = HOOPS[0]; for (let i = 0; i < 400; i++) { const p = playerBody.translation(), dx = H.x - p.x, dz = H.z - p.z, d = Math.hypot(dx, dz); if (d <= o.d || ctl.state === 'free') break; yield avPad({ ...botStick(dx, dz, o.k || 1), sprint: !!o.sprint }); }
   const p = playerBody.translation(), mv = botStick(H.x - p.x, H.z - p.z); for (let i = 0; i < o.h; i++) yield avPad({ rs: UP(o.m), x: mv.x, y: mv.y, sprint: !!o.dunk || !!o.sprint });
   let out = 0; for (let i = 0; i < 200; i++) { if (ctl.lastRelease && ctl.lastRelease.finish && ctl.state === 'free') out++; if (o.after === 'run' && out > 8) yield avPad({ ...botStick(-mv.x || 1, 1) }); else if (o.after === 'again' && out > 8 && out < 14) yield avPad({ rs: UP() }); else yield AV_NEUTRAL; } })(),
 // a jump shot, standing, the stick up for h pictures; walk: he moves as he shoots
 shot: o => (function* () { yield* avStart(avSpot(o.r || 5, 20), { def: false }); yield* avWait(0.4); if (o.walk) { const H = HOOPS[0]; for (let i = 0; i < 40; i++) { const p = playerBody.translation(); yield avPad(botStick(H.z - p.z, p.x - H.x)); } } for (let i = 0; i < o.h; i++) yield avPad({ rs: UP() }); for (let i = 0; i < 110; i++) yield AV_NEUTRAL; })(),
 // a pass to the team-mate, standing or on the run
 pass: o => (function* () { yield* avStart(avSpot(8, o.deg || 20), { mate: avSpot(7, -40) }); if (o.run) { const to = avSpot(5, 30); for (let i = 0; i < 45; i++) { const p = playerBody.translation(); yield avPad(botStick(to.x - p.x, to.z - p.z)); } } for (let i = 0; i < (o.h || 1); i++) yield avPad({ [o.btn]: true, noRecall: true }); for (let i = 0; i < 110; i++) yield AV_NEUTRAL; })(),
 // off the ball (the team-mate has it): the right stick up for h pictures, n times, gap pictures between; run: while he moves
 tap: o => (function* () { yield* avStart(avSpot(6, 30), { mateBall: avSpot(7, -40) }); for (let i = 0; i < 20; i++) yield AV_NEUTRAL; const mv = o.run ? { x: 0.7, y: 0.5 } : {}; for (let i = 0; i < 25; i++) yield avPad(mv); for (let k = 0; k < (o.n || 1); k++) { for (let i = 0; i < o.h; i++) yield avPad({ ...mv, rs: UP(o.m), jump: o.jump && i === 2 }); for (let i = 0; i < (o.gap || 60); i++) yield avPad(mv); } for (let i = 0; i < 40; i++) yield AV_NEUTRAL; })(),
};
const BODY = b => { [P.plHeight, P.plWingspan] = { small: [1.75, 1.80], usual: [1.90, 1.98], long: [2.11, 2.26] }[b || 'usual']; };`;
