// clips.js: THE LIST THE POOL IS BUILT FROM. [recording, from s, to s, what each part of it is]. Every one was looked at as a strip, side and front; what CJ said of it on 23 Dec (M188) stands behind it.
// A part is 'from-to tag tag' in the recording's own seconds ('-to' from its start, 'from-' to its end); a part carries as many tags as fit, 'casual.4' carries it a little. Tags lean, they shut nothing out (man.js).
//   casual  loose, nobody is after him        hard   he means it: a push, a hard brake       run  jog and run alike        cut    a cut, a feint, a turn on a foot
//   defence stance and slide, arms out, low   walk   a walk                                  stand  he may rest in it (1: easy, arms hanging; .4: hands on a ball, or bent)     stop  he comes to a halt
//   open    he carries himself like a ballplayer: elbows off the trunk, hands low, knees over his feet (M201; on whole pieces, OPEN below: measured, check-carry/real.js)
//   contact only makes sense against somebody: dear while nobody is near him (looked at too, and left alone: 127_20 round .8, one arm out for balance as he stops; F1_C10 round 3.9, a sprinter's arms)
'use strict';
const OPEN = id => /^102_/.test(id) ? 0.8 : /^M[12]_/.test(id) ? 1 : /^F1_/.test(id) ? 0.3 : 0;
// the stands on their own, by where the knees are: over the feet (cm between knees / ankles: 102_22 26 / 28, M1_C24 28 / 24, M1_C25 37 / 42), or inside them, or an arm held up
const OPEN_STAND = { '102_22': 1, M1_C24: 1, M1_C25: 0.8 };
module.exports = [
  // the basketball player
  ['102_01', 0, 0, '-.5 stand.5 | .5-1.3 hard run.5 | 1.3- run casual.6 hard.4'],                  // "another super casual one"
  ['102_02', 0, 0, '-.5 run hard | .5- run hard.6 casual.4'],                                       // "closer to a push off to start running"
  ['102_03', 0, 0, '-.7 cut hard | .7- run hard casual.2'],                                         // "Good"
  ['102_04', 0, 0, '-.7 cut hard | .7- run hard.8'],                                                // "bouncing around an opponent"
  ['102_05', 0, 0, '- run hard.5'],                                                                 // "goofy"
  ['102_06', 0, 0, '- run casual.6 hard.4'],                                                        // "very casual high bounce"
  ['102_07', 0, 0, '- run hard.6 casual.4'],                                                        // "very good"
  ['102_08', 0, 0, '- run casual.5 hard.4'],
  ['102_10', 0, 0, '- run hard.8 casual.2'],                                                        // the one sprint
  ['102_11', 0, 0, '-1 cut hard | 1- run hard'], ['102_12', 0, 0, '-.8 cut hard | .8- run hard'],
  ['102_13', 0, 0, '-.6 cut hard | .6- run hard'], ['102_14', 0, 0, '-.8 cut hard | .8- run hard.8'],   // the feints: "great", "fantastic"
  ['102_15', 0, 0, '-.7 cut hard | .7- run hard.8'], ['102_16', 0, 0, '-.9 cut hard | .9- run hard'], ['102_17', 0, 0, '-.8 cut hard | .8- run hard'],
  ['102_18', .45, 0, '-.9 cut hard | .9-1.3 run hard | 1.3- run hard.5 casual.5'], ['102_19', .45, 0, '-.9 cut hard | .9-1.4 run hard | 1.4- run hard.5 casual.4'],   // "into a good fast jog"
  ['102_20', 0, 1.6, '- stand.4'], ['102_20', 2.9, 0, '-3.8 cut hard | 3.8- run hard'], ['102_21', 2.3, 0, '-3.1 cut hard | 3.1- run hard'],
  ['102_22', 0, 0, '-.6 stand casual | .6-1.2 hard run.5 | 1.2-1.3 hard run.5 contact | 1.3-1.95 run hard defence.4 contact | 1.95- run hard defence.4'],   // runs with both hands up at the shoulders, as if squeezing past a man (CJ, 24 Dec: "looks funny against no one")
  // his defence. 23 to 25 begin in an easy stand, but it leads into the stance: some defence there too
  ['102_23', 0, 0, '-.5 stand.7 defence.5 | .5-.9 hard defence.7 | .9-1.7 run hard defence.8 | 1.7-2.5 defence | 2.5- stand.6 defence.3'],
  ['102_24', 0, 0, '-.3 stand.7 defence.5 | .3-1.4 run.5 hard defence.8 | 1.4- defence'],
  ['102_25', 0, 0, '-.4 stand.7 defence.5 | .4-1.6 run.5 hard defence.8 | 1.6- defence'],
  ['102_26', 0, 0, '- defence cut.4'], ['102_27', 0, 0, '- defence hard.5'], ['102_28', 0, 0, '-5.4 defence cut.4 | 5.4- stand.6 defence.3'],   // "great"
  ['102_29', 0, 1.15, '- cut casual.4 hard.5'],                                                        // the pivot, "fucking fantastic"
  ['102_30', 0, 0, '-.3 stand.5 | .3- run hard'], ['102_31', 0, 0, '-1.2 cut hard | 1.2- run hard'], ['102_32', 0, 0, '-.5 stand.5 | .5- run hard'], ['102_33', 0, 0, '-.55 stand.5 | .55-1.3 cut hard | 1.3- run hard'],   // "great", all starts
  // walks
  ['16_08', 0, 0, '-.7 run casual stop.5 | .7-1.5 stop casual | 1.5- stand casual'],                // "good a bit unbalanced"
  ...['15', '17', '19', '21', '27', '29'].map(n => ['16_' + n, 0, 0, '- walk casual']), ['16_31', 0, 0, '-.5 stand casual | .5- walk casual'], ['16_33', 0, 0, '-1 walk casual | 1-1.6 walk stop casual | 1.6- stand casual'],
  // runners: the easy jog, and turns out of it
  ...['35', '36', '37', '38', '39', '40'].map(n => ['16_' + n, 0, 0, '- run casual']),              // "Good, relaxed/slow"
  ...['41', '42', '43', '44'].map(n => ['16_' + n, 0, 0, '-.4 run casual | .4-1.1 run casual cut.4 | 1.1- run casual']),
  ['16_45', 0, 0, '- run casual hard.3'], ['16_46', 0, 0, '- run casual hard.3'],                   // "almost identical to a jog"
  ...['48', '49', '50'].map(n => ['16_' + n, 0, 0, '- run casual hard.3 cut.3']), ...['51', '52', '53', '54'].map(n => ['16_' + n, 0, 0, '- run cut.6 casual.7 hard.5']),
  ['16_55', 0, 0, '- run hard.8 casual.4'], ['16_56', 0, 0, '- run hard.8 casual.4'],
  ['16_57', 0, 0, '-.8 run casual stop.5 | .8-1.5 walk casual stop | 1.5- stand casual'],           // "very casual"
  ['09_01', 0, 0, '- run casual'], ['09_04', 0, 0, '- run casual'], ['09_07', 0, 0, '- run casual'],   // "Good, more intentional"
  ['104_06', 0, 0, '-.7 stand casual | .7-1.4 run casual.7 hard.4 | 1.4- run casual'], ['104_08', 0, 0, '-.8 stand casual | .8-1.5 run casual.7 hard.4 | 1.5- run casual'],
  ['127_03', 0, 0, '-1.3 stand casual | 1.3- run hard'], ['127_04', 0, 0, '-1.6 stand casual | 1.6-2.6 walk casual | 2.6- run hard'],
  ['127_05', 0, 0, '-.4 run hard | .4-1.5 stop hard | 1.5-2.7 walk stop casual | 2.7- stand casual'],   // "oh shit there's a tiger in front of me"
  ['127_06', 0, 0, '- run hard'], ['127_07', 0, 0, '-.5 run hard.8 casual.3 | .5- run hard.5 casual.6'], ['127_08', 0, 0, '- run hard'],   // "a fantastic launch", "a casual run"
  ...['09', '10', '11', '12', '13', '14', '15'].map(n => ['127_' + n, 0, 0, '- run hard.7 cut.5 casual.3']), ['127_16', 0, 0, '-1.2 run hard.7 cut.5 casual.3 | 1.2- stop casual.7'],
  ['127_17', 0, 0, '-.3 run hard.6 casual.4 | .3-1.1 stop casual.6 hard.4 | 1.1-2.2 stand casual | 2.2- run hard'], ['127_18', 0, 0, '-.4 run hard.6 casual.4 | .4-1.2 stop casual.6 hard.4 | 1.2-2.4 stand casual | 2.4- run hard'],
  ['127_20', 0, 0, '-.5 run hard | .5-1.2 stop hard | 1.2-2.2 stand casual | 2.2- run hard'],
  ['143_01', 0, 0, '- run casual'], ['143_02', 0, 0, '-1.2 run casual | 1.2-1.7 stop casual.4 | 1.7- stand casual'], ['143_03', 1.2, 0, '-2.2 stand casual | 2.2-2.9 run casual.7 hard.4 | 2.9- run casual'],
  ['143_42', 1.6, 8, '-2.1 stand casual | 2.1-4 run casual | 4-5.5 cut stop.5 casual.7 | 5.5-7 run casual | 7-7.6 stop casual | 7.6- stand casual'],
  // ACCAD, The Ohio State University (Trial A2's pieces, as cleaned and cut in lab, work/20-researcher): stops, turns, one push to the side
  ['M1_C2', 0, 0, '-1 run casual.8 hard.4 | 1-2.4 stop casual | 2.4- stand casual'], ['M1_C9', .25, 0, '-.9 run casual | .9-1.4 cut hard.8 casual.3 | 1.4- run hard'],
  ['M1_C10', 0, 0, '-1.7 run casual.7 hard.3 | 1.7-2.6 stop casual.7 | 2.6-3.3 stand.8 casual | 3.3- run hard'],
  ['M1_C11', 0, 0, '-.5 run hard.6 casual.4 | .5-1.5 cut hard | 1.5- run hard'], ['M1_C12', 0, 0, '-.6 run hard.6 casual.4 | .6-1.3 cut hard | 1.3- run hard'],
  ['M1_C13', 0, 0, '-.4 run hard | .4-1.6 cut hard stop.5 | 1.6- run hard'], ['M1_C14', 0, 0, '-.4 run hard | .4-1.3 cut hard stop.5 | 1.3- run hard'], ['M1_C15', 0, 0, '-.4 run hard | .4-1 cut hard | 1- run hard'],
  ['M1_C16', 0, 0, '-.4 run hard | .4-1.7 cut hard stop.5 | 1.7- run hard'], ['M1_C17', 0, 0, '-.6 run hard | .6-2.3 cut hard stop.5 | 2.3- run hard'], ['M1_C18', 0, 0, '-.3 run hard | .3-1.3 cut hard stop.3 | 1.3- run hard'],
  ['M1_C24', 0, 0, '-.7 stand casual | .7-1.9 cut hard defence.3 | 1.9- stand casual'], ['M1_C25', .05, 0, '-.2 stand casual | .2-1.3 cut hard defence.3 | 1.3- stand casual'],
  ['M2_C2', .05, 0, '-.9 run casual | .9-1.9 stop casual | 1.9- stand casual'], ['M2_C9', 0, 0, '-1 run casual | 1-2 cut casual.7 hard.4 | 2- run casual'],
  ['M2_C10', .15, 0, '-1.5 run casual | 1.5-1.9 stop casual | 1.9-2.6 stand.8 casual | 2.6- run hard.8 casual.4'],
  ['M2_C11', .25, 0, '-.7 run casual | .7-1.7 cut hard.7 casual.4 | 1.7- run casual'], ['M2_C12', 0, 0, '-.6 run casual.8 hard.3 | .6-1 cut hard.6 casual.5 | 1- run casual.7 hard.4'],
  ['M2_C13', 0, 0, '-.3 run casual.6 hard.4 | .3-1.6 cut hard stop.5 | 1.6- run casual.6 hard.5'], ['M2_C14', .3, 0, '-.6 run casual.6 hard.4 | .6-1.7 cut hard stop.5 | 1.7- run casual.6 hard.5'],
  ['M2_C15', .2, 0, '-.8 run casual.8 | .8-1.6 cut hard.8 casual.3 | 1.6- run casual.7 hard.4'], ['M2_C16a', .1, 0, '-.9 run casual.8 | .9-2.6 cut hard.7 casual.4 stop.5 | 2.6- run casual.7 hard.4'],
  ['M2_C16b', 0, 0, '-.5 run casual.7 | .5-1.8 cut hard stop.5 | 1.8- run casual.6 hard.5'], ['M2_C17', 0, 0, '-.8 run casual | .8-1.4 cut hard.6 casual.5 | 1.4- run casual.7 hard.3'],
  ['M2_C24', 0, 0, '-.1 stand casual | .1-.7 cut hard defence.3 | .7- stand.5 casual.5'], ['M2_C25', 0, 0, '-.2 stand casual | .2-.9 cut hard defence.3 | .9- stand.5 casual.5'],   // one hand stays up in front
  ['F1_C2', 0, 0, '-1 run casual.7 | 1-2.2 stop casual | 2.2- stand casual'], ['F1_C9', 0, 0, '-.6 run casual.7 | .6-1.1 cut hard.5 casual.5 | 1.1- run hard.6 casual.4'],
  ['F1_C10', 0, 0, '-1.5 run casual.7 | 1.5-2.6 stop casual.7 | 2.6-3.1 stand.4 | 3.1-4.8 run hard | 4.8- run.5'], ['F1_C11', 0, 0, '-.6 run casual | .6-1.1 cut casual.6 hard.5 | 1.1- run casual.8'],
  ['F1_C12', .55, 0, '- run casual.8 hard.3'], ['F1_C13', 0, 0, '-.7 run casual.8 | .7-1.9 cut hard.6 casual.4 | 1.9- run casual.8'], ['F1_C14', 0, 0, '-1.2 stand casual | 1.2-1.7 walk run.5 casual | 1.7- run casual'],
  ['F1_C15', 0, 0, '- run casual.6 hard.4 cut.3'], ['F1_C16', 0, 0, '-.3 run casual.7 hard.3 | .3-1.4 cut hard.7 casual.4 | 1.4- run casual.7 hard.3'],
  ['F1_C17', .05, 0, '-1.9 run hard.6 stop.3 | 1.9-3.3 cut.3 | 3.3- run hard'],                     // in the middle she puts a hand on the floor: fits nothing he does
  ['F1_C18', 0, 0, '-1 run casual.7 | 1-2 stop casual | 2-3 stand casual | 3- run hard.8'],
  ['F1_C24', 0, 0, '-.4 stand casual | .4-1 cut hard defence.3 | 1-1.9 defence.5 | 1.9- cut hard defence.3'], ['F1_C24', 2.46, 0, '- run cut.5 hard.5 casual.3'],
  ['F1_C25', 0, 0, '-.8 stand casual | .8-1.4 cut hard defence.3 | 1.4-2.2 defence.5 | 2.2-2.8 cut hard | 2.8- run casual.5 hard.5']
].map(c => [c[0], c[1], c[2], c[3].split('|').map(p => { const o = / stand/.test(p) ? OPEN_STAND[c[0]] || 0 : OPEN(c[0]); return p.trim() + (o ? ' open' + (o < 1 ? String(o).slice(1) : '') : ''); }).join(' | ')]);
