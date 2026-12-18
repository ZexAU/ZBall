# S3: Where do we still script them? Defence

**For CJ**

1. Only one defender counts against a shot: the man bound to the ball. If a team-mate gets there with a hand up, the shot does not feel it, and he can never block it.
2. Nothing but a body can stop a dunk once the dunker starts to gather. 40 of 122 shots were dunks and 32 went in.
3. A defender off the ball picks from six things, and nearly always stays with his man or runs back (19 times out of 20). With the man on the ball already past his guard, the others weighed it up 3,837 times and chose to help 43 times.
4. He always stands between his man and the basket. He cannot deny a pass from the front, trap, or leave early for the other end.
5. Giving defenders the whole floor (the planned change) frees where they stand. It does not free what they can do there: hands, jumps, steals and contests still belong to one or two roles.

Detail for the Mediator below.

## How this was done

- Read: `offdef.js`, `defender.js`, `pdefense.js`, `help.js`, `reach.js`, `contact.js`, the defence half of `bot.js` (878 to 964), `shotmodel.js` from line 75 (what a contest does to a shot), and M105 and M108 in `mediator/TASKS.md`. The brief places the block model in `shotmodel.js`; it is in `defender.js:426-482`.
- Counted: 5v5, seeds **900201 and 900202**, average builds, IQ 100, `explore` 0; default builds in brackets. Player of games `h.js` (in S1-ball.md), hook `s3.js` at the end. The logs of both seeds with this hook equal those with S1's hook, byte for byte.
- "Another choice": his six scores worked out again at the same moment with one number changed.
- Kinds as in S1.

## The ten that shut out the most, counted

| # | What | Where | Kind | Counted (default builds in brackets) |
|---|---|---|---|---|
| 1 | A shot's contest is read from the man bound to the ball only; so is the block | `defender.js:395-424`, `462-482` | LIST | 122 shots (127). Another defender within 1.5 m of the release in 35 (46). On jump shots and layups another man had the better contest by 0.1 or more in **10 of 82**, and it did not count (16 of 83). Blocks in both games: 2 (3) |
| 2 | From the gather on a dunk cannot be contested, blocked or poked | `finishing.js:341`, `380-391`, `451`; `defender.js:239` | LIST | **40** dunks, 32 made (44) |
| 3 | Off the ball he picks from six: guard, help, switch, rim, back, box | `offdef.js:52-91` | LIST | 20,444 thinks: guard 14,733 (72%), back 4,690 (23%), rim 828 (4%), box 150, help **43**; 38 switches (guard 74%, help 52, switches 39) |
| 4 | Help exists only when the handler is already past his guard and inside 7 m | `offdef.js:37-41`, `60`; `tuning.js:447` | GATE | In 3,837 thinks the handler was past; help was on offer in 689 and chosen in 43 (3,760, 675, 52). Offered out to 14 m: another choice in 43 (56), so the worth holds it back more than the distance |
| 5 | Guarding is one spot: on the line from his man to the rim, at most 1.8 m off, 6% toward the ball | `offdef.js:30-33`; `tuning.js:451` | LIST | Nearer the rim than his man in 79% of steps (77%), within 3 m of him in 81% (83%). With the ball over 16 m from the rim, within 3 m in **88%** (88%) |
| 6 | On the ball he stands 1.3 m off, rim side, straight in line, more with the drive | `bot.js:919-930`, `defender.js:54-58`; `tuning.js:459-460` | LIST | 70% of steps guarding so (71%), 18% protecting the rim (18%), 6% reaching (6%) |
| 7 | Only the man on the ball can poke a dribble | `defender.js:239-260` | LIST | In **24** cases the dribble was open for 0.25 s or more inside the reach of another defender, the time a poke takes (33) |
| 8 | He reaches only within 1.3 m, at a handler under 3.5 m/s, once in 3 s, and is slowed after a miss | `bot.js:887-906`; `tuning.js:338-344` | GATE | 135 reaches, 13 landed (119, 9). Turned away by the speed line 182 times, by the 3 s 53 times (171, 49) |
| 9 | Only the helper can jump at a finish, only if he is "protecting the rim"; no spot man jumps at anything | `help.js:168-179`, `213`; `five.js:60` | LIST, GATE | Jumps while a shot or finish was on or just gone: man on the ball 109, helper 7, the rest **0** (106, 11, 1) |
| 10 | A second helper is marked down: score over 1 + 3 for each man already helping, and by nearness | `offdef.js:62`, `69`; `tuning.js:448-449` | WORTH | Without the first: another choice in 380 (377); without the second: 613 (705), 3% |

