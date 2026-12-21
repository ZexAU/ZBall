1. In real basketball, playing together does make a pair better, and it is measured: new passer-shooter pairs in the NBA shoot about 10% worse on the same quality of shot than after 200 shots together (tracking data 2016-2024, a conference talk, not a peer-reviewed paper).
2. Most of the effect is learned within one season, and teams that kept their rosters won a few more games a year; but the gain flattens and can turn negative after many years together (one NBA study of 23 teams, 14 seasons).
3. Sports games mostly do chemistry as a hidden bonus to ratings from links (same club, same country, friendship); players found these restrictive or could not see them work, and in FIFA 16 the bonus turned out to do nothing for many cards before players noticed (EA confirmed a fault; players suspect it was older).
4. In ZBall today every bot already knows his team-mates' plans perfectly and at once (a pass is thrown to where the receiver's own plan puts him), so the game plays as if every team had perfect chemistry; that is the place chemistry would go.
5. Below are four ways chemistry could be "something a player knows" here (how early he reads a team-mate, whether he reads the plan or only the body, what he remembers of a team-mate's habits, how far he trusts a cut), each with what it changes, how it is learned and what you would see; no recommendation.

---

# K1: Team chemistry

Researcher K1, 21 Dec 2026. Game copy: `work/K1/game` (the zip of commit 15955a0). Scripts: `work/K1/out/chemistry/`.
Every finding below has its place. Things I did not check are listed at the end of each part and in "Not checked".

## Part 1. People: does playing together make a team better, and by how much?

### What is measured

| Finding | Source | Who, how many | How sure |
|---|---|---|---|
| New passer-shooter pairs shoot about **10% worse**, adjusted for shot quality, than the same pairs after **200** catch-and-shoot attempts together. A pair's effective FG% on their first catch-and-shoot together is about **50%**, rising to about **57.5%** by their 100th (league average about 54%). In a pair's second season they start less than 6% below their peak, and the peak is higher. | Ben Alamar & Dean Oliver, "Lessons in Chemistry: Impact of Teammate Familiarity on Shooting in the NBA", MIT Sloan Sports Analytics Conference, 8 Mar 2025 (event page: sloansportsconference.com/event/lessons-in-chemistry-impact-of-teammate-familiarity-on-shooting-in-the-nba); numbers as reported by Kevin Pelton, ESPN, 3 Dec 2025 (espn.com/nba/story?id=47180210) | NBA camera-tracking data, all shots off passes, 2016-2024. Total count of shots: not given in what I could read. Only 79 pairs reached 200 attempts together in 2024-25. | Medium. A conference talk reported by a journalist; I could not read the paper. Both shot quality (location, defender distance) and accuracy over expectation rose with reps, so it is not only "better shots". |
| Example from the same talk: shots off Chris Paul's passes for two Phoenix team-mates in his first season there: eFG% **46.6%** on 74 shots in the first two months, **72.3%** over the last 20 games. | Same talk, via the search summary of the ESPN piece | One trio, one season, small numbers | Low: an anecdote, not the finding. |
| Shared team experience raises team performance, but with **diminishing returns that eventually turn negative**: the curve is an upside-down U. Press summary: teams that did not juggle rosters gained close to **6 wins a season**. | Berman, Down & Hill (2002), "Tacit knowledge as a source of competitive advantage in the National Basketball Association", Academy of Management Journal 45(1):13-31, doi 10.5465/3069282; press release, University of Washington, 6 Jun 2002 | 23 NBA teams, seasons 1980-81 to 1993-94 | Medium-high for the shape (peer-reviewed); the "6 wins" is from the press release, I did not read the paper's table. |
| "Prior shared success" (how often two players were on the same winning team before) predicts wins beyond individual talent in all four sports studied. For basketball the gain in prediction accuracy was modest: **2 to 7 percentage points**; it mattered most in cricket and baseball. | Mukherjee, Huang, Neidhardt, Uzzi & Contractor (2019), "Prior shared success predicts victory in team competitions", Nature Human Behaviour 3:74-81, doi 10.1038/s41562-018-0460-y; Northwestern press | NBA, English Premier League 2002/03-2012/13, MLB 2002-2012, IPL 2008-2012; tested on the following season | Medium-high (peer-reviewed); the 2-7 point figure is from press coverage. |
| Roster continuity (share of minutes from last season's players) and wins: early-season, teams with over 85% returning minutes beat their preseason win line by about **1 win** over ~20 games; teams under 60% were more than **3 wins** behind. Champions returned about **80%** of minutes against a league average of **68%**. A blog fit gives about **0.34 wins per 1% of continuity**. | ESPN (Pelton) early-season piece; Fox Sports 2017 "Keeping the band together"; kevinlitman-navarro.github.io/nba (blog); continuity defined by Basketball-Reference (aws.basketball-reference.com/friv/continuity.html) | NBA, various seasons | Low: a single-season snapshot, a descriptive comparison and a blog regression without controls for team quality. Good teams keep their players, so this mixes cause and effect. |
| Outside sport, same direction: in 1,004 software projects at one firm, a 50% rise in team familiarity (how often each pair had worked together before) went with **19% fewer defects** and **30% fewer budget overruns**; years at the firm did not help, shared projects did. | Huckman, Staats & Upton (2009), Management Science 55(1):85-100; Huckman & Staats, Harvard Business Review 2013 | Wipro, India, 1,004 projects | Medium-high, but one firm, not sport. |
| Airline crews: 11 of 15 accidents (**73%**) where it was known happened on the **first day** the captain and first officer flew together. | NTSB Safety Study SS-94/01 (accidents 1978-1990) | 15 accidents | Low-medium: tiny sample; the report itself warns about context. |

### Turnovers and passing specifically

- **Passing and turnovers by how long two players have played together: none found.** I found no study of pass completion or turnover rate by pair familiarity in basketball or football. The Alamar & Oliver talk reportedly also shows a learning curve "for distributors with new teammates" (ESPN summary), but I could not get its numbers.
- In football research, familiarity with a team-mate's body and movement is proposed as a reason passes connect (Frontiers in Psychology 2022, doi 10.3389/fpsyg.2022.933723), but that is a hypothesis, not a measured pass rate.

### What is believed (coaches, players, researchers' explanations)

- Players describe chemistry as **knowing who will be where**. Stephen Curry, Bleacher Report (Warriors piece, article 2669238): chemistry is knowing "who's going to be where, who might be open" and judging the risk in the moment. That is a description, not a measurement.
- Steve Kerr said Popovich brought him back to San Antonio for "chemistry within the team" (clutchpoints, Kerr on Popovich). Off-court relationships, not on-court timing.
- The researchers' own explanation for Berman et al. is **tacit knowledge**: things a team knows how to do together that are not written in a playbook and leave when players leave. That is their interpretation of the numbers.
- Sport-science work on basketball teams (Bourbousson, Poizat, Saury & Sève 2010, J. Applied Sport Psychology; 2011, Ergonomics, one team of 9 players in an official match) found that during a game **most knowledge was shared by only a few players at a time**, not by the whole team, and changed from moment to moment. Later reviewers argue coordination is made in real time and is not fully set by knowledge shared beforehand. So "the whole team shares one plan" is not what was seen in a real team.

### What this means in plain terms (my summary, not a source's)

- Measured: pairs get better at the same play with reps; most of the gain comes within one season; it shows in shooting after a pass; whole-team effects are real but small next to talent, and they flatten and can reverse after many years.
- Believed, not measured: that the reason is knowing where and when a team-mate will be, timing and trust. Nobody I found measured "how many milliseconds sooner" a familiar team-mate reacts. **Number for reaction time gained by familiarity: none found.**

## Part 2. Games: how others model chemistry, and what players thought

| Game | What chemistry is | What it does | What players said |
|---|---|---|---|
| **FIFA / EA FC Ultimate Team** (to FIFA 22) | A number per player and per squad from links: same club, league, nation, right position. | Low chemistry **lowered** attributes; high raised them. | In 2016 testers found that cards added after launch got no chemistry adjustment at all; EA confirmed "differences in how fitness and chemistry apply to some items" and players suspected the bug went back years (Kotaku; PC Gamer "may have been bugged since 09"; GamesRadar; Game Informer, Jun 2016). A stat that did nothing, and nobody could see it. |
| **FIFA 23 / EA FC 24+ Ultimate Team** | 0 to 3 points per player, 33 for a squad; points from club/league/nation links, manager, Icons. | EA removed the penalty: at 0 chemistry a player plays at his card's attributes; chemistry only **adds** boosts through "chemistry styles"; a substitute gets no chemistry boost (EA Pitch Notes, FIFA 23 FUT Chemistry Update). Exact boost per point: not found in what I read. | Called too complicated for casual players; hybrid squads across many leagues became hard; Icons felt nerfed (realsport101; Charlie Intel). |
| **Football Manager** (Sports Interactive) | **Tactical familiarity**: per tactic and per player, in parts (mentality, passing style, creative freedom, pressing, marking, tempo, width in FM23, per Passion4FM); grows with training and matches; dropping a tactic loses it slowly. **Team cohesion** from squad relationships. FM27 adds "tactical complexity". | SI says poor cohesion shows as players doubling up in the same areas and making poor decisions (FM27 feature page). Formula not published. | A fan test (Right Mate, ~30,000 simulated FM27 matches, Barcelona against 6 La Liga sides): a brand-new 4-3-3 won **47%**, fully learned **55%**, about **9 points** a 38-game season (Ingenuity Fantasy, from a Reddit post). Players generally accept it because it shows on the pitch as positioning mistakes. One club, two formations. |
| **NBA 2K** MyNBA / MyGM | Team chemistry and morale; player "mentalities" can clash (2K27 MyNBA page). | 2K15 MyLeague developer interview: a team with poor chemistry "plays significantly worse" (osftw.com). Size of the effect: not published. A community guide (2K24) says high morale gives a "minor boost to attributes". | Some found team chemistry and player conversations annoying in the old Association mode; it could be turned off (nba-live.com). |
| **NBA 2K** Dynamic Duos | MyTeam (2K20-2K22): two cards that are real-life team-mates get a boost when on the floor together. 2K27 MyNBA: two stars with a Friendship rating of 50+ become a Duo and get attribute boosts while sharing the floor. | A ratings boost for a pair. | Not researched further. |
| **Madden Ultimate Team** | Chemistry per team/scheme; reintroduced in Madden 25 ("on-field performance enhanced depending on how well teammates mesh", Engadget 2013); Madden 22 moved to strategy items; Madden 23 to one "team chemistry" per elite player. | Attribute boosts. | Changed almost every year; fans ask for old chemistry styles back (EA forum). |
| **Out of the Park Baseball** | Relationship scores between players and manager, personality balance; an old developer write-up gives a +2.5% team-balance bonus. | Not published in full. | Players asked for the mechanics; some see a benefit, some see none, some think high-chemistry teams do worse (OOTP forums). Hidden, so nobody can tell. |

Pattern (my reading): almost every game makes chemistry a **number that adds to ratings**, earned by labels (same club, nation, friendship), not by having played together. The one that shows on the pitch as *behaviour* (Football Manager: doubling up, wrong runs) is also the one players test and accept; the hidden ones (FIFA's bug, OOTP) left players unable to tell whether it did anything. **A game that models chemistry as what a player knows about a team-mate's plan or timing: none found.**

## Part 3. Here: how chemistry could work in ZBall

### What the game does now (read in code; checked by running where stated)

- **A pass goes where the receiver's own plan puts him, and the passer knows that plan exactly.** `meetPlan` (src/teammate.js line 55) works out the receiver's run, meet or set; `passTo` (src/passing.js line 104) commits the receiver to that plan and aims the ball at it; the bot's look before passing (`fivePassRead`, src/five.js lines 122-136) reads the lane against the same plan. Passer and receiver share one plan with no delay and no error.
- **The receiver starts acting on a pass a fixed 0.2 s after the passer begins** (`P.meetReact`, src/tuning.js line 298; used at src/teammate.js line 56), the same for every man and every passer.
- **Off the ball, each man sees where every team-mate is going, not only where he is.** `offAlong` (src/offball.js line 28) puts a team-mate on his own chosen run (`offS.to`) to judge spacing; that is the team-mate's private decision, read perfectly. Errors come only from IQ: `spotNoise` (off-ball IQ, src/botiq.js) and `laneMargin` (vision).
- **Opponents are read late and as bodies; team-mates are read now.** Bots act on the floor as they saw it a moment ago (`seenFloor`, `takes`: "where he saw him, run on the way he was going", src/bot.js lines 376-377). Defenders off the ball see opponents late "and his own team-mates now: seeing those late as well made two men trade back and forth every step" (docs/ai-architecture.md line 362).
- **The fumble rule makes read time matter physically**: a pass that reaches a man before his hands are up is fumbled and loose, about 200 ms from when the passer begins, "the same for people and bots" (docs/DECISIONS.md line 82, M170, still to be built).
- Not checked: whether a man a **person** steers has a plan the bots can read. `offAlong` falls back to where the man stands when he has no `offS.to`; I did not trace every path a person's man takes, so I do not know whether bots read a person's runs worse than each other's today. Worth checking, because it touches "the same for people and bots".

So in today's game every team plays with **perfect chemistry**: everyone knows everyone's intent, at once. Chemistry here would mean taking some of that knowledge away for men who have not played together, and giving it back as they do.

### Four ways it could work (options, not a recommendation)

Each is something a player *knows*, not a rating bonus. Each needs a record of shared play per pair (see "How it is learned" in each).

**Option A: How early he reads a team-mate's pass (read time per pair)**
- *What changes*: the receiver's reaction to a pass (`meetReact`, today 0.2 s for all) becomes his ordinary reaction time plus an extra that shrinks as he and this passer play together. The extra could be taken from the read lag bots already have for opponents.
- *How it is learned*: each completed pass between the two (or each possession on the floor together) shortens it, down to his own reaction time. Real number for the size of the gain: **none found**; the only measured curve is the shooting one above (most of it within ~200 shared shots, more in a second season).
- *What a player would see*: with a new team-mate, the receiver starts his step to the ball or sets his feet later; more passes arrive before his hands are up (with M170, fumbled), and more catch-and-shoots come off a late set. With a familiar one he is moving before the ball leaves.
- *Rules*: no dice: a time, and the physics decides. A body never gets faster than his own reaction. Same for people and bots only if a person's receiver is also helped or hurt; a person reacts with his own thumbs, so this option touches only bot receivers. That is the main open question: for a person it would have to be the **bots reading the person** later, not the person.
- *Measured in this game*: see "Read-time test" below.

**Option B: Reading the plan or only the body (what he knows)**
- *What changes*: today a passer, and every off-ball man, reads a team-mate's chosen run (`offS.to`, the meet plan). A man who does not know a team-mate would read him the way bots read opponents already (`takes`): where he is and the way he is going, run on. A familiar one reads where he is going.
- *How it is learned*: per pair, from times the team-mate's run was seen to finish where he chose (a cut that went to the rim, a drift that ended in the corner). A count, not a dice roll.
- *What a player would see*: with strangers, passes thrown at the body or at a straight-line guess, so a cutter who bends his run gets the ball behind him; two men drifting into the same corner (the "doubling up" Football Manager players see); with a familiar pair, a pass thrown into the space before the cut turns.
- *Rules*: no dice. Works the same on a person: bots read a person's body until they have seen his runs. It uses machinery already in the game (the late, run-on read of opponents).

**Option C: What he remembers of a team-mate's habits**
- *What changes*: each man keeps a short record of what each team-mate did in the same kind of moment (after a pass: cut or stay; on a closeout: shoot or drive; from the wing: drift or come back). When he cannot see a plan (Option B), he uses the team-mate's most common choice as his read.
- *How it is learned*: the record fills from play together; with no record he expects the ordinary choice. A man who keeps changing his habits is hard to read even for old team-mates.
- *What a player would see*: a team-mate who has played with you a while starts cutting when you usually pass and spotting up where you usually drive and kick; with a new one, the reads are generic. A person's own habits become readable to his bots.
- *Rules*: no dice once the record exists; the same for people and bots. It is closest to "tacit knowledge" in Berman et al. It could also reproduce their downside: a team that only knows its habits is easy for a defence to read too (a guess, not tested).

**Option D: How far he trusts a cut (commitment)**
- *What changes*: a passer throws early into space only to a team-mate he trusts to arrive, and a cutter goes all-out only if he trusts the passer to see him. Today `offThink` already weighs whether a pass "would reach him there" (the `open`/`need` terms, src/offball.js); trust would be how much of that worth a man believes in for this team-mate.
- *How it is learned*: per pair, from how often a run was rewarded with the ball, and how often a pass into space was met.
- *What a player would see*: new pairs: fewer back-door cuts, more passes held, more swings back to the top; familiar pairs: the give-and-go and the lead pass into space. Too much trust (a guess): men cut expecting a pass that does not come.
- *Rules*: no dice. A belief in a worth, like the bots' self-belief about their shooting (`BotIQ.self`, src/botiq.js), which the game already has as a fixed bias, not a roll.

Shared questions for every option: is chemistry per pair (as the NBA tracking and software studies measured) or per team; does it carry between games and seasons (it has to, if it is to match "most within one season, more in the second"); does it fade when a pair is apart; and what does a person see of it (a pair's games-together count, or nothing, only the play).

## Read-time test (Option A's lever, counted only)

5v5 full games, 10 minutes, bots on both sides, the receiver's read time `meetReact` set the same for every man, 6 games (seeds 1-6) per value. Script: `work/K1/out/chemistry/react-sweep.js` (counts as the game's own `mediator/checks/pass-fate.js` does); raw output in `sweep-*.txt` beside it. Seed 1 at 0.2 s gave exactly the same numbers twice, so a run repeats.

| Read time | Passes | Caught by own team | Lost to the other team | Lost % | Points per possession | Turnovers per possession |
|---|---|---|---|---|---|---|
| 0 s | 1027 | 971 | 33 | 3.2% | 0.84 | 0.47 |
| 0.2 s (today) | 946 | 889 | 27 | 2.9% | 0.97 | 0.41 |
| 0.5 s | 905 | 849 | 30 | 3.3% | 0.85 | 0.45 |
| 0.8 s | 880 | 826 | 32 | 3.6% | 0.87 | 0.44 |

What it shows (counted, not watched): today, a slower read barely changes how many passes are lost (27 to 33 out of about 900 is inside the noise of 6 games); single games range from 0.63 to 1.18 points per possession, so the differences in that column are noise too. Fewer passes were thrown at slower reads (1027 down to 880), the one trend that runs the same way through all four. So in the game as it is, read time alone is a weak lever. Why (a guess, not traced): the pass is aimed at the late plan too, so a late receiver still gets a ball thrown to where he will be. It would become a strong one once the fumble rule (M170) is in: then a pass that arrives before his hands are up is loose. I did not test that, since M170 is not built.
Side fact from the same runs, not checked further: about 0.4 to 0.47 turnovers per possession in these bot games; what counts as a turnover here (shot clock, violations, steals) I did not break down.

## Not checked

- The papers themselves for Berman et al. (2002), Mukherjee et al. (2019) and the Alamar & Oliver talk: I read abstracts, press releases and journalists' summaries, not the full texts or tables.
- Any study of passes completed or turnovers by how long two players have played together: searched, none found.
- Exact chemistry boosts per point in EA FC, NBA 2K's size of chemistry effect, Football Manager's formula: not published in what I found.
- Whether bots in ZBall read a person's runs the way they read each other's (see Part 3).
- I watched nothing in the browser; everything about the game here is read from code or counted in the headless sim.
