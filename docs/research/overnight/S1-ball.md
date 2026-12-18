# S1: Where do we still script them? The man with the ball

**For CJ**

1. A bot with the ball picks from five things: shoot, drive, go to a spot, pass, or back it out. Anything else does not exist for him.
2. He never does a dribble move on purpose and never fakes a shot. Every hand change we saw (116 in two games) was the game doing it for him because he turned.
3. He never holds the ball and looks. All 582 times a bot got the ball in play, he was dribbling, passing or shooting within a third of a second.
4. "Drive" means one straight line to the basket. Near the basket that line was shut 8 times out of 10. He never looks for another way in, though there was one about 1 time in 9.
5. What he does most (two thirds of the time) wins on a number we typed in, not on anything he sees. Small changes to our numbers for "go to a spot" and "pass" change what he picks.

Detail for the Mediator below.

## How this was done

- Read: `bot.js`, `botiq.js`, `botprofiles.js` (header and values), `passing.js`, `finishing.js`, `oop.js`, `handling.js`, the keys they use in `tuning.js`, and where they led: `five.js`, `stance.js` (dribble moves), the shot start in `shooting.js`, `teammate.js` (who a pass goes to). Code as on branch `overnight` at 9dec085.
- Counted: 5v5, seeds **900201 and 900202**, full court, 10 minutes, average builds and IQ 100 for all ten (as the overnight run), `explore` 0. IQ 100 means nothing counted here is a wanted IQ mistake. In brackets: the same seeds with the default builds. The scripts are at the end; they only read (a random draw inside the counting throws an error).
- "Weighing" = one time he scores his options in live play (ten a second). "Decides" = with that one number taken out, another option would have scored highest. That is the score list, not always what he did: hysteresis and decision time come after it (he was not doing the top option in 1,080 of 6,480 weighings).
- Two games are few. Take the counts as sizes, not as rates to two digits.

Games: 691 s and 649 s of play, 99 and 80 possessions, 89 and 98 points, 62 and 60 shots.

## The ten that shut out the most, counted

| # | What | Where | Kind | Counted (average builds; default builds in brackets) |
|---|---|---|---|---|
| 1 | The right stick is only ever pushed straight up, to shoot. No dribble move can be asked for | `bot.js:248`, `856`, `22` | LIST | Moves chosen: **0**. Automatic hand changes: 116: behind the back 74, crossover 26, legs 14, body turn 2 (0 chosen, 122 automatic) |
| 2 | With a live ball in his hands there is no "hold it": `hold` is offered only once the dribble is dead | `bot.js:573`, `580` | LIST | Catches and pickups in live play: 582. Dribble on the first step 391, pass 165, shot 26. Over 0.3 s: **0** (550, also 0) |
| 3 | A drive is the straight line from him to the rim, and worth only what that line gives | `bot.js:420-428`, `432-441`, `540` | LIST | Weighed within 12 m: 2,194; line shut before layup range: **1,779, 81%** (82%). Of 491 of those looked at (at most two a second per man), a two-leg way round was open in **53, 11%** (37 of 484, 8%) |
| 4 | "Go to a spot" is worth 0.55 + 0.45 x clock/16, +0.1 if pressed, -0.3 after 2.5 s: nothing about the floor is in it | `bot.js:550-551`, `88-89` | WORTH | Highest score in **4,227 of 6,480, 65%** (65%). 0.2 less: 459 other winners; 0.2 more: 422 (518, 405) |
| 5 | A pass is worth a flat 0.75 before anything is read | `bot.js:713`, `90` | WORTH | A pass was on offer in 3,210. At 0.5: 349 other winners; at 1.0: 388 (315, 478 of 3,200) |
| 6 | A drive gets +0.45 for its first second and +0.35 if the dice planned "rim" | `bot.js:543-545`, `87` | WORTH | Applied 2,526, decides **381, 15%** (2,525, 406) |
| 7 | A jump shot with a man within 0.75 m counts x0.35; on the move over 2.5 m/s x0.6 | `bot.js:524`, `531`, `80`, `82` | GATE | Decides 208 and 156. A shot was the highest score only 163 times in both games, so each of these two lines turns away about as many as get through (151 and 189, against 173) |
| 8 | Dice pick the kind of shot he looks for (42/25/33 before ratings), then three random places in a fixed band on the side away from his man | `bot.js:797-835`, `92` | LIST | 312 plans: three 138, rim 104, mid 70. 379 places: none under 3.4 m or over 7.5 m from the rim, 7 between 6 and 7 m. With a walk of 6 m or less (121), his own measure gave a place no further off worth at least 0.1 more in **87, 72%** (70 of 87). Average worth 1.77 against 2.15 |
| 9 | Once a finish or shot has begun he can do nothing else | `bot.js:260`, `235-252`; `handling.js:218`, `239-259` | GATE | 63 finishes, 33 with a defender within 1.2 m, **14** of those with a team-mate a pass would have reached as he left the floor, each with an open shot worth over 1 point (62, 33, 15) |
| 10 | Two kinds of pass are read, chest and lob; a bounce pass never in play; nobody within 1.5 m | `five.js:132`, `125`; `bot.js:750` | LIST | Whole games, throw-ins included: 520 chest, 2 bounce, 0 lob let go. A man was ruled out as too near 872 times. In 3,402 of 6,685 weighings (51%) he had nobody to pass to |

