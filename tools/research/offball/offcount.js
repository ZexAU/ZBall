// offcount.js (I10): play headless games in a fresh copy of the game and count what happens OFF THE BALL.
// Reads the game, changes nothing in it except the switches named on the command line.
// usage: node offcount.js <game folder> <team size 2|5> <seed,seed,...> <minutes> [fouls 0|1] [out.json]
// Prints one JSON summary; writes per-game detail to out.json if given.
//
// What it counts, and from where:
//   choices   new decisions of bots off the ball, from the game's own CHOICE log lines (side 'off' = attacker without the ball,
//             'def' = defender not on the ball; the kind is the option that won: move, cut, come, call, stay, rest, crash, back;
//             guard, help, switch, rim, back, box ...)
//   calls     CALL lines (a man calls for the ball)
//   switches  OD.n (src/offdef.js: trades of men made this game)
//   boxouts   CONTACT "boxes out" lines (src/contact.js)
//   fouls     FOUL lines that end in a call, by kind, and RULES free-throw lines (only with fouls on)
//   spacing   every 0.1 s of live play in the front court with the ball in a man's hands: mean distance between the attackers,
//             nearest team-mate, nearest defender to each attacker without the ball, men in the paint
//   fatigue   every 0.1 s: each player's bar; per game, each player's lowest bar, time under half a bar, stacked deep drains
//   shots     every shot with the shooter's bar at the release (wrapping statsShotStart), contest, made, game clock
const path = require('path');
const fs = require('fs');
const ROOT = path.resolve(process.argv[2]);
const { createContext } = require(path.join(ROOT, 'sim/context'));
const N = +(process.argv[3] || 5), seeds = String(process.argv[4] || '1').split(',').map(Number), MIN = +(process.argv[5] || 4), FOULS = +(process.argv[6] || 0), OUT = process.argv[7];

