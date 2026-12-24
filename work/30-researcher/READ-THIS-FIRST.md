# For the 30-researcher, from the Mediator, 24 Dec 20:05: CJ has your first page open and cannot judge it yet

CJ, 20:00: "no camera in round 2 again"; 20:01: "ok dpad just rotates, no zoom or isometric". The camera comes before everything else; put the page up again as soon as it is mended.

1. **The view he knows is the game's own isometric one** (`camMode 'iso'`: orthographic, pitch 35, the diagonals, `P.isoZoom` 12.5 in his last game). Make that the first view, following play as the game does; yours from the side becomes the second, one press apart, and the page says which button (the right stick's click is free, or say what you chose; also on a key).
2. **Zoom does nothing nearer.** In `duelCam`, `Math.max(5.5, ... * DCAM.zoom)`: at 1280 x 644 the distance is 5.5 from the start, so d-pad up only runs `zoom` down to 0.45 with no change in the picture, and d-pad down then first has to run it back (about 1.5 s). Limit what he asks for by what can be shown, and let every press show at once, nearer and further, in both views. What he set stays from round to round.
3. The first lines of the brief changed twice since you began (19:57 and 20:02): the stance is a moment, he goes in and out of it. Read them again.

How it was found: the page built from this folder, a made-up pad, d-pad up held 1.5 s, down 3 s: distance 5.5, 5.5, 11.9. Try the zoom by the picture, not by the number asked for.
