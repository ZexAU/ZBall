# ZBall roguelike mode: research brief

Written 16 Dec 2026 by the game-mode research chat (Agent project), for CJ. Research only: no task, no game change. Copied from the
Claude doc https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (that doc may be edited later; this file is the repo copy). Code
references are to `main` at commit 55a616c. Its finding about the game itself became T37 (issue #295, `mediator/TASKS-archive.md`).

## Summary

The best roguelikes randomise **what you are offered**, never **what your input does**. Once an upgrade is taken, its effect is fixed and readable. That fits ZBall's design principles (predictable outcomes, counters not dice). ZBall's tuning panel already works as a character sheet: about 300 named values in `DEFAULTS`, ratings with prices, and real-body ceilings. So nearly every trait can be a named change to one to three sliders, applied to one player or one team.

Recommendations:

1. **A trait is a named delta on existing sliders for one player, team or hoop.** It is not a new hidden roll. Its size is itself a slider (principle 7).
2. **Use three tiers**, each modelled on a proven system:
   - **Boosts:** small, pure upside, common; picked on level-up (Vampire Survivors).
   - **Pacts:** a big upside with a real downside on a different axis; offered at milestones and skippable (Risk of Rain 2 lunar items, Slay the Spire boss relics, Hades Chaos).
   - **Court rules:** arena mutators such as hoop size, gravity and ball bounce, shown before the game (Rocket League mutators, Hades Pact of Punishment).
3. **Price traits in points per possession with the tools you already have** (`tools/rating-value.js`, the headless sim), not by feel. Keep the principle 9 band of 1.0 to 1.1 points per possession.
4. **Hoop size and gravity need engine work first.** Rim size is a hard constant in `hoop.js`. With shot stats on, the make is rolled first and the aim planned from a calibration of the regulation rim, so a bigger hoop alone would not change the make chance.
5. **Run the survivor curve over possessions:** XP from plays, a pick of 1 from 3 at dead balls, fast early levels. Evolutions unlock when a rating passes a threshold and a matching trait is held (Vampire Survivors evolutions, NBA 2K badge tiers).

## What the genre does

Every game below makes the player choose, and each one pays for its strongest effects with a cost the player can see. Sports roguelikes add one more lesson: random rules can make a game stop feeling like the sport.

### Roguelikes and survivor-likes

| Game | Upgrade system | How it balances upside and downside | Lesson for ZBall |
| --- | --- | --- | --- |
| [Vampire Survivors](https://vampire-survivors.fandom.com/wiki/Curse) | Pick one upgrade per level-up. Reroll, skip and banish are bought power-ups. | **Curse** is the one stat that hurts you. It raises enemy speed, health and spawn rate, and pays back in XP and gold. | A "Heat" dial: tougher opponents, faster levels. Reroll, skip and banish as pad buttons. |
| Vampire Survivors [evolutions](https://attackofthefanboy.com/guides/vampire-survivors-evolution-chart/) | A level 8 weapon plus its matching passive item, then a boss chest, gives an evolved weapon. | The payoff is earned with a two-part plan and a milestone. | Evolutions: a rating threshold plus a matching trait, unlocked at a boss game. |
| [Hades / Hades II, Chaos](https://rogueranker.com/?p=11364) | A trial: a curse for a set number of encounters, then a permanent blessing. | The cost comes first and the reward lasts. Players take these early, when rooms are easy. | "Rookie contract": a penalty for N possessions, then a lasting boost. |
| [Hades, Pact of Punishment](https://www.pcinvasion.com/?p=221639) | Opt-in conditions with ranks, for example +20% enemy damage per rank, or one fewer boon choice. Each rank adds Heat. | The player builds the difficulty. Rewards scale with Heat. | Difficulty as named, ranked slider changes. "Fewer choices" is a difficulty knob too. |
| [Risk of Rain 2, lunar items](https://rogueranker.com/?p=2149) | Rare items bought with a separate currency. | Each has a large effect and a drawback. Gesture of the Drowned cuts equipment cooldown but fires the equipment by itself. Shaped Glass is a glass cannon. | The best downsides change **how** you play, not only a number. |
| [Slay the Spire, boss relics](https://slay-the-spire.fandom.com/wiki/Relics?oldid=1836) | Pick 1 of 3 after a boss, skippable. | The strongest economy stat (+1 energy) always carries a cost: no more gold, or a curse from each chest. | Pacts at boss games. The strongest stat is never free. |
| [Brotato](https://brotato.wiki.spellsandguns.com/Curse) | Shop between waves. Most items trade one stat for another. | Its Curse makes enemies stronger, but cursed items get bigger upsides and smaller downsides. | Two-sided stat items as the default currency. |
| [Balatro](https://saschb2b.github.io/game-mechanics/games/balatro/jokers) | Jokers in slots, with rarity weights of about 70/25/5. | Additive bonuses stack slowly and multipliers explode. Slot order matters. | Keep stacking additive. ZBall's log-odds shot model already is, so effects stay bounded. |
| [The Binding of Isaac, devil deals](https://bindingofisaacrebirth.gamepedia.com/Deal_with_the_Devil) | Items cost red heart containers. | The price is permanent health, and it roughly follows the item's power. | Pay with a rating: lose 5 three-point to gain 10 dunk. |

### Sports games

| Game | System | Lesson for ZBall |
| --- | --- | --- |
| [NBA Jam](https://giantbomb.com/wiki/Games/NBA_Jam) | Three unanswered baskets set a player **on fire**: unlimited turbo, better accuracy, no goaltending. The other team scoring puts the fire out. | Temporary streak states are fine when the counter-play is visible and in the other side's hands. |
| [Rocket League mutators](https://destructoid.com/rocket-league-is-now-even-more-chaotic) | Ball size, weight and bounciness, gravity and boost as settings, plus presets: Moonball (low gravity), Pinball (small, light, bouncy ball), Beach Ball. | Court rules as named presets of sliders. ZBall already has the sliders. |
| [RoboDunk](https://destructoid.com/reviews/review-robodunk) | A roguelite ladder of matches with rules, traps and perks. Money buys permanent upgrades. | The reviewer felt the random hazards stopped it feeling like a sport, and that perks were crowded. Keep the court real and make the strange rules opt-in. |
| [RNG JAM](https://www.vgdb.co/games/rng-jam) (unreleased) | NBA Jam-style 2v2: a random duo, bets between quarters, stacking power-ups. | A 2v2 arcade roguelite with the economy between quarters, not during play. |
| [Super Mega Baseball](https://www.ea.com/en-au/able/resources/super-mega-baseball/super-mega-baseball-4) | Ego: one difficulty number from 0 to 99, with per-skill overrides. | ZBall's `oppIQ` already works this way. A run can climb it. |
| [NBA 2K badges](https://www.destructoid.com/all-badge-requirements-nba-2k25/) | Named traits such as Limitless Range, unlocked in tiers at rating thresholds (83, 89, 93, 96, 99 three-point). | Evolutions gated by ZBall ratings, using real basketball names. |

## Balance patterns

Nine techniques recur across these games. Each has a direct ZBall version.

| Pattern | Where it comes from | How it works | ZBall version |
| --- | --- | --- | --- |
| Random offer, fixed effect | All of them | The dice pick the menu. The player picks from it, and the effect is then deterministic. | The only randomness is the three cards on offer. Effects never roll during play (principles 1 and 9). |
| Choice count as a knob | Hades Approval Process; Vampire Survivors reroll, skip and banish | More choices make a run easier and fewer make it harder. Reroll, skip and banish are resources. | Default is pick 1 of 3. R1 rerolls and L1 skips (skipping gives XP). Heat can cut it to 2. |
| Two-sided items | Brotato, Risk of Rain 2 lunar items, Slay the Spire energy relics | The upside is bigger than the downside, and the downside lands on another axis that you can play around. | A Pact raises one slider and lowers another that a defender can exploit, such as range up and finishing down. |
| Cost now, reward later | Hades Chaos (cost first); Brotato economy items (reward later) | Time-shifting the cost makes the choice depend on when in the run you take it. | A penalty for N possessions, then a permanent boost, or the reverse. |
| Opt-in difficulty for faster growth | Vampire Survivors Curse, Brotato Curse, Hades Heat | The player raises the danger and is paid in growth. | A Heat dial: opponent IQ and ratings up, XP up. |
| Synergy and evolutions | Vampire Survivors evolutions, Brotato item tags, NBA 2K badges | Pairs of things combine into a third. Tags make the shop lean towards your build. | A rating threshold plus a matching trait gives a named evolution. Offers lean towards traits that share your build's tags (shooter, slasher, big, defender). |
| Rarity and stacking rules | Balatro (about 70/25/5; additive versus multiplicative) | Rarity keeps big effects scarce. Multipliers grow without limit. | Boosts common, Pacts rare, Evolutions earned. Every shot effect goes through the additive log-odds model, so it is bounded. |
| Streak states with a counter | NBA Jam on fire | A buff earned from a streak ends when the opponent acts. | A "Hot hand" trait. The opponent scoring always ends it. |
| Price by power | Isaac (1 or 2 hearts by power); Brotato (cost by stats) | Prices follow measured power. | Points per possession from `tools/rating-value.js`. The build budget already prices ratings this way. |

## What ZBall already has

Most of a trait system already exists: every feel value is a named slider, ratings have prices, and there is a sim to measure them. Three things are missing: hoop size as a value, a shot model that knows about rim size, and a way to scope a slider change to one player or team. The notes below come from the repo as of commit 55a616c.

| Area | What exists | What it means for traits |
| --- | --- | --- |
| Sliders | `DEFAULTS` in `src/tuning.js`: movement (`jogSpeed` 4.5, `sprintSpeed` 7.0, `accel` 38, `jumpSpeed` 4.6), shooting (`meterGreenSize` 0.12, `greenOpen` 0.95, `rangeEnd` 7.5, `contestGreenLogit` -5.0), finishing (`dunkClear` 0.18, `dunkOpen` 0.97), defence (`stealReach` 0.9, `defBlockRange` 2.5), contact (`pushBase`, `brace`), rim (`rimBounce` 0.76) and rules (`shotClock` 24, `foulsOn`) | Almost every trait below is a change to values that already have names and tooltips. |
| Per-player values | `PLAYER_KEYS` in `src/menu.js` (height, wingspan, weight, strength, ratings, speeds, jump, quickness). `ctxSaveView` and the kits in `src/players.js` keep each side's values. | Rating and body traits fit per player now. Global values such as `rangeEnd` and `greenOpen` need a per-player override before they can be one player's trait. |
| Ratings and budget | Ratings from 0 to 99, priced at 99 (`costThree` 30, `costDunk` 12.5, `costBlock` 14 and so on), `costCurve` 1.5, a soft `buildCap` of 99. The Unicorn preset is over the cap on purpose. | A run can raise the cap as you level. A built-up player ends as a labelled "special", as Unicorn already is. |
| Real limits | `limits.js` and `ratingCeiling`: 99 speed, vertical, quickness and strength are the best any body has managed, and height caps how high each can go. | Rating traits stop at the ceiling unless labelled Arcade. |
| Shot model | `src/shotmodel.js`: the make chance adds in log-odds, is rolled first, and the aim is then planned from a make map calibrated on the real physics (`tools/calibrate.js`). | Shot traits that add log-odds terms are safe and bounded. A physical change (hoop size, gravity, rim bounce) does not change the make chance unless the model learns it. |
| Hoops | `HOOPS` in `src/hoop.js`: two hoops, each with `y` 3.05 and `R` 0.2345 hard-coded. `scoring.js` reads `RIM.R` and `h.R`. The three-point line (6.75 m) is drawn in `scene.js`. | "Big hoop" and "enemy hoop smaller" need hoop radius and height as values for each hoop, plus the collider, net and scoring to follow. |
| Gravity | `P.gravity` is used in 22 files: jumps (`jumpCm` = v² / 2g), the dunk window, pushes and the passing and shooting solvers. | Low gravity works as a court rule for everyone. Gravity for one team is not coherent with a shared ball, so a personal version is better done with `fallMultiplier` (hang time). |
| Difficulty | `oppIQ` (Rookie 25 to Hall of Fame 100) and 22 IQ components | The Heat dial and the boss ladder already have a scale. |
| Sim and stats | Headless sim, `npm run sim:test`, `tools/rating-value.js`, every game recorded in `stats.js` | Each trait's value can be measured in points per possession before it ships. |
| Online | Host-authoritative; the guest gets snapshots and has no settings. | Run state and traits must be in the host's settings or the snapshot. |

The design principles constrain what a trait may do:

- **Principle 2, the ball is lost only through another player's action:** no "butterfingers" curse. A downside must be something a defender can exploit, such as a longer poke window or a slower first step.
- **Principle 4, the green depends on hold time only:** traits may widen or narrow the green (`meterGreenSize`, `greenSizePerPoint`). They may never tie it to jump timing.
- **Principle 6, your input decides what you attempt:** no trait turns a dunk into a layup.
- **Principle 9, counters not dice:** prefer visible, physical effects such as reach, speed, a wider green, hang time or a bigger hoop. Each assist-style trait keeps a slider that can be 0.
- **Real-feel tension:** traits past the real limits are arcade by nature. Label them as Unicorn is labelled, and make them opt-in.

## Trait catalogue

These 39 starting traits are each written as the sliders they move. All numbers are first guesses for the sim to price, not tuned values. "You" means the player who holds the trait, and "global" marks a value that needs a per-player override first.

### Boosts: common, pure upside, picked on level-up

| Trait | Basketball idea | Sliders | Model |
| --- | --- | --- | --- |
| Wider Pocket | A repeatable shooting stroke | Your green +15% (`meterGreenSize`) | Vampire Survivors passive |
| Range | Shooting range | `rangeEnd` +0.5 m for you (global) | 2K Limitless Range, bronze |
| Touch | Soft hands around the rim | `rateClose` +5 | Stat passive |
| Mid-range Maestro | Pull-up game | `rateMid` +5 | Stat passive |
| Lights Out | Free-throw routine | `rateFree` +10 | Stat passive |
| First Step | Burst off the dribble | `accel` +3 (stopping follows through `setQuick`) | Stat passive |
| Wheels | Top speed | `sprintSpeed` +0.2 m/s, up to the ceiling | Stat passive |
| Bounce | Vertical | `jumpSpeed` +0.1 m/s (about +5 cm), up to the ceiling | Stat passive |
| Tight Handle | Ball security | `rateHandle` +5: smaller speed losses and poke windows | Stat passive |
| Active Hands | Steals | `stealRating` +6 | Stat passive |
| Glass Cleaner | Rebounding | `rateRebound` +8 | Stat passive |
| Rim Protector | Shot blocking | `rateBlock` +6 | Stat passive |
| Quick Read | Anticipation on defence | Your read time, `blockReadSlow` and `blockReadFast`, -0.02 s | Stat passive |
| Weight Room | Strength | `rateStrength` +6 | Stat passive |

### Pacts: rare, a big upside with a downside on another axis

| Trait | Upside (sliders) | Downside (sliders) | How a defender exploits it | Model |
| --- | --- | --- | --- | --- |
| Glass Cannon | +0.5 log-odds on every green jump shot | A contest hits 30% harder (your `contestGreenLogit` x1.3) | Contest everything | Risk of Rain 2 Shaped Glass |
| Gunslinger | `rangeEnd` +1.5 m, `deepScale` lower | `rateClose` and `rateDunk` -10 | Run them off the line and wall the rim | Brotato two-sided item |
| Paint Beast | `rateDunk` and `rateClose` +12, `rateStrength` +8 | `rateThree` -20 | Sag off and pack the paint | Isaac devil deal |
| Speed Demon | `sprintSpeed` +0.6 m/s | `sprintTurn` x0.8, `sprintDecel` lower: wider turns and longer stops | Force sharp changes of direction | Risk of Rain 2 lunar |
| Hang Time | Your `fallMultiplier` x0.7: longer in the air, a wider dunk window | `shotLandRecover` +50%; a block has longer to arrive | Wait, then contest late | Personal "low gravity" |
| Bully Ball | `plWeight` +10 kg, `rateStrength` +12 | `accel` -4, `jogSpeed` -0.3 m/s | Beat them in space | Brotato |
| Hand Check | `stealReach` +0.1 m, `stealCooldown` shorter | `reachInHand` +0.05 m: more reach-in fouls | Protect the ball (L2) and draw fouls | Two-sided |
| Gambler | Your green -40% for the next 5 possessions | Then green +20% for the rest of the run | Attack them while the curse lasts | Hades Chaos (cost first) |
| Rookie Contract | Ratings +3 now | -1 a game for 3 games | None: an economy choice | Brotato economy item (reverse) |
| Iso Star (2v2) | `rateHandle` and `rateMid` +8 while your teammate is more than 6 m away | Your teammate's `mateCatch` and pass leads get worse | Help off the teammate | Synergy with a cost |
| Heat | XP x1.3 | `oppIQ` +10 and opponent ratings +3 | Not exploitable: pure difficulty | Vampire Survivors Curse, Hades Heat |

### Court rules: shown before a game, both teams feel them

| Rule | Sliders | Effect on play | Engine work |
| --- | --- | --- | --- |
| Big Hoop (yours) | Your hoop's `R` 0.2345 to 0.28 m | More makes and fewer rim-outs | `R` for each hoop, the collider, net and scoring, and a recalibrated make map or a log-odds term for each rim size |
| Shrink Their Hoop | The other hoop's `R` to 0.21 m | Their shooting gets harder. The ball (0.24 m across) still fits | As above |
| Raised Rim | `y` 3.05 to 3.30 m | Short players lose the dunk window; bigs and jumpers gain | `y` for each hoop; `dunkWindow` already reads `H.y` |
| Moonball | `gravity` 9.81 to 6.5 | Higher jumps (a 4.6 m/s take-off goes from about 1.08 m to 1.63 m), longer flights, easy dunks | A global value; the solvers already read `P.gravity`. Recheck dunk, shot and pass tools |
| Pinball | `ballMass` lower, `restitution` and `rimBounce` higher | Long rebounds favour guards and crashers | Sliders exist |
| Dead Rim | `rimBounce` 0.76 to 0.6, `rimGrip` higher | More soft rolls in, short rebounds favour bigs | Sliders exist |
| Shot Clock 14 | `shotClock` 24 to 14 | Quicker possessions, more threes | Slider exists |
| Street Rules | `foulsOn` off, `closeGuard` 0 | Physical play pays | Sliders exist |
| Hot Hand | 3 unanswered makes: green +30% and no sprint penalty until the opponent scores | NBA Jam on fire, with its counter | A new state: needs a snapshot field and a HUD cue |

### Evolutions: earned by a rating threshold plus a matching trait

| Evolution | Needs | Effect | Model |
| --- | --- | --- | --- |
| Logo Range | `rateThree` 90+ and Range | `rangeEnd` +3 m: deep threes stop falling off | 2K Limitless Range, Legend tier |
| Posterizer | `rateDunk` 90+ and Bounce | Your `pushAir` from 0 to 0.3: you can finish through contact in the air. A block still needs contact, so it stays physical | Vampire Survivors evolution |
| Clamps | `ratePerim` 85+ and Quick Read | `defStancePerim` doubled for you | 2K badge |
| Glass Eater | `rateRebound` 90+ and Weight Room | `boxSit` and your `reboundAssistMax` up | Evolution |
| Floor General (2v2) | `rateHandle` 85+ and Tight Handle | `passAssist` and `mateLead` better, teammate IQ +10 | Union of two traits |

## Run structure

A run is a ladder of short games against bots that grow stronger. You level up every few possessions early on, and boss games hand out Pacts. Survivor games feel fast because the first levels come within seconds; in ZBall a possession is the natural tick.

1. **Start.** Pick a build from the gallery. The run's rating cap starts at the build's overall.
2. **Game.** A short game (to 11, or 3 minutes) against a bot. Its IQ climbs the ladder: Rookie 25, Pro 50, All-Star 70, Superstar 85, Hall of Fame 100. Court rules for the game show on the tip-off screen.
3. **XP from plays.** A made two or three, an assist, a stop (a defensive possession with no score), a rebound, a steal or a block. Early levels need about 2 possessions and later ones more: the survivor curve.
4. **Level-up at a dead ball only.** It waits for `deadBall` or `makePause`, never during play. Pick 1 of 3 Boosts with the face buttons; R1 rerolls and L1 skips for XP. Offers lean towards traits that share your build's tags.
5. **Boss game every third game.** The opponent is a strong archetype from the gallery (a Big with 85 block, a Sharpshooter). Winning offers 1 of 3 Pacts, skippable, Slay the Spire style. An Evolution is offered if its needs are met.
6. **Lose and the run ends.** Meta progression, if any, unlocks traits into the pool rather than adding power, so each run starts level.

How it fits the existing systems:

- **Budget:** each level raises the run's cap (for example +3). Rating Boosts spend from it, and a late run ends past 99 as a labelled special.
- **Opponent scaling:** the ladder, plus Heat, plus the opponent drafting its own traits from the same pool, so the bot is never handed a rule the player cannot also get.
- **Balancing:** for each trait, run sim games against a baseline and record points per possession for both sides. Keep the game band at 1.0 to 1.1 and about 35% from three (principle 9). Price the trait from the measured change, as `tools/rating-value.js` does for ratings.
- **Stats and bug log:** the game record lists active traits and court rules, so the stats dashboard can split results by trait and a bug log shows what was on.
- **Online later:** the host owns the trait pool and run state, and traits ride in the snapshot. Like Play, start offline only.

## Risks and open questions

The main risk is losing the realistic feel. RoboDunk's review is the warning: random hazards made it feel less like a sport. The court stays regulation by default, and strange rules are opt-in and labelled.

| Risk | Mitigation |
| --- | --- |
| Hidden log-odds boosts read as "the maths said no" (principle 9) | Prefer traits you can see: a wider green, reach, speed, hang time, a bigger hoop. Name every log-odds trait in the shot call-out and the log. |
| A bigger hoop does nothing under shot stats, because the make is rolled from a regulation-rim calibration | Make rim size a model input: recalibrate the make map for each `R` with `tools/calibrate.js`, or add a measured log-odds term for each rim size. |
| Gravity changes break tools that assume 9.81 (dunk window checks, pose checks, mocap comparisons) | Court rule only, in its own mode. Run `check:dunk` and the sims with it on before shipping. |
| A trait that drops the ball breaks principle 2 | No fumble curses. Downsides only widen what an opponent can do. |
| Pushing past real limits breaks the real-feel promise | Ratings stop at `ratingCeiling` unless a trait is marked Arcade. |
| Online desync | Run state and active traits go in the host settings or the snapshot. `check:snapshot` covers the Hot Hand state. |
| Too many perks crowd the offer (RoboDunk's other complaint) | Start with about 20 traits. Banish removes one from the pool; add more only when the sim shows a gap. |

Questions for CJ (not yet in `docs/DECISIONS.md`):

- [ ] Roguelike or roguelite: do unlocks carry between runs, and is it only traits into the pool, or power too?
- [ ] Are Arcade traits past the real limits allowed in this mode, if labelled?
- [ ] Big Hoop: physical (recalibrate the shot model for each rim size) or a model-only bonus?
- [ ] Do level-ups wait for a dead ball, or can they pause play?
- [ ] Does the opponent draft traits too, or only get harder through IQ and Heat?
- [ ] Offline only first (like Play), or design it for the 4-player lobby from the start?
- [ ] Which mode first: 1v1, or 2v2 with traits that use the teammate?

## Sources

- [Vampire Survivors Wiki: Curse](https://vampire-survivors.fandom.com/wiki/Curse)
- [Attack of the Fanboy: Vampire Survivors evolution chart](https://attackofthefanboy.com/guides/vampire-survivors-evolution-chart/)
- [Destructoid: Vampire Survivors power-ups (reroll, skip, banish, curse)](https://www.destructoid.com/?p=1208833)
- [RogueRanker: Hades 2 Chaos boons](https://rogueranker.com/?p=11364)
- [PC Invasion: Hades Pact of Punishment](https://www.pcinvasion.com/?p=221639)
- [RogueRanker: Risk of Rain 2 Gesture of the Drowned](https://rogueranker.com/?p=2149)
- [Risk of Rain Wiki: Shaped Glass](https://riskofrain.wiki.gg/wiki/Shaped_Glass)
- [Slay the Spire Wiki: Relics](https://slay-the-spire.fandom.com/wiki/Relics?oldid=1836)
- [Brotato Wiki: Curse](https://brotato.wiki.spellsandguns.com/Curse)
- [Balatro jokers as multiplicative modifiers](https://saschb2b.github.io/game-mechanics/games/balatro/jokers)
- [Binding of Isaac Wiki: Deal with the Devil](https://bindingofisaacrebirth.gamepedia.com/Deal_with_the_Devil)
- [Giant Bomb: NBA Jam](https://giantbomb.com/wiki/Games/NBA_Jam)
- [Destructoid: Rocket League mutators](https://destructoid.com/rocket-league-is-now-even-more-chaotic)
- [Destructoid: RoboDunk review](https://destructoid.com/reviews/review-robodunk)
- [VGDB: RNG JAM](https://www.vgdb.co/games/rng-jam)
- [EA: Super Mega Baseball 4 Ego difficulty](https://www.ea.com/en-au/able/resources/super-mega-baseball/super-mega-baseball-4)
- [Destructoid: NBA 2K25 badge requirements](https://www.destructoid.com/all-badge-requirements-nba-2k25/)
- ZBall repo at commit 55a616c: `src/tuning.js`, `src/menu.js`, `src/hoop.js`, `src/shotmodel.js`, `docs/design-principles.md`, `docs/DECISIONS.md`

## Afflictions that change a body part (CJ, 24 Dec 2026, 01:42; parked)

"one of the original fun game mode concepts was a roguelike. example being an affliction that adjusts body parts, i was just curious about this, it's still parked for weeks"

What the new man (Trial A, `lab`, topic 11) does with it today, tried by the Mediator, his left leg made shorter, the same stick:

| | 10% shorter | 20% shorter |
|---|---|---|
| hips | 2 to 5 cm lower | 6 to 12 cm lower |
| his way over the floor | the same to 0.13 m | up to 2.1 m apart in cuts |
| the recordings he picks | the same but for the jog | often others |

- He does not limp: the recordings say how he moves, the body only how that fits. The change comes in by the back door: the search reads how low his hips are and picks as for a man who crouches.
- So an affliction is **looks** for nothing, **reach** almost for nothing (a long arm really is longer: the ball, blocks and steals read it), and **a way of moving** only if there are recordings or tags for it (a limp, a heavy man), or a number that takes away speed or a side.
