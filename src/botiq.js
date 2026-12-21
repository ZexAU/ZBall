// botiq.js: basketball IQ for bots, a rating of its own, separate from the physical and shooting ratings and from
// the tendencies (docs/ai-architecture.md, sections 5 and 6; docs/bot-iq.md). Ratings say how well a player does
// something; IQ says how well they judge what to do. A smart poor shooter knows not to shoot; a low-IQ star takes bad
// shots, misreads the defender and is late to the clock.
//
// IQ is a set of named traits, each 0 to 100. 100 is a bot that judges everything it can see exactly, which is how
// the bot played before IQ existed, except that it no longer forces its planned shot over a contest (P.iqForce 0
// gives the old bot back exactly). Full IQ draws no random numbers. Lower IQ never changes
// what the body can do, only what the bot believes and chooses:
//   Fifteen components (docs/iq-spec.md, phase 1), each one decision set: selfKnowledge (belief about its own ratings
//   and timing), shotSelection (the long two), shotDiscipline (forcing the planned shot over a hand), poise (decision
//   noise), composure (real release timing spread, the one execution trait), contestRead, driveRead, vision (passing
//   lanes), readLagOff / readLagDef (how late it sees the other player, on offence / defence), decisionSpeed,
//   clock, flightRead (crash or get back), reboundPosition (where the rebound lands), scouting (sag / crowd the shooter).
//   pace (phase 2: a per-possession tempo error, so a low one rushes some possessions and stalls others whatever the defence does),
//   closeout (phase 2: lunges at the shooter instead of arriving under control),
//   helpDefense (phase 2, 2v2: how soon the off-ball defender steps into the lane when the handler gets by),
//   offBall (phase 2, 2v2: noise on the spots a bot without the ball picks to stand and cut to),
//   foulDiscipline (phase 2: how close it lets itself get to the other body, so how often it fouls or charges),
//   anticipation (phase 2: look-ahead on a loose ball, whether it can get there before it is dead or an opponent does: P.interceptNoise, src/intercept.js).
//   The pre-split names shotIQ, reads and defense still work in a spec and set the components that used to share them.
// A spec is a number (every trait that value), a preset name (IQ_LEVELS), or { overall, ...traits } to give a player
// a profile of their own (a sharp passer with no idea of his own range: { overall: 70, vision: 95, shotIQ: 30 }).
// How strongly each trait acts is a slider (P.iqTiming, P.iqEgo, P.iqSelfSpread, P.iqForce, P.iqNoise, P.iqReadLag, P.iqDecideLag, P.iqDefLag, P.iqScout, P.iqCrashRead).
'use strict';

const IQ_TRAITS = {
  selfKnowledge: 'Self-knowledge: knows its own ratings and timing',
  shotSelection: 'Shot selection: avoids the worst shots (the long two)',
  shotDiscipline: 'Shot discipline: does not force the planned shot over a hand',
  poise: 'Poise: picks the best option consistently',
  composure: 'Composure: releases its shot on time',
  contestRead: 'Contest read: sees how contested a shot is',
  blockRead: 'Block read: sees whether this defender would block the shot (height, reach, jump, block rating)',
  driveRead: 'Drive read: sees how open the lane is',
  vision: 'Vision: passes only into open lanes',
  readLagOff: 'Offensive read lag: sees the defender\'s moves in time',
  readLagDef: 'Defensive read lag: sees the handler\'s moves in time',
  decisionSpeed: 'Decision speed: switches to a better option quickly',
  clock: 'Clock: feels the shot clock early',
  pace: 'Pace: reads when to push the tempo and when to set up',
  closeout: 'Closeout discipline: arrives under control instead of lunging at the shooter',
  helpDefense: 'Help positioning: steps into the lane when its man\'s teammate is beaten',
  offBall: 'Off-ball movement: picks good spots and cuts without the ball (2v2)',
  foulDiscipline: 'Foul discipline: keeps out of the other body (no blocking fouls, no charges)',
  flightRead: 'Flight read: crash or get back from the shot in the air',
  reboundPosition: 'Rebound position: goes to where the rebound will land',
  anticipation: 'Anticipation: looks ahead to which loose balls it can reach before they are dead or an opponent gets them (src/intercept.js)',
  scouting: 'Scouting: sags off a poor shooter, crowds a great one',
};
// The seven pre-split traits still work in a spec: each sets the components that used to share it (an explicit
// component wins). Phase 1 of docs/iq-spec.md.
const IQ_LEGACY = {
  shotIQ: ['selfKnowledge', 'shotSelection', 'shotDiscipline'],
  reads: ['contestRead', 'driveRead', 'readLagOff', 'decisionSpeed', 'flightRead', 'reboundPosition'],
  defense: ['readLagDef', 'scouting'],
};
const IQ_TRAIT_KEYS = Object.keys(IQ_TRAITS);
// Difficulty is IQ (P.oppIQ): the opponent's ratings stay what its build says.
const IQ_LEVELS = {
  rookie: { label: 'Rookie', iq: 25, desc: 'Takes whatever shot it thinks it can make, misreads the defence, forgets the clock.' },
  pro: { label: 'Pro', iq: 50, desc: 'Knows the game but overrates its own shot and reads you a beat late.' },
  allstar: { label: 'All-Star', iq: 70, desc: 'Good reads and shot selection, the odd wrong call.' },
  superstar: { label: 'Superstar', iq: 85, desc: 'Sharp: knows its range, sees your closeouts, rarely wastes a possession.' },
  hof: { label: 'Hall of Fame', iq: 100, desc: 'Reads everything it can see and knows exactly what it can make.' },
};
const iqLevelOf = v => (Object.entries(IQ_LEVELS).find(([, l]) => l.iq === v) || ['custom'])[0];

