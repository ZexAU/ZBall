# S4: The whole list, ranked

**For CJ**

1. The bots mostly do what our numbers say is worth doing. Two thirds of the time, the man with the ball is going to a spot because we typed that it is worth about one point.
2. If they learned what a position is worth, 4 of these 20 limits would go and 2 more would partly go. The other 14 would stay: a bot cannot learn to do something the game never lets him try.
3. The biggest things they cannot even try: hold the ball and look, do a dribble move on purpose, fake, pass out of a drive, or, for most of the men on the floor, jump for a rebound.
4. On defence only one man's hands count. A team-mate who gets there in time changes nothing, yet the man with the ball is still afraid of him.
5. When a shot goes up, nearly everybody leaves. The men without the ball can only run in or run back, and they run back 9 times out of 10.

Detail for the Mediator below.

## How this was done

- The three reports were read again and the code opened at every LIST, WORTH and GATE entry in their top tens. Commit of the game code: as on `overnight` at 9dec085.
- **This was done by the same chat that wrote S1, S2 and S3** (CJ asked for the four in one chat tonight). So it is a second look, not an outside one. Three doubtful claims were tested with a new count (seeds 900201 and 900202, average builds, IQ 100; script at the end); the rest were checked by reading.
- "How often" is from two 5v5 games. **The order is a judgement**: how much basketball is shut out, times how often the moment comes. The counts are measured; the order is not.

## Wrong, or said too strongly

| Report, row | What it said | What the check found |
|---|---|---|
| S1, "Not checked" and table (`five.js:140`) | The early stop in the pass reading is the likely reason no lob is ever open (marked there as a guess) | **Wrong.** With the stop taken out, 1 more reading in 5,180 gave a lob. What does shut them was not found; a lob has one set speed and angle (4 m/s forward, 6.5 up: `tuning.js:156-157`, `five.js:159`), so it fits one distance only |
| S1, CJ's line 4 and row 3 | "Drive means one straight line", "he never looks for another way in" | **Too strong.** The line is all he *weighs*. When he drives with a man in the way he does aim 35 degrees past him (`bot.js:767`): 6,859 of 11,342 drive steps, 60%. What he cannot do is choose a drive because the way round is open |
| S1, CJ's line 5 and row 4 | "Not on anything he sees" | Nearly: a man within 1.2 m adds 0.1 (`bot.js:551`) |
| S2, row 10 (keeps his place) | Without it 55% other choices | Holds as a count, but it measures the new random places each think, not a limit. **Dropped** |
| S2, row 9 (throw-in distance) | Receivers only to 14 m | Holds, but bit once in 130. **Left out** of the twenty |
| S3, row 4 | Help chosen 43 of 3,837 | Holds, but counted per man: about a quarter of 3,837 is the fair base, so nearer 1 in 20 |

Everything else in the three top tens holds as written.

## Double

- S2 row 1 (rebound jumps) and S3 row 9 (jumps at finishes) are one thing: who may leave the floor. One entry: 6.
- S3 rows 1 and 7 (contest and block, poke) are one thing: only the bound man's hands exist. One entry: 5.
- S1 rows 4, 5 and 6 are one thing: typed worths of what the man with the ball may do. One entry: 1.
- S1 row 10 and S2 rows 7 and 8 all limit the pass: thrown to a man, not to a place, and caught one way. Two entries: 11 and 15.
- S3 rows 4 and 10 both hold help down. One entry: 14.

## New, from putting the reports side by side

**He fears hands that do not count.** The man with the ball reads the contest of all five defenders and takes the worst (`bot.js:462-466`). The game then counts only the man bound to him (`defender.js:395-405`). Of 1,671 weighings within 9 m of the rim, in **263, 16%**, the contest he feared was another man's, by 0.1 or more. In 22 of them a shot would otherwise have scored highest; a shot was the highest score 163 times in all. The same was looked for in blocks: 0.

## The list

"Still stands" = if only a learned value replaced our scores (M108) and nothing else changed.

