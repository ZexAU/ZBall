# I8: Every stat and badge there is, compared

*Brief I8 of the ZBall I briefs (21 Dec 2026). Desk research plus a read of the game at 15955a0 (`src/`, `docs/`). Nothing was run: this brief counts and compares names, it does not measure play. Written 21 Dec 2026.*

## Five lines for CJ

1. Every game I looked at rates the same core (speed, quickness, strength, jump, shooting by range, finishing, handling, passing, on-ball and inside defence, steals, blocks, rebounding, stamina). What differs is how the number acts: almost all of them turn it into a hidden chance; only a few (FC's PlayStyles that add reach or sprint speed, 2K's shot timing window, Madden's speed and acceleration) act through a body the way ours must.
2. Our ratings have nothing yet for passing, catching or reaction time, and steals are only a test slider, not a rating a player owns. Those four are the first gap, and each can be a plain body number: how fast and how true the ball leaves the hand, how soon the hands are ready, how far and fast a hand reaches, how soon a man moves after he sees.
3. Badges can work here without dice. A badge is a named, earned change to one body number in one situation, shown when it acts (an Interceptor starts for the lane sooner; a Glove's hand gets further). About 48 of 2K's 53 current badges can be rewritten that way. Teammate boosts, clutch or home-crowd boosts, "more likely to dunk on him", takeover meters and "nearly guaranteed" abilities cannot, and I would drop them.
4. My short list is 26 ratings plus the body's sizes (today 13 plus height, wingspan and weight; the December player-model research proposed 38). Each one we add costs hours of sim to price and is one more number you must explain on the player card, so split only where the body really does two different things.
5. Much of what games call a rating is a choice, not a body: shot IQ, vision, help defence, hustle, consistency, clutch. Those belong in the bots' IQ (22 parts already) or in habits (tendencies), never in a rating that makes a body better.

---

## For the Mediator

### What I did, and what I did not check

- **Read in the game (15955a0):** `src/ratings.js` (all of it), `docs/design-principles.md`, `docs/rating-budget.md`, `docs/iq-spec.md`, the parts of `docs/research/gamemodes/player-model-report.md` (16 Dec) on ratings, badges and stats, `mediator/TASKS.md` "Plan: passing as a skill", and greps for where each rating is read (`src/defender.js`, `src/pdefense.js`, `src/stance.js`, `src/tuning.js`, `src/panel.js`). I1 owns the full "where is each rating read" table; I cite only what a keep/merge/drop row needs.
- **Opened on the web (21 Dec):** the pages in the source list at the end. Each row says where its claim comes from. **[maker]** = the game's own site, manual or source code, or a developer quoted. **[fan site]** = a guide site listing the in-game text (the effect wording is the game's, the page is not the maker's). **[community]** = players' tests or opinions. **[memory]** = from my own knowledge, not opened today: treat as unchecked. **[report]** = the player-model report on main (16 Dec), which cites its own sources; I did not re-open them.
- **Not checked:** no game's internal formula for any badge (none is published: 2K's own and fan pages give the effect in words only, no numbers). NBA Live's individual traits (EA's page names none). Hoop Land's ratings: the only page found lists six "strengths" (outside shooting, inside scoring, passing, rebounding, defence, athleticism) and no numbers; I found no list of its ratings, badges or how it decides plays. **Nothing found** is the answer for Hoop Land. 2K's hidden ratings (Shot IQ, Pass Perception and the rest) have no published definitions; Mike Stauffer (2K ratings) confirms Shot IQ exists and is anchored to the best ever, nothing more.
- **Counting, not watching.** I watched no game. Nothing here says how anything looks or feels.

### How to read the rows

**Body or head** says what the stat is in a person, in one of these kinds:
- **T** a time (how soon, how long), **S** a speed, **A** an acceleration, **D** a distance or a size, **E** an error or spread (how true), **F** a force, **V** a capacity that runs down (stamina), **C** a choice (what he tries, where he stands, when he goes: the head), **H** a habit (how often he chooses it: a tendency), **X** not a body at all (mood, luck, a crowd, a team aura).

**For us** is one of:
- **Keep** as a rating (0 to 99, 75 competent, a body number behind it).
- **Body** a measured input (metres, kilograms), not a rating; it acts through geometry and caps ratings (`docs/physical-limits.md`).
- **Merge → X** fold into rating X.
- **IQ** it is judgement: it belongs in the bot IQ components (`docs/iq-spec.md`), and for a person it is his own play.
- **Tend** it is a tendency (how often he chooses a thing): it belongs with tendencies, measured from play.
- **Stat** record it from play (a box score or tracking number); never a rating.
- **Drop** do not have it, with the reason.

Where a verdict leans on judgement rather than a source, it says **[my call]**.

### Our ratings today, and what each is in a body (15955a0)

| Rating (key) | What it does in the game today | Body kind | Note |
|---|---|---|---|
| Three, mid-range, free throws (`rateThree`, `rateMid`, `rateFree`) | Shot meter: green window and aim spread (`src/shooting.js`, principle 4) | T, E | Body-shaped already: a timing window and a spread. |
| Close shots and layups (`rateClose`) | Finishing make chance near the rim (`src/finishing.js`) | E | One rating for floaters, layups and hooks; the December research proposed splitting it (short touch, layup). |
| Dunking (`rateDunk`) | Dunk make chance (`src/finishing.js`) | E | CJ kept it as a rating (player-model report, Q9). |
| Ball handling (`rateHandle`) | Speed kept through a dribble move, and how long a move exposes the ball to a poke (`src/stance.js` lines 249-252, `src/defender.js` line 452) | S, T | Good shape: speed and exposure time. |
| Block (`rateBlock` → `defBlock`) | How soon the defender reads a shot (0.28 s at 0 to 0.12 s at 99, `blockRead`, `src/defender.js` line 303) and hand radius +0.06 m at 99 (line 559); also half of the contest weight (line 586) | T, D | Read time is a head number inside a body rating (see "Block" row below). |
| Perimeter defence (`ratePerim` → `defPerim`) | Slide speed share in stance (line 492), the stay-in-front assist strength (line 554), and the other half of the contest weight (line 586) | S, C | The assist part is a pull toward the guard spot: an input aid, not a body. |
| Rebounding (`rateRebound` → `defRebound`) | Strength of the rebound assist (`reboundAssist`, `src/player.js` line 139, `src/defender.js` line 349) | C? | An assist size, not a body number: worth re-checking in I4. |
| Strength (`rateStrength`) | Contact: who moves whom (`src/contact.js`, `src/defender.js`) | F | Anchored to bench reps (`src/ratings.js` header). |
| Height, wingspan, weight | Geometry and mass everywhere | D, mass | Body, priced as ratings for the budget. |
| Speed, quickness, vertical | Sprint speed, acceleration and braking, take-off speed | S, A, S | Faces on physical values (`src/ratings.js`). |
| **"Hands rating"** (`stealRating`, a tuning slider, not in `RATINGS`) | Widens or narrows the poke's steal windows by 2 ms a point against the handler's ball security (`src/pdefense.js` line 46, `src/panel.js` line 128) | T | A steal rating exists in all but name: one global slider for "you", not a priced per-player rating. |

No rating for passing, catching, steals (as a priced rating), reaction or screens exists. Stamina is a bar with the same rates for everyone (`src/fatigue.js`, M77), not a per-player rating (`mediator/TASKS.md`, "Plan: passing as a skill"; `src/ratings.js`).

## Part 1: the catalogue

One row per thing a player can be rated on. Where several games rate the same thing under different names, they share a row, so they can be compared side by side. Game names: **2K** NBA 2K (edition given where it matters), **Live** NBA Live, **BBGM** Basketball GM, **HD** WhatIfSports Hoops Dynasty, **Swoops** SI's Swoops, **FM** Football Manager, **FC** EA Sports FC (FIFA before), **Mad** Madden NFL, **NHL** EA NHL, **Show** MLB The Show. Source tags are in the list at the end.

### 1.1 The body: size and shape

| Stat | Games (their name) | What it claims, how it is used | Body | For us |
|---|---|---|---|---|
| Height | 2K, BBGM (`hgt`), HD (cosmetic), Live, Mad (shown only) | 2K: limits each attribute's maximum and which badges and tiers a build can reach [2K-OFF26]. BBGM: a 0-100 rating, the heaviest weight in the overall (0.159) [BBGM-SRC]. HD: height is cosmetic [report A.1.5]. | D | **Body** (have it). A real size acts through reach and release height; it should never also be a skill. |
| Wingspan | 2K (builder), combine | 2K: limits attributes like height [2K-OFF26]. Combine: measured to the half inch [report A.1.6]. | D | **Body** (have it). |
| Standing reach | combine; no game shows it | Combine measures it; a formula from height and wingspan gives it within about 3 cm [report T.2]. | D | **Body, derived** from height and wingspan: show it, never edit it [my call]. |
| Weight | 2K, Live, Mad | 2K: limits attributes [2K-OFF26]. | mass | **Body** (have it). |
| Hand size | combine (length, width) | No game rates it. Combine measures both [report A.1.6]. | D | **Body, new** [my call]: what a hand can hold and how wide it covers a lane; it decides palming and one-hand catches. Cheap to add as a measured input. |
| Body fat | combine (DEXA) | No game rates it. | mass share | **Drop** as a play value; at most a growth state [report T.2]. |

