# ZBall menu spec

**This is the source of truth for every menu in ZBall.** Any change to `src/menu.js`, the online panel (`src/net.js`)
or anything a player picks before or between games must follow this document, and must update it in the same PR if the
change alters a screen, an option, a default or a rule. If the code and this spec disagree, one of them is a bug: say
which in the PR.

Status of this version: **approved by CJ, 14 Dec 2026.** Nothing here has been built yet; the build follows this spec. Tags used below:
**[now]** the engine supports it today, **[engine]** needs engine work first, **[later]** wanted, not scheduled.

Play flow detail: [menu-spec-play.md](menu-spec-play.md).

Contents: 1 Why this exists · 2 Audit of today's menus · 3 Research · 4 Principles · 5 Vocabulary · 6 Screen tree ·
7 Screens · 8 Validity matrix · 9 Defaults and memory · 10 Navigation · 11 Keeping code and spec in step ·
12 Open questions · 13 Rollout · 14 Stocktake and design language (16 Dec)

---

## 1. Why this exists

PR 170 turned the menus into one stepped flow (Play → Players → Builds → Rules → Ready). Each piece was built from a
short brief, so each piece is locally reasonable and the whole is incoherent. The visible symptoms (offline Play offers
"Online friend" as a teammate, even in 1v1; 2v2 only lets you set one opponent) share one cause: **the menu never had a
model of who is in the game.** It has a handful of loose fields (`setup.mate`, `setup.opp`, `P.mateOn`, `net.mode`) that
each screen reads differently, and no list of which options are valid in which context.

The fix is a model, not a patch: define the *slots* in a game, say what can fill each slot in each context, and make every
screen a view of that model. This spec is that model plus the screens on top of it.

## 2. Audit of today's menus (src/menu.js at `fc553a8`)

Severity: **A** wrong or contradictory (a player can reach a state the game does not mean), **B** missing (a player needs it
and cannot), **C** untidy.

| # | Sev | Finding | Where |
|---|-----|---------|-------|
| 1 | A | **Offline Play offers "Online friend" as teammate and as opponent**, in 1v1 and 2v2. Online is a different context (needs a host, a code, a lobby). Start then says "Host game", turning Play into a hidden way to go online. | `mateOpts`, `friendOpt`, `startLabel` |
| 2 | A | **2v2 has one opponent row.** Red has two players but only "Opponent" exists; there is no way to set Red 2, its difficulty or its build. Blue 2 is the "Teammate" row; Red 2 has no row at all. | `playersStep` |
| 3 | A | **"Teammate" appears in 1v1** as a row, with options that make no sense there (`None`, `Online friend`). In Versus the 1v1 teammate is deliberately off (its possessions would be skipped), so the row is a dead control with one real value. | `playersStep`, `mateOpts` |
| 4 | A | **Setup rows that setupStart overwrites.** "Opponent's ball" is shown in the Rules step for Versus, but `setupStart` forces `P.oppBot = true`; the player's choice is silently ignored. | `rulesRows`, `setupStart` |
| 5 | A | **Two commit models in one flow.** Court and Speed are held in `setup` until Start; Game length, Shot clock, Fouls, Pause after a make, bot style, difficulty and your build write live game values (`P.*`) the moment you change them. Backing out of the flow does not undo them. | `rulesRows`, `buildsRows` |
| 6 | A | **Three different online entrances** that do not agree: Play → Teammate/Opponent "Online friend" → "Host game"; main menu "Join a friend's game"; pause menu "Play online"; plus the floating online panel with its own "Your friend plays: Teammate / Against you (red)" toggle. 2v2 combinations (friend as Red 2, two friends) cannot be expressed at all. | `titleOnline`, `livePlayersRows`, `net.js` panel |
| 7 | A | **Pause menu "Players" lets you switch 1v1 / 1v1 + teammate / 2v2 mid-game**, which restarts the game under you, and offers "1v1 + teammate" in a rules game where the flow forbids it. Pause "Rules" offers `Off / Half / Full`; the flow's Court has no `Off`. | `livePlayersRows`, `rulesRows(false)` |
| 8 | A | **Silently hidden options.** When online is unavailable (framed play link) `friendOpt()` returns nothing, so the option vanishes with no reason. Elsewhere the same situation is a disabled row with a reason. | `friendOpt`, `onlineWhy` |
| 9 | B | **Online guest has no menu at all** (`setOpen` refuses with a toast). A guest cannot change volume, camera, display, see the controls, or leave from a menu. | `setOpen`, `netIsGuest` |
| 10 | B | **No "Leave game" in the pause menu.** "Main menu" is disabled online with the reason "Leave online play first (Play online, then Leave)", sending the player to a different UI to do the one thing they opened the menu for. | `MENU_ROWS` Main menu |
| 11 | B | **Per-slot builds and difficulty.** One opponent difficulty, one bot style, one "defender build". Blue 2, Red 1 and Red 2 cannot have their own. Watch bots has the same limit: one "opponent bot" setting for two bot teams. | `buildsRows` |
| 12 | B | **Online panel is a separate floating DOM panel**, not part of the menu stack: no shared focus handling, probably not pad-navigable (to verify), its own buttons and wording. | `net.js` |
| 13 | B | **Nothing for phones/touch beyond clicking rows.** No on-screen menu button, no minimum target sizes, `‹ ›` buttons are tiny. | `menu.js`, `css/style.css` |
| 14 | B | **No game-over / rematch screen** in the spec of the flow (to verify what happens at the final horn). | n/a |
| 15 | B | **Picks are not remembered.** `setup` is a module variable; reload and everything resets (type, size, court, speed). | `setup` |
| 16 | C | **"Builds" is a forced step but is optional and mixed:** your ratings (long category list), the opponent bot, and the defender in one screen. Most games never touch it. The same list is also "My player" on the main menu. | `buildsRows` |
| 17 | C | **Duplicated entries:** Stats is on the main menu and in Tools; Practice items (Reset ball) live under Tools in a game with Free play; "Live stats" is a Tools row but is a game option. | `TITLE_ROOT`, `toolsRows` |
| 18 | C | **Leftover wording:** "Stats: Soon" on the main menu for a feature that exists; "Versus bots" game type that also means "versus friend"; "Speed" under Rules; "Game" used for the game type and as a section name. | `TITLE_ROOT`, `playersStep` |
| 19 | C | **`Opponent` row disabled in Free play** with "set on the Builds screen" — the defender is not an opponent in the flow's vocabulary. Practice has no concept of what it is practising against. | `playersStep` |
| 20 | C | **Shot mode and Camera under "Controls and camera"** while Callouts/Shake sit in "Display": a gameplay setting (shot mode) is filed with presentation. | `SETTINGS_SUBS` |
| 21 | A | **Watching bots is inside the Play flow and the pause menu.** Play's first row is "Game: Versus / Free play / Watch bots", Watch's Speed hides under Rules, its bot settings share the Builds step with your own player, and the pause menu has Watch bots and Watch speed rows next to Players. Play is meant for playing; every watch setting is a switch that reshuffles the other screens. | `playersStep`, `rulesRows`, `livePlayersRows` |

