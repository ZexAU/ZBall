// lobby.js: online lobbies. The online version of the Players step: the host picks the mode, each team shows its slots,
// a player clicks an open box to take that slot, and bots play every slot nobody takes.
//
// SEATS. 1v1 has two (blue 1 is the host, red 1), 2v2 has four (blue 1 the host, blue 2, red 1, red 2). A guest's seat is
// a player id (g.pid in src/net.js); that player gets the 'remote' controller (netSlotApply) and plays on the guest's PC.
// Every other player stays a bot. The host keeps the settings and every admin tool: guests only ever send their pad and
// 'take' (which open seat they want). Seats stay open after the game starts, so a late player takes over a bot.
//
// FINDING LOBBIES. The free PeerJS broker cannot list rooms, so public lobbies sit on fixed ids, zball-lobby-1 to -12
// (NET_LOBBY in src/net.js): the host takes the first free one. Browsing connects to each id with a "peek" flag; a live
// lobby answers with its seats and hangs up, a missing one answers peer-unavailable. So the list is always live, with no
// server of ours and nothing stale. A private lobby takes the room code as its id instead and is not listed.
//
// The host's game is paused while the lobby is open and not started. Nothing here runs until someone opens a lobby.
'use strict';

let LB = null;   // host: { fmt, state: 'lobby' | 'playing', n } while a lobby is open
const LV = { view: null, show: false, mode: 'room', L: null, found: [], busy: false, token: 0 };   // this screen: what the overlay shows

const LOBBY_SEATS = { '1v1': ['home1', 'away1'], '2v2': ['home1', 'home2', 'away1', 'away2'] };
const LOBBY_PICK = ['away1', 'home2', 'away2'];   // the order a new guest is seated in
const seatTeam = pid => pid.startsWith('home') ? 'home' : 'away';
const seatName = pid => (seatTeam(pid) === 'home' ? 'Blue ' : 'Red ') + pid.slice(-1);

/* ---------------- host ---------------- */
const lobbyGuestAt = pid => net.guests.find(g => g.pid === pid) || null;
// A seat is Blue 1, Blue 2, Red 1, Red 2 (the menu spec's slots), filled by Host, Friend, Open (a human may take it) or Bot (closed by the host).
function lobbyOpenSeats() { if (!LB) return []; return LOBBY_SEATS[LB.fmt].filter(pid => pid !== 'home1' && !lobbyGuestAt(pid) && !LB.bots.has(pid)); }
function lobbyState() {
  return { name: 'Lobby', fmt: LB.fmt, court: RULE_MODES[P.rulesMode] || '', state: LB.state, id: net.lobbyId, code: net.lobbyId ? '' : net.code,
    seats: LOBBY_SEATS[LB.fmt].map(pid => { const g = lobbyGuestAt(pid); return { pid, who: pid === 'home1' ? 'host' : g ? 'guest' : LB.bots.has(pid) ? 'bot' : 'open', label: seatName(pid), name: pid === 'home1' ? 'Host' : g ? g.name : '' }; }) };
}
const lobbyInfo = () => LB ? Object.assign(lobbyState(), { open: lobbyOpenSeats().length }) : { fmt: '', seats: [], open: 0 };
function lobbyBroadcast() {
  if (!LB || net.role !== 'host') return;
  const L = lobbyState();
  for (const g of net.guests) if (g.link) g.link.send({ k: 'lobby', me: g.pid || '', L });
  LV.L = L; lobbyRender();
}
function lobbyGuestJoined(g) {   // seated the moment they connect (first open seat, red first); they can click another box
  const pid = LOBBY_PICK.find(p => LOBBY_SEATS[LB.fmt].includes(p) && !lobbyGuestAt(p));
  g.pid = pid || null; g.name = 'Player ' + (++LB.n);
  log('NET', 'Lobby: ' + g.name + ' takes ' + (pid ? seatName(pid) : 'no seat'));
}
function lobbyGuestHello(g) { lobbyBroadcast(); }
// HOST: an empty seat is Open (a friend may take it) or Bot (closed). A click on it switches.
function lobbySeatToggle(pid) { if (!LB || pid === 'home1' || lobbyGuestAt(pid) || !LOBBY_SEATS[LB.fmt].includes(pid)) return; LB.bots.has(pid) ? LB.bots.delete(pid) : LB.bots.add(pid); lobbyBroadcast(); }
function lobbyTake(g, pid) {
  if (!LB || !LOBBY_SEATS[LB.fmt].includes(pid) || pid === 'home1' || lobbyGuestAt(pid) || LB.bots.has(pid)) return;
  g.pid = pid; netSlotApply(); log('NET', 'Lobby: ' + g.name + ' moves to ' + seatName(pid)); lobbyBroadcast();
}
function lobbyKick(pid) {
  const g = lobbyGuestAt(pid); if (!g) return;
  try { g.link.send({ k: 'bye' }); g.link.close(); } catch (e) {}
  netLost('kicked', g);
}
function lobbyGuestLeft() { lobbyBroadcast(); }
function lobbyOnOpen() { lobbyRender(); }   // the broker took our id
// HOST: open a lobby for the game the Play flow just set up. pub: listed in Browse; else the code is the way in.
function lobbyHost(fmt, pub) {
  netHost(false, !!pub);
  net.lobby = true; net.mode = fmt === '2v2' ? 'team' : 'versus';
  LB = { fmt, state: 'lobby', n: 1, bots: new Set() };   // bots: seats the host closed to joiners
  LV.show = true; LV.mode = 'room'; LV.L = lobbyState(); lobbyRender();
  log('NET', 'Lobby opened: ' + fmt + (pub ? ', public' : ', private'));
}
function lobbyStart() {
  if (!LB || net.role !== 'host') return;
  LB.state = 'playing'; LV.show = false;
  netSlotApply(); rulesStart();   // a fresh game with whoever sits where
  log('NET', 'Lobby: game starts with ' + (1 + net.guests.length) + ' people');
  lobbyBroadcast(); lobbyRender();
}
function lobbyClose() { netLeave(); LB = null; LV.show = false; lobbyRender(); }
setInterval(() => { if (LB && net.guests.length) lobbyBroadcast(); }, 3000);   // a guest that missed a message catches up
const lobbyPaused = () => !!LB && net.role === 'host' && LB.state === 'lobby' && LV.show;

