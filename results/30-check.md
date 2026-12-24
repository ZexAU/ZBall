# 30 check: one against one, second round

For CJ, in five lines:
1. The data holds up. The table's rounds I ran again came back exactly, and new rounds give the same answers. The camera and the saved log do what it says.
2. Against a bot, the new standing rule stops the run-up: 4 in 100 get by L, 28 get by J and 51 get by K.
3. With a person guarding, the rule shows no gain: he is passed 41 times in 100 with L and 32 with J, when he uses L2 only now and then.
4. L stands against his man: the bodies touch at 78 of 100 shots (J: 1). He is passed less, but as many shots go in (24 in 100, J 23). Whether that feels glued is for you to judge.
5. J gets back in front after a lost step because he runs 7 to 8 m/s and the new attacker about 5. K's own running is about 5 too, so he does not catch up.

Written by the checker, 24 December 2026. Main at 81b8db19b8d95314cc8edbe53689de661c2266de with the researcher's `patch.py` on a copy. My scripts, rows and films: `work/30-checker/`.

**Order of work.** I steered the page, then wrote and ran my own numbers, then opened the researcher's measuring scripts. To build the page I had to read `patch.py`, `duel.js`, `duelcam.js` and `page.html` first, and the data gives the letters away, so I was not blind. By accident I saw four commit titles on this branch about topic 31, one of them with a wish of CJ's about backing a man down. I did not use them. `READ-THIS-FIRST.md`, which the data mentions, was gone when I came to it, and I have not read it.

## 1. The page

Built from the repo and opened in Chromium with WebRTC taken away and a made-up Xbox pad. I did not play it inside claude.ai. I did compare the published page: `index.html` and the eight changed files I looked at are the same to the byte as my build, and it is published with `downloads`.

**What I saw** (15 films of up to 12 stills, lower view):
- **J and K are the same picture near the man.** With the same start, the first second and a half is the same to the centimetre. They part only when the guard leaves the stance or falls behind.
- **J, run straight at:** he gives ground all the way, 1.2 to 1.6 m off, runs on under the rim and out behind it, and leaves the lay-up free.
- **L, run straight at:** chest to chest from 7 m to the rim, 0.64 to 0.8 m off, the shot contested. The two figures often overlap in the picture.
- **L, when I back out:** he lets me go to 2.3 m and waits, then meets me. This looks like a man guarding.
- **Guarding myself,** the three letters look much the same.

**The camera** (`cam-1280.txt`, `cam-play-*.txt`, `cam-buttons.txt`)
- The first view is the game's own. Every direction of the d-pad and every arrow key changed the picture within three pictures, tapped or held: 22 to 72% of its points, against 0.3 to 8% with nothing pressed.
- One tap makes blue 111 pixels tall instead of 92; the ends are 176 and 45.
- Stick up still sends him up the picture after each quarter turn.
- In play no man was under a bar or out at the side, in either view, at the usual, nearest and furthest zoom, at 1280 x 720. At 2560 x 1300 the same, but the furthest zoom was not reached there in either view: my run took too long.
- The zoom stayed from round to round. The lower view stands still nearly always; the game's view goes along with play.
- With the long help open I tried the game's view only, usual and nearest: also clear.
- Pad X, Y, B, LB, RB, View and the right stick's click, keys G, R, 1, 2 and V, and the buttons for letters, sides and help do what the page says.

**The saved log**
- Saved from the pad's View button through a stand-in for claude.ai's saving, one for each letter (16, 31 and 47 s in the file).
- Played again in the patched copy: 0.05 cm off at most, all 20, 42 and 57 events there, every checkpoint the same.
- It still prints "REPLAY DOES NOT MATCH" for the same 36 random draws, also when nobody plays. The message can be ignored here.
- **CJ plays in Firefox on Windows. Neither of us tried a log from there.**

## 2. My own numbers

**A bot guards, topic 26's attackers** (seeds 302 and 303, which the researcher did not use; 300 s each. t1 and b1s: seed 302 only). In brackets: the data.

