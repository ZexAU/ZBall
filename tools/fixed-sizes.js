// fixed-sizes.js: M4 (mediator/TASKS.md, docs/physical-limits.md "Fixed sizes in the code, M4"). Lists every numeric literal over
// 0.01 in the files that place, pose or judge a body, with a category, so the audit can be re-run and compared.
//
//   node tools/fixed-sizes.js                 every literal, one tab-separated row: file, line, value, category, unit hint, code
//   node tools/fixed-sizes.js --summary       counts per file and category
//   node tools/fixed-sizes.js --file stance   one file only
//   node tools/fixed-sizes.js --cat candidate one category only
//
// Categories (the first rule that matches wins; the rules are deliberately loose toward "candidate" so nothing is dropped):
//   derived     the literal multiplies or divides something carrying this body's size or a rating (H, sc, plHeight, wingspan, reachArm, plScale, rate*, ...)
//   index       an array index
//   angle       the expression is about an angle (Math.PI, deg, rad, yaw, angle, atan, tilt, pitch, turn ...) and not about a distance
//   text        a number in a message, format or string operation (toFixed, log, toast, ...)
//   share/prob  a probability, logit, blend or share (logit, chance, weight, mix, lerp, smooth ...) and not about a distance, height or speed
//   candidate   everything else: a length, height, time or speed, or a plain number whose meaning needs a reader
// No dependency: a small tokenizer that skips strings, template text, comments and regular expressions.
'use strict';
const fs = require('fs'), path = require('path');
const FILES = ['anim', 'skeleton', 'stance', 'dribble', 'handling', 'pivot', 'finishing', 'shooting', 'reach', 'contact', 'defender', 'pdefense', 'player', 'teammate', 'bot', 'botiq', 'intercept', 'moves'];
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };

