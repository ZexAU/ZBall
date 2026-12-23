// context.js: runs the game's own src/ files in Node, with no browser and no drawing.
//
// Each call to createContext() makes a fresh, isolated copy of the whole game (its own Rapier world,
// ball, players and session log), like a new browser tab. The files run unchanged and in the same
// order as src/boot.js, so the headless game is the browser game: npm run check:node proves it
// by playing the regression script here and comparing with the same baseline.
//
// What is different from a browser tab:
//   - The page (document, the WebGL renderer, the tuning panel) is a do-nothing stub (stub.js).
//   - Math.random is this copy's own seeded generator (the same one tools/page.js uses), so the
//     same seed gives the same match, bit for bit, and copies never share a random sequence.
//   - performance.now() reads the simulation clock, not the wall clock, so nothing that depends
//     on it (log rate limits, call-out timers) changes with machine speed.
//   - Nothing runs by itself: the frame loop never starts. The caller steps the physics.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { makeStub } = require('./stub');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'src');

// The file list comes from src/boot.js so the two can never drift apart.
function bootFiles() {
  const m = fs.readFileSync(path.join(SRC, 'boot.js'), 'utf8').match(/export const FILES = \[([\s\S]*?)\];/);
  return m[1].match(/'([^']+)'/g).map(s => s.slice(1, -1));
}

let libs = null;
// Loads three.js and Rapier once per process (each worker thread has its own).
async function loadLibs() {
  if (libs) return libs;
  const THREE = await import('three');
  const RAPIER = (await import('@dimforge/rapier3d-compat')).default;
  // Rapier prints a deprecation note about its init arguments; keep the console clean.
  const warn = console.warn; console.warn = () => {};
  try { await RAPIER.init(); } finally { console.warn = warn; }
  // Speed only (M34): Rapier's world step times itself with performance.now() several times a step (its own counters, which nothing
  // reads). In a pool worker (sim/pool.js) that clock is the host's, not the game's (the game has its own, below, on the sim clock),
  // and nothing else in the worker reads it (sim/match.js times games with Date.now), so there it is fixed: about 7% of a game's time (M34).
  if (!require('worker_threads').isMainThread) { const t0 = performance.now(); Object.defineProperty(performance, 'now', { value: () => t0, configurable: true }); }
  // The renderer needs WebGL; everything else in three.js (vectors, meshes, groups) is plain JS.
  const T = { ...THREE, WebGLRenderer: makeStub('WebGLRenderer') };
  // Code compiled from the src files is cached here, so making a new copy of the game is cheap.
  libs = { THREE: T, RAPIER, scripts: new Map() };
  return libs;
}

// The seeded generator from tools/page.js, so a headless run and a browser run draw the same numbers.
function seeded(seed) {
  let s = seed | 0;
  const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  rnd.reseed = n => { s = (n === undefined ? seed : n) | 0; };
  return rnd;
}

const LOG_SRC = `
// The session log, as in index.html, but timed by the simulation clock.
window.__log = (function () {
  var MAX = __logMax, buf = [], quiet = __logQuiet, t0 = 0;
  function now() { return __nowMs(); }
  function add(type, msg) { if (quiet) return; buf.push(((now() - t0) / 1000).toFixed(2).padStart(8) + 's ' + type.padEnd(6) + ' ' + msg); if (buf.length > MAX) buf.splice(0, buf.length - MAX); }
  return { age: function (l) { return (now() - t0) / 1000 - parseFloat(l); }, add: add, text: function () { return buf.join('\\n'); }, clear: function () { buf.length = 0; t0 = now(); add('SYS', 'Log cleared'); }, size: function () { return buf.length; }, lines: function () { return buf; } };
})();
`;

/**
 * A fresh copy of the game.
 *   seed      seeds Math.random inside this copy (default 12345, the regression seed)
 *   log       false turns the session log off (faster for big batches); default true
 *   logMax    lines kept (default 3000, as in the browser)
 *   settings  tuning values to start with, as if saved in the browser (like localStorage)
 * Returns { ctx, run(code), get(name), rng }.
 */
async function createContext(opts = {}) {
  const { THREE, RAPIER, scripts } = await loadLibs();
  const rng = seeded(opts.seed === undefined ? 12345 : opts.seed);
  const store = new Map();
  if (opts.settings) store.set('courtPhysics.v2', JSON.stringify({ since: 195, ...opts.settings }));
  const doc = makeStub('document');
  const win = {
    THREE, RAPIER, GUI: makeStub('GUI'),
    document: doc, navigator: { userAgent: 'node', getGamepads: () => [], clipboard: makeStub('clipboard') },
    localStorage: { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k), clear: () => store.clear() },
    addEventListener() {}, removeEventListener() {}, requestAnimationFrame: () => 0, cancelAnimationFrame() {},
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {},
    devicePixelRatio: 1, innerWidth: 1280, innerHeight: 800, screen: { width: 1280, height: 800 },
    console, atob: s => Buffer.from(s, 'base64').toString('binary'), btoa: s => Buffer.from(s, 'binary').toString('base64'),
    __logMax: opts.logMax || 3000, __logQuiet: opts.log === false,
  };
  const ctx = vm.createContext(win);
  vm.runInContext('var window = globalThis, self = globalThis;', ctx);
  // This copy's own Math.random, and a performance.now() that reads the simulation clock.
  ctx.__rng = rng;
  vm.runInContext('Math.random = __rng;', ctx);
  ctx.__reseed = () => rng.reseed();
  // Until physics.js has declared simTime the clock reads 0; once every file has loaded it reads simTime.
  // (Reading simTime before it exists, inside a try, confuses V8 when the same code runs in a second context.)
  vm.runInContext(`var __nowMs = function () { return 0; };
    var performance = { now: function () { return __nowMs(); } };`, ctx);
  vm.runInContext(LOG_SRC, ctx);
  vm.runInContext(`window.__log.add('SYS', 'Physics engine ready in 0 ms (Rapier ' + (RAPIER.version ? RAPIER.version() : '?') + ')');`, ctx);
  for (const name of opts.files || bootFiles()) {
    const file = path.join(SRC, name + '.js');
    let s = scripts.get(file);
    if (!s) { s = new vm.Script(fs.readFileSync(file, 'utf8'), { filename: file }); scripts.set(file, s); }
    s.runInContext(ctx);
  }
  vm.runInContext('__nowMs = function () { return simTime * 1000; };', ctx);
  const run = code => vm.runInContext(code, ctx);
  return { ctx, run, get: name => run(name), rng };
}

module.exports = { createContext, loadLibs, bootFiles, seeded, ROOT };
