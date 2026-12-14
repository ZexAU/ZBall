# ZBall menu spec: Play (the quick way into a game)

Part of the menu spec ([menu-spec.md](menu-spec.md)); that file's principles (§4), vocabulary (§5) and validity matrix (§8)
apply here, and a conflict is a bug in one of the two. **Draft for CJ's approval, nothing built.** Tags: **[now]** the engine
supports it, **[engine]** needs engine work, **[later]** wanted, not scheduled.

Direction (CJ, 14 Dec): Play is *the quickest and simplest way to start a game*. **Play → game mode → only the specifics
that are needed → straight in.** No build making inside Play: you pick **prebuilt players**. Build editing lives in My Player,
outside the flow. Who plays which side is chosen on a **side-select screen**, in the spirit of the old wrestling-game
screens where every player starts in the centre and moves out to a side. Setup is held outside the game menus' deeper
settings, so the common case is three presses.

This spec replaces menu-spec §7.2 (Quick Game setup page) and §7.3 (Practice setup) and answers Q1 (one page or steps).
Those sections now point here.

## 1. The shape of Play

```
Main menu › Play
   ├─ Quick Game  ─ pick 1v1 or 2v2 ─►  Side select  ─►  Start  ─►  game
   └─ Practice    ──────────────────────────────────────────────►  game  (straight in)
```

- **Three presses for a rematch of last time:** Play, Quick Game (focus starts on your last mode), Start (focus starts on
  Start when the last setup is valid). The last setup is remembered (menu-spec §9).
- **Nothing on the path asks about rules, builds or settings.** Court, length, shot clock and fouls use the remembered or
  default values and are reachable from a **Rules** pill on the side-select screen. Your own build is **My Player** on the
  main menu, not a step.
- Watch Bots is not here (menu-spec M9). It reuses the same side-select screen with no human tokens (§6).

## 2. Game mode screen (Quick Game)