const GAME = `(()=>{
  const N=${N}, FOULS=${FOULS};
  if (N===5) { P.fiveOn=1; P.foulsOn=!!FOULS; fiveWatch(); } else { P.rulesMode='full'; teamSizeSet(2); if(!P.defOn) defSetOn(true,true); watchSet(true,true); P.foulsOn=!!FOULS; }
  __reseed();
  // the shooter's bar at the release: wrap the stats hook (global function), read only
  const _ss = statsShotStart;
  statsShotStart = function(from, aim, kind){ _ss(from, aim, kind); if (STATS.cur){ const p=players.find(q=>q.id===STATS.cur.player); STATS.cur.bar = p&&p.fat? +p.fat.s.toFixed(3) : null; STATS.cur.cap = p&&p.fat? +p.fat.c.toFixed(3):null; } };
  const D=window.__demo, pad={x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}};
  const sp={n:0, pair:0, near:0, open:0, openN:0, paint:0, under2:0, under2N:0};
  const fat={}; const under={}; const spd={offOn:0,offOff:0,defOn:0,defOff:0,nOffOn:0,nOffOff:0,nDefOn:0,nDefOff:0}; let lastPos=null; const T=${MIN}*60*2.5;
  while(rules.phase!=='over' && simTime<T){
    D.play(12,pad);
    { const now={}; for(const p of players){ if(!playerOn(p)) continue; const q=fivePos(p); now[p.id]={x:q.x,z:q.z}; }
      if(lastPos && rules.phase==='live' && !rules.inbound){ for(const p of players){ const a=lastPos[p.id], b=now[p.id]; if(!a||!b) continue; const v=Math.hypot(b.x-a.x,b.z-a.z)/0.1; if(v>12) continue; const off=p.team===roles.pl, onBall=p===CTX.att||p===CTX.dfn; const k=(off?'off':'def')+(onBall?'On':'Off'); spd[k]+=v; spd['n'+k[0].toUpperCase()+k.slice(1)]++; } }
      lastPos=now; }
    for(const p of players){ if(!playerOn(p)||!p.fat) continue; const f=fat[p.id]||(fat[p.id]={min:1,sum:0,n:0,under:0,team:p.team}); f.min=Math.min(f.min,p.fat.s); f.sum+=p.fat.s; f.n++; if(p.fat.s<0.5) f.under+=0.1; f.stacked=p.fat.stacked; f.cap=p.fat.c; f.sprintT=p.fat.sprintT; }
    if(rules.phase!=='live' || rules.inbound || !(ctl.state==='held'||ctl.state==='dribble')) continue;
    const H=attacks(roles.pl), b=ballBody.translation(); if(Math.sign(b.x)!==Math.sign(H.x)) continue;   // front court only
    const A=players.filter(p=>playerOn(p)&&p.team===roles.pl), Dd=players.filter(p=>playerOn(p)&&p.team!==roles.pl);
    if(A.length<2) continue;
    const pos=A.map(p=>fivePos(p)); let s=0,c=0; for(let i=0;i<pos.length;i++)for(let j=i+1;j<pos.length;j++){s+=Math.hypot(pos[i].x-pos[j].x,pos[i].z-pos[j].z);c++;}
    sp.pair+=s/c; let nn=0; for(let i=0;i<pos.length;i++){let m=99;for(let j=0;j<pos.length;j++)if(i!==j)m=Math.min(m,Math.hypot(pos[i].x-pos[j].x,pos[i].z-pos[j].z));nn+=m;} sp.near+=nn/pos.length;
    for(const p of A){ if(p===CTX.att) continue; const q=fivePos(p); let m=99; for(const d of Dd){const t=fivePos(d); m=Math.min(m,Math.hypot(q.x-t.x,q.z-t.z));} sp.open+=m; sp.openN++; if(m>2){sp.under2++;} sp.under2N++; }
    let paint=0; for(const q of pos){ if(Math.abs(q.x-H.x)<5.8 && Math.abs(q.z-H.z)<2.45) paint++; } sp.paint+=paint;
    sp.n++;
  }
  const L=__log.lines();
  return JSON.stringify({ spd, t:simTime, phase:rules.phase, box:rules.box, sw:(typeof OD!=='undefined'?OD.n:null), sp, fat,
    shots: STATS.all.map(s=>({kind:s.kind,team:s.team,player:s.player,made:s.made,contest:s.contest,defDist:s.defDist,bar:s.bar,cap:s.cap,game:s.game,clock:s.clock,ft:s.ft,zone:s.zone,p:s.p})),
    L: L.filter(l=>/ CHOICE | CALL | FOUL | RULES | FATIGUE /.test(l) || /boxes out/.test(l)) });
})()`;