Notes:
- Row 1's other contest is worked out by the game's own model (`defContestModel`) for a man standing with a hand up, or jumping if he was in the air. It was not played out.
- Row 2: the contest is still worked out for the log; `finishing.js:386-387` says it decides nothing. A body in the way still stops the dunker. Whether one ever did was not counted.
- Row 4 counts each man's own thinks. With one man beaten, four others think, and one helper would be enough, so the fair comparison is 43 against about a quarter of 3,837.
- Row 3: "back" is mostly the trip after the ball changes hands.
- Row 8: "turned away" counts the times everything else for a reach was there and that one line was not. One spell can be counted more than once if it breaks off and comes back.
- Two defenders were within 1.5 m of the handler in 7.8% of steps, 154 separate times (8.8%, 178). No choice aims at it.

## Every place

Files are in `src/`.

### Off the ball, 5v5

| Where | What it does, in plain words | Kind | What he can never do because of it | Bites |
|---|---|---|---|---|
| `offdef.js:57` | Guard: 0.5 + what his man is worth | WORTH | - | 72% |
| `offdef.js:35` | His man's worth: an open shot from there, less the further the ball | WORTH | See a cut coming; see that the handler cannot pass to him | Every think |
| `offdef.js:60-63` | Help: the handler's shot near the rim x how far past x how near he is | WORTH, GATE | Show early and go back, dig at the ball, stunt | 43 |
| `offdef.js:61` | Help stands at most 1.7 m in front of the rim | LIST | Step up and meet him at the free-throw line | 43 |
| `offdef.js:65-70` | Rim: as the ball nears, fewer team-mates between | WORTH | - | 4% |
| `offdef.js:72-73` | Back: to the rim side of his man's line | WORTH, LIST | Pick up the nearest man instead of his own | 23% |
| `offdef.js:75-84` | Switch: has to save 3 m, less size given away | WORTH | Switch because it is easy | Cost at 0: another choice in 385, 2% (461) |
| `offdef.js:49` | No switch while a shot or pass is starting, on a throw-in, or with the helper or receiver in the air | GATE | Late switch on a shooter | Not counted |
| `offdef.js:81` | 3 s before the same two trade again | GATE | - | 38 switches |
| `offdef.js:86-89` | Box out: his own man only, if he is near where the ball will land | LIST, WORTH | Box the nearest man; go for the ball instead | 150 |
| `offdef.js:94` | Keeps his choice unless another is 0.15 better | GATE | - | Without it 494, 2% (495) |
| `offdef.js:102` | Thinks each 0.2 s | GATE (near BODY) | - | All |
| `offdef.js:126`, `fatigue.js:60-66` | Sprints for anything but staying with his man | GATE | Sprint to close out on his own shooter unless over 5 m off | Not counted |
| `five.js:60`, `help.js:213` | Jumps | LIST | Row 9 | 0 |
| `help.js:8`, `303-309` | A loose ball within 0.55 m, under 2.3 m | BODY by role | Hands up for a rebound (S2) | S2 |
| `five.js:240-247` | One man a side goes at a pass or loose ball | LIST | Two in the lane | 7 of 392 passes got by the other side (16 of 381) |
| `tuning.js:335`, `handling.js:50` | Nobody on defence may take a pass in its first 0.25 s | GATE | Deflect it out of the passer's hands; jump a short pass | Every pass |

### On the ball

| Where | What it does | Kind | What he can never do because of it | Bites |
|---|---|---|---|---|
| `bot.js:928-929` | One spot: rim side, 1.3 m, 0.8 more for a 4 m/s drive, some for a poor or good shooter | LIST, WORTH (the last is IQ) | Force him to one hand or the sideline, pick up full court tight, press a man whose dribble is dead (`bot.js:878-964` never reads that) | 70% |
| `bot.js:933-939` | Run back or protect the rim, each against a guard worth of 1 | WORTH | - | 18% |
| `bot.js:922`, `contact.js:226-242`, `277-281` | Box out the nearest, or chest to the back of a man backing in | LIST | Front the post | 548 steps of posting |
| `bot.js:957-962` | Jumps once for a shot started within 2.5 m, a reaction late | GATE, BODY for the reaction | Jump late at a man he catches up with, go for a fake, jump for a rebound | 25 jump shots, 52 finishes, 32 just after |
| `bot.js:887-906` | The reach | GATE | Row 8 | Row 8 |
| `defender.js:239-260`; `tuning.js:544-547` | The poke: 0.25 s in reach lands every time, 1.5 s between | BODY, GATE | - | 42 pokes (23) |
| `pdefense.js` (all) | Arm up and hand pokes on the right stick | - | Only for a person off the ball; no bot uses it | 0 |
| `rules.js:517-527`, `bot.js:368` | A loose ball: in 5v5 the one chaser of his side | LIST | One man a side | S2 |

