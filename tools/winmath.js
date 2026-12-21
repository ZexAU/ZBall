// winmath.js (M132): Math as the browser that RECORDED a bug log computes it, to the last bit, so the log plays again in another browser.
// JavaScript leaves the last digit of sin, cos, tan and hypot to the browser. Two men who meet exactly head-on slide off each other to the side that digit decides, so
// a log from CJ's Firefox on Windows, played again in Chromium, became another game (tools/buglog-replay.js). What differs, measured:
//   sin, cos, tan   Firefox on Windows asks Windows (ucrtbase.dll); elsewhere it has its own. Chromium has its own everywhere. 1 number in 50 differs in the last digit.
//   hypot           Firefox: fdlibm for two numbers, a scaled sum for more; Chromium: another sum. 1 number in 3 differs.
//   exp, log, atan, atan2, acos, asin   Firefox: fdlibm; Chromium the same until 2026 or so, another library by version 158.
//   x ** 4          differs; ** is no function, so the replay writes it out in the page's source (tools/page.js edit). x ** 2 is the same everywhere.
//   Not covered: Math.pow and ** with a fraction (Windows again): only ratings' prices, a drawn body's girth and a landing's dip use them.
// So a log from Chrome, too, is only sure to play again in a Chromium of the same version.
// winTrig is AMD's published source of the Windows library (github.com/amd/win-libm: sin.asm, cos.asm, tan.asm, remainder_piby2_forFMA3.asm, Lsincos_array.asm;
// MIT License, Copyright (c) 2002-2019 Advanced Micro Devices, Inc.), the path for processors with FMA3 (about 2013 on), written in JavaScript. Arguments of 2e7 and over are
// left to the browser (the game has none). Each function below is sent to the page as text: it may use nothing from outside itself.
'use strict';
function winTrig() {
  const f64 = new Float64Array(1), u64 = new BigInt64Array(f64.buffer), hex = h => { u64[0] = BigInt.asIntN(64, BigInt('0x' + h)); return f64[0]; };
  const S = ['bfc5555555555555', '3f81111111110bb3', 'bf2a01a019e83e5c', '3ec71de3796cde01', 'be5ae600b42fdfa7', '3de5e0b2f9a43bb8'].map(hex);
  const C = ['3fa5555555555555', 'bf56c16c16c16967', '3efa01a019f4ec91', 'be927e4fa17f667b', '3e21eeb690382eec', 'bda907db47258aa7'].map(hex);
  const PIBY4 = hex('3fe921fb54442d18'), SIXTH = hex('3fc5555555555555'), T13 = 2 ** -13, T27 = 2 ** -27;
  const XC1 = hex('3ff921fb54442d18'), XC2 = hex('3c91a62633145c00'), XC3 = hex('397b839a252049c0'), SIGMA = hex('4338000000000000'), R = hex('3fe45f306dc9c883');
  // a * b + c rounded once (Boldo and Melquiond 2008: the exact product and sums, the last one rounded to odd)
  const fma = (a, b, c) => {
    const uh = a * b; let t = 134217729 * a; const ah = t - (t - a), al = a - ah; t = 134217729 * b; const bh = t - (t - b), bl = b - bh, ul = al * bl - (uh - ah * bh - al * bh - ah * bl);
    const th = c + ul, x = th - c, tl = (c - (th - x)) + (ul - x), vh = uh + th, y = vh - uh, vl = (uh - (vh - y)) + (th - y);
    let z = tl + vl; const w = z - tl, e = (tl - (z - w)) + (vl - w);
    if (e !== 0) { f64[0] = z; if (!(u64[0] & 1n)) { u64[0] += (e > 0) === (z > 0) ? 1n : -1n; z = f64[0]; } }
    return vh + z;
  };
  // |x| as r + rr and the quarter turn it is in (Boldo, Daumas and Li 2009)
  let r = 0, rr = 0;
  const reduce = x => {
    const z = fma(x, R, SIGMA) - SIGMA, u = fma(-z, XC1, x), p1 = z * XC2, p2 = fma(z, XC2, -p1), t1 = u - p1, t2 = (u - t1) - p1;
    r = fma(-z, XC2, u); rr = fma(-z, XC3, ((t1 - r) + t2) - p2);
    return z & 3;
  };
  const sinR = () => {
    const x2 = r * r; let p = S[5]; for (let k = 4; k >= 1; k--) p = fma(p, x2, S[k]);
    const x3 = r * x2; return r - fma(-x3, S[0], x2 * (0.5 * rr - x3 * p) - rr);
  };
  const cosR = () => {
    const x2 = r * r, h = x2 * 0.5, t = 1 - h, q = fma(-r, rr, (1 - t) - h); let p = C[5]; for (let k = 4; k >= 0; k--) p = fma(p, x2, C[k]);
    return fma(p, x2 * x2, q) + t;
  };
  const sin0 = Math.sin, cos0 = Math.cos;
  const sin = v => {
    const x = +v, a = Math.abs(x); if (!(a < 2e7)) return sin0(x);
    if (a < PIBY4) {
      if (a < T27) return x;
      if (a < T13) return fma(-(x * x * x), SIXTH, x);
      const x2 = x * x; let p = S[5]; for (let k = 4; k >= 0; k--) p = fma(p, x2, S[k]);
      return fma(x * x2, p, x);
    }
    const q = reduce(a), y = q & 1 ? cosR() : sinR(); return (q & 2) !== 0 !== x < 0 ? -y : y;
  };
  const cos = v => {
    const x = +v, a = Math.abs(x); if (!(a < 2e7)) return cos0(x);
    if (a <= PIBY4) {
      if (a < T27) return 1;
      if (a < T13) return fma(-x, x * 0.5, 1);
      const x2 = x * x; let p = C[5]; for (let k = 4; k >= 0; k--) p = fma(p, x2, C[k]);
      return fma(fma(p, x2, -0.5), x2, 1);
    }
    const q = reduce(a), y = q & 1 ? sinR() : cosR(); return q === 1 || q === 2 ? -y : y;
  };
  const TP = ['3fd7d50f6638564a', 'bf977c24c7569abb', '3f2d5daf289c385a'].map(hex), TQ = ['3ff1dfcb8caa40b8', 'bfe08046499eb90f', '3f9ab0f4f80a0acf', 'bf2e7517ef6d98f8'].map(hex);
  const TAIL = hex('3c81a62633145c06'), top = v => { f64[0] = v; u64[0] &= -4294967296n; return f64[0]; };
  const tan0 = Math.tan, ratio = q => fma(fma(TP[2], q, TP[1]), q, TP[0]) / fma(fma(fma(TQ[3], q, TQ[2]), q, TQ[1]), q, TQ[0]);
  const tan = v => {
    const x = +v, a = Math.abs(x); if (!(a < 2e7)) return tan0(x); if (x === 0) return x;
    if (a < PIBY4) {
      let y = x, f = 0; if (x > 0.68) { f = 1; y = (PIBY4 - x) + TAIL; } else if (x < -0.68) { f = -1; y = (PIBY4 + x) + TAIL; }
      const q = y * y, t = fma(y, ratio(q) * q, y); return f ? fma(-(t / (t + 1)), 2, 1) * f : t;
    }
    const recip = reduce(a) & 1; let y = r, yy = rr, f = 0; if (y > 0.68) { f = 1; y = (PIBY4 - y) + (TAIL - yy); yy = 0; } else if (y < -0.68) { f = -1; y = (PIBY4 + y) + (TAIL + yy); yy = 0; }
    const q = fma(yy * y, 2, y * y), t2 = fma(ratio(q) * q, y, yy), t = y + t2; let o = t;
    if (f) o = (recip ? fma(t / (t - 1), 2, -1) : fma(-(t / (t + 1)), 2, 1)) * f;
    else if (recip) { const z1 = top(t), z2 = t2 - (z1 - y), n = -1 / t, n1 = top(n); o = fma(fma(z2, n1, fma(z1, n1, 1)), n, n1); }
    return x < 0 ? -o : o;
  };
  return { sin, cos, tan };
}
function firefoxMath() {
  const b = new Float64Array(1), u = new Uint32Array(b.buffer), hi = x => { b[0] = x; return u[1] | 0; }, mk = h => { u[1] = h; u[0] = 0; return b[0]; };
  const two = (x, y) => {   // fdlibm e_hypot.c
    let a = Math.abs(x), c = Math.abs(y); if (a === Infinity || c === Infinity) return Infinity; if (a !== a || c !== c) return NaN;
    let ha = hi(a), hc = hi(c), k = 0; if (hc > ha) { [a, c] = [c, a]; [ha, hc] = [hc, ha]; }
    if (ha - hc > 0x3c00000) return a + c;
    if (ha > 0x5f300000) { k += 600; a *= 2 ** -600; c *= 2 ** -600; }
    if (hc < 0x20b00000) { if (hc <= 0x000fffff) { if (c === 0) return k ? a * 2 ** k : a; const t = mk(0x7fd00000); a *= t; c *= t; k -= 1022; } else { k -= 600; a *= 2 ** 600; c *= 2 ** 600; } }
    ha = hi(a); hc = hi(c); let w = a - c;
    if (w > c) { const t1 = mk(ha), t2 = a - t1; w = Math.sqrt(t1 * t1 - (c * -c - t2 * (a + t1))); }
    else { a = a + a; const y1 = mk(hc), y2 = c - y1, t1 = mk(ha + 0x00100000), t2 = a - t1; w = Math.sqrt(t1 * y1 - (w * -w - (t1 * y2 + t2 * c))); }
    return k ? w * 2 ** k : w;
  };
  const hypot = function (...v) {
    if (v.length === 2) return two(+v[0], +v[1]);
    let s = 0, q = 1, inf = false, nan = false;
    for (const n of v) { const x = Math.abs(+n); if (x === Infinity) inf = true; if (x !== x) nan = true; if (s < x) { q = 1 + q * (s / x) * (s / x); s = x; } else if (s !== 0) q += (x / s) * (x / s); }
    return inf ? Infinity : nan ? NaN : s * Math.sqrt(q);
  };
  // fdlibm: e_exp.c, e_log.c, s_atan.c, e_atan2.c, e_acos.c, e_asin.c (Copyright (C) 1993 by Sun Microsystems, Inc. All rights reserved. Permission to use, copy, modify,
  // and distribute this software is freely granted, provided that this notice is preserved.)
  const LN2H = 6.93147180369123816490e-01, LN2L = 1.90821492927058770002e-10, PIO2H = 1.57079632679489655800e+00, PIO2L = 6.12323399573676603587e-17, poly = (c, z) => { let r = c[c.length - 1]; for (let k = c.length - 2; k >= 0; k--) r = c[k] + z * r; return r; };
  const high = (x, h) => { b[0] = x; u[1] = h; return b[0]; }, low0 = x => { b[0] = x; u[0] = 0; return b[0]; };
  const EP = [1.66666666666666019037e-01, -2.77777777770155933842e-03, 6.61375632143793436117e-05, -1.65339022054652515390e-06, 4.13813679705723846039e-08];
  const exp = v => {
    let x = +v; if (x !== x) return NaN; if (x > 709.782712893383973096) return Infinity; if (x < -745.13321910194110842) return 0; if (x === 1) return Math.E;
    const ax = hi(x) & 0x7fffffff, neg = x < 0; let k = 0, h = 0, l = 0;
    if (ax > 0x3fd62e42) { if (ax < 0x3ff0a2b2) { h = neg ? x + LN2H : x - LN2H; l = neg ? -LN2L : LN2L; k = neg ? -1 : 1; } else { k = Math.trunc(1.44269504088896338700 * x + (neg ? -0.5 : 0.5)); h = x - k * LN2H; l = k * LN2L; } x = h - l; }
    else if (ax < 0x3e300000) return 1 + x;
    const t = x * x, c = x - t * poly(EP, t); if (k === 0) return 1 - ((x * c) / (c - 2) - x);
    const y = 1 - ((l - (x * c) / (2 - c)) - h); return k >= -1021 ? (k === 1024 ? y * 2 * 2 ** 1023 : y * 2 ** k) : y * 2 ** (k + 1000) * 2 ** -1000;
  };
  const LG = [6.666666666666735130e-01, 3.999999999940941908e-01, 2.857142874366239149e-01, 2.222219843214978396e-01, 1.818357216161805012e-01, 1.531383769920937332e-01, 1.479819860511658591e-01];
  const log = v => {
    let x = +v, k = 0; if (x !== x || x < 0) return NaN; if (x === 0) return -Infinity; if (x === Infinity) return x;
    if (x < 2 ** -1022) { k = -54; x *= 2 ** 54; }
    let hx = hi(x); k += (hx >> 20) - 1023; hx &= 0xfffff; const i = (hx + 0x95f64) & 0x100000; x = high(x, hx | (i ^ 0x3ff00000)); k += i >> 20; const f = x - 1;
    if ((0xfffff & (2 + hx)) < 3) { if (f === 0) return k === 0 ? 0 : k * LN2H + k * LN2L; const R = f * f * (0.5 - 0.33333333333333333 * f); return k === 0 ? f - R : k * LN2H - ((R - k * LN2L) - f); }
    const s = f / (2 + f), z = s * s, w = z * z, R = z * (LG[0] + w * (LG[2] + w * (LG[4] + w * LG[6]))) + w * (LG[1] + w * (LG[3] + w * LG[5]));
    if (((hx - 0x6147a) | (0x6b851 - hx)) > 0) { const q = 0.5 * f * f; return k === 0 ? f - (q - s * (q + R)) : k * LN2H - ((q - (s * (q + R) + k * LN2L)) - f); }
    return k === 0 ? f - s * (f - R) : k * LN2H - ((s * (f - R) - k * LN2L) - f);
  };
  const AT = [3.33333333333329318027e-01, -1.99999999998764832476e-01, 1.42857142725034663711e-01, -1.11111104054623557880e-01, 9.09088713343650656196e-02, -7.69187620504482999495e-02, 6.66107313738753120669e-02, -5.83357013379057348645e-02, 4.97687799461593236017e-02, -3.65315727442169155270e-02, 1.62858201153657823623e-02];
  const AH = [4.63647609000806093515e-01, 7.85398163397448278999e-01, 9.82793723247329054082e-01, PIO2H], AL = [2.26987774529616870924e-17, 3.06161699786838301793e-17, 1.39033110312309984516e-17, PIO2L];
  const atan = v => {
    let x = +v; if (x !== x) return NaN; const neg = x < 0, ax = hi(x) & 0x7fffffff; let id = -1;
    if (ax >= 0x44100000) return neg ? -AH[3] - AL[3] : AH[3] + AL[3];
    if (ax < 0x3fdc0000) { if (ax < 0x3e200000) return x; }
    else { x = Math.abs(x); if (ax < 0x3ff30000) { if (ax < 0x3fe60000) { id = 0; x = (2 * x - 1) / (2 + x); } else { id = 1; x = (x - 1) / (x + 1); } } else if (ax < 0x40038000) { id = 2; x = (x - 1.5) / (1 + 1.5 * x); } else { id = 3; x = -1 / x; } }
    const z = x * x, w = z * z, s1 = z * (AT[0] + w * (AT[2] + w * (AT[4] + w * (AT[6] + w * (AT[8] + w * AT[10]))))), s2 = w * (AT[1] + w * (AT[3] + w * (AT[5] + w * (AT[7] + w * AT[9]))));
    if (id < 0) return x - x * (s1 + s2);
    const r = AH[id] - ((x * (s1 + s2) - AL[id]) - x); return neg ? -r : r;
  };
  const atan2 = (p, q) => {
    const y = +p, x = +q; if (x !== x || y !== y) return NaN; if (x === 1) return atan(y);
    const yn = y < 0 || Object.is(y, -0), xn = x < 0 || Object.is(x, -0), PI_L = 1.2246467991473531772e-16;
    if (y === 0) return xn ? (yn ? -Math.PI : Math.PI) : y;
    if (x === 0) return yn ? -PIO2H : PIO2H;
    if (Math.abs(x) === Infinity) { const r = Math.abs(y) === Infinity ? (xn ? 3 * AH[1] : AH[1]) : xn ? Math.PI : 0; return yn ? -r : r; }
    if (Math.abs(y) === Infinity) return yn ? -PIO2H : PIO2H;
    const k = ((hi(y) & 0x7fffffff) - (hi(x) & 0x7fffffff)) >> 20; let z;
    if (k > 60) { z = PIO2H + 0.5 * PI_L; return yn ? -z : z; }
    z = xn && k < -60 ? 0 : atan(Math.abs(y / x));
    return xn ? (yn ? (z - PI_L) - Math.PI : Math.PI - (z - PI_L)) : yn ? -z : z;
  };
  const PS = [1.66666666666666657415e-01, -3.25565818622400915405e-01, 2.01212532134862925881e-01, -4.00555345006794114027e-02, 7.91534994289814532176e-04, 3.47933107596021167570e-05], QS = [1, -2.40339491173441421878e+00, 2.02094576023350569471e+00, -6.88283971605453293030e-01, 7.70381505559019352791e-02];
  const acos = v => {
    const x = +v, a = Math.abs(x); if (!(a <= 1)) return NaN; if (a === 1) return x > 0 ? 0 : Math.PI + 2 * PIO2L;
    if (a < 0.5) { if (a <= 2 ** -57) return PIO2H + PIO2L; const z = x * x, r = z * poly(PS, z) / poly(QS, z); return PIO2H - (x - (PIO2L - x * r)); }
    if (x < 0) { const z = (1 + x) * 0.5, s = Math.sqrt(z), w = z * poly(PS, z) / poly(QS, z) * s - PIO2L; return Math.PI - 2 * (s + w); }
    const z = (1 - x) * 0.5, s = Math.sqrt(z), df = low0(s), c = (z - df * df) / (s + df), w = z * poly(PS, z) / poly(QS, z) * s + c; return 2 * (df + w);
  };
  const asin = v => {
    const x = +v, a = Math.abs(x), ax = hi(x) & 0x7fffffff; if (!(a <= 1)) return NaN; if (a === 1) return x * PIO2H + x * PIO2L;
    if (a < 0.5) { if (ax < 0x3e500000) return x; const t = x * x; return x + x * (t * poly(PS, t) / poly(QS, t)); }
    const t = (1 - a) * 0.5, r = t * poly(PS, t) / poly(QS, t), s = Math.sqrt(t); let o;
    if (ax >= 0x3fef3333) o = PIO2H - (2 * (s + s * r) - PIO2L);
    else { const w = low0(s), c = (t - w * w) / (s + w); o = AH[1] - ((2 * s * r - (PIO2L - 2 * c)) - (AH[1] - 2 * w)); }
    return x > 0 ? o : -o;
  };
  return { hypot, exp, log, atan, atan2, acos, asin };
}
// What a replay in Chromium (or Node: the same engine) puts in place of its own Math for a log recorded by this browser: { name, code (for the page), edit (of the game's source) }, or null when they agree.
function mathOf(userAgent) {
  const ua = String(userAgent || ''); if (!/Firefox\//.test(ua)) return null;
  const win = /Windows NT/.test(ua);
  return {
    name: 'Firefox' + (win ? ' on Windows' : ''),
    code: 'Object.assign(Math, (' + firefoxMath + ')()' + (win ? ', (' + winTrig + ')()' : '') + ');',
    edit: src => src.replace(/\b(\w+) \*\* 4\b/g, '(($1 * $1) * ($1 * $1))'),
  };
}
module.exports = { winTrig, firefoxMath, mathOf };