| # | What the bots can never do | What stops it | How often it bites | What kind of change would lift it | Still stands? |
|---|---|---|---|---|---|
| 1 | Choose between going somewhere, driving and passing by what the floor is worth | WORTH: "go to a spot" 0.55 to 1.1 by the clock, pass 0.75, drive +0.45 and +0.35 (`bot.js:543-551`, `713`) | "Go to a spot" scores highest in 65% of 6,480 weighings; 0.2 up or down changes 7% each way, the pass's number 11 to 12%, the drive's 15% of when it applies | A value is learned | **Goes** |
| 2 | Hold a live ball: look, jab, pivot, wait for a cutter | LIST: `hold` only with a dead dribble (`bot.js:573-580`) | 582 catches and pickups, none held over 0.3 s | An option is added as an act, scored from facts | Stands |
| 3 | Beat a man with a dribble move he chose | LIST: the stick goes only straight up (`bot.js:248`, `856`) | 0 chosen; 116 hand changes came by themselves | The move becomes an act he can ask for | Stands |
| 4 | Do something for a team-mate: screen, clear out, draw two men and pass | WORTH: a place is worth his own shot, and a drive the best shot along it (`offball.js:68-69`, `bot.js:432-441`) | Every place (9,750 thinks) and every drive; being near a team-mate only costs, and decides 23% | A value is learned; using a screen also needs an act for the handler | **Partly goes** |
| 5 | Contest, block or poke when he is not the man bound to the ball | LIST: one defender's hands (`defender.js:239`, `395`, `462`) | Better contest by another man on 10 of 82 jump shots and layups; 24 dribbles open long enough to a man who may not poke; 2 blocks in two games | The gate goes: the act belongs to a body, not to a role | Stands |
| 6 | Jump for a rebound or at a finish, unless the ball is his to fetch, his to guard, or he is the helper | LIST by role (`teammate.js:117`, `five.js:60`, `help.js:170`, `bot.js:957`) | 27 rebounds, 0 jumps; 8 were in the jump of a man who may not | The act belongs to every body; when to go is scored from the ball's flight | Stands |
| 7 | Change his mind once a shot or finish has begun: pass out, fake, pull it back | GATE (`bot.js:260`, `handling.js:218`, `239-259`) | 63 finishes, 14 with a man on him and a team-mate open whose shot was worth over 1 point; all 59 jump shots | The gate goes; a fake needs an act in the game, for people too | Stands |
| 8 | On defence off the ball: deny, trap, play a lane, leave early | LIST of six; one spot for guarding (`offdef.js:30-33`, `52-91`) | Guard or back 95% of 20,444 thinks; within 3 m of his man 88% of the time with the ball far away | An option becomes any place, scored from facts (M105) | Stands |
| 9 | With a shot up: slide out for a kick-out, stay, fill a lane | LIST of two (`offball.js:44-49`) | 360 first thoughts: back 316, crash 44 | An option becomes a place. (How much back is worth is a typed number; that part would go) | Stands |
| 10 | Stop a dunk once the dunker gathers | LIST (`finishing.js:341`, `451`; `defender.js:239`) | 40 of 122 shots; 32 went in | A rule of the game's bodies: a hand on the ball counts | Stands |
| 11 | Pass to a place, so that a man goes there; hand off; alley-oop; bounce it in play | LIST (`five.js:120-132`, `handling.js:238`, `teammate.js:395`) | 520 chest passes, 2 bounces, no lob; nobody to pass to in 51% of weighings; a man too near 872 times | An option becomes a place and a kind of throw | Stands |
| 12 | Look for the shot the defence gives | LIST: dice choose three, mid or rim, then three places in a fixed band (`bot.js:797-835`) | 379 places, none nearer than 3.4 m or past 7.5 m; with a short walk a better one was no further in 72% of 121 | An option becomes a place | Stands |
| 13 | Drive because a way round is open | LIST: only the straight line is weighed (`bot.js:420-441`) | Line shut in 81% of 2,194; a rough way round open in 11% of 491 looked at | An option becomes a place or a path | Stands |
| 14 | Help before his team-mate is beaten; help with two | GATE (past his guard, inside 7 m) and WORTH (`offdef.js:37-41`, `60-62`) | On offer 689 times, chosen 43 | The gate goes; a value is learned | **Partly goes** |
| 15 | Come to the ball, stop for it, or step round a man to catch it | LIST, GATE: he runs on in his line (`teammate.js:16`, `61-76`) | 392 passes; 42 could have been met 0.15 s sooner | The way he catches becomes his choice | Stands |
| 16 | Take a jump shot over a close man, or on the move, at what it is really worth | GATE, WORTH: x0.35 within 0.75 m, x0.6 over 2.5 m/s, on top of the contest (`bot.js:524`, `531`) | Decides 208 and 156 of 6,480; a shot scored highest 163 times | A value is learned | **Goes** |
| 17 | Go two men to one loose ball | LIST (`five.js:234-250`) | 8 of 38, one side had two men sooner than any opponent | Every body weighs it for himself | Stands |
| 18 | On the ball: push him to a side, press him, crowd a dead dribble | LIST: one spot; GATE on the reach: 3.5 m/s, 3 s (`bot.js:887-930`) | 70% of steps on that spot; reaches turned away 182 and 53 times, made 135 | An option becomes a place; the gates go | Stands |
| 19 | Judge a place off the ball by more than room, walk, and "can it be thrown to me" | WORTH (`offball.js:55`, `68`) | x0.35 for a shut place decides 39%, the walk 18%, room 6% of 2,438 | A value is learned | **Goes** |
| 20 | Shoot when the only hand near him is one that does not count | WORTH: he reads all five, the game counts one (`bot.js:462-466`, `defender.js:395`) | 263 of 1,671 weighings within 9 m; 22 shots not chosen | The two agree: either the hand counts (5) or he stops fearing it | **Goes** (the learned value would see that it costs nothing) |

