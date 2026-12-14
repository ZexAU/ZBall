// main.js: Start-up: place the ball, expose test hooks on window.__demo, and start the frame loop.
'use strict';

placeBall(1.0, 1.0);
window.__demo = { control: (n, inp) => { for (let i = 0; i < n; i++) { applyControl(inp, simTime * 1000); stepPhysics(1 / P.hz); readCur(); } }, recallBall, camYaw: () => camYaw, anchor: k => plAnchor(k, playerBody.translation(), pl.yaw), testShot, score, RIM, HOOPS, hoopFor, mate, stickShot, predictFlight, launchAngle, requestShot, requestPass, knockLoose, sim: (n, x, y, edges, hold) => { frameInput = { x, y, sprint: !!(hold && hold.sprint), protect: !!(hold && hold.protect) }; if (edges) Object.assign(handleInput, edges); for (let i = 0; i < n; i++) { stepPhysics(1 / P.hz); readCur(); } }, THREE, cam: () => activeCam, ctl, P, ballBody, playerBody, ballState, pl, placeBall, keys, pressed, def, defBody, defSetOn, defContestModel, defBlockModel, shotVelocity, stance, approach, pokeGuard, requestMove, flickMove, MOVES, pdef, pdefInput, stealTiming, plContestAt, finishFor, requestFinish, finishPlan, rules, rulesStart, mateSetOn, reaches, handTargets, mateGive: () => { const h = anchorWorld('hold', matePos(), mate.yaw); ballBody.setTranslation(h, true); ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true); setState('mate', 'test: teammate given the ball'); } };
if (P.rulesMode !== 'off') rulesStart();
window.__ready = true;
log('SYS', 'Demo started. Tuning: ' + JSON.stringify(P));
$('loading').remove();
canvas.focus();
requestAnimationFrame(t => { last = t; frame(t); });
