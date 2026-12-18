# S2: Where do we still script them? The men without the ball

**For CJ**

1. The four without the ball are the freest part of the game: any point on the floor, scored from what they can see. What limits them is what a point can be worth, and every one of those worths is a number we typed in.
2. Nobody jumps for a rebound. In two games, 27 missed shots came off the rim to somebody's hands and no one left the floor for one. Most of the men on the floor cannot: the game gives them no jump and no raised hands.
3. When a shot goes up, a man without the ball has two choices, go to the rim or run back. He picks "run back" 9 times out of 10. He can never drift out for the kick-out.
4. One man a team goes for a loose ball, always. In 8 of 38 loose balls one side had two men who could both have been there before any opponent (2 of 21 with other builds).
5. No screens, and nothing in the scores can ever find one: standing close to a team-mate only costs him.

Detail for the Mediator below.

## How this was done

- Read: `offball.js`, `five.js`, `teammate.js`, `intercept.js`, `reach.js` (its drawing part, lines 175 to 220, only skimmed), the restart and throw-in parts of `rules.js` and `bot.js`, and where they led: `help.js` (grabs and jumps), `contact.js` (box-outs), `fatigue.js` (the sprint choice), the settings in `tuning.js`.
- Counted: 5v5, seeds **900201 and 900202**, average builds, IQ 100, `explore` 0, as in S1; default builds in brackets. Same player of games (`h.js`, in S1-ball.md), hook `s2.js` at the end. The game log of seed 900201 with the hook was the same, byte for byte, as with S1's.
- "Thought over again": one think in four was run a second time from the same random draws with one number changed, and put back. A different choice = another kind, or a place more than 2 m away.
- Kinds as in S1.

## The ten that shut out the most, counted

| # | What | Where | Kind | Counted (default builds in brackets) |
|---|---|---|---|---|
| 1 | Only the man bound to the ball and the man guarding the ball can jump for a rebound; as bots only the first ever asks to. The man off the ball has hands but no jump; the helper and the six others have neither | `teammate.js:117`; `five.js:60`, `216`; `help.js:170`, `213`; `reach.js:105`; `bot.js:957-962` | LIST | 27 rebounds off the rim into hands: **0 jumps** (24, 2). In 8 the ball was within a jump of a man who may not jump (8); in 4 over 2.3 m and inside the standing reach of a helper or spot man who may not lift his hands (6) |
| 2 | A shot is up: crash or back, nothing else | `offball.js:44-49` | LIST | First thought after each shot: back **316**, crash 44 (330, 40) |
| 3 | One man a team for a loose ball | `five.js:234-250`; `bot.js:368` | LIST | 48 loose balls, 38 both sides could reach. In **8** one side had two men sooner than any opponent; in 13 a second man was within 0.3 s of the first (21 reachable: 2, 5) |
| 4 | A place within 4.5 m of a team-mate costs up to 1.5 points | `offball.js:66-68`; `tuning.js:434-435` | WORTH | Without it another choice in 571 of 2,438, **23%** (555 of 2,367). Places chosen within 1.5 m of a team-mate: 188 of 9,750, 2% |
| 5 | A place a pass cannot reach now keeps only 0.35 of its shot | `offball.js:55`, `68-69`; `tuning.js:428` | WORTH | At full worth another choice in 953 of 2,438, **39%** (905) |
| 6 | The way there costs 0.15 a second, and 24 random places are looked at | `offball.js:57-61`, `68`; `tuning.js:426`, `436` | WORTH, LIST | No cost: 431, 18% (394). 240 places: 640, 26% (682), part of which is only other draws |
| 7 | A place counts as if he stood there when the ball comes | `offball.js:52`, `73` (speed 0, 0) | LIST | All 9,750 thinks: a catch on the run is never what a place is worth. 495 thinks were a cut |
| 8 | From the moment the pass leaves he runs on in his line at his speed | `teammate.js:16`, `61-76` | LIST, GATE | 392 passes, 209 to a man moving over 1 m/s. In **42** of 355 he could have met the ball at least 0.15 s sooner (44 of 345); on the middle pass, no gain |
| 9 | A throw-in: three kinds of pass, 1.8 to 14 m | `bot.js:670-671`; `rules.js:262` | GATE, LIST | 130: 128 chest, 2 bounce, 0 lob (130: 129, 1, 0). A man past 14 m with nobody within 4 m: 1 (2) |
| 10 | He keeps the place he is going to for 0.2 | `offball.js:68`; `tuning.js:437` | WORTH | Without it another choice in 1,336, 55% (1,212), mostly because each think draws new places |