Notes on these:
- Row 3's way round: out to a point 2 or 3.5 m off at 25, 45 or 65 degrees, then at the rim, with every defender racing for it by the bot's own test. It is a rough test with six directions, so the 11% is a guess at the size, not a rate.
- Row 8 compares three draws with about 100 places, so some better place is expected. What the number shows is how much the draw leaves, by the bot's own value. That value itself looks high (over 2 points for a place), so read the gap, not the level.
- Row 9 reads the pass at the moment the finish starts, not later in the air.

## Every place

Files are in `src/`. "Not counted" means only read. Numbers are the two average-build games.

### What he may consider

| Where | What it does, in plain words | Kind | What he can never do because of it | Bites |
|---|---|---|---|---|
| `bot.js:518-582` | The whole list: shoot, drive, attack (go to a spot), pass to each man, reset, hold | LIST | Anything else: post up, wait for a cutter, use a team-mate's body, fake, pull a man away on purpose | Every weighing; 3 to 5 options each time |
| `bot.js:22`, `248`, `856` | Right stick only up | LIST | Crossover, hesitation, in-and-out, legs, behind the back by choice | 0 chosen |
| `stance.js:263-280`, `290-303` | The hand change comes by itself from the way he turns | GATE | Choose when or which | 116 |
| `bot.js:573-582` | Dead ball: pass, shoot, or hold with over 2 s left | RULE, and LIST for the hold | Step through, pivot to make room (the hold only leans away, `bot.js:739`) | 204 weighings |
| `bot.js:569` | Reset only if within 4.5 m, lane under 0.4, nearly still | GATE | Pull it back out from anywhere else | 0 resets in 5v5 |
| `bot.js:797-801` | Dice choose three, mid or rim | LIST, WORTH | Look for the shot the defence gives | 312 |
| `bot.js:809-835` | Where a spot may be: 7.05 to 7.45 m or the corner for a three; 3.4 to 6 m for the rest, "rim" too; within 70 to 75 degrees; away from the man | LIST | Go at the man's side, to 6 to 7 m, the block, the dunker's spot, a deep three | 379 |
| `bot.js:803-808` | Three draws, best one | LIST | See the rest of the floor | 379 |
| `bot.js:812-817` | A reset goes to 7.4 m, within 35 degrees of the middle | LIST | Any other way out | 0 |
| `bot.js:420-441` | The drive line | LIST | Curve, baseline drive, change of line on purpose | 81% shut |
| `bot.js:765-767` | Blocked: aim 35 degrees past the man; if square in front, swap sides at most every 0.6 s | LIST, GATE | Any other angle, a stop, a step back | Not counted |
| `bot.js:756`, `839` | A finish only from inside layup range and closing at 1.3 m/s | GATE | Stop under the rim and go up, a power finish | Not counted |
| `bot.js:755`, `98` | Tries a dunk only with a rating of 70 as he sees it | GATE | Dunk with 69, even wide open | 40 of 63 finishes were dunks |
| `bot.js:850`, `855-856` | A jump shot is always with the left stick let go | LIST | A fade or step-back by choice | 59 jump shots; middle speed at the start 0.6 m/s |
| `finishing.js:35-50` | The game gives a dunk, a layup or a jump shot near the rim | LIST | Floater, hook, reverse (nobody, a person too) | All 122 shots |
| `finishing.js:39` | No finish from behind the rim | LIST | Reverse layup from the baseline | Not counted |
| `finishing.js:240`, `271-276` | One layup: always at the top, 0.3 m in front, same path | LIST | Change hands, finish on the other side | 23 layups |
| `handling.js:239-259` | The stick up always ends in a shot; letting go releases it | LIST | A shot fake (nobody can) | Every shot |
| `handling.js:218`, `241` | A gather or finish owns him | GATE | Pass out of it | 63 |
| `five.js:120-143` | A pass is read as chest, then lob, to where the man will be if he runs on as he is | LIST | Bounce pass, pass to a place a man could turn to | 57% of man readings end "guard" or "lane" (15,227 of 26,740) |
| `five.js:140` | If any defender can be at the catch point in time, the lob is not read at all | GATE | Lob over a fronting man when the read is close | 0 lobs thrown |
| `five.js:125`, `teammate.js:395` | Nobody under 1.5 m | LIST | Hand-off, a dump-off to a man beside him | 872 |
| `teammate.js:16` | A receiver always "continues" | LIST | A pass to a man who will stop and shoot | Every pass |
| `handling.js:238`, `oop.js:31` | An alley-oop is called only while "the teammate has it", a state 5v5 and 2v2 skip (`teammate.js:136-141`) | LIST | Bot alley-oops in 2v2 and 5v5 | 0 |
| `passing.js:119-121`, `127` | One speed and angle for a lob, one speed for a chest pass | LIST (a person too) | Zip it, float it, throw long | Every pass |

