# 08 check: how others make a man steered by a stick out of recordings

For CJ, in five lines:
1. All five of the most important numbers are what their sources say. One of them, motion field against clip graph, holds only for the largest version of the motion field.
2. One real mistake: motion matching's "90 µs a frame" is the cost of one search. The paper searches about every 10th frame, so it is about 9 µs a frame on average. Next to "197 µs a frame" for the learned version it reads ten times too dear.
3. The two studies on delay disagree less than the file says: the one that found harm had a delay that wobbled, and the other found that wobble is what hurts.
4. The camera times for shipped games had 2/60 s of screen delay taken off, which the file does not say.
5. The researcher's sums and the lines of code they quote are right. Most other papers behind Tables 1, 4, 5 and 6 were not opened by me.

## What I did

- 22 December 2026. I read the handbook, the brief and `08-data.md`, nothing else of this project, before writing everything above "Against the conclusion".
- My sums: `work/08-checker/check_sums.py`, written before I opened the researcher's `springs.py`. A second script, `check_tables.py`, tests whether two papers' printed tables agree with themselves. Outputs are beside them.
- Papers and web pages reached me through a page reader that retells the text, the same kind of limit the researcher had. It refused long word-for-word copies. So "agrees" means: a separate reading, with different questions, gave the same number. It could share a mistake with the first.
- Code and licence files I read directly.
- The motion field paper (Lee 2010) was blocked at first by this session's safety check. CJ approved opening it, so number 1 and the lines about Lee were filled in **after** I had read the conclusion. They are plain numbers copied from a table.
- **Blocked, and not opened:** DReCon, the Half-Life: Alyx talk, Ponton's thesis, the 2005 blend poster, and a second look at the 2004 blend paper. I did not go round it.

## The five most important numbers

| Number | Does the source say it? |
|---|---|
| 1. Clip graph 0.94 s, motion field 0.40 s (Lee 2010, Table 1) | **Yes**: 0.31 / 0.94 / 2.36 and 0.21 / 0.40 / 1.01 s, from the same 142 s. See the warning below |
| 2. Turn of 90°: 0.03, 0.31, 1.41 s (Normoyle & Jörg 2014, Table 2) | **Yes**, and stand to jog 0.03 / 0.36 / 1.3 and jog to stand 0.03 / 0.36 / 0.24 too. See the warning below |
| 3. Slide seen below 21 mm in most conditions (Pražák 2011) | **Yes**, in the abstract. The conditions are in the full text, which neither of us read |
| 4. Best blend 5 to 35 frames, 96.4% over a fixed 10 frames (Wang & Bodenheimer 2004) | **Yes.** The printed test values also fit 270 and 184 choices out of 280 (my sum). One result is missing, see Table 2 |
| 5. Steady delay up to 300 ms without effect, against harm from about 150 ms (Normoyle 2014; Jörg 2012) | **Yes, both**, but the way they are set against each other needs the warning in Table 3 |

Warning on number 1:
- *Missing in the data file:* the same tables give smaller, packed versions of the motion field, and the lead shrinks with packing. Mean time to the new way: 0.40 s unpacked (320 KB), then 0.49 s (35 KB), 0.66 s (19 KB) and 0.78 s (13 KB). The clip graph's 0.94 s took 14 KB.
- In following a line, the smallest version was slower than the graph: 1.45 against 1.30 s. So at about equal memory the lead is small in one task and gone in the other.
- "On the line" there means within 5° and 0.1 m.

Warnings on number 2:
- The 0.31 s is mostly a chosen limit. Their code turns the man at most 10° a frame at 30 a second, so 90° cannot take less than about 0.27 to 0.30 s (their sec. 4.6 and 4.7; my sum gives the same). It does not measure what a cross-fade costs.
- The 0.03 s is one frame, the least their game can show.
- The 1.41 s belongs to their one set of clips. It is not a value for recorded turns in general.

## Table by table

