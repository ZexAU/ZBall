// botiq.js: basketball IQ for bots, a rating of its own, separate from the physical and shooting ratings and from
// the tendencies (docs/ai-architecture.md, sections 5 and 6; docs/bot-iq.md). Ratings say how well a player does
// something; IQ says how well they judge what to do. A smart poor shooter knows not to shoot; a low-IQ star takes bad
// shots, misreads the defender and is late to the clock.
//
// IQ is a set of named traits, each 0 to 100. 100 is a bot that judges everything it can see exactly, which is how
// the bot played before IQ existed, except that it no longer forces its planned shot over a contest (P.iqForce 0
// gives the old bot back exactly). Full IQ draws no random numbers. Lower IQ never changes
// what the body can do, only what the bot believes and chooses:
//   shotIQ    knows its own game: how far its belief about its own shooting (ratings and timing) is off, how much
//             it avoids the worst shots (the long two), and whether it forces the shot it planned over a contest.
//             Low shot IQ believes it is better than it is.
//   reads     reads the defender: how much of a contest it sees, how open it thinks the lane is, how late it sees
//             the defender move (read delay on top of its reaction time), how long it takes to switch to a better
//             option (decision time on top of P.botDecide, which every bot has), whether it respects a smother, and
//             how it reads its own shot in the air: crash or get back, and where the rebound will land.
//   poise     decision noise: random error added to every option's score, so close calls go wrong more often.
//   clock     clock awareness: how early it feels the shot clock.
//   vision    passing vision: how open a passing lane must look before it passes, and how much it values the pass.
//   composure holding its shot together: low composure widens its shot timing spread (the release lands further from
//             the green's centre), up to 1 + P.iqTiming times its rated spread at 0. The one trait that touches
//             execution, so the difficulty levels change how often the bot hits the green, not only what it chooses.
//   defense   defensive IQ: read delay on defence (sliding and jumping at shots) and scouting: it sags off a poor
//             shooter outside and crowds a great one.
// A spec is a number (every trait that value), a preset name (IQ_LEVELS), or { overall, ...traits } to give a player
// a profile of their own (a sharp passer with no idea of his own range: { overall: 70, vision: 95, shotIQ: 30 }).
// How strongly each trait acts is a slider (P.iqTiming, P.iqEgo, P.iqSelfSpread, P.iqForce, P.iqNoise, P.iqReadLag, P.iqDecideLag, P.iqDefLag, P.iqScout, P.iqCrashRead).
'use strict';

const IQ_TRAITS = {
  shotIQ: 'Shot IQ: knows its own shooting and avoids bad shots',
  reads: 'Reads: sees contests, lanes and the defender\'s moves in time',
  poise: 'Poise: picks the best option consistently',
  clock: 'Clock: feels the shot clock early',
  vision: 'Vision: passes only into open lanes',
  composure: 'Composure: releases its shot on time',
  defense: 'Defensive IQ: reacts in time and scouts the shooter',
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
  for (const k of IQ_TRAIT_KEYS) traits[k] = clamp(o[k] ?? overall);
  return { overall, traits };
}
function iqGauss() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

// One bot's IQ: the traits as 0-1 "how much it misses" (g = 1 - trait/100) and its fixed beliefs about itself.
// self: rating points it adds to each of its own shooting ratings (drawn once: the bot's ego, not dice per shot).
class BotIQ {
  constructor(spec) {
    const t = iqTraits(spec);
    this.spec = spec; this.overall = t.overall; this.traits = t.traits;
    this.g = {}; for (const k of IQ_TRAIT_KEYS) this.g[k] = 1 - t.traits[k] / 100;
    const s = this.g.shotIQ;
    this.self = { close: 0, mid: 0, three: 0, dunk: 0 };
    if (s > 0) for (const k in this.self) this.self[k] = s * (P.iqEgo + P.iqSelfSpread * iqGauss());
  }
  // What it believes its shooting ratings are (the shot model's 0-99 scale).
  ratings(true_) { const b = this.self, c = v => Math.max(0, Math.min(99, v)); return { close: c(true_.close + b.close), mid: c(true_.mid + b.mid), three: c(true_.three + b.three) }; }
  dunk(trueDunk) { return Math.max(0, Math.min(99, trueDunk + this.self.dunk)); }
  // Its real shot timing spread: its rating's spread, widened by low composure.
  execSd(sd) { return sd * (1 + P.iqTiming * this.g.composure); }
  // What it believes its shot timing spread is: low shot IQ thinks it hits the green more often than it does.
  timingSd(sd) { return sd * (1 - 0.6 * this.g.shotIQ); }
  // The contest it sees (0-1): a low read misses part of a closeout.
  contest(c) { return c * (1 - 0.6 * this.g.reads); }
  // How open it thinks the lane is (0-1): a low read sees gaps that aren't there.
  lane(l) { return l + 0.45 * this.g.reads * (1 - l); }
  // A defender on top of it: how much of the smother penalty it respects (1 = none).
  smother(m) { return 1 - (1 - m) * (1 - this.g.reads); }
  // The bonus for the kind of shot it went looking for (1 = full), against the contest c it sees: a smart shooter
  // drops it as the hand gets up (P.iqForce: how much at full shot IQ), a low shot IQ forces its planned shot anyway.
  planBonus(c, force) { return 1 - (force ?? P.iqForce) * (1 - this.g.shotIQ) * Math.min(1, c); }
  // The long two: how much it marks the worst shot on the floor down (0.8 is fully aware).
  longTwo(m) { return 1 - (1 - m) * (1 - this.g.shotIQ); }
  // Decision time on top of P.botDecide: how much longer it takes to notice a better option and switch to it.
  decideLag() { return P.iqDecideLag * this.g.reads; }
  // Read delay on top of its reaction time, offence and defence.
  readLag() { return P.iqReadLag * this.g.reads; }
  defLag() { return P.iqDefLag * this.g.defense; }
  // Shot clock: it feels the clock as if this much more time were left (low clock IQ notices late).
  clockScale() { return 1 - 0.5 * this.g.clock; }
  // Passing: how clear a lane must look (× the smart bot's margin) and how much a pass is worth to it.
  laneMargin() { return 1 - 0.5 * this.g.vision; }
  passValue() { return 1 - 0.4 * this.g.vision; }
  // Decision noise for one option's score (0 at full poise, and then no random number is drawn).
  noise() { const sd = P.iqNoise * this.g.poise; return sd > 0 ? sd * iqGauss() : 0; }
  // Scouting on defence: extra cushion (m, negative crowds) against a handler outside with three rating r3.
  scout(r3) {
    const d = 1 - this.g.defense; if (d <= 0 || !(P.iqScout > 0)) return 0;
    if (r3 < 65) return d * P.iqScout * Math.min(1, (65 - r3) / 30);
    if (r3 > 85) return -d * 0.3 * P.iqScout * Math.min(1, (r3 - 85) / 14);
    return 0;
  }
  text() {
    const t = this.traits, all = IQ_TRAIT_KEYS.every(k => t[k] === this.overall);
    return 'IQ ' + this.overall + (all ? '' : ' (' + IQ_TRAIT_KEYS.map(k => k + ' ' + t[k]).join(', ') + ')');
  }
  selfText(true_) {
    if (!(this.g.shotIQ > 0)) return 'knows its shooting exactly';
    const r = this.ratings(true_);
    return 'believes its shooting is close ' + r.close.toFixed(0) + ', mid ' + r.mid.toFixed(0) + ', three ' + r.three.toFixed(0) + ' (really ' + true_.close + ', ' + true_.mid + ', ' + true_.three + ')';
  }
}
