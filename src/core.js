// core.js: Shared helpers every other file uses: $ (element by id) and log (the session log).
'use strict';

const $ = id => document.getElementById(id);
const log = (tag, msg) => { if (typeof bugLogTap === 'function') bugLogTap(tag, msg); return window.__log.add(tag, msg); };   // the bug log reads every line (bugLogTap, src/buglog.js); it only reads