/* ---------------- guest ---------------- */
// A guest sees the lobby only once the host sends a lobby state (lobbyOnState). A room opened without a lobby (the online panel) never does,
// and showing the screen at the join would leave the guest behind it with the pad swallowed (src/menu.js filter).
function lobbyOnJoined() { LV.show = false; LV.mode = 'room'; LV.L = null; lobbyRender(); }
function lobbyOnState(L) { LV.L = L; if (L.state === 'playing') { if (LV.show && LV.mode === 'room') LV.show = false; } else if (!LV.show) LV.show = true; lobbyRender(); }
function lobbyOnLeft(why, wasLobby) {
  if (net.role === 'guest') return;
  if (LV.mode === 'room' && LV.show) { LV.show = false; if (why && why !== 'left') toast('Left the lobby'); }
  if (net.role === 'off') LB = null;
  lobbyRender();
}

/* ---------------- browse ---------------- */
async function lobbyBrowse() {
  if (gameMenu.title) gameMenu.close();
  LV.show = true; LV.mode = 'browse'; LV.found = []; LV.busy = true; const tok = ++LV.token; lobbyRender();
  try { await netLoadPeer(); } catch (e) { LV.busy = false; netSetStatus(e.message); lobbyRender(); return; }
  if (tok !== LV.token) return;
  const peer = new Peer(undefined, { debug: 0, config: { iceServers: NET_ICE } });
  const done = () => { if (tok === LV.token) { LV.busy = false; lobbyRender(); } try { peer.destroy(); } catch (e) {} };
  peer.on('error', () => {});   // peer-unavailable: that lobby id is free
  peer.on('open', () => {
    for (let i = 1; i <= NET_LOBBIES; i++) {
      const id = NET_LOBBY + i, c = peer.connect(id, { reliable: true, serialization: 'json', metadata: { peek: true } });
      c.on('data', d => { if (d && d.k === 'info' && tok === LV.token) { LV.found.push({ id, n: i, L: d.L }); LV.found.sort((a, b) => a.n - b.n); lobbyRender(); } });
      c.on('error', () => {});
    }
    setTimeout(done, 4500);
  });
  setTimeout(() => { if (LV.busy && tok === LV.token) done(); }, 9000);
}
function lobbyJoin(id, n) { LV.token++; netJoin('Lobby ' + n, false, id); }
function lobbyBack() { LV.show = false; LV.token++; lobbyRender(); gameMenu.showTitle(true); }