(async () => {
  const all = [];
  for (const seed of seeds) {
    const t0 = Date.now();
    const settings = { mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: MIN };
    if (N === 5) settings.fiveOn = 1;
    const g = await createContext({ seed, logMax: 2e6, settings });
    const r = JSON.parse(g.run(GAME));
    r.seed = seed; r.wall = (Date.now() - t0) / 1000;
    all.push(r);
    process.stderr.write(`seed ${seed}: sim ${r.t.toFixed(0)} s, phase ${r.phase}, wall ${r.wall.toFixed(0)} s\n`);
  }
  const S = { games: all.length, teamSize: N, minutes: MIN, fouls: FOULS, seeds };
  const count = (re, key) => { const o = {}; for (const r of all) for (const l of r.L) { const m = l.match(re); if (m) { const k = key(m); o[k] = (o[k] || 0) + 1; } } return o; };
  // CHOICE <id> <side> <kind> ...  (src/bot.js sayChoice)
  S.choicesOff = count(/ CHOICE\s+\S+\s+off\s+(\S+)/, m => m[1]);
  S.choicesDef = count(/ CHOICE\s+\S+\s+def\s+(\S+)/, m => m[1]);
  S.calls = all.reduce((a, r) => a + r.L.filter(l => / CALL /.test(l)).length, 0);
  S.switchesMade = all.map(r => r.sw);
  S.boxouts = all.reduce((a, r) => a + r.L.filter(l => /boxes out/.test(l)).length, 0);
  S.foulCalls = count(/ FOUL .*: ([A-Z][A-Z -]+(FOUL|CHARGE|REACH-IN))/, m => m[1].trim());
  S.foulNoCall = count(/ FOUL .*(incidental, no call|a legal bump, no call|verticality)/, m => m[1]);
  S.ftLines = all.reduce((a, r) => a + r.L.filter(l => / RULES .*[Ff]ree throw/.test(l)).length, 0);
  S.fatigueStacked = all.reduce((a, r) => a + r.L.filter(l => / FATIGUE .*(stack|maximum)/i.test(l) && !/back to full/.test(l)).length, 0);
  const box = all.map(r => ({ seed: r.seed, home: r.box && r.box.home, away: r.box && r.box.away }));
  S.box = box.map(b => ({ seed: b.seed, pts: [b.home && b.home.pts, b.away && b.away.pts], poss: [b.home && b.home.poss, b.away && b.away.poss], fta: [b.home && b.home.fta, b.away && b.away.fta], ftm: [b.home && b.home.ftm, b.away && b.away.ftm], fouls: [b.home && b.home.fouls, b.away && b.away.fouls] }));
  // spacing
  const sp = all.reduce((a, r) => { for (const k in r.sp) a[k] = (a[k] || 0) + r.sp[k]; return a; }, {});
  S.spacing = { samples: sp.n, meanPairDist_m: +(sp.pair / sp.n).toFixed(2), meanNearestMate_m: +(sp.near / sp.n).toFixed(2), meanNearestDefToOffBall_m: +(sp.open / sp.openN).toFixed(2), shareOffBallOver2mOpen: +(sp.under2 / sp.under2N).toFixed(3), meanAttackersInPaint: +(sp.paint / sp.n).toFixed(2) };
  // fatigue
  const F = []; for (const r of all) for (const id in r.fat) F.push(r.fat[id]);
  const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
  S.fatigue = { players: F.length, meanBar: +mean(F.map(f => f.sum / f.n)).toFixed(3), meanLowest: +mean(F.map(f => f.min)).toFixed(3), lowest: +Math.min(...F.map(f => f.min)).toFixed(3), meanSecondsUnderHalf: +mean(F.map(f => f.under)).toFixed(1), stackedTotal: F.reduce((a, f) => a + (f.stacked || 0), 0), meanMaxAtEnd: +mean(F.map(f => f.cap)).toFixed(3), meanSprintSeconds: +mean(F.map(f => f.sprintT || 0)).toFixed(1) };
  // shots by bar and by half
  const sh = []; for (const r of all) for (const s of r.shots) sh.push(s);
  const fg = sh.filter(s => !s.ft);
  const grp = (f) => { const a = fg.filter(f); return { n: a.length, made: a.filter(s => s.made).length, pct: a.length ? +(a.filter(s => s.made).length / a.length).toFixed(3) : null, meanBar: +mean(a.map(s => s.bar).filter(x => x != null)).toFixed(3) }; };
  const g0 = MIN * 60;
  S.shots = { all: grp(() => true), barUnderHalf: grp(s => s.bar != null && s.bar < 0.5), barOverHalf: grp(s => s.bar != null && s.bar >= 0.5), firstHalfOfGame: grp(s => s.game != null && s.game > g0 / 2), secondHalfOfGame: grp(s => s.game != null && s.game <= g0 / 2), lastQuarterOfGame: grp(s => s.game != null && s.game <= g0 / 4) };
  const ft = sh.filter(s => s.ft); S.freeThrows = { n: ft.length, made: ft.filter(s => s.made).length };
  { const z=all.reduce((a,r)=>{for(const k in r.spd)a[k]=(a[k]||0)+r.spd[k];return a},{}); S.meanSpeed_mps={ballHandler:+(z.offOn/z.nOffOn).toFixed(2),attackersOffBall:+(z.offOff/z.nOffOff).toFixed(2),onBallDefender:+(z.defOn/z.nDefOn).toFixed(2),defendersOffBall:+(z.defOff/z.nDefOff).toFixed(2)}; }
  S.wallSecondsPerGame = +mean(all.map(r => r.wall)).toFixed(0);
  console.log(JSON.stringify(S, null, 1));
  if (OUT) fs.writeFileSync(OUT, JSON.stringify({ S, games: all.map(r => ({ seed: r.seed, box: r.box, sw: r.sw, sp: r.sp, fat: r.fat, shots: r.shots, foulLines: r.L.filter(l => / FOUL /.test(l)) })) }, null, 1));
})();
