// clips-ball.js: THE PIECES WITH A BALL IN HAND, in the way of clips.js (tags: see there), and one tag more:
//   dribble  he plays a ball the whole time: free while he has one, dear while he has none (S.wAir)
// From BallPlay-M (SkillMimic, Apache 2.0) and CMU 06_13, as ball trial F had them (lab, work/23-researcher/pool3.js). Looked at as strips, side and front.
// ARMS: which arm of which recording dribbles, and when: there it is a free arm that is drawn, unless the ball is in that hand (mend-arms.js, arms.js).
//   'L 0-.4 R .3-' : his left from 0 to 0.4 s, his right from 0.3 s to the end, in the recording's own seconds
'use strict';
const CLIPS = [
  ['bp012-pick2rrun_2', 0, 0, '- run hard.5 casual.5 dribble'], ['bp013-pick2run_3', 0, 0, '- run hard.5 casual.5 dribble'], ['bp013-run2_3', 0, 0, '- run hard.5 casual.5 dribble'], ['bp013-run_3', 0, 0, '- run hard.5 casual.5 dribble'],
  ['bp040-rturnover_30', 0, 0, '- run cut hard.7 casual.3 dribble'], ['bp043-llegturn_35', 0, 0, '- run cut hard.7 casual.3 dribble'],
  ['06_13', 0, 0, '- cut.5 hard.6 stand.4 dribble']   // on the spot, low and quick
];
const ARMS = {
  '102_01': 'R .5-', '102_02': 'R -', '102_03': 'L -.35 R .15-', '102_04': 'R -.35 L .15-', '102_05': 'R -.5 L .35-', '102_06': 'R -', '102_07': 'R -', '102_08': 'R -.5 L .35-',
  '102_11': 'R -.6 L .4-', '102_12': 'R -.7 L .5-', '102_13': 'R -', '102_14': 'R -.65 L .5-', '102_15': 'L -1.05 R .9-', '102_16': 'R -.65 L .45-', '102_17': 'L -.65 R .45-', '102_18': 'L -.8 R .6-', '102_19': 'L -',
  '102_20': 'R 2.9- L 2.9-3.7 L 4.5-', '102_21': 'L 2.3- R 2.3-3.1', '102_30': 'R .25-', '102_31': 'R -', '102_32': 'R .45-', '102_33': 'R .45-',
  'bp012-pick2rrun_2': 'R -', 'bp013-pick2run_3': 'R -', 'bp013-run2_3': 'R -', 'bp013-run_3': 'R -', 'bp040-rturnover_30': 'R -1.5 L 1.3-', 'bp043-llegturn_35': 'R -.95 L .75-', '06_13': 'L - R -'
};
module.exports = { CLIPS, ARMS };