### 1.2 Moving: speed, quickness, jumping, strength

| Stat | Games (their name) | What it claims, how it is used | Body | For us |
|---|---|---|---|---|
| Top speed | 2K Speed; BBGM `spd`; HD Speed; FM Pace; FC Sprint Speed; Mad SPD; NHL Speed | 2K: how fast he runs [2K-A26]. Mad: "how fast a player appears on screen" [MAD-A]. FC: one of two parts of Pace [report A.1.3]. | S | **Keep** (have it: sprint m/s). |
| Acceleration | FM Acceleration; FC Acceleration; Mad ACC; NHL Acceleration; 2K (inside Speed and Agility) | Time to reach top speed [FM-A][MAD-A]. FC picks one of three speed-curve shapes from height, agility, strength and acceleration [report A.1.3]. | A | **Keep** (have it inside Quickness: accel and braking). |
| Lateral quickness (the slide) | 2K Agility ("lateral defensive movement") and hidden Lateral Quickness (older 2K); FM Agility; Mad AGI | 2K26 Agility covers the slide, off-ball launches and cuts [2K-A26]. | S, A | **Keep, split from Quickness** [my call]: the slide is its own speed and force (lane agility, shuffle tests; report T.2 has ranges). Today the slide comes partly from Perimeter defence (`defSlideShare`), which mixes a body with a skill. |
| Change of direction | Mad COD; FM Agility; FC Agility | Mad: "how quickly a player can cut" [MAD-A]. | A, T | **Merge → Quickness** (braking is already in it); split only if the sim shows cuts and the first step need different people [my call]. |
| Balance | FM Balance; FC Balance; NHL Balance | Staying on his feet under contact [FM-A]. | F, D | **Merge → Strength and weight** [my call]: in a physics body, staying up is mass, base width and force. Nothing left over to rate. |
| Vertical | 2K Vertical; BBGM `jmp`; FM Jumping Reach; FC Jumping; Mad JMP | 2K: gates dunk animations and helps rebounds and blocks [2K-A26]. FM's is a reach height, not a jump [FM-A]. | S | **Keep** (have it: take-off speed). |
| Jump quickness (second jump) | 2K Pogo Stick badge; no rating anywhere | "Quicker re-jump after landing" [2K-B26]. | T | **Keep, new as a rating** [my call]: time to leave the floor, and to go again. A badge in 2K because no game rates it; it is a plain time. No basketball spread found for repeat jumps [report T.2]. |
| Strength | 2K Strength; BBGM `stre`; FM Strength; FC Strength; Mad STR; NHL Strength; Swoops Physicality | 2K: wins contact, backing down and being backed down [2K-A26]. FC: box-out success depends on the strength difference [report A.1.3]. | F | **Keep** (have it). |
| Reaction time | Mad AWR ("how quickly a player reacts"), FC Reactions, goalkeeper Reflexes (FM); no basketball game rates it | Mad's Awareness mixes reacting with knowing the play [MAD-A]. | T | **Keep, new** [my call]: the delay from a seen cue to the first move (trained players 190-250 ms simple, 280-360 ms choice [report T.2]). Our `defReaction` (0.2 s) is one value for every defender (`src/tuning.js`). Keep reading the play (when he knows) apart, in IQ read lag. |
| Stamina | 2K Stamina; BBGM `endu`; HD Stamina; FM Stamina; FC Stamina; Mad STA; NHL Endurance | 2K: how fast he tires from running, contact and moves [2K-A26]. | V | **Keep, new** [my call]: today the bar drains at the same rate for all (`src/fatigue.js`). A per-player size of the bar or rate of refill is a body number (VO2max, Yo-Yo test ranges in [report T.2]). |
| Natural fitness, recovery | FM Natural Fitness; Mad TGH | Recovery between games and from injury [FM-A][MAD-A]. | V | **Merge → Stamina** for a game; a career mode can split it later [my call]. |
| Durability, injury | 2K Durability (hidden); HD Durability; FM Injury Proneness (hidden); Mad INJ; NHL Durability | Resistance to injury [FM-H][MAD-A]. | X today | **Drop for now**: we have no injuries. If injuries come, it is a hazard per hard landing or collision [report T.2]. |
| Hustle | 2K Hustle (hidden); Swoops Hustle | No published definition [report A.1.1]; Swoops' has no stated effect [SW]. | C, H | **Drop as a rating**: going for a loose ball is a choice (IQ "anticipation", `src/intercept.js`) and a habit (tendency); how fast he gets there is speed. |
| Speed with the ball | 2K Speed With Ball; FC Dribbling and Rapid PlayStyle | 2K: how fast he runs while dribbling [2K-A26]. FC Rapid: higher sprint speed while dribbling [FC-PS]. | S | **Merge → Ball handling** [my call]: today handling already sets the speed kept through a move (`src/stance.js`); the share of top speed kept while dribbling is the same skill. Split only if the sim says so. |

### 1.3 Shooting

| Stat | Games (their name) | What it claims, how it is used | Body | For us |
|---|---|---|---|---|
| Three-point | 2K Three-Point Shot; BBGM `tp`; HD Perimeter; Swoops 3PT; FC Long Shots (nearest) | 2K: widens the shot timing window; a community test put the near-perfect window at about ±3.1 ms at 65 and ±3.6 ms at 99 [report A.1.1, community]. BBGM: a composite sets the make chance directly (0.3 × composite + 0.36, then defence and fatigue) [report A.1.4, read from source]. | T, E | **Keep** (have it). |
| Mid-range | 2K Mid-Range (includes post fades); BBGM `fg`; Swoops 2PT mid | as above [2K-A26]. BBGM weights it least of all in its overall (0.01) [BBGM-SRC]. | T, E | **Keep** (have it). |
| Free throw | 2K, BBGM `ft`, Swoops FT; FC Penalties (nearest) | as above. | E | **Keep** (have it). |
| Shooting on the move, off the dribble | 2K Shot Off-Dribble (older), Stauffer's "standing or moving" splits [MS]; 2K26 badge Shifty Shooter, 2K27 badges Arc Cadence, Smooth Operator [2K-B26][2K-B27] | Extra skill for shots after a move. | E, T | **Keep, split** (CJ decided 16 Dec: off-the-dribble and moving catch-and-shoot are two ratings [report Q10]). I would hold them until the shot model shows a real gap between set and moving shots in our physics [my call]. |
| Shot range | 2K Limitless Range badge; no rating | Extends effective three range; 2K's own gameplay director called it "stupid" because "30 foot bombs shouldn't be a regular thing", and meant it to reach 3 to 5 ft past the arc [DEX-LR]. | S, E | **Merge → Three-point** with a body limit [my call]: how far a man keeps his spread is how much release speed he can make without losing control, a strength and technique number. A separate rating would be a second three-point rating. |
| Release quickness | no rating anywhere; 2K27 badge Quick Trigger (no-dip jumpers) [2K-B27] | Time from catch to release (lab 0.6-0.9 s [report T.2]). | T | **Keep, new** [my call]: a plain time that decides whether a contest arrives. Today each shooter can carry a fill time (`shooterRelease`, principle 4); this would be its rating. |
| Shot IQ | 2K hidden Shot IQ; BBGM `oiq` (part) | Stauffer: exists, the best ever is 99; Dion Waiters 64 [MS]. No definition published. | C | **IQ** (have it: shot selection, self-knowledge, `docs/iq-spec.md` 1-3). Never a rating. |
| Offensive consistency | 2K hidden; FM Consistency (hidden) | FM: how often he plays near his true ability [FM-H]. | X | **Drop** [my call]: a hidden "off night" is dice on the body. Composure (the real spread of the release) already exists as IQ component 5; a person's own consistency is his own. |
| Clutch, big games | 2K13 Closer signature skill, Anti-Freeze, Microwave, Heat Retention [2K13-SS]; FM Important Matches, Pressure (hidden) [FM-H]; Show Fighter, Rally Monkey, Stopper [MLB-Q] | A boost in crunch time, when hot, when behind, or in big games. | X | **Drop** [my call]: no body changes in the last two minutes. It would be a number that wins because the clock says so. |

### 1.4 Finishing

| Stat | Games (their name) | What it claims, how it is used | Body | For us |
|---|---|---|---|---|
| Layup | 2K Driving Layup; BBGM `dnk` (dunk and layup one rating); Swoops 2PT interior; HD Low Post | 2K: layups on the move [2K-A26]. | E | **Keep** (have it as Close shots and layups). |
| Close shot, floater, hook | 2K Close Shot (standing shots to about 10 ft, post hooks, standing putbacks) [2K-A26]; badges Float Game, Hook Specialist | | E | **Keep, split from layup** [report T.2: short touch]. Today one rating covers both. I would split only if a floater and a layup come out different in the sim [my call]. |
| Dunk | 2K Driving Dunk, Standing Dunk; BBGM `dnk`; FC none | 2K: two ratings, moving and standing [2K-A26]. | E, D | **Keep** one dunking rating (CJ, Q9 [report]); whether he can reach the rim at all is height, wingspan and vertical. Standing and driving dunk are one skill on two run-ups [my call]. |
| Contact finishing | 2K Physical Finisher badge, 2K13 Finisher [2K13-SS]; Draw Foul (2K tendency) | Converts through contact, gets and-ones. | E, F | **Keep, new** [report T.2: contact finishing]: how much the release error grows per unit of contact. Drawing fouls is a choice and a habit (Tend). |
| Posterizer, Rise Up | 2K badges | "More likely to dunk on a defender" [2K-B27]. | X | **Drop**: a chance to choose an outcome. In ours a dunk over a man succeeds or not from the two bodies (dunk design, principle 6). |
| Acrobat, Layup Mixmaster | 2K13 Acrobat; 2K badge | Fancier, adjusted layups succeed more [2K13-SS][2K-B27]. | E | **Merge → Layup**; the move itself is the player's input [my call]. |
| Putbacks | 2K Aerial Wizard badge; 2K13 Hustle Points (+ inside shooting 3 s after an offensive board) | | E, T | **Merge → Layup and Jump quickness**; the 3-second boost is **Drop** (a timed buff) [my call]. |

