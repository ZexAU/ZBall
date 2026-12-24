// men.js : the men of the trial, driven as the page drives them. LAST: A6 out of git (commit 9fa8dbd), so nothing done here reaches him
const path = require('path'), { load, page } = require('../../trial/men.js'), c = page(path.join(__dirname, '..', process.env.TRIAL || 'trial-c1.json')); module.exports = Object.fromEntries(c.men.map(m => [m.name, load(m)]));
