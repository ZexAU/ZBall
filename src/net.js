// net.js: online play for two. One player hosts, a friend joins with a room code and controls the teammate.
//
// HOST AUTHORITATIVE. The host's browser runs the whole game as always. The guest sends its pad 60 times a second
// (left stick as a direction on the court, R2, Square) and the host drives the teammate with it in place of the
// wandering AI (stepMate in teammate.js asks netDrivesMate). The host sends the game state back 30 times a second:
// body positions, the small state objects the drawing reads (player, ball control, stance, teammate, defender) and the
// score and rules boards. The guest steps no physics: it draws the host's state, blended between the last two
// snapshots. So the two screens always agree, and the guest's own moves show after one round trip.
//
// Transport: WebRTC data channel through PeerJS (loaded from the CDN on first use, with its free signalling server).
// The page must run outside the claude.ai artifact frame, which blocks WebRTC: see docs/online.md.
// Nothing here runs unless someone presses Host or Join, so the offline game and the headless sim are unchanged.
'use strict';

const NET_PEERJS = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';
const NET_ICE = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }, { urls: 'stun:global.stun.twilio.com:3478' }];
const net = {
  role: 'off',            // off | host | guest
  link: null,             // { send(obj), close() } once connected
  peer: null, code: '', status: 'Offline',
  remote: null,           // host: the guest's latest input { x, z, m, sprint, pass }
  passSeen: 0,            // host: the guest's Square presses already used
  passCount: 0,           // guest: Square presses so far (a counter, so a press is never lost or doubled)
  snapT: 0, snapSeq: 0, lastP: '', lastDom: {},
  rx: null, rxPrev: null, rxAt: 0, rxGap: 1 / 30, // guest: last snapshot, its arrival time and the gap between snapshots
  pingT: 0, rtt: null,
};
const netDrivesMate = () => net.role === 'host' && !!net.link && P.mateOn;

// HOST: the guest's stick moves the teammate (jog speed, R2 sprints), Square passes to you when they have the ball.
function netMateStep(dt, hasBall) {
  const r = net.remote || { x: 0, z: 0, m: 0, sprint: false };
  const top = r.sprint ? P.sprintSpeed : P.jogSpeed, m = Math.min(1, r.m || 0);
  const tx = m > 0.05 ? r.x * top * m : 0, tz = m > 0.05 ? r.z * top * m : 0, k = 1 - Math.exp(-10 * dt);
  mate.vx += (tx - mate.vx) * k; mate.vz += (tz - mate.vz) * k;
  if (Math.hypot(mate.vx, mate.vz) > 0.2) mate.yaw = Math.atan2(mate.vx, mate.vz);
  else if (hasBall) { const pp = playerBody.translation(); mateFace(pp.x, pp.z); }
  if (r.pass > net.passSeen) {
    net.passSeen = r.pass;
    if (hasBall && mate.cooldown <= 0) { log('NET', 'Friend passes to you'); mate.callT = 0; }   // stepMate throws it this step (mateThrow)
    else if (!hasBall) { toast('Friend: ball!'); log('NET', 'Friend called for the ball'); }
  }
}
// the friend's catch intent comes from their stick, like yours: held = keep running, released = set
const netMateIntent = () => net.remote && net.remote.m > 0.2 ? 'continue' : 'set';

/* ---------------- transport ---------------- */
function netLoadPeer() {
  if (window.Peer) return Promise.resolve();
  return new Promise((ok, fail) => {
    const s = document.createElement('script'); s.src = NET_PEERJS;
    s.onload = ok; s.onerror = () => fail(new Error('Could not load PeerJS from the CDN'));
    document.head.appendChild(s);
  });
}
function netCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', b = new Uint8Array(5); crypto.getRandomValues(b);   // not Math.random: the game's randomness stays untouched
  return Array.from(b, v => A[v % A.length]).join('');
}
// wraps a PeerJS DataConnection or a BroadcastChannel (local test) into one shape
function netWrapPeer(conn) {
  const L = { send: o => { try { conn.send(o); } catch (e) {} }, close: () => conn.close() };
  conn.on('data', d => netOnData(d));
  conn.on('close', () => netLost('connection closed'));
  conn.on('error', e => netLost('connection error: ' + (e && e.type || e)));
  return L;
}
function netWrapLocal(name, me) {           // two tabs of one browser, for tests: no internet needed
  const ch = new BroadcastChannel('zball-net-' + name);
  ch.onmessage = e => { if (e.data && e.data.to === me) netOnData(e.data.d); };
  const other = me === 'host' ? 'guest' : 'host';
  return { send: o => ch.postMessage({ to: other, d: o }), close: () => { ch.postMessage({ to: other, d: { k: 'bye' } }); ch.close(); } };
}

