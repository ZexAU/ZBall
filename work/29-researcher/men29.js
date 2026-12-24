// men29.js: K is topic 27's worked-out man (its way b); the men of this topic by name, for every script here. GAME=<checkout of motion-oneshot>
const ManOf = require('./man-sprint29.js'), ALL = { start: 1, lean: 1, arms: 1, top: 1, out: 1 };
const FLAGS = { L: null, K: null, N2: { start: 1, lean: 1, arms: 1 }, N: ALL, noStart: { ...ALL, start: 0 }, noLean: { ...ALL, lean: 0 }, noArms: { ...ALL, arms: 0, top: 0 }, noTop: { ...ALL, top: 0 }, noBall: ALL, noOut: { ...ALL, out: 0 } };
module.exports = { FLAGS, man: n => ManOf(n === 'K' ? 'b' : 'a', FLAGS[n]), ManOf, F: 120 };
