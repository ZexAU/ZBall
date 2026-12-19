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
//
// WHO HAS THE BALL. The full ball handler is the player body (pl: dribble, shoot, pass, finish); the teammate body
// only moves, catches and passes. So when the teammate catches the ball online, the two bodies swap places (netSwap):
// whoever caught it is put on the player body with the ball, and the other human takes the teammate body where the
// passer stood. Colours swap with them, so each of you keeps your colour (host dark head, friend light head, both blue).
// net.handler says who is on the player body; the host routes the two pads to match (netPad).
//
// TEAMMATES OR OPPONENTS (net.mode, the host's pick in the online panel). 'team': the friend is your teammate, as
// above. 'versus': the friend is the red player (A1 in src/players.js), on their own body all game: they attack when
// red has the ball and guard you when you have it. Their controller is 'remote' (netRemotePad), so nothing swaps; the
// guest binds the same matchup as the host from each snapshot (roles.pl). Versus needs a game: half court unless the
// host picked full court. Leaving puts the host's settings back.
// 2v2 (Players: 2v2 in the game menu): every player is a full player, so nothing swaps in either mode. The friend's
// player (netFriend: the teammate, home 2, or red, away 1) gets the 'remote' controller and bots play the other two;
// the remote controller drives whatever role that player has (on the ball, guarding it, off the ball, helping). The
// guest binds the host's matchup from each snapshot (c: who plays which role) and follows their own player.
// Nothing here runs unless someone presses Host or Join, so the offline game and the headless sim are unchanged.
'use strict';

const NET_PEERJS = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';
const NET_LOBBY = 'zball-lobby-', NET_LOBBIES = 12;   // public lobbies sit on these ids: browsing probes each (src/lobby.js)
const NET_ICE = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }, { urls: 'stun:global.stun.twilio.com:3478' }];
const net = {
  role: 'off',            // off | host | guest
  link: null,             // { send(obj), close() } once connected (host: sends to every guest)
  guests: [],             // host: everyone who joined, { link, pid (their player's id, or null), remote (their latest input), remoteAt, seen (button counters used), name }
  lobby: false,           // host: seats are set by the lobby (src/lobby.js), not by the Friend mode below
  me: '',                 // guest: the id of the player they control (told by the host, src/lobby.js)
  peer: null, code: '', status: 'Offline',
  cnt: {},                // guest: presses so far of each button in NET_EDGES (counters, so a press is never lost or doubled)
  snapT: 0, snapSeq: 0, lastP: '', lastDom: {},
  ps: 0, resumeAt: 0, countAt: 0,   // online pause (menu-spec 7.11). host: resumeAt, the end of the 2 s countdown. guest: ps (0 live, 1 host paused, 2 counting down) and countAt
  rx: null, rxPrev: null, rxAt: 0, rxGap: 1 / 30, // guest: last snapshot, its arrival time and the gap between snapshots
  pingT: 0, rtt: null,
  handler: 'host',        // who is on the player body (the ball handler's body): host | guest
  hostIn: null,           // host: your pad as a teammate input, while the friend is on the player body
  mode: 'team',           // team: the friend is your teammate | versus: the friend plays red against you
  vsSaved: null,          // host: the settings versus changed, put back when it ends
};
const NET_EDGES = ['pass', 'jump', 'lob', 'bounce', 'shoot', 'reset', 'dribble'];
const NET_IDLE = { x: 0, y: 0, sprint: false, protect: false, jump: false, shoot: false, pass: false, lob: false, bounce: false, reset: false, dribble: false, rs: { x: 0, y: 0, m: 0 } };
const NET_STALE = 300;    // ms: the friend's input counts as let go when nothing newer has come (their tab hidden or the link stalled)
// Only the focused, visible tab reads the pad online. With two tabs on one PC, a tab in the background otherwise keeps
// the last stick it saw and sends it forever (the friend's player running into a wall).
const netFocused = () => !document.hidden && (typeof document.hasFocus !== 'function' || document.hasFocus());
const netLocalPad = pad => netFocused() ? pad : NET_IDLE;
// host: the friend's latest input, with the stick and holds let go if it is stale (button counters kept)
function netRemote(g = net.guests[0]) {
  const r = g && g.remote; if (!r) return null;
  return performance.now() - g.remoteAt > NET_STALE ? { ...r, x: 0, z: 0, m: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } } : r;
}
const NET_COL = { host: HEAD_SHADE.home[0], guest: HEAD_SHADE.home[1] };   // both on the blue team: told apart by the head shade only
// The guest plays only their own player: no tuning panel, game menu, mouse throws or admin keys (drop test, test poke,
// arrows). Camera keys, the log and the online panel stay. The host keeps everything.
const netIsGuest = () => net.role === 'guest';
function netGuestLock(on) {
  if (typeof gui === 'undefined') return;
  if (on) { net.guiWasHidden = gui._hidden; gui.hide(); if (gameMenu.open) gameMenu.close && gameMenu.close(); net.ps = 0; }
  else if (net.guiWasHidden === false) gui.show();
}
// SHOT TIMING ONLINE. The meter grades hold time. The friend's tilt and release both reach the host one trip late, so
// the host's measure of the hold is right, but the meter the friend sees comes back another trip late: watching it,
// they would release late every time. So the friend's screen runs the meter on their own clock from their own tilt,
// and sends the hold time they measured (rh, ms); the host grades the friend's release with it. Only for a tilt made
// with the ball already in hand: a stick held before the catch starts the meter on the catch, timed by the host.
// is the friend the ball handler right now? (team: on the player body after a swap; versus: red has the ball)
// The player the friend plays on their own body all game: red in versus, the teammate in 2v2. Null in 1v1 team play,
// where the friend moves between the bodies (netSwap).
const netLegacyFriend = () => net.mode === 'versus' ? A1 : twoOn() ? H2 : null;
// the player a guest controls: the guest's own (told by the host), else the one the Friend mode names
const netFriend = () => net.role === 'off' ? null : net.role === 'guest' && net.me ? players.find(p => p.id === net.me) || null : netLegacyFriend();
// host: the player a guest was seated on (lobby: their pid; the old one-friend rooms: the Friend mode's player)
const netSeat = g => g.pid ? players.find(p => p.id === g.pid) || null : netLegacyFriend();
const netG = p => net.guests.find(g => netSeat(g) === p) || null;
// host: the guest who has the ball now
const netGuestOn = () => { const a = CTX.att; if (a.ctrl === 'remote') return netG(a); return !netLegacyFriend() && net.handler === 'guest' ? net.guests[0] || null : null; };
const netFriendOnBall = () => { const f = netFriend(); return f ? CTX.att === f : net.handler === 'guest'; };
function netGuestHold() {
  if (!(net.role === 'host' && net.link)) return null;
  const g = netGuestOn(), r = g && g.remote; if (!r || !r.rhOk || !(r.rh > 0)) return null;
  return r.rh / 1000 / Math.max(0.05, shooterRelease(pl).fill);
}
function netGuestMeter() {
  const h = net.hold;
  if (net.role !== 'guest' || !netFriendOnBall() || !h || !h.ok || h.done) return null;
  return (performance.now() - h.t0) / 1000 / Math.max(0.05, shooterRelease(pl).fill);
}
// guest, once a frame: start, run and end the local hold from the right stick
function netGuestHoldStep(rs) {
  const now = performance.now(), mine = netFriendOnBall(), inHand = ctl.state === 'held' || ctl.state === 'dribble';
  if (rs.m > P.shotStick && (!net.hold || net.hold.done)) net.hold = { t0: now, ok: mine && inHand && !ctl.pending, done: false, ms: 0 };
  const h = net.hold; if (!h) return;
  if (!h.done && rs.m < 0.25) {
    h.done = true; h.ms = now - h.t0;
    if (h.ok) {                                     // flash the result like the host's meter does
      const R = shooterRelease(pl), m = h.ms / 1000 / Math.max(0.05, R.fill), off = m - R.at;
      meterShow = { m: Math.min(1, m), result: Math.abs(off) <= R.size / 2 ? 'green' : off < 0 ? 'early' : 'late', until: now + 700 };
    }
  }
}
const netDrivesMate = () => net.role === 'host' && !!net.link && !net.lobby && P.mateOn && net.mode === 'team' && !twoOn();
const netSelfPos = () => net.role !== 'off' && !net.lobby && net.mode === 'team' && !twoOn() && (net.role === 'guest') === (net.handler === 'host') ? mateGroup.position : null;   // the body this screen's human plays, when it is the teammate (versus: both follow the ball handler)

