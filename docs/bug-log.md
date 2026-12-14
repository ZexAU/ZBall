# The bug log: read a glitch instead of guessing at it

The game records itself all the time (`src/buglog.js`). When something looks wrong, CJ marks the moment and exports
a file; a thread reads the file and sees what every player was doing. **A thread chasing a glitch it cannot
reproduce asks CJ for a bug log first, and does not ship a guessed fix without one.**

## For CJ: two steps

1. **Mark it** the instant it happens: **touchpad click**, or **both sticks clicked in** (L3 + R3). On the keyboard,
   **N**. A toast says "Marked for the bug log". Keep playing. Online, a mark on either screen marks both.
2. **Export it** whenever you like: game menu, **Tools**, **Export bug log**. A guest has no game menu, so the same button is
   also in the online panel (Play online, bottom middle) and the session log (L). **Shift+N** works everywhere.
   The browser saves `zball-buglog-DATE-TIME.json.gz` (`.json` on the claude.ai play link). Drop that file in the chat and say what you saw.

Online, a file from **both** of you is best, and the guest's matters most for things only the guest sees.

Marking is optional: the file always holds the last 60 s. A mark keeps its moment (25 s before, 5 s after) however
long you play on, for the last four marks. Nothing is recorded while the game is paused in a menu. On the claude.ai
play link the file is plain `.json` and claude.ai asks you to confirm the save.

## For a thread: reading a file

```
node tools/buglog.js FILE                 summary, then the first marked moment (the last 8 s if there is no mark)
node tools/buglog.js FILE --part 2        another part
node tools/buglog.js FILE --host          a guest's file: the tables from the host's rows
node tools/buglog.js FILE --before 12 --after 3 --hz 20 --players a1,h2 --cols role,stance,speed,cap,crouch
```

Uploads land in `/mnt/project-files/uploads/hearth/` without an extension; the tool reads gzipped or plain JSON by
content. It prints who was playing what, the events and session log lines around the mark, a table per player, and
**CHECKS**: a model drawn at a height that is not its build's, a player moving faster than their cap, and (guest
files) where the guest's copy of the game disagrees with the host's.

Start from the mark and CJ's words, find the player and the column that is wrong, then find the event just before it
went wrong (a role change, a change of possession, a settings line). That event names the code path.

### What is in the file

- `segments`: one part per marked moment (`mark 1`...), then `last 60 s`. Each has `rows`, `events`, `log` (session
  log lines in that span), `marks`, and on a guest `hostRows`.
- `rows`: about 60 a second, each an array in the order of `cols`. `t` is the session log's clock (seconds), so rows,
  events and log lines line up. `sim` is game time; it stands still while paused.
- `hostRows` (guest only): the host's newest row as it arrived with each snapshot (30 a second), with the arrival
  time `rxT` in front (`hostRowCols`). The host's game is the real one, so this is the truth; `rows` is what the
  guest's screen had. A difference between the two is a syncing bug.
- `events`: `change` (a word column or a height changed, `a1.role: dfn → att`), `settings` (which tuning values
  changed; they also change with each possession, when the new matchup's ratings are loaded into `P`), `net` (the
  guest got settings from the host; snapshots stopped or came back), `mark`.
- `players` (with each one's `kit`, their own ratings), `settings` (all of `P` at export), `net`, `game`.

### Columns

Global:

| Column | Meaning |
|---|---|
| `t`, `sim`, `frameMs`, `steps` | log clock, game clock, time since the last frame, physics steps that frame |
| `poss`, `ball`, `phase` | team with the ball (`roles.pl`), the handler's hold on it (`free`, `held`, `dribble`, `mate`), rules phase |
| `ballX/Y/Z`, `ballSpeed` | the ball (speed is blank on a guest) |
| `netRole`, `netMode`, `netHandler` | `off`, `host`, `guest`; `team` or `versus`; who is on the player body in 1v1 team play |
| `snapN`, `snapAgeMs`, `rttMs` | snapshot number (sent on the host, last received on the guest), its age on the guest, round trip |
| `padX`, `padY`, `padL2`, `padR2`, `padRsX`, `padRsY`, `padBtn` | this screen's own pad as read that frame; `padBtn` bits are in `padBtnBits` (jump, pass, shoot, lob, bounce, dribble = Circle); a press between two rows is kept for the next row |
| `hCaught`, `hDead`, `hPivot` | the ball handler's hold: a caught ball (Circle starts a dribble), a dead one (picked-up dribble, no dribbling again), and the pivot foot (-1 left, 1 right, 0 both feet down, empty none) |

Per player, prefixed `h1.` (home 1, the host or solo player), `a1.` (away 1), `h2.` (home 2, the teammate), `a2.`:

| Column | Meaning |
|---|---|
| `on` | on the floor |
| `role` | `att` on the ball, `dfn` guarding it, `off` off the ball, `help` guarding the off-ball player |
| `ctrl` | `pad` (this screen), `remote` (the online friend), `bot`, `ai`. A guest does not know the others' controllers: use `hostRows` |
| `x`, `y`, `z`, `yaw` | body position and facing |
| `speed`, `cap` | speed in the role's state, and the top speed that step allowed (blank off the ball) |
| `stance`, `l2` | `jog`, `sprint`, `square`, `defend`, `protect` on the ball; `square` or `open` guarding it; `stance` or `open` helping. `l2`: the L2 stance is in effect |
| `crouch` | how deep the drawn body sits, 0 upright to 1 (`src/anim.js`) |
| `air` | off the ground |
| `kitH` | the height they are meant to be drawn at in this role |
| `offH`, `defH` | the height in their own attacking and defending ratings (blank until first saved) |
| `capsuleH`, `drawnH`, `meshScale` | the capsule the ball hits, the skeleton as last drawn, the capsule mesh's stretch |
| `inX`, `inY`, `inL2`, `inR2` | the input driving them (blank: the built-in AI, or not known on this screen) |

### Adding to it

A new column goes in `BUG_G` or `BUG_P` in `src/buglog.js` and is written in `bugSample` or `bugPlayer` in the same
order; add its name to `BUG_STR` if it holds a word, or `BUG_WATCH` if a change should be an event. The recorder
only reads the game: no `Math.random`, no `log` from the frame, nothing called from the physics step. A value that
only exists inside a step is stashed on its state object there (`pl.cap`, `def.cap`). `npm run check:buglog` plays
2v2 online in two tabs, marks, exports on both and reads the files back.
