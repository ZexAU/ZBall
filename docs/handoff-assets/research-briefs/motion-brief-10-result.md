# ZBall motion brief 10: reading intent from the stick

Dec 16, 2026 · @CJ

## Summary

Shipped sports games publish their feel goals and their rating rules, but not their stick thresholds: the only hard numbers for reading intent come from platformers, fighting games, a Nintendo patent and engine defaults.

- **What the numbers say.** Shipped code separates a steer from a reversal by angle and speed together (Super Mario 64: about 100° and a minimum speed), and a deliberate flick from a drift by how far the stick travels in about 33 ms (Melee: 75% of range in 2 frames). A Nintendo patent confirms an expected direction after 5 frames and an unexpected one after 12, with a 5° hysteresis band.
- **How sports games use ratings.** FIFA/FC, Madden and NBA 2K all leave the stick reading the same for every player. Ratings change how fast animations play, how fast one transition can follow another, and which move sets a player can equip.
- **Commitment.** Every series has moved toward more cancels over time (2K post and shot cancels, FC's stated aim to reduce "locked in" feel), and the loudest complaints are momentum carried for 3 to 5 steps after a direction change and "half-second lag" on turns. No game publishes its cancel windows.
- **Latency.** Fast games show first movement 1 to 4 frames after input; the heaviest realistic one measured (Red Dead Redemption 2) takes 355 to 435 ms end to end. Research puts the start of lost agency over a delayed body at about 125 to 210 ms, and a lab study found players blame a 150 ms delay on "bad controls" without noticing it.
- **Recommendation in one line.** Show a visible body response within about 100 ms of any stick change, decide the plant only on the last swing before it, and read release, reversal, cut and adjustment from angle, speed and how fast the stick moved, each with hysteresis, all as tunable values.

The main gaps: no measured input latency for NBA 2K or Madden, no published cancel window in any sports game, no measured stick snapback duration, and no study showing that a delay explained by the body is tolerated longer. YouTube frame measuring was not possible here, so no teardown video was frame-counted for this brief.

## 1. How sports games pick starts, stops and plants

No shipped sports game publishes its stick-to-speed curve, its plant-versus-lean angle, or whether animation or code owns the position. What they do publish shows a common direction: code decides where the body goes, and the legs are fitted to it afterwards.

| Game and year | What is chosen from the stick | Who owns position | Source |
| --- | --- | --- | --- |
| NBA 2K21 next-gen (2020) | Micro-adjustments become "procedural steps instead of sliding their feet"; left-stick taps on defense give quick steps | Code, with feet fitted after \[inferred from the wording\] | [PlayStation Blog](https://blog.playstation.com/?p=342188) |
| NBA 2K21 (2020) | Right stick: tap = quick 1-to-1 move, hold = size-up, tap with sprint = momentum move | Not stated | [PlayStation Blog](https://blog.playstation.com/2020/08/13/nba-2k21s-new-gameplay-features-revealed/) |
| NBA 2K22 (2021) | Flick speed sets dribble speed: "flicking the stick quickly results in quicker dribbles" | Not stated | [Gameplay deep dive](https://blog.playstation.com/2021/08/31/nba-2k22-gameplay-deep-dive/) |
| NBA 2K25 (2024) | Pre-scripted transitions between clips replaced by "one holistic, dynamic piece of motion"; about 9,000 new animations | Not stated | [Microsoft Game Dev](https://developer.microsoft.com/en-us/games/articles/2024/09/closer-look-at-nba-2k25-proplay-system/) |
| NBA 2K26 (2025) | Machine-learned "lower-body pose matching" refits legs and feet live so players "launch, plant, and cut"; screeners turn 45° or 180° on left-stick taps | Code, legs adapt \[inferred\] | [Courtside Report](https://nba.2k.com/2k26/courtside-report/gameplay/) |
| NBA 2K27 (2026) | Defensive cutoff: right-stick flick = one quick step, hold R2 = larger lunge | Not stated | [Gameplay features](https://nba.2k.com/2k27/features/gameplay/) |
| FIFA (GDC 2010) | Turn clips are "procedurally altered" to hit a point at a given time | Animation, warped toward the controller target \[inferred\] | [McComas and Sanmiya, GDC 2010](https://gdcvault.com/play/1012342/Animation-Warping-for-Responsiveness-in) |
| FIFA 22 (2021) | A network sets stride and cadence on the approach to the ball; Explosive Sprint only partly works when not moving straight | Not stated | [Pitch Notes](https://www.ea.com/ea-play/news/pitch-notes-fifa-22-gameplay-deep-dive) |
| EA FC 26 (2025) | Clip choice depends on ball distance, input angle and speed; coverage rules relaxed so clips "start faster" | Not stated | [Responsiveness update](https://forums.ea.com/blog/ea-sports-fc-game-info-hub-en/ea-sports-fc%E2%84%A2-26--pitch-notes---gameplay-responsiveness-update/12353372) |
| Madden 11 / NCAA 11 (2010) | The game slows the runner just enough to make the requested turn, scaled by ratings; a gradual curve keeps speed, a sharp push trades speed for a tight cut; lean from acceleration | Code ("go where you are pressing") | [GameSpot](https://www.gamespot.com/articles/madden-nfl-11-locomotion/1100-6257086) |
| Madden NFL 25 (2013) | Tap a modifier = stutter step; hold = slow down for precise moves | Not stated | [EA](https://www.ea.com/en-gb/news/madden-nfl-25-run-free) |
| NBA Live 19 (2018) | "Real Player Motion" for direction change; no numbers | Not stated | [Operation Sports](https://www.operationsports.com/nba-live-19-gameplay-improvements-detailed) |

Three patterns matter for ZBall. First, every series treats a small correction differently from a real direction change: 2K steps it, Madden 11 scales the speed loss by how sharp the push is. Second, the size of a move is picked from how the stick is moved (tap, hold, flick speed), not only where it points. Third, the Madden 11 rule, slow down only as much as the turn needs, is the closest published match to a physics-first model.

No source was found for The Basketball Classics, NBA Playgrounds or indie physics basketball games.

## 2. Stick release against small deflections

A scaled radial dead zone of 0.15 to 0.25 is the industry range, and the published intent rules all combine an angle or magnitude band with a short time window and hysteresis. Values are fractions of full stick range unless stated.

### Dead zones and hardware noise

| Source | Inner dead zone | Other values | Sample | Link |
| --- | --- | --- | --- | --- |
| Microsoft XInput constant | 0.24 left, 0.265 right \[7849 and 8689 of 32767, converted\] | "may vary from unit to unit" | Vendor guidance | [Microsoft](https://learn.microsoft.com/en-us/windows/win32/xinput/getting-started-with-xinput) |
| Unity Input System default | 0.125 | Outer 0.925, radial, rescaled between | Engine default | [Unity docs](https://docs.unity3d.com/Packages/com.unity.inputsystem@1.0/api/UnityEngine.InputSystem.InputSettings.html) |
| Unreal legacy axis config | 0.25 | Author suggests down to 0.05 | Third-party tutorial | [Versluis](https://versluis.com/2020/05/how-to-setup-dead-zones-for-game-pads-in-unreal-engine) |
| Josh Sutphin | 0.1 to 0.2 typical; 0.25 for a worn OUYA pad | Recommends scaled radial: no visible edge | Developer article | [Game Developer](https://www.gamedeveloper.com/disciplines/doing-thumbstick-dead-zones-right) |
| Minimuino comparison | About 0.2 for cheap pads | Hybrid (scaled radial then sloped axial) passes 5 of 6 tests | Open-source study | [GitHub](https://github.com/Minimuino/thumbstick-deadzones) |
| Steam Deck calibration | Minimum about 0.06 \[2000 of 32767, converted\] | — | Forum report | [Steam](https://steamcommunity.com/app/1675200/discussions/2/3761104682792152736) |
| DualSense, measured | None in hardware | Centre error 3.0% left, 2.3% right; 8-bit; 2.85 ms stick latency wired | 1 unit | [Gamepadla](https://gamepadla.com/sony-dualsense.html) |
| Xbox Series pad, measured | None in hardware | Centre error 4.7% left, 6.5% right; about 125 Hz polling; 8.3 to 13.3 ms stick latency | 1 unit | [Gamepadla](https://gamepadla.com/xbox-core-controller.html) |

The engine defaults (0.125 to 0.25) sit well above the measured centre errors (up to 6.5%), so a dead zone around 0.15 is safe on new pads and 0.25 covers worn ones.

### Rules that turn stick motion into intent

| Game or source | Rule | Numbers | Link |
| --- | --- | --- | --- |
| Super Mario 64 (decompiled) | Turnaround only if stick is far from facing and speed is high; below the angle, facing turns at a capped rate | Over about 100° \[0x471C converted\] and speed ≥ 16 units; steer cap about 11.25° per frame | [sm64 source](https://cdn.jsdelivr.net/gh/n64decomp/sm64@master/src/game/mario_actions_moving.c), [Ukikipedia](https://ukikipedia.net/wiki/Walking) |
| Melee (UCF fix) | A dash-back counts if the stick travels far in a short time; slow travel is a tilt turn | Dead zone 0.2875; dash ≥ 0.8; over 75% of range in 2 frames (about 33 ms) | [UCF](https://smashboards.com/ucf) |
| Smash series | Dash only if the stick reaches the dash zone within 2 frames of leaving the dead zone; otherwise wait until it returns to centre | Smash turn 0.8 to 1.0 reverses on frame 1; tilt turn 0.28 to 0.78 reverses on frames 5 to 9 | [critpoints](https://critpoints.net/2015/12/28/the-smash-bros-movement-system/), [SmashWiki](https://www.ssbwiki.com/Turn) |
| Nintendo patent US 11,247,121 | Direction confirmed only after it holds; boundaries shift to keep the previous direction | First test only above 0.9; sectors about ±40°; 5° hysteresis; 5 frames if expected, 12 if not (about 83 and 200 ms) | [Patent](https://www.patentarcade.com/video-game-patent/US11247121/computer-readable-non-transitory-storage-medium-having-game-program-stored-therein-game-system-game-apparatus-and-game-processing-control-method-for-correct-direction-determination) |
| ALS-Refactored (Unreal) | Direction bands with hysteresis; brake when acceleration opposes velocity | Forward half-angle 70°, 5° hysteresis; brake if acceleration · velocity < 0 | [GitHub](https://github.com/Sixze/ALS-Refactored/blob/main/Source/ALS/Private/AlsAnimationInstance.cpp) |
| Lyra-style user setup | Pivot when input is far from facing | ≥ 60° (forum, not Epic's code) | [Unreal forum](https://forums.unrealengine.com/t/ue5-6-locomotion-state-machine-pivot-direction-change-occasionally-fails-to-trigger/2732550) |
| Snapback fix (OpenGCC firmware) | On release the stick overshoots past centre; hold output at centre and restart the timer each time it crosses centre | No hold time given; one worn stick stayed past a dash threshold for 28 ms, a new one 12 ms | [OpenGCC wiki](https://github-wiki-see.page/m/ZadenRB/OpenGCC_Firmware/wiki/Joystick-Snapback), [Kadano](https://sites.google.com/view/kadanosnapback/home) |
| Turn animation guidance | Banking for small angles; 45° and 90° turn clips "cut control"; a 180° trigger must be "high enough to confirm the player really wanted" it | No numbers | [Animotionx](https://www.animotionx.com/en/post/building-a-turn-in-gameplay-animation-the-angle-under-tension) |

The published reversal angles disagree: 60° (Lyra-style setup) against about 100° (Super Mario 64). The difference fits their purpose: 60° starts a pivot clip at walking speed, 100° starts a skid only at speed. No shipped sports game publishes either number.

### How precisely players move the stick

| Study | Finding | Sample | Link |
| --- | --- | --- | --- |
| Natapov, Castellucci and MacKenzie, 2009 | Stick throughput 1.48 bits/s, 6.58% errors (mouse 3.78) | n = 15 | [GI 2009](https://www.yorku.ca/mack/gi2009.html) |
| Natapov and MacKenzie, 2010 | 1.68 bits/s novices, 2.01 advanced; players overshoot when stopping on target | n = 20 | [FuturePlay 2010](https://www.yorku.ca/mack/FuturePlay1.html) |
| Park et al., 2026 | Endpoints aimed at half deflection land beyond it; direction bias clockwise with the left thumb | n = 20 | [Abstract](https://scholarbro.com/p/542807-directional-bias-and-bilateral-symmetry-in-thumbstick-control-an-empi) |
| Informal blog test | Mean aiming error 10.4° to 10.9°, median 8.8° to 9.2° | n = 8, not peer reviewed | [Blog](http://horriblepain.com/2021/02/joystick-accuracy-test/) |

Players aim about 9 to 11° off the direction they mean and overshoot partial deflections, so a band for "small adjustment" narrower than about ±15° would be tripped by aiming error alone \[inferred from the two rows above\].

**No source found:** thumb tremor in stick units, measured snapback overshoot in ms on modern pads, or any sports game's rule for keeping small corrections from triggering a brake.

## 3. Commitment and cancelling

Every series has added cancels over time, and none publishes how long its cancel windows are. The common rule is that steering continues during a move and a new stick input can break out of it, with cost (speed or stamina) used to stop spamming.

### What each game lets you change after a move starts

| Game and year | What can still change it | Cost or limit | Link |
| --- | --- | --- | --- |
| NBA 2K21 next-gen | Body-up "rides that neither player will feel stuck in"; good handlers "can also hard stop out of a ride" | Rating-gated | [PlayStation Blog](https://blog.playstation.com/?p=342188) |
| NBA 2K22 | Post moves are "cancels and aborts": start a post spin, then move the left stick | — | [Deep dive](https://blog.playstation.com/2021/08/31/nba-2k22-gameplay-deep-dive/) |
| NBA 2K25 | Shot cancel: "break out of any advanced shot at any time" | — | [Courtside Report](https://nba.2k.com/2k25/courtside-report/gameplay/) |
| NBA 2K23 to 2K26 | Hard launches and repeated cuts allowed but spend adrenaline; after 3 boosts "speed and acceleration are decreased significantly" | 3 boosts per possession (2K23) | [NBA-Live.com](https://www.nba-live.com/nba-2k23-gameplay-enhancements-blog/), [Wang FAQ](https://www.nba2klab.com/nba-2k26-mike-wang-faqs) |
| FIFA 22 | Composed ball control holds only while the stick is still; a sudden stick change exits it; some skill moves cancel with LT+RT | — | [Pitch Notes](https://www.ea.com/ea-play/news/pitch-notes-fifa-22-gameplay-deep-dive) |
| EA FC 24 | Passes and shots cancel into skill moves or an effort touch | — | [Deep dive](https://www.ea.com/news/fc-24-gameplay-deepdive) |
| EA FC 26 | Changes aimed "to diminish the feeling of being 'locked in' to animations"; faster deceleration for all players | — | [Deep dive](https://forums.ea.com/blog/ea-sports-fc-game-info-hub-en/ea-sports-fc-26--pitch-notes---gameplay-deep-dive/12371925) |
| Madden 21 | "All evasive ball carrier moves can now be naturally steered with Left Stick input" | Scaled by move ratings | [Gridiron Notes](https://ea.com/en-us/news/gridiron-notes-madden-nfl-21-closed-beta-feedback-07-28) |
| Madden 26 | Recovery after contact branches later; runners no longer "change direction while falling" | A deliberate lock | [Deep dive](https://forums.ea.com/blog/madden-nfl-game-info-hub-en/madden-nfl-26-gameplay-deep-dive/12264662) |

Madden 26 is the one case of a game adding a lock on purpose: once the body is falling, the stick no longer steers. That matches ZBall's rule that a planted foot is committed.

### How players react

| Game | What players or critics said | Who | Link |
| --- | --- | --- | --- |
| NBA 2K20 | Players keep "3-5 steps" of unwanted momentum after a direction change; "that's NOT the way a human body moves" | Forum | [NLSC forum](https://forums.nba-live.com/viewtopic.php?p=2006258) |
| NBA 2K25 | Movement "felt like dragging weights on your ankles" | Critic | [NewGameNetwork](https://www.newgamenetwork.com/article/2917/nba-2k26-review-shooting-movement-and-missed-potential) |
| NBA 2K26 | "players cut with intent"; "feels just a little slicker" | Critics | [NewGameNetwork](https://www.newgamenetwork.com/article/2917/nba-2k26-review-shooting-movement-and-missed-potential), [TechRadar](https://www.techradar.com/sg/gaming/nba-2k26-review) |
| NBA 2K26 | Streamer: "They 1,000% slowed the dribbling down"; Mike Wang: "Nothing has changed with shooting or game speed" | Streamer and developer | [Yahoo](https://tech.yahoo.com/gaming/articles/developers-respond-complaints-shooting-game-220219340.html) |
| EA FC 25 | "that half-second lag when I try to turn" | Forum | [EA forum](https://forums.ea.com/discussions/fc-25-general-discussion-en/controller-delay-feels-worse-in-fc-25-compared-to-fc-24/12339164) |
| EA FC 26 | "Turning with players feels like they are moving through mud" | Forum | [EA forum](https://forums.ea.com/discussions/fc-26-technical-issues-en/unbearable-heavy-gameplay-and-sluggish-dribbling/13070338) |
| College Football 26 | "Movement in general feels pretty awful right now" | Forum | [EA forum](https://forums.ea.com/discussions/college-football-26-discussion-en/more-feedback-movementball-carrying/12339726) |
| Red Dead Redemption 2 | "11 frames to respond in any way to input" (Dan Lowe, EA Motive tech animator) | Developer, outside the studio | [GamingBolt](https://gamingbolt.com/?p=372357) |

The complaints are about two different things, which ZBall should keep apart: momentum that carries on after the stick changes (2K20, FC 26) and no visible response at all for a while (FC 25, RDR2). The 2K26 dispute shows a third: players can feel a change that developers say is not there, so perceived weight is not only a matter of numbers.

**No source found:** cancel-window lengths in frames or ms for any sports game.

## 4. Latency budgets

Games praised for responsiveness show a reaction 1 to 4 frames after input (about 15 to 65 ms end to end); heavy realistic games sit at 100 ms or more at 30 fps before animation, and Red Dead Redemption 2 reaches 355 to 435 ms. No measurement was found for NBA 2K or Madden.

### Measured delay, input to screen

These rows mix two kinds of figure: system lag (input to any change on screen) and figures that include animation. The second column says which.

| Game | What was measured | Delay | Platform and frame rate | Link |
| --- | --- | --- | --- | --- |
| Valorant | System, end to end | About 16 ms | PC, over 600 fps | [TechSpot (NVIDIA LDAT)](https://www.techspot.com/article/2123-nvidia-reflex-rtx/) |
| Black Ops Cold War | System, end to end | 32 ms (120 fps), 43 ms (60 fps) | PS5 | [AttackOfTheFanboy (NX Gamer)](https://attackofthefanboy.com/news/ps5-xbox-input-latency/) |
| Street Fighter 6 | Button to photon, 100 to 1000 trials | 52.6 ms; 64.7 ms (VRR on) to 100.3 ms (VRR off) | PC 240 Hz; PS5 120 Hz | [fubarduck](https://fubarduck.substack.com/p/enter-the-pro-exploring-platform) |
| Assassin's Creed Valhalla | System, end to end | 62 to 68 ms (60 fps); 116 to 153 ms (30 fps) | PS5 and Xbox Series | [AttackOfTheFanboy (NX Gamer)](https://attackofthefanboy.com/news/ps5-xbox-input-latency/) |
| Mortal Kombat 11 | System, end to end | 78 ms | Xbox One X, 60 fps | [Windows Central (Digital Foundry)](https://www.windowscentral.com/google-stadia-doesnt-run-destiny-2-and-red-dead-redemption-2-4k-resolution-exhibits-more-input-lag) |
| Killzone 2 and 3 | Button to shot | About 149 ms \[116 + 33, inferred\] and 116 ms | PS3 | [Engadget (Digital Foundry)](https://www.engadget.com/2010-11-06-killzone-3-has-considerably-less-lag-than-its-predecessor.html) |
| GTA IV, Skate, Halo 3 | Camera count, adjusted for TV | 8 to 10 frames of 60 (133 to 167 ms) | 30 fps games, 2008 | [Mick West](https://www.gamedeveloper.com/design/measuring-responsiveness-in-video-games) |
| Heavenly Sword | Includes animation | 7/60 s to start an attack, 18/60 s (300 ms) "to start to turn around" | PS3, 2008 | [Mick West](https://www.gamedeveloper.com/design/measuring-responsiveness-in-video-games) |
| Red Dead Redemption 2 | Frames to any visible response | 11 frames (about 330 to 367 ms at 30 fps, inferred); Spider-Man 3, Destiny 2 1 | Platform not stated | [GamingBolt (Dan Lowe)](https://gamingbolt.com/?p=372357) |
| Red Dead Redemption 2 | System, end to end | 435 ms Xbox One X; 355 ms PC | Digital Foundry | [Wccftech (Digital Foundry)](https://wccftech.com/red-dead-redemption-2-stadia-less-latency-xbox-one-x/) |
| EA FC 24 | Includes animation: button release to ball contact | 250 to 683 ms, 5 clips | Player's own 60 fps capture | [EA forum](https://forums.ea.com/discussions/fc-24-general-discussion-en/ive-measured-the-input-delay-and-here-are-the-results/12118721) |

Two RDR2 figures disagree: about 330 to 367 ms (Lowe, frames to first response, inferred at 30 fps) against 435 ms (Digital Foundry). Digital Foundry's figure probably includes display and pipeline time \[inferred\]. Mick West's Heavenly Sword row is the clearest case of the same game responding 2.5 times slower to a turn than to an attack, which is the ZBall situation.

### How much delay players notice and tolerate

| Study | Finding | Sample | Link |
| --- | --- | --- | --- |
| Raaen and Eg | Button-to-flash delay accepted at 39 ms median (14 to 85 ms between quartiles); usually missed below 51 to 90 ms | n = 39 | [Simula](https://cms.simula.no/sites/default/files/publications/files/paper_5.pdf) |
| Jörg, Normoyle and Safonova, 2012 | A 150 ms delay made the character "significantly harder to control", yet "none of them mentioned being aware of the delay"; 500 ms was noticed within seconds | n = 18 | [SAP 2012](https://core.ac.uk/download/76389207.pdf) |
| Normoyle and Jörg, 2014 | Snap 0.03 s, blend 0.31 to 0.36 s, most natural clip tree 1.30 to 1.41 s to start a jog or a 90° turn; the natural one was slower to play and rated harder to control, and players did not rate it more natural | n = 67 players, 12 viewers | [MIG 2014](https://core.ac.uk/download/76389183.pdf) |
| Waltemate et al., 2016, full-body VR avatar | Motor performance hurt above 75 ms; agency and ownership start to fall between 125 and 210 ms, but do not break even at 350 ms | n = 10 | [TU Dortmund](https://cg.cs.tu-dortmund.de/publications/2016-latency.pdf) |
| Virtual hand illusion | Ownership held to 210 ms, lost by 330 ms; agency held to 330 ms, lost by 450 ms | n = 18 | [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6255939/) |
| Wen et al. | When an action succeeds, people are less likely to notice its delay | n = 16 per experiment | [UCL](https://discovery.ucl.ac.uk/1567818/1/Wen_manuscript_delay_2nd_revision_May2017.pdf) |
| Claypool, 2022, navigation | Each extra 100 ms cost 4.4 points of score and 0.5 on a 5-point quality scale, linearly from 25 to 375 ms | n = 30 | [CHI 2022](https://web.cs.wpi.edu/~claypool/papers/nav-chi-22/paper.pdf) |
| Claypool and Claypool, 2006 | Third-person sports games (Madden) showed no performance drop until after 500 ms of network delay | Review | [WPI](https://ftp.cs.wpi.edu/pub/techreports/pdf/06-13.pdf) |
| Sony CSL, Malleable Embodiment | An avatar shifted toward the past feels "heavier, dull"; toward the future, "lighter, nimble" | Not stated | [Sony CSL](https://www.sonycsl.co.jp/en/projects/malleable-embodiment) |

The 500 ms figure from 2006 and the 75 to 210 ms figures from avatar studies disagree because they measure different things: whether a player can still win (network delay, strategic play) against whether the body still feels like theirs. For ZBall's feel, the avatar studies are the right reference \[inferred\].

### Developer statements

- **EA FC 26:** "Delays of even 1 frame can result in a noticeably unresponsive experience"; the game now ships Authentic (realism) and Competitive (responsiveness) tunings. No ms budget. [Pitch Notes](https://www.ea.com/games/ea-sports-fc/fc-26/news/pitch-notes-fc26-gameplay-responsiveness-update)
- **Mick West:** "all games running at 60 fps should shoot for 3/60ths as an ideal response time" (50 ms); driving movement from animation adds frames. [Programming Responsiveness](https://cowboyprogramming.com/2008/05/)
- **Stellar Blade's director:** a deliberate "about a 0.5 second lag" on parries, with the mechanic registered on the press and the animation following. [VGC](https://www.videogameschronicle.com/news/stellar-blade-director-says-half-second-input-lag-when-parrying-and-dodging-is-deliberate)

**No source found:** a measured latency for any NBA 2K or Madden title, a published movement latency target from 2K, Naughty Dog or Insomniac, or a controlled study showing that a delay explained by visible body motion is tolerated longer. The closest evidence points the other way: in Normoyle and Jörg, natural-looking transitions did not buy any tolerance. Swink's *Game Feel* could only be reached through a review, which gives a correction cycle of "under 100 milliseconds" ([review](https://lizengland.com/blog/review-game-feel-by-steve-swink/)).

## 5. Ratings and intent

No game found changes how the stick is read by rating. Ratings change what the body does with the same reading: how fast animations play, how soon one move can follow another, how much speed is kept through a turn, and which move sets a player may use.

| Game and year | What the rating changes | Thresholds or scale | Link |
| --- | --- | --- | --- |
| FIFA 23 | Agility, Dribbling, Reactions: "How quickly animations play out"; Dribbling, Agility, Balance, Reactions: "How quickly the ball carrier can transition between different dribbling animations" | Not given | [Pitch Notes](https://www.ea.com/news/pitch-notes-fifa-23-gameplay-deep-dive) |
| FIFA 21 | Higher Dribbling, Agility, Reactions and Ball Control make touches "quicker, more precise" | "90 is significantly better, and 99 is exponentially superior" | [Pitch Notes](https://ea.com/news/pitch-notes-fifa-21-gameplay-features-deep-dive) |
| FIFA 22 | Controlled deceleration: higher-rated players "can decelerate faster" | Agility, Ball Control and Dribbling ≥ 80 | [Pitch Notes](https://www.ea.com/ea-play/news/pitch-notes-fifa-22-gameplay-deep-dive) |
| EA FC 26 AcceleRATE | Acceleration curve type set by ratings and height | Explosive: Agility ≥ 65, Agility − Strength ≥ 10, Acceleration ≥ 80, ≤ 182 cm; Lengthy: Strength ≥ 65, Strength − Agility ≥ 4, Acceleration ≥ 40, ≥ 183 cm | [Deep dive](https://forums.ea.com/blog/ea-sports-fc-game-info-hub-en/ea-sports-fc-26--pitch-notes---gameplay-deep-dive/12371925) |
| EA FC 23 AcceleRATE (earlier values) | Same idea | Explosive: Agility ≥ 65, gap ≥ 15, Acceleration ≥ 74, ≤ 180 cm | [Pitch Notes](https://www.ea.com/news/pitch-notes-fifa-23-gameplay-deep-dive) |
| EA FC 26 | The user's player is "NOT AFFECTED" by fatigue while controlled; only AI players slow | — | [Deep dive](https://forums.ea.com/blog/ea-sports-fc-game-info-hub-en/ea-sports-fc-26--pitch-notes---gameplay-deep-dive/12371925) |
| Madden 11 | 99 Acceleration / 90 Speed reaches top speed sooner; 90 / 99 wins a long sprint; turns slow the runner by a rating-scaled amount | Example values | [Game Informer](https://www.gameinformer.com/b/news/archive/2010/04/07/madden-blog-reveals-more-info-on-new-locomotion-tech.aspx) |
| Madden 21 | Agile archetype "can turn and change direction faster/smoother"; Bruiser has a "slower rate of turning" | Agile: Agility ≥ 80, under 225 lb; Bruiser: Agility < 80, over 225 lb | [Gridiron Notes](https://ea.com/en-us/news/gridiron-notes-madden-nfl-21-closed-beta-feedback-07-28) |
| Madden 26 | Change of Direction (COD) rating sets cut sharpness and slips on sharp cuts in rain or snow; "a 4.2 is a 4.2" | — | [Deep dive](https://forums.ea.com/blog/madden-nfl-game-info-hub-en/madden-nfl-26-gameplay-deep-dive/12264662) |
| NBA 2K26 | "The speed and tightness of changing directions will vary based on ratings and dribble style"; main rating is Speed with Ball | Momentum cross tier 3 at Ball Handle ≥ 85, tier 2 at 60 to 84 | [Wang FAQ (community transcript)](https://www.nba2klab.com/nba-2k26-mike-wang-faqs) |
| NBA 2K24 | Dribble styles gated by rating and height | Kyrie style: Speed with Ball ≥ 90 and under 6'5" | [Dexerto (community)](https://dexerto.com/nba-2k/all-nba-2k24-dribble-animation-requirements-crossovers-size-ups-more-2287090) |
| NBA 2K27 | Cutoffs "powered by your player's Speed and Agility ratings" | — | [Gameplay features](https://nba.2k.com/2k27/features/gameplay/) |

The pattern is consistent across all three series: the stick and its thresholds stay identical, and the rating scales the physical response (deceleration, turn rate, transition time). FIFA 21's "99 is exponentially superior" suggests a convex curve at the top of the scale, but no curve is published. Rating gates on move sets (2K, FC AcceleRATE) are a second tool that changes the options, not the feel of the stick.

## What this means for a procedural model

Read intent from three measures each frame, classify it with hysteresis, show a body response at once, and fix the plant late. The defaults below are starting points drawn from the sources above; every one is a tunable feel value, and the ones marked \[inferred\] have no direct source.

### Three measures per frame

After a scaled radial dead zone, compute the stick vector s, its angle θ from the current velocity, and how far it moved in the last 33 ms:

```latex
m = \frac{|s_{raw}| - d_{in}}{d_{out} - d_{in}} \text{ clamped to } [0,1], \qquad \theta = \angle(s, v), \qquad \dot{s} = \frac{|s_t - s_{t-33\,ms}|}{33\,ms}
```

A fast stick move (large ṡ) confirms a new intent at once, as Melee does; a slow one must hold for a short time, as in the Nintendo patent.

### Tunable values

| Value | Default | Range to test | Basis |
| --- | --- | --- | --- |
| Inner dead zone d\_in | 0.15 | 0.10 to 0.25 | Engine defaults 0.125 to 0.25; measured centre error up to 6.5% |
| Outer dead zone d\_out | 0.95 | 0.90 to 0.98 | Unity default 0.925 |
| Release hold time | 50 ms, timer restarts on each centre crossing | 30 to 100 ms | Snapback held past threshold 12 to 28 ms (Kadano); OpenGCC rule \[hold time inferred\] |
| Adjustment band | θ < 25° | 15 to 35° | Players aim 9 to 11° off target \[band inferred\] |
| Reversal angle at full speed | θ ≥ 110° | 90 to 135° | Super Mario 64 about 100°; Lyra-style 60° is for walking pivots |
| Minimum speed for a braking reversal | 2.5 m/s | 1.5 to 3.5 m/s | Super Mario 64 gates by speed \[value inferred\]; below it, a pivot step instead |
| Hysteresis on every angle band | 8° | 5 to 10° | Nintendo patent and ALS use 5° |
| Flick confirmation | stick moves ≥ 0.75 of range within 33 ms | 0.6 to 0.9 in 33 to 50 ms | Melee UCF: 75 units in 2 frames |
| Slow-move confirmation | 80 ms held | 50 to 200 ms | Nintendo patent: 5 frames expected, 12 unexpected |
| First visible body response | ≤ 100 ms after the stick change | 66 to 125 ms | Agency starts to fall at 125 to 210 ms (Waltemate) |
| System latency target | ≤ 66 ms at 60 fps | 50 to 83 ms | Fighting games and 60 fps action games |

### Rules

- **Steer below the adjustment band.** Rotate the velocity target at a capped turn rate, limited by the lateral acceleration the body can make (Brief 2's cut and turn data), with lean from the existing acceleration term. No plant, no brake.
- **Cut between the bands.** Place the next outside foot as a plant and set the exit speed from the angle, slowing only as much as the angle needs (Madden 11's published rule). Exit speed as a function of angle comes from Brief 2.
- **Reverse above the reversal angle and speed.** Start braking steps at once, so the body visibly responds within the latency target; place the plant from the capture point (Brief 7), and let the stick at touchdown choose the relaunch direction.
- **Release.** Start braking on the first frame in the dead zone, but only commit to a stop once the release hold time has passed; until then, braking steps stay cancellable, as now.
- **Keep the stick read identical for every player.** Ratings scale the response, not the thresholds: braking rate, turn-rate cap, plant contact time, and the half-life of transitions (the route all three series take).

### Placeholders: keep, change or drop

| Current rule | Verdict | Change |
| --- | --- | --- |
| Releasing the stick is the intention to stop | Keep, change | Add the release hold time with a timer that restarts on centre crossings, so snapback and quick re-aims (crossovers) don't start a full stop |
| A stick far from the current run is a brake, plant and launch | Keep, change | Gate by speed as well as angle, add hysteresis, and confirm by flick or by hold time; below the minimum speed, a pivot step replaces the brake |
| A plant on the floor is committed; braking steps cancel if the stick goes back or is released | Keep | Let the stick still steer the relaunch direction during the plant's stance, within a cone (Madden 21 steers mid-move; Madden 26 locks only while falling) \[cone width untested\] |
| Input decides what is attempted; nothing locks the player in; every feel value adjustable | Keep | Add a visible body response within about 100 ms as a hard rule, and expose every value in the table above |

## Recommendation: reading release, reversal, cut and small adjustment

Use one classifier on angle, speed and stick speed, start a visible but cancellable body response within 100 ms, and fix only the plant itself. This keeps ZBall's current rules and adds the three things the sources agree on: a speed gate, hysteresis, and fast-flick confirmation.

| Intent | How to read it | Main risk | How to reduce it |
| --- | --- | --- | --- |
| Release (stop) | Stick in the dead zone; braking starts at once, the stop commits after a 50 ms hold, timer restarts on each centre crossing | Snapback or a quick re-aim through centre (a crossover) reads as a stop and costs speed | Hold timer with restart; braking steps stay cancellable; measure snapback on the target pads, since no modern measurement exists |
| Reversal | θ ≥ 110° and speed ≥ 2.5 m/s, confirmed by a fast flick or an 80 ms hold, with 8° hysteresis | Too low an angle turns sharp cuts into full brakes; too high leaves a wide angle that does nothing useful; the hold adds 80 ms of delay | Response starts during the hold (lean, shortened step) so it reads as weight, not lag; a flick skips the hold; test 90 to 135° |
| Cut | 25° ≤ θ < 110°: plant on the next outside foot, exit speed set by the angle | The foot that must plant may be mid-swing on the wrong side, adding a step and feeling ignored | Allow a crossover-step cut and a same-side cut, choosing by gait phase; this is where "3 to 5 steps of momentum" complaints come from in 2K20 |
| Small adjustment | θ < 25°: steer at a capped turn rate, no plant | Players aim 9 to 11° off and overshoot, so a narrow band makes tiny corrections brake; a wide band makes real cuts feel mushy | Band set from playtest; hysteresis so a held angle doesn't flicker between steer and cut |
| Keep running | Stick held near the current direction at speed | Drift past the dead zone on worn pads slowly bends the run | Dead zone 0.15 to 0.25 and a centre-error check at start-up |

Risks that cut across every rule:

- **Delay players can't name.** A 150 ms delay made characters "significantly harder to control" without anyone noticing it (Jörg 2012), so playtest feedback will say "heavy" or "bad controls", not "lag". Measure stick-to-first-response in frames on every build.
- **Realism does not buy tolerance.** In Normoyle and Jörg (n = 67), the most natural transitions were rated harder to control and not more natural by players. The body explaining a delay is not proven to make it acceptable.
- **Ratings changing the stick.** If thresholds or confirmation times vary by rating, controls feel different between players; scale only the body's response, as FC, Madden and 2K do.
- **Two series patched the other way.** FC 26 faster deceleration and 2K's yearly "tighter stops" show realistic-heavy settings tend to be loosened after release. An Authentic and a Competitive tuning, as FC 26 ships, is one way to keep both.

The weakest points of this recommendation are the 2.5 m/s speed gate, the 25° adjustment band and the 50 ms release hold: each is inferred from non-sports games or human-factors data and needs a playtest.

## Sources

Every page cited above was opened on 16 December 2026 and is linked in its own table row. Where a page reports someone else's measurement (for example a news site quoting Digital Foundry), the row names both. Forum posts, community FAQ transcripts and one blog test are labelled as such; they show what players report, not measured fact. YouTube frame-by-frame measuring was not possible here, so no video was frame-counted.

The primary sources the recommendation rests on most:

- [Measuring Responsiveness in Video Games](https://www.gamedeveloper.com/design/measuring-responsiveness-in-video-games) and [Programming Responsiveness](https://cowboyprogramming.com/2008/05/), Mick West, 2008
- [Trade-Offs Between Responsiveness and Naturalness](https://core.ac.uk/download/76389183.pdf), Normoyle and Jörg, MIG 2014
- [Study of a 150 ms delay in character control](https://core.ac.uk/download/76389207.pdf), Jörg, Normoyle and Safonova, SAP 2012
- [The impact of latency on perceptual judgments and motor performance](https://cg.cs.tu-dortmund.de/publications/2016-latency.pdf), Waltemate et al., 2016
- [Can gamers detect cloud delay?](https://cms.simula.no/sites/default/files/publications/files/paper_5.pdf), Raaen and Eg
- [US 11,247,121, correct direction determination](https://www.patentarcade.com/video-game-patent/US11247121/computer-readable-non-transitory-storage-medium-having-game-program-stored-therein-game-system-game-apparatus-and-game-processing-control-method-for-correct-direction-determination), Nintendo
- [Super Mario 64 decompiled movement code](https://cdn.jsdelivr.net/gh/n64decomp/sm64@master/src/game/mario_actions_moving.c) and [Melee UCF](https://smashboards.com/ucf)
- [Doing thumbstick dead zones right](https://www.gamedeveloper.com/disciplines/doing-thumbstick-dead-zones-right), Josh Sutphin
- [Madden NFL 11 locomotion](https://www.gamespot.com/articles/madden-nfl-11-locomotion/1100-6257086), GameSpot, 2010
- [FIFA 23 gameplay deep dive](https://www.ea.com/news/pitch-notes-fifa-23-gameplay-deep-dive) and [FC 26 responsiveness update](https://forums.ea.com/blog/ea-sports-fc-game-info-hub-en/ea-sports-fc%E2%84%A2-26--pitch-notes---gameplay-responsiveness-update/12353372), EA
- [NBA 2K26 Courtside Report](https://nba.2k.com/2k26/courtside-report/gameplay/), 2K
