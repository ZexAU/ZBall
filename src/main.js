// main.js: Start-up: place the ball, expose test hooks on window.__demo, and start the frame loop.
'use strict';

placeBall(1.0, 1.0);
window.__demo = { play: (n, pad) => { for (let i = 0; i < n; i++) { controlFrame(pad, simTime * 1000); stepPhysics(1 / P.hz); readCur(); } }, Bot, control: (n, inp) => { for (let i = 0; i < n; i++) { applyControl(inp, simTime * 1000); stepPhysics(1 / P.hz); readCur(); } }, recallBall, camYaw: () => camYaw, anchor: k => plAnchor(k, playerBody.translation(), pl.yaw), testShot, score, RIM, HOOPS, hoopFor, mate, predictFlight, launchAngle, requestShot, requestPass, knockLoose, sim: (n, x, y, edges, hold) => { frameInput = { x, y, sprint: !!(hold && hold.sprint), protect: !!(hold && hold.protect) }; if (edges) Object.assign(handleInput, edges); for (let i = 0; i < n; i++) { stepPhysics(1 / P.hz); readCur(); } }, THREE, cam: () => activeCam, P, ballBody, ballState, placeBall, keys, pressed, defSetOn, defContestModel, defBlockModel, shotVelocity, approach, pokeGuard, requestMove, flickMove, MOVES, pdefInput, stealTiming, plContestAt, finishFor, requestFinish, finishPlan, rules, rulesStart, mateSetOn, handTargets, mateGive: () => { const h = anchorWorld('hold', matePos(), mate.yaw); ballBody.setTranslation(h, true); ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true); setState('mate', 'test: teammate given the ball'); },
  // the names src/players.js binds to the current matchup: read them live
  get ctl() { return ctl; }, get pl() { return pl; }, get playerBody() { return playerBody; }, get stance() { return stance; }, get stickShot() { return stickShot; },
  get pdef() { return pdef; }, get def() { return def; }, get defBody() { return defBody; }, get reaches() { return reaches; }, players, H1, A1, H2, A2, ctxBind, rolesSwap, teamSizeSet, bindFor, bodySize, reachBody };
if (P.rulesMode !== 'off') rulesStart();
window.__ready = true;
log('SYS', 'Demo started. Tuning: ' + JSON.stringify(P));
$('loading').remove();
// The main menu greets you (src/menu.js), unless the link is an invite: ?join=CODE goes straight to joining that room.
// Browser only (the headless sim has no page), and it logs nothing, so the session log starts as before.
if (typeof location !== 'undefined' && !window.__noTitle) {
  const joinCode = new URLSearchParams(location.search).get('join');
  if (joinCode && netEls) { netPanelOpen(true); netEls.inp.value = joinCode; log('MENU', 'Invite link: joining room ' + joinCode); netJoin(joinCode); }
  else if (window.__manVisit) nmStart();   // M178: ?man=new opens Practice with the man of Trial A6 (src/newman/newman.js)
  else gameMenu.showTitle(true);
}
canvas.focus();
requestAnimationFrame(t => { last = t; frame(t); });
