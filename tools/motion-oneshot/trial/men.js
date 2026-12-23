// men.js: the men of a trial, out of pages/<trial>.json, as the very same text for the page (build.js) and for reading (read.js).
//   { "id", "title", "men": [{ "name", "from": commit (none: the files as they are), "dir", "files": ["pool.js", "man.js"], "man": how trial.js drives him, if not as a man-a man }] }
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), ROOT = path.resolve(__dirname, '../../..');
const bare = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[ \t;])\/\/ ?[^\n]*/gm, (m, a) => a.trim() ? a : '').replace(/\n\s*\n+/g, '\n');   // no comments on a page: they could tell which man he is
const MAN_A = "{ make: o => Man.make(o), step: Man.step, fixed: Man.clips, drop: ['log', 'says'], piece: m => m.c.id + (m.c.mir ? 'm' : '') + ' ' + (m.c.from + m.i / 60).toFixed(1) }";
const get = (m, f) => { const p = path.posix.join(m.dir || 'tools/motion-oneshot/man-a', f); return m.from ? execFileSync('git', ['show', m.from + ':' + p], { cwd: ROOT, maxBuffer: 1 << 28, encoding: 'utf8' }) : fs.readFileSync(path.join(ROOT, p), 'utf8'); };
const text = m => `(() => {\n${(m.files || ['pool.js', 'man.js']).map(f => bare(get(m, f))).join('\n')}\nreturn ${m.man || MAN_A};\n})()`;
const page = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const load = m => Object.assign(new Function('module', 'window', 'return ' + text(m))(undefined, {}), { name: m.name });
// A saved moment played again. In Chrome, as on his screen: node's sine and power differ from Chrome's in the last bit, and that alone moves his joints a little. No Chrome here: node, and that is said.
async function stage(c) {
  let b = null, why = ''; for (const q of ['playwright', '/opt/npm-tools/node_modules/playwright']) if (!b) try { b = await require(q).chromium.launch(); } catch (e) { why = e.message.split('\n')[0]; }
  if (!b) console.log('Played again in node, not in Chrome (' + why + '): a joint can be off a little from what he saw.');
  const pages = {}, near = {}, run = (Trial, man, rec) => { const o = []; Trial.replay(man, rec, (i, m, J) => { const P = {}; for (const k in J) if (J[k] && J[k].x !== undefined) P[k] = [J[k].x, J[k].y, J[k].z]; o.push({ J: P, piece: man.piece ? man.piece(m) : '', v: Math.hypot(m.vx || 0, m.vz || 0) }); }); return o; };
  return { play: async (k, rec) => {
    if (!b) return run(require('./trial.js'), near[k] = near[k] || load(c.men[k]), rec);
    if (!pages[k]) { const p = pages[k] = await b.newPage(); await p.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'trial.js'), 'utf8') + '\nwindow.MAN = ' + text(c.men[k]) + ';\nwindow.RUN = ' + run + ';' }); }
    return pages[k].evaluate(r => RUN(Trial, MAN, r), rec); }, close: () => b && b.close() };
}
module.exports = { text, page, load, stage, bare };