// HOST: the guest's stick moves the teammate (jog speed, R2 sprints), Square passes to you when they have the ball.
function netMateStep(dt, hasBall) {
  const friend = net.handler === 'host', r = (friend ? netRemote() : net.hostIn) || { x: 0, z: 0, m: 0, sprint: false };
  const top = r.sprint ? P.sprintSpeed : P.jogSpeed, m = Math.min(1, r.m || 0);
  const tx = m > 0.05 ? r.x * top * m : 0, tz = m > 0.05 ? r.z * top * m : 0, k = 1 - Math.exp(-10 * dt);
  mate.vx += (tx - mate.vx) * k; mate.vz += (tz - mate.vz) * k;
  if (Math.hypot(mate.vx, mate.vz) > 0.2) mate.yaw = Math.atan2(mate.vx, mate.vz);
  else if (hasBall) { const pp = playerBody.translation(); mateFace(pp.x, pp.z); }
  const pressed = friend ? netEdge('pass') : !!(r.passEdge);
  if (pressed) {
    if (hasBall && mate.cooldown <= 0) { log('NET', (friend ? 'Friend' : 'You') + ' pass from the teammate body'); mate.callT = 0; }   // stepMate throws it this step (mateThrow)
    else if (!hasBall) { toast(friend ? 'Friend: ball!' : 'Ball!'); log('NET', (friend ? 'Friend' : 'Host') + ' called for the ball'); }
  }
}
// host: has the guest pressed this button since we last looked? (counters, so a press is never lost or doubled)
function netEdge(k, g = net.guests[0]) { const r = g && g.remote; if (!r || !(r[k] > (g.seen[k] || 0))) return false; g.seen[k] = r[k]; return true; }
// HOST, before each step: the pad that drives the player body. Yours, unless the friend is on it; then yours drives the
// teammate (netMateStep) and theirs, turned into a stick for this camera, drives the player.
function netPad(pad) {
  if (net.role !== 'off') pad = netLocalPad(pad);
  if (!(net.role === 'host' && net.link && !net.lobby && net.mode === 'team' && net.handler === 'guest')) return pad;
  const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = -fz, rz = fx;
  const wx = pad.x * rx + pad.y * fx, wz = pad.x * rz + pad.y * fz, m = Math.hypot(wx, wz);
  net.hostIn = { x: m > 1e-6 ? wx / m : 0, z: m > 1e-6 ? wz / m : 0, m: Math.min(1, m), sprint: !!pad.sprint, passEdge: !!pad.pass };
  return netRemotePad();
}
// HOST: the friend's pad as a pad for this screen: their court direction turned into a stick for this camera, their
// holds, and each button press once. The 'remote' controller (src/players.js controlFrame) and the team swap use it.
function netRemotePad(p) {
  const g = p ? netG(p) : net.guests[0];
  const r = netRemote(g) || { x: 0, z: 0, m: 0 }, st = botStick(r.x || 0, r.z || 0, Math.min(1, r.m || 0));
  const out = { x: st.x, y: st.y, sprint: !!r.sprint, protect: !!r.protect, rs: r.rs || { x: 0, y: 0, m: 0 } };
  if (P.inputPerStep > 0 && g) out.rs = stickTake(g.stick = g.stick || {}, out.rs);   // M124: a tilt that came and went between two steps counts (src/input.js)
  for (const k of NET_EDGES) out[k] = netEdge(k, g);
  out.reset = false;   // only the host resets the ball
  out.noRecall = true; // and only the host recalls it (double Square in applyControl, src/control.js): an admin tool
  return out;
}
// HOST: the friend plays red (versus) or goes back to being your teammate. Versus takes the teammate off, puts the
// defender on, and starts a half-court game unless one is picked; ending it puts those settings back.
function netVersus(on) {
  if (net.lobby) return;   // lobby seats come from netSlotApply; the game's settings are the host's pick (src/lobby.js)
  if (on === (A1.ctrl === 'remote')) return;
  if (on) {
    net.vsSaved = { mateOn: P.mateOn, defOn: P.defOn, rulesMode: P.rulesMode, ctrl: A1.ctrl };
    if (typeof watch !== 'undefined' && watch.on) watchSet(false);
    if (P.mateOn && !twoOn()) mateSetOn(false, true);   // 1v1 against each other; 2v2 stays 2v2, with bots beside you both
    if (!P.defOn) defSetOn(true, true);
    if (P.rulesMode === 'off') P.rulesMode = 'half';
    A1.ctrl = 'remote'; TEAM_NAME.away = 'Friend';
    log('NET', 'Versus: your friend plays red, ' + RULE_MODES[P.rulesMode].toLowerCase());
  } else {
    const s = net.vsSaved || { mateOn: true, defOn: P.defOn, rulesMode: P.rulesMode, ctrl: 'bot' }; net.vsSaved = null;
    A1.ctrl = s.ctrl === 'remote' ? 'bot' : s.ctrl; TEAM_NAME.away = 'Defender';
    P.rulesMode = s.rulesMode;
    if (!s.defOn) defSetOn(false, true);
    if (s.mateOn && !P.mateOn) mateSetOn(true, true);
    log('NET', 'Versus over: red is the bot again');
  }
  netSlotApply();
  rulesStart();
}
// HOST: the friend's player gets the remote controller, and no other player keeps it (the mode or Players changed).
function netSlotApply() {
  if (net.role !== 'host') return;
  if (net.lobby) {   // lobby seats (src/lobby.js): each guest drives the player they sit on, bots play the rest
    for (const p of players) { if (net.link && netG(p)) p.ctrl = 'remote'; else if (p.ctrl === 'remote') p.ctrl = p === H2 && !twoOn() ? 'ai' : 'bot'; }
    return;
  }
  const f = net.link ? netFriend() : null;
  if (f) netSwapHome();
  if (H2.ctrl === 'remote' && f !== H2) H2.ctrl = twoOn() ? 'bot' : 'ai';
  if (A2.ctrl === 'remote' && f !== A2) A2.ctrl = 'bot';
  if (f && f !== A1) f.ctrl = 'remote';   // red's controller comes and goes with versus (netVersus)
}
function netSetMode(mode) {
  net.mode = mode;
  if (netEls) for (const b of netEls.modes) b.classList.toggle('go', b.dataset.mode === mode);
  if (net.role === 'host' && net.link) { netSwapHome(); netVersus(mode === 'versus'); netSlotApply(); netSetStatus(netConnectedText()); }
}
const netConnectedText = () => net.mode === 'versus' ? 'Friend connected: they play red against you' + (twoOn() ? ', with bots beside you both' : '')
  : 'Friend connected: they control your teammate (blue)' + (twoOn() ? ', against two red bots' : '');