// Spec -> { overall, traits: { shotIQ: 0-100, ... } }.
function iqTraits(spec) {
  if (typeof spec === 'string') spec = IQ_LEVELS[spec] ? IQ_LEVELS[spec].iq : Number(spec);
  const o = typeof spec === 'number' ? { overall: spec } : { ...(spec || {}) };
  const clamp = v => Math.max(0, Math.min(100, Number.isFinite(+v) ? +v : 100));
  const overall = clamp(o.overall ?? 100), traits = {};
  const legacy = {}; for (const [old, ks] of Object.entries(IQ_LEGACY)) if (o[old] != null) for (const k of ks) legacy[k] = o[old];
  for (const k of IQ_TRAIT_KEYS) traits[k] = clamp(o[k] ?? legacy[k] ?? overall);
  return { overall, traits };
}
function iqGauss() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

// A named IQ skill, 0 to 100, for a bot (or its BotIQ). Everything that reads a skill goes through this one door: while IQ has
// the traits above it is the trait if there is one, otherwise the overall IQ, so a component (anticipation: how well it
// predicts a loose ball and its own intercept, src/intercept.js) is one of IQ_TRAITS.
// No bot (the scripted defender) is perfect.
function botIq(name, bot) {
  const iq = bot && (bot.iq || bot);
  return iq && iq.traits ? (iq.traits[name] ?? iq.overall) : 100;
}

