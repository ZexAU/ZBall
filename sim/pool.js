// pool.js: runs many matches at once, one per CPU core, in worker threads. Each worker loads three.js and
// Rapier once and then plays match after match, each in its own fresh copy of the game, so the results are
// the same as playing them one by one (npm run sim:test checks this).
'use strict';
const { Worker, isMainThread, parentPort } = require('worker_threads');
const os = require('os');

/**
 * jobs      a list of runMatch options, one per match
 * threads   how many workers (default: one per core)
 * onResult  called with (result, index, done, total) as each match finishes
 * strip     keys to drop from each result before it comes back (the shot list for big batches, say)
 * Resolves to the results in the order of the jobs.
 */
function runInWorkers(jobs, opts = {}) {
  const threads = Math.max(1, Math.min(jobs.length, opts.threads || (os.availableParallelism ? os.availableParallelism() : os.cpus().length)));
  const results = new Array(jobs.length);
  let next = 0, done = 0;
  return new Promise((resolve, reject) => {
    if (!jobs.length) return resolve(results);
    let live = threads;
    for (let t = 0; t < threads; t++) {
      const w = new Worker(__filename, { workerData: { strip: opts.strip || [] } });
      const feed = () => { if (next < jobs.length) { const i = next++; w.postMessage({ i, job: jobs[i] }); } else { w.postMessage(null); } };
      w.on('message', m => {
        if (m.error) { reject(new Error('Match ' + m.i + ' failed: ' + m.error)); w.terminate(); return; }
        results[m.i] = m.result; done++;
        if (opts.onResult) opts.onResult(m.result, m.i, done, jobs.length);
        feed();
      });
      w.on('error', reject);
      w.on('exit', () => { if (--live === 0) resolve(results); });
      feed();
    }
  });
}

if (!isMainThread) {
  const { runMatch } = require('./match');
  const { strip } = require('worker_threads').workerData;
  parentPort.on('message', async msg => {
    if (!msg) { process.exit(0); }
    try {
      const r = await runMatch(msg.job);
      for (const k of strip) delete r[k];
      parentPort.postMessage({ i: msg.i, result: r });
    } catch (e) { parentPort.postMessage({ i: msg.i, error: String(e && e.stack || e) }); }
  });
}

module.exports = { runInWorkers };
