# Menu QA list (T33, 16 Dec). Screens are in shots/ (file numbers from this build) and on sheets 1 to 4.

## The 13 findings of the stocktake
| # | Finding | Now | Screen |
|---|---|---|---|
| 1 | Practice pause was a flat list with live settings | Fixed: Resume, Reset ball, Practice setup ›, My ratings, Stats, Settings, Export bug log, Quit. Teammate, Defender, Defender build, Jumps at shots live in Practice setup (Your side / Their side) | 19-pause-practice, 20-pause-practice-practice-setup |
| 2 | Row order differed in every pause menu | Fixed: one skeleton, same order everywhere, a mode omits rows it lacks | sheets 2 and 3 |
| 3 | "My player" vs "My Player" | Fixed: pause is "My ratings", the main menu's gallery is "My player" | 21-pause-practice-my-ratings |
| 4 | A chevron meant three things | Fixed: chevron = opens another screen; Practice, Open the lobby, Play again have none | 3x-play-play, host-a-game |
| 5 | Three different exits | Fixed: every pause ends in one exit row opening "Leave this game?" with Yes, leave / No, go back (back one screen) | 30-pause-practice-quit-to-main-menu, 37-pause-watch-quit-to-main-menu |
| 6 | Setup screens had no heading | Fixed: heading line (GAME SETUP, WATCH SETUP, PLAY > 1v1) | 10-pause-quick-game-setup, 32-pause-watch-watch-setup |
| 7 | Two type scales for Settings | Fixed: 19 px rows and 14 px headers in the main menu sub-screens and in a pause | 02-main-menu-settings vs pause-quick-settings |
| 8 | Three "stats" names | Fixed: Stats (dashboard), Live stats (panel), Shot stats box (the Display setting) | 05-main-menu-settings-display |
| 9 | Browse games and Join with a code were one thing | Fixed: one row, Join a game | 60-multiplayer-multiplayer |
| 10 | Pause root had no description and no mode name | Fixed: header names the mode (Quick game, Practice, Watch bots, Online game); every root row has a description | all pause roots |
| 11 | Controls help showed through menus and screens | Fixed: hidden while a menu, the lobby or the animation viewer is open | 64-screens-lobby-browse, 67-screens-animations-viewer |
| 12 | Dead rows in MENU_ROWS | Fixed: Main menu, Players, Opponent's ball, Watch bots, Stats, Bot style, Difficulty, Basketball IQ removed | code (no screen) |
| 13 | Stats / Live stats missing in some pauses | Decided and written down: Watch gets Stats; Practice has no Live stats (nothing to scout); online pauses have no Stats page over a live game | spec 7.9 |

## CJ's earlier menu asks I could find in the repo (docs/DECISIONS.md, review-lessons, the spec's change logs)
| Ask | Status |
|---|---|
| 15 Dec "need a consistency pass": one control type per kind of setting | Still holds, checked by `check:menu` |
| 15 Dec "i cant dpad up to them to change the settings" | Still holds: fake-pad run reaches every row in every pause menu and changes 124 values |
| 15 Dec "it also has Tools, which belongs on the main menu only" | Still holds (check fails otherwise) |
| 15 Dec "another context menu pass issue": each option once per context | Still holds (check fails on a duplicate) |
| 15 Dec each bot seat is set on its own, with the real build list | Unchanged |
| 15 Dec setting rows stretched full width look bad, later UX pass | Not touched, row layout is as before |
| 14 Dec no hotkey bar, no Back row, no helper text | Unchanged |
| 14 Dec no Watch Bots menu entry; watch settings in the watch pause menu only | Unchanged; Watch pause follows the skeleton |
| 14 Dec Practice straight in, all options in the pause menu | Kept: they are now behind Practice setup |
| 16 Dec "no cohesiveness with the other menus" | Fixed by the shared skeleton above |
If a menu request is missing here, tell me and it goes on this list.