## If only a learned value replaced our scores

- **Goes (4):** 1, 16, 19, 20.
- **Partly goes (2):** 4, 14. A place that helps a team-mate is already on offer to the men without the ball, so a value could find it; but the handler has no act to use a screen, and no pass once he is in the air. Help would be worth what it is worth, but is still offered only after the guard is beaten.
- **Still stands (14):** 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 17, 18.

Two warnings about this reading, both reasoned, not measured:
- A value learned from these games has never seen the fourteen. It can say what a position is worth *as these bots play it*, not what it would be worth with a screen, a fake or a second jumper in the game.
- 9 and 12 would look better with a value even though the list stays: the best of two, or of three places, would be picked more truthfully.

## Fits with something seen from outside

W1 (the first blind watcher) was read after this list was ordered. Its first finding, that the shooting team runs away from its own shot, is entry 9 seen from the stands. Nothing was changed because of it. The other watchers had not reported.

## Not checked

- 1v1 and 2v2 entries: read only. 2v2 has more lists than 5v5 (S1 and S2, "where they differ").
- IQ below 100: none of these counts had a bot making wanted mistakes.
- Whether lifting any entry makes the basketball better.
- Two games only. An entry with a small count (5, 17, 20) could move a good deal with more.

## The script

`node h.js s4.js 900201,900202 average` (`h.js` is in S1-ball.md). Both game logs equal S1's, byte for byte.

<details><summary>s4.js</summary>

```js
// checks for S4: lobs without the early stop, the way round a man in a drive, and whose contest he fears
const PR2=(0,eval)('('+fivePassRead.toString().replace(/if \(A\.some\(a => icArrive\(a\.hands, end\.x, end\.z\) <= tr\)\) break;/,'')+')');if(PR2.toString()===fivePassRead.toString())throw new Error('the line was not found');
const D0=Bot.prototype.decide;let k=0;Bot.prototype.decide=function(V){D0.call(this,V);if(!live()||!V.D||deadBall())return;k++;quiet(()=>{
 if(k%5===0){const me=CTX.att,foes=players.filter(q=>q.team!==me.team&&playerOn(q)).map(q=>({q,t:fivePos(q)}));for(const q of players){if(q===me||q.team!==me.team||!fiveCanBind(q))continue;const a=fivePassRead(q,foes,1),b=PR2(q,foes,1);add('men read');add('as it is: '+(a.why?'shut':a.kind));add('without the early stop: '+(b.why?'shut':b.kind))}}
 if(V.dRim<9){add('weighed within 9 m');const all=this.contestHere(V),one=this.contestHere({...V,D:V.D.filter(o=>o.q===CTX.dfn)});if(all>one+0.1){add('the contest he fears is another man\'s, by 0.1 or more')}
  const ba=this.blockHere(V),bo=V.D.some(o=>o.q===CTX.dfn)?this.blockHere({...V,D:V.D.filter(o=>o.q===CTX.dfn)}):0;if(ba>bo+0.1)add('the block he fears is another man\'s, by 0.1 or more');
  if(all>one+0.1||ba>bo+0.1){add('either');const O=this.opts,sh=O.find(o=>o.k==='shoot');if(sh){const sv=this.shotValue(V.dRim,V.three,one),K=BOT_PARAMS,settled=V.speed<K.moveSpeed||V.dRim<P.layupRange?1:K.moveShot,lt=!V.three&&V.dRim>K.longTwoDist&&rules.shot>K.longTwoClock?K.longTwo:1,kind=V.three?'three':V.dRim<P.closeRange?'rim':'mid',fits=!this.plan||this.plan===kind?1+K.planBonus*this.iq.planBonus(one,this.iqForce):K.planMiss,s=sv.ep*settled*fits*sh.f.smothered*lt*(1-bo)+sh.f.clock*sh.f.smothered-K.blockLoss*bo;if(O[0]!==sh&&s>O[0].s)add('... and without it a shot would have scored highest')}}}})};
const A0=Bot.prototype.act;Bot.prototype.act=function(V){const dr=this.choice&&this.choice.k==='drive';const o=A0.call(this,V);if(live()&&dr&&ctl.state==='dribble'){add('drive steps');const A=V.ahead;if(A&&V.lane<0.8&&A.along>0)add('drive steps aimed 35 degrees past a man')}return o};
```

</details>