## 3. Research: how other games structure menus

Method: public pages and official docs, summarised as **patterns**, not looks. Where a source was a search result I could
not open, I say so. Nothing here copies a game's art or layout; it records structure.

### 3.1 Findings

**R1. Top level is by *intent*, not by setting.** NBA 2K's main menu groups by what you want to do (MyCAREER, MyNBA, Play
Now, Online, Neighborhood, Settings), each leading to its own tree
([ludo.guide, NBA 2K UI menus](https://www.ludo.guide/guide/nba-2k27/getting-started-core-mechanics/user-interface-menus)).
Rocket League's Play screen is a row of cards by intent: Competitive, Casual, Play Offline (Exhibition, Season,
Workshop), Private Match (Private + LAN), Training
([Rocket League, play menu changes](https://rocketleague.com/news/first-look-play-menu-changes-coming-to-rocket-league)).
**Offline and online are siblings, never a toggle inside one flow.**

**R2. Setup order puts the cheap decision first.** EA's Kick Off: side → match type → teams → kits → then a final screen
for team, game and controller settings before the match
([FC 25 Kick Off guide](https://fifauteam.com/fc-25-kick-off/)). Settings are pushed to the end and defaulted, so a player
who only wants a game can go straight through. Friends pick their side (on your team or against you) rather than there
being a "friend" mode.

**R3. Local and online share one setup, with different *people*.** Mario Strikers: Battle League uses the same sequence
(player count → controllers → match settings → teams and characters → captain picks uniform and stadium → start) for
single console, local wireless and online; online adds a room with a host who presses Ready when everyone has joined, and
"Play Anyone / Join Friends / Battle Friends"
([Nintendo support, how to start a multiplayer game](https://en-americas-support.nintendo.com/app/answers/detail/a_id/58961/~/how-to-start-a-multiplayer-game-%28mario-strikers%3A-battle-league%29)).
The slot structure (team → players per console → who controls whom) is the same everywhere; only who can fill a slot changes.

**R4. Offline-first modes are kept apart from account/social modes.** Rocket League keeps Private Match and LAN in their
own card and lets you join a Private Match from Training or an Offline match
([same source as R1](https://rocketleague.com/news/first-look-play-menu-changes-coming-to-rocket-league)), i.e. moving
between contexts is a deliberate action from a known place, not a drop-down inside setup.

**R5. Quick play stays quick; depth is opt-in.** All three games above separate "just play" (Play Now, Quick Battle,
Kick Off) from deep modes. Settings that matter rarely (kits, lineups, weather) are on a last "adjust" screen, not on the
path.

**R6. Tell the player about the team structure on screen.** Strikers and EA both show the two teams as columns/sides with
controllers or names assigned to them; the player sees who is where before pressing start. (Pattern inferred from the
flows above; I did not capture screenshots.)

**R7. Navigation must work with one digital input.** Xbox Accessibility Guidelines: menus and in-game UI must be fully
operable with digital input; single non-simultaneous presses; no hold-to-adjust sliders; activate on release with a way to
cancel; keyboard-only access on PC; remappable controls with correct on-screen labels after remapping
([XAG 107: Input](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/107)).

**R8. Focus is always visible, never lost.** A strong, non-subtle focus indicator on every element; focus never moves to
an invisible or offscreen element; when a dialog opens focus goes to its first control and stays inside it
([XAG 113: UI focus handling](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/113)).
(The page does not cover focus order or restoring focus; ZBall's own rule is in §10.)

**R9. Team/menu ordering is a usability decision players notice.** Basketball fans' own complaints include team lists
sorted unexpectedly (NBA 2K by team name starting with the 76ers vs NBA Live by city) and presentation styling that costs
clarity ([NLSC, menu presentation gripes](https://www.nba-live.com/tff-5-menu-presentation-gripes/)). Lesson: fixed, predictable
order, and the same order everywhere a list appears.

**R10. Online Quick Match is a button, not a mode tree.** 2K and Rocket League put a one-press queue and a friends/party
path side by side, and the lobby/party carries ready state and shows who is in. ZBall's equivalent is Host / Join (and
later a browser).

**R11. An idle game behind the title is a long-standing arcade pattern.** *Attract mode* is a looping gameplay demo that
plays while a game sits idle on the title screen, to draw players in
([Giant Bomb, Attract Mode](https://giantbomb.com/wiki/Concepts/Attract_Mode)). CJ's requirement goes one step further, as in
the Guitar Hero / Band Hero main menus he remembers: the demo is a real game you can *step into* from the menu with one
button. The page above does not describe that step-in; I could not verify Band Hero's menu from a source, so the
step-in behaviour here is CJ's spec, not a cited pattern.

### 3.2 What I could not verify
- NBA 2K's pause menu structure and NBA Jam's 2-on-2 setup: pages I fetched did not describe them. I use no claim about
  them below.
- Band Hero's "play the background song" shortcut (searched, no source opened). The spec follows CJ's description.
- Screenshots or controller-hint behaviour of any game: I did not open the games. Patterns R6 is inferred.

### 3.3 Patterns we adopt (and where they land)
| Pattern | Adopted as |
|---|---|
| R1, R4 intent-first, offline and online as siblings | Main menu: **Play** (offline) and **Multiplayer** (online) are separate; no online option inside Play |
| R2, R5 quick path, details last | Play → pick game type → one Setup screen with defaults and a big Start; rules and bot detail below the fold (Watch is separate, §7.0) |
| R3, R6 one slot model everywhere | Slots (§5) are the single source for Play setup, the Multiplayer lobby, the pause summary and the Ready line |
| R7, R8 one-input navigation, visible focus | §10 |
| R11 attract mode, with step-in | A bot game runs behind the main menu; one shortcut jumps into watching it (§7.0) |
| R9 predictable order | Blue before Red, slot 1 before slot 2, everywhere |

## 4. Principles

M1. **Context first.** Every option exists in a context (§8). An option that is *impossible* in the current context is not
shown. An option that is *possible but locked right now* is shown disabled with the reason (the existing `offWhy`
pattern). Never hide silently something that would be valid after one more step.

M2. **Online lives in Multiplayer only.** No Play screen, row or option ever offers a friend, a room code or "host". The
pause menu in an online game is the *online* pause menu (§7.9), not the offline one with extras.

M3. **One model.** The game has slots (§5). Teammate, opponent, defender, friend, bot are *occupants of slots*, never
separate fields with their own rules. The Play setup, the lobby and every summary are views of the same slot list.

M4. **One commit model per screen.** A setup screen edits a draft and applies it on Start (or "Apply and restart" from
pause). Backing out discards the draft. Only screens that edit *settings* (Settings, Tools) apply live. Rows say
"applies next game" when they do.

M5. **Every row is applicable or explains itself.** No dead controls (nothing the code overwrites later). If a value is
forced by another choice, show it as a read-out with the reason, not as a control.

M6. **Defaults make Start valid.** From a clean install, Play → Quick Game → Start works with zero other input.

M7. **Respect principle 9 and the sliders-can-be-0 rule.** Menus describe physical options and ratings; they never offer a
hidden probability override. (docs/design-principles.md.)

M9. **Play is for playing; watching is its own mode.** Nothing in Play, Quick Game setup, Practice setup or their pause menus
mentions watching bots. Watch has its own entry, its own settings, and its own pause menu. A bot game also runs *behind*
the main menu (§7.0), as a backdrop and a shortcut, and is never part of a setup flow.

M10. **Menus are plain (CJ, 14 Dec).** A sub menu is its title and its rows. No hotkey hint bar, no Back row, no section header that repeats the screen's title, no helper text that restates the row. Mobile does not drive menu design until virtual buttons exist. Every new screen follows this.

M8. **Every screen can be left.** Circle/Esc goes back one level, always; the footer shows what each button does *right
now*; a screen never has a state with no way out (a closed lobby, a failed connection).

## 5. Vocabulary (use these words in the UI and the code)

- **Game type**: *Quick Game* (a real game vs bots) and *Practice* (free play, no score) are the two things under **Play**.
  *Watch Bots* is its own mode, not under Play. *Multiplayer game* is a Quick Game with at least one human who is not the host.
- **Background game**: the bot game that runs behind the main menu (§7.0). It is a Watch game that nobody started.
- **Team size**: 1v1 or 2v2.
- **Slot**: one of up to four seats, named by team and number in a fixed order: **Blue 1, Blue 2, Red 1, Red 2**. 1v1 has
  Blue 1 and Red 1. Blue is the host's team; Blue 1 is the host or the local player.
- **Occupant**: who plays a slot. Values: **You** (the local human), **Bot**, **Friend** (an online human), **Open** (an
  online seat waiting for a human), **Pad 2** *[later: second controller on the same PC]*.
- **Context**: where the player is: Offline menu, Offline game, Online lobby (host/guest), Online game (host/guest).
- **Practice extras**: *Passing teammate* and *Defender* are Practice-only helpers. They are not slots in a Quick Game.
  (They are the engine's mate and defender, [now].)

Team sizes and occupants per game type:

| Game type | Team size | Blue 1 | Blue 2 | Red 1 | Red 2 |
|---|---|---|---|---|---|
| Quick Game, offline | 1v1 | You | n/a | Bot | n/a |
| Quick Game, offline | 2v2 | You | Bot | Bot | Bot |
| Practice | 1 player | You | Passing teammate (optional) | Defender (optional) | n/a |
| Watch Bots | 1v1 or 2v2 | Bot | Bot (2v2) | Bot | Bot (2v2) |
| Multiplayer | 1v1 | Host | n/a | Open, Friend or Bot | n/a |
| Multiplayer | 2v2 | Host | Open, Friend or Bot | Open, Friend or Bot | Open, Friend or Bot |

Online 2v2 with Friend in Red 2 and bot teammates needs the engine to drive any slot from a remote pad (issue #2,
**[engine]**; the current engine supports a friend as teammate or as Red 1 only).

## 6. Screen tree

```
Main menu
├─ (Select to view game in progress)   greyed line under the list: steps into the background bot game
├─ Play                          (offline, to play)
│   ├─ Quick Game  → Setup → Game
│   └─ Practice    → Setup → Game
├─ Multiplayer                   (online only)
│   ├─ Host a game  → Lobby (host) → Game
│   ├─ Join a game  → Code entry → Lobby (guest) → Game
│   └─ Browse games [later] → Lobby (guest) → Game
├─ My Player                     (build, ratings; shared by every mode)
├─ Stats
├─ Settings
│   ├─ Controls   (shot mode, camera, controls help)
│   ├─ Sound      (sound, volume, crowd)
│   └─ Display    (callouts, shake, arena, scoreboard, stats box)
└─ Tools                         (bug log export, live stats, tuning panel)

Pause menu (one per context, §7.9)
Game over (§7.10)
```

Main menu order is fixed: Play, Multiplayer, My Player, Stats, Settings, Tools, then the greyed "Select to view game in progress" line. There is **no Watch Bots entry** (CJ, 14 Dec): the background game is the only way into watching. Default focus: **Play**.

## 7. Screens

Each screen lists rows in on-screen order. Format: **Row** (control) default. Notes. "Needs" = engine/dependency tag.

### 7.0 Main menu and the background game
**Background game.** When the game loads, a bot game starts behind the main menu (the existing Watch mode, started quietly):
1v1, half court, the default difficulty, 1x, camera following the ball. The menu is drawn over it with a dim panel so rows
stay readable. It keeps running while you move through Play, Multiplayer, My Player, Settings and Stats, and stops the
moment a real game starts (Quick Game, Practice, Multiplayer, or a fresh Watch game).

**View game in progress.** A shaded, greyed line under the main menu list: "Select to view game in progress". Pad: **Select**
(Share/View); keyboard: **Tab**; mouse: click the line. It closes the menu and you are watching *that* game, not a new one.
The watch pause menu's **Back to main menu** puts the game behind the menu again, still running. The next game starts by
itself after a final horn. The line is hidden when the background game is not running (Multiplayer screens, Display switch Off).

**Watch settings.** Only in the watch pause menu (§7.9): Speed, Live stats, Watch setup (the side-select screen with no human
token, Apply and restart). There is no separate Watch Bots screen.
M110 (19 Dec): controls only, no new screen. While watching, the pad, the mouse and the keys have the director's camera (README "Watching bots"); Speed gains 1/8x, 1/4x and 1/2x and shows what the camera's speed buttons set.
M140 (19 Dec): one row, **Decisions**: Off | On ball (default) | On and off ball | Whole floor: whose decisions show above their heads. The same four steps on one button while watching (d-pad right, key I), which also shows in the controls line. Remembered. It does not depend on Live stats once chosen; never chosen, it follows it as before (Live stats Off: none).

**Rules for the background game**
- Not in the stats record or the bug log recordings as a real game (docs/stats.md: a flag says "backdrop"); a game you
  *step into* is recorded from the moment you step in. (Q9.)
- Never started in headless sim, in `npm run check`, online (Multiplayer screens and lobbies show no backdrop game), or when
  `prefers-reduced-motion` is set. On touch/low-power devices it is Off by default. **Settings › Display › Menu background
  game** (On | Off, default On) turns it off everywhere; Off shows a still court.
- Muted: no crowd or game sounds behind the menu (menu sounds only). Sound starts when you step in.
- Paused when the tab is hidden; the menu itself never reads game input.
- Camera and scoreboard are the arcade ones, so the backdrop is also the best advert for the game's look.

### 7.1 Play (game type) and 7.2 / 7.3 Quick Game and Practice
**Moved to [menu-spec-play.md](menu-spec-play.md)**, which replaces the earlier Setup-page draft. In short: Play →
Quick Game (1v1 or 2v2) → a side-select screen (humans start in the centre and walk to a side; empty boxes are bots the
host edits with a quick level toggle; prebuilt players only, no build making) → Start. Practice goes straight in. Rules sit
behind a pill, never on the path. The online lobby is the same screen.

### 7.4 Watch setup (watch pause menu only)
Reached from the watch pause menu's **Watch setup** row, never from the main menu. Team size (1v1 | 2v2), Rules. (Speed is the pause menu's **Watch speed** row, not repeated here.)
**Each bot seat is its own selection** (CJ, 15 Dec): pick a seat, then set that bot's **Style** (Balanced, Gunner, Slasher...), **Difficulty**
and **Build**, then move to the next seat. There is no game-wide bot type that overrides the seats. The build list is every
MyZBall player and every ZBall default from the My Player gallery (plus **Standard**, the game's own bot), so a build saved in My Player
shows in every seat's list; its ratings are the build's, already held under the height ceilings. The same panel serves the Game setup screen
in a Quick Game (Blue 2, Red 1 and Red 2). The settings are kept per player (`SLOT_CFG`, src/rules.js) and applied on **Apply and restart**.
**What a box says is what plays (M144):** Standard is one fixed player, the default defender's body (1.98 m) with the balanced ratings, whatever was
played before; the tuning panel's defender values are for Free play and Practice. **Your saved players change only by your own edit:** in My player, or
in My ratings in a game you are playing, where the rating you change goes to the player you are playing as, at once. A default is read only: changed in
My ratings it stays in your seat as "Slasher (changed)" until you pick another player, and nothing is saved over. Starting, applying or watching writes nothing.
**[now]**

### 7.5 Multiplayer
Hub with: **Host a game**, **Join a game**, **Browse games** *[later, lobby browser thread]*. Disabled with the reason when
the browser cannot do WebRTC or the page is framed ("Online play needs zexau.github.io/ZBall"). It is *the only place
a friend can be added*.

### 7.6 Lobby (host and guest)
The lobby is the Quick Game Setup screen with **real occupants and a room**:

- Header: room code and invite link (copyable), connection state, round trip time.
- **Slot list** identical to §7.2, with occupant options per slot: **You/Host** (Blue 1, fixed), **Open**, **Friend**
  (read-out once they join; host can **Kick**), **Bot**. Default for every non-host slot: **Bot** until someone joins, and
  an open seat is marked **Open** if the host chose it. When a friend joins an open slot they fill it, and the previous
  bot goes away. Max 4 humans (host + 3).
- **Team size** (1v1 | 2v2). **Game type**: Quick Game only (no Practice or Watch online, **[later]** for a shared
  practice).
- **Rules** as §7.2 (host only; guests see them read-only).
- Bot rows (difficulty, style): as §7.2.
- **Ready**: every human presses Ready; host presses **Start** when all humans are ready. Guests see **Ready** and
  **Leave**; the host sees **Start**, **Leave** (closes the room) and **Kick**.
- Guests see everything read-only, except their own Ready and their own settings in Settings.
- Replaces the floating online panel (Q5): its Teammate/Against toggle is gone because the slot list says the same thing
  more exactly. **[engine]** for combinations beyond Blue 2 = Friend and Red 1 = Friend (issue #154, #2).

### 7.7 My Player
Build presets, Overall budget bar, rating categories as today (`buildsRows` minus the bot and defender sections). Shared
by every game type. Reachable from Main and from Setup's "Your player" row. Back returns to where you came from.
Applies live (it is *your* settings).

**Superseded by [menu-spec-players.md](menu-spec-players.md)** : My Player becomes a gallery of players with
collections (Play Now, MyZBall, defaults, ranked later), a Details menu and a create/edit menu.

### 7.8 Settings and Tools
Settings (live, same in every context, available to guests): Controls (Shot mode, Touch controls, Camera, Controls help), Sound (Sound,
Volume, Crowd), Display (Callouts, Camera shake, Arena, Scoreboard, Stats box, Menu background game).
**Tools are the main menu's alone** (10.2). In a game, Live stats and Export bug log are rows of the pause menu itself, and the tuning panel is the H key. Tools: Export bug log, Live stats mode, Tuning panel (hidden for guests), **Animations** (the animation viewer, `src/animview.js`: a list of every move down the left, a scripted bot performs the picked one live, in free play or, for pivots, free throws, box-outs and post-ups, with the rules on and the game's own teammate and defender staged; camera (each entry has its own fixed camera that frames the whole move and does not chase the players; the right stick or right-click drag orbits it from there, the wheel over the scene or L2/R2 zoom, Reset camera or R3 puts it back; Follow, Top and the game's own Game camera are the other choices), every player the standard 1.9 m body whatever My Player is, 0.1x to 1x speed, pause, step, loop, restart and a Readout toggle (a scenario that misses its move restarts itself, up to 4 tries) (I, or Options on the pad; off by default) along the bottom; from a game it asks first because it replaces the game; offline only; never remembered across reloads), Stats shortcut removed (Stats is on Main and in the pause
menu only), Practice items (Reset ball) move to the Practice pause menu.

### 7.9 Pause menus (one per context)

| Context | Rows (in order) |
|---|---|
| **Offline Quick Game** | Resume · Restart game · Game setup › (the §7.2 screen as a draft; **Apply and restart**) · Live stats · My ratings › · Stats › · Settings › · Export bug log · Quit to main menu (confirm) |
| **Practice** | Resume · Reset ball · Practice setup › (Your side: Teammate; Their side: Defender, Defender build, Jumps at shots; all live) · My ratings › · Stats › · Settings › · Export bug log · Quit to main menu (confirm) |
| **Watch Bots** (including a stepped-into background game) | Resume · Watch speed · Decisions · Watch setup › (Team size, seats, Rules; Apply and restart) · Live stats · Stats › · Settings › · Export bug log · Quit to main menu (confirm; the game keeps running behind the main menu, §7.0) |
| **Online, host** | Resume (starts the countdown, §7.11) · Live stats · My ratings › · Settings › · Export bug log · Leave game (confirm). (Back to lobby and Lobby / players wait for the lobby; no Stats page over a live online game.) |
| **Online, guest** | Settings › · Export bug log · Leave game (no Resume: the host resumes for everyone). A guest has no pause button: the host's pause opens this menu for them (§7.11). |

**One skeleton (CJ left the call to the spec, 16 Dec; built in T33):** Resume · the mode's actions · the mode's one setup sub-screen · Live stats · My ratings · Stats · Settings · Export bug log · the one exit. A mode lacking a row omits it; the order never changes. The header names the mode (Quick game, Practice, Watch bots, Online game). Every row has a description. The exit is always a row that opens "Leave this game?" with **Yes, leave** and **No, go back** (back one screen, like Circle). The pause's rating editor is **My ratings**; **My player** is the gallery under the main menu. Practice has no Live stats (no game to scout); the online menus have no Stats page.

Pause-menu rule (M4): anything that changes team size, slots or rules needs a restart, so it lives behind **Game setup**
with **Apply and restart**, never as a live toggle. Only Practice has live gameplay toggles because it has nothing to lose (**L2 on defence** was a row while CJ tried its four settings, M193; since M195 there is one L2, and the choice is in the tuning panel).

In a visit with `?man=new` (M178) Practice's pause menu has one row more, under Resume: **Man**, Trial A6 or Today's (M202; A5 before); its description says that R2 is no sprint and holds the motion data's credits. No other visit shows it. The controls panel in the corner says what the buttons do with the man who is on (M202, `nmHelp`): Cross the other hand, Square, L1, R1 and Circle nothing yet, R2 only for a dunk. Above it stands **1 against 1** (M207), which begins a half-court game to 11 against a bot; Play has the same row over Practice. In that game the pause menu has **Man** and **Practice alone** under Resume, and no Game setup.

### 7.11 Online pause (decided by CJ, 14 Dec)
- **Only the host can pause.** The host's Options press pauses the game **for everyone**. Guests have no pause button.
- **A paused guest sees the pause screen, not a frozen game.** The guest's screen greys out with "Paused by host" and opens
  the guest pause menu (Resume is absent: Settings, Leave game). Guests browse it like normal while paused, and a guest's
  menu choices apply live as always (sound, display), because they are local.
- **Unpause is a countdown, for everyone.** When the host resumes, every screen (host included) shows the greyed court
  with a **2-second countdown** ("Resuming in 2... 1...") over the game. The game resumes at zero.
- **Nobody is yanked out of a menu.** If a guest is deep in Settings when the host unpauses, the guest's menu closes only
  when the countdown ends, and their screen shows the countdown over their menu first: they always land on the greyed
  countdown, never straight back into live play (no jumpscare, no stuck menu).
- A guest who Leaves while paused leaves normally. If the host leaves or drops while paused, guests are returned to the main
  menu with the usual "host left" message.
- The countdown is a host-authoritative state in the snapshot (`pause`, `resumeAt`) so every screen counts the same two
  seconds. **[engine]** (online code; the full online test applies).

### 7.10 Game over (after the final horn)
Result (score, winner), **Rematch** (online: both humans press), **Change setup** (back to Setup or Lobby), **Stats**,
**Main menu**. Default focus: Rematch. **[verify]** what happens at the horn today; if nothing, this is new work.

## 8. Validity matrix

The one table every row must match. **Y** = shown and usable, **R** = shown read-only (a forced value, with a reason),
**-** = not shown in this context (impossible), **L** = shown disabled with a reason.

| Option | Quick 1v1 | Quick 2v2 | Practice | Watch | Lobby host | Lobby guest | Game (offline) | Game (online guest) |
|---|---|---|---|---|---|---|---|---|
| Team size | Y | Y | - | Y | Y | R | via setup | - |
| Blue 1 | R (You) | R | R | R (Bot) | R (Host) | R | - | - |
| Blue 2 | - | R (Bot) | Passing teammate | R (Bot) | Y (Open/Friend/Bot) | R | - | - |
| Red 1 | R (Bot) | R | Defender | R (Bot) | Y | R | - | - |
| Red 2 | - | R (Bot) | - | R (Bot) | Y | R | - | - |
| **Friend / Open / room code** | **-** | **-** | **-** | **-** | Y | R | - | - |
| Opponent difficulty/style | Y | Y | Defender build | Y (both teams) | Y | R | via setup | - |
| Court, length, shot clock, fouls, pause after make | Y | Y | - | Y | Y | R | via setup | - |
| Their possessions (skip) | Y | **-** | - | - | Y (1v1) | R | - | - |
| Watch speed (1x/2x/4x) | - | - | - | - | - | - | Watch pause menu only (not in Watch setup) | - |
| Decisions (Off/On ball/On and off ball/Whole floor) | - | - | - | - | - | - | Watch pause menu only | - |
| My Player (your build) | Y | Y | Y | - (bots) | Y | Y (own) | Y | Y (own) |
| Settings (controls, sound, display) | Y | Y | Y | Y | Y | **Y** | Y | **Y** |
| Tuning panel | Y | Y | Y | Y | Y | **-** | Y | **-** |
| Leave game / room | - | - | - | - | Y | Y | Quit | **Y** |

Watch is not under Play and has no main menu entry. Its settings are in the watch pause menu, and no Play screen or Play pause menu has a Watch row.

Rules of thumb that fall out of the table:
1. **Friend, Open, Host, room code and invite link exist only in Multiplayer** (the lobby columns and online game).
2. **Teammate and "1v1 + teammate" exist only in Practice** (as Passing teammate). Quick Game 1v1 has no teammate.
3. **2v2 always has four slots**, each with its own row; no slot is ever "the opponent" in the singular.
4. **Guests are first-class** for Settings and Leave, and read-only for everything else.
5. **Quick Game cannot be set to "no rules".** Rules-off is Practice.

## 9. Defaults and memory

Clean install: Play → Quick Game → Start works. Default game type Quick Game; team size 1v1; court Half; length, shot
clock, fouls and pause after make from `DEFAULTS` in the current code (do not restate numbers here; they change in
tuning); opponent difficulty from the current default; Practice defender Off, teammate None; Watch speed 1x, Menu background game On (Off on touch/low-power).

Remembered between sessions (localStorage, like the HUD choice today): last Quick Game team size, rules, bot
difficulty/style; the Watch settings (separately); and all Settings. **Not remembered:** online occupants, room codes, anything in a lobby.
**Reset to defaults** on every Setup screen. Draft changes are discarded on Back (M4).

## 10. Navigation

**Pad (primary).** D-pad or left stick move focus; hold to repeat (sliders run). **Cross/A** select or activate.
**Circle/B** back one screen, always. **Options/Menu** opens the pause menu in a game, does nothing on the main menu.
**L1/R1** switch between sibling sections on screens that have them (Settings tabs, Setup sections) *[new]*.
**Triangle/Y** on the main menu also jumps to the background game (Watch live). **Square/X** secondary action shown in the footer ("Reset to defaults", "Kick"). On a Setup screen **Triangle/Y** is quick **Start** *[new]*. **Left/Right** change a choice or slider; no hold-then-move combinations (XAG 107).
The first press from a freshly seen pad only wakes it (already so). Every screen reachable in a game has pad focus: the pause menus, the side-select screen, Stats, My Player, Animations, and the online lobby (d-pad or stick moves to the nearest control, Cross presses, Circle goes back); `npm run check:menu` drives them with a fake pad.

### 10.1 The standard for controls and focus (CJ, 15 Dec: "need a consistency pass")
Every menu follows these; `docs/menu-audit.md` lists every control against them (`node tools/menu-audit.js`), and `npm run check:menu` tests them with a fake pad.
- **One control type per kind of setting.** A setting with a short list of values (including a toggle, which is two values) is a **selector** shown `‹ value ›`: left and right change it, Cross (Enter, a click) steps it forward. A number is a **slider** with the same left and right. An action is a **button**. A **sub-menu** only holds a group of several settings (Rules, Settings > Sound), shows a chevron `›`, and a single setting is never put behind one.
- **Directions move or adjust, Cross confirms, Circle goes back.** The D-pad and stick never open, start or confirm anything, in any menu: left and right on a button or a sub-menu row do nothing at all.
- **Focus is spatial.** The D-pad goes to the nearest control in that direction by where it is on screen (within about 63 degrees of it), not by list position or column number. A selector uses left and right to change, so settings are stacked one per row, and the seats above them are reached by up and down.
- Seats (Blue 1 to Red 2) are not selectors: Cross opens the seat's panel. Your own seat's left and right pick your player.

### 10.2 Which menu holds which option (the context map; CJ, 15 Dec: "another context menu pass issue")
- **Contexts:** the main menu; one pause menu per game (quick, practice, watch, host, guest); the setup screens inside them; Settings, My Player and Stats, which are the same in every context.
- **One place per context.** In any one context an option appears exactly once, at the top level or inside one sub-screen, never both (a group and a setting do not share a name either: the sound switch is "Sound effects" inside Sound). Watch speed is the Watch pause menu's row, not Watch setup's.
- **Tools belong to the main menu only:** Export bug log, Live stats mode, Tuning panel and Animations are in the main menu's Tools. A game keeps what it needs as rows of its own (Live stats, Export bug log); the tuning panel is the H key and the animation viewer needs the main menu because it replaces the game.
- The full map, option by option, is generated into `docs/menu-audit.md` (`node tools/menu-audit.js`), and `npm run check:menu` fails on a duplicate in one context or on Tools reachable from a game.

**Keyboard.** Arrows or WASD move, Enter/Space select, Esc/Backspace back, O opens the pause menu, Tab is not required.
Every screen is keyboard-complete (host, join, type a room code, leave).

**Mouse.** Hover moves focus; click activates on release; `‹ ›` buttons for choices; click-drag sliders; scroll the list.

**Touch** *[new, only where touch is detected]*. A visible **Menu** button in the corner during a game; rows at least
44 px tall; `‹ ›` at least 44 px square; tap activates; drag a slider; swipe scrolls.
*Built (M28, setting **Touch controls**, Off / Auto, under Settings > Controls and camera; Off on main, Auto on /test/):* a simple
layout for testing on a phone (`touchUI` in `src/input.js`), shown from the first touch on a touch screen and hidden by a key
press or a pad. Left: a joystick that appears where the thumb lands (the left stick, the pad's dead zone; at
`touchSprintAt`, 0.95, of its reach or more it also holds sprint). Right: **Shoot** (held = the right stick held up at full tilt,
let go = its release), **Jump** (Cross) and **Pass** (Square). The **Menu** button (64 px, top right) opens and closes the pause
menu. In menus the joystick keeps a corner and moves the focus (up / down rows, left / right choices, held repeats as the
pad's stick), **Shoot** picks the row and **Jump** goes back; the rows themselves are not tapped yet (rows at 44 px and tap to
activate are still to build). Every button is at least 64 px; several fingers work at once. Test: `node tools/touch-test.js`.

**Focus rules.** One strong visible focus ring on every screen (XAG 113). Opening a screen focuses its first useful row
(the Start button on Setup; Resume on pause). Going back **restores focus to the row you left**. Disabled rows are
focusable so their reason can be read. A screen never traps focus; Circle always leaves.

**No footer legend, no Back row (CJ, 14 Dec).** Menus show no hotkey bar and no "‹ Back" row: the buttons are system-default inputs and Circle/Esc always goes back. Touch users get a Menu/close control only when virtual buttons exist (built for testing, M28: the touch layout's Menu button and Jump as back).

**Online.** Pause works as in §7.11. Menu input from a human never reaches another human's game.

## 11. Keeping code and spec in step

This is the part that stops the next thread from drifting.

1. **One data model.** `src/menu.js` builds Setup and Lobby from a single `slots` list and one function
   `slotOptions(context, slot)`. Nothing else decides who can fill a slot. `setup.mate` / `setup.opp` and
   `P.mateOn` for Quick Game go away.
2. **One validity table in code.** The §8 matrix is mirrored as data (`MENU_RULES` in `src/menurules.js`); each row in
   `MENU_ROWS` names the context(s) it belongs to, and the screens filter by it.
3. **A check that fails.** `npm run check:menu` enumerates every (context × game type × team size) state, renders the
   rows headlessly, and fails if any row appears where the table says `-`, or is missing where it says `Y`/`R`/`L`, or
   if two rows of the same screen contradict each other (e.g. Friend in an offline context). Added to `npm run check`.
4. **PR rule.** A PR that touches `src/menu.js`, the net panel or any pre-game option must update this file or say in the
   PR body "no spec change". The reviewing thread reads §4 and §8 first.
5. **Spec changes need CJ.** A change to §4 (principles) or §8 (matrix) is a design decision; it goes to CJ before it
   merges.
6. **Findings feed the audit.** New menu bugs are filed as issues labelled `menu`, with the audit number or a new one
   added to §2.

## 12. Open questions for CJ

- **Q1. (Answered by CJ: neither; see menu-spec-play.md)** One page or steps? The spec replaces the four-step flow with a single Setup page (Teams, Rules, Your player)
  and a Start button. Steps are only worth keeping if you like the pacing. *Recommended:* one page.
- **Q2. Is "1v1 + teammate" a real Quick Game?** The spec makes the passing teammate Practice-only (matches today's
  `setupFix`). If you want it in games, it needs a real third slot (3v1 is not a ZBall mode).
- **Q3. Per-slot builds and difficulty (Blue 2, Red 1, Red 2).** Wanted now or later? It needs engine work.
- **Q4. "Their possessions: Skip"**: keep in Quick Game 1v1 (a drill with a score) or move it to Practice.
- **Q5. Online panel:** replace entirely with the Lobby (spec) or keep it as an in-game overlay for room code and RTT.
- **Q6. Online pause:** decided by CJ (§7.11): the host's pause pauses everyone; guests browse their menu; a 2-second countdown on unpause.
- **Q7. Second controller on one PC** (local 2v2 or 1v1): wanted? It adds the **Pad 2** occupant offline.
- **Q8. Game over / rematch:** confirm what you want at the final horn.

- **Q9. Background game details:** does a game you step into count in your stats (spec: yes, from the moment you step in)?
  Should it use your saved Watch settings or always run a default 1v1? Should it also play with sound at a low level once you
  have used the menu once (spec: muted)?

## 13. Rollout (after approval)

Not part of this PR. Suggested order so the rework is one coherent thread, not fragments:
1. Data model: `slots`, `slotOptions`, `MENU_RULES`, `check:menu` (no visible change except fixes #1–#4).
2. Setup page (Quick and Practice) replacing the stepped flow, with Watch moved to its own entry; per-slot rows (#2, #5, #16, #19).
3. Pause menus per context incl. guest (#7, #9, #10).
4. Multiplayer hub and Lobby, with the lobby thread (depends on `slots`; #6, #12). That thread must adopt §5–§8.
5. Navigation (L1/R1, glyphs, touch button) and Game over.
6. Background game and Watch live shortcut (small; Watch mode exists today, and this moves it out of Play first).

## 14. Stocktake and design language (16 Dec, read-only: nothing in the game was changed)

Why: CJ, 16 Dec: "the menu pass was essentially not even done. in the practice mode this is what we have. just a line of options, no
cohesiveness with the other menus", then "do EVERY menu. take stock of every menu we have, write down design language and layouts, what
needs to be kept, what has its own home". This section describes the menus **as built at `aaa7aa2`**; it is the base for the rebuild.
Screens: `node tools/menu-sheet.js OUT` walks every screen with a fake pad and saves one PNG each (65 screens) and
`python3 tools/menu-sheet.py OUT SHEETS` lays them on contact sheets (copies in the project files, `menu-stocktake/`). Controls
list: `docs/menu-audit.md` (`node tools/menu-audit.js`).

### 14.1 Design language (as built)
**One frame.** Every list menu is one dark panel (`#menu .box`, `rgba(10,20,22,.96)`) with an orange top rule (`#ff7a2f`, 4 px, 5 px on the
main menu) centred over a dimmed game. Pause panel 500 px wide and a fixed 720 px high (the list scrolls); main menu 560 px wide, height
to fit. Header: pause says **Game menu** with a grey caps tag (**PAUSED**, **PAUSED BY HOST** for a guest); the main menu says the
ZBall wordmark (smaller once you are in a sub-screen). Under the header a grey caps **breadcrumb** (`PAUSE › SETTINGS › SOUND`, or `MAIN MENU › ...`),
then the rows, then a **description line** for the focused row at the bottom (15 px, two lines reserved). No footer legend, no Back row (M10).

**Row types** (all 38 px high, 4 px left bar on the focused row, focused row `#1d3537` with an orange left bar):
| Type | Looks like | Pad | Used for |
|---|---|---|---|
| Action | bold label, nothing on the right | Cross does it | Resume, Restart game, Reset ball, Export bug log |
| Sub-menu | label, `›` on the right | Cross opens, Circle returns | Settings, Sound, Game setup, My Player, Quit (a confirm screen) |
| Selector | label, `‹ value ›` (value orange `#ffb27f`, min 150 px wide) | left/right change, Cross steps | any short list, toggles |
| Slider | selector plus a thin orange bar under the value | left/right run | Volume, ratings |
| Read-out | label, value, optional bar, `›` for a group total (`25 pts ›`) | none, or opens the group | Overall, category totals |
| Section header | small grey caps, no focus | skipped | Body / Athleticism, Online |
| Disabled | 45 % opacity, reason in the description | skipped for changes | Live stats with rules off |
| Seat box / pill | boxed (`.sbox`, `.pill`), yellow focus ring | spatial focus | side-select screens only |
Colours: accent orange `#ff7a2f` (rule, bars, primary button), values `#ffb27f`, grey `#9fb1ae` (secondary text), blue `#6fb4ff` and red `#ff7a6b`
for team headings, yellow `#ffd23f` for the title menu's focused label and "You". Type sizes: pause rows 19 px; main menu root 24 px;
main sub-screens 21 px (so the **same Settings list is 19 px in a pause and 21 px under the main menu**).
**Pad rules** (10.1): directions move or adjust, Cross confirms, Circle goes back one screen, Options opens the pause menu, focus is
spatial on the side-select screens, the first press from a new pad only wakes it, opening a menu never leaks input to the game.

### 14.2 The layouts that exist (and which screens use them)
| Layout | Screens |
|---|---|
| **A. Action list** (bold rows, a few chevrons) | Pause roots (all five), main menu root, Play hub, Quick Game (1v1 / 2v2), Multiplayer, confirm screens |
| **B. Settings list** (breadcrumb, selectors and sliders, description) | Settings, Controls and camera, Sound, Display, Rules (the five rule settings), Host a game, Tools |
| **C. Grouped ratings list** (breadcrumb with overall, section headers, sliders) | My Player in a pause (Player build, Overall, five categories, each its own list) |
| **D. Side-select screen** (two team columns of seat boxes, token, boxed Team size / Rules rows, one big button) | Quick 1v1 / 2v2 setup, Game setup (pause), Watch setup |
| **E. Full-screen page** (own chrome, not `#menu`) | My Player gallery, Stats dashboard, Lobby browser, Animations viewer |
| **F. Overlay panels** (not menus, but they hold options) | Tuning panel (H, lil-gui), Play online panel, controls help, "Move your token" banner |
Contact sheets: sheet 1 (main, Play, Multiplayer), 2 (pause quick, practice), 3 (pause watch, host, guest), 4 (E and F).

### 14.3 What did not match (findings; all 13 fixed in T33, 16 Dec; the rule each fix follows is in 14.6)
1. **Practice pause is layout A with ten rows, five of them live game settings** (Teammate, Defender, Defender build, Jumps at shots) mixed with actions and links. Quick has Game setup, Watch has Watch setup; Practice has no setup screen, so its setup is loose in the root. (CJ's complaint.)
2. **Row order differs in every pause menu.** Live stats sits after Stats in Quick, before Watch setup in Watch, after My Player in Host; Reset ball sits between settings in Practice. There is no rule for what comes first.
3. **"My player" and "My Player" are two different things.** Main menu: the gallery of players (layout E). Pause: the rating editor for the current player (layout C). Same word, different screen, different capitalisation.
4. **A chevron means three things:** opens a list (Settings), opens a full-screen page (Stats, My player), or starts something (Practice, Open the lobby, Quit). The value on the right varies too: `›`, `You vs a bot ›`, `Half court ›`, `25 pts ›`.
5. **Three ways out of a game:** `Quit to main menu` (confirm, Quick and Practice), `Back to main menu` (no confirm, the game keeps running, Watch), `Leave game` (confirm, online). The confirm screen's "No, keep playing" closes the whole menu instead of going back one screen, so it is not what Circle does.
6. **Setup screens (layout D) have no breadcrumb or heading and use different controls** from every list: boxed Team size / Rules rows and a big button (`Start game`, `Apply and restart`), where list screens use selectors.
7. **Two type scales for the same screen** (14.1): Settings looks different under the main menu and under a pause. Section headers and the breadcrumb are 14 px in a pause but take the row size under the main menu (21 px, 24 px at the root), because `#menu.title li` outranks `li.sec`.
8. **Stats has three names:** Stats (the dashboard), Live stats (the panel), Stats box (a Display setting). Live stats is a selector row among action rows in three pause menus.
9. **Multiplayer: Browse games and Join with a code do the same thing** (both call `lobbyBrowse()`).
10. **The pause menu has no description on its root** and does not say which mode it is (Practice, Quick, Watch, Online look alike); the heading is always "Game menu".
11. **The controls-help overlay shows through the main menu and behind the Lobby, Tuning, Online and Animations screens** (sheet 4); it is the busiest thing on the page behind the lobby list.
12. **Dead code:** `MENU_ROWS` still holds rows no screen uses: Main menu, Players, Opponent's ball, Watch bots, Stats, Bot style, Difficulty, Basketball IQ (now seat settings in the side-select screens).
13. **Stats is missing from the Watch and online pauses** while 7.9 lists it for the offline ones only; Live stats is missing from Practice. Decide, then write it down once.

### 14.4 Home map: every option and where it lives
"Keep" = leave where it is. Flags: **DUP** two homes, **MOVE** wrong home, **NAME** confusing name.
| Option | Home today | Verdict |
|---|---|---|
| Resume | top of every pause (not guest) | Keep, always first |
| Restart game / New game | Quick pause; Game setup has Apply and restart | Keep. Practice has no restart (nothing to lose) |
| Reset ball | Practice pause root | Keep as an action; Practice only |
| Teammate, Defender, Defender build, Jumps at shots | Practice pause root **and** the tuning panel (Teammate on, Defender on/build/jumps) | **MOVE** to a Practice setup sub-screen; panel copies are admin (DUP, keep, note below) |
| Game setup / Watch setup | Quick / Watch pause | Keep (layout D, restarts the game) |
| Rules, court, length, clock, fouls, pause after make, opponent's ball | Quick setup (side-select, then Rules); Game setup; tuning panel has Rules, Call fouls, New game | Keep; panel copies are admin (DUP) |
| Seat style, difficulty, build | per seat in the side-select screens | Keep. One place |
| Watch speed | Watch pause root | Keep |
| Live stats | Tools (main), Quick / Watch / Host pause | Keep as a game's own row; **NAME** (see 14.3 #8); Practice lacks it |
| My player (gallery) | main menu | Keep; **NAME** against the pause's My Player |
| My Player (ratings of the current player) | pause: Quick, Practice, Host | Keep; **NAME** |
| Stats dashboard | main menu, Quick and Practice pause | Keep; decide Watch and online (14.3 #13) |
| Settings (Controls and camera, Sound, Display) | main menu and every pause, identical | Keep. Shot mode and Camera are also in the tuning panel (DUP, admin) |
| Export bug log | Tools (main), every pause, online panel button, tuning panel (Session log, L) | Keep the first two as the player-facing homes; the panel buttons are admin |
| Tuning panel, Animations | Tools (main only), H key | Keep |
| Quit / Leave | Quick and Practice, Watch, online pauses | **Unify** the three exits (14.3 #5) |
| Host a game, Browse games, Join with a code | Multiplayer; the Play online panel repeats host, join, leave | **DUP** Browse vs Join (14.3 #9); panel is Q5 in section 12 |
| Menu background game, Controls help, Stats box, Callouts and others | Settings > Display | Keep |
The tuning panel (layout F, `src/panel.js`) is the admin and tuning surface (H); it intentionally repeats some game settings next to the sliders that
tune them. A player-facing option must have its home in the menus above; the panel never is the only home of one.

### 14.5 Keep and change, per menu
- **Main menu root:** keep (Play, Multiplayer, My player, Stats, Settings, Tools; order fixed). Change: one type scale shared with the pause menu.
- **Play hub, Quick Game (1v1, 2v2), side-select:** keep the flow in `menu-spec-play.md`. Change: give layout D a breadcrumb; mark Practice as an action, not a sub-menu.
- **Multiplayer, Host a game:** keep. Change: merge or differentiate Browse games and Join with a code.
- **Settings, Sound, Display, Controls and camera:** keep as is (the one menu already identical everywhere).
- **Tools:** keep (main menu only).
- **Pause roots:** keep the five contexts. Change to one skeleton (a proposal, not yet built, for CJ to review):
  **Resume · the mode's actions (Restart game / Reset ball / Watch speed) · the mode's setup, one sub-screen (Game setup / Practice setup / Watch setup) · Live stats · My Player · Stats · Settings · Export bug log · Quit**, where a mode that lacks a row simply omits it,
  one exit pattern, the mode's name in the header (`Practice`, `Versus 2v2`, `Watch`, `Online`).
- **Practice setup (new sub-screen, layout B with section headers):** Teammate; Defender, Defender build, Jumps at shots (and later per-seat builds). Applies live (nothing to restart), as 7.9 says.
- **My Player (pause), gallery, Stats, Lobby, Animations:** keep their own pages; rename so the pause's rating editor and the gallery differ (proposal: pause "My ratings").
- **Do not change in the rebuild:** controller rules (14.1), "one place per context" (10.2), the guest lockout, no hotkey bar (M10), and row width (CJ: full-width setting rows look bad, a later UX pass; do not make it worse).

### 14.6 The rules the rebuild follows (T33)
- **A chevron `›` means "opens another screen or page"** (a list, a setup screen, a confirm, Stats, the gallery). A row that does something now has none (Practice, Open the lobby, Play again, Resume). A summary may sit left of the chevron (`Half court ›`).
- **One exit:** a last row opening "Leave this game?" (Yes, leave / No, go back) in every pause menu and in Tools > Animations' "This ends the current game.".
- **One scale:** pause and main sub-screens both use 19 px rows, 38 px high; section headers and breadcrumbs are 14 px everywhere. Only the main menu's root is larger.
- **Every screen has a heading:** list screens a breadcrumb, setup screens (layout D) a heading line (`GAME SETUP`), the pause header names the mode.
- **Names:** one word, one thing: My ratings (pause), My player (gallery), Stats (dashboard), Live stats (panel), Shot stats box (the on-screen box under Settings > Display).
- **One list of games:** Multiplayer > Join a game opens the lobby list, which has the room-code box.
- **The controls help is hidden while a menu, the lobby or the animation viewer is open.**
- **No dead rows:** `MENU_ROWS` holds only rows a screen uses; `npm run check:menu` fails on a pause menu that breaks the skeleton or the exit pattern.

## Change log
- 2026-12-16 (stocktake, no code change): section 14 added: design language, layouts, findings, home map, keep and change per menu. Request: CJ, 16 Dec. `tools/menu-sheet.js` and `tools/menu-sheet.py` draw the screens.
- 2026-12-14 (build, PR 5): online pause built as 7.11 says (host pauses everyone, guest menu Settings and Leave, 2 s countdown in the snapshot as `ps` and `ra`). The lobby rows of the host pause menu (Back to lobby, Lobby / players) wait for the lobby.
- 2026-12-14 (CJ, later): Watch Bots is not a menu entry. The background bot game plays behind the main menu; a greyed "Select to view game in progress" line (Select, Tab or click) steps in; watch settings live in the watch pause menu only.
- 2026-12-14 (build, PR 3): pause menus per context built. Deviations: Stats row added to the offline pause menus (spec 7.8 says Stats is on Main and in the pause menu); the online host has no Back to lobby or Lobby rows until the lobby exists; the guest menu waits for the online pause PR.
- 2026-12-14 (CJ): style rule M10: no footer legend, no Back row, no redundant headers.
- 2026-12-14 (later): Watch Bots moved out of Play into its own entry; background bot game behind the main menu with a Watch live shortcut (§7.0, M9, R11, audit #21, Q9).
- 2026-12-14: first draft (audit, research, model, screens, validity matrix).
- 2026-12-16 (build, T33): every finding of 14.3 fixed; pause skeleton, Practice setup, My ratings, one exit, chevron rule, one type scale, Join a game, dead rows removed, help hidden behind menus.
