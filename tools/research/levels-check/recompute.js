// CD1: recompute the timing ladder independently of D1's script: load the game's tuning.js and botiq.js in a vm,
// build a BotIQ at each level, call its own methods (not re-typed formulas), compare with D1's iq-values.out.json.
// Usage: node recompute.js <gameDir> <d1OutJson>
const fs = require('fs'), path = require('path'), vm = require('vm');
const G = process.argv[2], D1 = JSON.parse(fs.readFileSync(process.argv[3], 'utf8').replace(/^[^\[]*/, ''))  // D1's file starts with a text line before the JSON;
const ctx = { console, Math }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(G, 'src/tuning.js'), 'utf8') + ';this.P=P;', ctx);
vm.runInContext(fs.readFileSync(path.join(G, 'src/botiq.js'), 'utf8') + ';this.BotIQ=BotIQ;this.IQ_LEVELS=IQ_LEVELS;', ctx);
const { P, BotIQ, IQ_LEVELS } = ctx, react = 0.18; // src/bot.js line 255 default
const rows = [];
for (const [k, L] of Object.entries(IQ_LEVELS)) {
  const b = new BotIQ(L.iq), d = D1.find(r => r.iq === L.iq) || {};
  const r = { level: L.label, iq: L.iq,
    seeOff: +(react + b.readLag()).toFixed(3), seeDef: +(react + b.defLag()).toFixed(3),
    decideMean: +(P.botDecide + b.decideLag()).toFixed(3), decideRange: [+(0.7 * P.botDecide + b.decideLag()).toFixed(3), +(1.3 * P.botDecide + b.decideLag()).toFixed(3)],
    seePlusDecideOff: +(react + b.readLag() + P.botDecide + b.decideLag()).toFixed(3),
    contestSeen: +b.contest(1).toFixed(3), clockX: +(1 / b.clockScale()).toFixed(3), noiseSd: +(P.iqNoise * b.g.poise).toFixed(3),
    d1_seeOff: d.readLagOff_totalSeeS, d1_seeDef: d.readLagDef_totalSeeS, d1_decide: d.decisionSpeed_totalDecideS };
  r.matchD1 = Math.abs(r.seeOff - d.readLagOff_totalSeeS) < 0.002 && Math.abs(r.seeDef - d.readLagDef_totalSeeS) < 0.002 && Math.abs(r.decideMean - d.decisionSpeed_totalDecideS) < 0.002;
  rows.push(r);
}
console.log(JSON.stringify({ P: { botDecide: P.botDecide, iqReadLag: P.iqReadLag, iqDecideLag: P.iqDecideLag, iqDefLag: P.iqDefLag, defReaction: P.defReaction }, rows }, null, 1));