// Swap the two humans between the player body and the teammate body (see WHO HAS THE BALL above). Called the moment
// the teammate catches the ball online.
function netSwap() {
  const p = playerBody.translation(), m = { x: mate.x, z: mate.z, vx: mate.vx, vz: mate.vz, yaw: mate.yaw };
  Object.assign(mate, { x: p.x, z: p.z, px: p.x, pz: p.z, vx: pl.vx, vz: pl.vz, yaw: pl.yaw, pyaw: pl.yaw, receiving: false, plan: null, callT: -1, cooldown: 0.6 });
  mateBody.setTranslation({ x: p.x, y: FEET, z: p.z }, true); mateBody.setNextKinematicTranslation({ x: p.x, y: FEET, z: p.z });
  playerBody.setTranslation({ x: m.x, y: p.y, z: m.z }, true); playerBody.setNextKinematicTranslation({ x: m.x, y: p.y, z: m.z });
  pl.vx = m.vx; pl.vz = m.vz; pl.yaw = m.yaw;
  stickShot.held = false; stickShot.flick = null; stickShot.t0 = null;
  net.handler = net.handler === 'host' ? 'guest' : 'host';
  const g0 = net.guests[0]; if (g0 && g0.remote) for (const k of NET_EDGES) g0.seen[k] = g0.remote[k] || 0;   // presses made on the other body don't carry over
  // the catcher now holds the ball on the player body (the ball is already in the hands where they stood)
  if (ctl.state === 'mate') { ctl.state = 'free'; setState('held', 'online: ' + (net.handler === 'guest' ? 'friend' : 'host') + ' caught it, bodies swap'); }
  ctl.incoming = null;
  snapPrev();
  netColours();
  log('NET', 'Bodies swap: ' + (net.handler === 'guest' ? 'your friend' : 'you') + ' on the ball');
}
// colours follow the humans: the host's colour on whichever body the host plays
function netColours() {
  const a = NET_COL[net.handler], b = NET_COL[net.handler === 'host' ? 'guest' : 'host'];
  player.userData.headMat.color.set(a); skel.you.head.material.color.set(a);
  mateGroup.userData.headMat.color.set(b); skel.mate.head.material.color.set(b);
}
// back to the normal game (you on the player body) when the friend leaves
function netSwapHome() { if (net.handler === 'guest') { if (net.role === 'host') netSwap(); else { net.handler = 'host'; netColours(); } } }
// the friend's catch intent comes from their stick, like yours: held = keep running, released = set
const netMateIntent = () => { const r = net.handler === 'host' ? netRemote() : net.hostIn; return r && r.m > 0.2 ? 'continue' : 'set'; };

