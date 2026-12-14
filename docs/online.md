# Online play with a friend

A first test: you host, and a friend on another PC plays your teammate (the blue player). You can pass the ball
back and forth, the defender plays as usual, and everything else is the normal game.

## What each of you does

1. Both open **zball.html** (the single-file build, below) in Chrome or Edge, by double-clicking it. Plug in a pad
   first, and press a button on it once the game has loaded.
2. **Host:** press **Play online** (bottom middle), then **Host a game**. A five-letter room code appears. Send it
   to your friend.
3. **Friend:** press **Play online**, type the code, press **Join**. The camera follows the blue teammate.
4. **Friend's pad:** left stick moves, R2 sprints, **Square** passes the ball to the host when you have it, and calls
   for the ball when you don't. The host plays exactly as always (Square passes to the teammate).
5. **Leave** in the same panel ends it. If the friend closes the page, the teammate goes back to the AI.

The panel shows the round trip time. Under about 100 ms feels fine; the friend's moves show on their own screen one
round trip late, because the host's game is the real one.

## Why a file and not the play link

The claude.ai play link runs inside a frame that blocks WebRTC, the browser feature two PCs use to talk directly. The
single file runs outside it. Build it from the repo with:

```
npm run build:online        writes dist/zball.html
```

It loads three.js, Rapier, lil-gui and PeerJS from the CDN, so it needs the internet, but nothing else.

## How it works

- **Host authoritative** (`src/net.js`). The host's browser runs the whole game. The friend's browser sends its pad
  60 times a second; the host drives the teammate with it in place of the wandering AI (`stepMate` asks
  `netDrivesMate`). The host sends back a snapshot 30 times a second: body positions, the small state objects the
  drawing reads, settings when they change, and the score and rules boards. The friend's copy steps no physics and
  blends between snapshots.
- **Connection**: PeerJS with its free public signalling server and Google's STUN servers. Two PCs behind very
  strict routers (some mobile hotspots, some university or office networks) may fail to connect; that needs a TURN
  relay, which is not set up yet.
- **Nothing changes offline.** Until someone presses Host or Join, `net.js` does nothing, so the game and the headless
  sim are bit for bit the same (`npm run check`).
- **Test**: `npm run check:online` opens two tabs of one headless browser, joins them over a BroadcastChannel (no
  internet), walks the teammate from the guest and passes the ball to the host.

## Next steps

- The friend can only move, pass and call. Shooting and dribbling as the teammate need players generalised
  (issue #2), so either human can be the full ball handler.
- Rollback netcode: the sim is deterministic, so later both PCs can run the game and swap only inputs, with
  prediction, so the friend's own moves feel instant.