**Table 1, ways and costs: holds up with a warning.**
- *Mistake:* the motion matching row. Holden 2020, Table 3 prints 90 and 9 for this scene. In all seven scenes the second number is a tenth of the first, and the text says a search runs about every 10 frames. The learned version's 197 is already averaged that way: 85 + 100 + 127/10 = 197.7. The fair pair is about **9 against 197 µs a frame**, with a peak of about 90 µs on a frame that searches. The reader lost the table's columns, so which number is which is my reading; the sums fit it in six of seven scenes (the bear's total is a plain sum instead).
- Neither figure includes the rest of drawing a man. They are for one processor thread in C++, not a browser.
- Right: 24.9 min, 52.1 MB, 5.3 MB, 14.7 h, PFNN 1,370 µs and 9.3 MB; the demo's 5.2, 233 and 257 s. Those three are lengths as recorded; sped up they play for 4.7, 210 and 231 s.
- Right: the Locomotion System's one idle and one cycle.
- Right: Lee's 142 s, about 200 frames a second and 320 KB unpacked.
- The warping part and the other rows: not opened.

**Table 2, joining: holds up with a warning.**
- The looping demo's values and line numbers are right, and so are the spring times: 0.12, 0.28 and 0.48 s.
- *Missing:* in the same Table 2 of the 2004 paper, the formula's blend beat a time-warped blend in only 55.7% of choices (156 of 280). That is not a clear difference (3.66, where 3.84 is the usual line). So the 96.4% says a fitted length beats one fixed length of 10 frames. It does not say that the length is the only thing that helps.
- The 280 choices are 35 people with 8 each, not 280 separate opinions. The test treats them as separate, so it looks surer than it is.
- The 2004 study's 7 frames is for longer blends and 8 for shorter. The 2005 poster was blocked, so the disagreement between the two is not checked.

**Table 3, from the stick to what you see: holds up with a warning.**
- The Lee 2010 rows are right (Tables 1 and 2), but leave out the packed versions, see number 1 above.
- Shipped games: the numbers from Mick West are right. *Missing:* 2/60 s was taken off for the delay of the TV used. GTA IV was 12/60 s (200 ms) before that, which is the top of the other source's 133 to 200 ms. So part of the "disagreement" may be the screen. I did not check whether the second source took screen delay off.
- Delay on players: the 2012 study held each command for 10 frames, and its authors say the delay "slightly varies over time, which makes it harder for the user to adapt". The 2014 study kept its delay steady, and then found that a delay that jumps about does harm. That is a likely reason (my reading) why the two differ, besides size. The file names only the size.
- "No effect up to 300 ms" means none was found with about 10 people at each delay. Ratings of control already sloped down after 200 ms. The delay came on top of the game's own 27 to 51 ms.
- Holden's 0.27 s, and the 0.33 and 0.76 s worked out from it, are right.
- DReCon's rise times: blocked, not checked.

**Table 4, when a new move may begin: holds up for the code rows, the rest not checked.**
- The motion matching demo (every 0.1 s, at once on a sharp change, at a recording's end) and Kinema's words are right.
- Lee's words on graphs, a change "can only happen when a new edge is reached", are right.
- "About every 10 frames" is confirmed by Holden 2020. The Alyx row was blocked.

**Table 5, the foot that is down: holds up for the code rows and the 21 mm, the rest not checked.**
- Holden's demo: 0.2 m, 0.15 m, 0.1 s and half the speed are all right. They are settings in a demo, not tested limits.
- The Locomotion System's "trade-off" line is right. So is Lee's 0.2 s for letting go of a foot.
- The 21 mm is a line for *seeing* slide, from an abstract. It does not say how much slide bothers a player.

**Table 6, few recordings: holds up for two rows, the rest not checked.**
- Right: the Locomotion System's row, and the bear's one minute stretched to 694,272 frames (3,581 frames to start with).
- One nuance: its manual shows the sideways run on a sudden turn as something the system "handles well", and says real people do it too. The file lists it under what went wrong.

**Table 7, code and terms: holds up.**
- I read the terms of the Motion-Matching, Animation-Looping, Locomotion System, three-locomotion, JLPM22, Kinema, O3DE, AI4Animation, ai4animationpy, PFNN copy and LaFAN1 repositories. All are as stated. So is the cross-fade with warp in three.js.
- Not checked: the Unreal content licence and the patent.
- JLPM22's code is MIT, but its samples include motion capture files with no word on where they come from. Treat those as open, not as free.

## The researcher's scripts

`springs.py` holds up. It uses the demo's own formula, and my step-by-step version gives the same times to a thousandth of a second. It assumes no difference in speed at the join, which the file says. No mistakes found.

## Not checked

The talks; Digital Foundry; Clavet's notes; the MxM, Unreal, O3DE and Lyra pages; and the Bollo, Treuille, McCann, Mason, Starke, Ponton, Reitsma, Kovar, Bergamin and 2024 augmentation papers.

## Against the conclusion

Written after everything above was pushed, except the lines on Lee 2010 (see "What I did"). "Data" means `08-data.md`.

**The five lines at the top**
1. *Leaning in and out is normal, others spread the difference or never loop:* supported for the ways to join. That it is "the normal case" is fair, but no source counted it.
2. *Few recordings can work, by cycles plus corrected legs; motion matching is shown with minutes:* supported. The data also holds one maker who asks for at least 10 to 15 clips.
3. *The dearest delay is in recorded turns that must play out:* too wide. The one test supports 1.41 against 0.31 s, but the 0.31 s is mostly the turning limit its authors chose. The data's older physical controllers took longer still (2.0 and 5.1 s).
4. *Everyone lets something go:* supported by the rows I could check, and by the data for the rest.
5. *Nobody measured this case:* supported as "none found". Neither of us can show there is none.

**"Well supported"**
- *A stride's ends need not match:* supported.
- *More freedom to leave early gives quicker answers:* supported with a warning. Both papers named do show it, Lee only clearly while the motion field is not packed small.
- *The step under way is respected by most:* supported by the data. I confirmed only Kinema. The Locomotion System is named here but has no row in the data's Table 4.
- *The drawn body may stray, 15 cm:* supported for Holden's code. Clavet's 15 cm is second-hand, as the data says.
- *Few recordings fail in the same places:* supported by the data, mostly from rows I did not open. For the simple cycles, the manual itself calls the sideways run handled well.
- *Running cost is under 2 ms for every way without a large network:* **not supported as written.** The data has 9.50 ms for motion matching that searches a 50-minute set in a row. It holds with a fast index or a small set. For Holden's own set the cost is lower than the data says, about 9 µs a frame on average.

**"Rests on one source"**
- *21 mm, 10 to 20% speed, 13 key poses, players against watchers:* fairly put. I confirmed the 21 mm and the players and watchers.
- *A fitted blend beats a fixed 0.33 s:* supported, but it leaves out that the fitted blend did not clearly beat a time-warped one.
- *0.94 against 0.40 s:* supported as one paper by the maker. It leaves out that packing the motion field down to the graph's size took away most or all of the lead.
- *Players and delay:* supported, and better put than in the data, because it says "if it is steady" and that an uneven delay does harm. It should add that the first test's delay was itself uneven.

**"Nobody has measured"**: agrees with the data. I did not search for more.

**Code and terms:** supported. For JLPM22, only the code; where its sample recordings come from is not stated.

**"How sure":** it says Lee's numbers were asked for twice and came back the same. My own reading gave the same numbers too.
