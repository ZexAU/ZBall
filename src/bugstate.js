// bugstate.js: the whole game state as data, and back (for the bug log: a bug log carries a starting snapshot, and
// tools/buglog.js replays the window from it in the headless sim; docs/bug-log.md).
//
//   bugCapture()        -> { world, objs, roots }   plain JSON: the Rapier world (its own snapshot, base64) and every top-level
//                          binding of every src file (BUG_ROOTS, src/bugroots.js) as a graph (objects get an id, a second
//                          reference to one is { r: id }, so the identity of shared objects, cycles and swaps of `pl`/`def`
//                          between players survive)
//   bugRestore(snap)    puts it back into this game IN PLACE: the objects the code already holds keep their identity, so
//                          closures and the `const` bindings stay valid; bindings that were swapped are re-pointed
//
// What is state and what is not: numbers, strings, booleans, plain objects, arrays, Maps, Sets, typed arrays, class
// instances (own fields), three.js vectors and quaternions, and Rapier bodies and colliders (by handle). Skipped:
// functions, drawn three.js objects (meshes, materials, geometry), DOM and other browser objects, anything the game
// only draws with. Nothing here calls Math.random, logs, or changes the game when capturing.
'use strict';

const BUG_THREE_DATA = new Set(['Vector2', 'Vector3', 'Vector4', 'Quaternion', 'Euler', 'Matrix3', 'Matrix4', 'Color', 'Box3', 'Sphere', 'Plane', 'Ray', 'Line3']);
const BUG_TAGS = new Set(['Object', 'Array', 'Map', 'Set', 'Float32Array', 'Float64Array', 'Int8Array', 'Int16Array', 'Int32Array', 'Uint8Array', 'Uint16Array', 'Uint32Array']);
const bugGet = n => (0, eval)(n);
const bugSet = (n, v) => { globalThis.__bugv = v; try { (0, eval)(n + ' = globalThis.__bugv'); } finally { delete globalThis.__bugv; } };

const bugClasses = new Map();
function bugClassOk(c) {   // a class of the game's own files, or a three.js vector-like (data)
  let ok = bugClasses.get(c);
  if (ok === undefined) {
    ok = typeof THREE !== 'undefined' && THREE[c.name] === c ? BUG_THREE_DATA.has(c.name) : false;
    if (!ok && !(typeof THREE !== 'undefined' && THREE[c.name] === c)) { try { ok = bugGet(c.name) === c; } catch (e) { ok = false; } }
    bugClasses.set(c, ok);
  }
  return ok;
}
// what an object is: 'skip' (not game state), 'rb' / 'co' (Rapier body / collider), or the kind of data it is
function bugKind(v) {
  if (Object.isFrozen(v)) return 'skip';                // constants the code froze: not state
  const tag = Object.prototype.toString.call(v).slice(8, -1);
  if (!BUG_TAGS.has(tag)) return 'skip';
  const c = v.constructor, cn = c && c.name;
  if (tag === 'Object' || tag === 'Array') {
    if (typeof RAPIER !== 'undefined') {
      if (v instanceof RAPIER.RigidBody) return 'rb';
      if (v instanceof RAPIER.Collider) return 'co';
    }
    if (c && c !== Object && c !== Array && !bugClassOk(c)) return 'skip';   // a class the game did not declare: three.js drawing objects, Rapier, browser
    if (v.nodeType !== undefined || v.isObject3D || v.isMaterial || v.isBufferGeometry || v.isTexture) return 'skip';
  }
  return tag === 'Array' ? 'a' : tag === 'Map' ? 'm' : tag === 'Set' ? 's' : tag === 'Object' ? 'o' : 't';
}
const BUG_SKIP = { s: 1 };
// M202: a constant the state points at (the new man's recordings, src/newman/newman.js): given what was saved of it, the constant itself, or undefined. It is told apart by which one it is, so a copy is not enough,
// and it must never be written into: before, a save put back over another moment wrote one recording's name and place over another's. BUG_FRESH: roots nothing else holds a piece of; they are built anew and not in place
let bugConstOf = null;
const BUG_FRESH = new Set(['NM', 'OM']);
function bugNumEnc(v) { return Number.isFinite(v) && !Object.is(v, -0) ? v : { n: Number.isNaN(v) ? 'NaN' : v === Infinity ? 'Inf' : v === -Infinity ? '-Inf' : '-0' }; }
function bugNumDec(e) { return e.n === 'NaN' ? NaN : e.n === 'Inf' ? Infinity : e.n === '-Inf' ? -Infinity : -0; }

function bugCapture() {
  const ids = new Map(), objs = [];
  const enc = v => {
    switch (typeof v) {
      case 'number': return bugNumEnc(v);
      case 'string': case 'boolean': return v;
      case 'undefined': return { u: 1 };
      case 'function': case 'symbol': return BUG_SKIP;
      case 'bigint': return BUG_SKIP;
    }
    if (v === null) return null;
    const had = ids.get(v); if (had !== undefined) return { r: had };
    const k = bugKind(v);
    if (k === 'skip') return BUG_SKIP;
    if (k === 'rb') return { rb: v.handle };
    if (k === 'co') return { co: v.handle };
    const id = objs.length; ids.set(v, id);
    const d = { k }; objs.push(d);
    if (k === 'a') d.v = Array.from(v, enc);
    else if (k === 'm') d.v = Array.from(v, ([a, b]) => [enc(a), enc(b)]);
    else if (k === 's') d.v = Array.from(v, enc);
    else if (k === 't') { d.c = v.constructor.name; d.v = Array.from(v); }
    else {
      const cn = v.constructor && v.constructor.name; if (cn && cn !== 'Object') d.c = cn;
      d.v = {};
      for (const key of Object.keys(v)) { const e = enc(v[key]); if (e !== undefined) d.v[key] = e; }
    }
    return { r: id };
  };
  const roots = {};
  for (const [name, , fixed] of BUG_ROOTS) { if (fixed) continue; let v; try { v = bugGet(name); } catch (e) { continue; } roots[name] = enc(v); }
  const bytes = world.takeSnapshot();
  return { world: bugB64(bytes), objs, roots };
}
function bugB64(u8) { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); }
function bugUnB64(s) { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }

