# CN1: check of N1 (four people online in one game)

1. N1's online report holds up: I measured the same things on my own and got the same answers. The host sends about 22 updates a second instead of 30, and each guest costs the host about 0.6 Mbit a second.
2. With no internet delay at all, a guest already sees his own player move about 60 to 70 ms after he pushes the stick. On the host's own screen it takes about 30 ms. Any real connection adds its full round trip on top of that.
3. Most people can notice a delay of 50 to 90 ms between a button and the screen. At 110 to 190 ms, a guest will most likely feel his player answer late.
4. The "sports games are fine up to half a second" figure comes from a Madden study. There each player's own input was held back by half the round trip, so the 500 ms limit there means about 250 ms of own-player delay. A ZBall guest reaches that at a round trip of about 180 ms.
5. I drew five of N1's sources at random and opened them: two hold up as N1 tells them, and three hold up with a warning. One reports someone else's study, one uses 14-year-old US home-line figures, and one has a detail added. None is wrong.

## Part 1: my own measurements, made before reading N1's scripts

All measured on a copy of the game (build 15955a0), two headless Chrome windows of one browser joined over the
game's own local test link (a BroadcastChannel, no internet: network delay zero). Script:
`out/online-check/measure.js` (`node measure.js <gameDir> 8`), output in `measure-run2.txt`,
`measure-result.json` and `measure-result-run1.json` (first run, same numbers within a few percent). Drawing turned off
(as the game's own online test does), so frame pacing is the browser's 60 Hz clock (median frame 16.7 ms measured).
I only counted; I watched nothing.

### Size and rate of one snapshot (host to guest)

| Case | Snapshots a second | Bytes per snapshot (JSON text) | Per guest |
|---|---|---|---|
| 1v1, friend as teammate, ball idle with host | 22.2 to 22.7 (2 runs, ~133 snapshots each) | median 2,654 to 2,657, max 2,729 | ~59-60 kB/s |
| 2v2, friend on own body, bots the other two | 22.2 (132 snapshots) | median 3,501 (run 2), 4,140 (run 1); max 4,332 | ~77-92 kB/s |

- The guest's pad message is 104 bytes, sent once per drawn frame (60 a second here).
- **The snapshot rate is not the 30 a second the code and docs say; it is about 22 on a 60 Hz screen.** Cause:
  `src/net.js:413-415` adds the frame time to `snapT` and sends when it reaches 1/30 s, then sets `snapT = 0`, dropping
  the remainder. Two 60 Hz frames (2 x 16.7 ms) land just under 33.3 ms about half the time, so a snapshot goes every
  2 or 3 frames (33 or 50 ms). On a 144 Hz screen it would be every 5 frames (34.7 ms, ~29 a second): my arithmetic,
  not measured.
- Where the bytes go (1v1, mean): the state objects `o` 1,670 (defender `def` 442, player `pl` 252, teammate `mate`
  249, `ctl` 209 ...), the bug-log row `lg` 689 (26% of every snapshot), body positions `b,p,d` about 117. In 2v2,
  `o` 1,951, `lg` 786, the help defender `hl` 398. Settings (`P`) and the score board (`dom`) are sent only on change
  or every 15-30 snapshots and are under 1% of bytes.
- The link is PeerJS with `reliable: true, serialization: 'json'` (`src/net.js:304`): an ordered, retransmitted
  channel, so one lost packet holds back the snapshots behind it. I did not measure loss.
- One snapshot of ~2.7 kB is two UDP packets at a typical ~1,200-byte data-channel payload (my estimate from usual
  WebRTC packet sizes; not measured).
- A lobby of four (host + three guests): `netSyncLink` (`src/net.js:251`) sends the same snapshot to each guest in
  turn, so the host uploads three times the per-guest figure: ~3 x 77-92 = ~230-280 kB/s (~1.9-2.2 Mbit/s) at today's
  rate, ~2.5-3 Mbit/s if the rate were a true 30. Arithmetic from the measured 2v2 size, not measured with three
  guests: I did not run the lobby with three browsers.

### The delay a guest has on their own player today

Stick held down at a known moment (the input sampler patched), then the first frame where the drawn body has moved
more than 5 mm. 8 trials each, four directions, after 1.5 s standing.

| Who | Stick to first drawn movement (zero network) | Range |
|---|---|---|
| Host on own player (`pl`) | median 27-30 ms (2 runs) | 18-34 ms |
| Guest on own player (teammate body, drawn from snapshots) | median 62-65 ms | 52-82 ms |
| (host's copy of the guest's player moved after) | median 29-30 ms | 18-33 ms |

So with no network at all, the guest already sees their own player about 35 ms later than the host sees theirs: the
wait for the next snapshot (33-50 ms apart) and the blend toward it. Over the internet the round trip comes on top
(the docs say this too: `docs/online.md`, "one round trip late"). With a 50 ms round trip that gives roughly 110-115 ms,
with 100 ms roughly 160-165 ms (sum, not measured over a real link). Not checked: a real network, jitter, packet loss,
a slow host frame, the shot meter (which the guest runs on its own clock, `src/net.js:71-76`).

### What delay players can feel: my own sources

- **Raaen, Eg, Griwodz 2014, "Can gamers detect cloud delay?"** (NetGames 2014; PDF at cms.simula.no). 41 volunteers
  (13 women, 28 men, 19-43 years) set the delay between a button click and a disc flashing, as low as they could
  tell. Median detection threshold 51-90 ms (range given for the authors' cautions on their method); in about a
  quarter of trials people noticed under 40 ms; the least sensitive quarter could not tell 97-182 ms. A flash, not a
  game: the cleanest case for noticing.
- **Claypool & Claypool 2006, "Latency and player actions in online games"** (CACM 49(11); WPI tech report 06-13).
  Summary of earlier studies: performance thresholds about 100 ms for first-person avatar games, 500 ms for
  third-person avatar games (sports, Madden), 1000 ms for omnipresent games. These are about *performance*, not about
  *noticing*, and rest on single studies per class.
- **Nichols & Claypool 2004, "The effects of latency on online Madden NFL football"** (NOSSDAV 2004). Running plays
  on two PlayStation 2s: no significant drop in yards per carry until past 500 ms; ~30% worse above. (Written first
  as a guess that Madden's own runner answered locally; corrected after reading the WPI tech report 04-06 for the N1
  check: Madden held *both* players' own input back by about half the round trip, so at the 500 ms threshold one's
  own runner answered ~250 ms late.) 3 games at each of 8 delays, 24 data points, played by the authors' own testers;
  "not noticeable" at or below 500 ms and noticed from ~750 ms are the experimenters' own observations.
- **Liu & Claypool 2022, "The impact of latency on navigation in a first-person perspective game"** (CHI 2022). 30
  players (26 men, 4 women), a hide-and-seek game with only movement, server authoritative and no compensation (like
  ZBall's guest), total delay 25-375 ms. Each +100 ms cost 0.5 points of a 5-point opinion score and 4.4 points of
  score percent; local and network delay hurt alike when nothing compensates. First person, not a sports game.

My reading: a guest's own player answering at ~60 ms (LAN) is around the median noticing threshold of the flash study;
at 110-165 ms (a normal internet round trip on top) most people would notice it, and the CHI study says it costs
opinion steadily (about half a point per 100 ms). The famous 500 ms sports-game figure is a round trip measured in
yards; the own runner there was ~250 ms late, which a ZBall guest reaches at a round trip of roughly 180 ms (my
arithmetic from the 62-72 ms base).

## Part 2: N1 checked

I read N1 after Part 1 was written, then its `feel.js` (method only; I did not re-run N1's scripts: they point at
N1's own game folder, and my own measures cover the same ground). Code places N1 cites were opened in my copy:
`src/net.js:251` (one send per guest), `:304` (reliable, json), `:514` (blend), shot meter on the guest's clock
(`:71-110`), `docs/headless-sim.md:131` (deterministic "on one machine and build") and `:545` (5v5 snapshot ~2.5x),
`tools/winmath.js:4-5` (1 in 50 sin/cos, 1 in 3 hypot differ Firefox vs Chromium), `docs/bug-log.md` ~57-58,
`package.json:57` (`rapier3d-compat`, not the deterministic build). All say what N1 says.

### N1's measurements against mine

| N1 says | I measured | Verdict |
|---|---|---|
| Host sends ~22 snapshots a second, not 30; cause: timer reset to zero (`net.js:415`) | 22.2-22.7 a second, same cause read in `net.js:413-415` | **Holds** |
| 2v2 in Chrome 3.5-3.8 kB a snapshot, ~0.62-0.67 Mbit/s per guest, upload grows in a straight line with guests | 2v2 3.5-4.1 kB, 0.62-0.74 Mbit/s per guest; one send per guest in the code | **Holds** (I did not run three guests: the "straight line" I only read in the code) |
| Guest pad message 104 B | 104 B | **Holds** |
| Guest sees own player ~72 ms late with no network, round trip + 70-85 ms with one | 62-65 ms to first drawn movement (> 5 mm) with no network; N1 used first snapshot with > 3 cm movement, which comes a little later | **Holds** (I measured only the zero-network case) |
| "The host feels no delay at all" | The host's own player moved 27-30 ms after the stick, which is the game's offline answer time, not network delay | **Holds with a warning**: "no added delay" is the true statement |
| Node 2v2 snapshot ~4.7 kB, mostly state objects | not repeated in Node. In Chrome the bug-log row (`lg`) alone is 689-786 B, 26% of every snapshot, which N1 does not name | **Holds with a warning** (one part of the size is missing from its breakdown) |

N1's lead lines:

1. Four people already run with the host's game as the only real one, ~0.6 Mbit/s per guest: **holds** (lobby read in
   code; three guests not re-run by me).
2. Guest ~70 ms + round trip; ~180 ms at a 100 ms connection; host no delay: **holds with a warning** (host: no *added*
   delay).
3. "Sports games stay playable up to about half a second": **holds with a warning.** The 500 ms is a round trip in a
   Madden study where each player's own input was held back by half of it (N1 says so in section 5, not in the lead
   line), so the own runner was ~250 ms late at that point; a ZBall guest's own player waits the whole round trip
   plus ~70 ms. Also, the same lab (Raaen, Eg, Griwodz 2014, 41 people) found a median noticing threshold of 51-90 ms,
   well below the 200 ms N1 quotes from Eg & Raaen 2016.
4. "Every studied game pays for prediction with jumps": **holds with a warning.** Fiedler's VR demo (one of N1's own
   sources, below) avoids most jumps by giving the touching player authority over the object rather than guessing
   and correcting, and Madden used delay, not prediction. "Most" fits the sources better than "every".
5. Rollback is the biggest job; not bit-identical across Firefox and Chrome today; whole-game save ~10x too slow:
   **holds** as far as I checked the code places (I did not re-run the save timings, 8-22 ms; "ten times" is if
   anything mild against N1's own "well under a millisecond").

### Five of N1's sources, drawn at random

I numbered N1's sources in order of first mention, 30 in all: 1 Fiedler *Snapshot Interpolation*, 2 Valve wiki,
3 Fiedler *Deterministic Lockstep*, 4 Bettner & Terrano *1500 Archers*, 5 Infil on Stallone GDC 2018, 6 GGRS docs,
7 Riot *How 2XKO handles online play*, 8 Psyonix Rocket League post, 9 Epic help page, 10 Ford GDC 2017 summary,
11 Photon Quantum docs, 12 Unity Netcode docs, 13 Fiedler VR demo, 14 indie soccer blog, 15 Claypool & Claypool
2006, 16 Nichols & Claypool 2004, 17 Claypool thumbstick study, 18 Ivkovic CHI 2015, 19 Eg & Raaen MMSys 2016,
20 WonderNetwork, 21 FCC home-line latency, 22 webrtcforthecurious, 23 Fiedler on resends, 24 MDN data channel,
25 webrtchacks/callstats, 26 Cloudflare TURN price, 27 metered.ca price, 28 PeerJS docs, 29 Rapier JS docs,
30 Rapier npm README. Draw: `node out/online-check/draw.js 20261221` (seed = today's date, mulberry32, no repeats):
**19, 21, 6, 7, 13.**

- **19. Eg & Raaen, MMSys 2016** ("How to demonstrate delay? Let's play!", PDF at mmsys2016.itec.aau.at, opened).
  N1: 51 people judged a button-to-disc delay, half noticed at ~200 ms, some under 50 ms. The paper says: 51
  participants, rotating disc changing direction on a button push, delays 0-500 ms, about 50 ms of system delay
  accounted for, discrimination threshold close to 200 ms (equal chance of noticing or missing); some spot lags under
  50 ms, others miss over 200 ms. **Holds with a warning**: it is a two-page demo paper that reports an earlier
  experiment in one paragraph, not the study itself; and the same group's adjustment study (Raaen, Eg, Griwodz 2014,
  41 people) put the median at 51-90 ms. "Half notice at 200 ms" depends heavily on the method.
- **21. FCC, home-line round trips** (N1: fibre ~17, cable 28, DSL 44 ms, "about 2012", summary only). I opened the
  FCC *Measuring Broadband America, July 2012* report (copy at measurementlab.net): April 2012 peak-hour round trips to
  the test servers averaged fibre 18 ms, cable 26 ms, DSL 43 ms; 17 / 28 / 44 ms are the 2011 figures the same report
  compares against. US only; ~6,200 measuring boxes in homes. **Holds with a warning**: N1's numbers are the 2011 ones
  (off by 1-2 ms), they are 14-15 years old and American, and they are home-to-test-server: a link between two homes
  crosses two home lines, which N1's "40 to 100 ms between two homes" allows for but does not say.
- **6. GGRS docs** (docs.rs/ggrs, `SessionBuilder` page, opened; I did not open the GitHub page, to keep off GitHub).
  N1 cites it for: no delay on one's own input "or 2-3 frames if chosen", state saved every frame, bit-identical
  results. The docs: local input delay default 0 frames, settable (their example uses 2); the game must answer
  save-state, load-state and advance-frame requests; a sync-test session exists to catch non-determinism, and peers
  compare checksums to catch desyncs; prediction window default 8 frames (0 means lockstep). **Holds with a
  warning**: "replayed within one frame" is the general rollback budget, not something the GGRS pages I read say.
- **7. Riot, *How 2XKO handles online play*** (2xko.riotgames.com, opened). N1: fixed 3 frames of delay; inputs go
  through a server, not PC to PC; in PC-to-PC play one bad connection makes everyone stutter or teleport; a server
  cuts each player's traffic to about a third of all-to-all. The page says all four, for a four-player 2v2, and also
  that the server is the authority for input, state and time. **Holds.**
- **13. Fiedler, *Networked Physics in Virtual Reality*** (gafferongames.com, opened). N1: four players, shared
  cubes; whoever touches takes charge, a grab beats a touch; the host settles disputes; others shown 100 ms late. The
  page says all of that (authority by interaction, ownership by grab is stronger than authority, the host arbitrates,
  a 100 ms jitter buffer for remote avatars, guests talk only to the host). **Holds.** Worth adding from the same page:
  its bandwidth target was under 256 kbit/s per player and 1 Mbit/s for the host, against ZBall's ~0.6 Mbit/s per
  guest today.

Score: 2 hold, 3 hold with a warning, 0 do not hold.

### One more claim checked outside the draw

N1's Madden details (1 player, 24 data points, noticed from ~750 ms, own input delayed by half the round trip): the
WPI tech report 04-06 says 3 games at 8 delays = 24 data points, "not noticeable" at or below 500 ms and noticed
after ~750 ms (the testers' own observation), and that Madden holds input back by half the estimated round trip.
**Holds.** (I did not confirm "1 player" exactly; the report speaks of "the user".)

## What I did not check

- A real internet link, jitter or packet loss; Firefox; a 144 Hz screen (the ~29 a second there is arithmetic).
- A lobby with three guests (N1's 0.62 Mbit/s per guest at three guests I did not reproduce).
- N1's Node snapshot sizes, deflate figures, rollback and save timings (`rollback.js`, `rapiersnap.js`): not re-run.
- N1's other 25 sources.
- How any of this feels: I counted, nobody played and I watched nothing.
