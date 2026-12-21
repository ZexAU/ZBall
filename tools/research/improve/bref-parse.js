// bref-parse.js: read one Basketball-Reference season totals page into rows (first row per player = his season total).
'use strict';
const num = s => { const v = parseFloat(s); return Number.isFinite(v) ? v : 0; };
const KEYS = ['age', 'mp', 'fta', 'ft', 'fg3a', 'fg3', 'fg2a', 'fg2', 'orb', 'drb', 'blk', 'stl', 'ast', 'tov'];
function parseSeason(html) {
  const m = new Map();
  for (const tr of html.split('<tr').slice(1)) {
    const id = (tr.match(/data-stat="name_display"[^>]*>(?:<[^>]*>)*?<a href="\/players\/[a-z]\/([a-z0-9]+)\.html"/) || [])[1];
    if (!id || m.has(id)) continue;
    const cell = k => { const c = tr.match(new RegExp('data-stat="' + k + '"[^>]*>(.*?)</t[dh]>')); return c ? c[1].replace(/<[^>]*>/g, '') : ''; };
    const r = { id }; for (const k of KEYS) r[k] = num(cell(k));
    if (!r.age) continue;
    m.set(id, r);
  }
  return m;
}
module.exports = { parseSeason };
