// test-settings.js: the /test/ settings in one place (M46). The list is test-settings.json at the repo root.
// M57 (18 Dec): the Animation build became main and its /test/ list became main's defaults; test-settings.json is gone, so the list is
// empty, every tool starts from the defaults, and the deploy has no apply step. The file can come back for a later test build: the
// commands below then work as before.
//
//   node tools/test-settings.js apply DIR     the deploy: write the list's values as the defaults in DIR/src/tuning.js or DIR/src/anim.js
//   node tools/test-settings.js check         npm run check: the deploy reads the list (pages.yml runs "apply" and repeats no listed key in
//                                             a sed line of its own), every value is plain, and applying it to a copy of this checkout's
//                                             src gives exactly the listed defaults. A key this checkout's source lacks (main before a
//                                             switch merges) is reported, not failed; the deploy warns for it the same way.
//   node tools/test-settings.js show          print the list
//
// In a tool: const TS = require('./test-settings'); const run = TS.fromArgs(process.argv.slice(2)); then
//   createContext({ settings: { ...run.settings, ... } }) and, inside the game, `${TS.applyJs(run.settings)}`; TS.print(run) prints it.
//   --build main: main's defaults (an empty list); --fouls on|off: foulsOn true|false on top; --set k=v,k=v: anything else on top.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.join(__dirname, '..');
const FILES = ['src/tuning.js', 'src/anim.js'];
const LIST_FILE = path.join(ROOT, 'test-settings.json');
const LIST = () => fs.existsSync(LIST_FILE) ? JSON.parse(fs.readFileSync(LIST_FILE, 'utf8')).settings : {};   // M57: no file, no list (the defaults)
const plain = v => typeof v === 'number' || typeof v === 'boolean' || (typeof v === 'string' && !/['\\\n]/.test(v));
const lit = v => typeof v === 'string' ? "'" + v + "'" : String(v);
const lineRe = k => new RegExp('^(\\s*' + k + ':\\s*)([^,\\n]+?)(,)', 'm');

// write the values into DIR's source; returns { set: [k], missing: [k], bad: [k] }
function apply(dir, list = LIST()) {
  const out = { set: [], missing: [], bad: [] }, text = {};
  for (const f of FILES) { const p = path.join(dir, f); if (fs.existsSync(p)) text[f] = fs.readFileSync(p, 'utf8'); }
  for (const [k, v] of Object.entries(list)) {
    if (!plain(v)) { out.bad.push(k); continue; }
    const f = FILES.find(f => text[f] && lineRe(k).test(text[f]));
    if (!f) { out.missing.push(k); continue; }
    text[f] = text[f].replace(lineRe(k), (m, a, b, c) => a + lit(v) + c); out.set.push(k);
  }
  for (const f of Object.keys(text)) fs.writeFileSync(path.join(dir, f), text[f]);
  return out;
}
// the default a source file gives key k, as a value
function readDefault(dir, k) {
  for (const f of FILES) { const p = path.join(dir, f); if (!fs.existsSync(p)) continue; const m = fs.readFileSync(p, 'utf8').match(lineRe(k)); if (m) { const s = m[2].trim(); return /^'.*'$/.test(s) ? s.slice(1, -1) : s === 'true' ? true : s === 'false' ? false : Number(s); } }
  return undefined;
}

function fromArgs(argv) {
  const a = k => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : null; };
  const build = a('--build') || 'test', fouls = a('--fouls');
  const settings = build === 'main' ? {} : { ...LIST() };
  if (fouls) settings.foulsOn = fouls === 'on';
  for (const kv of (a('--set') || '').split(',').filter(Boolean)) { const [k, v] = kv.split('='); settings[k] = v === 'true' ? true : v === 'false' ? false : isNaN(Number(v)) ? v : Number(v); }
  return { build, settings };
}
// code for inside a game: each value into P, or AP (the animation's own settings) for the keys that live there
const applyJs = s => `(() => { const S = ${JSON.stringify(s)}; for (const k in S) { if (typeof AP !== 'undefined' && k in AP) AP[k] = S[k]; else P[k] = S[k]; } })();`;
const print = run => console.error('Settings: ' + (run.build === 'main' || !fs.existsSync(LIST_FILE) ? "main's defaults" : '/test/ list (test-settings.json)') + (Object.keys(run.settings).length ? ': ' + Object.entries(run.settings).map(([k, v]) => k + '=' + v).join(', ') : ''));

module.exports = { LIST, apply, readDefault, fromArgs, applyJs, print };

if (require.main === module) {
  const [cmd, dir] = process.argv.slice(2);
  if (cmd === 'apply') {
    const r = apply(dir);
    console.log('test-settings: set ' + (r.set.join(', ') || 'none'));
    for (const k of r.missing) console.log('::warning::test-settings: ' + k + ' has no default line in ' + dir + "'s src/tuning.js or src/anim.js");
    if (r.bad.length) { console.log('::error::test-settings: not a plain value: ' + r.bad.join(', ')); process.exit(1); }
  } else if (cmd === 'check') {
    if (!fs.existsSync(LIST_FILE)) {   // M57: no test build; the deploy must not apply a list
      const yml = fs.readFileSync(path.join(ROOT, '.github/workflows/pages.yml'), 'utf8');
      if (/tools\/test-settings\.js"? apply/.test(yml)) { console.log('test-settings check FAILED: pages.yml runs "apply" but there is no test-settings.json'); process.exit(1); }
      console.log('test-settings check passed: no test-settings.json (M57: one build, the defaults); pages.yml applies no list'); process.exit(0);
    }
    const errs = [], list = LIST();
    const yml = fs.readFileSync(path.join(ROOT, '.github/workflows/pages.yml'), 'utf8');
    if (!/tools\/test-settings\.js"? apply/.test(yml)) errs.push('pages.yml does not run "node tools/test-settings.js apply"');
    for (const k of Object.keys(list)) if (new RegExp('sed -i "s#' + k + '[:\'"]').test(yml)) errs.push('pages.yml still sets ' + k + ' with its own sed line');
    for (const [k, v] of Object.entries(list)) if (!plain(v)) errs.push(k + ' is not a plain value');
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ts-'));
    for (const f of FILES) { fs.mkdirSync(path.dirname(path.join(tmp, f)), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), path.join(tmp, f)); }
    const r = apply(tmp, list);
    for (const k of r.set) { const got = readDefault(tmp, k); if (got !== list[k]) errs.push(k + ': applied default reads ' + got + ', list says ' + list[k]); }
    fs.rmSync(tmp, { recursive: true, force: true });
    if (r.missing.length) console.log('test-settings: not in this checkout\'s source (the deploy warns for them): ' + r.missing.join(', '));
    console.log(errs.length ? 'test-settings check FAILED:\n  ' + errs.join('\n  ') : 'test-settings check passed: ' + r.set.length + ' of ' + Object.keys(list).length + ' settings applied and read back (' + r.set.join(', ') + ')');
    process.exit(errs.length ? 1 : 0);
  } else console.log(JSON.stringify(LIST(), null, 1));
}