// One bot's IQ: the traits as 0-1 "how much it misses" (g = 1 - trait/100) and its fixed beliefs about itself.
// self: rating points it adds to each of its own shooting ratings (drawn once: the bot's ego, not dice per shot).
class BotIQ {
  constructor(spec) {
    const t = iqTraits(spec);
    this.spec = spec; this.overall = t.overall; this.traits = t.traits;
    this.g = {}; for (const k of IQ_TRAIT_KEYS) this.g[k] = 1 - t.traits[k] / 100;
    const s = this.g.selfKnowledge;
    this.self = { close: 0, mid: 0, three: 0, dunk: 0 };
    if (s > 0) for (const k in this.self) this.self[k] = s * (P.iqEgo + P.iqSelfSpread * iqGauss());
  }
  // What it believes its shooting ratings are (the shot model's 0-99 scale).
  ratings(true_) { const b = this.self, c = v => Math.max(0, Math.min(99, v)); return { close: c(true_.close + b.close), mid: c(true_.mid + b.mid), three: c(true_.three + b.three) }; }
  dunk(trueDunk) { return Math.max(0, Math.min(99, trueDunk + this.self.dunk)); }
  // Its real shot timing spread: its rating's spread, widened by low composure.
  execSd(sd) { return sd * (1 + P.iqTiming * this.g.composure); }
  // What it believes its shot timing spread is: low shot IQ thinks it hits the green more often than it does.
  timingSd(sd) { return sd * (1 - 0.6 * this.g.selfKnowledge); }
  // The contest it sees (0-1): a low read misses part of a closeout.
  contest(c) { return c * (1 - 0.6 * this.g.contestRead); }
  // The chance it sees that a shot would be blocked (0-1): a low read misses part of it. P.iqBlock 0 is the bot that never looked.
  blockSeen(pb) { return pb * P.iqBlock * (1 - this.g.blockRead); }
  // How open it thinks the lane is (0-1): a low read sees gaps that aren't there.
  lane(l) { return l + 0.45 * this.g.driveRead * (1 - l); }
  // A defender on top of it: how much of the smother penalty it respects (1 = none).
  smother(m) { return 1 - (1 - m) * (1 - this.g.contestRead); }
  // The bonus for the kind of shot it went looking for (1 = full), against the contest c it sees: a smart shooter
  // drops it as the hand gets up (P.iqForce: how much at full shot IQ), a low shot IQ forces its planned shot anyway.
  planBonus(c, force) { return 1 - (force ?? P.iqForce) * (1 - this.g.shotDiscipline) * Math.min(1, c); }
  // The long two: how much it marks the worst shot on the floor down (0.8 is fully aware).
  longTwo(m) { return 1 - (1 - m) * (1 - this.g.shotSelection); }
  // Decision time on top of P.botDecide: how much longer it takes to notice a better option and switch to it.
  decideLag() { return P.iqDecideLag * this.g.decisionSpeed; }
  // Read delay on top of its reaction time, offence and defence.
  readLag() { return P.iqReadLag * this.g.readLagOff; }
  defLag() { return P.iqDefLag * this.g.readLagDef; }
  // Pace: a tempo error drawn once per possession (expected points added to going for a shot, negative: sets up and
  // waits). 0 at full pace IQ, and then no random number is drawn.
  tempo() { const sd = P.iqPace * this.g.pace; return sd > 0 ? sd * iqGauss() : 0; }
  // Closeout discipline: metres closer to the handler than the guard spot it lunges when closing out on a shooter
  // (0 at full discipline). A lunge crowds the shot but is beaten by a drive and runs into the body.
  lunge() { return P.iqCloseout * this.g.closeout; }
  // Help positioning (2v2): how much later it helps. Returns the factor on the distance from the rim inside which it
  // helps, and the extra metres by which the handler must have beaten their defender before it reads them as beaten.
  helpIn() { return 1 - 0.5 * P.iqHelp * this.g.helpDefense; }
  helpBeaten() { return 0.7 * P.iqHelp * this.g.helpDefense; }
  // Off-ball movement: random error on the score of each spot it considers (the score is about 0 to 3), so it picks worse
  // spots and cuts at the wrong time. 0 at full IQ, and then no random number is drawn.
  spotNoise() { const sd = P.iqOffBall * this.g.offBall; return sd > 0 ? sd * iqGauss() : 0; }
  // Foul discipline: how much room it gives the other body (botFoulRoom, m). At 0 it gives up to P.iqFoulRoom of it away.
  foulRoom(room) { return room * (1 - P.iqFoulRoom * this.g.foulDiscipline); }
  // Shot clock: it feels the clock as if this much more time were left (low clock IQ notices late).
  clockScale() { return 1 - 0.5 * this.g.clock; }
  // Passing: how clear a lane must look (× the smart bot's margin) and how much a pass is worth to it.
  laneMargin() { return 1 - 0.5 * this.g.vision; }
  passValue() { return 1 - 0.4 * this.g.vision; }
  // Decision noise for one option's score (0 at full poise, and then no random number is drawn).
  noise() { const sd = P.iqNoise * this.g.poise; return sd > 0 ? sd * iqGauss() : 0; }
  // Scouting on defence: extra cushion (m, negative crowds) against a handler outside with three rating r3.
  scout(r3) {
    const d = 1 - this.g.scouting; if (d <= 0 || !(P.iqScout > 0)) return 0;
    if (r3 < 65) return d * P.iqScout * Math.min(1, (65 - r3) / 30);
    if (r3 > 85) return -d * 0.3 * P.iqScout * Math.min(1, (r3 - 85) / 14);
    return 0;
  }
  text() {
    const t = this.traits, all = IQ_TRAIT_KEYS.every(k => t[k] === this.overall);
    return 'IQ ' + this.overall + (all ? '' : ' (' + IQ_TRAIT_KEYS.map(k => k + ' ' + t[k]).join(', ') + ')');
  }
  selfText(true_) {
    if (!(this.g.selfKnowledge > 0)) return 'knows its shooting exactly';
    const r = this.ratings(true_);
    return 'believes its shooting is close ' + r.close.toFixed(0) + ', mid ' + r.mid.toFixed(0) + ', three ' + r.three.toFixed(0) + ' (really ' + true_.close + ', ' + true_.mid + ', ' + true_.three + ')';
  }
}