### What it is worth

| Where | What it does | Kind | What he can never do because of it | Bites |
|---|---|---|---|---|
| `bot.js:550-551` | Go to a spot: flat, by the clock | WORTH | Know a good possession from a bad one | 65% of weighings |
| `bot.js:713`, `701`, `711` | Pass: 0.75; +0.35 if his man is within 1.2 m; -0.6 under 12 s; +0.5 if called; up to 0.5 for room | WORTH | Move it late because it is right | -0.6: applied 107, decides 20 |
| `bot.js:704`, `712` | The pass then adds his shot less mine | WORTH | Value the pass after the pass | Every pass option |
| `bot.js:139-143` | A team-mate's shot is read on the green, with one man's distance | WORTH | See that a second man is there | Every pass option |
| `bot.js:543`, `545` | Drive under way +0.45, planned +0.35 | WORTH | Drop it at once when it is dead | 381 |
| `bot.js:541` | A drive costs 0.04 a metre past 3 m, 0.25 with a man right in front | WORTH | Want to take a close man on | Not counted |
| `bot.js:545`, `48-55` | A tired man adds to a drive | WORTH x IQ | - | Not counted |
| `bot.js:524` | Shot on the move x0.6 | WORTH, GATE at 2.5 m/s | Pull up off the dribble at its true worth | 156 |
| `bot.js:531` | Man within 0.75 m x0.35, on top of the contest and the block he already counts | WORTH, GATE | Rise over a small man | 208 |
| `bot.js:533` | Planned kind x1.2, any other x0.8 | WORTH | Take what is there at its worth | Decides 66 |
| `bot.js:535` | Two-pointer past 5.2 m x0.8 | WORTH, IQ | - | Decides 6 |
| `bot.js:523` | +0.4 under 5 s, +1.5 under 2.5 s | WORTH, IQ for the feel | Judge the last shot | 0: no weighing came under 5 s |
| `bot.js:537` | A block costs 0.35 more | WORTH | - | Not counted |
| `bot.js:576`, `579` | Dead ball, under 2 s: +1 to a pass or shot | WORTH | - | 204 dead weighings |
| `bot.js:580` | Holding a dead ball: 0.6 | WORTH | - | Top in 137 of 204 |
| `bot.js:62-66`, `botprofiles.js` | Styles: a weight on each option | WORTH (learned for two profiles) | - | All 1 in these games |
| `bot.js:432-441` | A drive is worth the best single shot along the line | WORTH | Drive to draw two men and pass: what it opens for others is worth 0 | Every drive |

### When he may act

