// boot.js: loads the three libraries, starts the physics engine, then runs the game files in order.
//
// The game files are plain scripts that share one scope, like one long file split by topic.
// A file can use anything from files above it in FILES while it loads, and anything from any
// file inside functions that run later (every frame, on input). Keep that in mind when adding
// a file or moving code: if something runs at load, what it uses must be loaded earlier.
import * as THREE from 'three';
import RAPIER from 'rapier';
import GUI from 'lil-gui';

export const FILES = [
  'core', 'tuning', 'limits', 'ratings', 'movereal', 'shotmodel', 'shotmap', 'input', 'scene', 'kit', 'physics', 'hoop', 'ball', 'player',
  'handling', 'stance', 'pivot', 'dribble', 'passing', 'shooting', 'shotphys', 'teammate', 'defender', 'pdefense', 'reach', 'scoring', 'moves', 'shotref', 'shotraw', 'shotpose', 'finishing', 'oop', 'rules', 'fouls', 'contact', 'botiq', 'intercept', 'botprofiles', 'bot', 'skeleton', 'charrig', 'sbody',
  'ui', 'camera', 'mouse', 'panel', 'anim', 'swishdata', 'fx', 'menurules', 'menu', 'menuplay', 'gallery', 'net', 'lobby', 'control', 'dircam', 'loop', 'players', 'help', 'offdef', 'five', 'passread', 'offball', 'fatigue', 'stats', 'statsdash', 'live', 'animview', 'bugroots', 'bugstate', 'bugsummary', 'buglog', 'main'
];

Object.assign(window, { THREE, RAPIER, GUI });
const log = window.__log.add;
const t0init = performance.now();
await RAPIER.init();
log('SYS', 'Physics engine ready in ' + Math.round(performance.now() - t0init) + ' ms (Rapier ' + (RAPIER.version ? RAPIER.version() : '?') + ')');

// All files download in parallel; async = false keeps them running in list order.
const base = new URL('./', import.meta.url);
base.search = new URL(import.meta.url).search;
for (const name of FILES) {
  const s = document.createElement('script');
  s.src = new URL(name + '.js', base).href + base.search; // carries the deploy's ?v= so every file comes from one build
  s.async = false;
  s.onerror = () => log('ERROR', 'Could not load src/' + name + '.js');
  document.body.appendChild(s);
}
