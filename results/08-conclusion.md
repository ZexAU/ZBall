# 08 conclusion: what the sources support

For CJ, in five lines:
1. Recordings that lean in and out are the normal case. Others do not wait for perfect loops: they spread the leftover difference over a short time, or never loop at all.
2. Few recordings can work, but the ways built for few recordings use cycles plus corrected legs. Motion matching is shown with minutes, not seconds.
3. The dearest delay is in recorded turns and starts that must play out: in one test 1.41 s for a 90° turn, against 0.31 s when code turns the body and the pose fades.
4. When foot and body disagree, everyone lets something go. Some release the foot, some slow the body or shift the hips, some let the foot slide a little.
5. Nobody I found measured your case: one to six seconds a move, a body the game decides, in a browser. This file recommends nothing for the game.

All numbers and addresses are in `08-data.md`. Most sources were read through a page reader's account, so exact numbers still need the checker's look.

## Well supported (several separate sources)

- **The end and the start of a stride need not match in the recording.** Two makers publish ways to close the gap: a straight line over the whole cycle, or a fade near the seam. A motion matching maker says loops are not needed. What to watch for is also agreed: drift, sliding feet, and a jump in speed at the seam.
- **More freedom to leave a recording early gives quicker answers.** Lee 2010 and Normoyle & Jörg 2014 found this separately, with different systems. It is also how the ways are built: a graph waits for the end of a clip, motion matching looks again about every 0.1 to 0.2 s. It is not a law: in the second paper the state machine went from jog to stand faster than the cross-fade.
- **The step under way is respected by most, in one of two ways.** Either the change waits for a foot on the ground (Half-Life: Alyx, graphs of steps), or the new recording is entered at the same point of the stride (Gears of War 4, Unreal, Kinema, Locomotion System).
- **Where code decides the path, the drawn body is allowed to stray a little.** 15 cm is in both Clavet's talk notes and Holden's code. They worked at the same company, so this is not two independent findings.
- **Few recordings fail in the same places.** Turns, starts, stops and speeds that were not recorded: sliding feet, slower answers, or worse looks. This comes from motion matching, networks and simple cycles alike.
- **Running cost of one man is small** for every way that does not use a large network: under 2 ms a frame on a desktop processor in compiled code, and often under 0.3 ms. That it stays small in a browser is my guess.

## Rests on one source, or one group

- **Slide is seen below 21 mm.** One study, and I read only its abstract. The distance at which Holden's code lets a foot go (20 cm) is about something else: how far the recording may drift from a foot that is being held still.
- **A blend length fitted to the two recordings beats a fixed 0.33 s.** One group. Its two studies disagree on how small a change people notice (7 to 8 frames, or 2 to 3).
- **0.94 s against 0.40 s**, and **1.41 against 0.31 against 0.03 s.** One paper each. The first is the maker comparing his own system.
- **A recording may be sped up or slowed by 10 to 20%.** Said by two studios, shown by neither.
- **Players and delay.** One test found harm at about 150 ms, a larger one by partly the same people found none up to 300 ms if it is steady. The larger one also found that 500 ms, and an uneven delay, do harm.
- **Those who play and those who watch judge differently.** Players did not rate realism differently and found the state machine harder to control. Watchers found it the most natural. One paper.
- **13 key poses for a whole character** (Overgrowth): a forum post about a talk I could not watch.

## Nobody has measured, as far as I found

- How any of these ways does with one or two recordings a move of one to six seconds each. The nearest are 142 s (motion field), 8 motions (state machine) and one cycle plus idle (Locomotion System, no numbers).
- How long the seam of a loop should be faded before people see it. The 0.1 to 0.5 s in Holden's code are starting values of a demo.
- How much later the answer comes when a change waits for the foot. Valve does not say.
- Stick to the new way in a shipped basketball game. The numbers for shipped games are for the first change on screen, and from 2008 and 2009.
- Slide in millimetres for any of the game systems, so none can be held against the 21 mm.
- Cost in a browser.

## Code that may go into a game that is sold

- **Yes, by their licence files:** Holden's two repositories, JLPM22's and Kinema (MIT), O3DE (Apache or MIT), three.js (MIT).
- **Yes, with a duty to offer the source of those files:** the Locomotion System and its unfinished Three.js version (Mozilla licence).
- **No:** AI4Animation, ai4animationpy, PFNN, and the LaFAN1 recordings that Holden's demo uses.
- **Open:** Unreal's sample animations, and patents.

## How sure

- Licences and the numbers from code: sure, I read the files.
- Numbers from papers: fairly sure. They came through a reader; some were asked for twice and came back the same (Lee's, Normoyle & Jörg's, Wang & Bodenheimer's).
- Talks: least sure. They are other people's notes or an automatic transcript.
