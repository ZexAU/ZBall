// read.js pages/<trial>.json DATA OUT-FOLDER : what CJ pressed. DATA: a file with what db_list of the page's collection `trial` answered, or the text he copied.
// Prints his picks with the men's names, his words, and each weird moment; for each moment a strip (../man-a/strips.py): from the side, the recording under each picture, then from the front.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), { page, stage } = require('./men.js');
function records(s) { const all = new Map(), take = o => { if (Array.isArray(o)) return o.forEach(take); if (!o || typeof o !== 'object') return; if (o.id && o.data && o.data.kind) all.set(o.id, o.data); else Object.values(o).forEach(take); }; for (const l of [s, ...s.split('\n')]) { const a = l.search(/[[{]/); if (a >= 0) try { take(JSON.parse(l.slice(a, Math.max(l.lastIndexOf('}'), l.lastIndexOf(']')) + 1))); } catch (e) { /* not a line of data */ } } return [...all].map(([id, d]) => ({ id, ...d })); }
function strip(all, r, label) {   // rows for strips.py: a picture every 0.1 s, the last 6 s; the last one is what he saw as he pressed
  const every = Math.round(0.1 / r.dt), pics = all.map((q, i) => Object.assign({ t: (i - r.steps + 1) * r.dt, yaw: Math.atan2(-(q.J.hipL[2] - q.J.hipR[2]), q.J.hipL[0] - q.J.hipR[0]) }, q)).filter((q, i) => (r.steps - 1 - i) % every === 0).slice(-60);
  const rows = []; for (let a = pics.length; a > 0; a -= 20) { const part = pics.slice(Math.max(0, a - 20), a); rows.unshift(...['side', 'front'].map(view => ({ label: `${label}, ${(-part[0].t).toFixed(1)} s before to ${(-part[part.length - 1].t).toFixed(1)}`, view, frames: part.map(p => ({ t: Math.abs(p.t), yaw: p.yaw, J: p.J, note: view === 'side' ? p.v.toFixed(1) + ' m/s' : p.piece })) }))); } return { rows, pics };
}
async function main() {
  const [, , conf, data, out] = process.argv, c = page(conf), recs = records(fs.readFileSync(data, 'utf8')).filter(r => r.page === c.id && r.kind !== 'lot').sort((a, b) => a.t < b.t ? -1 : 1), st = recs.some(r => r.kind === 'weird') && await stage(c); fs.mkdirSync(out, { recursive: true });
  const who = r => r.order['ABCDEFGHIJ'.indexOf(r.letter)], name = r => `${r.letter} = ${c.men[who(r)].name}`, clock = r => r.t.replace('T', ' ').slice(0, 19) + ' UTC'; let n = 0;
  for (const r of recs) {
    if (r.kind === 'pick') console.log(`${clock(r)}  THIS ONE  ${name(r)}   (had ${Object.entries(r.had).map(([l, s]) => `${l} ${s} s`).join(', ')}; changed ${r.changes} times)`);
    if (r.kind === 'words') console.log(`${clock(r)}  WORDS     ${name(r)}   "${r.words}"`);
    if (r.kind === 'weird') { n++; if (r.state === 'null') { console.log(`${clock(r)}  WEIRD ${n}   ${name(r)}   his state could not be kept`); continue; } const s = strip(await st.play(who(r), r), r, `weird ${n}: ${c.men[who(r)].name}`), f = path.join(out, `weird-${n}`); fs.writeFileSync(f + '.json', JSON.stringify(s.rows)); execFileSync('python3', [path.join(__dirname, '../man-a/strips.py'), f + '.json', f + '.png']); const ps = s.pics.map(p => p.piece.split(' ')[0]).filter((p, i, a) => p !== a[i - 1]); console.log(`${clock(r)}  WEIRD ${n}   ${name(r)}   ${(r.steps * r.dt).toFixed(1)} s, ${f}.png   in: ${ps.join(' > ')}`); }
  }
  if (st) await st.close(); const last = recs.filter(r => r.kind === 'pick').pop(); console.log(last ? `His pick: ${c.men[who(last)].name}` : 'No pick.');
}
module.exports = { records }; if (require.main === module) main();