### 1.5 The ball in his hands

| Stat | Games (their name) | What it claims, how it is used | Body | For us |
|---|---|---|---|---|
| Ball handling | 2K Ball Handle ("dribbling moves and protecting the ball from steals"); BBGM `drb`; HD Ballhandling; FC Dribbling, Ball Control; NHL Puck Control, Deking; Mad ELU, JKM, SPM | 2K: one rating covers moves and protection [2K-A26]. Mad: speed of the juke or spin animation [MAD-A]. | S, T, E | **Keep** (have it). Its parts in a body: speed kept through a move, time the ball is exposed, and how far the dribble strays. |
| Moves (crossover, spin, step-back) | 2K Ankle Assassin badge; 2K13 Ankle Breaker ("defenders stumble"); Mad Juke, Spin | Breaking the defender's balance [2K-B27][2K13-SS]. | T, S | **Merge → Ball handling** (how fast a move is). Making a defender stumble must come from his own feet and momentum, never from a badge roll [my call]. |
| Ball security | 2K Unpluckable badge; Mad CAR (carrying: fewer fumbles) [MAD-A]; our handler "security" in `src/pdefense.js` | Harder to strip. | T, D | **Merge → Ball handling** [my call]: in ours a steal is a hand reaching a ball that is out of the hand (M153 "a man who is only near ends nothing"); a good handler keeps the ball out of reach for less time. Today "security" is a separate number per handler against the steal slider: fold it into handling. |
| Off hand | FC weak foot 1-5 stars [report A.1.3] | Skill with the weaker side. | E | **Keep, new, low priority** [my call]: a cost on moves and finishes with the weak hand. Real data: none [report T.2]. |
| Post control, post moves | 2K Post Control; 2K badges Post Powerhouse, Post Spin Catalyst, Post Up Poet, Post Fade Phenom; HD Low Post | Spins, drop steps, backing down [2K-A26]. | T, F | **Keep, new, later** [my call]: pivot and step speed with the ball; the push is strength. Only when post play exists. |
| Shield, protect | FC Press Proven, Enforcer PlayStyles ("more strength in shield dribbles") [FC-PS] | | F, D | **Merge → Strength and Ball handling**: body between ball and man is physics. |

### 1.6 Passing and catching

