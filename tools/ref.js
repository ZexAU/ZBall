// ref.js: loads and validates the reference trajectories in data/reference/ (see data/reference/README.md).
//   node tools/ref.js            validate every file (npm run check:ref)
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..', 'data', 'reference');
const PLANES = ['sagittal', 'frontal', 'transverse', '3d'], UNITS = ['deg', 'stature'];

const sources = () => JSON.parse(fs.readFileSync(path.join(DIR, 'sources.json'), 'utf8'));
function load(move) { return JSON.parse(fs.readFileSync(path.join(DIR, move + '.json'), 'utf8')); }
const files = () => fs.readdirSync(DIR).filter(f => f.endsWith('.json') && f !== 'sources.json').map(f => f.slice(0, -5));

// the band of a channel at sample i: [lo, hi] or null when the reference says nothing there
function band(ch, i, z = 2) {
  if (ch.lo && ch.hi) return ch.lo[i] == null || ch.hi[i] == null ? null : [ch.lo[i], ch.hi[i]];
  const m = ch.mean && ch.mean[i]; if (m == null) return null;
  if (ch.tol != null) return [m - ch.tol, m + ch.tol];   // tol: a plain +- band (one capture subject has no sd)
  const sd = Array.isArray(ch.sd) ? ch.sd[i] : ch.sd; if (sd == null) return null;
  return [m - z * sd, m + z * sd];
}

function validate(move) {
  const r = load(move), S = { ...sources() }, errs = [], N = r.samples || 101;
  // a file may define its own sources inline as objects with an id (the capture does); they count as known ids
  r.sources = (r.sources || []).map(x => typeof x === 'object' ? (S[x.id] = x, x.id) : x);
  const bad = m => errs.push(move + ': ' + m);
  if (Object.keys(r.channels || {}).length && (!r.marks || !Object.keys(r.marks).length)) bad('channels need marks (phase 0..1 of the move\'s events)');
  if (!Array.isArray(r.sources) || !r.sources.length) bad('sources is empty');
  for (const s of r.sources || []) if (!S[s]) bad('source id ' + s + ' is not in sources.json');
  for (const [n, ch] of Object.entries(r.channels || {})) {
    if (!/^(angle|pos|rel)\./.test(n)) bad(n + ': channel names start with angle. pos. or rel.');
    if (!UNITS.includes(ch.unit)) bad(n + ': unit must be ' + UNITS.join(' or '));
    if (!PLANES.includes(ch.plane)) bad(n + ': plane must be ' + PLANES.join(', '));
    if (!S[ch.source]) bad(n + ': source ' + ch.source + ' is not in sources.json');
    else if (!(r.sources || []).includes(ch.source)) bad(n + ': source ' + ch.source + ' is not listed in this file\'s sources');
    const arrs = ['mean', 'sd', 'lo', 'hi'].filter(k => Array.isArray(ch[k]));
    if (!(ch.lo && ch.hi) && !ch.mean) bad(n + ': needs mean (and sd) or lo and hi');
    for (const k of arrs) if (ch[k].length !== N) bad(n + ': ' + k + ' has ' + ch[k].length + ' samples, expected ' + N);
    if (!(ch.lo && ch.hi) && ch.sd == null && ch.tol == null) bad(n + ': mean needs sd (a number or an array)');
    let any = 0; for (let i = 0; i < N; i++) if (band(ch, i)) any++;
    if (!any) bad(n + ': no sample has a band, the channel tests nothing');
    if (ch.note == null && r.note == null) bad(n + ': note says what the number means and where it came from');
  }
  for (const [n, sc] of Object.entries(r.scalars || {})) {   // single numbers: a dribble height, a contact time
    if (!S[sc.source]) bad('scalar ' + n + ': source ' + sc.source + ' is not in sources.json');
    if (!['measured', 'derived', 'authored'].includes(sc.kind)) bad('scalar ' + n + ': kind must be measured, derived or authored');
    if (sc.value == null && (sc.min == null || sc.max == null)) bad('scalar ' + n + ': needs value or min and max');
    if (!sc.unit) bad('scalar ' + n + ': needs a unit');
  }
  return errs;
}

module.exports = { load, files, sources, band, validate, DIR };
if (require.main === module) {
  const errs = files().flatMap(validate);
  for (const e of errs) console.log('FAIL ' + e);
  console.log(errs.length ? 'reference check FAILED: ' + errs.length : 'reference check passed (' + files().join(', ') + ')');
  process.exit(errs.length ? 1 : 0);
}
