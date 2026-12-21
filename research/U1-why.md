# U1: Showing a player why it happened

1. Today a jump shot or layup in ZBall is decided by a hidden dice roll, and the game shows that roll's odds as a per cent beside the shooter; in 4 bot games, 10 of 67 perfectly timed (green) shots missed, and 28 of 57 badly timed ones went in, with nothing on screen a player could point to.
2. Games that players trust show the cause before or as it happens (Into the Breach shows every enemy attack before you move; NBA 2K now says "green or miss" for shot timing); games that show odds and then roll (XCOM, Civilization) drew lasting anger, and Civilization quietly bent its odds to calm it.
3. ZBall already records everything needed for an exact replay of the last 2 minutes, and already writes a plain-words reason for most shots and pokes, but the player sees neither in play: the reasons stay in the L log and the replay only runs in the tools.
4. Players find feedback clutter or patronising when it grades them on a rule they cannot see (2K's teammate grade) or is a cone/aid that is hard to use (Madden's vision cone, often turned off); a lab finding says feedback after every try can help in practice and hurt what sticks.
5. Four ways it could be done here are at the end: a short "why" card after each shot or poke, an instant replay with slow motion in your own games, a reach shadow on passes while aiming, and a readable list of plays on pause.

---

## 1. What ZBall already has (read in the code, copy at `work/U1/game`, 21 Dec)

- **Shot meter** (`src/shooting.js` 99-197): a bar beside the shooter's feet fills while the right stick is held, the green band drawn on it. The green narrows with a low range rating and shrinks live as a defender closes out (`shooterRelease`, 103-114). After release the bar stays 0.7 s, green on a green, orange otherwise (149, 197).
- **Shot call-out** (`src/shooting.js` 155-184): from release to 1.8 s after the result, beside the shooter: the make chance in per cent (green at 60% and up, red under 35%, amber between; sliders `callHigh`/`callLow`, `src/tuning.js` 286-287), the timing word (Green / Early / Late), short reasons ("contest 0.47", "deep", "drift", rating), then MAKE / MISS / BLOCKED / STUFFED. A layup says "Layup"; a dunk shows no chance, only "cm short" and the contest (`src/finishing.js` 560, 575).
- **The jump shot and the layup are decided by a roll.** With `shotStats` on (default, `src/tuning.js` 177) the make chance is worked out, `Math.random()` is drawn, and the aim is then picked from a measured map so the real flight does what was rolled (`src/shooting.js` 260-271; layups `src/finishing.js` 541). Dunks are not rolled (`dunkPhysics` 1, `src/tuning.js` 251; `docs/DECISIONS.md` line 145, CJ 17 Dec: "at no point in the calculation does it say 'this is going in'"). So the call-out's per cent is the size of the die, shown on screen. This pulls against the standing rules ("no dice where a body can decide"; design principle 1 says "Misses come from the shot grade, not from noise in the physics", which the roll keeps only in its flight). Flagged, not judged: the choice is CJ's. The archived body-gates task (`mediator/TASKS-archive.md` ~972-990) already names this.
- **Session log** (L; design principle 8): plain-words lines for every shot and poke. Examples from a run (below): "Meter released at 82% (0.49 s), green 76-84%: GREEN ... contest 0.50", then "Chance (three from 7.3 m): open green 95%, contest 0.50 -2.77 = 54% | roll 0.68: MISS". A player's poke logs why it whiffed: "ball is on your left (N m)", "ball N m from your hand, reach N m" (the format in the code; I did not trigger a person's poke), "the handler's body is between your hand and the ball" (`src/pdefense.js` 90-95). On screen a poke only gets a toast, "Poke missed" or "Poke: they held on" (95, 106); the reason stays in the log.
- **Automatic poke** (bots, and the default defender): logged as "Poke: the dribble stayed within 0.80 m for 258 ms (closest 0.43 m) -> knocked loose" (run below, seed 1, t 1.87 s). That is a clock and a distance, with no hand shown reaching the ball; design principle 2 says so ("still takes it on a clock, without a hand on it, until M155"). A "why" shown today would have to say "he was close for a quarter second".
- **Live stats** (`src/live.js`, `docs/stats.md`): on by default only when watching bots; every shot with its chance, contest, timing grade and result; expected points against points; the ball-handler bot's intent in a bubble over its head ("Driving, lane open").
- **Director's camera** (`src/dircam.js` 1-12): only while watching bots, not in a game you play, not online. Free camera, seven views, freeze, one step, slow motion down to 1/8. Forward only: no rewind.
- **Bug log** (`docs/bug-log.md`, `src/buglog.js`): the last 120 s of game time is always recorded, with every input and every random draw, and replays to within 1 cm, but only in the tools (headless sim or headless Chromium). Nothing in `src/` plays it back to the player (searched replay/rewind/instant: only the recorder).
- **Stats dashboard** (`docs/stats.md`): after the game, every shot with timing grade, meter position, contest, defender distance, the model's chance and the result; FG% by timing and by contest.
- **Passes:** nothing is drawn before a throw (searched `src/passing.js`, `src/fx.js` for preview, lane, ghost, arrow, indicator: nothing). `src/intercept.js` already works out who reaches a loose ball first and when (logged in the form "goes for it, there in N s (opponent N s)", `src/bot.js` 488).

