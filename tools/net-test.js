// net-test.js: online play smoke test. Two tabs of one headless browser join one room over a BroadcastChannel (no
// internet). The friend (guest) walks the teammate; the host passes to them and the bodies swap; the friend dribbles,
// passes back (swap back), gets it again and shoots. Then versus: the friend plays red against the host. Both screens
// are compared along the way.
//   npm run check:online [-- --shots DIR]
const path = require('path');
const { open, openPopup, launch, ROOT } = require('./page');
const shots = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : null;
(async () => {
  // The friend's page is a popup window of the host's, and no drawing unless screenshots are asked for (M25). As two tabs of one window
  // the pages did not get frames alike (the host, which runs the real game, drew about one frame a second while the guest ran), and
  // drawing both through the software GPU took 170 to 300 ms a frame, so the fixed waits below (the pause countdown) and the friend's
  // shot hold (held on their clock, sampled on their frames) landed on different frames from run to run. Measured this way: both pages
  // 17 ms a frame. They stay in one context, so the local room (a BroadcastChannel) links. The test reads page state and the menus,
  // never pixels, apart from --shots.
  const browser = await launch(), ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const H = await open(ctx, ROOT, { freeze: false }), G = await openPopup(H.page, ROOT, { freeze: false });
  if (!shots) for (const T of [H, G]) await T.page.evaluate(() => { renderer.render = () => {}; });
  const fail = m => { console.log('FAIL: ' + m); process.exitCode = 1; };
  const code = await H.page.evaluate(() => window.__net.hostLocal());
  await G.page.evaluate(c => window.__net.joinLocal(c), code);
  // headless WebGL draws two tabs slowly, so waits count game time on the host, not wall time
  const simT = () => H.page.evaluate(() => window.__net.simTime());
  const waitSim = async sec => { const t0 = await simT(); for (let i = 0; i < 900; i++) { await H.page.waitForTimeout(100); if (await simT() - t0 >= sec) return; } };
  const waitFor = async (fn, sec) => { const t0 = await simT(); for (let i = 0; i < 900; i++) { if (await H.page.evaluate(fn)) return true; await H.page.waitForTimeout(100); if (await simT() - t0 >= sec) return !!(await H.page.evaluate(fn)); } return false; };
  await waitSim(0.3);
  const roles = await Promise.all([H.page, G.page].map(p => p.evaluate(() => window.__net.net.role + (window.__net.net.link ? ' linked' : ''))));
  console.log('Room', code, 'roles', roles.join(', '));
  if (roles[0] !== 'host linked' || roles[1] !== 'guest linked') fail('not connected');
  // 0. the guest has no settings: tuning panel hidden, O and H do nothing, no mouse test shots
  await G.page.focus('#c'); await G.page.keyboard.press('KeyO'); await G.page.keyboard.press('KeyH'); await waitSim(0.2);
  const lock = await G.page.evaluate(() => ({ menu: document.getElementById('menu') ? document.getElementById('menu').classList.contains('open') : null, panel: !!document.querySelector('.lil-gui.root') && getComputedStyle(document.querySelector('.lil-gui.root')).display !== 'none' }));
  const hostPanel = await H.page.evaluate(() => getComputedStyle(document.querySelector('.lil-gui.root')).display !== 'none');
  console.log('0. Guest settings locked: menu open ' + lock.menu + ', tuning panel shown ' + lock.panel + ' (host panel shown ' + hostPanel + ')');
  if (lock.menu || lock.panel) fail('the guest can still reach the settings');
  // 0b. online pause (menu-spec 7.11): the host's menu pauses everyone; the guest sees "Paused by host" with Settings and Leave only;
  // resuming is a 2 s countdown on both screens, and the guest's menu closes only when it ends
  {
    const menuOf = p => p.evaluate(() => ({ open: document.getElementById('menu').classList.contains('open'), txt: document.getElementById('menu').innerText, over: document.getElementById('netpause') ? document.getElementById('netpause').innerText : '' }));
    await H.page.focus('#c'); await H.page.keyboard.press('KeyO'); await H.page.waitForTimeout(800);
    const g1 = await menuOf(G.page);
    if (!g1.open || !/Paused by host/i.test(g1.txt + g1.over) || !/Settings/.test(g1.txt) || !/Leave game/.test(g1.txt) || /Resume/.test(g1.txt)) fail('guest pause menu wrong: ' + JSON.stringify(g1));
    await G.page.keyboard.press('KeyO'); await G.page.waitForTimeout(300);
    if (!(await menuOf(G.page)).open) fail('the guest closed the host\'s pause');
    const t0 = await simT(); await H.page.waitForTimeout(500);
    if (await simT() !== t0) fail('the game ran while the host had paused');
    await H.page.evaluate(() => gameMenu.close()); await H.page.waitForTimeout(700);
    const h2 = await menuOf(H.page), g2 = await menuOf(G.page), tc = await simT();
    if (!/resuming in/i.test(h2.over) || !/resuming in/i.test(g2.over)) fail('no countdown on both screens: host "' + h2.over + '", guest "' + g2.over + '"');
    if (!g2.open) fail('the guest menu closed before the countdown ended');
    if (tc !== t0) fail('the game ran during the countdown');
    await H.page.waitForTimeout(2200);
    const g3 = await menuOf(G.page), h3 = await menuOf(H.page);
    if (g3.open || h3.open || /resuming|paused/i.test(g3.over + h3.over)) fail('pause did not end after the countdown: ' + JSON.stringify([g3.open, h3.open, g3.over, h3.over]));
    await waitSim(0.5); if (await simT() <= tc) fail('the game did not resume after the countdown');
    console.log('0e. Online pause: guest menu opened, countdown on both screens, game resumed');
  }
  // 0c. admin tools stay with the host: the friend's double Square (ball recall), R (ball reset) and the dev keys do nothing
  await H.page.evaluate(() => { window.__adm = []; for (const n of ['placeBall', 'knockLoose']) { const o = window[n]; window[n] = (...a) => { window.__adm.push(n); return o(...a); }; } });
  await G.page.focus('#c');
  for (const k of ['KeyG', 'KeyG', 'KeyR', 'KeyT', 'KeyK', 'KeyH', 'KeyV']) { await G.page.keyboard.press(k); await G.page.waitForTimeout(60); }
  await waitSim(0.5);
  const adm = await H.page.evaluate(() => window.__adm.slice());
  console.log('0c. Friend double Square, R, T, K, H, V: host ran ' + (adm.length ? adm.join(', ') : 'no admin tool'));
  if (adm.length) fail('the friend ran an admin tool on the host: ' + adm.join(', '));
  const st = p => p.evaluate(() => { const D = window.__demo, b = D.playerBody.translation(); return { mate: [D.mate.x, D.mate.z], pl: [b.x, b.z], ctl: D.ctl.state, handler: window.__net.net.handler }; });
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  await G.page.focus('#c');
  // 0b. text chat: Enter opens the box, typing does not drive the game (W, M), Enter sends, the other side shows it
  for (const P of [H.page, G.page]) await P.evaluate(() => { window.__chat = []; const o = window.netChatShow; window.netChatShow = (t, mine) => { window.__chat.push((mine ? 'You: ' : 'Friend: ') + t); return o(t, mine); }; });   // lines fade after seconds of wall time, so record them
  await G.page.focus('#c'); await G.page.keyboard.press('Enter');
  const chatOpen = await G.page.evaluate(() => document.activeElement && document.activeElement.placeholder && /Message/.test(document.activeElement.placeholder));
  const soundBefore = await G.page.evaluate(() => FX.sound);
  await G.page.keyboard.type('wm hi'); await G.page.keyboard.press('Enter'); await waitSim(0.5);
  const hostChat = (await H.page.evaluate(() => window.__chat)).join('|'), guestChat = (await G.page.evaluate(() => window.__chat)).join('|');
  const soundAfter = await G.page.evaluate(() => FX.sound);
  console.log('0b. Chat: box opened ' + chatOpen + '; host got "' + hostChat + '"; guest shows "' + guestChat + '"');
  if (!chatOpen) fail('Enter did not open the chat box');
  if (hostChat !== 'Friend: wm hi' || guestChat !== 'You: wm hi') fail('the chat message did not reach the other side');
  if (soundBefore !== soundAfter) fail('typing in chat toggled game keys (M)');
  await H.page.focus('#c'); await H.page.keyboard.press('Enter'); await H.page.keyboard.type('x'); await H.page.keyboard.press('Escape');
  const escOk = await H.page.evaluate(() => document.getElementById('netchat').querySelector('input').style.display === 'none') && (await H.page.evaluate(() => window.__chat)).length === 1;   // only the earlier message
  if (!escOk) fail('Escape did not cancel the chat box');
  await G.page.focus('#c');
  // 1. the friend walks the teammate
  let h0 = await st(H.page);
  await G.page.keyboard.down('KeyD'); await waitSim(1.5); await G.page.keyboard.up('KeyD'); await waitSim(0.5);
  let h1 = await st(H.page), g1 = await st(G.page);
  console.log('1. Teammate moved ' + dist(h0.mate, h1.mate).toFixed(2) + ' m; guest view off by ' + dist(h1.mate, g1.mate).toFixed(3) + ' m');
  if (dist(h0.mate, h1.mate) < 1.0) fail('the friend did not move the teammate');
  if (dist(h1.mate, g1.mate) > 0.3) fail('the friend sees the teammate somewhere else');
  // 2. the host gets the ball and passes to the friend: the bodies swap
  await H.page.evaluate(() => window.__demo.recallBall());
  if (!await waitFor(() => ['held', 'dribble'].includes(window.__demo.ctl.state), 3)) fail('host never got the ball');
  await H.page.evaluate(() => window.__demo.requestPass('chest', 'mate'));
  const swapped = await waitFor(() => window.__net.net.handler === 'guest', 4);
  await waitSim(0.3);
  const g2 = await st(G.page), h2 = await st(H.page);
  console.log('2. After the pass: host says ' + h2.handler + ' has it (' + h2.ctl + '), friend\'s screen says ' + g2.handler);
  if (!swapped || g2.handler !== 'guest') fail('the bodies did not swap to the friend');
  // 3. the friend dribbles with the player body
  await G.page.keyboard.down('KeyW'); await waitSim(1.2); await G.page.keyboard.up('KeyW'); await waitSim(0.3);
  const h3 = await st(H.page);
  console.log('3. Friend dribbled the player body ' + dist(h2.pl, h3.pl).toFixed(2) + ' m (' + h3.ctl + ')');
  if (dist(h2.pl, h3.pl) < 1.0) fail('the friend could not move with the ball');
  // 3b. admin tools stay with the host. Double Square is a recall, so a pad that came over the link must not make one
  //     (the taps of a headless run are too slow to land inside the 320 ms window, so the host applies two taps itself)
  const rec = await H.page.evaluate(() => {
    const n = []; const o = window.recallBall; window.recallBall = () => { n.push(1); };
    const taps = pad => { n.length = 0; applyControl({ ...pad, pass: true }, 1000); applyControl({ ...pad, pass: true }, 1100); const c = n.length; handleInput.pass = false; lastPassTap = -1e9; return c; };
    const remote = taps(netRemotePad()), local = taps({ x: 0, y: 0, rs: { x: 0, y: 0, m: 0 } });
    window.recallBall = o; return { remote, local };
  });
  console.log('3b. Double Square: the friend\'s pad recalls ' + rec.remote + ' time(s), the host\'s own pad ' + rec.local);
  if (rec.remote) fail('the friend can run the admin ball recall on the host');
  if (!rec.local) fail('the host lost its own double-Square recall');
  // 4. the friend passes back: aim the stick at the host (on the teammate body) and press Square (G)
  const keysTo = await G.page.evaluate(() => { const D = window.__demo, p = D.playerBody.translation(), y = D.camYaw(); const dx = D.mate.x - p.x, dz = D.mate.z - p.z, fx = -Math.sin(y), fz = -Math.cos(y); const x = dx * -fz + dz * fx, f = dx * fx + dz * fz, a = Math.atan2(x, f) * 180 / Math.PI; const k = []; if (Math.abs(a) < 67.5) k.push('KeyW'); if (Math.abs(a) > 112.5) k.push('KeyS'); if (a > 22.5 && a < 157.5) k.push('KeyD'); if (a < -22.5 && a > -157.5) k.push('KeyA'); return k; });
  for (const k of keysTo) await G.page.keyboard.down(k);
  await waitSim(0.15); await G.page.keyboard.down('KeyG'); await waitSim(0.1); await G.page.keyboard.up('KeyG');
  for (const k of keysTo) await G.page.keyboard.up(k);
  const back = await waitFor(() => window.__net.net.handler === 'host' && ['held', 'dribble'].includes(window.__demo.ctl.state), 4);
  console.log('4. Friend passed back (stick ' + keysTo.join('+') + '): host on the ball again ' + back);
  if (!back) fail('the pass back did not reach the host');
  // 5. host passes again, the friend shoots (F)
  await waitSim(0.5);
  await H.page.evaluate(() => window.__demo.requestPass('chest', 'mate'));
  if (!await waitFor(() => window.__net.net.handler === 'guest' && ['held', 'dribble'].includes(window.__demo.ctl.state), 4)) fail('second pass to the friend failed');
  await waitSim(0.4);
  await G.page.keyboard.down('KeyF'); await waitSim(0.1); await G.page.keyboard.up('KeyF');
  const shotOk = await waitFor(`(() => { const L = window.__log.text(); return /SHOT|Shot|shot/.test(L.split('\\n').slice(-80).join('\\n')) && window.__demo.ctl.state === 'free'; })()`, 3);
  console.log('5. Friend shot: ball released ' + shotOk);
  if (!shotOk) fail('the friend could not shoot');
  // 6. a stuck stick: the friend holds right, then their tab loses focus (two tabs on one PC), then their input stops
  //    arriving (tab hidden, link stalled). Either way the friend's player must stop, not run on into a wall.
  const friendSpeed = () => H.page.evaluate(() => { const n = window.__net.net, D = window.__demo; return n.handler === 'guest' ? Math.hypot(D.pl.vx, D.pl.vz) : Math.hypot(D.mate.vx, D.mate.vz); });
  await waitSim(1.5);
  await G.page.keyboard.down('KeyD'); await waitSim(0.6);
  const running = await friendSpeed();
  await G.page.evaluate(() => { document.hasFocus = () => false; }); await waitSim(0.8);
  const unfocused = await friendSpeed();
  await G.page.evaluate(() => { delete document.hasFocus; }); await waitSim(0.6);
  const refocused = await friendSpeed();
  await G.page.evaluate(() => { const L = window.__net.net.link; L.realSend = L.send; L.send = () => {}; }); await waitSim(1.0);
  const stale = await friendSpeed();
  await G.page.evaluate(() => { const L = window.__net.net.link; L.send = L.realSend; }); await G.page.keyboard.up('KeyD');
  console.log('6. Friend running ' + running.toFixed(2) + ' m/s, tab unfocused ' + unfocused.toFixed(2) + ', focused again ' + refocused.toFixed(2) + ', input stopped arriving ' + stale.toFixed(2));
  if (running < 1) fail('the friend did not run');
  if (unfocused > 0.3) fail('an unfocused tab still drives the friend');
  if (refocused < 1) fail('the friend did not run again after focusing');
  if (stale > 0.3) fail('stale input kept the friend running');
  // 7. presentation reaches the friend: the host makes a test shot from close in; the friend's screen gets the cues
  await G.page.evaluate(() => { window.__cues = []; const o = window.fxNetGive; window.fxNetGive = l => { if (l) window.__cues.push(...l); return o(l); }; });
  await H.page.evaluate(() => window.__demo.testShot({ x: window.__demo.HOOPS[0].x - 2.5, z: 0.5 }));
  await waitSim(2.5);
  const cues = await G.page.evaluate(() => window.__cues.map(c => c.s || (c.c && 'callout ' + c.c[0]) || (c.k && 'shake') || (c.f !== undefined && 'flash') || '?'));
  console.log('7. Friend got ' + cues.length + ' presentation cues: ' + [...new Set(cues)].join(', '));
  if (!cues.some(c => c === 'rim' || c === 'swish' || c === 'board' || c === 'bounce')) fail('the friend heard none of the shot');
  // 8. shot timing under lag: 150 ms each way. The friend holds the right stick for the green's centre on their own
  //    clock; the host must grade it with the friend's measured hold, not the laggy one.
  await G.page.keyboard.up('KeyD'); await waitSim(0.5);
  await H.page.evaluate(() => window.__demo.recallBall()); await waitFor(() => ['held', 'dribble'].includes(window.__demo.ctl.state), 3);
  if (await H.page.evaluate(() => window.__net.net.handler) === 'host') await H.page.evaluate(() => window.__demo.requestPass('chest', 'mate'));
  if (!await waitFor(() => window.__net.net.handler === 'guest' && ['held', 'dribble'].includes(window.__demo.ctl.state), 4)) fail('third pass to the friend failed');
  await waitSim(0.6);
  for (const P of [H.page, G.page]) await P.evaluate(() => { const L = window.__net.net.link, send = L.send; L.send = o => setTimeout(() => send(o), 150); });
  const holdMs = await G.page.evaluate(() => Math.round(window.__demo.P.meterGreenAt * window.__demo.P.meterFill * 1000));
  await G.page.evaluate(ms => { const s = input.sample.bind(input), t0 = performance.now(); input.sample = () => { const o = s(); o.rs = performance.now() - t0 < ms ? { x: 0, y: 1, m: 1 } : { x: 0, y: 0, m: 0 }; return o; }; }, holdMs);
  const graded = await waitFor(() => /friend's own hold time/.test(window.__log.text().split('\n').slice(-60).join('\n')), 4);
  const line = await H.page.evaluate(() => window.__log.text().split('\n').filter(l => /Meter released/.test(l)).pop() || '');
  const sent = await G.page.evaluate(() => window.__net.net.hold && Math.round(window.__net.net.hold.ms));
  console.log('8. Friend held ' + sent + ' ms on their clock (aim ' + holdMs + ' ms, 150 ms lag each way). Host: ' + line.replace(/^.*SHOT\s+/, '').slice(0, 90));
  if (!graded) { fail('the host did not grade the friend\'s shot with their own hold time'); console.log(await H.page.evaluate(() => window.__log.text().split('\n').filter(l => /SHOT|HANDLE|INPUT|NET|MOVE/.test(l)).slice(-14).join('\n')), await G.page.evaluate(() => JSON.stringify(window.__net.net.hold))); }
  // 9. VERSUS: the host picks "against you"; the friend plays red on their own body: they guard the host, then get the
  //    ball, dribble and shoot. Nothing swaps. Back to teammates afterwards.
  await H.page.evaluate(() => window.__net.setMode('versus')); await waitSim(0.6);
  const vs = await H.page.evaluate(() => ({ ctrl: window.__demo.A1.ctrl, mate: window.__demo.P.mateOn, phase: window.__demo.rules.phase, poss: window.__demo.rules.poss }));
  const gMode = await G.page.evaluate(() => window.__net.net.mode);
  console.log('9. Versus: red is ' + vs.ctrl + ', teammate on ' + vs.mate + ', rules ' + vs.phase + ', ' + vs.poss + ' ball; friend\'s screen says ' + gMode);
  if (vs.ctrl !== 'remote' || vs.mate || gMode !== 'versus') fail('versus did not start on both screens');
  const redAt = p => p.evaluate(() => { const A = window.__demo.A1, t = A.body.translation(); return [t.x, t.z]; });
  await G.page.focus('#c');
  const r0 = await redAt(H.page);
  await G.page.keyboard.down('KeyA'); await waitSim(1.2); await G.page.keyboard.up('KeyA'); await waitSim(0.4);
  const r1 = await redAt(H.page);
  console.log('   Friend moved red on defence ' + dist(r0, r1).toFixed(2) + ' m');
  if (dist(r0, r1) < 0.8) fail('the friend could not move red on defence');
  await H.page.evaluate(() => rulesGive('away', 'test', 'check'));
  const redBall = await waitFor(() => window.__demo.rules.poss === 'away' && window.__demo.A1.role === 'att' && ['held', 'dribble'].includes(window.__demo.ctl.state), 4);
  await waitSim(0.5);
  const gRole = await G.page.evaluate(() => window.__demo.A1.role);
  const r2 = await redAt(H.page);
  await G.page.keyboard.press('KeyM'); await waitSim(0.2);   // Circle starts the dribble from a held ball
  await G.page.keyboard.down('KeyS'); await waitSim(1.2); await G.page.keyboard.up('KeyS'); await waitSim(0.4);
  const r3 = await redAt(H.page), gr3 = await redAt(G.page), hctl = await H.page.evaluate(() => window.__demo.ctl.state);
  console.log('   Red ball: friend on the ball ' + redBall + ' (their screen: red ' + gRole + '), dribbled ' + dist(r2, r3).toFixed(2) + ' m (' + hctl + '), friend\'s view off by ' + dist(r3, gr3).toFixed(3) + ' m');
  if (!redBall || gRole !== 'att') fail('red never got the ball on both screens');
  if (dist(r2, r3) < 0.8) fail('the friend could not dribble as red');
  if (dist(r3, gr3) > 0.4) fail('the friend sees red somewhere else');
  await G.page.keyboard.down('KeyF'); await waitSim(0.1); await G.page.keyboard.up('KeyF');
  const vShot = await waitFor(() => window.__demo.ctl.state === 'free' && /Shot|SHOT/.test(window.__log.text().split('\n').slice(-60).join('\n')), 3);
  console.log('   Friend shot as red: ' + vShot);
  if (!vShot) fail('the friend could not shoot as red');
  await H.page.evaluate(() => window.__net.setMode('team')); await waitSim(0.5);
  const back2 = await H.page.evaluate(() => ({ ctrl: window.__demo.A1.ctrl, mate: window.__demo.P.mateOn }));
  console.log('   Back to teammates: red is ' + back2.ctrl + ', teammate on ' + back2.mate);
  if (back2.ctrl === 'remote' || !back2.mate) fail('leaving versus did not restore the game');
  // 10. 2v2 ONLINE: the friend is the teammate (home 2) on their own body, bots play red. They move off the ball, get
  //     it and dribble, and both screens bind the same matchup. Then versus in 2v2: the friend is red, a bot beside each.
  //     The host plays a tall build (2.21 m): every body must be drawn at its own size in every role, on both screens.
  await H.page.evaluate(() => { if (CTX.att !== window.__demo.H1) rolesSwap('home', true); Object.assign(P, { plHeight: 2.21, plWingspan: 2.4 }); applyPlayerSize(); teamSizeSet(2); }); await waitSim(0.6);
  // drawn height of each player's skeleton (the head is 0.062 of it, whatever the pose), and where the ball handler's feet are drawn
  const sizes = p => p.evaluate(() => players.map(q => q.skel.g.visible ? +(q.skel.head.scale.y / 0.062).toFixed(2) : 0).join(' ') + ' feet ' + (player.position.y - PLFEET).toFixed(2));
  const sizeCheck = async (label, want) => {
    const hs = await sizes(H.page), gs = await sizes(G.page);
    console.log('    Sizes ' + label + ' (you, red 1, teammate, red 2): host ' + hs + '; friend\'s screen ' + gs);
    if (!hs.startsWith(want)) fail('the host draws the wrong sizes ' + label + ': ' + hs + ', expected ' + want);
    if (gs !== hs) fail('the friend\'s screen draws other sizes ' + label + ': ' + gs + ' against ' + hs);
  };
  await sizeCheck('with you on the ball', '2.21 1.98 1.98 1.98');
  const t2 = await H.page.evaluate(() => ({ h2: window.__demo.H2.ctrl, a1: window.__demo.A1.ctrl, a2: window.__demo.A2.ctrl, two: twoOn() }));
  let gTwo = await G.page.evaluate(() => twoOn());
  for (let i = 0; i < 20 && !gTwo; i++) { await waitSim(0.2); gTwo = await G.page.evaluate(() => twoOn()); }   // the settings reach the friend with a snapshot a second
  console.log('10. 2v2 teammates: teammate ' + t2.h2 + ', red ' + t2.a1 + ' and ' + t2.a2 + ' (2v2 on the friend\'s screen ' + gTwo + ')');
  if (t2.h2 !== 'remote' || t2.a1 !== 'bot' || t2.a2 !== 'bot' || !t2.two || !gTwo) fail('2v2 did not give the friend the teammate');
  const offAt = p => p.evaluate(() => { const H2 = window.__demo.H2; return H2.role === 'off' ? [H2.f.mate.x, H2.f.mate.z] : H2.role === 'att' ? [H2.body.translation().x, H2.body.translation().z] : [H2.h.x, H2.h.z]; });
  await G.page.focus('#c');
  const o0 = await offAt(H.page);
  await G.page.keyboard.down('KeyW'); await waitSim(1.2); await G.page.keyboard.up('KeyW'); await waitSim(0.4);
  const o1 = await offAt(H.page), go1 = await offAt(G.page);
  console.log('    Friend moved off the ball ' + dist(o0, o1).toFixed(2) + ' m, friend\'s view off by ' + dist(o1, go1).toFixed(3) + ' m');
  if (dist(o0, o1) < 0.8) fail('the friend could not move the teammate off the ball in 2v2');
  if (dist(o1, go1) > 0.4) fail('the friend sees the 2v2 teammate somewhere else');
  await H.page.evaluate(() => { if (CTX.off === window.__demo.H2) teamCatch('test: the friend caught it'); });
  await waitSim(0.5);
  const c2 = await Promise.all([H.page, G.page].map(p => p.evaluate(() => [CTX.att.id, CTX.dfn.id, CTX.off.id, CTX.help && CTX.help.id].join(' '))));
  const d0 = await offAt(H.page);
  await G.page.keyboard.down('KeyS'); await waitSim(1.2); await G.page.keyboard.up('KeyS'); await waitSim(0.4);
  const d1 = await offAt(H.page), gd1 = await offAt(G.page), hctl2 = await H.page.evaluate(() => window.__demo.ctl.state);
  console.log('    Friend on the ball: host binds ' + c2[0] + ', friend\'s screen ' + c2[1] + '; dribbled ' + dist(d0, d1).toFixed(2) + ' m (' + hctl2 + '), view off by ' + dist(d1, gd1).toFixed(3) + ' m');
  if (!c2[0].startsWith('home2') || c2[0] !== c2[1]) fail('the two screens bind different 2v2 matchups');
  if (dist(d0, d1) < 0.8) fail('the friend could not dribble as the 2v2 teammate');
  if (dist(d1, gd1) > 0.4) fail('the friend sees themselves somewhere else in 2v2');
  await sizeCheck('with you off the ball', '2.21 1.98 1.98 1.98');
  await H.page.evaluate(() => rolesSwap('away', true, window.__demo.A2)); await waitSim(0.4);
  await sizeCheck('with you helping on defence', '2.21 1.98 1.98 1.98');
  await H.page.evaluate(() => { bindFor(window.__demo.A1); }); await waitSim(0.4);
  await sizeCheck('with you guarding the ball', '2.21 1.98 1.98 1.98');
  await H.page.evaluate(() => rolesSwap('home', true, window.__demo.H1)); await waitSim(0.4);
  await H.page.evaluate(() => window.__net.setMode('versus')); await waitSim(0.6);
  const v2 = await H.page.evaluate(() => ({ h2: window.__demo.H2.ctrl, a1: window.__demo.A1.ctrl, a2: window.__demo.A2.ctrl, two: twoOn() }));
  const ra = await redAt(H.page);
  await G.page.keyboard.down('KeyD'); await waitSim(1.2); await G.page.keyboard.up('KeyD'); await waitSim(0.4);
  const rb = await redAt(H.page);
  console.log('    2v2 versus: teammate ' + v2.h2 + ', red ' + v2.a1 + ', orange ' + v2.a2 + ', 2v2 ' + v2.two + '; friend moved red ' + dist(ra, rb).toFixed(2) + ' m');
  if (v2.a1 !== 'remote' || v2.h2 !== 'bot' || v2.a2 !== 'bot' || !v2.two) fail('2v2 versus did not give the friend red');
  if (dist(ra, rb) < 0.8) fail('the friend could not move red in 2v2');
  await H.page.evaluate(() => { window.__net.setMode('team'); if (CTX.att !== window.__demo.H1) rolesSwap('home', true); Object.assign(P, { plHeight: 1.9, plWingspan: 1.98 }); applyPlayerSize(); teamSizeSet(1); }); await waitSim(0.5);
  const back3 = await H.page.evaluate(() => ({ h2: window.__demo.H2.ctrl, a1: window.__demo.A1.ctrl, two: twoOn() }));
  console.log('    Back to 1v1 teammates: teammate ' + back3.h2 + ', red ' + back3.a1 + ', 2v2 ' + back3.two);
  if (back3.h2 === 'remote' || back3.a1 === 'remote' || back3.two) fail('leaving 2v2 online did not restore the game');
  if (shots) { await waitSim(0.3); await H.page.screenshot({ path: path.join(shots, 'host.png') }); await G.page.screenshot({ path: path.join(shots, 'guest.png') }); }
  const errs = [...H.errors, ...G.errors].filter(e => !/ERR_FAILED/.test(e));   // fonts and PeerJS are not served offline
  if (errs.length) fail('page errors: ' + errs.join(' | '));
  await browser.close();
  console.log(process.exitCode ? 'Online test failed' : 'Online test passed');
})();