| By him, of 100 | J (t) | K (b) | t1, rule only | L (t1s) | b1s |
|---|---|---|---|---|---|
| Run-up | 28 (28) | 51 (50) | 0 (0) | 4 (4) | 17 (4) |
| Into the chest | 38 (35) | 45 (47) | 12 (5) | 15 (25) | 24 (37) |
| Side to side (not in the data) | 11 | 13 | 12 | 10 | 20 |
| Back for a moment, then go (not in the data) | 12 | 19 | 11 | 7 | 12 |
| Plain | 6 (11) | 15 (13) | | 12 (18) | |
| Stop | 14 (17) | 20 (14) | | 10 (0) | |
| Change of hands | 11 (16) | 21 (18) | | 13 (12) | |
| Fake | 16 (17) | 22 (17) | | 14 (0) | |
| Walk, then burst | 29 (23) | 39 (38) | | 21 (17) | |

A cell is 70 to 130 rounds, 35 to 56 for t1 and b1s: under about 12 points, or 20 there, can be chance.

| All nine together | J | K | L |
|---|---|---|---|
| Rounds | 1080 | 999 | 860 |
| By him | 18% | 26% | 12% |
| Shots that go in, of all rounds | 23% | 25% | 24% |
| Bodies touching at the shot (under 0.70 m) | 1% | 1% | 78% |

- **What the rule gives:** much against the run-up and the chest. On plain, stop, hands, fake and walk together L is passed 14% and J 15%.
- **What the ball switch does:** over run-up, chest, side to side and back, the rule alone has the ball loose in 61% of rounds and taken in 42%. With the ball switch it is 14 and 6%, and as many get by (10 and 10%).
- **Both colours attacking,** 10 minutes each: by him J 15%, K 24%, L 4%.

**A made-up person guards, my mixed attackers** (15 minutes each, about 150 rounds)

| By him, of 100 | J (t) | K (b) | t1 | L (t1s) | t0s | b1s |
|---|---|---|---|---|---|---|
| L2 held near | 18 (17) | 18 (17) | 20 (14) | 18 | 15 | 24 |
| L2 only against a slow man | 32 (38) | 43 (44) | 33 | 41 (42) | 42 | 46 (47) |

- J against t1 is the rule alone: no gain, 32 and 33.
- J against L is 9 points, near the edge of chance. t0s, the ball switch without the rule, is as high as L, so the ball switch may be what makes it harder for a person.

**Pull back and shoot** (`mine.js`, 25 rounds a line)

| Gap at the let-go, m | Mine | Data |
|---|---|---|
| From the start, t / b / t1 / t1s | 2.39 / 2.38 / 2.22 / 2.22 | 2.87 / 2.76 / 2.17 / 2.22 |
| From the start, a person with L2 near | 3.45 | 3.45 |
| After a run-up, t / b / t1s | 1.9 / 1.1 / 1.7 | 2.76 / 2.31 / 1.99 |
| After a run-up, a person with L2 near / now and then | 1.9 / 3.3 to 3.8 | 1.54 / not run |

**Out of the stance, and beaten by a step**
- Both guards pass 3 m/s after 0.11 s and 6.2 after 0.21 to 0.24 s, with no step the wrong way. The exception is straight at his man, who is in the way.
- **After that they part.** Today's guard goes on to 7 m/s. Way (b) is back at 4.8 to 5.9 m/s 0.6 s after the press and at 4 to 5 a second after it, once his own running takes over.
- Beaten by a step, from six starts: t in front again 24 of 24, b 4 of 24, all four with half a metre's start. I left out the other half of my rounds, because there I had put the guard where the ball was and it came loose at once.

## 3. Table by table

| In 30-data.md | Verdict | Why |
|---|---|---|
| Switched off, it is today's game | **Holds up** | `regression.js --node` on the final copy: same as baseline |
| The rule and the ball | **Holds up** | Read in `duel.js`; the numbers are the ones in the code. I did not open the paper on braking |
| Who holds: `off-` | **Holds up, with a warning** | Six cells came back round for round. See 4.1 and 4.2 |
| Who holds: `both-` | **Holds up** | Same order in mine for t, b and t1s |
| Who holds: `def-` | **Holds up, with a warning** | True, but the five lines give only the bots' result. See 4.3 |
| Pull back and shoot, from the start | **Holds up, with a warning** | See 4.5 |
| Pull back and shoot, after a run-up | **Holds up in its order only** | See 4.5 |
| Into the stance and out of it | **Holds up, with a warning** | See 4.4. Joint jumps and the change into the stance I did not rebuild |
| The look | **Holds up** | I saw the same on my own films |
| The page: camera and log | **Holds up** | Rebuilt with my own script |

## 4. The warnings

