// stats-server.js: npm run stats
//
// Opens the stats dashboard (src/statsdash.js) in your browser with every game saved on this computer: the sim's
// (npm run sim), the bot tuner's (npm run tune), the IQ study's (npm run iq-study) and any browser exports put in the
// stats/ folder (the game's Stats screen, Data, Export). It serves stats.html on http://localhost:8790 and reads the
// files again each time the page loads, so leave it running and press Reload on the page after a run. Ctrl+C stops it.
//
// Options: --port P (default 8790) · --stats-dir DIR (default stats/, or ZBALL_STATS_DIR) · --tune-dir DIR
// (default tune-runs/) · --no-open (don't open a browser)
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), { exec } = require('child_process');
const { loadAll, statsDir } = require('./stats/store');
const ROOT = path.join(__dirname, '..');

const o = { port: 8790, dir: null, tuneDir: null, open: true };
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const k = argv[i], v = argv[i + 1];
  if (k === '--port') { o.port = +v; i++; } else if (k === '--stats-dir') { o.dir = v; i++; } else if (k === '--tune-dir') { o.tuneDir = v; i++; }
  else if (k === '--no-open') o.open = false;
  else if (k === '--help' || k === '-h') { console.log(fs.readFileSync(__filename, 'utf8').split('\n').filter(l => l.startsWith('//')).map(l => l.slice(3)).join('\n')); process.exit(0); }
  else { console.error('Unknown option ' + k + ' (try --help)'); process.exit(2); }
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json' };
const FILES = { '/': 'stats.html', '/stats.html': 'stats.html', '/src/statsdash.js': 'src/statsdash.js' };

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (url.pathname === '/api/data') {
      const d = loadAll({ dir: o.dir, tuneDir: o.tuneDir });
      d.note = 'Reading ' + d.files + ' file' + (d.files === 1 ? '' : 's') + ' from ' + d.dir + (d.errors.length ? '. Could not read: ' + d.errors.join('; ') : '');
      res.writeHead(200, { 'content-type': TYPES['.json'], 'cache-control': 'no-store' });
      return res.end(JSON.stringify(d));
    }
    if (url.pathname === '/api/import' && req.method === 'POST') {
      let body = ''; req.setEncoding('utf8');
      req.on('data', c => { body += c; if (body.length > 200e6) req.destroy(); });
      req.on('end', () => {
        try {
          const j = JSON.parse(body);
          if (!j || j.type !== 'zball-stats-export' || !Array.isArray(j.games)) throw new Error('not a ZBall stats export');
          const d = statsDir(o.dir); fs.mkdirSync(d, { recursive: true });
          const name = 'zball-stats-import-' + new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-') + '.json';
          fs.writeFileSync(path.join(d, name), body);
          res.writeHead(200, { 'content-type': TYPES['.json'] }); res.end(JSON.stringify({ ok: true, file: name, games: j.games.length }));
        } catch (e) { res.writeHead(400, { 'content-type': TYPES['.json'] }); res.end(JSON.stringify({ ok: false, error: e.message })); }
      });
      return;
    }
    const f = FILES[url.pathname];
    if (!f) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(f)], 'cache-control': 'no-store' });
    res.end(fs.readFileSync(path.join(ROOT, f)));
  } catch (e) { res.writeHead(500); res.end(String(e && e.message || e)); }
});

server.on('error', e => {
  if (e.code === 'EADDRINUSE') { console.error('Port ' + o.port + ' is busy: the dashboard may already be running (open http://localhost:' + o.port + '), or pick another with --port.'); process.exit(1); }
  throw e;
});
server.listen(o.port, '127.0.0.1', () => {
  const url = 'http://localhost:' + o.port + '/';
  const d = loadAll({ dir: o.dir, tuneDir: o.tuneDir });
  console.log('ZBall stats dashboard: ' + url);
  console.log(d.games.length + ' games and ' + d.gens.length + ' tuner generations, from ' + d.dir + '. Ctrl+C stops it.');
  if (o.open) {
    const cmd = process.platform === 'win32' ? 'start "" "' + url + '"' : process.platform === 'darwin' ? 'open "' + url + '"' : 'xdg-open "' + url + '"';
    exec(cmd, () => { /* no browser to open (a server): the link above still works */ });
  }
});