async function netHost(local) {
  netLeave(true);
  net.code = netCode(); net.role = 'host'; netSetStatus('Starting…');
  if (local) { net.link = null; net.local = netWrapLocal(net.code, 'host'); netSetStatus('Room ' + net.code + ': waiting for your friend (local test)'); return net.code; }
  try { await netLoadPeer(); } catch (e) { netSetStatus(e.message); net.role = 'off'; return; }
  const peer = net.peer = new Peer('zball-' + net.code, { debug: 1, config: { iceServers: NET_ICE } });
  peer.on('open', () => { netSetStatus('Room ' + net.code + ': send this code to your friend'); log('NET', 'Hosting room ' + net.code); });
  peer.on('connection', conn => {
    if (net.link) { conn.on('open', () => { conn.send({ k: 'full' }); setTimeout(() => conn.close(), 500); }); return; }
    conn.on('open', () => { net.link = netWrapPeer(conn); netConnected(); });
  });
  peer.on('error', e => { netSetStatus('Network error: ' + (e.type || e.message || e)); log('NET', 'Peer error ' + (e.type || e)); });
  peer.on('disconnected', () => { if (net.role === 'host' && !net.link) { try { peer.reconnect(); } catch (e) {} } });
  return net.code;
}
async function netJoin(code, local) {
  code = String(code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length < 4) { netSetStatus('Type the room code your friend sent'); return; }
  netLeave(true);
  net.code = code; net.role = 'guest'; netSetStatus('Joining ' + code + '…');
  if (local) { net.link = netWrapLocal(code, 'guest'); net.link.send({ k: 'hello' }); netConnected(); return; }
  try { await netLoadPeer(); } catch (e) { netSetStatus(e.message); net.role = 'off'; return; }
  const peer = net.peer = new Peer(undefined, { debug: 1, config: { iceServers: NET_ICE } });
  peer.on('open', () => {
    const conn = peer.connect('zball-' + code, { reliable: true, serialization: 'json' });
    conn.on('open', () => { net.link = netWrapPeer(conn); net.link.send({ k: 'hello' }); netConnected(); });
    setTimeout(() => { if (net.role === 'guest' && !net.link) netSetStatus('No answer from room ' + code + '. Check the code, and that the host still has the game open.'); }, 12000);
  });
  peer.on('error', e => netSetStatus(e.type === 'peer-unavailable' ? 'No room ' + code + ' (check the code)' : 'Network error: ' + (e.type || e.message || e)));
}
function netConnected() {
  net.passSeen = 0; net.passCount = 0; net.remote = null; net.rx = net.rxPrev = null; net.lastP = ''; net.lastDom = {};
  if (net.role === 'host') {
    if (!P.mateOn) mateSetOn(true);
    mate.receiving = false; mate.plan = null; mate.callT = -1;
    netSetStatus('Friend connected: they control your teammate (blue)'); toast('Friend joined');
  } else netSetStatus('Connected to room ' + net.code + ': you are the teammate (blue)');
  log('NET', 'Connected as ' + net.role);
  netPanelOpen(false);
}
function netLost(why) {
  if (net.role === 'off') return;
  log('NET', 'Lost the connection (' + why + ')');
  const was = net.role;
  net.link = null;
  if (was === 'guest') { net.role = 'off'; netSetStatus('Disconnected. Playing on your own again.'); toast('Disconnected'); snapPrev(); }
  else { net.remote = null; netSetStatus('Friend left. Room ' + net.code + ' is still open.'); toast('Friend left'); }
  netPanelOpen(true);
}
function netLeave(quiet) {
  if (net.link) { try { net.link.send({ k: 'bye' }); } catch (e) {} try { net.link.close(); } catch (e) {} }
  if (net.local) { try { net.local.close(); } catch (e) {} net.local = null; }
  if (net.peer) { try { net.peer.destroy(); } catch (e) {} net.peer = null; }
  const wasGuest = net.role === 'guest';
  net.link = null; net.role = 'off'; net.remote = null;
  if (wasGuest) snapPrev();
  if (!quiet) netSetStatus('Offline');
}

/* ---------------- messages ---------------- */
function netOnData(d) {
  if (!d || typeof d !== 'object') return;
  if (d.k === 'bye') { netLost('they left'); return; }
  if (d.k === 'full') { netSetStatus('That room already has a friend in it'); netLeave(true); return; }
  if (d.k === 'ping') { if (net.link) net.link.send({ k: 'pong', t: d.t }); return; }
  if (d.k === 'pong') { net.rtt = performance.now() - d.t; return; }
  if (net.role === 'host') {
    if (d.k === 'hello' && !net.link && net.local) { net.link = net.local; netConnected(); return; }
    if (d.k === 'in') net.remote = d;
  } else if (net.role === 'guest' && d.k === 'snap') {
    if (net.rx && d.n <= net.rx.n) return;
    const now = performance.now();
    if (net.rx) net.rxGap = Math.min(0.2, Math.max(1 / 60, 0.8 * net.rxGap + 0.2 * (now - net.rxAt) / 1000));
    net.rxAt = now; netApply(d); net.rx = d;
  }
}

