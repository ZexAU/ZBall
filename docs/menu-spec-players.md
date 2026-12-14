# ZBall menu spec: My Player (the player gallery)

Part of the menu spec ([menu-spec.md](menu-spec.md) §7.7, with [menu-spec-play.md](menu-spec-play.md) §4). **Approved by CJ, 14 Dec 2026;
first pass built (`src/gallery.js`, 14 Dec).** Tags: **[now]** the engine supports it, **[engine]** needs engine work, **[later]** wanted,
not scheduled. A clickable prototype (not wired to the game) shows the layout; the spec wins where they differ.

Direction (CJ, 14 Dec): *My Player* (main menu, outside Play) is a **gallery of players standing side by side**; you scroll
through them. **L2/R2** switch collection. You create your own players (99 OVR cap, the rating budget of `ratings.js`) for the
quick modes and inspect anyone's ratings and build. **Visual player first, details second.**

## 1. Look and feel (decided)

- It must look like part of the game: the main menu's dark teal panels, orange accents and ZBALL logo font, a court floor
  under the players. **Never** flat fullscreen coloured boxes (that is the old stats-dashboard problem).
- The **focused player is always in the centre of the screen** (strip scrolls under the cursor, floor and spotlight centred on it).
- Players are shown as their stick skeleton to real height and build, using the game's own rig (`skeleton.js`) in a small
  preview scene **[engine]**. The prototype uses a drawn stand-in.
- The strip shows only: figure, name, overall, a five-number summary (SHT, FIN, PLY, DEF, ATH), and small badges (favourite,
  special). **No ratings or sliders on the strip.** Everything else lives in the Details menu (§4).
- The stats dashboard needs the same visual treatment later (player first, details in menus). Not part of this spec.

## 2. Collections (L2 / R2, Q / E on keyboard, tabs for mouse and touch)

| Collection | What it is | Notes |
|---|---|---|
| **Play Now** | **Exactly the list Quick Game offers** when you cycle players (Play spec §4). Starts as the six prebuilt players. | You curate it (§3). What you see here is what you can cycle there. |
| **MyZBall** | Your creations; last slot is **+ Create player** | Browser storage, with Export / Import **[now]** |
| **ZBall defaults** | The full built-in set (presets, archetypes) | Read only; duplicate to edit |
| **Ranked ladder** | Players that earned a ladder place | **[later]** placeholder tab, "Coming later" |

A player can be in several collections at once (e.g. in MyZBall and in Play Now). Favourites float to the front.
Defaults and Play Now players are read only: **duplicate to MyZBall, then edit the copy** (decided).

## 3. Play Now is the Quick Game list (decided)

There is no separate "use in Quick Game" switch or badge. A player is available in Quick Game if and only if they are in
Play Now. Actions menu: **Add to Play Now** / **Remove from Play Now** (from any collection). Removing from Play Now never
deletes the player. The list must never be empty (the last player's Remove is disabled with a reason), and your own box in
Quick Game defaults to the first Play Now player or your last pick. Deleting a MyZBall player also removes them from Play Now.

## 4. Inputs

| Input | Action |
|---|---|
| Left/Right, D-pad, stick, wheel | Move focus (hold to scroll fast) |
| L2 / R2 (Q / E) | Previous / next collection |
| Cross (Enter, click the focused player) | **Details** (MyZBall: also Edit; Create on the last slot) |
| Square (F) | Favourite |
| Triangle (C) | Pin for compare |
| Options (O), right-click, long-press | Actions menu |
| Circle (Esc) | Back (to the main menu from the gallery) |
| Touch | Swipe the strip, tap a player, tap the focused player for Details |

Footer legend shows the buttons for the focused thing, as in the Play spec.

## 5. Details menu (opened from a player; every number lives here)

Same style as the main menu. Left: sections; right: the content. Up/Down picks a section; Left/Right moves to the previous
or next player without closing. Sections: **Overview** (five category bars and overall against the cap), **Shooting,
Finishing, Playmaking, Defence, Athleticism** (one per `RATING_CATS`, every rating a bar and number), **Body** (height,
wingspan, weight, position), **Played with this player** (recorded games and make rates from `stats.js` **[now]**, placeholder
in the first build).
- **Average for position:** every rating bar has a white tick at the average for that player's position (Guard, Wing, Big, by
  height). **Placeholder numbers until real averages exist [later]**; the bar and legend work now.
- **Compare:** one pinned player shows as a second marker on the other player's bars, with +/- in the number.
- Categories and ratings are read from `RATING_CATS` / `RATINGS`, so the screen cannot drift from the budget system.

## 6. Actions menu (per player)

Edit and Rename (own players), **Add / Remove from Play Now**, Duplicate to MyZBall, Compare (pin), Favourite, Export as
code **[later]**, Delete (own, confirm), Cancel. Import lives on the MyZBall tab's Options menu.

## 7. Create and edit

Create starts from a template (any player; default Balanced), never blank. A menu over the gallery: name, template, height,
the five categories as sliders, a live overall against the 99 cap, and a live figure. The cap is soft, as today: over 99 is
allowed and the player is marked *special* (not eligible for ranked later). Save returns to the gallery on the new player.
A player is stored as the `BUILD_KEYS` values plus name, colour, favourite and Play Now membership **[now]**.

## 8. Hooks into the rest of the game

- **Play side-select** (Play spec §4 and §5): the player picker for a box lists Play Now. L1/R1 cycles it.
- **Pause menu's My Player** opens this screen. Online, a guest picks only their own player; the build travels in the lobby
  snapshot **[engine]**; a guest never edits the host's lists.
- Menu-spec §7.7 points here. The main menu entry (`src/menu.js`) is built by the menu thread; this screen is a new file.

## 9. Parked / not decided

- **Name-list view** for very long rosters (CJ: backlog; revisit when the strip gets long).
- Real position averages, and replacing placeholders with measured data.
- Export / Import format and sharing codes.

## Change log
- 2026-12-14: approved by CJ. First draft; visual-first layout, collections, Play Now as the Quick Game list (CJ's answers).
- 2026-12-14: first pass built. Not yet: Import, Played-with stats, compare from the strip is by Triangle/C pin only, touch long-press, the pause menu's My Player still opens the old rating rows, guests (online) not wired. Export as code copies JSON. Position averages are placeholders.