/* ---------------- transport ---------------- */
function netLoadPeer() {
  if (window.Peer) return Promise.resolve();
  return new Promise((ok, fail) => {
    const s = document.createElement('script'); s.src = NET_PEERJS;
    s.onload = ok; s.onerror = () => fail(new Error('Could not load PeerJS from the CDN'));
    document.head.appendChild(s);
  });
}
// an invite link: opening it skips the main menu and joins the room (src/main.js). Only from a web address, not a file.
const netInvite = code => /^https?:$/.test(location.protocol) ? ', or this link: ' + location.origin + location.pathname + '?join=' + code : '';
function netCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', b = new Uint8Array(5); crypto.getRandomValues(b);   // not Math.random: the game's randomness stays untouched
  return Array.from(b, v => A[v % A.length]).join('');
}
// wraps a PeerJS DataConnection or a BroadcastChannel (local test) into one shape
function netWrapPeer(conn, g) {
  const L = { send: o => { try { conn.send(o); } catch (e) {} }, close: () => conn.close() };
  conn.on('data', d => netOnData(d, g));
  conn.on('close', () => netLost('connection closed', g));
  conn.on('error', e => netLost('connection error: ' + (e && e.type || e), g));
  return L;
}
// HOST: one guest more (a lobby seats several; the old rooms hold one). The link to all of them is net.link.
function netAddGuest() { const g = { link: null, pid: null, remote: null, remoteAt: 0, seen: {}, name: '', rtt: null }; net.guests.push(g); netSyncLink(); return g; }
function netSyncLink() { net.link = net.guests.length ? { send: o => { for (const g of net.guests) if (g.link) g.link.send(o); }, close: () => { for (const g of net.guests) if (g.link) g.link.close(); } } : null; }
// the host's room is open to another guest? (lobby: while a seat is open; the old rooms: one friend)
const netRoomFree = () => net.lobby ? lobbyOpenSeats().length > 0 : !net.guests.length;
function netWrapLocal(name, me) {           // two tabs of one browser, for tests: no internet needed
  const ch = new BroadcastChannel('zball-net-' + name);
  ch.onmessage = e => { if (e.data && e.data.to === me) netOnData(e.data.d); };
  const other = me === 'host' ? 'guest' : 'host';
  return { send: o => ch.postMessage({ to: other, d: o }), close: () => { ch.postMessage({ to: other, d: { k: 'bye' } }); ch.close(); } };
}

// pub: a lobby on a listed id (zball-lobby-1 to -12, the first one free), found by Browse (src/lobby.js). Else the room code is the id.
async function netHost(local, pub) {
  if (gameMenu.title) gameMenu.close();   // starting online play leaves the main menu
  netLeave(true);
  net.code = netCode(); net.role = 'host'; net.lobbyId = ''; netSetStatus('Starting…');
  if (local) { net.local = netWrapLocal(net.code, 'host'); netSetStatus('Room ' + net.code + ': waiting for your friend (local test)'); return net.code; }
  try { await netLoadPeer(); } catch (e) { netSetStatus(e.message); net.role = 'off'; return; }
  let slot = 0;
  const start = () => {
    const id = pub ? NET_LOBBY + (++slot) : 'zball-' + net.code;
    if (pub && slot > NET_LOBBIES) { netSetStatus('All ' + NET_LOBBIES + ' public lobbies are in use. Make it private, or try later.'); net.role = 'off'; return; }
    const peer = net.peer = new Peer(id, { debug: 1, config: { iceServers: NET_ICE } });
    peer.on('open', () => {
      net.lobbyId = pub ? id : '';
      netSetStatus(pub ? 'Public lobby ' + slot + ' is listed' : 'Room ' + net.code + ': send this code to your friend' + netInvite(net.code)); log('NET', 'Hosting ' + (pub ? 'public lobby ' + slot : 'room ' + net.code));
      if (typeof lobbyOnOpen === 'function') lobbyOnOpen();
    });
    peer.on('connection', conn => {
      conn.on('open', () => {
        if (conn.metadata && conn.metadata.peek) { conn.send({ k: 'info', L: lobbyInfo() }); setTimeout(() => conn.close(), 400); return; }   // a browser reading the list
        if (!netRoomFree()) { conn.send({ k: 'full' }); setTimeout(() => conn.close(), 500); return; }
        const g = netAddGuest(); g.link = netWrapPeer(conn, g); netConnected(g);
      });
    });
    peer.on('error', e => {
      if (pub && e.type === 'unavailable-id') { try { peer.destroy(); } catch (x) {} start(); return; }   // someone else holds that lobby id: try the next
      netSetStatus('Network error: ' + (e.type || e.message || e)); log('NET', 'Peer error ' + (e.type || e));
    });
    peer.on('disconnected', () => { if (net.role === 'host' && net.peer === peer) { try { peer.reconnect(); } catch (e) {} } });
  };
  start();
  return net.code;
}
async function netJoin(code, local, id) {
  if (gameMenu.title) gameMenu.close();   // starting online play leaves the main menu
  code = id ? code : String(code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!id && code.length < 4) { netSetStatus('Type the room code your friend sent'); return; }
  netLeave(true);
  net.code = code; net.role = 'guest'; netSetStatus('Joining ' + code + '…');
  if (local) { net.link = netWrapLocal(code, 'guest'); net.link.send({ k: 'hello' }); netConnected(); return; }
  try { await netLoadPeer(); } catch (e) { netSetStatus(e.message); net.role = 'off'; return; }
  const peer = net.peer = new Peer(undefined, { debug: 1, config: { iceServers: NET_ICE } });
  peer.on('open', () => {
    const conn = peer.connect(id || 'zball-' + code, { reliable: true, serialization: 'json' });
    conn.on('open', () => { net.link = netWrapPeer(conn); net.link.send({ k: 'hello', name: '' }); netConnected(); });
    setTimeout(() => { if (net.role === 'guest' && !net.link) netSetStatus('No answer from room ' + code + '. Check the code, and that the host still has the game open.'); }, 12000);
  });
  peer.on('error', e => netSetStatus(e.type === 'peer-unavailable' ? 'No room ' + code + ' (check the code)' : 'Network error: ' + (e.type || e.message || e)));
}
function netConnected(g) {
  net.cnt = {}; net.hostIn = null; net.rx = net.rxPrev = null; net.lastP = ''; net.lastC = ''; net.lastDom = {};
  if (net.role === 'host') {
    if (net.lobby) { lobbyGuestJoined(g); netSlotApply(); toast('Player joined'); }
    else {
      if (net.mode === 'versus') netVersus(true);
      else if (!P.mateOn) mateSetOn(true);
      netSlotApply();
      mate.receiving = false; mate.plan = null; mate.callT = -1;
      netSetStatus(netConnectedText()); toast('Friend joined');
    }
  } else { netSetStatus('Connected to room ' + net.code + '. The host has the settings.'); netGuestLock(true); if (typeof lobbyOnJoined === 'function') lobbyOnJoined(); }
  log('NET', 'Connected as ' + net.role);
  netPanelOpen(false);
}
function netLost(why, g) {
  if (net.role === 'off') return;
  log('NET', 'Lost the connection (' + why + ')');
  const was = net.role;
  if (was === 'host') {
    if (g) { if (!net.guests.includes(g)) return; net.guests.splice(net.guests.indexOf(g), 1); } else net.guests.length = 0;   // the local test has one guest and no handle on it
    netSyncLink();
    if (net.lobby) { netSlotApply(); lobbyGuestLeft(); toast('A player left'); return; }
    if (net.guests.length) return;
  }
  netSwapHome();
  net.link = null;
  if (was === 'guest') { netGuestLock(false); net.role = 'off'; net.me = ''; net.ps = 0; gameMenu.guestPause(false); netSetStatus('Disconnected. Playing on your own again.'); toast('Disconnected'); snapPrev(); if (typeof lobbyOnLeft === 'function') lobbyOnLeft(why); }
  else { netVersus(false); netSlotApply(); netSetStatus('Friend left. Room ' + net.code + ' is still open.'); toast('Friend left'); }
  netPanelOpen(!net.lobby);
}
function netLeave(quiet) {
  if (net.link) { try { net.link.send({ k: 'bye' }); } catch (e) {} try { net.link.close(); } catch (e) {} }
  if (net.local) { try { net.local.close(); } catch (e) {} net.local = null; }
  if (net.peer) { try { net.peer.destroy(); } catch (e) {} net.peer = null; }
  const wasGuest = net.role === 'guest', wasLobby = net.lobby;
  netSwapHome();
  if (net.role === 'host') netVersus(false);
  net.guests = []; net.link = null; if (net.role === 'host') netSlotApply();
  net.role = 'off'; net.lobby = false; net.me = '';
  if (wasGuest) { snapPrev(); netGuestLock(false); net.mode = 'team'; rolesSwap('home', true); }
  if (!quiet) netSetStatus('Offline');
  if (typeof lobbyOnLeft === 'function') lobbyOnLeft('left', wasLobby);
}