| Stat | Games (their name) | What it claims, how it is used | Body | For us |
|---|---|---|---|---|
| Pass accuracy | 2K Pass Accuracy ("on target in all passing situations") [2K-A26]; BBGM `pss`; HD Passing; FM Passing; FC Short Passing; Mad SAC; NHL Passing | Placement of the ball. | E | **Keep, new** (the first gap): the spread of where the ball arrives around the aim point. Today every pass goes exactly where aimed (`passTo`, I2). |
| Pass speed, power | Mad THP (throw power: distance and speed) [MAD-A]; FC Pinged Pass PlayStyle ("faster ground passes") [FC-PS]; no basketball game | | S | **Keep, new** [my call]: how hard he can throw and still be accurate. Today one speed for all (`passSpeed` 13 m/s). A faster ball is the plainest answer to CJ's "a long pass has worse odds": the lane closes later. |
| Long passes | Mad MAC, DAC (20-40, 40+ yards); FC Long Passing, Long Ball Pass PlayStyle ("more accurate, faster, harder to intercept"); 2K Break Starter badge (outlets) | Accuracy falls with distance, with a rating per band in Madden [MAD-A]. | E, S | **Merge → Pass accuracy and pass speed**: the spread grows with distance by physics and the rating sets how fast [my call]. One rating per distance band (Madden's way) would be three ratings for one arm. |
| Throw on the move, under pressure | Mad RUN, TUP [MAD-A]; 2K Bail Out badge (fewer errant passes out of jumpers, layups, doubles) [2K-B27] | | E | **Merge → Pass accuracy**: the spread grows when moving or crowded by the same rule for all; a rating only sets how much [my call]. |
| Release time, wind-up | no game rates it; our `passWindup` 0.07 s for all | | T | **Merge → Pass speed** or keep as part of the passing rating [my call]: a quicker release gives a defender less warning. I2 sources the times. |
| Disguise, look-off | Mad PAC (play action: selling a fake) [MAD-A]; 2K Versatile Visionary ("quicker decisions") | | C, T | **Tend / IQ** for when he fakes; how early a defender is fooled is the defender's IQ (read lag, fake resistance). No rating [my call]. |
| Vision | 2K Pass Vision, Pass IQ (hidden) [MS]; FM Vision; FC Vision | Seeing the options [FM-A]. | C | **IQ** (have it: passing vision, component 8). |
| Dimer, Floor General, Post Playmaker | 2K badge Dimer ("shot boost for open shooters"); 2K13 Floor General (+6 to teammates' offence), Post Playmaker [2K13-SS][2K-B27] | A teammate shoots better because of who passed. | X | **Drop as written**. The physical version is a pass that arrives sooner and in the shooting pocket, so the shooter has more time: that is pass accuracy and speed, already rated [my call]. |
| Alley-oop passing | 2K13 Alley-Ooper; 2K Versatile Visionary | | E | **Merge → Pass accuracy**. |
| Catching, hands | 2K hidden Hands [report A.1.1]; Mad CTH, CIT (catch in traffic), SPC (spectacular catch) [MAD-A]; FC First Touch PlayStyle ("fewer trapping errors, faster into dribbling") [FC-PS]; FM First Touch | Catching cleanly and turning it into the next action. | T, D, E | **Keep, new** (the second gap): how soon his hands are up and ready (M169 and M170 use 0.2 s from the passer's start for everyone), how wide he can take an off-target ball, and how fast from catch to the next action. Catch in traffic is the same hands with a body in the way: no separate rating [my call]. |

### 1.7 Defence on the ball and in the lanes

| Stat | Games (their name) | What it claims, how it is used | Body | For us |
|---|---|---|---|---|
| Perimeter defence | 2K Perimeter Defense ("defending outside and contesting jumpers"); Swoops PDEF; HD Defense; badges On-Ball Menace, Seatbelt, Challenger | [2K-A26][2K-B27] | S, D, C | **Keep, but re-cut** [my call]. Today it is three things (slide speed share, an assist toward the guard spot, half the contest). The slide is a body (lateral quickness, above); the stance and hip turn are a skill (report T.2 "on-ball defence": how loaded his stance is, hip-turn time); where he stands is IQ (scouting). Keep the skill, move the rest. |
| Interior defence | 2K Interior Defense ("defending the paint and contesting shots near the rim") [2K-A26]; Swoops IDEF; 2K badges Paint Patroller, Wall-Up, Immovable Enforcer, Post Lockdown, Brick Wall | | F, D, T | **Merge**: the contest at the rim is Block (timing) plus body; holding ground is Strength and weight. No separate rating [my call]. A post-defence skill (stance against a push) can come with post play. |
| Steal (on the ball) | 2K Steal ("intercepting passes and stealing from ball-handlers"); 2K badge Glove; 2K13 Pick Pocket; our hidden "Hands rating" `stealRating`; FC Standing Tackle, Anticipate PlayStyle; NHL Stick Checking; Mad Strip Specialist | 2K: one rating for both kinds of steal [2K-A26]. BBGM had a steal rating and removed it in 2018: steals now come from defensive IQ, size and athleticism, "I want to minimize the number of ratings" [BBGM-18]. | S, D, E, T | **Keep, new as a priced rating** (have it as a slider): hand speed and how true the reach is. Real data: deflections per 36 p10 1.5 to p90 4.1 [report T.2]; quickness predicts steals better than wingspan [report T.2]. Today it widens a time window by 2 ms a point (`src/pdefense.js`): a body-shaped rule already. |
| Interception (in a lane) | 2K Interceptor badge; 2K13 Interceptor (boosts steal and vertical when intercepting); FM Anticipation, Positioning; FC Interceptions, Intercept PlayStyle ("more reach") [FC-PS]; Mad ZCV, Lurk Artist; NHL Poke Check | | T, S, D, C | **Merge → Steal (hand) plus Reaction (body) plus IQ anticipation (when he knows)** [my call]. CJ's case (21 Dec): a man running at a lane is how soon he starts (IQ: read, plus reaction), how fast he gets there (speed, acceleration), and how far and fast his hand goes (steal). No "interception" rating; it is those three meeting. |
| Deflection, tip | 2K Interceptor ("more tipped passes"); tracking stat | A touch that does not take the ball. | E | **Stat** (record it). Whether a touch catches or tips is the hand's speed and how square it meets the ball: Steal [my call]. |
| Help defence IQ | 2K hidden Help Defense IQ; BBGM `diq`; FM Positioning, Marking, Concentration | Where he stands [FM-A]. BBGM's defensive IQ is its joint-heaviest overall weight (0.159) [BBGM-SRC]. | C | **IQ** (have it: help positioning, components 18, 9b). |
| Pass perception | 2K hidden Pass Perception [report A.1.1] | No definition published; by its name, reading passes. | C | **IQ** (anticipation, component 15). |
| Defensive consistency | 2K hidden | | X | **Drop** (as offensive consistency). |
| Screen navigation | 2K Pick Dodger badge (Hall of Fame "can blow through screens"); 2K13 Pick Dodger ("rarely gets caught", counters Brick Wall) [2K-B26][2K13-SS] | | D, F, C | **Merge → Lateral quickness and Strength, IQ for over or under** [my call]. "Blowing through a screen" must be force against the screener's mass, never a pass-through. Report T.2 kept it as a rating (getting skinny); I would wait for screens to exist. |
| Charges | 2K13 Charge Card ("calls go their way more often") [2K13-SS]; tracking stat | | C, T | **Stat; Tend** for taking them. "Calls go his way" is **Drop**: a referee bias [my call]. |
| Foul discipline | NHL Discipline; FM Temperament, Sportsmanship; 2K tendencies (commit foul) | | C | **IQ** (have it: foul discipline, component 19). |
| Aggression, physicality | FM Aggression (costs nothing in FM's ability score [report A.1.2]); FC Aggression; NHL Aggression; Swoops Physicality | Willingness to get into contests. | C, H | **Tend** [my call]. FM itself prices it at zero, a sign it is style, not ability. |

### 1.8 Blocks and contests

| Stat | Games (their name) | What it claims, how it is used | Body | For us |
|---|---|---|---|---|
| Block | 2K Block; HD Shot Block ("timing and positioning"); FC Block PlayStyle ("more reach"); BBGM removed it (2018) [BBGM-18]; badges High-Flying Denier ("faster, better-timed blocks"), Paint Patroller; 2K13 Eraser (blocked man −6 for 90 s), Chase Down Artist | | T, D, E | **Keep** (have it). Today it sets the read time (0.28 to 0.12 s) and hand size (`src/defender.js` 303, 559). The read time is a head number: I would move it to IQ "block read" or Reaction and make Block the timing error of the jump and hand against the ball's path [my call, and the report's T.2 "shot blocking"]. Eraser's lasting −6 is **Drop** (a debuff). |
| Shot contest | 2K Challenger, Wall-Up badges; 2K hidden Shot Contest (tendency); our contest uses max(block, perimeter) as a multiplier 0.4 + 0.6 × r/99 (`src/defender.js` 586) | | D, T | **Merge → Block and Lateral quickness**, and let the contest be the real hand: how near, how high, how early (the contest log already measures hand distance and angle, line 634). The rating multiplier on top is a number, not a body, and should go [my call; I4 owns the shot]. |
| Rim protection (verticality) | 2K Paint Patroller, Wall-Up; report T.2 "rim contest" | Arms up, body square, no foul. | E, C | **Merge → Block** [my call]; jumping straight is a skill of the same jump. |

### 1.9 Rebounding

| Stat | Games (their name) | What it claims, how it is used | Body | For us |
|---|---|---|---|---|
| Rebounding | 2K Offensive and Defensive Rebound ("grabbing boards and navigating box-outs") [2K-A26]; BBGM `reb` (weight 0.01) [BBGM-SRC]; HD Rebounding ("fundamentals and desire") [HD]; Swoops OREB, DREB | | C, D, F | **Re-cut** [my call]. Who gets a rebound is where the ball comes down, who read it (IQ flight read, rebound position: components 13, 14), who is there first (speed, jump) and who holds the spot (strength, mass). Today the rating sets an assist toward the ball (`reboundAssist`): a pull, not a body. What is left as a skill is **securing** the ball in a crowd (hands, a T and E) and **boxing out** (stance and push). |
| Offensive vs defensive rebound | 2K two ratings | | | **Merge** [my call]: the same body on two ends; the difference is choice (crash or get back: IQ). |
| Box out | 2K badges Boxout Beast, Boxout Boss, Breaker; 2K13 Tenacious Rebounder (+50% winning boxouts); FC box-out by strength difference [report A.1.3] | | F, D | **Keep, new** [my call]: holding a man behind you is force and base; the skill is how fast he finds the man and sits. Or **Merge → Strength** if the sim shows the skill part is small. |
| Rebound reach, timing | 2K Rebound Chaser ("tracks rebounds from farther"), Sync Snatcher (vertical boost for a perfectly timed jump) [2K-B27] | | T, C | **IQ** (flight read) for where; **Jump quickness** for when. Sync Snatcher's boost is **Drop**: a perfect jump is already the highest jump. |

### 1.10 The head: reading, deciding, temperament

| Stat | Games (their name) | What it claims, how it is used | Body | For us |
|---|---|---|---|---|
| Offensive IQ, defensive IQ | BBGM `oiq`, `diq` (added 2018: "young players improve mostly through IQ") [BBGM-18]; Swoops IQ; HD IQ | BBGM: two of its three heaviest overall weights (0.133, 0.159) [BBGM-SRC]. | C | **IQ** (have it: 22 components, `docs/iq-spec.md`; the December research proposes 35). |
| Awareness, play recognition | Mad AWR, PRC ("how quickly defenders diagnose run, pass, routes") [MAD-A]; NHL Offensive, Defensive Awareness | | C, T | **IQ** (read lag offence and defence, components 9, 9b). |
| Anticipation | FM Anticipation; FC Interceptions; Mad Omniscient (sees who a person controls before the snap) | | C | **IQ** (component 15). Omniscient is **Drop**: a bot seeing what a person cannot is the opposite of "same for people and bots". |
| Decisions | FM Decisions ("speed and quality of choosing") [FM-A]; 2K Versatile Visionary ("quicker decisions") | | C, T | **IQ** (decision speed, component 10). |
| Composure, poise | FM Composure; NHL Poise; Mad Fearless, Gutsy Scrambler ("immune to throw penalties from pressure") | | E under pressure | **IQ / personality** (composure, component 5; the report moves it to personality). Being "immune" to pressure is **Drop**: pressure acts through a body nearby, the same for all. |
| Concentration, flair, teamwork, work rate, determination, bravery | FM mental group [FM-A] | FM gives Aggression, Determination, Flair and Natural Fitness no weight in a player's ability [report A.1.2]. | C, H, X | **Tend or personality**, never ratings [my call]. |
| Leadership, coachability, intangibles | 2K hidden Intangibles; FM Leadership; Swoops Leadership, Coachability (no effect in play [SW]); 2K13 Defensive Anchor (+6 to teammates' defence while on court) | | X | **Drop in play.** An aura that makes teammates' bodies better is dice dressed as a person. Coachability can drive growth later (report part D). |
| Ego, ambition, loyalty, professionalism, controversy, temperament, adaptability, sportsmanship | FM hidden personality [FM-H] | Career and development only. | X | **Out of scope** for interactions; the report proposes 7 traits and 3 motives for careers. |

### 1.11 Overall, potential, growth

| Stat | Games | What it claims, how it is used | Body | For us |
|---|---|---|---|---|
| Overall | 2K (formula unpublished; badges count toward it since 2K20 [community, OS thread]); BBGM (a regression, base 48.5) [BBGM-SRC]; FM Current Ability (position-weighted sum) [report A.1.2]; Mad (position-weighted) [MAD-A] | | | **Keep as derived**: ours is what the build costs (`docs/rating-budget.md`), priced by measured value. Never a driver. |
| Potential | 2K Potential; FM Potential Ability; HD Work Ethic | | X | **Growth** (CJ decided: per rating, shown as hints [report Q11]). Not a play value. |
| Versatility (out of position) | FM Versatility (hidden) [FM-H] | | X | **Drop** [my call]: we have no positions to be out of (roles go, `mediator/TASKS.md` "Plan: roles go"). |

### 1.12 Tendencies (habits, not abilities)

2K keeps a separate layer of tendencies: shot by range, drive, pull-up, triple threat, hesitation, pass out, step-through, back down, draw foul, commit foul and many more [2K12 thread, community definitions]. HD keeps one, a three-point tendency from −2 to +2, apart from the rating ("ratings limit what he can do") [HD]. FM's player traits (preferred moves) are the same idea [memory: not opened today]. **For us: all of these are Tend, measured from play** (CJ decided: per player, no role presets [report Q4]); the report's 54 tendency keys already cover 2K's list. No tendency may make a body faster, higher or more accurate [my call].

### 1.13 Ratings from other sports that have a basketball twin

These have no name in basketball games but describe a real basketball skill, so they are worth a row.

| Stat | Game | What it is | Basketball twin | For us |
|---|---|---|---|---|
| Release (off the line) | Mad RLS ("how quickly a player leaves the line") [MAD-A] | Beating a jam at the start | Getting open against a denial | **Merge → Acceleration and IQ off-ball** |
| Route running | Mad RTE, Route Technician ("better separation at the last cut") [MAD-SS] | Cutting sharply at the right moment | Cutting to get open | **Merge → Quickness (the cut) and IQ (when)**. A separation bonus is **Drop**. |
| Pursuit | Mad PUR ("chase at correct angles") [MAD-A] | The angle to cut a runner off | Chase-down, closing on a drive | **IQ** (angle) plus speed |
| Man, zone coverage, press | Mad MCV, ZCV, PRS [MAD-A] | Staying with a man, guarding an area, a jam | On-ball and help defence | **Lateral quickness, IQ** |
| Block shedding, power and finesse moves | Mad BSH, PMV, FMV [MAD-A] | Getting free of a body | Fighting over a screen, getting off a box-out | **Strength and Quickness**, no rating |
| Hit power, trucking, stiff arm | Mad HTP, TRK, SFA | Force in a collision | Charges, drives through contact | **Strength and weight** |
| Hand-eye | NHL Hand-Eye | Touching a moving puck | Tips, deflections | **Merge → Steal (hand)** |
| Faceoffs | NHL Faceoffs | A contest for a dropped puck | Jump ball | **Merge → Vertical, Reaction** |
| Fighting skill, long throws, kicks | NHL, FM, FC, Mad | | none | **Drop** |

### 1.14 What real scouting and tracking keep

The player-model report on main already has a stats catalogue of about 130 rows (box score, rates, shooting splits, tracking, hustle, play types, on/off), each with its formula, whether ZBall can measure it and which event it needs [report "Stats catalogue"]. I do not repeat it. What matters for I8 is which real measures are a **body**, which are a **skill measured by results**, and which are only **a record** of what happened, because that decides whether each can anchor a rating's 50, 75 and 99.

| Real measure | Who keeps it | What it is | Body | For us |
|---|---|---|---|---|
| Height, wingspan, standing reach, weight, hand length and width, body fat | NBA Draft Combine anthropometrics [report A.1.6] | Measured sizes | D, mass | **Body** inputs (hand size new). |
| No-step and max vertical | Combine | Jump height | S | Anchor for **Vertical** (have it). |
| Three-quarter court sprint | Combine | Top speed and acceleration over 22.9 m | S, A | Anchor for **Speed** (have it: SPEED99 is the record, `src/ratings.js`). |
| Lane agility, shuttle | Combine | Lateral movement and change of direction | A | Anchor for **Quickness** (have it) and **Lateral quickness** (new). |
| Bench press at 185 lb, isometric pull | Combine (older and newer) | Strength | F | Anchor for **Strength** (have it). |
| Shooting drills (spot-up, off the dribble, star, side-mid-side, free throws) | Combine | Make rate in set drills | E | Anchors for the **shooting** ratings. |
| Simple and choice reaction time | Sports-science lab tests [report T.2] | Motor delay | T | Anchor for **Reaction** (new). No league keeps it. |
| Catch-to-release time | Lab studies only (0.6-0.9 s) [report T.2] | Release speed | T | Anchor for **Release quickness** (new). No public NBA spread. |
| Speed and distance per game | NBA tracking (Second Spectrum) [report] | How much he ran, how fast | S, V | **Stat**; a check on Stamina, not a rating. |
| Touches, time of possession, drives, passes, potential assists | NBA tracking | What he did with the ball | C, H | **Stat** and **Tend** measures. |
| Deflections, loose balls recovered, charges drawn, contested shots, screen assists, box-outs | NBA hustle stats [report] | Results of hands, effort and position | mixed | **Stat**; deflections per 36 is the best real anchor for **Steal** (r with steals 0.90 [report T.2]). |
| Defended FG% (rim, overall) against expected | NBA tracking | How shots go when he is the nearest man | mixed | **Stat**; a check on Block and on-ball defence, too noisy to anchor alone (three-point defence has no year-to-year signal, r 0.02 [report T.2]). |
| Play-type efficiency (iso, pick-and-roll, post, spot-up, cut, transition) | Synergy [report] | Points per possession by kind of play | mixed | **Stat** and **Tend** (how often). |
| Assists, steals, blocks, rebounds, turnovers, fouls (box score) | Every league | Counts of results | X | **Stat** only. A box-score count is never a rating here; it is what the ratings, bodies and choices produce. |
| Scouting grades (physical status, skills, IQ, intangibles; 20-80 future value) | Team scouts [report A.1.6] | Opinion | | **Drop** as a driver; the same four layers as ours (body, skill, IQ, character) [report]. |

## Part 2: badges

### 2.1 How each game makes them work

| Game | What a badge is there | How it acts | How it is earned | Source |
|---|---|---|---|---|
| NBA 2K13, 2K14: signature skills | 31 named skills in 2K13 (Posterizer, Deadeye, Interceptor, Pick Pocket, Eraser, Floor General, Closer and more) | Mostly rating boosts in a situation, some with numbers: Floor General +6 to every teammate's offence while he has the ball; Defensive Anchor +6 defence on court; Eraser takes 6 points off a man he blocks for 90 s; One Man Fastbreak (2K14) +6 speed, quickness and handling on an end-to-end break; Tenacious Rebounder up to 50% better at winning box-outs | Given to real players by the ratings team | [2K13-SS][2K14-SS] (fan sites quoting the game) |
| NBA 2K15 to 2K23: badges | Replaced signature skills in 2K15; tiers Bronze, Silver, Gold, Hall of Fame | Effects in words only; no numbers published | Earned by doing the thing in games, gated by attribute minimums | [2K-WIKI]; tiers [report A.1.1] |
| NBA 2K24 | Reworked: 77 skill badges | as above | as above, with "badge regression" (badges lost if not used), which was widely criticised | [DEX-25][2K-WIKI]; criticism in [SK-24] (search result title only, not opened) |
| NBA 2K25 | Cut to 40 badges, two tiers by height, a Legend level above Hall of Fame | 2K's reason: "With fewer Badges, each is more all-encompassing, having a legitimate impact on the court"; narrow badges were merged (Shifty Shooter covers all off-the-dribble shooting) | Progress by using them, never lost; attribute and height requirements shown in the builder; perks (Max +1, Participation, Synergy) | [2K-OFF25] [maker] |
| NBA 2K26 | About 40 badges (Legend kept); "Build by Badges" lets a builder pick badges first and locks the attribute minimums | | Height, weight and wingspan limit attribute maximums and badge tiers | [2K-OFF26] [maker]; list [2K-B26] |
| NBA 2K27 | 53 badges in six groups (finishing 11, shooting 9, playmaking 10, defence 12, rebounding 5, physicals 6), 19 new; Legend badges cannot be picked at creation | Gameplay director Mike Wang: tighter shot spreads reward timing over badge reliance (2K27 update) | as 2K26 | [2K-B27] [fan site]; [DIGG-27] (summary of his post, his numbers not seen) |
| NBA 2K Takeovers (since about 2K19 [memory]) | A meter per category (shooting, finishing, playmaking, defence, rebounding) that fills by playing well; full, it switches on a Takeover Ability that boosts attributes; perks fill it faster, make it last longer, make the boost bigger | A timed boost to attributes | Playing well in a game; drops after mistakes (2K25) | [2K-T27][2K-OFF25] [maker] |
| NBA Live 19: icons and traits | "About ten" traits with three tiers, three trait slots swapped between games; icon styles with Icon Skills, Icon Abilities (Magic Johnson's: teammates shoot better from his passes) and rating boosts | Not described per trait | Played into, tiered | [LIVE] [maker] |
| EA FC: PlayStyles and PlayStyles+ | About 34 named styles in six groups; a "+" version is stronger | Most say what changes in the body or the ball: Intercept "more reach"; Block "more reach"; Jockey "higher sprint-jockey speed, faster jockey-to-sprint"; Quick Step "faster acceleration in an explosive sprint"; Rapid "higher sprint speed while dribbling"; Pinged Pass "faster ground passes"; Long Ball Pass "more accurate, faster, harder to intercept"; Aerial Fortress "higher jumps" | Given to real players; some unlockable in career modes | [FC-PS] [fan site, beta list] |
| EA FC: acceleration types | Explosive, Controlled, Lengthy: the shape of the speed curve, picked from height, agility, strength and acceleration | A body curve, not a chance | Automatic from ratings and height | [report A.1.3, official EA] |
| Madden: Superstar and X-Factor abilities (since Madden 20 [GI-M20, title only]) | Superstar abilities always on; X-Factors switch on in a "zone" earned during a game | Many are "nearly guarantees" or "immune": YAC'Em Up "nearly guarantees breaking the first tackle", Fearless "immune to throw penalties from pressure", Omniscient sees who the person controls before the snap; a few are body-shaped: Human Joystick "faster direction changes", Route Technician "better separation at the last cut", Lurk Artist "jump interceptions in zone" | Given to players | [MAD-SS] [fan site] |
| MLB The Show: quirks | 19 named quirks | Mostly situational boosts: day games, night games, home, road, behind in the game, 9th inning or later; two are body limits: Outlier lets a pitch go past its velocity limit | Given to players | [MLB-Q] [fan site] |
| NHL: X-Factors | Superstar abilities with "unique skills, custom animations and distinct boosts" | Not detailed on EA's page | Given to players | [NHL] [maker] |
| Blood Bowl (board game, and its video games) | Skills such as Catch, Sure Hands, Dodge, Block, Tackle, Strip Ball, Guard | A skill lets a failed dice roll be re-rolled, changes a modifier, or cancels another skill (Tackle cancels Dodge) | Bought with experience points earned in play | [memory: not opened today; only Leap's "−1 less on the agility test" was on the page I opened, GH-BB] |
| Football Manager: player traits | "Preferred moves" (for example, tries killer balls often) | Change what he chooses, not how well | Learned from coaching | [memory] |

**What they share.** Every one is a named thing, tied to one situation, earned or given, and almost every one is described in words only: no game publishes how big a badge's effect is. 2K's and Madden's mostly change a success chance or a rating inside a hidden formula; FC's are the only set that mostly name a body or ball number (reach, sprint speed, acceleration, pass speed, jump height).

### 2.2 What players praised and hated

- **Stacking and must-haves.** Badges at the top tier "feel mandatory" for a role, stacked badges make shots too easy and push everyone to a few meta shots, and players feel the same as each other and less like a simulation [OS-HOF, community forum summary].
- **The grind.** Hours or bought currency to reach the top tier; starting a new player means doing it all again [OS-HOF]. 2K24's badge regression (losing badges you stop using) was criticised [SK-24, title only]; 2K25 made progress never drop [2K-OFF25].
- **A badge that breaks the body.** 2K's own gameplay director called Limitless Range "stupid": "30 foot bombs shouldn't be a regular thing" [DEX-LR].
- **Badges over skill.** 2K27 tightened shot spreads so timing counts more than badges [DIGG-27]; players in replies said high three-point ratings now make little visible difference (community).
- **Fewer, broader badges.** 2K's own reason for cutting 77 to 40 was that each should have "a legitimate impact" [2K-OFF25].
- **"Scripted" feel.** The same complaint CJ makes about "scripted steals" is what players say of Madden's "nearly guarantees" and 2K's hidden boosts (community, broadly; no single source opened today) [my reading].

### 2.3 How a badge would work here, without dice

The player-model report already set four conditions (named effect, earned from measured play, shown when it acts, keys only grow) [report G.8]. CJ decided badges are "discrete perks that change behaviour" [report Q8]. From what the games got wrong, I would add five more [my call]:

1. **One badge, one body number, one situation.** It names the number (a time, a speed, a distance, a spread, a force, a drain) and the situation it applies in ("while a pass is in the air within 3 m of him", "on a jump shot with feet set"). Outside that situation it does nothing.
2. **Never past the body.** A badge moves a number toward the human limit, never beyond it: the same ceilings as ratings (`docs/physical-limits.md`, `ratingCeiling`). An Interceptor's earlier start can never be quicker than a human can react (the visual floor is about 110-130 ms [report T.2]). This is the answer to "faster, higher or luckier than a body could be", and to Limitless Range.
3. **No stacking on one number.** Two badges may not change the same number in the same situation. This is what made 2K's top shooters "too easy".
4. **The same for bots and people.** A bot earns and carries badges by the same rule; a badge never tells a bot something a person cannot see (Madden's Omniscient is the example to avoid).
5. **Priced like a rating.** A badge costs budget by what it is worth in the sim (`tools/rating-value.js`), so a badge is a cheap, narrow alternative to raising a whole rating, not a free extra.

**The kinds of change a badge can make.** Every physical badge is one of these:

| Kind | Changes | Example (names from 2K or FC; the size is not proposed here) |
|---|---|---|
| Earlier | a reaction or read time in one situation | Interceptor: starts for a pass lane sooner after the passer commits |
| Further | a reach or a range in one situation | Glove: hand gets further on a poke at a dribble; FC Intercept "more reach" |
| Faster | a speed or acceleration in one situation | Lightning Launch: first step out of a triple threat; Pace: sprint with the ball |
| Shorter | a duration in one situation | Quick Trigger: shorter dip-to-release; Pogo Stick: shorter time to jump again |
| Truer | a spread in one situation | Set and Fire: smaller release spread with feet set; Break Starter: smaller aim error on outlets |
| Stronger | a force in one situation | Box-out badge: more push when sealing a man under the rim |
| Cheaper | a stamina cost in one situation | Handles for Days: a dribble move drains less |

A badge that cannot be written as one of these rows is not a badge here.

### 2.4 Every 2K27 badge, made physical or dropped

2K27's 53 badges [2K-B27], with the 2K26 badges that 2K27 renamed or dropped at the end. "Physical version" is my call: what the badge would change in a body here. "Owner" says which rating or IQ component already covers most of it, which matters for stacking.

| 2K27 badge (group) | 2K's effect in words | Physical version here | Owner | Verdict |
|---|---|---|---|---|
| Aerial Wizard (fin.) | better alley-oop and putback finishes | smaller placement spread on a catch-and-finish in the air | Layup, Dunk | Keep |
| Float Game (fin.) | better floaters | smaller spread on floaters | Close / short touch | Keep (or the short-touch rating) |
| Ghost Stepper (fin.) | close shots after a shot fake | shorter time from a fake to the shot | Release quickness | Keep |
| Hook Specialist (fin.) | better hooks | smaller spread on hooks | Close / short touch | Merge with Float Game |
| Layup Mixmaster (fin.) | fancy layups | smaller spread on reverse and scoop layups | Layup | Keep, low priority |
| Paint Prodigy (fin.) | "quicker, more efficient scoring in the paint" | shorter gather-to-release in the paint | Release quickness | Keep |
| Physical Finisher (fin.) | finishing through contact | less spread added by contact on a finish | Contact finishing | Keep |
| Post Powerhouse (fin.) | backing down, drop steps | more push while backing down | Strength, post | Keep when post play exists |
| Post Spin Catalyst (fin.) | post spins, less risk of strip | faster spin; ball out of reach for less time | Post, Ball handling | Keep when post play exists |
| Posterizer (fin.) | more likely to dunk on a man | none: whether he dunks over a man is the two bodies | Dunk | **Drop** (a chance) |
| Rise Up (fin.) | more likely to dunk from the paint | shorter take-off from a standstill in the paint | Jump quickness | Keep as rewritten, or Drop |
| Arc Cadence (sh.) | threes on the move | smaller spread on moving threes | Moving catch-and-shoot | Keep |
| Deadeye (sh.) | smaller penalty from a closing defender | less spread added by a hand near the release | Shooting | Keep: the clearest physical badge (2K13's version was the same idea) |
| Limitless Range (sh.) | extends three range | release speed held to a longer distance before the spread grows, inside the strength limit | Three-point | Keep only inside the body limit |
| Mini Marksman (sh.) | better over taller defenders | none: a taller man's hand is higher by geometry; a smaller man may release higher or sooner | Release quickness | **Drop** as written |
| Post Fade Phenom (sh.) | post fades, hop shots | smaller spread on fades | Mid-range | Keep, low priority |
| Quick Trigger (sh.) | no-dip jumpers | shorter catch-to-release | Release quickness | Keep |
| Set and Fire (sh.) | threes with feet fully set | smaller spread when set | Three-point | Keep |
| Smooth Operator (sh.) | mid-range on the move | smaller spread on moving mid-range | Off-dribble shooting | Keep |
| Static Middy (sh.) | stationary mid-range | smaller spread when set at mid-range | Mid-range | Merge with Set and Fire |
| Ankle Assassin (play.) | breaking down defenders | faster dribble moves | Ball handling | Keep; the defender's stumble only from his own momentum |
| Bail Out (play.) | fewer errant passes out of shots and doubles, shot boost from doubles | smaller pass spread when passing out of a jump | Pass accuracy | Keep; the shot boost **Drop** |
| Break Starter (play.) | accurate outlets after a rebound | smaller spread and faster ball on a long outlet within a time of the rebound | Pass accuracy, speed | Keep |
| Dimer (play.) | open shooters shoot better off his passes | ball arrives in the shooter's pocket, on time (smaller spread on passes to a set shooter) | Pass accuracy | Keep rewritten; a boost to the shooter **Drop** |
| Handles for Days (play.) | less energy lost on dribble moves | a move drains less stamina | Stamina | Keep |
| Lightning Launch (play.) | faster launch from the perimeter | more acceleration on the first step with the ball | Acceleration | Keep |
| Pace (play.) | faster ball-handler sprint | more of top speed kept while dribbling | Ball handling | Keep |
| Strong Handle (play.) | chain crossovers longer | less speed lost per move in a chain | Ball handling | Merge with Ankle Assassin |
| Unpluckable (play.) | harder to steal | ball out of reach for less time per bounce | Ball handling | Keep |
| Versatile Visionary (play.) | quicker decisions, alley-oops | for a person: nothing (his own choice); for a bot: decision speed | IQ | **Not a badge**: IQ |
| Ankle Braces (def.) | less likely to be ankle-broken | quicker recovery of the stance after a fake | Reaction, Lateral quickness | Keep |
| Challenger (def.) | better contests on shooters | hand gets higher and sooner on a closeout | Block, Lateral quickness | Keep |
| Glove (def.) | steals and strips | further, faster hand on a poke or a strip | Steal | Keep |
| High-Flying Denier (def.) | faster, better-timed blocks | smaller timing error on a block jump | Block | Keep |
| Immovable Enforcer (def.) | strength against drives at you | more force when a driver runs into a set body | Strength | Keep |
| Interceptor (def.) | more tipped and intercepted passes | earlier start and further hand on a pass in the air near him | Steal, Reaction, IQ anticipation | Keep: CJ's own example |
| Off-Ball Pest (def.) | harder pressure off the ball | quicker reaction to a cut | Reaction | Keep, low priority |
| Paint Patroller (def.) | blocks and contests at the rim | arms straighter and sooner at the rim | Block | Keep |
| Pick Dodger (def.) | through screens | less slowed by contact with a screener | Lateral quickness, Strength | Keep (never a pass-through) |
| Post Lockdown (def.) | post defence, strips | more force holding a post spot | Strength | Keep when post play exists |
| Seatbelt (def.) | body-up defence | more force when bodying a driver | Strength | Merge with Immovable Enforcer |
| Wall-Up (def.) | contests with hands up in the paint | arms up sooner without fouling | Block | Merge with Paint Patroller |
| Boxout Boss (reb.) | box-outs | more push and a wider base when sealing | Box out | Keep |
| Breaker (reb.) | getting through box-outs | more force and quicker step around a seal | Strength, Quickness | Keep |
| Crasher (reb.) | offensive rebounding | for a bot: crash read (IQ); body: nothing new | IQ flight read | **Not a badge**: IQ |
| Possession Closer (reb.) | defensive rebounding | surer hands securing a ball in a crowd | Rebound securing | Keep |
| Sync Snatcher (reb.) | vertical boost on a perfect jump | none: a perfect jump is already his best | Vertical | **Drop** |
| Bruiser (phys.) | drains the other man's energy on contact | contact drains the other man more | Strength, Stamina | Keep only if contact drain is real for everyone; else Drop |
| Brick Wall (phys.) | better against physical drives | more mass held on a screen | Strength | Keep |
| Flash (phys.) | faster off-ball in transition | more acceleration without the ball on a break | Acceleration | Keep, low priority |
| Pogo Stick (phys.) | quicker re-jump | shorter time to jump again | Jump quickness | Keep, or make it the rating |
| Slippery Off-Ball (phys.) | harder to stay in front when getting open | quicker cut | Quickness | Keep, low priority |
| Work Horse (phys.) | faster movement, better loose balls | earlier start on a loose ball | Reaction | Keep |

**2K26 badges not in 2K27's list** [2K-B26]: Shifty Shooter (off-the-dribble jumpers: Keep, as Smooth Operator), Set Shot Specialist (set shots: as Set and Fire), Mini Marksman (as above), On-Ball Menace (harder perimeter defence: Merge with Seatbelt), Rebound Chaser (tracks rebounds from further: IQ), Boxout Beast (as Boxout Boss).

**Count** (from the table): of 53, 43 keep as a body change (3 of them only once post play exists, and 2, Bruiser and Rise Up, only if rewritten), 5 merge into another badge, 3 drop (Posterizer, Mini Marksman, Sync Snatcher), and 2 are IQ, not badges (Versatile Visionary, Crasher). The shot boosts inside Bail Out and Dimer are dropped while the rest of those badges stays. So about 48 of 53 can be written as one body number in one situation; 2K's modern badges are mostly situations a body could own, while the older signature skills, takeovers and other sports' abilities mostly cannot (2.5).

### 2.5 Other games' badges, by kind

| Kind | Examples | Here |
|---|---|---|
| Names a body or ball number | FC Intercept, Block ("more reach"), Quick Step, Rapid, Jockey, Pinged Pass, Long Ball Pass, Aerial Fortress; Madden Human Joystick; Show Outlier (pitch past its velocity limit) | **Keep the idea**; Outlier is the one to refuse, because it breaks the body's limit. |
| Situational rating boost | 2K13 One Man Fastbreak (+6 on a break), Hustle Points, Screen Outlet (+4 shooting after a screen) | **Rewrite** as one body number in that situation, or drop. |
| Teammate aura | 2K13 Floor General, Defensive Anchor; Live's Magic icon ability | **Drop**: no body changes because of who else is on court. |
| Debuff on the opponent | 2K13 Eraser (−6 for 90 s), Lockdown Defender (cancels the man's skill) | **Drop**: a blocked man is not worse afterwards. |
| Mood, crowd, clock, score | 2K Closer, Microwave, Anti-Freeze, Heat Retention; Show day, night, home, road, Rally Monkey, Fighter; FM Important Matches | **Drop**: nothing in a body knows the score. |
| Timed meter | 2K Takeovers; Madden X-Factor zones | **Drop**: a meter that makes a body better for playing well is rubber-banding the other way. |
| "Nearly guarantees", "immune" | Madden YAC'Em Up, Tank, Fearless, Gutsy Scrambler, Post Up | **Drop**: an outcome fixed in advance. |
| Referee bias | 2K13 Charge Card ("calls go their way") | **Drop**. |
| Re-roll a failed roll | Blood Bowl Catch, Sure Hands, Dodge [memory] | **Drop as dice**; the honest idea under it (a skilled catcher fails less) is a rating here. |
| Choice or habit | FM traits; 2K tendencies | **Tend**, not a badge. |

### 2.6 What cannot be made physical

A stat or badge that is luck, mood, a crowd, the score, the clock, a teammate's presence, a referee, or the defender's "fear" has no body to act through. Every one of those is **Drop**: clutch and big-match ratings, consistency, intangibles and leadership in play, teammate auras, opponent debuffs, takeover meters, X-Factor zones, "more likely to" badges (Posterizer), and "nearly guarantees" or "immune" abilities. If CJ ever wants one of them, it needs a dice roll and should be called that (the rule in "The I briefs, together").

## Part 3: the short list

Grouped as I6's brief groups the skills (passing and catching, the ball against a defender, shots and contests, rebounds), with the body and movement first. **Every row is a body number** (the kind in brackets); what 50, 75 and 99 are in a body is I6's job, and the report's T.2 already gives real ranges for most. Status against today: **have**, **new**, **re-cut** (have it, but it changes what it does).

| Group | Rating | Body kind | Status | Where it came from in Part 1 |
|---|---|---|---|---|
| Body (measured, not rated) | Height, wingspan, weight, **hand size** | D, mass | have; hand size new | 1.1 |
| Movement | Speed | S | have | 1.2 |
| | Quickness (acceleration, braking, cuts) | A | have | 1.2 (change of direction merged in) |
| | **Lateral quickness** (the slide) | S, A | new (taken out of Perimeter defence) | 1.2, 1.7 |
| | Vertical | S | have | 1.2 |
| | **Jump quickness** (to the air, and again) | T | new | 1.2 (2K's Pogo Stick) |
| | Strength | F | have | 1.2 (balance merged in) |
| | **Reaction** | T | new | 1.2 |
| | **Stamina** | V | new (today one bar for all) | 1.2 |
| Shots | Three-point (range inside it) | T, E | have | 1.3 |
| | Mid-range | T, E | have | 1.3 |
| | Free throw | E | have | 1.3 |
| | **Release quickness** | T | new | 1.3 |
| | **Off-dribble shooting**, **moving catch-and-shoot** | E, T | new (CJ decided the split, 16 Dec) | 1.3; build after the set shots prove a gap |
| Finishing | Layup | E | re-cut (split from Close) | 1.4 |
| | **Short touch** (floaters, hooks) | E | new (split from Close) | 1.4 |
| | Dunking | E | have | 1.4 |
| | **Contact finishing** | E, F | new | 1.4 |
| The ball against a defender | Ball handling (moves, speed kept, security) | S, T, E | re-cut (security folded in) | 1.5 |
| Passing and catching | **Pass accuracy** | E | new | 1.6 |
| | **Pass speed** (power, release) | S, T | new | 1.6 |
| | **Hands** (ready time, catch width, securing in a crowd) | T, D, E | new | 1.6, 1.9 (rebound securing merged in) |
| Defence | On-ball defence (stance, hips) | T, E | re-cut (from Perimeter defence) | 1.7 |
| | **Steal** (hand speed and reach) | S, D, E | new as a rating (today a slider) | 1.7 |
| | Block (jump and hand timing at the ball) | T, E | re-cut (read time to IQ or Reaction) | 1.8 |
| Rebounds | **Box out** | F, D | new (Rebounding re-cut: the rest is IQ, hands and body) | 1.9 |
| Later, when the game has them | Off hand, post moves, screening | E, T, F | wait | 1.5, 1.7 |

**Count:** 26 ratings now plus 4 body inputs, and 3 later. Today: 13 ratings plus 3 body inputs (`src/ratings.js`). The December player-model research proposed 38 ratings plus 6 body inputs [report T.1]; the difference is merges I make where one body number covers two of its rows (change of direction, the three handling ratings, pass range, screen navigation, post defence, rim contest, rebound securing, shot range), durability dropped (no injuries), three deferred, and pass speed added.

**Not ratings, by layer:** reading and choosing (shot IQ, vision, pass perception, help defence, anticipation, decisions, awareness) are **IQ**, which has 22 components today. How often he does a thing (shoot, drive, gamble for steals, crash, take charges, foul) are **tendencies**. Temperament and career (consistency, clutch, leadership, ego) are **personality** or **dropped**. Results (assists, steals, deflections, rebounds, contested shots) are **stats**.

**Rebounding, one plain line for CJ:** there would be no "Rebounding" rating. Who gets a rebound would come from reading the miss (IQ), getting there (speed and jump), holding a spot (box out and strength) and catching it in a crowd (hands). That is the one change to today's list a player would notice most [my call].

### What it costs to have many against few

- **Pricing time.** Every rating is priced by playing games with it moved down and up on the same seeds (`docs/rating-budget.md`). Today's set at 200 games is "about 3 hours on 4 cores"; 48 games leave about ±0.04 points a possession of noise, and body and athletic ratings were "too noisy to read from 48 games" and are priced by judgement [rating-budget.md]. Twice the ratings is about twice the hours for one re-price [inferred from the method: two runs per rating]. Each badge adds the same again.
- **Pairs.** 50 separate effects can be measured from a large random pool, but the ~1,225 pairs between 50 fields cannot without far more games, and rare combinations barely occur [report's blind review, row 10]. More ratings mean more pairs that only show up together (a tall man with fast hands), which is where "a stat that does nothing" or one that does too much hides.
- **Ceilings.** Each new rating needs its own body ceiling by height (`docs/physical-limits.md`), and the report lists no source yet for hands, off hand, pass range, moving catch-and-shoot or repeat jumps [report T.2 gaps]. A rating without a ceiling is the "faster, higher than a body" risk.
- **What a player can follow.** 2K cut its badges from 77 to 40 so "each is more all-encompassing" [2K-OFF25]; BBGM removed its steal and block ratings to keep the count down [BBGM-18]; FM shows 36 attributes but on a 1-20 scale and prices four of them at zero [report A.1.2]. Few ratings make each one vague (2K's single Steal covers both pokes and lanes); many make players unsure which one matters. The test I would use: every rating must change one body number you can see on screen, and must move its own measure in the sim and nothing else, as the IQ components already must (`docs/iq-spec.md`, rules 1-3) [my call].
- **Badges against ratings.** Every badge sits on a rating's number in one situation, so a badge and its rating stack by design. The no-stacking rule (2.3, point 3) and pricing badges in the same budget keep it in hand; without them, 2K's "must-have top tier badge" problem follows [OS-HOF].
- **The same for people and bots.** More ratings are no harder here: bots and people read the same body. Badges are harder: a bot must earn them by the same counted events, or be given them by the same rule as a build.

**What CJ must balance, in his words:** how many numbers he is willing to explain on a player card; whether a new rating moves something he can see; and whether badges are a cheaper way to give a player a speciality than a whole rating. My recommendation: add the passing and catching three (pass accuracy, pass speed, hands), steal and reaction first, because the passing day needs them; then the splits, one at a time, each only after the sim shows the two halves differ.

## What is done, what is left

**Done:** the catalogue (Part 1, about 105 rows across 10 games and the real measures), the badge section (Part 2, every 2K27 badge and every other game's kind), and the short list with its costs (Part 3).

**Left, and why:**
- **Hoop Land:** nothing found beyond six "strengths" on one guide page; no ratings list, badges or engine details. Someone with the game could read its player screen.
- **NBA Live's traits** are not named on EA's page; a fan wiki might list them. Not looked for further.
- **Effect sizes of any badge in any game:** none published, by maker or fan site. Only 2K13's signature skills carry numbers (+6, −6, up to 50%), from a fan site.
- **2K's hidden ratings** (Pass Perception, Help Defense IQ, Hands, Intangibles, consistency): no published definitions found; only Shot IQ is confirmed by a 2K ratings maker.
- **Blood Bowl and FM traits** are from memory, not opened today.
- **Nothing was run.** The verdicts "merge if the sim shows no difference" are tests to run, not results.

## Sources

Opened on 21 Dec 2026 unless marked. Kind in brackets.

- **[2K-OFF25]** NBA 2K25 Courtside Report, MyPLAYER and MyCAREER [maker]: https://nba.2k.com/2k25/it-IT/courtside-report/myplayer-and-mycareer
- **[2K-OFF26]** NBA 2K26 game guide, MyPLAYER Builder [maker]: https://nba.2k.com/2k26/game-guide/myplayer-builder/
- **[2K-T27]** NBA 2K27, Gameplay: Takeovers guide [maker]: https://nba.2k.com/2k27/learn-2k/gameplay-takeover/
- **[2K-A26]** NBA 2K26 attributes [fan site]: https://hoopsgamers.com/nba-2k26-attributes (redirected from nba2kw.com)
- **[2K-B26]** NBA 2K26 badge descriptions [fan site; the page mixes 2K25 and 2K26 labels]: https://www.nba2klab.com/badge-descriptions-2k25
- **[2K-B27]** NBA 2K27 badge descriptions [fan site]: https://hoopsgamers.com/nba-2k-badge-descriptions (redirected from nba2kw.com)
- **[2K-WIKI]** NBA 2K Wiki, MyCAREER/Badges [fan wiki, "under construction"]: https://nba2k.fandom.com/wiki/MyCAREER/Badges
- **[DEX-25]** Dexerto, all badges in NBA 2K25 [press]: https://dexerto.com/nba-2k/all-badges-in-nba-2k25-full-list-how-progression-works-2856379
- **[DEX-LR]** Dexerto, NBA 2K24 dev on Limitless Range (Mike Wang on stream) [press quoting maker]: https://dexerto.com/nba-2k/nba-2k24-dev-explains-why-stupid-limitless-range-needed-to-change-2344687
- **[DIGG-27]** Digg summary of the 2K27 update post on timing over badges [press summary; the post itself not seen]: https://digg.com/gaming/hf46cvwc
- **[OS-HOF]** Operation Sports, "Do HOF badges and badge stacking need to go" [community]: https://www.operationsports.com/it-came-from-the-forums-do-hof-badges-and-badge-stacking-need-to-go-in-nba-2k
- **[SK-24]** Sportskeeda on 2K24 badge regression criticism [press; search result title only, not opened]: https://www.sportskeeda.com/basketball/news-why-nba-2k24-badge-regression-facing-criticism-reasons-behind-massive-outrage-explored
- **[MS]** Grantland, Q&A with Mike Stauffer on NBA 2K ratings [maker interviewed]: https://grantland.com/hollywood-prospectus/qa-mike-stauffer-on-coming-up-with-nba-2k-player-ratings/
- **[2K13-SS]** Sportskeeda, NBA 2K13's 31 signature skills [fan site]: https://www.sportskeeda.com/basketball/nba-2k13-all-31-signature-skills-explained
- **[2K14-SS]** Bleacher Report, NBA 2K14 signature skills [press]: https://bleacherreport.com/articles/1790648-nba-2k14-breaking-down-signature-skills-for-elite-players-and-specialists
- **2K12 tendencies thread** Operation Sports forum [community]: https://forums.operationsports.com/forums/nba-2k-last-gen/548486-nba-2k12-tendency-rating-etc-definition-thread.html
- **OS thread on 2K20 ratings** ("badges now affect Overall") [community]: https://forums.operationsports.com/forums/forum/basketball/nba-2k-basketball/890045-nba-2k20-player-rating-edit-guide?p=23961475
- **[LIVE]** EA, NBA Live icon system and playstyles [maker]: https://www.ea.com/news/feature-icon-system-playstyles
- **[BBGM-SRC]** Basketball GM source, `ovr.basketball.ts` [maker, code]: https://raw.githubusercontent.com/zengm-games/zengm/master/src/worker/core/player/ovr.basketball.ts
- **[BBGM-18]** ZenGM blog, player ratings and development beta (2018) [maker]: https://zengm.com/blog/2018/02/player-ratings-and-development-beta/
- **[HD]** WhatIfSports Hoops Dynasty player's guide [maker]: https://www.whatifsports.com/hd/help/guide.aspx
- **[HL]** Hoop Land tips [fan site]: https://hooplandgames.com/a/hoop-land-tips/
- **[SW]** SI Swoops, "The SCOUTing Report: Attribute Breakdown" [maker's blog, mostly speculation by its own account]: https://medium.com/@SI_Swoops/the-scouting-report-attribute-breakdown-13098e066f6e
- **[FM-A]** FMInside, FM player attributes [fan site]: https://fminside.net/football-manager-player-attributes
- **[FM-H]** Sortitoutsi, FM26 hidden attributes [fan site]: https://sortitoutsi.net/content/74854/fm26-hidden-attributes-explained
- **[FC-PS]** FIFPlay, FC 26 PlayStyles [fan site, beta list]: https://www.fifplay.com/fc-26-playstyles/
- **[MAD-A]** Madden wiki, attributes [fan wiki]: https://madden.fandom.com/wiki/Attributes
- **[MAD-SS]** Destructoid, all superstar abilities in Madden 26 [press]: https://www.destructoid.com/all-superstar-abilities-in-madden-26-and-how-they-work/
- **[GI-M20]** Game Informer, the Madden 20 X-Factors and Superstars guide [press; search result title only]: https://gameinformer.com/guide/the-sports-desk/2019/08/05/the-madden-20-x-factors-superstars-guide
- **[NHL]** EA Help, NHL attributes guide (the page now shows NHL 27) [maker]: https://help.ea.com/en/articles/nhl/nhl-26/nhl-attributes-guide/
- **[MLB-Q]** Operation Sports, all MLB The Show 26 quirks [press]: https://www.operationsports.com/all-mlb-the-show-26-quirks-explained
- **[GH-BB]** Goonhammer, Blood Bowl 2020: what's new [press]: https://goonhammer.com/blood-bowl-2020-whats-new-with-the-new-edition
- **[report]** `docs/research/gamemodes/player-model-report.md` on main at 15955a0 (16 Dec 2026), sections A.1, T.1, T.2, G.8, Q, E and the stats catalogue, with their own sources. I did not re-open those.
- **Game code and docs** at 15955a0: `src/ratings.js`, `src/defender.js`, `src/pdefense.js`, `src/stance.js`, `src/tuning.js`, `src/panel.js`, `src/fatigue.js`, `docs/design-principles.md`, `docs/rating-budget.md`, `docs/iq-spec.md`, `docs/physical-limits.md` (named only), `mediator/TASKS.md`.