### What a player sees on a shot today: counted, not watched
Command: `node work/U1/out/why/shotlog.js work/U1/game 2 1-4` (2v2 bots, full court, 10-minute games, seeds 1-4, default settings; output `work/U1/out/why/run2v2.json`). I paired each rolled shot with its meter line. Bots only; I did not play with a pad, and I did not look at the screen, so this says what the call-out would read, not how it feels.

| Meter | Made | Missed |
|---|---|---|
| Green | 57 | 10 (15%) |
| Early or late | 28 (49%) | 29 |

124 rolled shots in all. Green misses read on screen as, for example, "78% · Green · contest 0.30 ... MISS" (seed 3, 51.4 s: a three from 7.2 m, roll 0.89). I printed six of the ten: three were deep threes (9.5 to 13.8 m) at 1 to 10%, which a player would understand; the other three were at 54 to 78% with a 0.30 to 0.66 contest. Not checked: layups' own lines, 5v5, a person's shots, and dunks (not rolled).

## 2. How other games show "why", and how players took it

**Shot feedback in basketball games (NBA 2K).**
- 2K's after-shot text grades the release on a seven-step scale (Very Early, Early, Slightly Early, Excellent, Slightly Late, Late, Very Late) and, as separate toggles, how covered the shot was, distance and timing (Sportskeeda 2K22 guide; Destructoid and Dotesports 2K25 guides; fan guides, not 2K documents). 2K27 guides say it now splits timing (early/late) from tempo (fast/slow) (games.gg). Source: guides, n/a counts.
- The long-running complaint was a shot marked "Excellent" that still missed: players read that as dice. 2K's answer was to remove the roll on the green: NBA 2K26's official gameplay page says "Green or Miss" shot timing is universal, and on higher difficulties only excellently timed shots go in (nba.2k.com, 2K26 Courtside Report). The same page says early, late, slow and fast releases now look different in the shooter's upper body: the cause is shown in the body, not only in text.
- The other side: commentators on NBA-Live.com argue green-or-miss makes a near-miss always fail and a low-rated shooter with no green hopeless (opinion pieces, MTO column; I could not open the pages, only search summaries).

**Hidden odds that made players angry.**
- Civilization Revolution showed both sides' strength before a battle. Sid Meier (GDC 2010 keynote, reported by Shacknews 15 Mar 2010) said testers expected to win at 3-to-1 although they lost 25% of the time, and felt 20-to-10 was stronger than 2-to-1; the team changed the maths so players won more than shown and made earlier losses lift later odds. Source: the designer's own account; how many testers: none given.
- XCOM 2 shows a hit per cent; the "95% miss" is a lasting meme. Players dug out a hidden bonus after consecutive misses on high-chance shots, larger on easier settings (player write-ups on Giant Bomb, Pavonis forum, mod config; no Firaxis statement found). Both cases: a shown number plus a roll, then a secret fix for the anger the roll caused.

**Showing the cause before the act.**
- Into the Breach (Subset Games) shows every enemy attack, and its tiles, before the player moves; attacks always hit. Justin Ma (Game Developer, "Road to the IGF", 23 Feb 2018): they wanted less randomness than FTL, so that "every death felt like your own fault", and when you lose the game should make clear how and why. Source: the developers' words; no player numbers.
- A pass-lane or interception-risk readout before the throw in a sports game: none found (searched Madden, NHL, PES, FIFA/FC). The nearest: Madden 18's target passing, a marker you move to where the ball will go (Game Informer, M. Kato, 16 Aug 2017): he liked placing the ball away from defenders; it was hard to learn, demanded attention while reading the rush, and the QB cannot move while aiming.

**Clutter and patronising feedback.**
- Madden 06's QB vision cone (a lit cone showing what the quarterback sees; throws outside it lose accuracy): split the community, often turned off; with it off the game "plays like Madden 05" (Wikipedia; StrategyWiki calls it controversial; Game Informer 2017 defends it). It was a rule shown as a picture, and it took over the screen.
- NBA 2K MyCareer's teammate grade (pop-up letter grades such as "bad shot selection"): years of complaints that it feels arbitrary and punishes reasonable shots (GameSpot user reviews 2K10, 2K14; NBA-Live.com column on 2K23; fan guides). Players reject a judgement whose rule they cannot see.
- Motor learning: Winstein & Schmidt (1990, J. Exp. Psych.: Learning, Memory and Cognition 16) found feedback after 50% of tries gave better retention than after 100%, though not better practice scores; later studies are mixed (Frontiers review 2020; I read summaries, not the paper). University students in a lab; small groups. A hint that a "why" after every single shot is not automatically better.

