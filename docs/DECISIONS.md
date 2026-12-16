# Decisions

CJ's current answer to each question. **Read this before asking CJ anything.** If the answer is here, don't ask. Technical
choices, bug fixes and real-world accuracy are not questions for CJ.

- **Part A:** questions waiting on CJ. Ask in chat where he sees them **and** record the question here at the same moment.
- **Part B:** decisions that stand, one line each: his words (quoted where we have them) or the rule, the date, and the source.
  A new answer **replaces** the old line; the old one moves to Part D with its date.
- **Part C:** two written rules disagree; each points at the question that settles it.
- **Part D:** archive of replaced answers.

Marks: **[CJ]** CJ's own words or an explicit answer is in the source. **[inferred]** the source records the rule as the
project's standing practice or as a default taken, not as a quoted answer from CJ; confirm when it comes up. Sources are
files in this repo (path, section), PR numbers, or issue numbers.

## Part A: waiting on CJ

| # | Question | Asked | Notes |
|---|---|---|---|
| A2 | Strength ceiling by weight: flatten the weight term to `weight^0.67`, or keep the formula until a better source exists? | 14 Dec | `docs/physical-limits.md` section 5 item 5, "Not decided". |
| A3 | Footwork / IQ build order: re-split the IQ traits first (recommended)? | 14 Dec | `docs/iq-spec.md` open questions: build order still open. |
| A4 | Does basketball IQ cost rating budget points? Rating budget for opponent builds? | 14 Dec | Issues #101, #121 (ponder). |
| A5 | Menu spec open questions Q2 to Q5, Q7 to Q9 (1v1 plus passing teammate, per-slot builds, Skip possessions, online panel vs lobby, second controller, game over, background game stats). | 14 Dec | `docs/menu-spec.md` section 12. Q1 and Q6 are answered (below). |
| A6 | Bot learning: where does training run (Node on a laptop CPU, or in a browser tab)? | 13 Dec | `docs/ai-architecture.md` open questions. |
| A7 | Shooting realism versus arcade (T21, F4 to F6 in `docs/research/shooting-diagnosis.md`): (1) shooting level, real (about 39% open, 29% contested, half the threes open) or arcade; (2) scoring pace; (3) what a contest costs, and whether a restart starts with the defender further back. The "open after restart" bot bug (3P% 26% to 41%) is a root-cause fix that waits on this. | 15 Dec | `mediator/TASKS-archive.md` index, T21 and T5. CJ has not answered. |
| A8 | Menu UX pass specifics: setting rows stretched to the full menu width look bad (CJ, 15 Dec). What should they look like? | 15 Dec | T12. CJ: "we'll do more specific UX passes as we go", after he has QA'd the rebuilt menus (T33, `docs/handoff-assets/menu-rebuild/QA-list.md`). |

## Part B: current decisions

### How we work

