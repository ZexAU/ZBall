# N1: Four people online in one game

1. Four people in one game already runs today with the host's game as the only real one: I played a 2v2 lobby with the host and three guests, and the host sent each guest about 0.6 Mbit a second.
2. A guest sees his own player answer about 70 ms plus the round trip late. On a 100 ms connection that is about 180 ms (measured). The host feels no delay at all.
3. The studies say sports games stay playable up to about half a second. They are old and small. Studies of gamepad aiming and of shooters find harm from 40 to 100 ms, so a guest will feel quick moves like pokes and crossovers arrive late.
4. A guest's own feet can be made to answer at once by letting his PC guess them. Every studied game pays for that with jumps when a guess is wrong, and the ball, which every hand can touch, is where the jumps show.
5. Full rollback (every PC runs the whole game) is by far the biggest job. The game would have to come out bit for bit the same in Firefox and Chrome, which it does not today, and its whole-game save would have to be about ten times faster than the one it has.

Brief N1. Researcher's report, 21 Dec 2026, on the game folder unpacked from ZBall-code-15955a0. Scripts are in `out/online/` (listed at the end). All timings are from one Windows PC (CJ's machine, the folder above) unless a source is named.

---

## 0. What I did and did not do

- **Read:** `docs/online.md`, `src/net.js`, `src/lobby.js`, `src/bugstate.js`, `docs/headless-sim.md` (determinism, the 5v5 list), `tools/winmath.js`, `docs/bug-log.md`, `docs/design-principles.md`, `tools/lobby-test.js`, `tools/snapshot-check.js`.
- **Measured** in the headless game (Node) and in headless Chrome. There was no real network: two to four browser tabs or windows were linked by the fake PeerJS from `tools/lobby-test.js`, and one script added a fixed delay to every message.
- **Sources** were gathered by web search, mostly by a helper agent. Its status labels are kept: *opened* (read in full), *summary* (a third-party write-up, abstract or search snippet), *not opened*. The GDC talks themselves (Rocket League, Mortal Kombat, Overwatch, Halo) could not be opened, so only summaries of them were used.
- **Not checked:**
  - a real internet link between two PCs;
  - packet loss;
  - what a person feels: I counted only and watched no game;
  - Firefox (all browser runs were Chrome);
  - the screen's own delay;
  - 5v5 online, which the game does not have (section 1).

## 1. What the game does today (read in the code)

- **The host decides everything.** Each guest sends its pad, and the host sends every guest the same snapshot. The send loop is `src/net.js:251`: one link per guest, so this is a star, host to each. The guest steps no physics and blends between the last two snapshots (`src/net.js:514`).
- **A lobby for up to four already exists** (`src/lobby.js`).
  - 1v1 has 2 seats and 2v2 has 4. Bots take every seat nobody takes, and a late joiner takes over a bot.
  - Public lobbies sit on 12 fixed PeerJS ids, `zball-lobby-1` to `-12`.
  - In my test the host and three guests started a 2v2, and the host's player list read `home1:pad away1:remote home2:remote away2:remote` (wire4.js, 3 guests).
  - So the lobby the brief calls "the next step" is in this code already. Its menu entry points are still waiting on the menu spec (`docs/online.md`, Lobbies).
- **5v5 is not online.** The snapshot carries four roles and one help state. `docs/headless-sim.md:545` estimates that a 5v5 snapshot would be about 2.5 times bigger.
- **The connection:**
  - It goes through PeerJS's free public broker, with STUN servers from Google and Twilio and no TURN relay (`src/net.js:33`, `docs/online.md`).
  - The channel is reliable and ordered: `reliable: true, serialization: 'json'` (`src/net.js:304`). A lost packet therefore holds up every later snapshot until it is sent again (section 4).
- **One thing is already timed on the guest's own PC: the shot meter.** The guest times his own hold and sends the hold time, and the host grades with it (`src/net.js:92`, `:100`). This is the only part of the game where the guest does not wait for the host.