function bugRestore(snap) {
  // the Rapier world first, in place: `world` is a const, and every body and collider reference is re-pointed below
  const w2 = RAPIER.World.restoreSnapshot(bugUnB64(snap.world));
  for (const k of Object.keys(w2)) { if (w2[k] !== null && typeof w2[k] === 'object' && world[k] !== null && typeof world[k] === 'object') Object.assign(world[k], w2[k]); else world[k] = w2[k]; }   // each part keeps its JS object (a character controller holds them) and gets the snapshot's insides
  const objs = snap.objs, map = new Map(), claimed = new Set();
  const kindOf = d => d.k;
  const fits = (live, d) => live !== null && typeof live === 'object' && !claimed.has(live) && bugKind(live) === d.k && (d.k !== 'o' || (live.constructor && live.constructor.name) === (d.c || 'Object'));
  const make = d => {
    if (d.k === 'a') return [];
    if (d.k === 'm') return new Map();
    if (d.k === 's') return new Set();
    if (d.k === 't') return new (globalThis[d.c])(d.v.length);
    if (!d.c) return {};
    let C = typeof THREE !== 'undefined' && BUG_THREE_DATA.has(d.c) ? THREE[d.c] : null;
    if (!C) { try { C = bugGet(d.c); } catch (e) { C = null; } }
    return typeof C === 'function' ? Object.create(C.prototype) : {};
  };
  const dec = (e, live, inPlace) => {
    if (e === null || typeof e !== 'object') return e;
    if (e.n !== undefined) return bugNumDec(e);
    if (e.u) return undefined;
    if (e.s) return live;                                   // not state: whatever is there stays
    if (e.rb !== undefined) { const b = world.getRigidBody(e.rb); if (inPlace && bugKind(live || 0) === 'rb' && live !== b) { live.rawSet = b.rawSet; live.colliderSet = b.colliderSet; live.handle = b.handle; return live; } return b; }   // a wrapper held by a const binding is patched in place; everywhere else a slot gets the world's own wrapper for that handle
    if (e.co !== undefined) { const c = world.getCollider(e.co); if (inPlace && bugKind(live || 0) === 'co' && live !== c) { live.colliderSet = c.colliderSet; live.handle = c.handle; live._parent = c._parent; live._shape = c._shape; return live; } return c; }
    const id = e.r, had = map.get(id); if (had !== undefined) return had;
    const d = objs[id], one = bugConstOf && d.k === 'o' ? bugConstOf(d.v) : undefined; if (one) { map.set(id, one); return one; }
    const t = fits(live, d) ? live : make(d);
    map.set(id, t); claimed.add(t);
    if (d.k === 'a') { t.length = d.v.length; for (let i = 0; i < d.v.length; i++) t[i] = dec(d.v[i], t[i]); }
    else if (d.k === 'm') { const old = [...t.values()]; t.clear(); d.v.forEach(([a, b], i) => t.set(dec(a), dec(b, old[i]))); }
    else if (d.k === 's') { t.clear(); for (const x of d.v) t.add(dec(x)); }
    else if (d.k === 't') { for (let i = 0; i < d.v.length; i++) t[i] = d.v[i]; }
    else {
      for (const key of Object.keys(d.v)) {
        const ds = Object.getOwnPropertyDescriptor(t, key);
        if (ds && (ds.get || ds.set)) continue;   // an accessor (src/players.js `reaches`) only points at state that lives elsewhere; its setter would write into whoever is bound right now
        const x = dec(d.v[key], t[key]); try { t[key] = x; } catch (e) { /* read-only: a constant */ }
      }
      for (const key of Object.keys(t)) if (!(key in d.v)) { const x = t[key]; if (typeof x !== 'function' && !(x !== null && typeof x === 'object' && bugKind(x) === 'skip')) delete t[key]; }
    }
    return t;
  };
  // consts first (their object is the one the code holds), then the lets, which may have been swapped to another object
  // M207: the players before everything else. Whoever poked or went for a loose ball last is noted there too (POKE.me, LOOSE.me): in a page where nobody had yet, he was met there first and made anew, a man without a body
  const first = ['H1', 'A1', 'H2', 'A2'], order = [...BUG_ROOTS.filter(r => first.includes(r[0])), ...BUG_ROOTS.filter(r => !first.includes(r[0]))];
  for (const pass of ['const', 'let']) for (const [name, kind, fixed] of order) {
    if (fixed || kind !== pass || !(name in snap.roots)) continue;
    let live; try { live = bugGet(name); } catch (e) { continue; }
    const v = dec(snap.roots[name], BUG_FRESH.has(name) ? undefined : live, kind === 'const');
    if (kind === 'let' && v !== live) bugSet(name, v);
  }
  if (typeof bugRebind === 'function') bugRebind();   // bindings the game builds out of closures (src/players.js)
}