// primitives (and small plain objects of primitives) of a state object: what the drawing reads
function netPrims(o, depth = 0) {
  const out = {};
  for (const k in o) {
    const v = o[k], t = typeof v;
    if (v === null || t === 'number' || t === 'string' || t === 'boolean') out[k] = t === 'number' && !Number.isFinite(v) ? null : v;
    else if (t === 'object' && !Array.isArray(v) && depth < 2 && Object.getPrototypeOf(v) === Object.prototype) out[k] = netPrims(v, depth + 1);
  }
  return out;
}
const NET_OBJS = () => ({ pl, ctl, stance, mate, def, pdef, ballState, score, stickShot, roles });
const NET_DOM = ['score', 'board', 'toast'];
// HOST, once a frame: snapshot at 30 Hz, settings when they change
function netHostTick(dt) {
  if (net.role !== 'host' || !net.link) return;
  net.snapT += dt;
  if (net.snapT < 1 / 30) return;
  net.snapT = 0;
  const b = ballBody.translation(), q = ballBody.rotation(), p = playerBody.translation(), dfb = defBody.translation();
  const s = { k: 'snap', n: ++net.snapSeq, t: simTime, b: [b.x, b.y, b.z, q.x, q.y, q.z, q.w], p: [p.x, p.y, p.z], d: [dfb.x, dfb.y, dfb.z], o: {} };
  const objs = NET_OBJS(); for (const k in objs) s.o[k] = netPrims(objs[k]);
  if (net.snapSeq % 30 === 1) { const ps = JSON.stringify(P); if (ps !== net.lastP) { net.lastP = ps; s.P = P; } }
  for (const id of NET_DOM) {
    const el = $(id); if (!el) continue;
    const v = el.innerHTML + '|' + el.style.cssText + '|' + el.className;
    if (v !== net.lastDom[id] || net.snapSeq % 15 === 0) { net.lastDom[id] = v; (s.dom = s.dom || {})[id] = [el.innerHTML, el.style.cssText, el.className]; }
  }
  net.link.send(s);
  netPing();
}
function netPing() { const now = performance.now(); if (net.link && now - net.pingT > 1000) { net.pingT = now; net.link.send({ k: 'ping', t: now }); } }
// GUEST: put the host's state into this copy of the game (no physics step). prev/cur are the blend ends for drawing.
function netApply(s) {
  if (s.P) {
    const mateWas = P.mateOn, defWas = P.defOn;
    Object.assign(P, s.P);
    if (P.mateOn !== mateWas) mateSetOn(P.mateOn, true);
    if (P.defOn !== defWas) { P.defOn = defWas; defSetOn(s.P.defOn, true); }
  }
  const mx = mate.x, mz = mate.z, myaw = mate.yaw, dt0 = defBody.translation(), dyaw = def.yaw;
  prev.b.copy(cur.b); prev.bq.copy(cur.bq); prev.p.copy(cur.p); prev.yaw = cur.yaw;
  const objs = NET_OBJS();
  for (const k in s.o) if (objs[k]) Object.assign(objs[k], s.o[k]);
  simTime = s.t;
  ballBody.setTranslation({ x: s.b[0], y: s.b[1], z: s.b[2] }, false);
  ballBody.setRotation({ x: s.b[3], y: s.b[4], z: s.b[5], w: s.b[6] }, false);
  playerBody.setTranslation({ x: s.p[0], y: s.p[1], z: s.p[2] }, false);
  defBody.setTranslation({ x: s.d[0], y: s.d[1], z: s.d[2] }, false);
  mate.px = mx; mate.pz = mz; mate.pyaw = myaw;
  def.px = dt0.x; def.py = dt0.y; def.pz = dt0.z; def.pyaw = dyaw;
  readCur();
  if (s.dom) for (const id in s.dom) { const el = $(id); if (el) { const [h, css, cls] = s.dom[id]; if (el.innerHTML !== h) el.innerHTML = h; el.style.cssText = css; el.className = cls; } }
}
// GUEST, once a frame instead of the physics: send the pad, return the blend (0..1) between the last two snapshots
function netGuestFrame() {
  const inp = gameMenu.filter(input.sample());
  const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = -fz, rz = fx;   // the stick is camera relative: turn it into a court direction
  const wx = inp.x * rx + inp.y * fx, wz = inp.x * rz + inp.y * fz, m = Math.hypot(wx, wz);
  if (inp.pass) net.passCount++;
  frameInput = { x: inp.x, y: inp.y, sprint: !!inp.sprint, protect: !!inp.protect };
  if (net.link) { net.link.send({ k: 'in', x: m > 1e-6 ? wx / m : 0, z: m > 1e-6 ? wz / m : 0, m: Math.min(1, m), sprint: !!inp.sprint, pass: net.passCount }); netPing(); }
  if (!net.rx) return 1;
  return Math.min(1, (performance.now() - net.rxAt) / 1000 / net.rxGap);
}

