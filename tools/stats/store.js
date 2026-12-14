// store.js: where game records (src/stats.js) are kept on disk, and how the dashboard reads them back.
//
// Every tool that plays games (npm run sim, npm run tune, npm run iq-study) opens a "run" and adds each game's record
// to it as the game finishes. A run is one file, stats/<date>-<source>-<label>.jsonl: a first line describing the run
// ({ type: 'run', id, source, label, started, config }), then one line per game ({ type: 'game', ...record }) and,
// for the tuner, one per generation ({ type: 'gen', ... }). Lines are appended as they come, so a run stopped halfway
// keeps everything it played. Delete a file to forget a run.
//
// The folder also takes the browser's exports (the Stats screen's Export button: zball-stats-*.json): drop them in
// stats/ (or import them on the dashboard) and they show up with the rest.
//
// The folder is stats/ in the repo (git ignores it), or ZBALL_STATS_DIR, or --stats-dir on any tool.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const { PARAMS } = require('../tune/specs');

function statsDir(dir) { return path.resolve(ROOT, dir || process.env.ZBALL_STATS_DIR || 'stats'); }
const stamp = d => d.toISOString().slice(0, 19).replace('T', '_').replace(/:/g, '');
const slug = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

/**
 * Opens a new run. source: 'sim', 'drill', 'tune', 'iq-study', ...; label: a few words saying what it is;
 * config: the options it ran with. Returns { id, file, add(record, extra), note(line), close() }.
 * off: true gives a run that writes nothing (--no-stats).
 */
function openRun({ source, label, config, dir, off } = {}) {
  const started = new Date(), id = stamp(started) + '-' + slug(source) + (label ? '-' + slug(label) : '');
  if (off) return { id, file: null, add() {}, note() {}, close() {}, count: 0 };
  const d = statsDir(dir); fs.mkdirSync(d, { recursive: true });
  const file = path.join(d, id + '.jsonl');
  const fd = fs.openSync(file, 'a');
  const write = o => fs.writeSync(fd, JSON.stringify(o) + '\n');
  write({ type: 'run', v: 1, id, source, label: label || source, started: started.toISOString(), config: config || {} });
  const run = {
    id, file, count: 0,
    // one game's record; extra goes into its tags
    add(rec, extra) {
      if (!rec) return;
      const r = { type: 'game', ...rec, run: id, source: source || rec.source };
      if (extra) r.tags = { ...(rec.tags || {}), ...extra };
      r.id = id + ':' + run.count + (rec.seed != null ? ':s' + rec.seed : '');   // unique in the run (the tuner replays the same seeds every validation)
      write(r); run.count++;
    },
    // any other line (the tuner's generation summaries: { type: 'gen', ... })
    note(o) { write(o); run.noted = true; },
    close() { try { fs.closeSync(fd); } catch (_) { /* already closed */ } if (!run.count && !run.noted) try { fs.unlinkSync(file); } catch (_) { /* gone */ } },
  };
  return run;
}

// Every record in the folder, plus the tuner's generation history (tune-runs/<profile>/history.jsonl).
// Returns { runs: [run lines], games: [records], gens: [generation lines], tuners: [each profile's search state], files: n }.
function loadAll(opts = {}) {
  const d = statsDir(opts.dir), out = { runs: [], games: [], gens: [], tuners: [], files: 0, dir: d, errors: [] };
  const seen = new Set();
  const addGame = (g, fallbackRun) => {
    if (!g || !g.teams) return;
    if (!g.run) g.run = fallbackRun;
    const key = g.id || (g.run + ':' + out.games.length);
    if (seen.has(key)) return; seen.add(key);
    delete g.type; out.games.push(g);
  };
  const walk = dir => {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const f = path.join(dir, e.name);
      if (e.isDirectory()) { walk(f); continue; }
      try {
        if (e.name.endsWith('.jsonl')) {
          out.files++;
          let runId = path.basename(e.name, '.jsonl');
          for (const line of fs.readFileSync(f, 'utf8').split('\n')) {
            if (!line.trim()) continue;
            let o; try { o = JSON.parse(line); } catch (_) { continue; }   // a half-written last line
            if (o.type === 'run') { runId = o.id; out.runs.push({ ...o, file: path.relative(d, f) }); }
            else if (o.type === 'gen') out.gens.push({ run: runId, ...o });
            else addGame(o, runId);
          }
        } else if (e.name.endsWith('.json')) {
          const o = JSON.parse(fs.readFileSync(f, 'utf8'));
          if (o && o.type === 'zball-stats-export' && Array.isArray(o.games)) {
            out.files++;
            const runId = 'export-' + path.basename(e.name, '.json');
            out.runs.push({ type: 'run', id: runId, source: 'browser', label: 'Browser export ' + (o.exported || '').slice(0, 10), started: o.exported, config: {}, file: path.relative(d, f) });
            for (const g of o.games) addGame(g, runId);
          }
        }
      } catch (err) { out.errors.push(path.relative(d, f) + ': ' + err.message); }
    }
  };
  walk(d);
  // the tuner's own history: every generation's search scores, from its saved runs
  const tuneDir = path.resolve(ROOT, opts.tuneDir || 'tune-runs');
  if (fs.existsSync(tuneDir)) for (const p of fs.readdirSync(tuneDir)) {
    const h = path.join(tuneDir, p, 'history.jsonl'), sf = path.join(tuneDir, p, 'state.json');
    // the search's state: the decision values it started from and every value set that became its best
    if (fs.existsSync(sf)) try {
      const s = JSON.parse(fs.readFileSync(sf, 'utf8'));
      out.tuners.push({ profile: s.profile || p, started: s.started, params: s.params, start: s.start, hall: s.hall || [], best: s.best ? { gen: s.best.gen, vals: s.best.vals, fitness: s.best.fitness, net: s.best.net, penalty: s.best.penalty, stats: s.best.stats } : null,
        baseline: s.baseline ? { fitness: s.baseline.fitness, net: s.baseline.net, stats: s.baseline.stats } : null, gen: s.es && s.es.gen, sigma: s.es && s.es.sigma, mean: s.es && s.es.m, gamesPlayed: s.gamesPlayed, settings: s.settings,
        ranges: (s.params || []).map(k => { const q = PARAMS.find(x => x[0] === k); return q ? [q[1], q[2]] : null; }) });
    } catch (err) { out.errors.push(sf + ': ' + err.message); }
    if (!fs.existsSync(h)) continue;
    for (const line of fs.readFileSync(h, 'utf8').split('\n')) {
      if (!line.trim()) continue;
      try { const o = JSON.parse(line); out.gens.push({ type: 'gen', run: 'tune-runs/' + p, profile: p, history: true, ...o }); } catch (_) { /* skip */ }
    }
  }
  return out;
}

module.exports = { openRun, loadAll, statsDir };