### What a contest is

| Where | What it does | Kind | What it shuts out |
|---|---|---|---|
| `defender.js:377-390` | Near x in front x hand height x jumping x rating x closing | BODY, with typed shares | Contest from behind: 0 past the angle |
| `defender.js:402` | A bound man who has not reacted yet counts as late | BODY | - |
| `defender.js:430-457` | The ball's path against one raised arm | BODY | A second arm; the other hand |
| `shotmodel.js:75-120` | Contest takes off the make chance and the green | BODY, typed sizes | - |

### Wanted limits, not findings

BODY: slide and backpedal speeds, plants, push and weight (`contact.js`), block timing (`defender.js:113-121`). RULE: after a basket and on throw-ins. IQ: `defLag`, `helpIn`, `helpBeaten`, `scout`, `lunge`, `noise`.

## 2v2 and 1v1, where they differ (read, not counted)

- **2v2 off the ball** is two or three things: guard spot (1), run back, protect the rim, and "help" as a hard rule: handler within 5.5 m and nearer the rim than his guard by 0.3 m (`help.js:11-24`, `241-246`). No switch, no box-out (only the man on the ball boxes, `bot.js:922`). GATE.
- 1v1 is the on-ball list above.
- Rows 1, 2, 7 and 9 hold in 2v2 too: two defenders, one of whom counts.

## M105: what would still hold them back

M105 replaces the list of six in `offdef.js` with any point on the floor, for the four off the ball. Beside that list:

**Leaving his man**
- The pairs stay: `guardOf` decides who boxes whom, who is "the guard" of an attacker in the attackers' own scores (`offball.js:21-26`, `bot.js:710`), and who becomes the man on the ball when a pass is caught (`players.js:221-233`). A man who left is still that man's guard.
- When his man catches the ball, he is at once the man on the ball, wherever he is, and then he is under `bot.js:909-964`, which M105 leaves alone.
- He moves in a crouch facing the ball unless the caller says run (`help.js:122-128`): slide and backpedal speeds. A free place needs its own "run".
- Off a sprint he is held to a jog (`help.js:127`, `fatigue.js:60-68`); the caller decides what is worth one.

**Gambling for a pass**
- 0.25 s in which no defender can touch a pass (`handling.js:50`).
- His hands stop at 2.3 m and 0.55 m unless he is bound to the ball (`help.js:8`).
- Only one man a side goes once the pass is in the air (`five.js:234-250`), and he goes only if he believes he can (`intercept.js:109-131`).
- The passer reads every defender's speed and reach before he throws, and again as he lets go (`five.js:120-153`). 7 of 392 passes were taken (16 of 381). A gamble is mostly seen.

**Trapping**
- A second man at the ball is a body only: he cannot poke (row 7), his contest does not count (row 1).
- The poke and the reach belong to the man on the ball, who M105 does not change.
- Nothing scores a dead dribble for the defence.

**Jumping at a shot**
- Spot men never jump (`five.js:60` passes "no"). The helper jumps only with `h.rimFirst` set (`help.js:170`), which `offdef.js:124` sets from the choice called "rim". If that name goes, so does his jump.
- His jump changes no shot chance: contest and block read the bound man only. What is left is his body in the ball's way (`help.js:286-300`).
- Against a dunk nobody's jump matters (row 2).

**Leaking out**
- Nothing in the code beside the list stops him standing at the far end. Once his side has the ball he becomes an attacker at once (`offball.js:104`), and everybody may sprint then (`fatigue.js:62`). Two things work against the pay-off: his guard is taken to be rim side of him wherever he goes (`offball.js:21-26`), and a chest pass always leaves at 13 m/s (`tuning.js:145`), which by plain arithmetic carries about 17 m at most (13² / 9.81, no drag). How far a pass really arrives was not measured.

M105's own "Could never produce" names the second jumper and hands up for all five. The contest and block read (row 1), the poke (row 7) and the dunk (row 2) are not named there.

## Five plays from real basketball that cannot happen today