Notes:
- Row 1 counts from the first touch of the rim or board to the hands, so air balls are out. In both sets more than half of the rebounds went to the man who had been guarding the ball (15 of 27; 17 of 24).
- Row 6 and row 10 measure how easily he changes his mind, not how much better the other place was.

**The first seconds after the ball changes hands.** 63 changes in live play (51). In 41 the ball was over 14 m from the rim and still his side's 2 s later (31). The four others gained 6.5 m towards it in the middle case; 56 of 164 gained under 2 m (41 of 124). At the change somebody was already ahead of every defender in 3 of 63 (2 of 51), 2 s later in 20 of 41 (15 of 31). The scores that send them are the ordinary ones: nothing is about a break as such except that everybody may sprint (`fatigue.js:62`).

## Every place

Files are in `src/`.

### Attackers without the ball, 5v5

| Where | What it does, in plain words | Kind | What he can never do because of it | Bites |
|---|---|---|---|---|
| `offball.js:57-61` | 24 places: a quarter anywhere, a quarter in the attacking half, a quarter round him, a quarter round the ball | LIST (open) | Nothing for good; may miss the one good spot | 26%, above |
| `offball.js:62-70` | A place is worth his shot there, the handler's need, room, spacing, the walk | WORTH | Want a place for what it does for **another** man: a screen, a clear-out, pulling the helper away | Every think |
| `offball.js:21-26` | His guard will follow him, rim side, a step late | WORTH | See that his own man has fallen asleep or will switch | Every place |
| `offball.js:32-36` | What "the handler needs him" is made of: 0.7 dead ball, 0.3 pressed, 0.3 the count | WORTH | - | Without it 92 of 2,438, 4% |
| `offball.js:68` | Room counts up to 3 m | WORTH | Prefer 5 m to 3 | Without it 145, 6% |
| `offball.js:75` | Names only | - | - | Not a limit |
| `offball.js:77-80` | Beside a place: stay, rest, call | LIST | Hand-off, set a screen, post up and seal | 13,147 thinks: move 5,216, stay 4,526, back 983, come 824, rest 748, cut 495, call 243, crash 112 |
| `offball.js:80` | May call again after 2.5 s | GATE | - | 243 calls |
| `offball.js:105` | Thinks each 0.4 s | GATE (near BODY) | React in between | All |
| `offball.js:106` | Sprints only for a cut, coming to the ball, crash or back | GATE | Sprint into a corner for a three | Not counted |
| `offball.js:48` | Crashes to 1.6 m from the rim on his own side | LIST | Go where the ball will come down | 112 thinks |
| `offball.js:49` | Back: 2 m past half court | LIST | Pick up a man, stop the ball | 983 thinks |
| `teammate.js:87`, `333` | While his side has a throw-in, the first receiver leaves this and uses the throw-in list (next table) | GATE | - | 130 throw-ins |

### Rebounds and loose balls

