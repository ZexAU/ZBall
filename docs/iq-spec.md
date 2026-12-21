# Basketball IQ components: spec (approved by CJ, 14 Dec)

Status (14 Dec): phase 1 (the re-split, 15 components) and phase 2 are built except the items below; see `docs/bot-iq.md` for every component as shipped, with its probe numbers.
Built in phase 2: anticipation (`anticipation`, the loose-ball look-ahead in `src/intercept.js`: loose balls only, passes and interceptions later), foul discipline (`foulDiscipline`), pace (`pace`, a per-possession tempo error; a real fast break needs a full-court or 2v2 transition game), closeout discipline (`closeout`, a lunge), help positioning (`helpDefense`), off-ball movement (`offBall`).
Built (issue #195): **block read** (`blockRead`, under shot selection): the bot asks the block model whether this defender would block the shot. Not built yet: **Footwork** (CJ: not important, last).

Goal (CJ, 14 Dec): split basketball IQ into as many components as possible without muddying the data. Nothing here is
built until approved. Pricing IQ into the rating budget is out of scope (parked until AI training is further along).

## Rules a component must meet

1. **One decision set.** It drives a distinct group of decisions that no other component touches.
2. **One probe.** A sim scenario where only that component varies (others at 100) moves its own measure and, within noise, no one else's.
3. **Independent by construction.** Each component is its own 0 to 100 number, drawn and stored separately. `overall` only fills components you did not set; it is never derived from them and nothing couples one component to another.
4. **Judgement, not body.** A component changes what the bot believes, notices or chooses, never speed, jump or strength (principle 1). Composure is the one existing execution exception.
5. **100 is the old bot.** Full IQ draws no random numbers and plays as today.
6. **A slider each** (principle 7), and a line in `MEASURES` in `statsdash.js` if it needs a new stat.

## Audit: what reads IQ today

Seven traits in `src/botiq.js`. Where each is read in `src/bot.js`:

| Trait | Reads today | Why it is muddy |
|---|---|---|
| `shotIQ` | belief about own ratings (ego + per-range error), believed timing spread, long-two penalty, plan bonus fading with contest | Four unrelated jobs: self-knowledge, shot selection, discipline over a hand |
| `reads` | contest seen, lane openness, smother respect, offence read lag, decision lag, crash-or-get-back, rebound landing spot | Seven jobs in one number: perception, speed of decision and rebounding all move together |
| `poise` | noise on every option score | Fine, one job |
| `clock` | feels the shot clock late | Fine |
| `vision` | pass lane margin, pass value | Fine, but also needs the lane read, which sits in `reads` |
| `composure` | real shot timing spread | Fine, execution |
| `defense` | defence read lag, scouting sag/crowd | Two jobs |

Other readers: `P.oppIQ` (difficulty, `tuning.js`, `menu.js`, `menuplay.js`), `live.js` and `panel.js` (display and sliders), `stats.js` / `statsdash.js` (records the IQ), `tools/iq-study.js` (the proof). Teammate bot (`teammate.js`) and the defender (`defender.js`) do not read IQ yet.

## Proposed components

Split into 22 components in five groups (numbering below is by group; the perception split and block read make it 22). **Re-split** = already in the code, divided out of an existing trait. **New** = needs a new decision to hang on.

### Shooting judgement (offence)
| # | Component | Controls | Probe measure | Status |
|---|---|---|---|---|
| 1 | Self-knowledge | Gap between what it believes its ratings and timing are and the truth | Believed vs real make% of shots taken | Re-split from shotIQ |
| 2 | Shot selection | How hard it marks down the long two and other low-value shots | Share of long twos; expected points of shots taken vs best available | Re-split from shotIQ |
| 3 | Shot discipline | Whether it forces the planned shot over a hand | Make% and rate of shots taken at contest above 0.5 | Re-split from shotIQ (`iqForce`) |
| 4 | Poise | Random error on every option score | Rate of choosing a clearly worse option (score gap above 0.15) | Existing |
| 5 | Composure | Real timing spread of the release | Green rate at a fixed contest | Existing |

### Reading the floor
| # | Component | Controls | Probe measure | Status |
|---|---|---|---|---|
| 5b | Block read | Whether it asks the block model if this defender (height, reach, vertical, block rating) would block the shot | Blocked share and shot rate against a tall or elite blocker vs an average one (`tools/block-aware-study.js`) | New (#195) |
| 6 | Contest read | Contest seen at the shooter, smother respect | Shots taken into closeouts it should have passed | Re-split from reads |
| 7 | Drive read | How open it thinks the lane to the rim is | Drives into a shut lane, strips and out of bounds on drives | Re-split from reads |
| 8 | Passing vision | Lane margin before a pass, pass value | Turnovers on passes; pass share when open | Existing (vision) |
| 9 | Offensive read lag | How late the ball handler sees the defender's move (and how well it judges an offence, e.g. expecting a play) | Lag between a defender's move and the handler's response | Re-split from reads (`readLag`) |
| 9b | Defensive read lag | How late a defender sees the handler's move or a play developing | Lag between a handler's move and the defender's response | Re-split from defense (`defLag`) |
| 10 | Decision speed | Extra time to switch to a better option | Time from option change to action | Re-split from reads |

### Clock and tempo
| # | Component | Controls | Probe measure | Status |
|---|---|---|---|---|
| 11 | Clock awareness | When it feels the shot clock | Shots taken with under 4 s, violations | Existing |
| 12 | Pace | Fast break vs set offence, push or walk it after a stop | Seconds from change of possession to first shot | New |

### Rebounding and loose balls
| # | Component | Controls | Probe measure | Status |
|---|---|---|---|---|
| 13 | Flight read | Crash or get back, decided from the shot in the air | Crash rate on short vs long shots | Re-split from reads |
| 14 | Rebound position | Where it goes to meet the rebound (landing spot, weak side) | Mean distance from landing spot at the catch | Re-split from reads |
| 15 | Anticipation | Look-ahead: which loose balls are reachable, where a pass will go, interceptions | Reachable-ball chases, wasted chases, interceptions | Built (`src/intercept.js`; loose balls only for now, passes and interceptions later) |

### Defence
| # | Component | Controls | Probe measure | Status |
|---|---|---|---|---|
| 16 | Scouting | Sags off a poor shooter, crowds a great one | Defender distance vs shooter's three rating | Re-split from defense |
| 17 | Closeout discipline | Closeout speed and angle, not flying by or fouling | Closeout contest vs fouls and blow-bys on closeouts | New |
| 18 | Help positioning | When and where the off-ball defender helps in 2v2 | Rim shots allowed; open threes allowed | New |
| 19 | Foul discipline | Reach-ins, jumping at fakes, contact on shooters | Fouls per 100 possessions | New |
| 20 | Off-ball movement | Spacing and cuts without the ball (teammate bot) | Mean spacing; open shots created for the human | New |

**Footwork** (pivot and travel decisions: when to plant, when to pick up the dribble) is a later component, measured by travels and picked-up dribbles. CJ: not important, so it goes last, after the rest.

## Pairs at risk of overlapping

| Pair | Risk | Keeping them apart |
|---|---|---|
| Contest read / Drive read | Both are "seeing the defender" | One is the shooter's contest, one the lane to the rim: separate calls, separate probes |
| Offensive and defensive read lag (kept apart on purpose: a player can read an offence better than a defence, which shows up as reaction time when they do or don't expect a play) / Decision speed | Both add delay | Perception delays what it sees; decision speed delays switching once it sees. Probe perception by a fake change of direction, decision by a forced option swap |
| Self-knowledge / Shot selection | Both change shot mix | Self-knowledge moves the belief, selection moves the penalty. Probe by holding the belief true and varying the penalty |
| Shot discipline / Poise | Both cause bad shots | Discipline is systematic (always forces it over a hand), poise is random. Probe discipline at zero noise |
| Flight read / Rebound position | Both are rebounding | One is whether to crash, the other is where to stand once crashing |
| Anticipation / Perception lag | Both are "reacts early" | Read lag is how late it sees what is there. Anticipation is seeing what is coming. Probe anticipation with a ball not yet moving |
| Closeout discipline / Foul discipline | Both reduce fouls | Closeout covers the approach only; foul discipline covers contact once there |
| Help positioning / Scouting | Both set where a defender stands | Scouting is on-ball distance, help is off-ball position |

## How we prove they are separate

`tools/iq-study.js` grows an **orthogonality matrix**: for each component, 40 games with it at 20 and everything else at 100, against the same opponent and seeds, recording every component's probe measure. A row should move one column; any other column moving beyond noise (about 0.05 points per possession, from the existing study) is a coupling to fix before shipping. The matrix is saved with `tools/stats/store.js`.

## Build plan (after approval)

1. **Phase 1, re-split only** (components 1 to 11, 13, 14, 16): turn the seven traits into the components above with no new behaviour. At all components equal to their old trait the bots play identically, which the regression sims confirm.
2. **Phase 2, new decisions** (12, 15, 17 to 20, optionally Footwork), one PR each, each with its probe and slider.
3. Menu: Difficulty keeps one number (`oppIQ`) that sets every component (CJ: difficulty leans on the player's own skill, so per-component control is the player's skill, not a menu). Per-component control lives in the tuning panel and the sim.

## Open questions for CJ

Answered (CJ, 14 Dec): split offence and defence read lag; Footwork later; Difficulty stays one slider. Still open: build order (re-split first is recommended).
