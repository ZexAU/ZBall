// Films a scripted player in the real page (Chromium, the game's own camera, clock stepped by hand at 60) and lays the pictures out as a strip.  node film.js --scene start|turn|side|shot|layup|dunk|rebound|shield|wall [--man new|old] [--every 6] --out FILE.jpg
'use strict';
const { BUILD, arg } = require('./lib'), { open, launch } = require(BUILD + '/tools/page'), fs = require('fs'), { execFileSync } = require('child_process');
const REST = { x: 0, y: 0, m: 0 }, UP = { x: 0, y: 1, m: 1 };
// a pad for each moment, world directions (camera angle taken out in the page)
const S = {
  start: { secs: 2.4, pad: t => t < 0.5 ? {} : { wx: 1, wz: 0 } },
  turn: { secs: 3.6, from: 1.2, pad: t => t < 2 ? { wx: 1, wz: 0 } : { wx: -1, wz: 0 } },
  side: { secs: 3.2, from: 0.6, pad: t => ({ wx: 0, wz: Math.floor(t / 0.6) % 2 ? 1 : -1 }) },
  shot: { at: [6, 2], secs: 3.4, from: 0.9, pad: t => t < 1.2 ? { wx: 0.3, wz: -0.95 } : t < 1.62 ? { wx: 0.3, wz: -0.95, rs: UP } : t < 2.4 ? {} : { wx: 1, wz: 0 } },
  layup: { at: [5.5, 3], secs: 4, from: 1.2, hoop: 1, d: 2.6 }, dunk: { at: [5.5, 3], secs: 4, from: 1.2, hoop: 1, d: 3, sprint: true, jump: 5.6 },
  rebound: { at: [3, 0], secs: 2.6, loose: [5.5, 1.2, 1], pad: null }, shield: { secs: 3.2, from: 0.6, pad: t => t < 1 ? { wx: 1, wz: 0 } : t < 2.2 ? { wx: 1, wz: 0.2, protect: true } : { wx: -1, wz: 0 } },
  wall: { at: [12.6, 0], secs: 3, pad: t => ({ wx: 1, wz: 0 }) }
};
(async () => {
  const name = arg('--scene', 'start'), old = arg('--man', 'new') === 'old', sc = { ...S[name], ...(arg('--from') ? { from: +arg('--from') } : {}), ...(arg('--to') ? { secs: +arg('--to') } : {}) }, every = +arg('--every', 6), b = await launch(), { page, errors } = await open(b, BUILD, { freeze: true, query: '?man=new', viewport: { width: 640, height: 640 } });
  await page.evaluate(o => (0, eval)(`(() => { const o = ${JSON.stringify(o)}; window.__now = performance.now(); Object.defineProperty(performance, 'now', { value: () => window.__now, configurable: true }); window.__pad = { x: 0, y: 0, rs: { x: 0, y: 0, m: 0 } }; input.sample = () => window.__pad; for (const e of document.body.children) if (e.tagName !== 'CANVAS' && !e.querySelector('canvas')) e.style.display = 'none';
    if (o.old) nmSet(false); if (o.jump) P.jumpSpeed = o.jump; const [x, z] = o.at || [0, 0]; if (o.loose) setState('free', 'check'); if (o.old) { playerBody.setTranslation({ x, y: PLFEET, z }, true); playerBody.setNextKinematicTranslation({ x, y: PLFEET, z }); ballBody.setTranslation({ x: x + 0.3, y: 1, z }, true); } else nmReset({ x, z, yaw: 1.57, ball: !o.loose }); if (o.loose) { ballBody.setGravityScale(1, true); ballBody.setTranslation({ x: o.loose[0], y: o.loose[1], z: o.loose[2] }, true); ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true); }
    camTarget.set(x, 0, z); renderer.setPixelRatio(1); last = window.__now; acc = 0; const rr = renderer.render.bind(renderer); window.__draw = false; renderer.render = (...a) => { if (window.__draw) rr(...a); }; })()`), { old, at: sc.at, loose: sc.loose, jump: sc.jump });
  const shots = [], info = []; let ask = null; const N = Math.round(sc.secs * 60);
  for (let f = 0; f < N; f++) {
    const t = f / 60, st = await page.evaluate(() => (0, eval)('(() => { const p = playerBody.translation(), b = ballBody.translation(); return { p: [p.x, p.y, p.z], b: [b.x, b.y, b.z], st: ctl.state, pend: ctl.pending ? ctl.pending.finish || ctl.pending.kind : pl.finGather ? "gather" : "", who: nmOn() ? NM.who : "old", cam: camYaw }; })()')); let q;
    if (sc.hoop) { const dx = 12.1 - st.p[0], dz = -st.p[2], d = Math.hypot(dx, dz); if (ask === null && d < sc.d) ask = t; q = ask === null || t < ask + 0.9 ? { wx: dx / d, wz: dz / d } : { wx: -1, wz: 0 }; if (ask !== null && t < ask + 0.9) q.rs = UP; if (sc.sprint && ask !== null) q.sprint = true; }
    else if (sc.loose) { const dx = st.b[0] - st.p[0], dz = st.b[2] - st.p[2], d = Math.hypot(dx, dz) || 1; q = st.st === 'free' ? { wx: dx / d, wz: dz / d } : { wx: 0, wz: 1 }; } else q = sc.pad(t);
    const c = st.cam, x = (q.wx || 0) * Math.cos(c) - (q.wz || 0) * Math.sin(c), y = -((q.wx || 0) * Math.sin(c) + (q.wz || 0) * Math.cos(c)), take = t >= (sc.from || 0) && f % every === 0;
    const url = await page.evaluate(([p, take]) => (0, eval)('((p, take) => { window.__pad = p; window.__now += 1000 / 60; window.__draw = take; frame(window.__now); return take ? renderer.domElement.toDataURL("image/jpeg", 0.8) : null; })')(p, take), [{ x, y, sprint: !!q.sprint, protect: !!q.protect, jump: false, shoot: false, pass: false, lob: false, bounce: false, reset: false, dribble: false, rs: q.rs || REST }, take]);
    if (take) { shots.push(Buffer.from(url.split(',')[1], 'base64')); info.push(`${t.toFixed(2)} ${st.who} ${st.pend}`); }
  }
  await b.close(); const D = fs.mkdtempSync('/tmp/film-'); shots.forEach((s, i) => fs.writeFileSync(`${D}/${String(i).padStart(3, '0')}.jpg`, s)); fs.writeFileSync(D + '/info.json', JSON.stringify(info));
  execFileSync('python3', ['-I', '-c', `
import sys,json,glob
from PIL import Image,ImageDraw
D,out=sys.argv[1:3];f=sorted(glob.glob(D+'/*.jpg'));I=json.load(open(D+'/info.json'));w=300;c=8;W=Image.new('RGB',(w*c,w*((len(f)+c-1)//c)))
for i,p in enumerate(f):
  im=Image.open(p);s=im.size[0];im=im.crop((s*0.14,s*0.10,s*0.86,s*0.82)).resize((w,w));ImageDraw.Draw(im).text((4,4),I[i],fill=(255,0,0));W.paste(im,((i%c)*w,(i//c)*w))
W.save(out,quality=80)`, D, arg('--out')]); console.log(name, old ? 'old' : 'new', shots.length, 'pictures, errors', errors.filter(e => !/load resource/.test(e)).join('|') || 'none');
})().catch(e => { console.error(e); process.exit(1); });