/* ---------------- messages ---------------- */
function netOnData(d, g) {
  if (!d || typeof d !== 'object') return;
  g = g || net.guests[0];
  if (d.k === 'bye') { netLost('they left', net.role === 'host' ? g : null); return; }
  if (d.k === 'full') { netSetStatus('That room already has a friend in it'); netLeave(true); return; }
  if (d.k === 'ping') { const L = net.role === 'host' && g ? g.link : net.link; if (L) L.send({ k: 'pong', t: d.t }); return; }
  if (d.k === 'pong') { net.rtt = performance.now() - d.t; if (g) g.rtt = net.rtt; return; }
  if (d.k === 'chat') { netChatShow(d.t, false); return; }
  if (d.k === 'mark') { bugMark('friend'); return; }   // the other screen marked a glitch: mark it here too (src/buglog.js)
  if (net.role === 'host') {
    if (d.k === 'hello' && !net.guests.length && net.local) { const lg = netAddGuest(); lg.link = net.local; netConnected(lg); return; }
    if (!g) return;
    if (d.k === 'in') { g.remote = d; g.remoteAt = performance.now(); stickKeep(g.stick = g.stick || {}, d.rs); }
    else if (d.k === 'hello') { g.name = String(d.name || '').slice(0, 16); lobbyGuestHello(g); }
    else if (d.k === 'take') lobbyTake(g, d.pid);
  } else if (net.role === 'guest' && d.k === 'lobby') { net.me = d.me || ''; lobbyOnState(d.L); }
  else if (net.role === 'guest' && d.k === 'snap') {
    if (net.rx && d.n <= net.rx.n) return;
    const now = performance.now();
    if (net.rx) net.rxGap = Math.min(0.2, Math.max(1 / 60, 0.8 * net.rxGap + 0.2 * (now - net.rxAt) / 1000));
    net.rxAt = now; netApply(d); net.rx = d; if (d.lg) bugNetGot(d.lg);
  }
}

