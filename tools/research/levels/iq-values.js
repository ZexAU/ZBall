// iq-values.js: what each of the 22 IQ components sets at each difficulty, read from the game's own files
// (src/tuning.js DEFAULTS and src/botiq.js formulas), no game run. Usage: node iq-values.js <gameDir>
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const G = process.argv[2] || path.join(__dirname, '..', '..', 'game');
const ctx = { console, Math, Number, Object, JSON, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(G, 'src/tuning.js'), 'utf8') + ';this.DEFAULTS=DEFAULTS;this.P=typeof P!=="undefined"?P:DEFAULTS;', ctx);
vm.runInContext(fs.readFileSync(path.join(G, 'src/botiq.js'), 'utf8') + ';this.BotIQ=BotIQ;this.IQ_LEVELS=IQ_LEVELS;this.IQ_TRAIT_KEYS=IQ_TRAIT_KEYS;', ctx);
const P = ctx.P, D = ctx.DEFAULTS, REACT = 0.18; // src/bot.js line 255: a bot's react default
const levels = Object.entries(ctx.IQ_LEVELS).map(([k, l]) => [l.label, l.iq]);
const rows = [];
for (const [label, iq] of levels) {
  const g = 1 - iq / 100;
  rows.push({ label, iq, g,
    selfKnowledge_egoPts: +(g * P.iqEgo).toFixed(1), selfKnowledge_spreadPts: +(g * P.iqSelfSpread).toFixed(1), selfKnowledge_believedTimingSd: +(1 - 0.6 * g).toFixed(2),
    shotSelection_longTwoAwareness: +(1 - g).toFixed(2),
    shotDiscipline_dropsPlanBonusShare: +(P.iqForce * (1 - g)).toFixed(2),
    poise_noiseSdPts: +(P.iqNoise * g).toFixed(3),
    composure_timingSdX: +(1 + P.iqTiming * g).toFixed(2),
    contestRead_contestSeenShare: +(1 - 0.6 * g).toFixed(2),
    blockRead_blockSeenShare: +(P.iqBlock * (1 - g)).toFixed(2),
    driveRead_extraOpen_ofClosedLane: +(0.45 * g).toFixed(3),
    vision_laneMarginX: +(1 - 0.5 * g).toFixed(2), vision_passValueX: +(1 - 0.4 * g).toFixed(2),
    readLagOff_totalSeeS: +(REACT + P.iqReadLag * g).toFixed(3),
    readLagDef_totalSeeS: +(REACT + P.iqDefLag * g).toFixed(3),
    decisionSpeed_totalDecideS: +(P.botDecide + P.iqDecideLag * g).toFixed(3),
    clock_feelsTimeX: +(1 / (1 - 0.5 * g)).toFixed(2),
    pace_tempoSdPts: +(P.iqPace * g).toFixed(3),
    closeout_lungeM: +(P.iqCloseout * g).toFixed(2),
    helpDefense_radiusX: +(1 - 0.5 * P.iqHelp * g).toFixed(2), helpDefense_beatenM: +(0.7 * P.iqHelp * g).toFixed(2),
    offBall_spotNoiseSd: +(P.iqOffBall * g).toFixed(2),
    foulDiscipline_roomM: +(P.botFoulRoom * (1 - P.iqFoulRoom * g)).toFixed(2),
    flightRead_crashReadShare: +(P.iqCrashRead * (1 - g)).toFixed(2),
    reboundPosition_readShare: +(1 - g).toFixed(2),
    anticipation_speedMisjudgeMax: +(P.interceptNoise * g).toFixed(2),
    scouting_sagM_vs35: +((1 - g) * P.iqScout).toFixed(2),
  });
}
console.log('react', REACT, 'defReaction', D.defReaction, 'botDecide', P.botDecide, 'oppIQ default', P.oppIQ);
console.log(JSON.stringify(rows, null, 1));