| Decision | Source |
|---|---|
| Movement follows realism: momentum, hard stops and plant steps that cost a beat on cuts and reversals, with "slightly delayed input feel, like 2K" as the result; ratings decide how much. Today's smooth instant movement is kept in the code as an optional mode ("for a specific goofy game mode if i end up keeping it in"), every value a slider. The realism comes from a body with momentum worked out from the real state, never from canned turn animations that lock you in (the dunk rule). Built on the `Animation` branch with the turn animations, tested on /test/, merged only after CJ plays it. [CJ, 16 Dec: "the actual game needs to follow realism, with hard stops and as a result, slightly delayed input feel, like 2K"; "yes to both. proceed"] | T36, issue #298 |
| Each bot seat is set on its own (style, difficulty, build); no game-wide bot type overriding the seats. The build list is every My Player / gallery build, not only the old presets. [CJ: "in the menu you select a type for the game, not individual players. it should be select a bot, adjust their settings, select the next, adjust their settings. ... should also include the player build to use, not just our old 'big' 'average wing'"] | CJ, 15 Dec; `docs/menu-spec.md` 7.4 |
| Menus are made functional first; visual and UX polish (for example, individual settings being as wide as the menu) comes in later, specific UX passes. [CJ: "we'll do more specific UX passes as we go (example, having individual settings be as wide as the menu is bad, but we'll get it functional first)"] | CJ, 15 Dec; T12 |
| Tools belong to the main menu only; a game's pause menu holds no Tools (Live stats and Export bug log are rows of their own). Each option appears once per context. [CJ: "it also has Tools, which belongs on the main menu only"] | CJ, 15 Dec; `docs/menu-spec.md` 10.2 |
| The bug log is one complete, replayable file: the last 120 s at the physics rate (every human's raw input, every player and the ball, game state, events, an auto-summary with anomaly flags), read once and then deleted, so it should be as cohesive as possible. N marks, Shift+N exports, L3+R3 marks, the pause menu's Export bug log row stays. [CJ: "ideally the log catches everything important, player positions, ball position, speed telemetry, game state etcetc. logs are designed i hope to be read once then deleted, so it should be as cohesive as possible."] | T14, issue #278, `docs/bug-log.md`, 15 Dec |
| CJ's eye is the judge, and he tests on the GitHub Pages link. Report what he should expect to see before he plays; his game decides. Menu and UX fixes come one at a time and every request goes on a written QA list so none is missed. [CJ, 16 Dec: "the menu pass was essentially not even done ... no cohesiveness with the other menus"; "no, do EVERY menu"; "I'll let you spec it"] | `docs/menu-spec.md` 7.9, 14.6; T33; QA list in `docs/handoff-assets/menu-rebuild/` |
| **Two chats: Mediator and Agent.** The Mediator (project "ZBall Mediator") writes the tasks and owns the pass: "the mediator holds ownership of the passes. if it doesn't match the pass, it fails"; the Agent (project "ZBall Agent") builds. They never talk directly; everything passes through the repo. Unlike the old director, the Mediator writes its own tasks from CJ's words and checks the evidence itself: "the director system just relayed my words to another chat without context or ownership". [CJ, 16 Dec: "we're going the route of my other project. two separate projects, one that decides (Mediator) one that build (Agent)"] | `CLAUDE.md` "How we work"; `mediator/TASKS.md` header; the LeagueZ write-up CJ pasted, 16 Dec |
| Animation work: the new run animations and character are built outside the main game chat (CJ's local animation chat, `C:\Games\Claude\ZBall`) and brought into the `Animation` branch (T30). The sandbox's whole character is ported, not only the feet: skinned body, proportions, every locomotion layer, behind the Gait switch; classic stays selectable and unported moves keep their poses until CJ has compared. [CJ, 16 Dec: "next we're working on taking our new run animations and integrating them into basketball ... fit it into every other movement type, specifically in a live sim controlled by my controller"; "where is the new player skeletons and run animations"] | T30 (full text on the `Animation` branch), `mediator/TASKS-archive.md` index |
| Testing a branch has a fixed link: https://zexau.github.io/ZBall/test/ serves the `Animation` branch (TEST BUILD label, planted gait on by default). [CJ, 16 Dec: "that's a really length and shit way to test stuff. open a new preview, have to manually jump to it in the tuning. surely there's a cleaner solution"] | T31, PR 285 |
| Every thread reads `CLAUDE.md`, this file and the spec for its area first, and builds to the whole picture, not only the brief. [CJ] | Project instructions, 14 Dec |
| When a change alters how the game works, update `CLAUDE.md` and the relevant spec in the same PR; keep `CLAUDE.md` short. [CJ] | Project instructions, 14 Dec; `CLAUDE.md` working rules |
| Two chats in the Agent project (the builder, and a research chat for a game mode) work separately; CJ says so explicitly when they should work together. [CJ, 16 Dec: "i'll only get you two to work separately from now, and if not, i'll specifically mention it"] | 16 Dec |
| The Agent suggests, it does not decide: its proposals reach the Mediator through the given channels (under a task's Results, or the proposals list in `docs/STATE.md` "Now"); decisions come from CJ or the Mediator. The Agent records only CJ's own answers in this file. [CJ, 16 Dec: "as per the leaguez standard, the agent passes suggestions onto the mediator through the given channels. not directly makes decisions"] | `mediator/TASKS.md` Agent rules; `CLAUDE.md` "How we work" |
| Tasks live in `mediator/TASKS.md` on `main` only, apart from the docs (the docs describe the project; the task file is the running log between two chats, and its churn stays out of docs PRs). Each section has a fixed owner (Mediator: Spec, Pass lines, Verdict; Agent: Results, In progress and Ready for review); neither edits the other's. Done tasks move to `mediator/TASKS-archive.md` so the queue stays small to read. [CJ, 16 Dec: "Give the mediator its own task file ... keep TASKS.md on main only, and have the bot write its Results there too ... finished tasks moved to an archive file once the mediator marks them Done"] | `mediator/TASKS.md` header |
| Process, confirmed after a check with the LeagueZ chat: (1) no handoff or state copies in the claude.ai projects' files, all state in the repo (at most a one-line pointer); (2) re-read "Now" before telling CJ the state or the next step, never from chat memory; (3) plain words to CJ: non-technical questions, options laid out with a recommendation, written as if he has been away for days; (4) the Agent tells CJ in one line when a task is Ready for review, with no claim about what he will see; (5) the State file is `docs/STATE.md` (was `docs/HANDOFF.md`). [CJ, 16 Dec: "agree to the above"] | `CLAUDE.md` "Talking to CJ"; `mediator/TASKS.md` "Rules for both" |
| Every new system or behaviour change goes behind its own switch, off by default on main (on at deploy time on /test/ while it is tested), with the regression run identical when it is off; old paths are retired once the new one is the default and stable, so defaults stay manageable and a legacy switch can still be tested on its own. Git stays: work is entirely in the cloud, every push is a restore point. Realistic movement stays the default on /test/; main is left as it is for now. [CJ, 16 Dec: "if you think we could benefit with a similar system of ensuring everything is toggleable and scalable"; "agree with the risk. as long as the defaults are managable, any legacy switch that needs to be tested can be done so independently"; "the git stuff is fine cause were working entirely on cloud"; "on the /test/ branch it stays as the default for testing. the main branch likely wont get touched for a while"] | `CLAUDE.md` "Switches", `docs/STATE.md` switch register |
| Mediator safeguards (rules 9 to 12 in `mediator/TASKS.md`): every request CJ makes is written down the same turn until it becomes a task or he drops it; a one-line check with CJ of what a feel task measures before it is built; after two misses on one problem, no third build: a blind brief goes to two fresh chats, one arguing for the logic and one against, and the next task builds on what they agree on; every task has a time budget and the Agent stops and reports when it runs well past it. [CJ, 16 Dec: "one chat argues for it, the other argues against it, and we look further into what they agree on"; on the budget: "that would be good regardless"] | `mediator/TASKS.md` rules 9 to 12, Agent rule 8 |
| First job for the Mediator: movement feel (T36). It starts from CJ's own concerns, asked about while he plays, broken down into small tasks. [CJ, 16 Dec: "yes please, more specifically i'll open the game, i want you to ask some specifics about my concerns, and we'll break it down that way"] (was A9) | Mediator chat, 16 Dec |
| The motion sandbox (`tools/anim-sandbox`, `Animation` branch) is the target for how movement looks and feels in the game, presentation included; movement and animation tasks are judged against it side by side. Porting the sandbox means its whole presentation, not one property of it. [CJ, 16 Dec: "yes, the motion sandbox finished in the way i want it presented in game. which is why the first task that was 'porting it over' i got excited because i thought that was the task. instead it spent an hour porting across the fact that feet dont slide"] (was A10) | Mediator chat, 16 Dec |
| Releasing the stick is the intention to stop: a brake and plant into idle; reversing is a brake and plant into a launch; which one comes from the player's input. Small shifts (small movements left and right) are not a stop. The animation work is MASSIVE and is planned as such. [CJ, 16 Dec: "should be both depnding on player intention. we need a brake plant into idle, and a brake plant into launch depending on the player movement. this animation stuff is going to be MASSIVE. so plan accordingly"] | Mediator chat, 16 Dec |
| The order of movement tasks, and whether to add sandbox tooling, measurement or research first, is the Mediator's call. [CJ, 16 Dec: "order is your choice ... i feel our current system misses heavily, so the tasks miss heavily. that part is up to you"; "im happy for planning steps rather than action"] | Mediator chat, 16 Dec |
| Research that does not touch the repo's files can run on CJ's Claude Duet credit: the Mediator writes the brief, CJ hands it to Duet, the result comes back to the repo (`docs/handoff-assets/research-briefs/`, committed by the Agent). [CJ, 16 Dec: "i have a bunch of Claude Duet credit that can be used for research tasks, anything for the project that doesn't directly touch the files"] | Mediator chat, 16 Dec |
| Movement plan: new movement is designed and approved in the motion sandbox first (with a controller there), then the game takes the sandbox's movement planner itself, behind the movement switch, rather than a model of its own that approximates it. [CJ, 16 Dec: "i agree with the direction"; "phase 2 is what i was hoping for all along. i wanted the sandbox to become the movement, or at least ensure our game can map the systems to match, rather than haphazardly approximating."] (was A11) | `mediator/TASKS.md` "Plan: movement" |
| Thinly sourced real-world values (for example the 1.65 m and 2.25 m rating-ceiling bands, extrapolated) are approximations to shape for game feel, not limits to perfect with more data; extrapolating below or above the data is fine (a tiny player, a career that starts in childhood). No research or refit task for them. [CJ, 16 Dec: "we have our values which are acting as approximates and we can shape them to how it makes sense in a video game. we can extrapolate down if the player wants to be tiny ... i dont think anything in the data prevents us from just moving the slider"; "i don't think it's super important beyond game feel"] | Mediator chat, 16 Dec |
| Nothing expects an outcome from what it is given; everything acts only on what it can do: a build that cannot dunk is not assumed to dunk by a bot, and this extends to everything. Matches the proposed principle 10, "the body gates everything" (archive T37), which is not yet worded into `docs/design-principles.md`. [CJ, 16 Dec: "i dont believe anything should expect an outcome based on what we give it. it should only action things it can do. if a player build can't dunk, the bot shouldn't assume it can, this should extend to everything"] | Mediator chat, 16 Dec |
| Movement transitions: the 2K-style transitions (plant, launch, banking into curves) are wanted, but smoother and with less delay than 2K. A visible body response within about 100 ms of a stick change is the target; 2K's "stuck in mud" window comes from root motion locked to baked clips until a step ends, which ZBall does not do (decisions are made from the body's real state, never a canned clip). [CJ, 16 Dec: "for the input, 100 is very reasonable"; "i want the animation transitions from 2k, but i want to do it better, smoother, less delay"] | Mediator chat, 16 Dec; motion brief 10 |
| Movement priority: motion must come from the actual body parts (feet push, balance, grip, joint limits), never faked to match the movement; looking polished is secondary. Plausible without 2K's mocap polish is the goal. Movement pass lines therefore judge physical consistency first (the drawn body's balance over its feet, no skating, grip and joint limits kept, the body's state explaining each change of speed and direction); motion capture is a check on plausibility, not a style to match. [CJ, 16 Dec: "looking good is secondary as long as the movements flow from actual body parts, not faking them to match the movement. this should mean the movements appear plausible without the polish of the 2k mocap animations"] | Mediator chat, 16 Dec |
| New switches are on by default in the test builds (the sandbox and /test/) from their first push, finished or not, so CJ can test them; only `main` keeps them off. A task that stops does not switch its work off there. [CJ, 16 Dec: "why is it default off? i mentioned it should default on for testing purposes"] | `mediator/TASKS.md` rule 13 |
| Pass lines are judged against real-world reference, never tuned to. [CJ] | Project instructions, 15 Dec |
| Fix the real thing, not the check: no clamps, thresholds, timers or steering to pass a check; every final report says whether the fix is the root cause or a workaround, and why. [CJ] | Project instructions, 15 Dec; `docs/review-lessons.md` dunk row (PR 231 reverted) |
| CJ's games decide: before he tests, the report says what he should expect to see; a mismatch means the theory was wrong, and is recorded. [CJ] | Project instructions, 15 Dec |
| CJ's descriptions ("dunk at the peak or slightly after", "straight legs") are direction and intent, not literal specs or checks, unless he is clearly stating an objective rule. [CJ] | Project instructions, 15 Dec; `docs/review-lessons.md` dunk row |
| Animation and movement changes are verified in live games (builds, hands, approach angles, transitions in and out), not only in the animation viewer; the chat looks for anything obviously wrong (numbers, contact sheets) before CJ plays. [CJ] | Project instructions, 15 Dec; `docs/review-lessons.md` jump shot live row |
| Numbers over pictures: a check that needs a person to look at a frame is a last resort. [CJ] | `docs/review-lessons.md` header, 14 Dec ("from the freeze frames I couldn't tell a whole lot except the very obvious"); `docs/tooling-review.md` item 2 dropped |
| Standing permission to merge your own PR to `main` once the required checks pass; no need to ask CJ. The exception is the `Animation` branch (T30): it merges only after CJ has checked it in live games. Then republish the play link from up-to-date main. [CJ] | Project instructions, 14 and 15 Dec; `CLAUDE.md` |
| Testing tiers. UI, menus, HUD, layout, text, colours, settings: `npm run check` plus at most one quick pass of the changed screen, no bot sims, no two-tab online test; merge and let CJ test. Gameplay, physics, AI: full regression sims (`npm run check`, `npm run sim:test`). Networking: also `npm run check:online`. Docs only: no sims or tests. [CJ] | Project instructions, 14 Dec; `CLAUDE.md` Testing |
| Fable is off (usage limits); CJ picks the model for the chat. One long-running chat is kept over a fresh thread per topic (a fresh thread loses context). [CJ] | Project instructions, 14 Dec; 16 Dec (one on one) |
| Glitches you cannot reproduce: ask CJ for a bug log (touchpad click, L3 + R3 or N; Export bug log or Shift+N); do not ship a guessed fix without one. If the log lacks what you need, add a column. | `docs/bug-log.md` header; `CLAUDE.md` working rules |
| Every backlog item, ponder and follow-up is a GitHub issue with a status label; the PR that finishes it says `Closes #N`. | `CONTRIBUTING.md`; issue #82 |
| Every CJ rejection gets a row in `docs/review-lessons.md` with a measurable rule and the check that enforces it. [inferred: standing practice, written 14 Dec] | `docs/review-lessons.md`; `docs/tooling-review.md` item 1 (built) |
| Play link: https://zexau.github.io/ZBall/ (GitHub Pages, deploys from main) is the main one; the claude.ai link is secondary and cannot do online. [CJ] | `CLAUDE.md` header |

### Design and feel

| Decision | Source |
|---|---|
| Design principles hold: outcomes predictable, the ball is lost only through another player's action, shot drift capped by direction, meter green depends on hold time only, every feel value a slider, inputs respected. | `docs/design-principles.md` ("standing decisions from the game's director") |
| Inputs are respected: prefer visible counters (position, reach, timing) to hidden probability overrides; assists bend an input a little, never replace it, never make a body faster or higher than it is, and have a slider that can be 0. | `docs/design-principles.md` principle 9; `CLAUDE.md` |
| Bots go through the shot meter: a bot's shot is graded from a hold time with an error drawn from its rating, no direct make chance. [CJ] | `docs/ai-architecture.md` Decided, 13 Dec |
| Learning is limited but outliers are possible: ratings limit what works, an IQ rating limits how refined decisions are, archetypes are soft bounds that cost fitness. [CJ] | `docs/ai-architecture.md` Decided, 13 Dec |
| Classic walk is the only gait in play; the stride gait (PR 215) is shelved and has no UI. [CJ] | `docs/movement-animation.md` (14 Dec); PR 234 |
| Dribble at normal height in every state (`controlDribbleHeight` 0.9, `protectHeight` 0.9, `moveLow` 0.75 m, about 0.46 H at 1.9 m, scaled with the body); a lower guarded or protect dribble with its own stance is parked. [CJ] | `docs/movement-animation.md` "Dribble height per state", 14 Dec |
| The receiving hand of a hand change is its own hand, already at its catch point from the push, with catch and carry points taken from motion capture (CMU subject 06); a technical, real-world-accuracy choice, not a question for CJ (was A1). | T1, `docs/crossover-hand.md`, 15 Dec |
| Hand-ball contact at the catch is geometric: the palm is on the ball's surface at the contact frame (physics, no mocap source needed). Where the hand waits before contact (the approach) uses the single CMU subject, labelled single-subject. Coordinator decision (real-world accuracy), not CJ's. | T1b/T1c, 15 Dec |
| Dribble hand scales with height and keeps the elbow bent (apex 0.42 to 0.56 H, palm on ball at contact). | `docs/review-lessons.md` Dribble row; PR 236 |
| A finish (dunk, layup) has a gather before the take-off. | `docs/review-lessons.md` Dunk, layup row; PR 237 |
| A dunk's hand goes up over the head first, then over the rim; the ball is not steered along the rim. "At the peak or slightly after" is intent, not a threshold. [CJ] | `docs/review-lessons.md` Dunk row; PR 233; project instructions 15 Dec |
| Dunks follow one rule: the game decides once, at take-off, from the real state (bodies, positions, speed, defenders), and the move is built from that decision, never picked from canned animations. [CJ: "agree"; on 2K: "it locks you into predetermined animations that make you go 'wait, i didn't do that'"] | CJ, 15 Dec; `docs/dunk-design.md` 1 |
| A dunk jumps only as high as it needs from its take-off spot; height and wingspan set how far out a player can leave. A far take-off may use the full vertical and dunk on the way down. [CJ: "they take off where their peak height is the point where they dunk"; "a jump from far out might be the players max vert ... a lot of distance they can cover"] | CJ, 15 Dec; `docs/dunk-design.md` 2; T13 |
| Coming in from outside, the dunk takes off at the earliest point it can, with momentum. [CJ: "it needs to be the earliest point it possibly can. with momentum, michael jordan style"] | CJ, 15 Dec; `docs/dunk-design.md` 2; T13 |
| Dunk controls: R2 toward the basket with the right stick held locks in the dunk; stick straight up is two hands, to a side picks that hand, and the hand can change in the air within real limits; stick down slams. With no stick down the ball is held up (statue of liberty) and slammed at the last moment. [CJ] | CJ, 15 Dec; `docs/dunk-design.md` 3; T24 |
| A dunk is blocked only by contact (the defender's hand meets the ball); both sides have real variables, so walling up no longer always beats a two-hand dunk. [CJ] | CJ, 15 Dec; `docs/dunk-design.md` 4; T24, T25 |
| R2 + the shot stick is a dunk only if the player could physically dunk in isolation (reach, vertical, speed; defenders never count). If not, it is a layup, or a jump shot from further out. [CJ: "if they could technically dunk, it should attempt it. if it's impossible due to stats/height, it should become a layup attempt, or a regular FG if starting far out enough (this doesn't apply to where a defender would block a dunk ...)"] | CJ, 15 Dec; T28 |
| The jump shot is driven by CMU motion capture; every deviation from the capture is a listed correction; every primary jump shot uses `P.shootHand`. | `docs/mocap-pipeline.md`; PR 224, 252 |
| Movement starts the dribble always: on a caught ball a stick push (or R2 with a move) starts it, a light touch pivots, no button is ever needed. CJ, 15 Dec: "movement starts the dribble always. maybe make small movements rotate the pivot to keep the input in the game? but god no button to start dribbling is gross". After a pick-up the stick only pivots. | `docs/rules.md` catching the ball; T19 |

### Ratings and real limits

| Decision | Source |
|---|---|
| Ratings stay absolute and mean the same at every height; height only caps how high each rating can go. Scaling a rating to height "just confuses the system". [CJ] | `docs/physical-limits.md` 4a, 14 Dec; PR 254 |
| 99 must be reachable by the best-suited body ("What else would 99 be if no one could reach it."); scales restretched so 99 equals the best any height allows, Balanced stays at 75. [CJ] | `docs/physical-limits.md` 4a, 14 Dec (CJ's 15 Dec confirmation per the task brief); PR 255, 256 |
| 99 is reachable by the best-suited body in each rating, not by a guard in every rating: strength 99 is at 1.95 to 2.05 m (bench record heights), 92 at 1.90 m. [coordinator decision applying CJ's 99 principle, 15 Dec] | `mediator/TASKS-archive.md` T14 line 2; `docs/physical-limits.md` 4b |
| The player sees ratings only; an optional advanced view (off by default) shows the real statistics, ceiling and can-dunk line. Not built yet (T3). [CJ] | `docs/physical-limits.md` 4a, 14 Dec |
| A build's overall is the sum of rating prices against a soft cap of 99; presets Balanced, Sharpshooter, Slasher, Big, Unicorn (over the cap on purpose, a labelled special). | `docs/rating-budget.md`; `docs/physical-limits.md` section 5 item 3 [inferred: preset detail is a default taken] |
| Free play and the tuning panel stay raw, with a Real limits indicator planned. [inferred: default taken, section 5 item 4] | `docs/physical-limits.md` section 5 |

### Bots and IQ

| Decision | Source |
|---|---|
| Split basketball IQ into as many components as possible without muddying the data; split offence and defence read lag; Footwork is last ("not important"); Difficulty stays one slider (`oppIQ`) and per-component control lives in the tuning panel and sim. [CJ] | `docs/iq-spec.md`, 14 Dec |
| Bots' default player is Balanced, level is IQ only; five levels are enough for now. [CJ] | `docs/menu-spec-play.md` section 10, 14 Dec |

### Menus and modes

| Decision | Source |
|---|---|
| `docs/menu-spec.md` and `docs/menu-spec-play.md` are the approved source of truth for every menu; the spec wins over `CLAUDE.md` where they differ; a menu PR updates the spec or says "no spec change". [CJ] | `CLAUDE.md`; `docs/menu-spec.md`, approved 14 Dec |
| Menus are plain: no hotkey hint bar, no Back row, no repeated header, no helper text; Circle/Esc always goes back; mobile does not drive menu design until virtual buttons exist. [CJ] | `docs/menu-spec.md` M10, 14 Dec |
| There is no Watch Bots menu entry. A bot game plays behind the main menu; Select, Tab or click on "Select to view game in progress" steps in; watch settings live in the watch pause menu only. [CJ] | `docs/menu-spec.md` change log, 14 Dec (later) |
| Main menu order is fixed: Play, Multiplayer, My Player, Stats, Settings, Tools, then the greyed in-progress line; default focus Play. | `docs/menu-spec.md` 7.0 |
| Play is "the quickest and simplest way to start a game"; offline only, never offers a friend; Quick Game and Practice; Practice goes straight in with all options in the pause menu; a "Play again" row starts the last valid setup. [CJ; items 5 to 7 adopted by default] | `docs/menu-spec-play.md` section 10, 14 Dec |
| Level toggle in place with L1/R1; every human starts in the centre and can seat on either side; local multiplayer on one PC is parked. [CJ] | `docs/menu-spec-play.md` section 10, 14 Dec |
| Q1 answered: neither one page nor four steps; the Play flow follows `menu-spec-play.md`. [CJ] | `docs/menu-spec.md` Q1 |
| Online pause: the host's pause pauses everyone; guests browse their menu; a 2-second countdown on unpause. [CJ] | `docs/menu-spec.md` 7.11, 14 Dec |
| Menu rebuild (CJ, 16 Dec): the spec call is Claude's ("I'll let you spec it"), menu fixes come one at a time and every request is tracked on a QA list. Pause menus share one skeleton; the pause rating editor is "My ratings" and "My player" is the gallery; a chevron means "opens another screen". [CJ] | `docs/menu-spec.md` 7.9, 14.6; T33 |
| My Player is a gallery of players side by side, outside Play; name-list view for long rosters is backlog. [CJ] | `docs/menu-spec-players.md`, 14 Dec |
| Guest lockout: a guest has no tuning panel, game menu, mouse throws or admin keys; only the host changes settings. Online options exist only in multiplayer. | `CLAUDE.md` modes |
| CJ plays mostly on PC with a controller (PlayStation pad names; keyboard keys are admin and test tools), sometimes on mobile. [CJ] | `CLAUDE.md` header |

## Part C: where two written rules disagree

| Rules | Settled by |
|---|---|
| `docs/physical-limits.md` section 5 still says "review when CJ is back" over defaults that 4a already decided. | 4a (CJ, 14 Dec) wins; section 5 item 5 and 6 are open (A2, T3). |

## Part D: archive (replaced answers)

| Old answer | Replaced by | Date |
|---|---|---|
| Option B, rating relative to height (physical-limits first recommendation C, CJ's B direction) | Ratings absolute, height caps (Part B) | 14 Dec |
| Stride gait as a gait option (PR 215) | Classic walk only (Part B) | 14 Dec |
| Circle starts a dribble on a caught ball; the stick and R2 alone never do (PR 191) | Movement starts the dribble (Part B) | 15 Dec |
| Watch Bots as a main menu entry | No entry; background game behind the menu (Part B) | 14 Dec |
| Control, protect and move dribbles lower than the jog dribble | Normal height in every state (Part B) | 14 Dec |
| One on one: one chat works with CJ directly, writes and revises its own tasks in `mediator/TASKS-archive.md`, a checker only on request | Two chats, Mediator and Agent (Part B) | 16 Dec |
| The director system: a coordinator turned CJ's words into tasks and each request ran in a new thread (and, after 16 Dec, a new project with no coordinator) | One on one (Part B) | 16 Dec |
| The task gate: work starts only from a coordinator-written task; the builder never edits Spec or Pass lines after starting | Tasks are a record the working chat writes and may revise (Part B) | 16 Dec |
| The checker gate: a fresh separate checker writes Done or Not done per pass line before gameplay, physics, AI or animation work merges | Checker on request; CJ's game is the final check (Part B) | 16 Dec |
| Prefer a fresh thread for a new topic | One long-running chat (Part B) | 16 Dec |

## Part E: is it in the code?

Each decision that changes the game, whether it is built, and how that was checked. A row is added when a decision is built
or checked; "claimed" means a chat said so without a check anyone can repeat.

| Decision | In the code? | How it was checked |
|---|---|---|
| Realistic movement, Arcade kept unchanged (T36) | Step 1 only, on `Animation` (d44ead5), default on /test/: stops, curves, plants (the Agent's own model, not the sandbox's). CJ, 16 Dec: "correct concept, wildly misses the feel mark" | `node tools/move-drill.js`; Arcade: regression run identical to the old baseline except the settings line |
| The sandbox's whole character behind the Gait switch, /test/ planted by default (T30) | On `Animation`, not on main | `npm run check:pose` both gaits; CJ's bug log replayed and measured (16 Dec) |
| Switch rule (Part B) | Rule only; the register is in `docs/STATE.md` | - |