// primitives (and small plain objects of primitives) of a state object: what the drawing reads
function netPrims(o, depth = 0) {
  const out = {};
  for (const k in o) {
    if (k === 'move') continue;   // a built move (src/moves.js: tracks and marks) is a cache the guest rebuilds from the plan; stripped to { dur } it crashed the guest's shot and finish drawing
    const v = o[k], t = typeof v;
    if (v === null || t === 'number' || t === 'string' || t === 'boolean') out[k] = t === 'number' && !Number.isFinite(v) ? null : v;
    else if (t === 'object' && !Array.isArray(v) && depth < 2 && Object.getPrototypeOf(v) === Object.prototype) out[k] = netPrims(v, depth + 1);
  }
  return out;
}
const NET_OBJS = () => ({ pl, ctl, stance, mate, def, pdef, ballState, score, stickShot, roles });
const NET_DOM = ['board', 'toast'];
// ONLINE PAUSE (docs/menu-spec.md 7.11). Only the host pauses, and it pauses everyone: the host's menu is the pause. Resuming is a
// 2 s countdown shown on every screen, host included; the game steps again at zero. The guest's menu opens when the host pauses
// (Settings and Leave only) and closes when the countdown ends, never mid-countdown.
const NET_COUNT_MS = 2000;
const netCounting = () => net.role === 'host' && net.resumeAt > 0 && performance.now() < net.resumeAt;
const netResumeStart = () => { if (net.role === 'host' && net.link) net.resumeAt = performance.now() + NET_COUNT_MS; };
const netPauseCancel = () => { net.resumeAt = 0; };
function netPauseUi() {
  let el = document.getElementById('netpause');
  if (!el) { el = document.createElement('div'); el.id = 'netpause'; document.body.appendChild(el); }
  let txt = '';
  if (net.role === 'host' && netCounting()) txt = 'Resuming in ' + Math.ceil((net.resumeAt - performance.now()) / 1000) + '...';
  else if (net.role === 'guest' && net.ps === 2) txt = 'Resuming in ' + Math.max(1, Math.ceil((net.countAt - performance.now()) / 1000)) + '...';
  else if (net.role === 'guest' && net.ps === 1) txt = 'Paused by host';
  el.style.display = txt ? 'grid' : 'none'; el.classList.toggle('count', txt.startsWith('Resuming'));
  if (el.textContent !== txt) el.textContent = txt;
}
// HOST, once a frame: snapshot at 30 Hz, settings when they change
function netHostTick(dt) {
  if (net.role !== 'host' || !net.link) return;
  net.snapT += dt;
  if (net.snapT < 1 / 30) return;
  net.snapT = 0;
  const b = ballBody.translation(), q = ballBody.rotation(), p = playerBody.translation(), dfb = defBody.translation();
  const cnt = netCounting(), s = { k: 'snap', ps: gameMenu.paused ? 1 : cnt ? 2 : 0, ra: cnt ? Math.round(net.resumeAt - performance.now()) : 0, n: ++net.snapSeq, t: simTime, h: net.handler, m: net.mode, b: [b.x, b.y, b.z, q.x, q.y, q.z, q.w], p: [p.x, p.y, p.z], d: [dfb.x, dfb.y, dfb.z], o: {} };
  const objs = NET_OBJS(); for (const k in objs) s.o[k] = netPrims(objs[k]);
  s.c = [CTX.att.id, CTX.dfn.id, CTX.off.id, CTX.help ? CTX.help.id : ''];   // who plays which role (2v2 binds by it)
  if (CTX.help) s.hl = netPrims(CTX.help.h);
  if (fatigueOn()) s.ft = players.map(q => q.fat ? [Math.round(q.fat.s * 1000) / 1000, Math.round(q.fat.c * 1000) / 1000] : null);   // M77: each bar and maximum, for the guest's bars
  // the settings and every player's build (kit), when they change and with every new matchup: the guest binds the
  // matchup from this snapshot, and has to draw each body at the host's size from the first frame of it
  const cs = s.c.join();
  if (net.snapSeq % 30 === 1 || cs !== net.lastC) {
    const K = players.map(p => [p.kit.off, p.kit.def]), ps = JSON.stringify([P, K]);
    if (ps !== net.lastP || cs !== net.lastC) { net.lastP = ps; s.P = P; s.K = K; }
    net.lastC = cs;
  }
  s.sc = shotCall ? { ...shotCall, until: shotCall.until === Infinity ? -1 : shotCall.until - performance.now() } : null;   // the make chance call-out
  for (const id of NET_DOM) {
    const el = $(id); if (!el) continue;
    const v = el.innerHTML + '|' + el.style.cssText + '|' + el.className;
    if (v !== net.lastDom[id] || net.snapSeq % 15 === 0) { net.lastDom[id] = v; (s.dom = s.dom || {})[id] = [el.innerHTML, el.style.cssText, el.className]; }
  }
  const lg = bugNetRow(); if (lg) s.lg = lg;         // the bug log's newest row, for the guest's file (src/buglog.js)
  const cues = fxNetTake(); if (cues) s.fx = cues;   // sounds, callouts and shakes for the guest's screen (src/fx.js)
  net.link.send(s);
  netPing();
}
function netPing() { const now = performance.now(); if (net.link && now - net.pingT > 1000) { net.pingT = now; net.link.send({ k: 'ping', t: now }); } }
// GUEST: put the host's state into this copy of the game (no physics step). prev/cur are the blend ends for drawing.
function netApply(s) {
  if ('ps' in s) {
    const was = net.ps; net.ps = s.ps; if (s.ps === 2) net.countAt = performance.now() + s.ra;
    if (s.ps === 1 && was !== 1) gameMenu.guestPause(true); else if (s.ps === 0 && was) gameMenu.guestPause(false);
  }
  if (s.m && s.m !== net.mode) { net.mode = s.m; netSetStatus('Connected to room ' + net.code + ': ' + (net.mode === 'versus' ? 'you are red, against the host' : 'you are light blue, the host\'s teammate') + '. The host has the settings.'); }
  if (s.o.roles && s.o.roles.pl !== roles.pl) {   // possession changed on the host: bind the same matchup here, no blending across it
    rolesSwap(s.o.roles.pl, true);
    defBody.setTranslation({ x: s.d[0], y: s.d[1], z: s.d[2] }, false); playerBody.setTranslation({ x: s.p[0], y: s.p[1], z: s.p[2] }, false);
    pl.yaw = s.o.pl.yaw; def.yaw = s.o.def.yaw; readCur(); prev.b.copy(cur.b); prev.bq.copy(cur.bq); prev.p.copy(cur.p); prev.yaw = cur.yaw;
  }
  if (s.P) {
    bugEvent('net', 'Settings (P) received from the host with snapshot ' + s.n);
    const mateWas = P.mateOn, defWas = P.defOn, twoWas = twoOn();
    Object.assign(P, s.P);
    if (P.mateOn !== mateWas) mateSetOn(P.mateOn, true);
    if (P.defOn !== defWas) { P.defOn = defWas; defSetOn(s.P.defOn, true); }
    if (twoOn() !== twoWas) { if (twoOn()) bindFor(teamLead(roles.pl)); else bindOne(); }
  }
  if (s.c && twoOn() && (CTX.att.id !== s.c[0] || CTX.off.id !== s.c[2])) {   // 2v2: bind the host's matchup, no blending across it
    const att = players.find(p => p.id === s.c[0]);
    if (att) {
      bindFor(att);
      defBody.setTranslation({ x: s.d[0], y: s.d[1], z: s.d[2] }, false); playerBody.setTranslation({ x: s.p[0], y: s.p[1], z: s.p[2] }, false);
      Object.assign(mate, { x: s.o.mate.x, z: s.o.mate.z, yaw: s.o.mate.yaw });
      if (s.hl && CTX.help) Object.assign(CTX.help.h, s.hl);
      pl.yaw = s.o.pl.yaw; def.yaw = s.o.def.yaw; readCur(); prev.b.copy(cur.b); prev.bq.copy(cur.bq); prev.p.copy(cur.p); prev.yaw = cur.yaw;
    }
  }
  if (s.h && s.h !== net.handler) {               // the bodies swapped: no blending across the jump
    net.handler = s.h; netColours();
    mate.x = s.o.mate.x; mate.z = s.o.mate.z; mate.yaw = s.o.mate.yaw;
    defBody.setTranslation({ x: s.d[0], y: s.d[1], z: s.d[2] }, false); def.yaw = s.o.def.yaw;
    ballBody.setTranslation({ x: s.b[0], y: s.b[1], z: s.b[2] }, false); playerBody.setTranslation({ x: s.p[0], y: s.p[1], z: s.p[2] }, false);
    pl.yaw = s.o.pl.yaw; readCur(); prev.b.copy(cur.b); prev.bq.copy(cur.bq); prev.p.copy(cur.p); prev.yaw = cur.yaw;
  }
  // The host's builds and settings go in after the matchup is bound: binding keeps what P said for the pair bound
  // before and loads this copy's own kits, which are not the host's. Each body is then the host's size at once
  // (a guest used to draw a player at its own default size, feet off the floor, until the next settings message).
  if (s.ft) s.ft.forEach((f, i) => { const q = players[i]; if (q && f) { const F = fatOf(q); F.s = f[0]; F.c = f[1]; } });   // M77: the host's bars (src/fatigue.js)
  if (s.K) s.K.forEach((k, i) => { const p = players[i]; if (p && k) { p.kit.off = { ...k[0] }; p.kit.def = { ...k[1] }; } });
  if (s.P) { Object.assign(P, s.P); applyPlayerSize(); }
  const mx = mate.x, mz = mate.z, myaw = mate.yaw, dt0 = defBody.translation(), dyaw = def.yaw;
  prev.b.copy(cur.b); prev.bq.copy(cur.bq); prev.p.copy(cur.p); prev.yaw = cur.yaw;
  const objs = NET_OBJS();
  for (const k in s.o) if (objs[k]) Object.assign(objs[k], s.o[k]);
  simTime = s.t;
  if ('sc' in s) shotCall = s.sc ? { ...s.sc, until: s.sc.until < 0 ? Infinity : performance.now() + s.sc.until } : null;
  ballBody.setTranslation({ x: s.b[0], y: s.b[1], z: s.b[2] }, false);
  ballBody.setRotation({ x: s.b[3], y: s.b[4], z: s.b[5], w: s.b[6] }, false);
  playerBody.setTranslation({ x: s.p[0], y: s.p[1], z: s.p[2] }, false);
  defBody.setTranslation({ x: s.d[0], y: s.d[1], z: s.d[2] }, false);
  mate.px = mx; mate.pz = mz; mate.pyaw = myaw;
  if (s.hl && CTX.help) { const h = CTX.help.h, x = h.x, z = h.z, yaw = h.yaw; Object.assign(h, s.hl, { px: x, pz: z, pyaw: yaw }); }
  def.px = dt0.x; def.py = dt0.y; def.pz = dt0.z; def.pyaw = dyaw;
  readCur();
  if (s.fx) fxNetGive(s.fx);
  if (s.dom) for (const id in s.dom) { const el = $(id); if (el) { const [h, css, cls] = s.dom[id]; if (el.innerHTML !== h) el.innerHTML = h; el.style.cssText = css; el.className = cls; } }
}
// GUEST, once a frame instead of the physics: send the pad, return the blend (0..1) between the last two snapshots
function netGuestFrame() {
  const inp = bugPad(netLocalPad(gameMenu.filter(input.sample())));
  const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = -fz, rz = fx;   // the stick is camera relative: turn it into a court direction
  const wx = inp.x * rx + inp.y * fx, wz = inp.x * rz + inp.y * fz, m = Math.hypot(wx, wz);
  const c = net.cnt; for (const k of NET_EDGES) if (inp[k]) c[k] = (c[k] || 0) + 1;
  frameInput = { x: inp.x, y: inp.y, sprint: !!inp.sprint, protect: !!inp.protect };
  const rs = inp.rs || { x: 0, y: 0, m: 0 };
  netGuestHoldStep(rs);
  const h = net.hold, rh = h ? Math.round(h.done ? h.ms : performance.now() - h.t0) : 0;
  if (net.link) { net.link.send({ k: 'in', x: m > 1e-6 ? wx / m : 0, z: m > 1e-6 ? wz / m : 0, m: Math.min(1, m), sprint: !!inp.sprint, protect: !!inp.protect, rs: { x: rs.x, y: rs.y, m: rs.m }, rh, rhOk: !!(h && h.ok), ...c }); netPing(); }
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
  panel.innerHTML = '<h2>Play online with a friend</h2><p>You host, your friend joins with the code, and you play as teammates: whoever has the ball dribbles, shoots and passes as usual. Or play against each other: your friend is red. Both of you need a pad. This only works from the downloaded file (zball.html), not the claude.ai link.</p>' +
    '<div class="row"><span style="align-self:center">Your friend plays:</span><button class="go" data-mode="team" type="button">Teammate</button><button data-mode="versus" type="button">Against you (red)</button></div>' +
    '<div class="row"><button class="go" id="nethost" type="button">Host a game</button><button id="netleave" type="button">Leave</button><button id="netlog" type="button">Export bug log</button></div>' +
    '<div class="code" id="netcode"></div><div class="row"><input id="netin" maxlength="8" placeholder="Room code" aria-label="Room code" autocomplete="off" spellcheck="false"><button class="go" id="netjoin" type="button">Join</button></div>' +
    '<p class="st" id="netst">Offline</p><p id="netrtt"></p>';
  document.body.appendChild(btn); document.body.appendChild(panel);
  netEls = { panel, status: panel.querySelector('#netst'), code: panel.querySelector('#netcode'), rtt: panel.querySelector('#netrtt'), inp: panel.querySelector('#netin'), modes: [...panel.querySelectorAll('[data-mode]')] };
  for (const b of netEls.modes) b.addEventListener('click', () => { if (net.role !== 'guest') netSetMode(b.dataset.mode); canvas.focus(); });
  btn.addEventListener('click', () => { netPanelOpen(); canvas.focus(); });
  panel.querySelector('#nethost').addEventListener('click', async () => { const c = await netHost(); netEls.code.textContent = c || ''; canvas.focus(); });
  panel.querySelector('#netjoin').addEventListener('click', () => { netEls.code.textContent = ''; netJoin(netEls.inp.value); canvas.focus(); });
  panel.querySelector('#netleave').addEventListener('click', () => { netLeave(); netEls.code.textContent = ''; });
  panel.querySelector('#netlog').addEventListener('click', () => { bugExport(); canvas.focus(); });   // the guest has no game menu: this is their button
  netEls.inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') panel.querySelector('#netjoin').click(); });
  netEls.inp.addEventListener('keyup', e => e.stopPropagation());
  setInterval(() => { netEls.rtt.textContent = net.link && net.rtt != null ? 'Round trip ' + Math.round(net.rtt) + ' ms' : ''; btn.textContent = net.link ? (net.role === 'host' ? 'Online: hosting' : 'Online: joined') : 'Play online'; }, 500);
  addEventListener('beforeunload', () => netLeave(true));
}
/* ---------------- text chat ----------------
   Enter opens a small box while a friend is linked, Enter sends, Escape cancels. The box is a real input: it keeps its
   keys to itself (as the room code box does), and opening it releases any held game key. Messages show bottom left
   for a few seconds and fade. They ride the same link as everything else ({ k: 'chat', t }). */