/* ---------------- panel ---------------- */
let netEls = null;
function netSetStatus(t) { net.status = t; if (netEls) netEls.status.textContent = t; }
function netPanelOpen(open) { if (netEls) netEls.panel.classList.toggle('open', open === undefined ? !netEls.panel.classList.contains('open') : open); }
if (typeof window.RTCPeerConnection === 'function' && document.body && document.body.appendChild) {
  const css = document.createElement('style');
  css.textContent = '#netbtn{position:fixed;left:50%;transform:translateX(-50%);bottom:12px;z-index:30;font:700 16px "Barlow Condensed",system-ui,sans-serif;color:#0f1d1f;background:#ffb27f;border:0;border-radius:6px;padding:8px 14px;min-height:40px;cursor:pointer}' +
    '#netp{position:fixed;left:50%;transform:translateX(-50%);bottom:62px;z-index:30;width:min(340px,calc(100vw - 24px));padding:12px 14px;background:rgba(10,20,22,.94);border-radius:8px;color:#f3efe6;display:none;font:15px/1.4 "Barlow Condensed",system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.5)}' +
    '#netp.open{display:block}#netp h2{margin:0 0 6px;font-size:20px}#netp p{margin:6px 0;color:#c9d6d3}#netp .row{display:flex;gap:8px;margin:8px 0}' +
    '#netp button{font:700 15px "Barlow Condensed",system-ui,sans-serif;background:#2b4a4c;color:#f3efe6;border:0;border-radius:5px;padding:6px 12px;min-height:38px;cursor:pointer}#netp button.go{background:#ff7a2f;color:#0f1d1f}' +
    '#netp input{flex:1;font:700 20px "Barlow Condensed",system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;background:#0f1d1f;color:#fff;border:1px solid #3c5b5d;border-radius:5px;padding:4px 8px;min-height:38px}' +
    '#netp .code{font-size:34px;font-weight:700;letter-spacing:.14em;color:#ffb27f}#netp .st{color:#ffd23f;min-height:1.4em}';
  document.head.appendChild(css);
  const btn = document.createElement('button'); btn.id = 'netbtn'; btn.type = 'button'; btn.textContent = 'Play online';
  const panel = document.createElement('div'); panel.id = 'netp'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Play online');
  panel.innerHTML = '<h2>Play online with a friend</h2><p>You host and keep your own player. Your friend joins with the code and plays your teammate (blue). Both of you need a pad. This only works from the downloaded file (zball.html), not the claude.ai link.</p>' +
    '<div class="row"><button class="go" id="nethost" type="button">Host a game</button><button id="netleave" type="button">Leave</button></div>' +
    '<div class="code" id="netcode"></div><div class="row"><input id="netin" maxlength="8" placeholder="Room code" aria-label="Room code" autocomplete="off" spellcheck="false"><button class="go" id="netjoin" type="button">Join</button></div>' +
    '<p class="st" id="netst">Offline</p><p id="netrtt"></p>';
  document.body.appendChild(btn); document.body.appendChild(panel);
  netEls = { panel, status: panel.querySelector('#netst'), code: panel.querySelector('#netcode'), rtt: panel.querySelector('#netrtt'), inp: panel.querySelector('#netin') };
  btn.addEventListener('click', () => { netPanelOpen(); canvas.focus(); });
  panel.querySelector('#nethost').addEventListener('click', async () => { const c = await netHost(); netEls.code.textContent = c || ''; canvas.focus(); });
  panel.querySelector('#netjoin').addEventListener('click', () => { netEls.code.textContent = ''; netJoin(netEls.inp.value); canvas.focus(); });
  panel.querySelector('#netleave').addEventListener('click', () => { netLeave(); netEls.code.textContent = ''; });
  netEls.inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') panel.querySelector('#netjoin').click(); });
  netEls.inp.addEventListener('keyup', e => e.stopPropagation());
  setInterval(() => { netEls.rtt.textContent = net.link && net.rtt != null ? 'Round trip ' + Math.round(net.rtt) + ' ms' : ''; btn.textContent = net.link ? (net.role === 'host' ? 'Online: hosting' : 'Online: teammate') : 'Play online'; }, 500);
  addEventListener('beforeunload', () => netLeave(true));
}
// test hooks (tools/net-test.js): two tabs of one browser over a BroadcastChannel
window.__net = { net, simTime: () => simTime, hostLocal: () => netHost(true), joinLocal: code => netJoin(code, true), leave: () => netLeave() };
