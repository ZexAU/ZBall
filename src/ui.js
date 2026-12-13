// ui.js: Page overlays: toast messages, the shot mode note, the session log panel and the controls help box.
'use strict';

const toast = (t) => { const el = $('toast'); el.textContent = t; el.style.opacity = 1; clearTimeout(toast.t); toast.t = setTimeout(() => el.style.opacity = 0, 1400); };

function updateModeNote() { const el = document.getElementById('modeNote'); if (el) el.textContent = P.shotMode === 'split' ? 'Shot mode: split. Cross jumps, right stick shoots. Ground = set shot, air = jump shot.' : 'Shot mode: stick. The right stick jumps and shoots.'; }

let logOpen = false;
function refreshLog() { const t = $('logtxt'); const atEnd = t.scrollTop + t.clientHeight >= t.scrollHeight - 20; t.value = window.__log.text(); if (atEnd) t.scrollTop = t.scrollHeight; }
function toggleLog() { logOpen = !logOpen; $('logp').classList.toggle('open', logOpen); if (logOpen) { refreshLog(); $('logtxt').scrollTop = $('logtxt').scrollHeight; } }
function logText() { return 'Court physics demo session log\nTuning values: ' + JSON.stringify(P) + '\n\n' + window.__log.text(); }
$('logcopy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(logText()); toast('Log copied'); }
  catch (e) { const t = $('logtxt'); t.value = logText(); t.focus(); t.select(); toast('Copy blocked: text is selected, press Ctrl+C'); }
});
$('logcopy30').addEventListener('click', async () => {
  const now = performance.now() / 1000, lines = window.__log.text().split('\n');
  const t = 'Court physics demo session log (last 30 s)\nTuning values: ' + JSON.stringify(P) + '\n\n' + lines.filter(l => window.__log.age(l) <= 30).join('\n');
  try { await navigator.clipboard.writeText(t); toast('Last 30 s copied'); }
  catch (e) { const ta = $('logtxt'); ta.value = t; ta.focus(); ta.select(); toast('Copy blocked: text is selected, press Ctrl+C'); }
});
$('logclear').addEventListener('click', () => { window.__log.clear(); refreshLog(); });
$('logclose').addEventListener('click', () => { toggleLog(); canvas.focus(); });
$('logtxt').addEventListener('keydown', e => e.stopPropagation());
const setHelp = min => { $('help').classList.toggle('min', min); $('helpbtn').textContent = min ? 'Show' : 'Hide'; $('helpbtn').setAttribute('aria-expanded', String(!min)); try { localStorage.setItem('courtPhysics.helpMin', min ? '1' : ''); } catch (e) {} };
try { if (localStorage.getItem('courtPhysics.helpMin')) setHelp(true); } catch (e) {}
$('helpbtn').addEventListener('click', () => {
  setHelp(!$('help').classList.contains('min'));
});