| Where | What it does | Kind | Bites |
|---|---|---|---|
| `bot.js:233` | New possession from a dead ball: 0.25 to 0.6 s of "attack" before the first choice | GATE | Not counted |
| `bot.js:262` | Thinks ten times a second | GATE (near BODY) | All |
| `bot.js:596-602` | 0.2 s (give or take 30%) before he changes his mind | BODY, IQ | With hysteresis: 1,080 of 6,480 not the top |
| `bot.js:589`, `77` | Keeps his choice unless another is 0.06 better | GATE | In the same 1,080 |
| `bot.js:737`, `93` | Shields the ball with a man within 1.25 m, whatever he is doing | GATE | 30% of steps |
| `bot.js:768`, `775` | Sprints on a drive only if the lane reads over 0.5 (or he gains over 3 m) and the man is over 1 m off | GATE | Not counted |
| `bot.js:773` | At the spot (0.4 m) he thinks again at once | GATE | He stood still dribbling for 34 steps in two games, 0.3 s |
| `bot.js:780-793` | Walks round bodies at 1.3 m | GATE | Not counted |
| `handling.js:295-298` | A push of the stick past half starts the dribble | RULE, BODY | 391 |
| `five.js:147-153` | Reads the pass once more as he lets go | IQ | Not counted |
| `bot.js:152` and `157` | `explore` (0 in play) draws only from the same list | LIST | 0 here |

### Wanted limits, not findings

BODY: take-off window, arm reach, gather time, speed (`finishing.js:82-151`, `301-321`), drift caps (`shooting.js:63`). RULE: cleared ball (`bot.js:519`), dead dribble, free throws (`bot.js:860`). IQ: every `iq.` factor in `botiq.js:117-199`. The shot's timing error is BODY. Foul room (`bot.js:217`) is off while fouls are off (`tuning.js:402`).

## 2v2 and 1v1, where they differ (read, not counted)

- `laneAll` is 5v5 only (`bot.js:164`). In 2v2 and 1v1 he reads his guard and, in 2v2, the helper; the lane is a 0 to 1 number from a fixed shape (`bot.js:391-398`), a drive is worth 0.45 + 0.55 x lane of one finish with a contest of 0.25 or 0.7 (`540`, `545`). More WORTH and GATE than 5v5.
- He gets **one** random spot, not the best of three (`804`).
- 2v2: one man to pass to, only between 2 and 7 m, only if both defenders are further off than 2.5 and 1.6 m and the line is clear by 1.2 m (`555-567`). All GATEs; a pass is always a chest pass (`746`). Moving the ball gets a flat 0.45 (`565`).
- 1v1: no pass, so a dead ball is a shot (or a hold if uncleared).
- `explore` does nothing outside 5v5 (`152`).

## Five plays from real basketball that cannot happen today

1. **Shot fake, the defender flies by, one dribble, layup.** The stick up always becomes a shot: `handling.js:246-258`. No fake exists for anyone.
2. **Hesitation or crossover to beat a set defender.** `bot.js:248` and `856` are the only places a bot's right stick moves, always straight up.
3. **Drive, the big man steps up, drop it to the team-mate at the rim.** `bot.js:260` sends nothing once the finish is on, and `handling.js:218` and `241` read no pass. Before that, what the drive opens is worth nothing (`bot.js:432-441`).
4. **Dribble hand-off.** `five.js:125` and `teammate.js:395`: nobody within 1.5 m is a receiver.
5. **Alley-oop.** `handling.js:238`: the call is read only in a state that 5v5 and 2v2 never enter (`teammate.js:136-141`).

## Not checked

- Whether lifting any of these would make better basketball: not asked, not measured.
- 2v2 and 1v1 were not counted. Profiles gunner and slasher were not played.
- Throw-ins are left to S2, defence to S3.
- Why a lob is never open: line `five.js:140` is the likely reason, a guess.

## The scripts

Run as `node h.js s1.js 900201,900202 average` (or `default`) with `R` set to the repo. `h.js` also serves S2 and S3.

<details><summary>h.js, the player of games</summary>