## 2. Measured: how big, how often, what each person adds

### 2a. Snapshot size

Node, the game's own snapshot built exactly as `netHostTick` builds it, every 4th physics step (30 a second), bot games, 2 minutes of game time each, 3,600 snapshots per run (`measure.js`):

| Game | Seed | Mean | Median | 95th pct | With settings attached (count) |
|---|---|---|---|---|---|
| 2v2 | 1 | 4,778 B | 4,792 B | 5,525 B | 16,729 B (36 of 3,600) |
| 2v2 | 2 | 4,676 B | 4,750 B | 5,558 B | 16,657 B (34) |
| 1v1 | 1 | 3,731 B | 3,789 B | 4,379 B | 15,541 B (24) |

- **What fills a 2v2 snapshot** (average bytes, seed 1):
  - the guard's state 1,332;
  - the ball handler 608;
  - ball control 578;
  - the off-ball man 554;
  - the help defender 461;
  - stance 169;
  - ball position 133.
- Nearly all of it is the state objects the drawing reads, not positions.
- **Squeezed** (`deflate.js`, 1,800 snapshots, 2v2): the mean JSON snapshot of 4,595 B deflates to 2,183 B on its own, and to 675 B when compressed against the snapshot before it. This only shows how much repeats from one snapshot to the next. It is not a proposal.
- **In Chrome** the snapshots were 3,538 to 3,794 B on average, with a largest of about 17 KB (wire4.js, 20 s each). They come out smaller than in Node because these are different moments of different games.

### 2b. How many a second

- **Fewer than the code intends.** The comment says 30 a second, but in Chrome at 60 frames a second the host sent **22 a second**. On the guest, the median gap between snapshots was 49.6 ms and the 95th percentile 51.3 ms (440 snapshots, 20 s; wire4.js).
- **Why:** `netHostTick` sets its timer back to zero after each send instead of carrying the remainder (`src/net.js:415`). At 60 frames a second a gap of exactly two frames often falls just short of 1/30 s, so many gaps become three frames.
- **Guess:** on CJ's 144 Hz screen the rate would come closer to 30. Not measured.

### 2c. What each guest adds

Chrome, 2v2 lobby, host plus 1, 2 or 3 guests, 20 s each, host tab in front:

| Guests | Snapshots sent a second (all guests) | Host upload, total | Per guest |
|---|---|---|---|
| 1 | 22 | 0.67 Mbit/s | 0.67 |
| 2 | 44 | 1.29 Mbit/s | 0.65 |
| 3 | 66 | 1.87 Mbit/s | 0.62 |

- **Upload grows in a straight line with each guest**, because every guest gets the full snapshot.
- **At the intended 30 a second**, with the Node size of 4.7 KB, that would be about **1.1 Mbit/s per guest, about 3.4 Mbit/s for three**. This is arithmetic, not measured.
- **Guest to host:**
  - A pad message is 104 B in Chrome. At 60 a second that is about 50 kbit/s per guest, so the host downloads about 150 kbit/s for three. This is arithmetic.
  - The measured input rate in this run was low only because the guest tabs were in the background.
- **Host time** to build and send a snapshot: median 0.2 ms with one guest and 0.4 ms with three (95th percentile 0.5 ms).
- **Home upload speeds:** I did not look for a source for how much upload a home line has. Not checked.

### 2d. How late a guest sees his own player

`feel.js`:

- **Setup:**
  - Host and guest each ran in their own headless Chrome window at 60 frames a second, in a 2v2 lobby with the guest on Red 1.
  - Every message was held for a fixed one-way delay.
  - The guest's stick was let go for 2 s, then pushed fully in one of four directions.
- **What was timed:** from the push to the arrival of the first snapshot in which his own player had moved 3 cm. The drawing starts moving toward a snapshot the moment it arrives, so this is when movement first shows.
- **Not included:** the screen's own delay and the pad's.
- **Overhead:** the relay through Node adds a few ms of its own. That is included and not separated out.

