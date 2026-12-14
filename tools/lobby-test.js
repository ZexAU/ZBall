// lobby-test.js: online lobby smoke test. Three tabs of one headless browser use a fake PeerJS (BroadcastChannel, no
// internet). The host opens a public 2v2 lobby; two others find it in Browse, join, one clicks another seat; the host
// starts; the seats drive their players; the host removes one. Checks the host's seats, controllers and the guests' views.
//   node tools/lobby-test.js
const { open, launch, ROOT } = require('./page');
const FAKE = () => {
  const bc = new BroadcastChannel('fakepeer'), peers = new Map(), conns = new Map(); let n = 0;
  const tick = f => setTimeout(f, 0);
  class Conn {
    constructor(peer, cid, side, meta) { this.peer = peer; this.cid = cid; this.side = side; this.metadata = meta; this.h = {}; conns.set(cid + side, this); }
    on(e, f) { this.h[e] = f; return this; }
    emit(e, d) { if (this.h[e]) this.h[e](d); }
    send(o) { bc.postMessage({ t: 'data', cid: this.cid, from: this.side, d: JSON.parse(JSON.stringify(o)) }); }
    close() { if (this.closed) return; this.closed = true; bc.postMessage({ t: 'close', cid: this.cid, from: this.side }); this.emit('close'); }
  }
  window.Peer = class {
    constructor(id) {
      this.h = {}; this.id = id || 'anon-' + Math.random().toString(36).slice(2, 8);
      if (!id) { peers.set(this.id, this); tick(() => this.emit('open', this.id)); return; }
      this.nonce = Math.random(); this.taken = false; this.claim = { id, nonce: this.nonce };
      bc.postMessage({ t: 'claim', id, nonce: this.nonce });
      setTimeout(() => { if (this.taken) { this.emit('error', { type: 'unavailable-id' }); } else { peers.set(id, this); this.emit('open', id); } }, 150);
      this.tabClaim = e => { if (e.data.t === 'taken' && e.data.nonce === this.nonce) this.taken = true; }; Peer.claims.add(this);
    }
    on(e, f) { this.h[e] = f; return this; }
    emit(e, d) { if (this.h[e]) this.h[e](d); }
    connect(id, o) {
      const cid = id + ':' + (++n) + Math.random(), c = new Conn(this, cid, 'c', o && o.metadata); let acked = false;
      c.ack = () => { acked = true; c.emit('open'); };
      bc.postMessage({ t: 'conn', to: id, cid, meta: o && o.metadata });
      setTimeout(() => { if (!acked) this.emit('error', { type: 'peer-unavailable', message: 'Could not connect to peer ' + id }); }, 600);
      return c;
    }
    destroy() { peers.delete(this.id); Peer.claims.delete(this); for (const [k, c] of conns) if (c.peer === this) c.close(); }
  };
  const Peer = window.Peer; Peer.claims = new Set();
  bc.onmessage = e => {
    const m = e.data;
    if (m.t === 'claim') { if (peers.has(m.id)) bc.postMessage({ t: 'taken', id: m.id, nonce: m.nonce }); }
    else if (m.t === 'taken') { for (const p of Peer.claims) p.tabClaim(e); }
    else if (m.t === 'conn') { const p = peers.get(m.to); if (!p) return; const c = new Conn(p, m.cid, 's', m.meta); bc.postMessage({ t: 'ack', cid: m.cid }); p.emit('connection', c); tick(() => c.emit('open')); }
    else if (m.t === 'ack') { const c = conns.get(m.cid + 'c'); if (c && c.ack) c.ack(); }
    else if (m.t === 'data') { const c = conns.get(m.cid + (m.from === 'c' ? 's' : 'c')); if (c) c.emit('data', m.d); }
    else if (m.t === 'close') { const c = conns.get(m.cid + (m.from === 'c' ? 's' : 'c')); if (c && !c.closed) { c.closed = true; c.emit('close'); } }
  };
};
(async () => {
  const browser = await launch(), ctx = await browser.newContext({ viewport: { width: 900, height: 600 } });
  await ctx.addInitScript(FAKE);
  const H = await open(ctx, ROOT, { freeze: false }), A = await open(ctx, ROOT, { freeze: false }), B = await open(ctx, ROOT, { freeze: false });
  let bad = 0; const fail = m => { console.log('FAIL: ' + m); bad++; process.exitCode = 1; };
  const wait = async (p, fn, ms = 8000) => { for (let t = 0; t < ms; t += 100) { if (await p.page.evaluate(fn)) return true; await p.page.waitForTimeout(100); } return false; };
  // host: a 2v2 game, then its public lobby (the menu entry points wait for the menu spec)
  await H.page.evaluate(() => { P.rulesMode = 'half'; P.oppBot = true; if (!P.defOn) defSetOn(true, true); teamSizeSet(2); lobbyHost('2v2', true); });
  if (!await wait(H, () => net.lobbyId)) fail('the host never got a public lobby id');
  console.log('1. Host lobby id', await H.page.evaluate(() => net.lobbyId), 'seats', await H.page.evaluate(() => JSON.stringify(lobbyState().seats.map(s => s.pid + ':' + s.who))));
  const join = async P => {
    await P.page.evaluate(() => lobbyBrowse());
    if (!await wait(P, () => LV.found.length === 1 && !LV.busy, 12000)) fail('Browse did not find the lobby (found ' + await P.page.evaluate(() => LV.found.length) + ')');
    await P.page.evaluate(() => lobbyJoin(LV.found[0].id, LV.found[0].n));
    if (!await wait(P, () => net.role === 'guest' && net.me && LV.L)) fail('guest did not get a seat');
    return P.page.evaluate(() => net.me);
  };
  const a = await join(A), b = await join(B);
  console.log('2. Guests seated on', a, 'and', b);
  if (a !== 'away1' || b !== 'home2') fail('unexpected seats ' + a + ' ' + b);
  await H.page.evaluate(() => { lobbySeatToggle('away2'); lobbySeatToggle('away2'); });   // closed to joiners and open again
  // A clicks the open red 2 box
  await A.page.evaluate(() => net.link.send({ k: 'take', pid: 'away2' }));
  if (!await wait(A, () => net.me === 'away2')) fail('take did not move the guest');
  const ctrl = () => H.page.evaluate(() => players.map(p => p.id + ':' + p.ctrl).join(' '));
  console.log('3. After the move, host controllers:', await ctrl());
  const full = await H.page.evaluate(() => JSON.stringify(lobbyInfo().open));
  // a lobby with every seat taken but one is still listed; browse shows its open count
  await H.page.evaluate(() => lobbyStart());
  await H.page.waitForTimeout(1500);
  const st = await H.page.evaluate(() => ({ ctl: players.map(p => p.id + ':' + p.ctrl).join(' '), g: net.guests.map(g => g.pid + ' in:' + (g.remote ? Math.round(performance.now() - g.remoteAt) + 'ms' : 'none')), paused: lobbyPaused(), t: simTime }));
  console.log('4. Started:', JSON.stringify(st));
  if (!/away2:remote/.test(st.ctl) || !/home2:remote/.test(st.ctl) || !/away1:bot/.test(st.ctl)) fail('controllers wrong: ' + st.ctl);
  if (st.g.some(x => /none/.test(x))) fail('a guest sends no input');
  if (!await wait(A, () => !LV.show || LV.L.state === 'playing')) fail('guest overlay did not close at start');
  const t1 = await A.page.evaluate(() => simTime); await A.page.waitForTimeout(800); const t2 = await A.page.evaluate(() => simTime);
  console.log('5. Guest A game clock', t1.toFixed(2), '->', t2.toFixed(2));
  if (!(t2 > t1)) fail('guest A sees a frozen game');
  // the host removes a player
  await H.page.evaluate(() => lobbyKick('away2'));
  if (!await wait(A, () => net.role === 'off')) fail('kicked guest is still online');
  console.log('6. After the kick:', await ctrl(), 'guests', await H.page.evaluate(() => net.guests.length));
  if (!/away2:bot/.test(await ctrl())) fail('the removed seat is not a bot again');
  // the old guest-lockout still holds for a lobby guest
  const lock = await B.page.evaluate(() => netIsGuest());
  if (!lock) fail('guest B not locked');
  for (const [n, P] of [['host', H], ['A', A], ['B', B]]) if (P.errors.filter(e => !/ERR_FAILED/.test(e)).length) fail(n + ' page errors: ' + P.errors.filter(e => !/ERR_FAILED/.test(e)).slice(0, 3).join(' | '));
  console.log(bad ? 'LOBBY TEST FAILED' : 'LOBBY TEST OK');
  await browser.close();
})();