/* ---------------- the screen ---------------- */
const lobbyEl = document.createElement('div');
lobbyEl.id = 'lobby';
lobbyEl.innerHTML = '<div class="box"><header><b></b><span></span></header><div class="body"></div><p class="st"></p><footer></footer></div>';
document.body.appendChild(lobbyEl);
{
  const css = document.createElement('style');
  css.textContent = '#lobby{position:fixed;inset:0;display:none;place-items:center;background:radial-gradient(ellipse at 50% 40%,rgba(10,20,22,.6),rgba(3,8,9,.9));z-index:1600;font-family:"Barlow Condensed",system-ui,sans-serif;color:#f3efe6}' +
    '#lobby.open{display:grid}#lobby .box{width:min(640px,calc(100vw - 24px));max-height:calc(100vh - 24px);display:flex;flex-direction:column;padding:14px 18px 12px;background:rgba(10,20,22,.96);border-top:5px solid #ff7a2f;border-radius:8px;box-shadow:0 10px 40px rgba(0,0,0,.6)}' +
    '#lobby header{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:8px}#lobby header b{font-size:30px;font-weight:700}#lobby header span{font-size:15px;font-weight:600;color:#ffb27f;text-transform:uppercase;letter-spacing:.08em}' +
    '#lobby .body{overflow-y:auto;flex:1 1 auto}#lobby .teams{display:grid;grid-template-columns:1fr 1fr;gap:12px}#lobby .team h3{margin:0 0 6px;font-size:15px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#9fb1ae}' +
    '#lobby .team.home h3{color:#7fb6ff}#lobby .team.away h3{color:#ff8a80}' +
    '#lobby .seat{position:relative;display:flex;flex-direction:column;justify-content:center;min-height:64px;margin-bottom:8px;padding:6px 12px;border:2px solid #2b4a4c;border-radius:6px;background:#10272a;font-size:21px;font-weight:600}' +
    '#lobby .seat small{font-size:14px;font-weight:500;color:#9fb1ae}#lobby .seat.open{border-style:dashed;background:transparent;color:#9fb1ae}#lobby .seat.open.can{cursor:pointer;color:#ffd23f;border-color:#ff7a2f}#lobby .seat.open.can:hover{background:#1d3537}' +
    '#lobby .seat.me{border-color:#ffd23f;background:#1d3537}#lobby .seat .x{position:absolute;right:6px;top:4px;border:0;background:none;color:#ff8a80;font:700 22px sans-serif;cursor:pointer}' +
    '#lobby .row{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:46px;padding:4px 10px;border-radius:4px;background:#10272a;margin-bottom:6px;font-size:20px}#lobby .row small{color:#9fb1ae;font-size:15px}' +
    '#lobby button.b{font:700 20px "Barlow Condensed",system-ui,sans-serif;color:#0f1d1f;background:#ffb27f;border:0;border-radius:6px;padding:8px 16px;min-height:42px;cursor:pointer}#lobby button.b.go{background:#ffd23f}#lobby button.b.q{background:#2b4a4c;color:#f3efe6}#lobby button.b:disabled{opacity:.45;cursor:default}' +
    '#lobby footer{display:flex;flex-wrap:wrap;gap:8px;padding-top:10px;margin-top:6px;border-top:1px solid rgba(255,255,255,.12)}#lobby .st{min-height:1.3em;margin:8px 2px 0;font-size:15px;color:#c9d6d3}' +
    '#lobby input{font:700 20px "Barlow Condensed",system-ui,sans-serif;text-transform:uppercase;width:120px;padding:6px 8px;border-radius:5px;border:1px solid #2b4a4c;background:#0a1416;color:#f3efe6}' +
    '#lobby .padsel{outline:3px solid #ffd23f;outline-offset:2px}' +
    '@media(max-width:520px){#lobby .teams{grid-template-columns:1fr}}';
  document.head.appendChild(css);
}
// The pad drives the lobby screen: d-pad or stick to a seat or button, Cross presses it, Circle goes back (src/menu.js padOverlay).
const lobbyPad = padOverlay(lobbyEl, '.seat.can, .seat .x, button.b, input', () => {
  if (LV.mode === 'browse') lobbyBack();
  else if (net.role === 'host' && LB && LB.state === 'playing') { LV.show = false; lobbyRender(); }
});
const lobbyPadActive = () => LV.show;
const lobbyPadPoll = () => lobbyPad.poll(LV.show);
const lobbyQ = s => lobbyEl.querySelector(s);
const lobbyMk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const lobbyBtn = (text, cls, fn) => { const b = lobbyMk('button', 'b ' + (cls || ''), text); b.type = 'button'; b.addEventListener('click', e => { e.stopPropagation(); fn(); }); return b; };
function lobbyRender() {
  lobbyEl.classList.toggle('open', LV.show);
  if (!LV.show) return;
  const body = lobbyQ('.body'), foot = lobbyQ('footer'), head = lobbyQ('header b'), sub = lobbyQ('header span');
  body.textContent = ''; foot.textContent = '';
  lobbyQ('.st').textContent = net.status || '';
  if (LV.mode === 'browse') {
    head.textContent = 'Online lobbies'; sub.textContent = LV.busy ? 'Looking…' : LV.found.length + ' open';
    for (const f of LV.found) {
      const L = f.L, row = lobbyMk('div', 'row'), t = lobbyMk('span', '', 'Lobby ' + f.n + ' · ' + L.fmt + ' · ' + L.court);
      const humans = L.seats.filter(s => s.who !== 'open').length, left = L.seats.length - humans;
      t.appendChild(lobbyMk('small', '', '  ' + humans + ' of ' + L.seats.length + ' people' + (L.state === 'playing' ? ' · in game' : '')));
      row.appendChild(t); row.appendChild(lobbyBtn(left ? 'Join' : 'Full', left ? 'go' : 'q', () => left && lobbyJoin(f.id, f.n)));
      body.appendChild(row);
    }
    if (!LV.found.length && !LV.busy) body.appendChild(lobbyMk('div', 'row', 'No public lobbies right now. Host one from Play, or use a room code.'));
    const code = lobbyMk('input'); code.maxLength = 8; code.placeholder = 'Room code';
    code.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') go.click(); }); code.addEventListener('keyup', e => e.stopPropagation());
    const go = lobbyBtn('Join code', '', () => netJoin(code.value));
    foot.append(code, go, lobbyBtn('Refresh', 'q', lobbyBrowse), lobbyBtn('Back', 'q', lobbyBack));
    return;
  }
  const L = LV.L, host = net.role === 'host';
  head.textContent = L ? 'Lobby · ' + L.fmt : 'Joining…';
  sub.textContent = L ? L.court + (L.id ? ' · public' : L.code ? ' · room ' + L.code : '') : '';
  if (L) {
    const me = host ? 'home1' : net.me;
    const teams = lobbyMk('div', 'teams');
    for (const team of ['home', 'away']) {
      const col = lobbyMk('div', 'team ' + team); col.appendChild(lobbyMk('h3', '', team === 'home' ? 'Blue team' : 'Red team'));
      for (const s of L.seats.filter(s => seatTeam(s.pid) === team)) {
        const el = lobbyMk('div', 'seat' + (s.pid === me ? ' me' : '') + (s.who === 'open' || s.who === 'bot' ? ' open' : ''));
        if (s.who === 'bot') {
          el.appendChild(lobbyMk('span', '', s.label + ': Bot')); el.appendChild(lobbyMk('small', '', host ? 'Closed to joiners. Click to open it' : 'A bot plays it'));
          if (host) { el.classList.add('can'); el.addEventListener('click', () => lobbySeatToggle(s.pid)); }
        } else if (s.who === 'open') {
          el.appendChild(lobbyMk('span', '', host ? s.label + ': Open' : s.label + ': click to join')); el.appendChild(lobbyMk('small', '', host ? 'A bot plays it until someone joins. Click to make it a Bot' : 'A bot plays it until someone takes it'));
          if (host) { el.classList.add('can'); el.addEventListener('click', () => lobbySeatToggle(s.pid)); }
          else { el.classList.add('can'); el.addEventListener('click', () => net.link && net.link.send({ k: 'take', pid: s.pid })); }
        } else {
          el.appendChild(lobbyMk('span', '', (s.who === 'host' ? 'Host' : s.name) + (s.pid === me ? ' (you)' : '')));
          el.appendChild(lobbyMk('small', '', s.who === 'host' ? 'Controls the settings' : 'Online player'));
          if (host && s.who === 'guest') { const x = lobbyMk('button', 'x', '×'); x.title = 'Remove this player'; x.addEventListener('click', e => { e.stopPropagation(); lobbyKick(s.pid); }); el.appendChild(x); }
        }
        col.appendChild(el);
      }
      teams.appendChild(col);
    }
    body.appendChild(teams);
    if (host && L.code) { const u = /^https?:$/.test(location.protocol) ? location.origin + location.pathname + '?join=' + L.code : ''; body.appendChild(lobbyMk('div', 'row', 'Room code ' + L.code + (u ? '  ·  ' + u : ''))); }
  }
  if (host) {
    const playing = LB && LB.state === 'playing';
    foot.append(lobbyBtn(playing ? 'Back to the game' : 'Start game', 'go', () => playing ? (LV.show = false, lobbyRender()) : lobbyStart()), lobbyBtn('Close lobby', 'q', lobbyClose));
  } else foot.append(lobbyBtn('Leave lobby', 'q', () => { netLeave(); LV.show = false; lobbyRender(); gameMenu.showTitle(true); }));
}
// the host can bring the lobby screen back from the pause menu
function lobbyReopen() { if (LB) { LV.show = true; LV.mode = 'room'; LV.L = lobbyState(); lobbyRender(); } }
addEventListener('keydown', e => {
  if (!LV.show || e.target.tagName === 'INPUT') return;
  if (e.code === 'Enter' && LV.mode === 'room' && net.role === 'host' && LB && LB.state === 'lobby') { lobbyStart(); e.preventDefault(); e.stopImmediatePropagation(); }
  else if (e.code === 'Escape' && LV.mode === 'browse') { lobbyBack(); e.preventDefault(); e.stopImmediatePropagation(); }
}, true);
setInterval(() => { if (LV.show) { const st = lobbyQ('.st'); if (st.textContent !== (net.status || '')) st.textContent = net.status || ''; } }, 500);
