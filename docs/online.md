# Online play with a friend

You host, and a friend on another PC plays with you or against you. The host picks which in the online panel, under
**Your friend plays**:

- **Teammate**: your friend is your teammate. Whoever has the ball is the full ball handler: dribble, shoot, finish
  and pass as usual. You are dark blue, your friend light blue, and the defender plays as usual.
- **Against you (red)**: your friend is the red player, 1v1. They guard you when you have the ball, and attack when
  red has it, with the same controls you have: dribble, shoot, finish, contest, poke. It needs a game, so it starts
  half court unless you picked full court. The teammate goes off. Pick Teammate again, or leave, and your settings
  come back.

You can switch between the two while connected.

## What each of you does

1. Both open **https://zexau.github.io/ZBall/** (GitHub Pages, updated from main on every merge), or the
   single-file build **zball.html** (below) by double-clicking it, in Chrome or Edge. Plug in a pad
   first, and press a button on it once the game has loaded.
2. **Host:** on the main menu pick **Play**, set Teammate or Opponent to **Online friend** on the Players step, go to
   **Ready** and pick **Host game** (or press **Play online**, bottom middle, then **Host a game**). A five-letter room code appears, and on the GitHub Pages site an invite link
   (`…/ZBall/?join=CODE`). Send either to your friend.
3. **Friend:** open the invite link, which skips the main menu and joins straight away; or on the main menu pick
   **Join a friend's game**, type the code, press **Join**. The camera follows the blue teammate.
4. **Friend's pad:** left stick moves, R2 sprints, **Square** passes the ball to the host when you have it, and calls
   for the ball when you don't. The host plays exactly as always (Square passes to the teammate).
5. **Settings are the host's.** The friend has no tuning panel, game menu, mouse throws or admin keys (drop test,
   test poke, arrows); camera keys and the log still work for them.
6. **Leave** in the same panel ends it. If the friend closes the page, the teammate goes back to the AI.

Only the focused tab reads the pad, and the host lets go of the friend's stick when their input stops arriving
(0.3 s), so a background tab or a stalled link can't leave anyone running into a wall. On one PC with two tabs, the
host's tab also pauses while it is in the background (browsers stop drawing hidden tabs), so test with the two
windows side by side.

The panel shows the round trip time. Under about 100 ms feels fine; the friend's moves show on their own screen one
round trip late, because the host's game is the real one.

**Bug log:** if something looks wrong, mark it (touchpad click, both sticks clicked in, or **N**) and press **Export bug
log** in this panel; a mark on one screen marks both. Send the files from both of you. See [bug-log.md](bug-log.md).

**Chat:** while a friend is linked, press **Enter** to open a small text box (bottom left), **Enter** again to send, **Esc** to cancel.
Game keys do not fire while you type. Messages show for a few seconds and fade. They travel as `{ k: 'chat', t }` (`src/net.js`).

## Why not the claude.ai play link

The claude.ai play link runs inside a frame that blocks WebRTC, the browser feature two PCs use to talk directly. The
GitHub Pages site (`.github/workflows/pages.yml`) and the single file run outside it. Build the file with:

```
npm run build:online        writes dist/zball.html
```

It loads three.js, Rapier, lil-gui and PeerJS from the CDN, so it needs the internet, but nothing else.

## How it works

- **Versus** (`net.mode`). Every player has their own body and controller (`src/players.js`). The red player's
  controller is `'remote'`: before each physics step (M124) the host reads the friend's pad (`netRemotePad`) for red, attacking or
  defending. Nothing swaps. Each snapshot carries who has the ball (`roles.pl`), and the friend's copy binds the
  same matchup, so both screens draw red on red's own body. Shot timing works as it does for a teammate (the
  friend's own hold time).

- **Swapping bodies.** The game has one full ball handler body (the player) and a simpler teammate body that moves,
  catches and passes. When the teammate catches the ball online, the two bodies swap places: the catcher goes onto
  the player body with the ball, the other human onto the teammate body where the passer stood, and the colours swap
  with them. The host routes the two pads to match (`netPad`, `netSwap`).
- **Host authoritative** (`src/net.js`). The host's browser runs the whole game. The friend's browser sends its pad
  60 times a second; the host drives the teammate with it in place of the wandering AI (`stepMate` asks
  `netDrivesMate`). The host sends back a snapshot 30 times a second: body positions, the small state objects the
  drawing reads, settings when they change, and the score and rules boards. The friend's copy steps no physics and
  blends between snapshots.
  Only numbers, strings and booleans (and small plain objects of them) cross; arrays and the built `move` of a shot or
  finish (src/moves.js: tracks and marks) do not, and the guest rebuilds a move from the plan. A new keyframed move must
  survive `pd.move` being absent on the guest (a stripped copy once crashed the guest's shot drawing, PR 224).
- **Connection**: PeerJS with its free public signalling server and Google's STUN servers. Two PCs behind very
  strict routers (some mobile hotspots, some university or office networks) may fail to connect; that needs a TURN
  relay, which is not set up yet.
- **Nothing changes offline.** Until someone presses Host or Join, `net.js` does nothing, so the game and the headless
  sim are bit for bit the same (`npm run check`).
- **Test**: `npm run check:online` opens two tabs of one headless browser, joins them over a BroadcastChannel (no
  internet). The friend walks the teammate, gets a pass (bodies swap), dribbles, passes back, gets it again and shoots.
  Then versus: the friend moves red on defence, gets red the ball, dribbles and shoots, and the host goes back to
  teammates.

## Next steps

- Off the ball you only move and call: no defensive stance or pokes on the teammate body until players are
  generalised (issue #2).
- The rules modes work, but the bot opponent's possessions still give the host's pad the defender.
- Rollback netcode: the sim is deterministic, so later both PCs can run the game and swap only inputs, with
  prediction, so the friend's own moves feel instant.

## 2v2 online

Set Players to 2v2 in the game menu (host). Your friend plays the teammate on their own body all game, or red if you
picked Against you, and bots play the other two players. Nothing swaps: whoever catches the ball is on the ball. The
friend's screen binds the same matchup as the host's from each snapshot (`c`, who plays which role) and its camera
follows their own player. `npm run check:online` step 10 covers it.

## Pause
Only the host pauses (the host's game menu). The snapshot carries `ps` (0 live, 1 host paused, 2 counting down) and `ra` (ms left of the 2 s countdown). The guest opens its menu (Settings, Leave game) on `ps` 1, shows "Resuming in 2..." over it on `ps` 2 and closes the menu when `ps` is 0 again. The host does not step the game while paused or counting down. `npm run check:online` step 0e covers it.
## Lobbies (up to 4 people)

`src/lobby.js` adds a lobby on top of the same host and guest link. The host opens a 1v1 or 2v2 lobby (`lobbyHost(fmt, public)`),
each team shows its seats, a guest clicks an open box to take it, and bots play every seat nobody takes. The host keeps the
settings and every admin tool; a guest only sends its pad and which seat it wants. Seats stay open after the start, so a
late player takes over a bot.

**Finding lobbies.** The free PeerJS broker cannot list rooms, so a public lobby sits on a fixed id, `zball-lobby-1` to `-12`
(the host takes the first free one). Browsing (`lobbyBrowse()`) connects to each id with a peek flag; a live lobby answers with
its seats, a free id answers `peer-unavailable`. The list is always live and needs no server of ours. A private lobby uses the
room code as its id and is not listed. Test: `node tools/lobby-test.js` (fake PeerJS over BroadcastChannel).

The menu entry points (Play flow, main menu list) wait for the menu spec; for now call `lobbyHost` / `lobbyBrowse` directly.