```js
// h.js HOOKFILE seed[,seed] [average|default] [settings k=v,...]: plays seeded 5v5 games with a counting hook (read only) and prints its JSON
const R='/home/claude/zball/';const {createContext}=require(R+'sim/context');const fs=require('fs');
const src=fs.readFileSync(R+'tools/stall-find.js','utf8');const grab=n=>{const i=src.indexOf('const '+n+' = `')+('const '+n+' = `').length;return src.slice(i,src.indexOf('`;',i)).replace(/\\'/g,"'")};
const [hook,seeds,builds='average',set]=process.argv.slice(2);
(async()=>{for(const seed of seeds.split(',').map(Number)){const g=await createContext({seed,logMax:1e6,settings:{fiveOn:1,mateOn:true,defOn:true,rulesMode:'full',gameMinutes:10}});
const avg=builds==='average';
const js=`(()=>{${avg?grab('AVG_JS'):''}
P.fiveOn=1;fiveWatch();${avg?grab('AVG_AFTER_JS'):''}
${set?set.split(',').map(x=>'P.'+x+';').join(''):''}
const C={},add=(k,n=1)=>{C[k]=(C[k]||0)+n},Q={},push=(k,v)=>(Q[k]=Q[k]||[]).push(v);
const live=()=>rules.phase==='live'&&!rules.inbound&&!rules.afterMake;
const quiet=f=>{const a=window.__log.add,r=Math.random;window.__log.add=()=>{};Math.random=()=>{throw new Error('hook drew a random number')};try{return f()}finally{window.__log.add=a;Math.random=r}};
let each=()=>{},end=()=>{};
${fs.readFileSync(hook,'utf8')}
__reseed();const D=window.__demo,pad={x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}};
while(rules.phase!=='over'&&simTime<1500){D.play(1,pad);each()}end();
const b=rules.box;return JSON.stringify({C,Q,t:+simTime.toFixed(0),poss:b.home.poss+b.away.poss,pts:b.home.pts+b.away.pts,tov:b.home.tov+b.away.tov,shots:STATS.shots.filter(s=>!s.ft).length,log:window.__log.lines()})})()`;
const r=JSON.parse(g.run(js));const L=r.log;delete r.log;fs.writeFileSync(`/home/claude/work/log-${hook.split('/').pop()}-${builds}-${seed}.txt`,L.join('\n'));
for(const k in r.Q){const q=r.Q[k];if(typeof q[0]==='number'){q.sort((a,b)=>a-b);const p=x=>+q[Math.min(q.length-1,Math.floor(q.length*x))].toFixed(2);r.Q[k]={n:q.length,p10:p(.1),med:p(.5),p90:p(.9),mean:+(q.reduce((a,b)=>a+b,0)/q.length).toFixed(3)}}}
console.log(JSON.stringify({seed,builds,...r},null,1))}})();
```

</details>

<details><summary>s1.js, the counting</summary>

```js
const K=BOT_PARAMS;let lastPend=null,caughtAt=null,wasState='',wasAtt=null;
const viaOpen=(b,V)=>{ // is there a two-leg way (out to a side point 2 to 4 m off, then at the rim) that gets him inside layup range before any defender is on it
 const me=b.runner(),G=2*PR,A=V.D.map(o=>({o,a:icActor(o.x,o.z,o.vx,o.vz,ownTop(o.q),P.defAccel,0,G,0.1)})),top=ownTop(CTX.att)*P.ownDribbleShare;
 for(const deg of [25,-25,45,-45,65,-65])for(const L of [2,3.5]){if(L>=V.dRim)continue;const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a),dx=V.ux*c-V.uz*s,dz=V.uz*c+V.ux*s,mx=V.p.x+dx*L,mz=V.p.z+dz*L;if(isOut(mx,mz,0.3))continue;
  let ok=true;const hit=(x,z,t)=>A.some(({o,a})=>Math.hypot(o.x-x,o.z-z)<=G||icArrive(a,x,z)<=t);
  for(let r=G;r<=L&&ok;r+=0.5)if(hit(V.p.x+dx*r,V.p.z+dz*r,icArrive(me,V.p.x+dx*(r-G),V.p.z+dz*(r-G))))ok=false;
  if(!ok)continue;const t1=icArrive(me,mx,mz)+0.15,hx=V.H.x-mx,hz=V.H.z-mz,R=Math.hypot(hx,hz);
  for(let r=0.5;r<=R-P.layupRange&&ok;r+=0.5)if(hit(mx+hx/R*r,mz+hz/R*r,t1+(r-G)/top))ok=false;
  if(ok)return deg}
 return 0};