const NET_CHAT_MAX = 120, NET_CHAT_SHOW_MS = 7000;
let netChatEls = null;
function netChatShow(text, mine) {
  if (!netChatEls || typeof text !== 'string') return;
  const line = document.createElement('div'); line.className = mine ? 'me' : 'them';
  line.textContent = (mine ? 'You: ' : 'Friend: ') + text.slice(0, NET_CHAT_MAX);
  netChatEls.log.appendChild(line);
  while (netChatEls.log.children.length > 4) netChatEls.log.firstChild.remove();
  setTimeout(() => line.classList.add('old'), NET_CHAT_SHOW_MS);
  setTimeout(() => line.remove(), NET_CHAT_SHOW_MS + 800);
}
function netChatOpen(open) {
  if (!netChatEls) return;
  netChatEls.inp.style.display = open ? 'block' : 'none';
  if (open) { keys.clear(); netChatEls.inp.value = ''; netChatEls.inp.focus(); } else { netChatEls.inp.blur(); canvas.focus(); }
}
if (typeof window.RTCPeerConnection === 'function' && document.body && document.body.appendChild) {
  const css = document.createElement('style');
  css.textContent = '#netchat{position:fixed;left:12px;bottom:12px;z-index:25;width:min(300px,calc(100vw - 24px));font:600 15px/1.3 "Barlow Condensed",system-ui,sans-serif;pointer-events:none}' +
    '#netchat div.me,#netchat div.them{margin-top:3px;padding:2px 8px;border-radius:4px;background:rgba(10,20,22,.72);color:#f3efe6;transition:opacity .8s;word-break:break-word}' +
    '#netchat div.them{color:#ffd23f}#netchat div.old{opacity:0}' +
    '#netchat input{display:none;box-sizing:border-box;width:100%;margin-top:4px;font:600 15px "Barlow Condensed",system-ui,sans-serif;background:rgba(10,20,22,.9);color:#fff;border:1px solid #3c5b5d;border-radius:4px;padding:3px 8px;pointer-events:auto}';
  document.head.appendChild(css);
  const box = document.createElement('div'); box.id = 'netchat';
  const log = document.createElement('div'), inp = document.createElement('input');
  inp.maxLength = NET_CHAT_MAX; inp.placeholder = 'Message to your friend (Enter sends, Esc cancels)'; inp.setAttribute('aria-label', 'Chat message'); inp.autocomplete = 'off'; inp.spellcheck = false;
  box.appendChild(log); box.appendChild(inp); document.body.appendChild(box);
  netChatEls = { log, inp };
  inp.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Enter') { const t = inp.value.trim(); if (t && net.link) { net.link.send({ k: 'chat', t }); netChatShow(t, true); } netChatOpen(false); }
    else if (e.key === 'Escape') netChatOpen(false);
  });
  inp.addEventListener('keyup', e => e.stopPropagation());
  inp.addEventListener('blur', () => { inp.style.display = 'none'; });
  addEventListener('keydown', e => {
    if (e.code !== 'Enter' || e.repeat || !net.link || e.target === inp) return;
    if (e.target.closest && e.target.closest('input, textarea, .lil-gui, #logp')) return;
    if ((typeof gameMenu !== 'undefined' && gameMenu.open) || (typeof statsView !== 'undefined' && statsView.open)) return;
    e.preventDefault(); netChatOpen(true);
  });
}
// test hooks (tools/net-test.js): two tabs of one browser over a BroadcastChannel
window.__net = { net, countMs: NET_COUNT_MS, simTime: () => simTime, hostLocal: () => netHost(true), joinLocal: code => netJoin(code, true), leave: () => netLeave(), setMode: netSetMode };
