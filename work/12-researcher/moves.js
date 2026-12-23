// moves.js: the moves picked by hand for Trial B. [clip, from s, to s, what it is for]. Every one is also used in a mirror.
//   stand: he may rest here   low: the player's own low, ready look   jog: a stride that can go round   spare: used only where nothing of the player's fits
'use strict';
module.exports = [
  // standing, and the push out of it (person 102, the basketball player)
  ['102_32', 0, 2.5, 'start'], ['102_30', 0, 1.75, 'start'], ['102_33', 0, 1.8, 'start'], ['102_22', 0, 2.0, 'start'], ['102_20', 0, 5.0, 'start'], ['102_21', 0, 4.3, 'start'],
  ['102_01', 0, 2.3, 'start'], ['102_18', 0, 1.9, 'start'], ['102_19', 0, 1.85, 'start'],
  // a start that ends in a low stop
  ['102_23', 0, 2.95, 'stop'], ['102_24', 0, 2.7, 'stop'], ['102_25', 0, 2.45, 'stop'],
  // feints and cuts
  ['102_13', 0, 1.25, 'cut'], ['102_14', 0, 1.6, 'cut'], ['102_16', 0, 1.75, 'cut'], ['102_17', 0, 1.45, 'cut'], ['102_31', 0, 1.9, 'cut'],
  ['102_02', 0, 1.4, 'turn'], ['102_03', 0, 1.25, 'turn'], ['102_04', 0, 1.35, 'turn'], ['102_06', 0, 1.15, 'turn'],
  // low, side to side, and turning over a foot
  ['102_28', 0, 5.8, 'side'], ['102_26', 0, 3.7, 'side'], ['102_27', 0, 1.4, 'side'], ['102_29', 0, 6.6, 'pivot'],
  // the jog, and jogged turns of a quarter (joggers)
  ['16_45', 0, 1.1, 'jog'], ['16_46', 0, 1.1, 'jog'], ['09_01', 0, 9, 'jog'], ['09_04', 0, 9, 'jog'], ['09_07', 0, 9, 'jog'], ['16_35', 0, 1.3, 'jog'], ['16_36', 0, 1.5, 'jog'],
  ['16_41', 0, 1.3, 'turn'], ['16_43', 0, 1.7, 'turn'], ['16_48', 0, 1.05, 'turn'], ['16_49', 0, 1.05, 'turn'], ['16_51', 0, 1.45, 'turn'], ['16_52', 0, 1.4, 'turn'], ['16_54', 0, 1.15, 'turn'],
  // stops of others
  ['16_08', 0, 1.95, 'stop'], ['127_05', 0, 2.2, 'stop'], ['127_19', 0, 2.0, 'stop'], ['127_20', 0, 1.8, 'stop'],
  // spare: the calm man's turn round
  ['143_42', 3.0, 6.9, 'spare']
];
