// core.js: Shared helpers every other file uses: $ (element by id) and log (the session log).
'use strict';

const $ = id => document.getElementById(id);
const log = window.__log.add;