1. **Small cells.** The rows with the ball switch have 23 to 39 rounds. Stop and fake against L are 0% there and 10 and 14% in mine; the run-up against b1s is 4% there and 17% in mine (6 of 35).
2. **"By him" hides the price.** L is passed less, but as many shots go in, because the attacker loses the ball far less often. The ball switch belongs to the attacker, not to the guard. So J against L on the page compares two things at once, and nobody can tell from it what the rule alone does. t1 is not on the page.
3. **The rule helps the bot, not the person.** The big gains (28 to 0, 50 to 0) are for a guard steered by the computer. For a person it only moves the small pull of L2.
4. **"36 of 36" is mostly speed.** In that test today's guard peaks at 6.9 to 8.3 m/s; the new man runs about 5. In 12 of the 36 rounds the ball was already loose when the guard got in front; the other 24 are clean, so the answer stands. "Both guards run 6.3 m/s after 0.21 s" is true, but way (b) keeps it only for some tenths of a second. Whether 7 to 8 m/s counts as "speed he does not have" is not said in the data.
5. **The gaps fall in two groups.** From the start against t, about half the let-goes are at 2.2 to 2.5 m and half at 2.8 to 2.9, so the middle value jumps between them: 2.87 there, 2.39 in mine. After a run-up they run from 0.6 to 4 m, and up to half the rounds never came to a pull. Don't build on those middle values.
6. **A small slip in the text:** the `def-` cells are two runs of 240 s, not 300.

## 5. Not checked

Real hands on either side, the page played inside claude.ai, Firefox, a real pad, fouls, the paper on braking, how far a joint jumps, way (b) with the rule but without the ball switch.

## Against the conclusion

Written after the part above was pushed; only then did I open `30-conclusion.md`. (After opening it I put right one number above by a point: bodies touching, 78 instead of 79, and K 1 instead of 0.)

| Its answer | Does the data support it |
|---|---|
| Keep today's guard, leave way (b) | **Yes.** K is passed more in all nine attacks of mine, 26 against 18 in 100, and does not get back when beaten |
| Near his man they are the same picture | **Yes.** Same to the centimetre until one of them leaves the stance |
| What decides it is the recovery: (b) starts half a second later and is then no faster than his man | **Yes.** Mine 24 of 24 against 4 of 24 |
| Today's guard pays for it "with a start no real man has" | **Half of it.** His top speed counts too: 7 to 8 m/s against the attacker's 5. That should be said before he is kept as he is |
| It may be what CJ felt in H | **A guess, and it says so.** H was not measured here |
| The run-up and the chest are mended by where he stands | **The run-up, yes, for the bot.** The chest is better, not mended: L is still passed 15 to 25 times in 100. For a person who guards nothing is mended |
| Alone the rule is too strong, the attacker loses the ball too often | **Yes.** Mine: loose in 61% of rounds, 14% with the ball switch |
| So the two belong together | **For the attacker's sake, yes.** But then as many shots go in as against today's guard (24 and 23 in 100), and a person may guard worse with it (41 against 32, near the edge of chance). The conclusion says neither |
| It could feel too close; then make 1.3 and 0.95 m larger | **The worry, yes:** bodies touch at 78 of 100 shots. **The cure is not tested.** Near the rim it is the 1.5 m line where he stops giving ground that brings them together, so those two numbers may not change it |
| Pull back and shoot stays, about 2 m | **Yes.** Mine 2.2 m from the start, 1.7 after a run-up |
| 0.7 m less than against today's guard | **Not settled.** Mine 0.2 m less. The middle value jumps between two groups |
| The shot must come at once | **Yes in the data** (1.8 m, then 1.0). I did not rebuild it |
| For a person, going back only as fast as the man comes is best | **Yes from the start, in the data.** After a run-up the order turns round, and it says so. I did not rebuild that man |
| Both change over quickly, nothing to mend | **The times, yes.** For (b) it holds only for the first tenths of a second |
| A person "without L2" is passed 4 times in 10, because the rule reaches him only through L2 | **The number, yes; the reason, not shown.** That made-up person does use L2, against a slow man. And with L2 held near the rule gives no gain either (18 and 20) |
| The replay message should be mended | **Yes.** The same 36 draws every time |

**What I would change in the next steps.** Put a letter with the rule alone (t1) beside L, or say on the page that L also changes the attacker's ball; otherwise CJ judges two things as one. And do not count on the rule for a person who guards: step 3, the help while he runs, is the only one of the steps that is meant for him, so it should not wait for L.