const D0=Bot.prototype.decide;Bot.prototype.decide=function(V){const before=this.choice;D0.call(this,V);if(!live()||!this.opts||!V.D)return;const O=this.opts,dead=deadBall();quiet(()=>{
 add('weighings');add(dead?'weigh dead':'weigh live');push('options offered',O.length);const top=O[0];add('top '+top.k);add('doing '+(this.choice?this.choice.k:'none'));
 if(dead)return;add(V.dRim<12?'weigh live, rim within 12 m':'weigh live, further out');if(V.dRim<12)add('near: doing '+this.choice.k);
 const sh=O.find(o=>o.k==='shoot'),dr=O.find(o=>o.k==='drive'),at=O.find(o=>o.k==='attack'),ps=O.filter(o=>o.k==='pass');
 const best=m=>O.map(o=>({o,s:m(o)})).sort((a,b)=>b.s-a.s)[0].o;const flip=(n,applies,m)=>{if(!applies)return;add(n+': applied');const b=best(m);if(b.k!==top.k||b.to!==top.to){add(n+': decides');add(n+': '+top.k+' instead of '+b.k)}};
 if(sh){const clock=rules.shot,settled=V.speed<K.moveSpeed||V.dRim<P.layupRange?1:K.moveShot,lt=!V.three&&V.dRim>K.longTwoDist&&clock>K.longTwoClock?K.longTwo:1,sm=sh.f.smothered,fit=sh.f.plan,ur=sh.f.clock;
  const val=(a,b,c,d)=>sh.f.ep*a*b*c*d*(1-sh.f.block)+ur*c-K.blockLoss*sh.f.block;if(Math.abs(val(settled,fit,sm,lt)-sh.s)>1e-6)add('CHECK shoot formula off');
  const alt=v=>o=>o===sh?v:o.s;
  flip('shot on the move x0.6',settled<1,alt(val(1,fit,sm,lt)));flip('man within 0.75 m x0.35',sm<1,alt(val(settled,fit,1,lt)));flip('long two x0.8',lt<1,alt(val(settled,fit,sm,1)));
  flip('plan bonus or fine',fit!==1,alt(val(settled,1,sm,lt)));flip('clock bonus',ur>0,o=>o===sh?sh.s-ur*sm:o.s)}
 if(dr){flip('drive bonuses (0.45 under way, 0.35 planned)',dr.f.commit||dr.f.plan,o=>o===dr?dr.s-dr.f.commit-dr.f.plan:o.s);
  if(V.dRim<12){add('drive weighed inside 12 m');if(V.near>P.layupRange){add('straight line shut');if(simTime-(this._v||0)>0.5){this._v=simTime;add('shut: other ways looked at');const d=viaOpen(this,V);if(d)add('shut: a way round was open')}}}}
 flip('pass -0.6 under 12 s',ps.length&&ps[0].f.late,o=>o.k==='pass'?o.s-o.f.late:o.s);flip('pass flat 0.75 (taken to 0.5)',ps.length,o=>o.k==='pass'?o.s-0.25:o.s);flip('pass flat 0.75 (taken to 1.0)',ps.length,o=>o.k==='pass'?o.s+0.25:o.s);
 if(at){push('attack score',at.s);flip('attack flat value (minus 0.2)',true,o=>o===at?o.s-0.2:o.s);flip('attack flat value (plus 0.2)',true,o=>o===at?o.s+0.2:o.s)}
 if(this.choice!==before&&this.choice&&before&&this.choice.k!==before.k)add('changed to '+this.choice.k);
 if(this.choice&&this.choice!==top&&this.choice.k!==top.k)add('not doing the top (hysteresis or decision time)');
 if(!dr&&!dead)add('no drive offered')})};