| Added one-way delay | Round trip | Median, 10 pushes | Range |
|---|---|---|---|
| 0 | ~0 | 72 ms | 55–94 |
| 25 ms | 50 ms | 133 ms | 100–158 |
| 50 ms | 100 ms | 184 ms | 165–214 |
| 100 ms | 200 ms | 269 ms | 254–299 |

So a guest sees his own move **about the round trip plus 70 to 85 ms** after pressing.

- **Where the extra 70 ms comes from** (read in the code, not measured part by part):
  - The guest sends on its own frame.
  - The host uses the input at its next physics step.
  - The input waits up to one snapshot gap, about 45 ms at 22 a second.
- **The host's own player:** I did not measure him. By the code he answers on the next frame.

## 3. The three ways to keep players in step (sourced)

| Way | What is sent | Delay it adds | Cost in code | Source |
|---|---|---|---|---|
| **One host decides, sends snapshots** (ZBall today) | Inputs up, state down | Remote things are shown late on purpose, to smooth gaps: about 3× the send interval (about 150 ms at 30/s, about 85 ms at 60/s). Valve's default is 100 ms. A guest's own moves come one round trip late, unless predicted | Smallest. Machines do not need to agree to the bit | Fiedler, *Snapshot Interpolation* (opened); Valve wiki *Source Multiplayer Networking* (not opened; summary) |
| **Lockstep** | Inputs only. Every PC runs the whole game | Everyone, the host included, waits for everyone's input. Fiedler's demo holds 100 ms. Age of Empires ran commands 2 turns of 200 ms later | The results must match "down to the bit-level" on every PC. One slow link stalls everyone | Fiedler, *Deterministic Lockstep* (opened); Bettner & Terrano 2001, *1500 Archers* (opened) |
| **Rollback** | Inputs only. Every PC runs the game, guesses the others' inputs, and goes back and replays when a guess was wrong | None for your own input (or 2–3 frames if chosen). Others' moves can jump | The whole game state must be saved every frame and replayed within one frame. Bit-identical results are needed, as in lockstep | NetherRealm via Infil's summary of Stallone's GDC 2018 talk (summary); GGRS docs (opened); Riot *How 2XKO handles online play* (opened) |

- **How much rollback cost others:**
  - **Mortal Kombat X** (NetherRealm), from a summary of the GDC talk:
    - a normal frame cost about 10 ms of its 16 ms;
    - naive rollback took it to about 32 ms;
    - making the state saveable took about 2 person-years;
    - the whole retrofit took about 8 person-years over 10 months.
  - **Skullgirls** added rollback in about 2 weeks, because it was planned early.
  - Both are developers' reports, not studies.
- **Riot's 2v2 fighting game 2XKO** (opened):
  - fixed delay of 3 frames;
  - inputs go through a server rather than PC to PC;
  - in PC to PC play, one bad connection makes everyone stutter or "teleport".

## 4. A ball that many hands can touch: what predicting your own man breaks

