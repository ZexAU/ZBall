// build.js pages/<trial>.json OUT.html : a trial page: page.html (the court), trial.js (the buttons) and the men
const fs = require('fs'), path = require('path'), { text, page, bare } = require('./men.js'), [, , conf, out] = process.argv, c = page(conf), R = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const men = '[' + c.men.map((m, i) => `Object.assign(${text(m)}, { name: 'man ${i}' })`).join(',\n') + ']';
fs.writeFileSync(out, R('page.html').replaceAll('/*TITLE*/', () => c.title).replace('/*MEN*/', () => men).replace('/*TRIAL*/', () => bare(R('trial.js'))).replace('/*ID*/', () => JSON.stringify(c.id))); console.log((fs.statSync(out).size / 1e6).toFixed(2) + ' MB');
