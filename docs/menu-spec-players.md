# ZBall menu spec: My Player (the player gallery)

Part of the menu spec ([menu-spec.md](menu-spec.md) §7.7, with [menu-spec-play.md](menu-spec-play.md) §4). **DRAFT, not yet
approved by CJ.** Tags: **[now]** the engine supports it, **[engine]** needs engine work, **[later]** wanted, not scheduled.
Layout (CJ, 14 Dec): **a strip of standing players** is the screen; it must look like part of the game (the main menu's
dark panel, orange accents, ZBALL logo font, a court floor under the players), never flat fullscreen blue boxes. **Visual
player first, details second:** the strip shows only the figure, name, overall, a five-number summary and badges; every
rating lives in a **Details menu** opened from a player, split into sub-menus (Overview, one per category, Body, Played with
this player). Each rating bar carries an **average-for-position tick** (placeholder data until real averages exist), and a
pinned player shows as a second marker for compare. A separate list view for long rosters is parked (CJ: discuss when needed).
**The stats dashboard needs the same visual treatment later** (player first, details in menus). Prototype v2 is a clickable mock;
expect more rounds.

Direction (CJ, 14 Dec): *My Player* (main menu, outside Play) is a **gallery of players standing in boxes side by side**.
You scroll left and right through them. **L2/R2** switch collection: **Play Now**, **MyZBall**, **ZBall defaults**, and
later **Ranked ladder** creations. You can **create your own player** (99 OVR cap, the rating budget in `ratings.js`) for
quick play modes, and **inspect** anyone's ratings and build.

## 1. Collections (L2 / R2, Q / E on keyboard, tabs on mouse and touch)

| Collection | What is in it | You can | Notes |
|---|---|---|---|
| **Play Now** | The prebuilt players Quick Game and Practice offer (Play spec §4) | Inspect, duplicate, favourite | Curated by us; read only **[now]** (presets) |
| **MyZBall** | Your creations | Everything: create, edit, rename, duplicate, delete, favourite | Stored in the browser (localStorage), exportable **[now]** |
| **ZBall defaults** | The full built-in set (presets, bot archetypes) | Inspect, duplicate | Read only |
| **Ranked ladder** | Players that earned a ladder place online | Inspect, duplicate | **[later]** placeholder tab, "coming later" |

Whether a MyZBall player appears in Play side-select (the roster in Play §4) is a per-player **Use in Quick Game** toggle,
so Play stays short. Favourites float to the front of every collection.

## 2. The gallery screen

A horizontal strip of **boxes**, one per player: stick-skeleton figure drawn to their real height, overall (gold if over
the cap: "special"), name, height and weight, favourite star. In MyZBall the last box is **+ Create player**. The focused
box is highlighted; the strip scrolls to keep it centred. Under or beside the strip is the **detail** for the focused player
(§3). Footer shows the buttons for the focused thing (as the Play spec does).

| Input | Action |
|---|---|
| Left/Right, D-pad, stick | Move focus; hold to scroll fast |
| L2 / R2 (Q / E) | Previous / next collection |
| Cross (Enter, click) | Inspect (read only) or Edit (MyZBall) |
| Square (F) | Favourite |
| Triangle (C) | Pin for compare |
| Options (...) or right-click, long-press | Actions menu (§4) |
| Circle (Esc) | Back to main menu |
| Mouse | Click a box, double-click opens, wheel scrolls the strip; search box, Sort and Filter pills |
| Touch | Swipe the strip, tap a box, long-press for actions, collection tabs at the top |

## 3. Detail and inspect

Overall against the cap (bar with the 99 line), body (height, wingspan, weight), then the five categories from
`RATING_CATS` with every rating as a bar and number, so the screen can never drift from the budget system. Inspect adds
what each rating *means in play* in plain words (the physical value behind the face: "Vertical 76 = 62 cm jump"), the cost of
each category toward the overall, and the player's recorded stats (games, points, make rates) **[now]** if they have played
(`stats.js`).

## 4. Actions (per player)

Create, Edit, Rename, Duplicate (copies into MyZBall, so defaults are edited as copies), Delete (confirm), Favourite,
Compare, Use in Quick Game, Export / Import as a code or file **[later]**. Compare pins one player and shows the other with
differences per rating (green better, red worse); pinning is part of every layout.

## 5. Create and edit

Create starts from a **template** (any player in the gallery, default Balanced) so nobody begins from a blank build.
The editor is a modal over the gallery: name, then the five categories as sliders, body sliders, a live budget bar
(blue to the cap line, gold beyond), and a live figure. The cap is soft, as today: over 99 is allowed, the player is
marked *special*, and the budget bar says what it costs. Reset to template. Save returns to the gallery on the new box.
Change the cap or ratings later only through Edit. **[now]** all ratings exist in `ratings.js`; a player is stored as the
`BUILD_KEYS` values plus name, colour/head shade, favourite and Use-in-Quick-Game flags.

## 6. Hooks into the rest of the game

- **Play side-select** (§4 there): a box's player picker lists Play Now + the MyZBall players flagged for quick play.
  L1/R1 on your own box cycles that list.
- **My Player in the pause menu** opens the same screen; online, a guest sees it read only for the host's settings
  but can pick their own player (the build travels in the lobby snapshot). **[engine]**
- Bots use the Play Now and defaults players. The ladder is out of scope here.

## 7. Open questions (answer in the thread)

See the thread; answers get folded in here.

## Change log
- 2026-12-14: first draft with three layout prototypes.