**Replays and post-mortems.**
- League of Legends' death recap: on since early seasons; Riot rebuilt it in 2019 (patch 9.14) because the old one was unreliable and a joke, aiming for information players "can trust": damage by type, fight length, time crowd-controlled (Riot "Ask Riot" and press, 2019). A wrong "why" is worse than none.
- Rocket League: players review saved replays from their own, a teammate's and the opponent's view (Dignitas guide). A 2015 Kotaku report shows a replay after a network error that showed a goal that did not happen: a replay that disagrees with the game destroys trust. ZBall's bug-log replay holds to 1 cm, so it would show what really happened.
- Fighting games (Street Fighter 6): training mode has a frame meter (on/off in display settings) and the game names a "Punish Counter" on screen when you hit someone during their recovery (guides; exact wording not confirmed). Detail is kept to training; matches get one word.

## 3. Ways it could be done in ZBall (the brief asks for three or four)

**A. A short "why" card after each shot or poke.** What a player sees: where the call-out is now, one or two plain causes in the body's terms, e.g. "Green, 40 ms early hand · defender's hand 0.6 m from the ball" or "Poke: his body was between your hand and the ball". What it needs: the reasons the log already writes (`gradeMeter`, `pdefContact`) turned into short phrases; the contest given as distance and hand height rather than "contest 0.47". It only rings true if the outcome comes from the body: while jump shots are rolled, the honest card for a green miss says "the dice", which is exactly what CJ dislikes. That choice (keep the roll, or let the physics decide as for dunks) comes first and is CJ's. Pulls also against principle 2 for the automatic poke, whose true reason is a timer.

**B. Instant replay with slow motion, in your own games.** What a player sees: after a miss or a steal, a button (e.g. Touchpad or pause menu) plays the last few seconds again, with the director's camera's views, freeze, one step and 1/8 speed, from any angle, then back to the game. What it needs: playing the bug log's frames back inside the game (today only the tools do it), the director's camera allowed during that playback, and the game resumed from the saved state. Cheapest in trust: it shows bodies and ball, not numbers, and it is exact.

**C. A reach shadow on passes while aiming.** What a player sees: while the pass button is held, a faint shading along the ball's path where a defender's hand could get to it in time; nothing when the button is up. What it needs: the pass's planned flight (already solved before release) and each defender's reach and the time he needs to get there (as `src/intercept.js` does for loose balls). Same for people and bots: the bots would read the same thing. A slider, can be 0. Risk: Madden's cone shows a picture of a rule can crowd the screen; nothing like it found in a sports game to learn from.

**D. A readable play list on pause.** What a player sees: in the pause menu, the last few plays as one line each, in plain words: "0:42 your three: green, 0.5 m from the defender's hand, rim front, miss"; "0:51 stolen: his hand reached the ball on your right side, 0.4 m". Select a line to replay it (with B). What it needs: the session log's existing lines grouped by play and shortened; read only, no grading of choices (2K's grade shows what players reject).

## 4. Not checked, and limits
- I did not play with a pad or look at the game on screen; all game findings are from code and counted log lines.
- Several web pages refused to load (NBA-Live.com, Dotesports, Rocket League patch notes); those points come from search summaries and are marked as such above.
- No survey numbers on how many players turn feedback off were found in any game.
- Script: `work/U1/out/why/shotlog.js`; output `work/U1/out/why/run2v2.json`.

## Sources
- nba.2k.com/2k26/courtside-report/gameplay/ (2K26 green or miss)
- sportskeeda.com/basketball/how-shoot-better-nba-2k22; destructoid.com/how-to-turn-on-shot-feedback-in-nba-2k25/; games.gg/nba-2k27/guides/nba-2k27-shooting-guide/
- nba-live.com/mto-dichotomy-of-modern-shooting-mechanics/ (search summary only)
- shacknews.com/article/62807/sid-meier-and-rob-pardo (Meier, GDC 2010)
- giantbomb.com/profile/mirado/blog/xcom-2-is-un-fair/112632/ ; pavonisinteractive.com forum (XCOM 2 hidden bonus, player-reported)
- gamedeveloper.com/game-platforms/road-to-the-igf-subset-games-i-into-the-breach-i- (Into the Breach)
- gameinformer.com/b/features/archive/2017/08/16/a-madden-18-target-passing-clinic.aspx
- en.wikipedia.org/wiki/Madden_NFL_06; strategywiki.org/wiki/Madden_NFL_06/Passing_Game; gameinformer.com Sports Desk 2017 (vision cone)
- nba-live.com/monday-tip-off-fixing-nba-2k-grading-logic/; GameSpot user reviews NBA 2K10, 2K14 (teammate grade)
- Winstein & Schmidt 1990 via pmc.ncbi.nlm.nih.gov/articles/PMC7205416 and frontiersin.org fpsyg.2020.00846
- nexus.leagueoflegends.com/en-au/2019/07/ask-riot-death-recap ; comicbook.com (death recap update)
- dignitas.gg/articles/how-to-use-rocket-league-replays-like-a-pro ; kotaku.com/instant-replay-magically-undoes-rocket-league-goal-1723399815
- ghacks.net/2023/06/07/street-fighter-6-frame-data-system/ ; twinfinite.net punish counter guide
