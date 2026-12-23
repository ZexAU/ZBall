// real-moves.js: which captures show which move (M188). Names are the CMU library's: subject_clip. 102 is a basketball player, 16, 09, 104, 127 and 143 are people running. fresh: not judged by CJ yet. [clip, from, to]: the seconds of the clip that are the move.
'use strict';
const REAL_MOVES = [
  { id: 'jog', label: 'Jog', clips: [['16_35'], ['16_36'], ['09_01'], ['09_04'], ['09_07'], ['143_01']] },
  { id: 'run', label: 'Run', clips: [['102_10'], ['127_08', 0.4]], more: ['102_05', '16_45', '16_46', '127_07'], nums: [1, 6, 2, 3, 4, 7] },   // CJ 23 Dec: 102_10 good but short, 127_08 "the end is a great run". more: to look at, not in the numbers: 102_05 turned down, 16_45 and 16_46 "almost identical to a jog", 127_07 on its way to a jog. nums: the buttons as he knows them (5 was 143_01, now under Jog)
  { id: 'start', label: 'Start from a stop', clips: [['102_30', 0.2], ['102_32', 0.8, 2.0], ['102_20', 3.7], ['102_21', 3.2]], more: ['104_06', '104_08'], fresh: ['104_06', '104_08'], show: { '104_06': [0, 2.65], '104_08': [0, 2.5] } },
  { id: 'stop', label: 'Sudden stop', clips: [['16_08', 0.2, 1.4], ['16_57', 0.2, 1.75]], more: ['127_05', '143_02', '127_20', '127_18', '127_19'], fresh: ['127_20', '127_18', '127_19'], show: { '127_20': [0, 2.25], '127_18': [0, 2.4], '127_19': [0, 2.9] } },
  // one long clip: he starts, jogs, turns round over planted feet, jogs back and stops. The turn round is the middle of it (show: the seconds the page plays; out: laid down the floor by his way out)
  { id: 'back', out: true, label: 'Turn round', clips: [['143_42', 2.5, 7.27]], fresh: ['143_42'], show: { '143_42': [2.5, 7.27] } },
  { id: 'wide', label: 'Wide turn', clips: [['102_06'], ['102_07'], ['102_02'], ['102_01', 0.8], ['102_08']] },
  // 102_08 was under Tight turn as 3; CJ 23 Dec: "not tight but fits a good wide"
  { id: 'tight', label: 'Tight turn', clips: [['102_03'], ['102_04'], ['102_33', 0.8]], nums: [1, 2, 4] },
  // 102_18 and 19 begin with a pump fake from standing; CJ 23 Dec: "good transition example", not a feint and go: to look at, not in the numbers
  { id: 'zig', label: 'Feint and go', clips: [['102_16'], ['102_14'], ['102_13'], ['102_17']], more: ['102_18', '102_19'] },
  { id: 'flip', label: 'Zig zag, stick flipped', like: 'zig', note: 'Our man here is steered by a stick thrown left and right, as you play it. The real one is the feint and go: there is no capture of a zig zag this sharp.' },
  { id: 'slide', label: 'Stance and slide (L2)', side: true, clips: [['102_28', 0.3, 5.5], ['102_27', 0.25], ['102_24', 0.5, 2.0], ['102_25', 0.6, 2.2]] },
  { id: 'defzig', label: 'Defensive zig zag (L2)', side: true, clips: [['102_26', 0.2]] },
  { id: 'pivot', label: 'Pivot', pivot: -1, clips: [['102_29', 0.3]] }
];
if (typeof module !== 'undefined') module.exports = REAL_MOVES;
