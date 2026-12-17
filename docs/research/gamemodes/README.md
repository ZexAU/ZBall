# Game-mode research

Research into possible game modes for ZBall, written by the game-mode research chat in the Agent project. It works separately
from the builder chat and the Mediator unless CJ says otherwise (`docs/DECISIONS.md`, 16 Dec).

CJ, 16 Dec 2026: "please write the brief in a new folder inside docs/research/gamemodes. nothing in the main documents should be
written in case they are in use by the main mediator agents which is controlling what goes where."

So this chat writes only inside this folder. Nothing here is a task or a decision: the Mediator decides whether any of it becomes
work, and CJ's answers to the questions in these briefs are recorded where the Mediator puts them.

| Brief | What it covers | Date |
|---|---|---|
| [roguelike.md](roguelike.md) | Roguelike mode: how roguelikes balance upsides and downsides, 39 traits mapped to `src/tuning.js` sliders (boosts, pacts, court rules such as hoop size and gravity, evolutions), a run structure, risks and open questions for CJ | 16 Dec 2026 |
| [seasons.md](seasons.md) | Seasons as a weekly timetable that grows into the career mode: real league shapes (NBA, NBL, EuroLeague, NCAA), how career games handle a season, a recommended 10-team, 18-game, 13-week season, the week's activity slots, simulating unplayed games, the data model for expansion, what the game needs first (5v5), questions for CJ | 16 Dec 2026 |
| [draft.md](draft.md) | **Paused (CJ, 16 Dec).** Draft modes: the "$N starting five" board, draft formats in games (2K Salary Cap, FUT Draft, Hearthstone Arena, snake, auction, pick and ban, pack passing, TFT carousel, chemistry), how to make it interesting with invented players, and a proposed Blacktop Draft mode with variants and questions for CJ | 16 Dec 2026 |
| [engagement.md](engagement.md) | Sweeping research: what players like and hate about bots, what keeps roguelikes and simple single-player loops interesting, and what that suggests for ZBall | 16 Dec 2026 |
| [open-world.md](open-world.md) | Research note on CJ's idea: a condensed season city where the season's bots live, play pick-up and remember you; what 2K's City gets wrong, precedents (Stardew Valley schedules, Shadow of Mordor memory and its patent), how it fits the seasons brief, a build order, questions for CJ | 16 Dec 2026 |
| [growth.md](growth.md) | Research note: every bot its own package; a staged pipeline (record, earn, spend, drift, age, check) so players grow from what they did, with CJ's John A and John B as the test case; how Football Manager, The Elder Scrolls and EA FC grow players; risks and questions | 17 Dec 2026 |
| [brief-ratings-tendencies-iq.md](brief-ratings-tendencies-iq.md) | **A brief for an outside research run** (not findings): a complete, future-proof model of a player: ratings, tendencies, IQ, personality, stats, growth and ageing; with today's inventory, the design rules it must fit and the deliverables wanted | 17 Dec 2026 |
| [training-diversity.md](training-diversity.md) | Research note: keeping bots different when the headless training runs freely (CJ's "everything evolves into crab" concern): why collapse happens, league training, quality diversity, training judgement on many bodies, checks such as the body swap test | 17 Dec 2026 |
| [player-model-report.md](player-model-report.md) | **The outside research run's report** (from Duet, answering `brief-ratings-tendencies-iq.md`; received 17 Dec 2026, unedited): ratings (38), tendencies (54), IQ (35), personality (7 traits, 3 motives), a stats catalogue, growth and ageing, how the layers connect, a versioned schema sketch, and CJ's answers to its 13 questions (16 Dec). The working folders it mentions (`A-work/`, `work/`, `C-work/`, `DF-work/`) were not handed over and are not in the repo | 17 Dec 2026 |
| [player-model-decisions.md](player-model-decisions.md) | Partner to the report: CJ's 13 answers (16 Dec), his note that the 13 Dec "archetypes are soft bounds" line was never his decision (17 Dec), and this room's review of the report | 17 Dec 2026 |
| [paperleague/](paperleague/README.md) | **The Paper League:** a research simulator and hub for the player model (dots on a 2D court with a live box score, seasons, growth, John A / John B, the crab check, and the game's numbers against the real world). Code, but nothing in the game loads it | 17 Dec 2026 |
| [paperleague/bridge-to-game.md](paperleague/bridge-to-game.md) | **Brief for the Mediator:** how to tie the Paper League into ZBall (CJ's goal for 17 Dec), with the evidence, six proposed routes in order, and the decisions only CJ can make | 17 Dec 2026 |
| [threat.md](threat.md) | **Threat:** CJ's idea for team defence: a threat estimate for every attacker and a fixed attention budget, so stopping the star opens a role player; how it could work, what exists, what to measure | 17 Dec 2026 |