- **Rocket League** (developer post, opened; summaries of Cone's GDC 2018 talk):
  - The server decides, at 120 Hz.
  - Each PC runs ahead to the moment the server will use its input.
  - When the server runs out of a player's input it repeats the last one, and a bigger input buffer adds lag and rubber-banding (Epic help page, summary).
  - That the PC also re-runs the ball and other cars rests only on a forum claim, so I give it low confidence.
- **Overwatch** (Ford, GDC 2017; summary only):
  - The PC runs ahead of the server by half the round trip plus one frame.
  - When a guess was wrong, its own movement goes back and the buffered inputs are played again.
- **Photon Quantum docs** (opened):
  - Other players' last inputs are repeated as the guess.
  - So other players "pop" when the person behind them changes input.
  - The docs' fixes are a visual blend, acceleration on movement, and a little input delay.
- **Unity Netcode docs** (opened):
  - Physics that is guessed has to be re-run on every rollback, and its CPU cost can run away.
  - Objects that are only blended behave as fixed bodies on the PC.
- **Fiedler's VR demo** (opened). Four players and shared cubes, the case closest to a shared ball:
  - whoever touches a cube takes charge of it, and a grab beats a touch;
  - the host settles disputes;
  - other players are shown 100 ms late.
- **An indie soccer prototype** (dev blog, snippet; one person's anecdote):
  - the ball snapped back on the kicker's screen;
  - waiting for the host to grant possession added delay.
- **FIFA / EA FC, NBA 2K:** no developer source on their netcode found.

What this means for ZBall. This is my reading, not measured.

- **His own feet only.** If a guest's PC guessed only his own body:
  - The ball he dribbles still comes from the host, so it would trail his hand by a round trip.
  - Every touch by another player would arrive a round trip late on his screen: a poke, a steal, a contact.
  - When the host's answer differs (another body pushed him, the ball came loose), his man jumps back.
- **The ball too.** If his PC guesses the ball as well, the jumps move to the moments that matter most:
  - a catch;
  - a poke;
  - who touched it first.
- **The rule this touches:**
  - The design rule says "The ball is only lost through another player's action" (`docs/design-principles.md` §2), and the host still decides that.
  - But a guess can show a guest a steal or a catch that the host then undoes.
  - No source measured how that feels in a ball game. None found.

## 5. What a late player feels (sourced)

- **Claypool & Claypool 2006** (CACM, opened). This is a summary of earlier small studies, not a new one. Tolerable delay by kind of game:
  - first person (shooters, racing): about 100 ms;
  - third person (sports, role-playing): about 500 ms;
  - top-down (strategy): about 1,000 ms.
- **Nichols & Claypool 2004, Madden NFL on PS2** (opened):
  - Performance did not drop below a 500 ms round trip. Above it, rushing yards fell by almost 30%, and the delay was noticed from about 750 ms.
  - **1 player**, 24 data points: low confidence.
  - Madden delayed both players' own input by about half the round trip.
- **Thumbstick target selection, Claypool group** (opened):
  - 49 players using a gamepad thumbstick, with 0 to 400 ms added to a 50 ms base.
  - Time and accuracy got worse faster than the delay grew, and fast targets suffered most.
  - Their datasets together cover more than 175 people, mostly students.
- **Ivkovic et al., CHI 2015** (abstract only):
  - Delay inside real gaming systems was 23 to 243 ms.
  - Aiming was measurably worse from 41 ms.
  - Number of people: none found.
- **Eg & Raaen, MMSys 2016** (opened):
  - 51 people judged a button-to-disc delay. Half noticed it at about 200 ms.
  - Some people noticed less than 50 ms.
- **Age of Empires developers** (opened; their own judgement, not a study):
  - up to 250 ms "not even noticed";
  - a steady 500 ms felt better than delay jumping between 80 and 500 ms.
- **Typical round trips:**
  - Between data centres (WonderNetwork, opened): London–Paris 8 ms, London–Madrid 30 ms, New York–Chicago 18 ms, New York–Los Angeles 66 ms, London–New York 70 ms.
  - Home lines add to that: fibre about 17 ms, cable 28 ms, DSL 44 ms (FCC, about 2012; summary only).

**Put together.** This is a guess, not measured with people.

- Between two homes in one country, a round trip of 40 to 100 ms is plausible from the figures above.
- Section 2d then gives a guest about 120 to 190 ms between his push and his man moving.
- The sports-game studies say that is playable. The gamepad aiming studies say quick, precise actions get worse well before that.

## 6. WebRTC between four browsers

- **Topology:**
  - **One host to all** (today). The host uploads one snapshot stream per guest (measured in 2c), and each guest has one link.
  - **All to all** would only pay off if every PC ran the game (lockstep or rollback), because then only pads travel. At 104 B and 60 a second that is about 50 kbit/s to each of three others, by arithmetic.
  - No measured comparison of the two in browsers was found. 2XKO says a server cuts each player's traffic to about one third of all-to-all (opened).
- **Reliable vs unreliable channel:**
  - A reliable ordered channel holds back everything after a lost packet until it is sent again (webrtcforthecurious, opened). Fiedler estimates a resend at about a round trip plus a one-way trip (opened).
  - A ZBall snapshot is about 3 to 5 KB, so it is several packets, and any one lost stalls the stream.
  - WebRTC can also send unordered and without resends (`ordered: false`, `maxRetransmits: 0`; MDN, opened).
  - Today ZBall uses reliable and ordered (`src/net.js:304`).
- **When a relay (TURN) is needed:**
  - When a direct link cannot be made, for example through strict routers or some mobile and office networks (`docs/online.md`).
  - callstats.io found **22% of conferences** needed TURN (January 2015 to February 2016, over 100 customers; webrtchacks, opened). The often-quoted "8%" was not found in a source.
  - A guess, as plain arithmetic on an assumption: if each of the host's three links failed on its own 20% of the time, a four-person lobby would have at least one link failing about half the time.
- **What a relay costs:**
  - Cloudflare: $0.05 per GB, first 1,000 GB a month free (opened).
  - metered.ca: 500 MB a month free, then $99 a month for 150 GB (opened).
  - At about 0.6 to 1.1 Mbit/s, one relayed guest is about 0.3 to 0.5 GB an hour (arithmetic).
- **PeerJS's free broker** (opened):
  - Its docs advise busy apps to run their own broker, and warn that chosen ids can collide.
  - It states no limits and gives no uptime promise.
  - Outages and drops after 10 to 20 minutes are reported only in forum threads (summary).

## 7. Can ZBall roll back? (measured)

`rollback.js` and `rapiersnap.js`, Node, a 2v2 of the game's own bots:

| What | Measured |
|---|---|
| One physics step (120 a second), 2v2 bots | median 0.21–0.39 ms; mean 0.35–0.82 ms; 600 steps a run |
| Rapier's own world save / load | 0.04 ms / 0.11 ms, 28.6 KB (200 each) |
| The game's whole-state save, from the bug log (`bugCapture`) | 8–13 ms, about 300–370 KB of JSON |
| Its restore (`bugRestore`) | 12–22 ms |
| Save, play 24 or 36 steps, restore, play them again: same positions to the last bit? | With the random generator put back too: **12 of 12, 30 of 30, 29 of 30** (one differed by 11 cm, seed 3). As the game is now, the generator's position is not in the save: **1 of 12, 6 of 30, 3 of 30 differed**, by up to 77 cm |

What this says:

- **Rapier is cheap to save; the game's own state is not.** Its JavaScript objects make a save take a hundred times longer than one physics step. Rollback saves every frame.
  - The bug-log save was built for bug logs, not speed. No figure was found for how fast a purpose-built save could be.
  - At 100 ms of round trip a rollback replays about 12 steps, about 4 to 6 ms (arithmetic).
- **Nearly but not fully repeatable.** The one miss in 30 means something besides the random draws is missing from the save. Not found which.
- **Different browsers.** The game's own docs say Rapier is the same "on one machine and build" (`docs/headless-sim.md:131`).
  - The game's replay tool found that Firefox on Windows (CJ's browser) and Chrome differ in the last digit of 1 in 50 sines and cosines and 1 in 3 `hypot`s (`tools/winmath.js:4-5`).
  - It also found that such a digit can decide which way two men slide off each other (`docs/bug-log.md:58`).
  - Rapier's JS docs claim cross-platform determinism. Its npm README says only the `-deterministic` builds have it, and ZBall uses `rapier3d-compat` (`package.json`), not the deterministic build. The two Rapier pages disagree; both were opened.
  - So `docs/online.md`, "Next steps" ("the sim is deterministic, so later both PCs can run the game and swap only inputs"), is not true across browsers today.

## 8. Two or three ways

**A. The host's game stays the only real one, tightened up.**

- **On the pad:**
  - Your own guest player moves about the round trip plus 70 ms after you push: about 120 to 190 ms between two homes in one country (2d, 5).
  - The host feels nothing.
  - Every screen agrees, so a steal or a catch is never shown and then taken back.
- **What it takes** (small; mostly things the code already does):
  - Lobby: exists.
  - Snapshots at the 30 a second the code intends: the timer in 2b.
  - Smaller snapshots: they repeat heavily (2a).
  - Possibly an unordered channel, so a lost packet does not stall the next ones.
  - A TURN relay for the roughly 1 in 5 links that cannot go direct (6).
- **Rules:** keeps every standing rule as it is (one game, same input gives the same result).

**B. A, plus each guest's PC guesses his own player's movement.**

- **On the pad:**
  - Your own feet answer at once.
  - The ball, others' pokes and contacts still arrive a round trip late.
  - When the host disagrees (you were bumped, the ball came loose), your man slides to where the host says.
  - While dribbling, the ball would trail your hand unless it is guessed too, and then it can jump at catches and pokes (4).
- **What it takes** (medium):
  - The guest today steps no physics. He would have to run his own player's movement and its contacts locally, and blend corrections.
  - That would take a new test like `check:online` to show the guess and the host stay close.
- **Rules:** the host still settles every outcome. What a guest sees for a moment can differ from what happened, and he should be told plainly.

**C. Rollback: every PC runs the whole game and swaps only pads.**

- **On the pad:**
  - Everything you do, ball included, answers at once.
  - Other players and the ball jump when their person did something your PC did not guess. With three other people that happens more often than in 1v1 (Photon, 2XKO, section 4).
  - One bad connection disturbs everyone (2XKO).
- **What it takes** (large):
  1. Bit-identical results in Firefox and Chrome: Rapier's deterministic build, plus the game's own sin, cos, `hypot` and the rest everywhere. The replay tool's `winmath.js` shows the kind of work.
  2. A whole-game save and restore in well under a millisecond, against 8 to 22 ms today.
  3. Bots that replay identically on every PC.
  4. An all-to-all or relayed pad exchange.
- **For scale:** NetherRealm's retrofit took about 8 person-years (summary of a talk).

**My view** (a recommendation only because the brief asks for ways; the choice is CJ's): A is the sure step. B is the one to try if guests say their man feels heavy, but it trades the "every screen agrees" calm for a faster feel. C costs far more than either, and today's cross-browser numbers say it would not stay in step.

## 9. What is left and what I did not check

- A real internet test between two PCs, with packet loss.
- Firefox as host or guest.
- The screen's own delay.
- How the delay feels to a person: nobody played.
- Why 1 in 30 replays still differed after a restore.
- How fast a purpose-built save could be.
- Home upload speeds (no source looked for).
- The talks behind sections 3 and 4 were read only in summaries.

## Scripts (`C:\Games\Claude\ZBallSwarm2\work\N1\out\online\`)

| Script | What it measures |
|---|---|
| `measure.js [1\|2] [seed] [minutes]` | Snapshot size and parts in Node, step time. Its own rollback part uses the sim's outside bot controllers, whose state the save does not hold; use rollback.js for that |
| `deflate.js` | How much snapshots repeat |
| `rollback.js [seed] [trials] [steps]` | Save, replay and compare, with timings |
| `rapiersnap.js` | Rapier's own save and load |
| `wire4.js [guests] [seconds]` | Chrome, lobby with 1 to 3 guests: bytes and rates by message |
| `feel.js [oneWayMs] [trials]` | Chrome, two windows: push to first visible movement |

Results: `m2v2_s1.json`, `m2v2_s2.json`, `m1v1_s1.json`, `rb_s2.json`, `rb_s3.json`, `wire_g1-3.json`, `feel_0/25/50/100.json`. The rollback run with seed 1 (12 trials, 24 steps) was printed to the console only: `node rollback.js 1 12 24` repeats it.