// tokens: { t: 'num'|'id'|'punct', v, line, start, end }
function tokenize(src) {
  const out = []; let i = 0, line = 1; const n = src.length;
  const isId = c => /[A-Za-z0-9_$]/.test(c);
  const regexOK = () => { // a '/' starts a regex after an operator, an opening bracket, a comma, or a keyword such as return
    for (let k = out.length - 1; k >= 0; k--) { const t = out[k];
      if (t.t === 'num') return false;
      if (t.t === 'id') return /^(return|typeof|case|do|else|in|of|new|delete|void|throw|instanceof|yield|await)$/.test(t.v);
      return !/^[)\]}]$/.test(t.v); }
    return true;
  };
  const tmplStack = [];
  while (i < n) {
    const c = src[i];
    if (c === '\n') { line++; i++; continue; }
    if (/\s/.test(c)) { i++; continue; }
    if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') { const e = src.indexOf('*/', i + 2); for (let k = i; k < e; k++) if (src[k] === '\n') line++; i = e + 2; continue; }
    if (c === '"' || c === "'") { i++; while (i < n && src[i] !== c) { if (src[i] === '\\') i++; else if (src[i] === '\n') line++; i++; } i++; out.push({ t: 'punct', v: 'str', line }); continue; }
    if (c === '`' || (c === '}' && tmplStack.length && tmplStack[tmplStack.length - 1] === 0)) {
      if (c === '}') tmplStack.pop();
      i++; let opened = false;
      while (i < n) { if (src[i] === '\\') { i += 2; continue; } if (src[i] === '\n') line++; if (src[i] === '`') { i++; break; } if (src[i] === '$' && src[i + 1] === '{') { i += 2; tmplStack.push(0); opened = true; break; } i++; }
      out.push({ t: 'punct', v: 'str', line }); continue;
    }
    if (c === '{') { if (tmplStack.length) tmplStack[tmplStack.length - 1]++; out.push({ t: 'punct', v: c, line, start: i, end: i + 1 }); i++; continue; }
    if (c === '}') { if (tmplStack.length) tmplStack[tmplStack.length - 1]--; out.push({ t: 'punct', v: c, line, start: i, end: i + 1 }); i++; continue; }
    if (c === '/' && regexOK()) { i++; let cls = false; while (i < n) { const d = src[i]; if (d === '\\') { i += 2; continue; } if (d === '[') cls = true; else if (d === ']') cls = false; else if (d === '/' && !cls) break; i++; } i++; while (i < n && /[a-z]/.test(src[i])) i++; out.push({ t: 'punct', v: 're', line }); continue; }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1]))) {
      const s = i; const m = /^(0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(?:[0-9][0-9_]*)?\.?[0-9_]*(?:[eE][+-]?[0-9]+)?)n?/.exec(src.slice(i)); i += m[0].length;
      out.push({ t: 'num', v: m[0], line, start: s, end: i }); continue;
    }
    if (isId(c)) { const s = i; while (i < n && isId(src[i])) i++; out.push({ t: 'id', v: src.slice(s, i), line, start: s, end: i }); continue; }
    const three = src.substr(i, 3), two = src.substr(i, 2);
    const op = ['>>>', '===', '!==', '**=', '...', '>>=', '<<='].includes(three) ? three : ['=>', '==', '!=', '<=', '>=', '&&', '||', '??', '?.', '++', '--', '+=', '-=', '*=', '/=', '**', '<<', '>>'].includes(two) ? two : c;
    out.push({ t: 'punct', v: op, line, start: i, end: i + op.length }); i += op.length;
  }
  return out;
}
const BODY = /(\bH\b|\bh\b|f\.H|d\.H|\bsc\b|\bhs\b|plHeight|defHeight|Height\b|height\b|plWingspan|defWingspan|Wingspan|\bws\b|wingspan|plScale|plReachScale|reachArm|armLen|legLen|\bleg\b|\barm\b|\bthigh|\bshin|\.L\b|\bL1\b|\bL2\b|Reach\(|reach\b|\brs\b|\bk\.|skelBuild|rating|ratingOf|\brate[A-Z]|\bR\.|iq|IQ|jumpSpeed|sprintSpeed|jogSpeed|\baccel\b|\bdecel\b|plWeight|defWeight|strength|Strength)/;
const ANGLE = /(Math\.PI|\bdeg\b|\brad\b|[Aa]ngle|\byaw\b|Yaw|atan2?|\btilt|\bpitch|\broll\b|\bturn\b|rot\b|rotation|\bdeg[A-Z]|Rad\b|toRad|DEG)/;
const PROB = /(logit|chance|prob|[Ww]eight\b|\bodds|random|Math\.random|score\b|\bpts\b|share|frac|\bmix\b|blend|alpha|lerp|smooth|ease|\bt\s*[<>*]|\bu\s*[<>*]|\bp\s*[<>*]|opacity|color|colour|rgb|hsl)/i;
const DIST = /\b(dist|gap|range|Range|Dist|reach)\b/;
function rows(f) {
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', f + '.js'), 'utf8'), lines = src.split('\n'), tok = tokenize(src), out = [];
  for (let k = 0; k < tok.length; k++) {
    const t = tok[k]; if (t.t !== 'num') continue;
    const v = Number(t.v.replace(/_/g, '').replace(/n$/, '')); if (!(Math.abs(v) > 0.01)) continue;
    const prev = tok[k - 1] || {}, next = tok[k + 1] || {};
    // the operand on the other side of a * or /, as text (up to a few tokens)
    const side = (from, dir) => { const s = []; for (let j = from, d = 0; j >= 0 && j < tok.length && s.length < 6; j += dir) { const u = tok[j]; if (u.v === '(' || u.v === '[') d += dir > 0 ? 1 : -1; if (u.v === ')' || u.v === ']') d += dir > 0 ? -1 : 1; if (d < 0) break; if (d === 0 && /^([,;?:+\-<>=]|&&|\|\||==|===|<=|>=|=>)$/.test(u.v) && s.length) break; s.push(u.v); } return (dir < 0 ? s.reverse() : s).join(' '); };
    const op = /^[*/]$/.test(prev.v) ? prev.v : /^[*/]$/.test(next.v) ? next.v : '';
    const sib = prev.v === '*' || prev.v === '/' ? side(k - 2, -1) : next.v === '*' || next.v === '/' ? side(k + 2, 1) : '';
    const code = lines[t.line - 1].trim(), comment = (code.match(/\/\/(.*)$/) || [])[1] || '';
    const ctx = code.replace(/\/\/.*$/, '');
    let cat;
    if (/^0[xX]/.test(t.v)) cat = 'colour';
    else if (op && (BODY.test(sib) || BODY.test(ctx.slice(Math.max(0, ctx.indexOf(t.v) - 40), ctx.indexOf(t.v) + 40)))) cat = 'derived';
    else if (prev.v === '[' && next.v === ']' && tok[k - 2] && (tok[k - 2].t === 'id' || tok[k - 2].v === ')' || tok[k - 2].v === ']')) cat = 'index';
    else if (ANGLE.test(ctx) && !DIST.test(ctx)) cat = 'angle';
    else if (/toFixed|padStart|\.length|log\(|toast\(/.test(ctx) && /toFixed\(|\* ?100\b|\* ?1000\b/.test(ctx.slice(Math.max(0, ctx.indexOf(t.v) - 12), ctx.indexOf(t.v) + t.v.length + 12))) cat = 'text';
    else if (PROB.test(ctx) && !/\b(dist|gap|range|Range|Dist|reach|height|speed|Speed|vel)\b|\.y\b|\bv[xyz]\b/.test(ctx)) cat = 'share/prob';
    else cat = 'candidate';
    const unit = (comment.match(/\b(m\/s²|m\/s2|m\/s|ms|cm|m|s|deg|°|kg|Hz)\b/) || [])[1] || '';
    out.push({ f, line: t.line, raw: t.v, v, cat, unit, code: code.slice(0, 200) });
  }
  return out;
}
const only = arg('--file'), cat = arg('--cat');
const all = (only ? [only] : FILES).flatMap(rows).filter(r => !cat || r.cat === cat);
if (process.argv.includes('--summary')) {
  const by = {}; for (const r of all) { by[r.f] = by[r.f] || { total: 0 }; by[r.f].total++; by[r.f][r.cat] = (by[r.f][r.cat] || 0) + 1; }
  console.table(by); console.log('total ' + all.length + ', candidates ' + all.filter(r => r.cat === 'candidate').length);
} else for (const r of all) console.log([r.f + '.js', r.line, r.raw, r.cat, r.unit, r.code].join('\t'));