Two big choices: **1v1** and **2v2**, each with a one-line description and the remembered setup beneath ("Blue: You, Red:
All-Star bot · Half court"). One press picks the size and opens side select with that size's boxes. Default focus: the
last used. Nothing else is asked here. (Court is not a mode: Half court is the default; Full court is a Rules pill value.)

Practice has no mode screen: **Practice** on the Play hub goes straight into the game with the last practice setup (teammate
and defender on or off, defender build), and everything else is live in its pause menu (menu-spec §7.9). **[now]**

## 3. Side select

The screen is a stage with three zones, left to right: **Blue box column**, a **centre lane**, **Red box column**.
(Blue left, Red right, the same order everywhere.)

```
  BLUE                      CENTRE                     RED
 ┌────────┐                                          ┌────────┐
 │ box 1  │            ( ●  You )                    │ box 1  │
 └────────┘                                          └────────┘
 ┌────────┐         (2v2 only: a second               ┌────────┐
 │ box 2  │          box in each column)              │ box 2  │
 └────────┘                                          └────────┘
                   [ Rules ]   [ Start ]
```

- **Boxes** are the slots (menu-spec §5), one per player place: 1v1 has one box a side, 2v2 two. A box shows a portrait of
  its **player** (a prebuilt player, §4), its **occupant** label (You, Bot with a level, or Friend online), and its
  **level** if it is a bot.
- **Tokens** are humans. Every human starts as a token **in the centre lane**. You move your token to a side, then it
  seats in a box. A bot fills any box no human has taken, by default.
- **Defaults make Start valid:** on arrival your token is in the centre, every box holds a bot, and **Start is disabled
  with the reason** "Pick a side" until your token is seated. The remembered setup puts you back on your last side, seated,
  so Start is live at once. A team with no humans is allowed (bots v you on the other side is the normal game); both teams
  with no humans is Watch (§6), not Play.

### 3.1 Moving and seating (human tokens)

Two states for your token, so one input never means two things:

| State | D-pad / left stick / WASD | Cross / Enter / click | Circle / Esc |
|---|---|---|---|
| **Unseated** (centre lane) | **Left/Right** moves toward Blue or Red. **Up/Down** picks which box of that side (2v2). | **Seat** in the highlighted box (replacing its bot) | Back to the game mode screen |
| **Seated** | Left/Right/Up/Down move a **cursor** over the boxes and the buttons (Rules, Start) | On your own token: **unseat** (back to the centre). On a bot box: **edit it** (§5). On a button: press it. | **Unseat** (a second press goes back) |

- **Mouse and touch:** drag your token onto a box, or click your token then a box; click or tap a **bot box to edit it** (CJ:
  "click an empty box to adjust the bot"); click or tap **Start** and **Rules**.
- A human can only take a box on an unfilled-by-a-human spot; a seated Friend's box is read-only to others (§7).
- **Triangle/Y** presses Start from anywhere once the setup is valid. Footer legend shows what each button does for the focused
  thing.
- **Which colour you are is a side choice**, not fixed. If you seat on Red, the camera and HUD treat you as that side's
  player. (Blue is still "home": the side the bots/host defaults to.) **[verify]** how the engine and HUD name "you"; today
  you are always Blue. Until that works the engine tag for seating on Red is **[engine]** and Red-side seating is hidden, not
  disabled (menu-spec M1: impossible in this context).

### 3.2 Several humans on one PC **[later]**
Each connected pad that presses a button on this screen **joins as its own token in the centre lane**, in the way local
multiplayer lobbies work. Offline today there is one token (the person on the first input). The layout does not change;
only the count of tokens does. Offline Quick Game max is 4 tokens (one per slot); with fewer humans than slots, bots fill.

## 4. Prebuilt players (no build making in Play)

A box's **player** is a prebuilt choice. The **roster** is the existing presets plus your build:
**Balanced, Sharpshooter, Slasher, Big, Unicorn**, and **My Player** (your saved custom build, from My Player). *(Names
as in `PLAYER_PRESETS` today.)*

- **Your box** (human): the player you picked, default **My Player**. Left/Right on your own box (cursor mode) steps through
  the roster; Cross opens a small roster strip. Choosing is optional.
- **A bot box:** default player **Balanced**, adjustable in the bot edit (§5). Defaults are the same for every bot unless the
  host changes them.
- **No ratings, no sliders, no budget** are shown anywhere in Play. The overall number appears only on the portrait as a
  single figure so players can see a Unicorn is stronger than Balanced.
- Fairness: the build cap (rating budget) still applies to bots; a preset over the cap is shown "special" as today.
- **[now]** builds per human; **[engine]** a different preset per bot slot (today one defender build serves the opponent,
  menu-spec Q3). Until then the bot player row shows the single shared preset and says so.

## 5. Editing a bot box

Who can: the **host** (offline, you). Click or tap a bot box, or press Cross on it in cursor mode. A small panel opens
anchored to the box, without leaving the screen:

- **Level** (the headline control): a quick toggle through our preset difficulty levels. **Left/Right** (or click the
  arrows, or tap) cycles them *without opening anything*: with the cursor on a bot box you can also just press **Left/Right
  while holding Square/X**... *(see Q below; the simple version is: open the panel, then Left/Right.)* Our levels, from
  `IQ_LEVELS` in `src/botiq.js` today: **Rookie, Pro, All-Star, Superstar, Hall of Fame** (five, with the existing meaning:
  basketball IQ 25, 50, 70, 85, 100). Shown with a name and a short description, and as pips (●●●○○) so it reads like a
  numbered level at a glance. A level is *its IQ*, not a hidden aim bonus (principle 9).
- **Style** (Hand-tuned, or a bot profile from `BOT_PROFILES`): Up/Down to this row, Left/Right to change. Default
  Hand-tuned.
- **Player** (roster, §4): same control.
- Close: Circle or click away. Changes apply to the draft immediately; Start applies all.
- **Apply to all bots** (a button in the panel): copies Level/Style to every other bot box on both teams (one press for "make
  them all Superstar").
- **Per-slot vs shared levels:** until the engine supports a level per slot, editing one bot's Level changes the **team's**
  bots and the panel says "applies to all Red bots". **[engine]** (menu-spec Q3).

## 6. Watch Bots reuses this screen
Watch Bots (own main-menu entry, menu-spec §7.4) opens the same side-select with **no human tokens**: every box is a bot,
click any to edit it (Blue levels and Red levels independently once the engine allows), choose 1v1 or 2v2, a Speed pill and
the Rules pill, and **Start watching**. Same screen, same code, no human-only rules. **[now]** except per-team levels **[engine]**.

## 7. Online: the same screen is the lobby
Multiplayer (menu-spec §7.5, 7.6) hosts a room whose lobby *is* this screen with a room code on top. Joining friends
**appear as tokens in the centre lane** with their name and walk to a side by themselves; the host sees them and can seat
or kick them. Differences, and only these:
- A guest's token is controlled by the guest; boxes show **Friend** with their name. Guests cannot edit bot boxes or
  rules (read-only), and see **Ready** instead of **Start**.
- The host presses **Start** when every human is seated and Ready.
- An **Open** state exists for boxes the host wants to keep for a friend ("Waiting for a friend"): a box type that is
  neither a bot nor a human yet. Offline there is no Open.
- Leaving: Circle from the unseated state asks "Leave lobby?" (menu-spec §7.6).
This is the shape the lobby thread should build; its slot component is this screen's component.

## 8. Rules pill and anything else "specific"
A **Rules** pill on the side-select screen opens the menu-spec rules rows (Court, Game length, Shot clock, Fouls, Pause after
a make, Their possessions in 1v1) as a short list, applied to the draft, with **Reset to defaults**. Not on the path.
Nothing else is a specific of Play. Anything new someone wants to add to Play must answer: *does a first-time player need it to
start?* If not, it goes behind Rules or in Settings.

## 9. Validity (Play only; the full matrix is menu-spec §8)

| Item | Quick 1v1 | Quick 2v2 | Practice | Watch | Lobby host | Lobby guest |
|---|---|---|---|---|---|---|
| Mode screen (1v1 / 2v2) | Y | Y | - (straight in) | Y (size pill) | Y | R |
| Side select, tokens | Y | Y | - | - (no tokens) | Y | Y (own token) |
| Bot box edit (Level, Style, Player) | Y | Y | - | Y | Y | - |
| Roster pick for your own box | Y | Y | - | - | Y | Y (own) |
| Friend / Open boxes | - | - | - | - | Y | R |
| Rules pill | Y | Y | - | Y | Y | R |
| Build editor (ratings) | **-** (My Player) | **-** | **-** | - | **-** | **-** |

## 10. Questions for CJ (with my recommendation)
1. **Level toggle on the box, without opening a panel?** *Recommended:* yes: with the cursor on a bot box, **Square/X
   (pad) or the arrows on the box (mouse/touch)** cycles the level in place, while Cross/click opens the full panel (Style,
   Player, Apply to all). That keeps the "quick toggle through levels" you described.
2. **Practice straight in** (no screen at all, everything live in the pause menu)? *Recommended:* yes.
3. **Side choice is real** (you can seat on Red, and the game treats you as Red)? It is the WWE-style picture you gave, but
   the engine always treats you as Blue today. *Recommended:* yes, with Red-side seating as an engine task; ship Blue-only
   first.
4. **Five levels are enough** (Rookie to Hall of Fame)? Smash's are nine. *Recommended:* keep five; add more only when bots
   can tell them apart in sims.
5. **Bots' default player** Balanced, or should the default track the level (a Hall of Fame bot gets a stronger preset)?
   *Recommended:* Balanced for all; level is IQ only, as in the current design.
6. **Local multiplayer on one PC** (second pad joins as a token) as part of this design from day one? *Recommended:* design
   for it (§3.2), build it later.
7. **Rematch shortcut:** a "Play again" row at the top of Play that starts the last setup in one press? *Recommended:* yes, once the
   setup is valid.

## Change log
- 2026-12-14: first draft from CJ's Play direction.
