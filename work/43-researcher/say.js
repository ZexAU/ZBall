// say.js REPORT.json MAN : the report of guard.js once more out of its JSON
const G=require('./guard.js'),[,,f,m]=process.argv;console.log(G.say(JSON.parse(require('fs').readFileSync(f)),m,require('./men.js').men(m).pieces));
