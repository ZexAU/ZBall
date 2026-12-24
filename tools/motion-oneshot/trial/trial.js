// trial.js: the buttons of every trial page (M198). Included by a page; used by read.js as well (pack, unpack, replay).
//   const trial = await Trial.start({ id, men, dt, at });       id: this trial's name (a new trial, a new id). at: where the first man starts, { x, z, yaw }
//   men: [{ name, make(at) -> m, step(m, input, dt) -> J, fixed: [objects m may point at that never change], drop: ['lists in m only kept for the numbers'], piece(m) -> the recording he is in }]
//   every physics step:  J = trial.step(input)                  input: all the man is given (stick, L2, buttons), plain values
//   trial.man: the man on the court now (m); trial.letter: his; trial.restart(at): he begins anew there (at.ball: with the ball or without; so does a change of letter)
// Buttons: letters (cross left, right), "This one" (cross up), "That was weird" (cross down; L3 and R3 together; the touchpad click where a pad has one), one line for words.
// Nothing may hang on the touchpad (button 17) alone: through GlosSI CJ's pad is an Xbox pad, buttons 0 to 16.
// Kept in the page's own store (db), collection `trial`: lot-<id>, and one document a press. No store: the same lines as text to copy.
//
// HOW TO USE IT
// - A new trial: copy `pages/test-a3-a4.json`, with a new `id` (a new id draws a new lot), a title that does not tell, and the men (name, the commit he is taken from). `node build.js pages/X.json OUT.html`, then publish with the capability `db`. A page with a ball or other buttons: give `trial.step` everything the man is given, as plain values, and set `man` in the json to how he is made and stepped (`MAN_A` in `men.js` is the example). Do not open the store by hand before he has picked: `order` tells who is who.
// - Reading: `db_list` of the page's collection `trial` as a file (or the text CJ copied), then `node read.js pages/X.json THAT-FILE OUT-FOLDER`: picks with names, words, and a strip for each weird moment, the recording under each side picture. Do not open the store by hand before he has picked: `order` tells who is who.
// - A weird moment is the man's whole state 6 to 6.25 s back (less, if he had that man for less) and every input since, 120 a second. Played again in Chrome it is what he saw, 0 joints apart; in node a joint is off by under a billionth of a cm, because sine and power differ in the last bit.
// - A man must live from his state and the inputs alone. Anything else (the clock, chance, something kept outside `m`) and the moment does not come back. `check.js` presses everything by script and compares every joint; run it for a new kind of man.
// - No store: the page plays on and offers the same lines as text to copy.
'use strict';
const Trial = (() => {
  const BACK = 6, SNAP = 0.25;   // seconds a weird moment goes back; how often his state is kept (so a moment starts 6 to 6.25 s back)

  /* HIS WHOLE STATE AS TEXT, exact to the last bit: numbers as they are, typed arrays as bytes, a thing pointed at twice stays one thing, `fixed` by number */
  const KINDS = { Float32Array, Float64Array, Int8Array, Uint8Array, Int16Array, Uint16Array, Int32Array, Uint32Array };
  const b64 = a => { const b = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
  const un64 = (k, s) => new KINDS[k](Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer);
  function pack(root, fixed = [], drop = []) {
    const at = new Map(fixed.map((f, i) => [f, { $: 'fixed', i }])); let n = 0;
    const enc = (v, k) => {
      if (typeof v === 'number') return Object.is(v, -0) || !Number.isFinite(v) ? { $: 'num', v: Object.is(v, -0) ? '-0' : String(v) } : v;
      if (v === null || typeof v === 'string' || typeof v === 'boolean') return v; if (v === undefined) return { $: 'none' };
      if (typeof v !== 'object') throw new Error('cannot keep ' + k + ': a ' + typeof v);
      if (at.has(v)) return at.get(v); at.set(v, { $: 'same', i: n++ });
      const kind = v.constructor && v.constructor.name; if (ArrayBuffer.isView(v)) { if (!KINDS[kind]) throw new Error('cannot keep ' + k + ': ' + kind); return { $: kind, d: b64(v) }; }
      if (Array.isArray(v)) return v.map((x, i) => enc(x, k + '.' + i));
      const p = Object.getPrototypeOf(v); if (p !== null && Object.getPrototypeOf(p) !== null || '$' in v) throw new Error('cannot keep ' + k + ': ' + kind);
      const o = {}; for (const q of Object.keys(v)) o[q] = v === root && drop.includes(q) ? (n++, []) : enc(v[q], k + '.' + q); return o;
    };
    return enc(root, 'state');
  }
  function unpack(d, fixed = []) {
    const seen = [], dec = v => {
      if (v === null || typeof v !== 'object') return v;
      if (Array.isArray(v)) { const a = []; seen.push(a); for (const x of v) a.push(dec(x)); return a; }
      if (v.$ === 'num') return Number(v.v); if (v.$ === 'none') return undefined; if (v.$ === 'fixed') return fixed[v.i]; if (v.$ === 'same') return seen[v.i];
      if (v.$) { const a = un64(v.$, v.d); seen.push(a); return a; }
      const o = {}; seen.push(o); for (const k of Object.keys(v)) o[k] = dec(v[k]); return o;
    }; return dec(d);
  }
  /* the inputs of a stretch, 120 a second: [how many steps, the input] */
  const runs = list => { const o = []; let was = null; for (const s of list) { if (s === was) o[o.length - 1][0]++; else o.push([1, s]); was = s; } return '[' + o.map(([n, s]) => `[${n},${s}]`).join(',') + ']'; };
  // a saved moment played again: each(step number, m, J) after every step
  function replay(man, rec, each) { const m = unpack(JSON.parse(rec.state), man.fixed); let i = 0; for (const [n, s] of JSON.parse(rec.stick)) for (let k = 0; k < n; k++) each(i++, m, man.step(m, unpack(s), rec.dt)); return m; }

  const wait = (ms, v) => new Promise(r => setTimeout(() => r(v), ms)), soon = (p, ms) => Promise.race([Promise.resolve(p).catch(() => null), wait(ms, null)]);
  const good = (o, n) => Array.isArray(o) && o.length === n && [...o].sort((a, b) => a - b).every((v, i) => v === i);

  async function start({ id, men, dt = 1 / 120, at = {} }) {
    const N = men.length, L = i => String.fromCharCode(65 + i), visit = Date.now().toString(36), key = 'trial-lot-' + id, lotPath = 'trial/lot-' + id;
    const use = window.claude && window.claude.use ? Promise.resolve().then(() => window.claude.use('db')).catch(() => null) : Promise.resolve(null);

    /* THE LOT: which man is behind which letter, drawn once for a trial and kept */
    let order = null; try { order = JSON.parse(localStorage.getItem(key)); } catch (e) { /* no memory in this browser */ } if (!good(order, N)) order = null;
    if (!order) { const s = await soon(use.then(db => db && db.doc(lotPath).get()), 3000), d = s && s.exists && s.data(); if (d && good(d.order, N)) order = [...d.order]; }
    if (!order) { order = men.map((_, i) => i); for (let i = N - 1; i > 0; i--) { const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [order[i], order[j]] = [order[j], order[i]]; } }
    try { localStorage.setItem(key, JSON.stringify(order)); } catch (e) { /* as above */ }

    /* THE MAN ON THE COURT */
    let cur = 0, man, inputs, snaps, steps = 0, changes = 0; const had = men.map(() => 0), M = () => men[order[cur]];
    const snap = () => { try { return pack(man, M().fixed, M().drop); } catch (e) { console.warn('trial.js: ' + e.message); return null; } };
    const enter = a => { man = M().make(a); inputs = []; snaps = []; steps = 0; };
    function step(input) {
      if (steps % Math.round(SNAP / dt) === 0) { snaps.push({ at: steps, s: snap() }); while (snaps.length > 1 && steps - snaps[1].at >= Math.round(BACK / dt)) { inputs.splice(0, snaps[1].at - snaps[0].at); snaps.shift(); } }
      inputs.push(JSON.stringify(pack(input))); steps++; had[cur] += dt; return M().step(man, input, dt);
    }

    /* WHAT IS KEPT. Written to the store one after the other; what is not confirmed there stays in `left` and can be copied */
    let db, left = [], busy = false, count = 0;
    const note = (kind, x) => { const r = { id: `${visit}-${String(++count).padStart(3, '0')}-${kind}`, data: Object.assign({ kind, page: id, visit, t: new Date().toISOString(), letter: L(cur), order: [...order] }, x) }; left.push(r); show(); flush(); };
    async function flush() {
      if (busy || !db) return; busy = true;
      for (const r of [...left]) { const ok = await soon(db.doc('trial/' + r.id).set(r.data).then(() => true), 10000); if (!ok) { failed = true; break; } left = left.filter(q => q !== r); failed = false; say('saved'); }
      busy = false; show();
    }
    let failed = false;
    use.then(async d => { db = d; if (!d) { failed = true; return show(); } flush(); const s = await soon(d.doc(lotPath).get(), 10000); if (s && !s.exists && !(s.metadata && s.metadata.fromCache)) soon(d.doc(lotPath).set({ kind: 'lot', page: id, order: [...order], men: men.map(m => m.name) }), 10000); });

    /* THE BUTTONS */
    const el = (t, x, p) => { const e = Object.assign(document.createElement(t), x); if (p) p.append(e); return e; };
    el('style', { textContent: `
#trial{position:fixed;right:12px;top:12px;width:236px;padding:8px;display:grid;gap:6px;background:rgba(10,20,22,.84);color:#f3efe6;border-radius:6px;font:600 16px/1.2 "Barlow Condensed","Arial Narrow",system-ui,sans-serif;z-index:5}
#trial div{display:flex;gap:6px}#trial [hidden]{display:none!important}
#trial button,#trial input,#trial textarea{font:inherit;color:inherit;border:0;border-radius:4px;background:rgba(243,239,230,.14);padding:0 8px;min-height:36px;min-width:0;width:100%}
#trial button{display:flex;align-items:center;justify-content:center;gap:7px;cursor:pointer;touch-action:manipulation;user-select:none}#trial button:hover{background:rgba(243,239,230,.24)}
#trial button.on,#trial button.hit{background:#f3efe6;color:#13262a}#trial small{position:static;font-size:13px;font-weight:400;opacity:.75;color:inherit}
#trial input{font-size:16px}#trial input::placeholder{color:inherit;opacity:.6}#trial textarea{height:84px;padding:6px;font:12px/1.3 monospace;resize:none}
#trial output{min-height:18px;font-size:15px;text-align:center}#trial :focus-visible{outline:2px solid #ffd27a}
@media(pointer:coarse){#trial button,#trial input{min-height:44px}}@media(max-width:560px){#trial{width:176px}#trial small{display:none}}` }, document.head);
    const box = el('section', { id: 'trial', ariaLabel: 'Which man' }, document.body), row = el('div', {}, box), letters = men.map((_, i) => el('button', { type: 'button', textContent: L(i), onclick: () => change(i) }, row));
    const button = (text, hint, f) => { const b = el('button', { type: 'button', textContent: text, onclick: f }, box); el('small', { textContent: hint }, b); return b; };
    const bThis = button('This one', 'cross up', () => pick()), bWeird = button('That was weird', 'cross down', () => weird());
    const words = el('input', { type: 'text', placeholder: 'Words, if you want', ariaLabel: 'Words, if you want', maxLength: 400, autocomplete: 'off' }, box), out = el('output', {}, box);
    const bCopy = el('button', { type: 'button', hidden: true, onclick: () => copy() }, box), text = el('textarea', { readOnly: true, hidden: true, ariaLabel: 'What you pressed, as text' }, box);
    box.addEventListener('mousedown', e => { if (e.target !== words && e.target !== text) e.preventDefault(); });   // the keys stay with the man
    words.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { const w = words.value.trim(); if (w) note('words', { words: w }); words.value = ''; words.blur(); } if (e.key === 'Escape') words.blur(); });
    const HINT = N > 1 ? 'cross left, right: change man' : ''; row.hidden = N < 2; out.textContent = HINT; let sayT; function say(t) { out.textContent = t; clearTimeout(sayT); sayT = setTimeout(() => out.textContent = HINT, 1600); }
    const hit = b => { b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 250); };
    function show() { letters.forEach((b, i) => { b.classList.toggle('on', i === cur); b.setAttribute('aria-pressed', i === cur); }); const n = failed ? left.length : 0; bCopy.hidden = !n; bCopy.textContent = `Not saved: copy as text (${n})`; if (!n) text.hidden = true; }
    async function copy() { text.value = left.map(r => JSON.stringify(r)).join('\n'); text.hidden = false; try { await navigator.clipboard.writeText(text.value); say('copied, paste it in the chat'); } catch (e) { text.focus(); text.select(); say('press Ctrl+C'); } }
    function change(i) { i = (i + N) % N; if (i === cur) return; const { x, z, yaw } = man, ball = !!man.ballOf; cur = i; changes++; enter({ x, z, yaw, ball }); show(); }
    function pick() { hit(bThis); note('pick', { had: Object.fromEntries(had.map((s, i) => [L(i), Math.round(s * 10) / 10])), changes }); }
    function weird() { hit(bWeird); if (!steps) return; note('weird', { dt, steps: inputs.length, state: JSON.stringify(snaps[0].s), stick: runs(inputs) }); }

    /* THE PAD, once a picture; a button counts as it goes down */
    const was = {}; (function pads() {
      for (const g of navigator.getGamepads ? navigator.getGamepads() : []) if (g && g.connected) { const old = was[g.index], now = was[g.index] = [[12], [14], [15], [13], [10, 11], [17]].map(p => p.every(b => g.buttons[b] && g.buttons[b].pressed)); if (old) now.forEach((d, k) => { if (d && !old[k]) [pick, () => change(cur - 1), () => change(cur + 1), weird, weird, weird][k](); }); }
      requestAnimationFrame(pads);
    })();
    enter(at); show(); setTimeout(() => { if (left.length && !db) { failed = true; show(); } }, 15000);
    return { step, restart: enter, get letter() { return L(cur); }, get man() { return man; } };
  }
  return { start, pack, unpack, replay };
})();
if (typeof module !== 'undefined') module.exports = Trial;
