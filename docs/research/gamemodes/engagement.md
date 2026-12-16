# What keeps it interesting: bots, roguelikes and simple loops

Written 16 Dec 2026 by the game-mode research chat (Agent project), for CJ. Research only: no task, no game change. Code
references are to `main` on 16 Dec 2026.

## What CJ asked for (16 Dec 2026, his words)

"how bout just some sweeping research. what do players online like about bots, roguelikes, and single player games that keep it
interesting with a simple gameplay loop."

## Summary

Across all three, the same thing keeps coming up: players stay when they **feel they caused what happened**. They stay with a bot
when it plays fair and its intent can be read. They stay with a roguelike when each run is short, different, and losing still moves
them forward. They stay with a simple loop when it has a skill ceiling they can keep climbing and every action feels good. They leave
when they suspect the game decided the result for them: rubber-banding, "comeback logic", psychic AI.

That matches ZBall's design principles closely (predictable outcomes, counters not dice, the body gates everything). The research
mostly says ZBall is aiming at the right thing, and points to a few gaps worth filling: bots that show their intent and make
believable mistakes, short runs with progress that survives a loss, a daily seed, and practice tools that let skill grow.

## 1. Why people play at all

The best-supported model is self-determination theory. Ryan, Rigby and Przybylski (2006) found across four studies that the needs
for **autonomy** (my choices matter), **competence** (I am getting better and it shows) and **relatedness** (other people, or
characters) each independently predict enjoyment and wanting to play again. Competence and autonomy were also tied to how intuitive
the controls feel ([Ryan, Rigby and Przybylski 2006](https://www.rochester.edu/warner/lida/wp-content/uploads/2022/11/02bfe513dd59366750000000.pdf)).
A later paper from the same group argues that what makes a game appealing, and whether it is good for the player, both come from
meeting these three needs ([Przybylski, Rigby and Ryan 2010](https://repository.essex.ac.uk/7228/)).

Everything below is one of those three needs, met or broken.

## 2. Bots

### What players like

| Pattern | Evidence | ZBall today | Gap |
|---|---|---|---|
| **Same rules as the player** | Bungie's Halo AI talk: enemies should not do or see things the player can't; "no psychic AI" ([GDC 2002 notes](https://www.halo.bungie.org/misc/gdc.2002.haloai/talk.html?page=6)). Halo's AI senses the player by sight and sound, not by knowing where they are ([summary](https://saltwatercowboy.github.io/albedo/pages/article-26-10-24.html)). | Bots go through the shot meter and the same physics (`docs/DECISIONS.md`); reaction lags per IQ (`iqReadLag`, `defReaction`). | Keep it: it is the selling point. |
| **Intent you can read** | Bungie's goals: unpredictable, intelligible (broadcasting intent) and interactive. AI that says what it is about to do looks smart even when its plan is simple ([Game Developer](https://gamedeveloper.com/design/7-ways-to-make-your-ai-smarter)). Subtle behaviour goes unnoticed in a busy fight, so it has to be exaggerated ([Game Developer, Damian Isla](https://gamedeveloper.com/programming/abandoning-subtlety-to-create-immersive-ai-encounters)). | Bot decisions are in the log; on court, intent shows only through movement. | Visible tells: a bot calls for a screen, points, waves for the ball, a defender's stance shows it is overplaying a side. |
| **Smart mistakes** | Halo's "30 seconds of fun": territorial enemies that make "smart mistakes" give the player openings ([Game Developer](https://gamedeveloper.com/game-platforms/in-depth-bungie-on-eight-years-of-i-halo-i-ai)). | IQ components already create errors: poise noise, late reads, bad closeouts (`docs/iq-spec.md`). | Make the mistakes basketball mistakes the player can learn to punish (ball-watching, over-helping, lazy closeouts), not random noise. |
| **Human-like, at your level** | Maia, a chess engine trained on human games, plays the move a person would play, mistakes included, rather than the best move ([Lichess](https://lichess.org/@/lichess/blog/introducing-maia-a-human-like-neural-network-chess-engine/X9PUixUA)). People played over 40,000 games against it on Lichess in its first week ([Engadget](https://www.engadget.com/chess-ai-maia-microsoft-cornell-university-of-toronto-164500790.html)). | Bots are tuned by IQ and learned from sim games (`docs/bot-tuning.md`). | CJ's bug logs are recordings of human play: a bot could learn tendencies from them, as Maia learns from human games. |
| **Personality** | Halo gave each enemy race a personality: a caricature is easier to design and easier to read than a complex portrait ([GDC 2002 notes](https://www.halo.bungie.org/misc/gdc.2002.haloai/talk.html?page=6)). | `src/botprofiles.js` holds learned decision profiles; builds differ. | Named bot personalities (the gunner, the bully, the ball hog), each a readable mix of tendencies. |
| **Pacing, not difficulty** | Left 4 Dead's AI Director builds dramatic highs and lows from how players are doing ([GamesRadar](https://gamesradar.com/making-left-4-dead)); one writer stresses that this is not dynamic difficulty ([Game Developer](https://www.gamedeveloper.com/design/the-discomfort-zone-the-hidden-potential-of-valve-s-ai-director)). Its successors note it mostly relied on tuned randomness and knew little about the player ([NME](https://www.nme.com/news/left-4-dead-veterans-reveal-ai-director-2-0-3097693)). | None (and principle 9 rules out boosting either side). | Pacing that only changes what is *asked of* the player (which scenario, which opponent, when the shot clock is short), never the physics of a play. |

### What players hate

| Pattern | Evidence | ZBall |
|---|---|---|
| **Rubber-banding** | One writer argues that players don't object to difficulty, but to what rubber-banding does to the value of playing well ([CheatCC](https://www.cheatcc.com/articles/why-mario-kart-s-rubber-band-ai-feels-rigged-not-just-hard/)). Reviews still dock otherwise good racers for it ([Steam review](https://steamcommunity.com/app/4078430/discussions/1/594069606514154693/)). | Ruled out by principle 9. |
| **Suspected cheating** | Soren Johnson: players are bad at judging probability, so many are convinced the AI cheats, and games should avoid situations where players even suspect it ([Game Developer](https://www.gamedeveloper.com/game-platforms/analysis-game-ai-our-cheatin-hearts)). | The shot call-out and the bug log already explain outcomes; keep every make chance explainable from what was on screen. |
| **"Comeback logic" in basketball games** | NBA 2K forums have argued for over a decade about a hidden "comeback code" ([Operation Sports](https://forums.operationsports.com/forums/nba-2k-basketball/746034-does-clutch-factor-exist-nba2k14-x-box-one-4.html)); a retrospective of NBA 2K8 lists "blind, psychic interceptions" and "pulling strings with shot percentages" among its frustrations ([NLSC](https://www.nba-live.com/ww-nba-2k8-retrospective-xbox-360-playstation-3/)). | ZBall has none, by design. Saying so plainly (a "no hidden comeback" promise, with the explanations to prove it) answers the oldest complaint in the genre. |

## 3. Roguelikes

| What players like | Evidence | ZBall link |
|---|---|---|
| **Short runs** | Vampire Survivors runs usually end at 15 to 30 minutes, and even a failed run doesn't feel wasted ([Epic Games Store](https://store.epicgames.com/news/vampire-survivors-built-genre-autoshooter-bullet-heaven)). Diablo's creator called it close to mobile in design: every run different, short sessions ([GamesRadar](https://gamesradar.com/diablo-creator-praises-viral-hit-vampire-survivors-says-he-wants-to-make-his-own-small-games)). | Roguelike brief: a run of short games (to 11), not full games. |
| **Escalation (power fantasy)** | Vampire Survivors starts as a lone figure with a whip and grows into a screen-clearing storm ([PC Gamer](https://pcgamer.com/vampire-survivors-creator-didnt-have-a-vision-when-he-started-making-the-game-that-allowed-him-to-quit-his-job)). | The trait catalogue: a run should end visibly stronger than it began, within the "Arcade" label. |
| **Synergies to discover** | Vampire Survivors looks simple, but surviving longer takes mastering synergies and weapon evolutions ([Tampere University Playlab](https://www.tuni.fi/playlab/?p=17330)). Balatro: interlocking mechanics and synergies "that steer you in interesting directions" ([Rogueliker](https://rogueliker.com/balatro-interview/)). | Evolutions in the roguelike brief. |
| **Familiar inputs** | Balatro borrows poker hands everyone already knows ([PC Gamer](https://www.pcgamer.com/i-dont-play-poker-at-all-says-solo-developer-who-made-the-poker-roguelike-i-cant-stop-playing/)); GamesRadar compares its accessibility to Wordle ([GamesRadar](https://www.gamesradar.com/exploring-balatros-hype-its-ingenious-twists-on-poker-and-its-mysterious-creator)). | Basketball is the familiar input: traits named after real basketball ideas (range, touch, bully ball) need no tutorial. |
| **Breaking the game** | Skilled Balatro players score in the millions from a single hand; its own developer says he is "not very good" at it ([TechRadar](https://www.techradar.com/uk/gaming/consoles-pc/balatro-developer-admits-hes-not-very-good-at-his-own-game)). | Let late runs get absurd inside the arcade mode; keep the main game real. |
| **Losing still moves you forward** | Hades put special focus on the moment of death, so that players might almost look forward to it ([VICE](https://www.vice.com/en/article/how-hades-made-a-genre-known-for-being-impossibly-hard-accessible)). Supergiant avoided daily login bonuses and gave the story points of resolution, so players could walk away happily ([Tom's Guide](https://www.tomsguide.com/uk/features/hades-exclusive-interview-supergiant)). | Seasons brief: the long road's permanent reward; a roguelike run that unlocks traits into the pool even when it ends early. |
| **The daily run** | Spelunky's Daily Challenge: one generated run a day, the same for everyone, one attempt, its own leaderboard ([Game Developer](https://gamedeveloper.com/business/-i-spelunky-i-s-new-daily-challenge-destined-to-infuriate-engage-players)). Dead Cells allows unlimited daily attempts and keeps the best ([Game Developer](https://gamedeveloper.com/design/the-24-hour-ticket-examining-daily-runs-)). | A daily seed works with no server: everyone gets the same court rules, traits on offer and opponents. |

## 4. Simple loops that stay interesting

| What players like | Evidence | ZBall link |
|---|---|---|
| **A sandbox for mastery** | Rocket League's Free Play is where most new mechanics are discovered and mastered; it is why the game's skill ceiling is so high ([Dignitas](https://dignitas.gg/articles/rocket-league-the-importance-of-training)). Custom Training lets players build and share their own drills ([PC Gamer](https://www.pcgamer.com/rocket-league-lines-up-customised-training-mode/)). | Free play exists. Missing: shareable drills (a spot, a defender, a goal), as training packs are. The animation viewer's scenarios (`avStart`) are close to this already. |
| **Feel ("juice")** | Jonasson and Purho's talk showed how small finishing touches (screen shake, particles, sound, tweening) make a simple game feel far more alive without new mechanics ([Game Developer](https://gamedeveloper.com/design/video-is-your-game-juicy-enough-)). Research warns that too much juice can make it hard to tell what matters mechanically ([arXiv](https://ar5iv.arxiv.org/html/2011.09201)). | `src/fx.js` already has sound, callouts, camera shake and rim flashes. Keep juice on outcomes (a swish, a block, a dunk) and never on top of what decides a play. |
| **Stories the systems tell** | PC Gamer on Spelunky: not scripted, but players tell stories through it ([PC Gamer](https://pcgamer.com/spelunky-review)). | Physics plus bots already produce stories; the bug log can replay them. A "replay that moment" button would make them shareable. |
| **Keep the right things simple** | Developers of games inspired by Left 4 Dead kept naming the same two strengths: simplicity and replayability ([GameSpot](https://gamespot.com/articles/what-made-left-4-dead-special-according-to-the-devs-making-games-like-it/1100-6503996/)). | One button per idea, as the controls already aim for. |

## 5. What this suggests for ZBall

| Idea | Why | Size | Fits |
|---|---|---|---|
| Bots show their intent | Readable AI feels smart and fair | Medium | Bots, every mode |
| Bot mistakes that are basketball mistakes | Gives the player openings to learn and punish | Medium | Bot IQ |
| Named bot personalities | Easier to read and remember than a number | Small to medium | Bots, seasons, draft |
| "No hidden comeback" stated in the game | Answers the genre's oldest complaint, and is true | Small | Every mode |
| Shareable drills (training packs) | Mastery loop, already half built | Medium | Free play |
| A daily seed | A reason to come back, no server needed | Small | Roguelike, draft |
| Progress that survives a loss | Losing still moves you forward | Small | Roguelike, seasons |
| A bot that learns from CJ's bug logs | Human-like play, Maia's idea | Large | Bots |

## Sources

- [Ryan, Rigby and Przybylski (2006): The motivational pull of video games](https://www.rochester.edu/warner/lida/wp-content/uploads/2022/11/02bfe513dd59366750000000.pdf)
- [Przybylski, Rigby and Ryan (2010): A motivational model of video game engagement](https://repository.essex.ac.uk/7228/)
- [Bungie, GDC 2002: Halo AI talk notes](https://www.halo.bungie.org/misc/gdc.2002.haloai/talk.html?page=6)
- [Halo AI goals summary](https://saltwatercowboy.github.io/albedo/pages/article-26-10-24.html)
- [Game Developer: 7 ways to make your AI smarter](https://gamedeveloper.com/design/7-ways-to-make-your-ai-smarter)
- [Game Developer: Bungie on eight years of Halo AI](https://gamedeveloper.com/game-platforms/in-depth-bungie-on-eight-years-of-i-halo-i-ai)
- [Game Developer: abandoning subtlety (Damian Isla)](https://gamedeveloper.com/programming/abandoning-subtlety-to-create-immersive-ai-encounters)
- [Lichess: introducing Maia](https://lichess.org/@/lichess/blog/introducing-maia-a-human-like-neural-network-chess-engine/X9PUixUA)
- [Engadget: Maia](https://www.engadget.com/chess-ai-maia-microsoft-cornell-university-of-toronto-164500790.html)
- [GamesRadar: the making of Left 4 Dead](https://gamesradar.com/making-left-4-dead)
- [Game Developer: the hidden potential of the AI Director](https://www.gamedeveloper.com/design/the-discomfort-zone-the-hidden-potential-of-valve-s-ai-director)
- [NME: AI Director 2.0](https://www.nme.com/news/left-4-dead-veterans-reveal-ai-director-2-0-3097693)
- [GameSpot: what made Left 4 Dead special](https://gamespot.com/articles/what-made-left-4-dead-special-according-to-the-devs-making-games-like-it/1100-6503996/)
- [CheatCC: why rubber-band AI feels rigged](https://www.cheatcc.com/articles/why-mario-kart-s-rubber-band-ai-feels-rigged-not-just-hard/)
- [Steam review: rubber-banding](https://steamcommunity.com/app/4078430/discussions/1/594069606514154693/)
- [Game Developer: Game AI and our cheatin' hearts (Soren Johnson)](https://www.gamedeveloper.com/game-platforms/analysis-game-ai-our-cheatin-hearts)
- [Operation Sports: comeback code debate](https://forums.operationsports.com/forums/nba-2k-basketball/746034-does-clutch-factor-exist-nba2k14-x-box-one-4.html)
- [NLSC: NBA 2K8 retrospective](https://www.nba-live.com/ww-nba-2k8-retrospective-xbox-360-playstation-3/)
- [Epic Games Store: Vampire Survivors](https://store.epicgames.com/news/vampire-survivors-built-genre-autoshooter-bullet-heaven)
- [GamesRadar: Diablo's creator on Vampire Survivors](https://gamesradar.com/diablo-creator-praises-viral-hit-vampire-survivors-says-he-wants-to-make-his-own-small-games)
- [PC Gamer: Vampire Survivors' creator](https://pcgamer.com/vampire-survivors-creator-didnt-have-a-vision-when-he-started-making-the-game-that-allowed-him-to-quit-his-job)
- [Tampere University Playlab: Vampire Survivors](https://www.tuni.fi/playlab/?p=17330)
- [Rogueliker: Balatro interview](https://rogueliker.com/balatro-interview/)
- [PC Gamer: Balatro and poker](https://www.pcgamer.com/i-dont-play-poker-at-all-says-solo-developer-who-made-the-poker-roguelike-i-cant-stop-playing/)
- [GamesRadar: Balatro's hype](https://www.gamesradar.com/exploring-balatros-hype-its-ingenious-twists-on-poker-and-its-mysterious-creator)
- [TechRadar: Balatro's developer](https://www.techradar.com/uk/gaming/consoles-pc/balatro-developer-admits-hes-not-very-good-at-his-own-game)
- [VICE: how Hades made the genre accessible](https://www.vice.com/en/article/how-hades-made-a-genre-known-for-being-impossibly-hard-accessible)
- [Tom's Guide: Supergiant interview](https://www.tomsguide.com/uk/features/hades-exclusive-interview-supergiant)
- [Game Developer: Spelunky's Daily Challenge](https://gamedeveloper.com/business/-i-spelunky-i-s-new-daily-challenge-destined-to-infuriate-engage-players)
- [Game Developer: daily runs](https://gamedeveloper.com/design/the-24-hour-ticket-examining-daily-runs-)
- [PC Gamer: Spelunky review](https://pcgamer.com/spelunky-review)
- [Dignitas: the importance of training in Rocket League](https://dignitas.gg/articles/rocket-league-the-importance-of-training)
- [PC Gamer: Rocket League custom training](https://www.pcgamer.com/rocket-league-lines-up-customised-training-mode/)
- [Game Developer: is your game juicy enough](https://gamedeveloper.com/design/video-is-your-game-juicy-enough-)
- [arXiv: juice and mechanical clarity](https://ar5iv.arxiv.org/html/2011.09201)
- ZBall: `docs/DECISIONS.md`, `docs/iq-spec.md`, `docs/bot-tuning.md`, `src/botprofiles.js`, `src/fx.js`, `src/animview.js`, `docs/bug-log.md`