1. **The weak-side big man comes over and blocks the layup.** `defender.js:462-482`: one arm is flown against the ball, the bound man's.
2. **A dunk blocked at the rim.** `finishing.js:451` marks the block as already settled.
3. **A trap in the corner: two men, hands in the lanes, a held ball.** `offdef.js:52-91` has no such choice and `defender.js:239` gives the second man no hands. A held ball (jump ball) is not in the game.
4. **Fronting or denying: standing between the ball and a star to keep it from him.** `offdef.js:30-33`.
5. **Leaving early for the far basket as the shot goes up.** `offdef.js:54-89`: with a shot up there is only guard, box and back, all towards his own end.

## Not checked

- Whether a contest from a second man would make better games.
- 2v2 and 1v1 were not played.
- Fouls (off by default): `fouls.js` was not read.
- How often a body alone stopped a dunk.
- How far a long pass to a leaking man really carries.

## The script

`node h.js s3.js 900201,900202 average` (`h.js` is in S1-ball.md).

<details><summary>s3.js</summary>

```js
// defence
const CF={'standing pat (odKeep 0)':{odKeep:0},'a team-mate already helps (odCrowd 0)':{odCrowd:0},'a team-mate is nearer (odNearer 0)':{odNearer:0},'switch costs 3 m (odSwitchCost 0)':{odSwitchCost:0},'size given away (odMismatch 0)':{odMismatch:0},'help only inside 7 m (odHelpIn 14)':{odHelpIn:14}};
const OTh=offDefThink;offDefThink=function(p){const was=p.od;OTh(p);if(!live()||!p.od)return;add('thinks');add('doing '+p.od.k);const past=quiet(()=>{const iq=offDefIq(p),S=offDefSeen(offDefLag(p)),H=ownRim(p.team);return offDefPast(S,H,iq)});if(past>0)add('thinks with the handler past his guard');
 quiet(()=>{const O=offDefOptions(p).sort((a,b)=>b.s-a.s);for(const o of O)add('offered '+o.k);push('options offered',O.length);const pick=(L,keep)=>{const w=was&&L.find(o=>o.k===was.k&&o.k!=='switch'),t=L[0];return w&&t!==w&&t.s<w.s+keep?w:t};const real=pick(O,P.odKeep).k;
  for(const n in CF){const sv={};for(const k in CF[n]){sv[k]=P[k];P[k]=CF[n][k]}const L=offDefOptions(p).sort((a,b)=>b.s-a.s),k2=pick(L,P.odKeep).k;for(const k in sv)P[k]=sv[k];if(k2!==real)add('other choice with: '+n)}})};
const SW=offDefSwitch;offDefSwitch=function(a,b){add('switches');return SW(a,b)};
const inAir=p=>p===CTX.dfn?!def.grounded:p.h.jy>0;
const DC=defContest;defContest=function(from,line){DC(from,line);if(!live())return;const kind=ctl.pending&&ctl.pending.finish||'jumper',bound=shotContest;quiet(()=>{add('shots '+kind);push('contest that counted, '+kind,bound);const L=line||from,H=goalFor(from.x),hx=H.x-L.x,hz=H.z-L.z,hl=Math.hypot(hx,hz)||1;let best=0,who=null,near=0;
  for(const q of players){if(q.team===CTX.att.team||q===CTX.dfn||!playerOn(q))continue;const t=fivePos(q),v=fiveVel(q),dx=from.x-t.x,dz=from.z-t.z,d=Math.hypot(dx,dz)||1e-6,lx=t.x-L.x,lz=t.z-L.z,ld=Math.hypot(lx,lz)||1e-6,ang=Math.acos(Math.max(-1,Math.min(1,(lx*hx+lz*hz)/(ld*hl))))*180/Math.PI;if(d<1.5)near++;
   const c=botAsDef(q,()=>defContestModel({d,ang,handY:(q.h.jy||0)+defReach(),relY:from.y,effort:q.h.jy>0?'jump':'stand',closing:((v.vx||0)*dx+(v.vz||0)*dz)/d})).c;if(c>best){best=c;who=q}}
  push('best contest by another man, '+kind,best);if(near)add(kind+': another defender within 1.5 m of the release');if(best>bound+0.1){add(kind+': another man had the better contest by 0.1, not counted');if(who.h.jy>0)add(kind+': ... and he was in the air')}})};
const TP=n=>players.filter(q=>q.team!==roles.pl&&playerOn(q)&&n(q));let po=null,cdw=false,wasA={},two=false;
const guardK=()=>{const b=CTX.dfn&&CTX.dfn.bot;return def.boxing?'box':def.posting?'post':b&&b.runBack?'run back':b&&b.rimFirst?'rim':b&&b.rec&&b.rec.on?'reach for the ball':simTime<(b&&b.rec?b.rec.until:-1)?'slowed after a reach':'guard'};
each=()=>{const hand=ctl.state==='held'||ctl.state==='dribble';
 const sh=ctl.pending&&ctl.pending.kind==='shot';for(const p of players){const u=p===CTX.att||p===CTX.off?false:inAir(p);if(u&&!wasA[p.id]&&p.team!==roles.pl){add('jump by '+(p===CTX.dfn?'the man guarding the ball':p===CTX.help?'the helper':'a spot man')+(sh?(ctl.pending.finish?', at a finish':', at a jump shot'):', other'))}wasA[p.id]=u}
 if(!live()||!hand)return;add('steps');add('on the ball: '+guardK());
 const H=attacks(roles.pl),a=playerBody.translation(),b=ballBody.translation(),bRim=Math.hypot(b.x-H.x,b.z-H.z);
 {const g=defBody.translation(),d=Math.hypot(g.x-a.x,g.z-a.z);if((simTime*120|0)%60===0)push('guard to handler (m)',d);if(d<1.5)add('guard within 1.5 m of the handler')}
 let n=0;for(const p of players){if(p.team===roles.pl)continue;const t=fivePos(p);if(Math.hypot(t.x-a.x,t.z-a.z)<1.5)n++;if(p===CTX.dfn)continue;add('off-ball defender steps');const m=fivePos(guardOf(p)),dm=Math.hypot(t.x-m.x,t.z-m.z),r=(q)=>Math.hypot(q.x-H.x,q.z-H.z);
  if(dm<3)add('within 3 m of his man');if(r(t)<r(m))add('nearer the rim than his man');if(bRim>16){add('ball over 16 m: defender steps');if(dm<3)add('ball over 16 m: within 3 m of his man')}
  const bm=Math.hypot(m.x-b.x,m.z-b.z);if(offSegDist(t.x,t.z,b.x,b.z,m.x,m.z)<0.5&&dm>0.5&&Math.hypot(t.x-b.x,t.z-b.z)>1&&bm>3)add('standing in the pass lane to his man');
  if(Math.sign(t.x)!==Math.sign(H.x)&&Math.sign(b.x)===Math.sign(H.x)&&Math.abs(t.x)>2&&Math.abs(b.x)>2)add('past half court while the ball is in front of his rim')}
 if(n>=2){add('two defenders within 1.5 m of the handler');if(!two)add('two on the ball: times');two=true}else two=false;
 // a dribble inside another defender's reach that only the bound guard may poke
 if(ctl.state==='dribble'&&b.y<1.6){let hit=null;for(const p of players){if(p.team===roles.pl||p===CTX.dfn)continue;const t=fivePos(p);if(Math.hypot(t.x-b.x,t.z-b.z)<=P.defPokeReach&&!pokeGuard(t.x,t.z,b).shielded)hit=p}
  if(hit){if(!po||po.p!==hit)po={p:hit,t:simTime,d:false};if(!po.d&&simTime-po.t>=P.defPokeTime){po.d=true;add('dribble 0.25 s in reach of a man who may not poke')}}else po=null}else po=null;
 {const bt=CTX.dfn.bot,t=defBody.translation(),x=bt&&bt.rec&&!bt.rec.on&&ctl.state==='dribble'&&!ctl.pending&&!pl.finGather&&def.grounded&&Math.hypot(b.x-t.x,b.z-t.z)<=P.botStealRange&&b.y<=1.4&&(t.x-a.x)*(H.x-a.x)+(t.z-a.z)*(H.z-a.z)>0&&!pokeGuard(t.x,t.z,b).shielded;const w=x&&simTime<bt.rec.cd?'a reach was there but for the 3 s wait':x&&Math.hypot(pl.vx,pl.vz)>P.botStealMaxSpeed?'a reach was there but for the 3.5 m/s limit':null;if(w&&w!==cdw)add(w);cdw=w}
};
end=()=>{for(const l of window.__log.lines()){if(/dribble out on its side/.test(l))add('reaches for the ball');if(/reach for the ball landed/.test(l))add('reaches that landed');if(/DEFEND +Poke: /.test(l))add('pokes');if(/BLOCK: /.test(l))add('blocks');if(/Steal by/.test(l))add('steals')}};
```

</details>