| Where | What it does | Kind | What he can never do because of it | Bites |
|---|---|---|---|---|
| `bot.js:300-312` | The shooter: dice (35% or what the shot's length says) decide crash or back, once | GATE, LIST | Change his mind when the shot is short | 33 crash, 52 back |
| `bot.js:305`, `314` | He waits a reaction and a decision time first | BODY, IQ | - | 85 |
| `bot.js:309` | Crashes to 0.4 of the shot's length, 1.5 to 3.5 m out, weak side | WORTH, IQ | Read this shot's real bounce | 33 |
| `bot.js:360-361` | Jumps only when the ball will be within 0.65 m in 0.3 s, over his reach and inside his jump | GATE | Go up early, tip it, jump sideways for it | 0 jumps (2) |
| `bot.js:957-962` | The bot guarding the ball asks to jump only at a shot | LIST | Jump for a defensive rebound | 0 |
| `five.js:216`, `help.js:303-309` | Others take a ball within 0.55 m and under 2.3 m | LIST | Reach over anybody | 8 and 4, above |
| `five.js:233` | No chase while a shot is on its way | GATE | Leave early for a miss | Every shot |
| `five.js:239`, `247` | The chaser is whoever the look-ahead says, kept unless 0.1 s is gained | GATE | Two to the ball, one to box his man | 48 |
| `five.js:240` | While a pass is in the air its receiver is the only chaser of his side | LIST | A team-mate saves a bad pass | 392 |
| `intercept.js:125`; `tuning.js:370` | Lets it go if an opponent is 0.35 s sooner | GATE | Dive and make it a fight | Not counted |
| `intercept.js:58-59` | No prediction once the ball is at the rim | IQ/BODY | Read the bounce off the iron | 27 |
| `reach.js:236-251` | A jump leans toward the ball, by rating | BODY | - | - |
| `rules.js:501-512` | The man guarding the ball picks it up within 0.75 m; others 0.55 to 0.65 | BODY by role, not by build | Same man, other reach when his role changes | 15 of 27 rebounds were his |

### Throw-ins

| Where | What it does | Kind | What he can never do because of it | Bites |
|---|---|---|---|---|
| `rules.js:400-405` | The nearest man takes it, always | LIST | Let the best passer do it, send the big man up | 130 |
| `bot.js:670` | Receivers between 1.8 and 14 m | GATE | A full-court pass to a man alone | 1 (2) |
| `bot.js:671`, `681` | Chest, lob, bounce; 5v5 in play has no bounce | LIST | Baseball pass | 130 |
| `bot.js:673`, `676-677` | Safe = the nearest defender misses by 0.12 s, falling to 0 at 4 s | WORTH, GATE | Judge what the pass is good for, not only whether it arrives | Asked 0.09 s in the middle case; held 1.1 s |
| `bot.js:673` | Safety counts up to 0.6 s, then nearer is better | WORTH | Prefer the man up the floor | 130 |
| `bot.js:685-688` | Along the end line he looks 1.2 and 2.4 m each way | LIST | Run the whole line | 77 |
| `rules.js:262` | No pass to a team-mate behind the line (real rules allow it after a basket) | LIST | That play | 77 |
| `teammate.js:334-346` | The first receiver: 36 set places round him, scored by a clear line and room | LIST, WORTH | Start far off and run to it; use a team-mate | 130 |
| `teammate.js:305-311`, `bot.js:293` | Out of bounds: back in first | RULE | - | - |
| `rules.js:276-324`, `343` | 1 m, 5 s, stay behind the line | RULE | - | - |

### Catching

| Where | What it does | Kind | What he can never do because of it | Bites |
|---|---|---|---|---|
| `teammate.js:11-16` | Three ways to take a pass exist (continue, ease, set); a bot always continues | LIST | Stop behind the arc for the catch, come to meet it | 392 |
| `teammate.js:61-76` | He follows the line exactly | GATE | Step round a defender to the ball | 209 |
| `teammate.js:132` | Catches within 0.65 m under 2.3 m, or by hands above | BODY | - | - |

### Wanted limits, not findings

BODY: own top speed, acceleration, capsule contact, the arm's reach. RULE: the throw-in's 5 s and 1 m, who may touch the ball after a basket. IQ: `spotNoise`, `laneMargin`, `anticipation`, `flightRead`, `reboundPosition`.

## 2v2 and 1v1, where they differ (read, not counted)

- **2v2 off the ball is a list:** 12 set places round the basket (six on the arc at 7.3 m, four at 4.6 m, two cuts) (`teammate.js:271-282`), with typed worths (arc 0.25, mid 0.1, cut 0.9), looked at each 0.5 s. A cut exists only if the handler is over 3.5 m out and the helper is further from the rim than the cut plus 1.2 m (`294`). LIST, WORTH and GATE.
- If none is within a pass, 48 set places near him and the ball (`314-329`).
- He has no crash and no back: with a shot up he goes on picking spots (`348-374`).
- In 2v2 nobody but the two on the ball chases a loose ball (`intercept.js:133-136`).
- 1v1 has nobody without the ball; the shooter's dice (`bot.js:303`) and the jump test are the same, and a throw-in is walked in (`bot.js:640`).
- After he passes, a 1v1-with-team-mate or practice bot cuts for 2.5 s and calls (`bot.js:269-285`); 2v2 and 5v5 never get there.

## Five plays from real basketball that cannot happen today

1. **Ball screen, pick and roll.** `offball.js:66-70`: a place is worth his own shot, less being near a team-mate. Standing in a defender's way is worth nothing, and the handler has no "use it" (`bot.js:780`). Bodies do block: a man happened to stand in front of another man's defender in 0.4% of steps.
2. **Put-back: the weak-side man goes up over everybody and tips it in.** `teammate.js:117`, `five.js:60`: the jump is always "no" for a bot without the ball. A tip does not exist: a ball he reaches is caught (`reach.js:134`).
3. **Shot goes up, he slides to the corner, gets the long rebound thrown back out to him for three.** `offball.js:44-49`.
4. **Two men after one loose ball, one dives, one picks it up.** `five.js:234-250`.
5. **Back cut with the pass already in the air to where he will be.** `offball.js:52` reads the pass to a man standing there; `five.js:123` and `teammate.js:16` lead only a man who keeps his present line. He can be hit if he is already running straight; nobody throws it to make him go.

## Not checked

- Which of the typed worths are wrong: only how often they decide.
- 2v2 and 1v1 were read, not played.
- The half court modes' first seconds after a change.
- `rules.js` fouls part was read; fouls are off.

## The script

`node h.js s2.js 900201,900202 average` (`h.js` is in S1-ball.md).

<details><summary>s2.js</summary>

```js
// the men without the ball. offThink (src/offball.js) is thought over again, from the same random draws, with one number changed, and put back
const CF={'team-mates too near (offSpace 0)':{offSpace:0},'the way there (offWalk 0)':{offWalk:0},'shut places at full worth (offShut 1)':{offShut:1},'handler needs him (offNeed 0)':{offNeed:0},'keeps his mind (offKeep 0)':{offKeep:0},'room (offRoom 0)':{offRoom:0},'240 places instead of 24':{offPoints:240}};
const OT=offThink;let nT=0;const mute=f=>{const a=window.__log.add,r=Math.random;window.__log.add=()=>{};try{return f()}finally{window.__log.add=a;Math.random=r}};
const lcg=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
const shotKey=()=>track&&track.t0;const crashed=new Map();
offThink=function(p){const s0={...p.offS,to:p.offS.to?{...p.offS.to}:null},same=s0.to,c0=p.f.mate.calledT,draws=[],r=Math.random;
 Math.random=()=>{const v=r();draws.push(v);return v};try{OT(p)}finally{Math.random=r}
 const real=p.offS.to,up=offUp();add('thinks');add('doing '+real.k);if(up){if(!crashed.has(p.id+shotKey())){crashed.set(p.id+shotKey(),1);add('shot up, first thought: '+real.k)}return}
 if(!live())return;add('thinks, no shot up');
 {const pals=players.filter(q=>q.team===p.team&&q!==p&&playerOn(q)),d=Math.min(...pals.map(q=>{const t=fivePos(q);return Math.hypot(t.x-real.x,t.z-real.z)}));push('place: nearest team-mate (m)',d);if(d<1.5)add('place within 1.5 m of a team-mate');
  const gp=fivePos(CTX.dfn);if(Math.hypot(gp.x-real.x,gp.z-real.z)<1)add('place within 1 m of the handler\'s guard')}
 if(nT++%4)return;add('thought over again');const keep=p.offS,kt={...p.offS};
 for(const n in CF){const was={};for(const k in CF[n]){was[k]=P[k];P[k]=CF[n][k]}
  mute(()=>{let i=0;const own=lcg(nT);Math.random=()=>i<draws.length&&!CF[n].offPoints?draws[i++]:own();p.offS={...s0,to:s0.to?{...s0.to}:null};p.f.mate.calledT=c0;OT(p)});
  const o=p.offS.to;if(o.k!==real.k||Math.hypot(o.x-real.x,o.z-real.z)>2)add('other choice with: '+n);for(const k in was)P[k]=was[k]}
 p.offS=keep;Object.assign(p.offS,kt);p.f.mate.calledT=real.k==='call'?simTime:c0};
const role=p=>p===CTX.att?'on the ball':p===CTX.dfn?'guarding the ball':p===CTX.off?'off the ball':p===CTX.help?'help':'spot';
const up=p=>p===CTX.att?!pl.grounded:p===CTX.dfn?!def.grounded:p===CTX.off?mate.jy>0:p.h.jy>0;
const reachOf=p=>{const s=bodySize(p);return 0.5*s.h+0.79*s.ws};
let reb=null,loo=null,pas=null,wasRecv=false,ch=null,poss0=null,wasUp={},thr=null,inb=null;
each=()=>{const b=ballBody.translation(),free=ctl.state==='free',hand=ctl.state==='held'||ctl.state==='dribble';
 // rebounds: from the first touch of rim or board to the hands
 if(rules.phase==='live'&&track&&track.kind==='shot'&&!track.done&&(track.rim||track.board)&&free&&!reb)reb={t:simTime,high:{},jump:{},j:{}};
 if(reb&&free&&rules.phase==='live'&&!rules.inbound){for(const p of players){const t=fivePos(p),d=Math.hypot(b.x-t.x,b.z-t.z),r=reachOf(p),ro=role(p);reb.roles=reb.roles||{};reb.roles[p.id]=ro;
   if(d<0.6&&b.y>2.3&&b.y<r)reb.high[p.id]=ro;if(d<1.0&&b.y>r&&b.y<r+0.6)reb.jump[p.id]=ro;if(up(p)&&!wasUp[p.id])reb.j[p.id]=ro}}
 if(reb&&(hand||rules.inbound||rules.phase!=='live')){if(hand&&!rules.inbound){add('rebounds taken');const w=CTX.att;add('rebound by a man who was '+((reb.roles||{})[w.id]||'?'));push('rebound: ball height (m)',b.y);if(b.y>2.3)add('rebound taken over 2.3 m');
    const H=Object.entries(reb.high).filter(x=>/help|spot/.test(x[1])).length,J=Object.entries(reb.jump).filter(x=>/help|spot|off/.test(x[1])).length;if(H)add('rebound: over 2.3 m and inside the standing reach of a help or spot man');if(J)add('rebound: inside the jump of a man who may not jump');
    for(const k in reb.j)add('rebound jump by a man '+reb.j[k])}else add('rebound not taken (basket, out)');reb=null}
 for(const p of players)wasUp[p.id]=up(p);
 // loose balls that are nobody's pass
 const L=fiveLoose()&&!mate.receiving&&!reb&&!ballInNet();
 if(L&&!loo)loo={t:simTime,done:false};
 if(L&&loo&&!loo.done&&simTime-loo.t>0.1){loo.done=true;quiet(()=>{const path=icPath();add('loose balls');for(const tm of ['home','away']){const R=players.filter(p=>p.team===tm&&playerOn(p)).map(p=>{const q=path.rimAt===null?icIntercept(fiveActor(p),path):null;return q?q.t:99}).sort((a,b)=>a-b);loo[tm]=R}
   const a=loo.home,c=loo.away;if(a[0]<99&&c[0]<99){add('loose: both teams can get there');const f=a[0]<=c[0]?[a,c]:[c,a];if(f[0][1]<f[1][0])add('loose: the first team had two men sooner than any opponent');if(Math.abs(a[0]-c[0])<0.3)add('loose: a race (within 0.3 s)');if(Math.min(a[1],c[1])-Math.min(a[0],c[0])<0.3)add('loose: a second man of one side within 0.3 s of the first')}})}
 if(loo&&!L)loo=null;
 // the receiver's run while a pass is in the air
 if(mate.receiving&&!wasRecv&&free&&live()){quiet(()=>{const path=icPath(),q=icIntercept(fiveActor(CTX.off),path),sp=Math.hypot(mate.vx,mate.vz);pas={t:simTime,p:CTX.off,q:q?q.t:null,sp};add('passes to a man');if(sp>1)add('receiver moving over 1 m/s: holds that line')})}
 if(pas&&hand){if(CTX.att===pas.p){add('passes caught');if(pas.q!=null){const g=simTime-pas.t-pas.q;push('pass: caught later than he could have met it (s)',g);if(g>0.15)add('pass: he could have met it 0.15 s sooner')}}else add('passes to a man: got by '+(CTX.att.team===pas.p.team?'a team-mate':'the other side'));pas=null}
 if(pas&&(rules.inbound||rules.phase!=='live'))pas=null;wasRecv=mate.receiving;
 // the first two seconds after the ball changes hands in play
 const ps=rules.box.home.poss+rules.box.away.poss;if(poss0===null)poss0=ps;
 if(ps!==poss0){poss0=ps;if(live()&&hand){const H=attacks(roles.pl);ch={t:simTime,tm:roles.pl,H,far:Math.hypot(b.x-H.x,b.z-H.z),at:new Map(players.filter(p=>p.team===roles.pl&&p!==CTX.att).map(p=>[p,{...fivePos(p)}]))};add('live changes of possession');
   const D=players.filter(p=>p.team!==roles.pl).map(p=>{const t=fivePos(p);return Math.hypot(t.x-H.x,t.z-H.z)}),O=[...ch.at.values()].map(t=>Math.hypot(t.x-H.x,t.z-H.z));if(Math.min(...O)<Math.min(...D))add('change: a man is already ahead of every defender')}}
 if(ch&&(roles.pl!==ch.tm||!(live())))ch=null;
 if(ch&&simTime-ch.t>=2){if(ch.far>14){add('change far from the rim, 2 s kept');let n=0;for(const [p,a] of ch.at){const t=fivePos(p),g=Math.hypot(a.x-ch.H.x,a.z-ch.H.z)-Math.hypot(t.x-ch.H.x,t.z-ch.H.z);push('change: metres up the floor in 2 s',g);if(g>8)n++;if(g<2)add('change: man gained under 2 m in 2 s');add('change: men')}
   const D=players.filter(p=>p.team!==ch.tm).map(p=>{const t=fivePos(p);return Math.hypot(t.x-ch.H.x,t.z-ch.H.z)}),O=[...ch.at.keys()].map(p=>{const t=fivePos(p);return Math.hypot(t.x-ch.H.x,t.z-ch.H.z)});if(Math.min(...O)<Math.min(...D))add('change: a man ahead of every defender after 2 s')}ch=null}
 // standing men and screens
 if(live()&&hand){for(const p of players){if(p.team!==roles.pl||p===CTX.att)continue;const v=fiveVel(p),t=fivePos(p),s=Math.hypot(v.vx||0,v.vz||0);add('off-ball man steps');if(s<0.5){add('standing under 0.5 m/s');const o=players.find(q=>q.team!==p.team&&q!==guardOf(p)&&Math.hypot(fivePos(q).x-t.x,fivePos(q).z-t.z)<0.85);if(o)add('standing in the way of another man\'s defender')}}}
 // throw-ins
 const ib=rules.inbound;if(ib&&ib.stage==='pass'&&inb!==ib){inb=ib;add('throw-ins thrown');add('throw-in from '+(ib.endLine?'the end line after a basket':'the spot'));push('throw-in: s held',ib.passT-ib.holdT);push('throw-in: s from dead ball to pass',ib.passT-ib.t);
  const p=playerBody.translation(),me=CTX.att,foes=players.filter(q=>q.team!==me.team).map(fivePos);let far=0;for(const q of players){if(q.team!==me.team||q===me)continue;const t=fivePos(q),d=Math.hypot(t.x-p.x,t.z-p.z);if(d>14&&Math.min(...foes.map(f=>Math.hypot(f.x-t.x,f.z-t.z)))>4)far++}if(far)add('throw-in: a man past 14 m with nobody within 4 m')}
};
end=()=>{for(const l of window.__log.lines()){let m;if(m=l.match(/throws it in \((\w+)\).*misses it by ([-\d.]+) s \(asked ([\d.]+)/)){add('throw-in kind '+m[1]);push('throw-in: asked margin',+m[3])}if(/5 seconds \(throw-in\)/.test(l))add('throw-in: 5 s lost')}};
```

</details>
