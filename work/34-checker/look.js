// look.js: draws men of play.js's kept poses with the game's own meshes (skelDraw), before over after, from in front and from the side.
//   node look.js TREE DIR GAME OUT.png pic:man pic:man ...   needs DIR/before-GAME.poses.json and DIR/build-GAME.poses.json; CHROMIUM_PATH
'use strict';
const fs = require('fs'), path = require('path'), [tree, dir, game, out, ...want] = process.argv.slice(2);
const { open, launch } = require(path.resolve(tree) + '/tools/page');
(async () => {
  const L = ['before', 'build'].map(t => new Map(JSON.parse(fs.readFileSync(`${dir}/${t}-${game}.poses.json`)).map(o => [o.q, o])));
  const cells = want.map(w => { const [q, i] = w.split(':').map(Number); return L.map(m => { const o = m.get(q), man = o.men.find(x => x.i === i); return { q, i, state: o.state, ball: o.ball, man }; }); });
  const b = await launch(), { page } = await open(b, path.resolve(tree), { freeze: true, noTitle: true });
  const png = await page.evaluate(([cells, Z]) => { gameMenu.stopBackdrop(); gameMenu.close(); mateSetOn(false, true); defSetOn(true, true);
    const [W, H, FOV, UP] = Z, C = document.createElement('canvas'), x = C.getContext('2d'); C.width = W * cells.length; C.height = H * 4; x.font = '12px sans-serif'; renderer.setPixelRatio(1); renderer.setSize(W, H); const cam = new THREE.PerspectiveCamera(FOV, W / H, .1, 100);
    const rig = players[0].skel, rd = skel.def; for (const p of players) if (p.skel) p.skel.g.visible = false;
    cells.forEach((two, n) => two.forEach((c, v) => { const m = c.man, r = m.red ? rd : rig; rig.g.visible = rd.g.visible = false; r.g.visible = true; skelDraw(r, m.pose); r.g.visible = true; ballMesh.position.set(...c.ball);
      [m.yaw, m.yaw - Math.PI / 2].forEach((a, s) => { cam.position.set(m.x + Math.sin(a) * 7.5, m.y + UP + .25, m.z + Math.cos(a) * 7.5); cam.lookAt(m.x, m.y + UP, m.z); renderer.render(scene, cam); const Y = H * (v * 2 + s); x.drawImage(renderer.domElement, W * n, Y, W, H); x.fillStyle = '#fff'; x.fillText((v ? 'after' : 'before') + ' ' + c.q + ' man ' + c.i + ' ' + m.role, W * n + 4, Y + 14); if (!s) x.fillText(c.state + (m.y > .02 ? ' air' : ''), W * n + 4, Y + 28); }); }));
    return C.toDataURL('image/jpeg', .85); }, [cells, process.env.ZOOM ? [330, 330, 8, 1.6] : [200, 260, 22, 1.35]]);
  fs.writeFileSync(out, Buffer.from(png.split(',')[1], 'base64')); await b.close(); console.log('wrote', out);
})().catch(e => { console.log(e.stack); process.exit(1); });
