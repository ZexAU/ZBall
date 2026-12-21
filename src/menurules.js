// menurules.js: the menu's model of who is in a game, and which options exist where. Pure data and functions: no page, no
// game state, so the menu (src/menu.js), the lobby and `npm run check:menu` (tools/menu-test.js) all read the same table.
// The source of truth is docs/menu-spec.md: SLOTS are §5, MENU_RULES mirrors the §8 validity matrix. Change one and you change
// the other in the same PR (and a change to the matrix goes to CJ first).
'use strict';

// Four seats, in this order everywhere: Blue is the host's team, slot 1 before slot 2.
const SLOT_IDS = ['b1', 'b2', 'r1', 'r2'];
const SLOT_NAMES = { b1: 'Blue 1', b2: 'Blue 2', r1: 'Red 1', r2: 'Red 2' };
// who can fill a seat. 'none' is only for the Practice extras (no passing teammate, no defender).
const OCCUPANT_NAMES = { you: 'You', bot: 'Bot', friend: 'Friend', open: 'Open', none: 'None' };

// The contexts that have a setup screen. (The pause menus and the game itself get their own columns with the pause-menu rework.)
// quick1/quick2: a Quick Game, 1v1 or 2v2. practice: free play. watch: bots on both sides. lobbyHost / lobbyGuest: an online room.
const MENU_CONTEXTS = ['quick1', 'quick2', 'practice', 'watch', 'lobbyHost', 'lobbyGuest'];
// Y shown and usable, R shown read-only (a forced value, with a reason), - not shown (impossible here), L shown disabled with a reason.
// Columns are MENU_CONTEXTS in order. One row per line of the §8 table.
const MENU_RULES = {
  teamSize:   'YY-YYR',   // 1v1 or 2v2
  blue1:      'RRRRRR',   // You (the host in a lobby); a bot when watching
  blue2:      '-RYRYR',   // Practice: the passing teammate
  red1:       'RRYRYR',   // Practice: the defender
  red2:       '-R-RYR',
  friend:     '----YR',   // Friend, Open, room code: only in a lobby
  botLevel:   'YYYYYR',   // opponent difficulty and style (Practice: the defender's build); Watch: both teams
  rules:      'YY-YYR',   // court, length, shot clock, fouls, pause after a make
  skip:       'Y---YR',  // their possessions skipped: a 1v1 option (see menuState)
  speed:      '------',   // Watch's speed is the pause menu's Watch speed row only (menu-spec 10.2)
  myPlayer:   'YYY-YY',   // your build (bots have theirs)
  settings:   'YYYYYY',
  tuning:     'YYYYY-',
  leave:      '----YY',
};
const SLOT_ROW = { b1: 'blue1', b2: 'blue2', r1: 'red1', r2: 'red2' };

// menuState('quick1', 'rules') -> 'Y' | 'R' | '-' | 'L'. size is 1 or 2 (a lobby has either); only `skip` cares.
function menuState(ctx, row, size) {
  const i = MENU_CONTEXTS.indexOf(ctx), s = MENU_RULES[row];
  if (i < 0 || s === undefined) throw new Error('menuState: unknown context or row ' + ctx + ' / ' + row);
  if (row === 'skip' && size === 2) return '-';
  return s[i];
}
// the context a setup screen is in. mode: 'quick' | 'practice' | 'watch' | 'lobby'; role (lobby only): 'host' | 'guest'.
const menuContext = (mode, size, role) => mode === 'quick' ? (size === 2 ? 'quick2' : 'quick1') : mode === 'lobby' ? (role === 'guest' ? 'lobbyGuest' : 'lobbyHost') : mode;

// which seats exist: a 1v1 has Blue 1 and Red 1; 2v2 and every online room offer all four seats (a lobby can have a
// friend in Red 2); Practice has You, an optional passing teammate (Blue 2) and an optional defender (Red 1).
function slotsOf(ctx, size) {
  if (ctx === 'practice') return ['b1', 'b2', 'r1'];
  if (ctx === 'lobbyHost' || ctx === 'lobbyGuest') return size === 2 ? SLOT_IDS.slice() : ['b1', 'r1'];
  return size === 2 ? SLOT_IDS.slice() : ['b1', 'r1'];
}
// what can fill a seat here. A read-only seat (R) has exactly one occupant. A lobby guest sees what the host chose, so it has none to pick.
function slotOptions(ctx, slot) {
  const st = menuState(ctx, SLOT_ROW[slot], 2);
  if (st === '-') return [];
  if (st === 'R') return [ctx === 'watch' ? 'bot' : slot === 'b1' ? 'you' : ctx === 'lobbyGuest' ? null : 'bot'].filter(Boolean);
  if (ctx === 'practice') return ['none', 'bot'];   // the teammate and the defender are optional
  if (slot === 'b1') return ['you'];                  // a lobby host is always Blue 1
  return ['bot', 'open', 'friend'].filter(o => (o !== 'open' && o !== 'friend') || menuState(ctx, 'friend', 2) === 'Y');
}
// the word to show for an occupant: Practice's bot seats have their own names
function occupantLabel(ctx, slot, occ) {
  if (ctx === 'practice' && occ === 'bot') return slot === 'b2' ? 'Passing teammate' : 'Defender';
  if (ctx === 'practice' && occ === 'none') return slot === 'b2' ? 'No teammate' : 'No defender';
  return OCCUPANT_NAMES[occ] || occ;
}
// the ids of the model rows that belong on the setup screens in this context, in order (the menu builds them, `check:menu` checks them)
function setupRowIds(ctx, size) {
  const ids = [];
  for (const row of ['teamSize']) if (menuState(ctx, row, size) !== '-') ids.push(row);
  for (const s of slotsOf(ctx, size)) ids.push('slot:' + s);
  for (const row of ['botLevel', 'rules', 'skip', 'speed', 'myPlayer']) if (menuState(ctx, row, size) !== '-') ids.push(row);
  return ids;
}