const PP=Bot.prototype.pickPlan;Bot.prototype.pickPlan=function(){const r=PP.call(this);add('plan drawn: '+r);return r};
const PS=Bot.prototype.pickSpot;Bot.prototype.pickSpot=function(V,k){const sp=PS.call(this,V,k);if(live()&&V.D&&k==='attack')quiet(()=>{add('spot picks');const me=this.runner(),val=q=>{const d=Math.hypot(q.x-V.H.x,q.z-V.H.z);return this.shotValue(d,isThreeSpot(q,V.H),this.iq.contest(this.contestThere(V,q,icArrive(me,q.x,q.z)))).ep};
  const d0=Math.hypot(sp.x-V.p.x,sp.z-V.p.z),v0=val(sp);push('spot: his walk (m)',d0);push('spot: worth picked',v0);const rd=Math.hypot(sp.x-V.H.x,sp.z-V.H.z);add('spot band '+(rd<3.4?'<3.4':rd<6?'3.4-6.0':rd<7?'6.0-7.0':rd<7.5?'7.0-7.5':'>7.5'));
  let b=null;for(let a=0;a<24;a++)for(const r of [1,2,3,4.5,6]){if(r>Math.max(1,d0))continue;const q={x:V.p.x+Math.cos(a*Math.PI/12)*r,z:V.p.z+Math.sin(a*Math.PI/12)*r};if(isOut(q.x,q.z,0.6))continue;const v=val(q);if(!b||v>b.v)b={v,q}}
  if(b&&d0<=6&&V.dRim<12){add('spot: short walks (6 m or less)');push('spot: best within the same walk',b.v);push('spot: worth picked, short walks',v0);if(b.v>v0+0.1)add('spot: a better one by 0.1 was no further');const bd=Math.hypot(b.q.x-V.H.x,b.q.z-V.H.z);if(b.v>v0+0.1)add('spot: the better one lay '+(bd<3.4?'<3.4':bd<6?'3.4-6.0':bd<7?'6.0-7.0':bd<7.5?'7.0-7.5':'>7.5'))}});return sp};
const A0=Bot.prototype.act;Bot.prototype.act=function(V){const o=A0.call(this,V);if(live()){add('pads');if(o.rs&&(o.rs.x||o.rs.y&&o.rs.y<1))add('pads: a right-stick dribble move');if(o.bounce)add('pads: bounce pass');if(o.jump)add('pads: jump');if(o.protect)add('pads: protect');const m=Math.hypot(o.x,o.y);if(ctl.state==='dribble'&&m<0.2&&!o.pass&&!o.lob&&!(o.rs&&o.rs.m))add('pads: dribble standing still');if(ctl.state==='dribble')add('pads dribbling')}return o};
each=()=>{const st=ctl.state,hand=st==='held'||st==='dribble';
 if(live()&&st==='held'&&ctl.caught&&(wasState!=='held'||wasAtt!==CTX.att))caughtAt={t:simTime,p:CTX.att,v:Math.hypot(pl.vx,pl.vz)};
 if(caughtAt&&(st!=='held'||ctl.pending||CTX.att!==caughtAt.p)){const w=simTime-caughtAt.t,k=ctl.pending?(ctl.pending.kind==='shot'?'shot':'pass'):pl.finGather?'finish':st==='dribble'?'dribble':'lost';add('catch then '+k);push('catch: s before '+k,w);if(w<0.3)add('catch: over in 0.3 s');add('catches');caughtAt=null}
 wasState=st;wasAtt=CTX.att;
 const pd=ctl.pending;if(pd&&pd!==lastPend&&pd.kind==='shot'&&rules.phase==='live'){quiet(()=>{const k=pd.finish||'jumper';add('shot '+k);push('release speed '+k,Math.hypot(pl.vx,pl.vz));
   const me=CTX.att,b=me.bot,foes=players.filter(q=>q.team!==me.team&&playerOn(q)).map(q=>({q,t:fivePos(q)})),H=attacks(me.team);
   if(b&&foes.length){let open=0,bv=0;for(const q of players){if(q===me||q.team!==me.team||!fiveCanBind(q))continue;const m=fivePos(q),g=fivePos(guardOf(q));const R=fivePassRead(q,foes,b.iq.laneMargin());if(!R.why){open++;bv=Math.max(bv,fiveShotOf(q,m,H,Math.hypot(g.x-m.x,g.z-m.z)))}}
    if(pd.finish){add('finishes');let near=9;for(const f of foes){const fp=fivePos(f.q),a=playerBody.translation();near=Math.min(near,Math.hypot(fp.x-a.x,fp.z-a.z))}if(near<1.2){add('finish with a man within 1.2 m');if(open){add('... and a team-mate a pass reaches');if(bv>1)add('... whose open shot is worth over 1 point')}}}}})}
 lastPend=pd;
 if(hand&&live()){add('ball steps');if(typeof def.posting!=='undefined'&&def.posting)add('posting steps')}};
end=()=>{C.read=JSON.parse(JSON.stringify(FIVE.read));for(const l of window.__log.lines()){const m=l.match(/MOVE +(\S[^(]*) \((.*?)(?: for| \d)/);if(/^ *[\d.]+s MOVE/.test(l)&&m)add('move '+m[1].trim()+(l.includes('flick')?' [chosen]':' [automatic]'))}};
```

</details>
