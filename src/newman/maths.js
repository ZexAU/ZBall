// maths.js (M178): the sines, powers and lengths the man of Trial A6 is worked out with (man.js, ball.js), out of + - * / and the square root alone, which every browser and Node do alike to the last digit.
// Why: Math.sin and its like differ in the last digit from one browser to the next, and with the ball in his hand such a difference grows tenfold about every 0.7 s: after some ten seconds he picks another step. With these he is
// the same man in Node, in Chrome and in Firefox, and a bug log plays again. sin, cos, atan, exp: fdlibm (Copyright (C) 1993 by Sun Microsystems, Inc. All rights reserved. Permission to use, copy, modify, and
// distribute this software is freely granted, provided that this notice is preserved.)
'use strict';
const NmMath = (() => {
  const P1 = 1.57079632673412561417, P1T = 6.07710050650619224932e-11, INV = 0.636619772367581343;
  const sinK = x => { const z = x * x; return x + x * z * (-1.66666666666666324348e-01 + z * (8.33333333332248946124e-03 + z * (-1.98412698298579493134e-04 + z * (2.75573137070700676789e-06 + z * (-2.50507602534068634195e-08 + z * 1.58969099521155010221e-10))))); };
  const cosK = x => { const z = x * x; return 1 - (0.5 * z - z * z * (4.16666666666666019037e-02 + z * (-1.38888888888741095749e-03 + z * (2.48015872894767294178e-05 + z * (-2.75573143513906633035e-07 + z * (2.08757232129817482790e-09 + z * -1.13596475577881948265e-11)))))); };
  const quarter = (x, k) => { const n = Math.floor(x * INV + 0.5), r = (x - n * P1) - n * P1T, q = (((n + k) % 4) + 4) % 4; return q === 0 ? sinK(r) : q === 1 ? cosK(r) : q === 2 ? -sinK(r) : -cosK(r); };
  const sin = x => quarter(x, 0), cos = x => quarter(x, 1), tan = x => sin(x) / cos(x);
  const A = [3.33333333333329318027e-01, -1.99999999998764832476e-01, 1.42857142725034663711e-01, -1.11111104054623557880e-01, 9.09088713343650656196e-02, -7.69187620504482999495e-02, 6.66107313738753120669e-02, -5.83357013379057348645e-02, 4.97687799461593236017e-02, -3.65315727442169155270e-02, 1.62858201153657823623e-02];
  const AH = [4.63647609000806093515e-01, 7.85398163397448278999e-01, 9.82793723247329054082e-01, 1.57079632679489655800], AL = [2.26987774529616870924e-17, 3.06161699786838301793e-17, 1.39033110312309984516e-17, 6.12323399573676603587e-17];
  const atanP = v => {   // v >= 0
    let x = v, id = -1; if (x >= 0.4375) { if (x < 1.1875) { if (x < 0.6875) { id = 0; x = (2 * x - 1) / (2 + x); } else { id = 1; x = (x - 1) / (x + 1); } } else if (x < 2.4375) { id = 2; x = (x - 1.5) / (1 + 1.5 * x); } else { id = 3; x = -1 / x; } }
    const z = x * x, w = z * z, s1 = z * (A[0] + w * (A[2] + w * (A[4] + w * (A[6] + w * (A[8] + w * A[10]))))), s2 = w * (A[1] + w * (A[3] + w * (A[5] + w * (A[7] + w * A[9]))));
    return id < 0 ? x - x * (s1 + s2) : AH[id] - ((x * (s1 + s2) - AL[id]) - x);
  };
  const PI = Math.PI, LOW = 1.2246467991473531772e-16;
  const atan2 = (y, x) => { if (x === 0 && y === 0) return x < 0 || Object.is(x, -0) ? (y < 0 || Object.is(y, -0) ? -PI : PI) : y; if (x === 0) return y > 0 ? PI / 2 : -PI / 2; const a = atanP(Math.abs(y / x)), r = x > 0 ? a : PI - (a - LOW); return y < 0 || Object.is(y, -0) ? -r : r; };
  const acos = x => x >= 1 ? 0 : x <= -1 ? PI : atan2(Math.sqrt((1 - x) * (1 + x)), x);
  const POW = new Float64Array(2200); { let v = 1; for (let i = 0; i < 1100; i++) { POW[1100 + i] = v; v *= 2; } v = 1; for (let i = 0; i < 1100; i++) { POW[1100 - i] = v; v /= 2; } }
  const LH = 6.93147180369123816490e-01, LL = 1.90821492927058770002e-10;
  const exp = x => { if (x !== x) return x; if (x > 700) return Infinity; if (x < -700) return 0; const k = Math.floor(1.44269504088896338700 * x + 0.5), h = x - k * LH, l = k * LL, r = h - l, t = r * r, c = r - t * (1.66666666666666019037e-01 + t * (-2.77777777770155933842e-03 + t * (6.61375632143793436117e-05 + t * (-1.65339022054652515390e-06 + t * 4.13813679705723846039e-08)))); return (1 - ((l - (r * c) / (2 - c)) - h)) * POW[1100 + k]; };
  const pow = (a, b) => { if (b === 2) return a * a; if (a === 0.5) return exp(-0.693147180559945309417 * b); throw new Error('NmMath.pow: only halves and squares'); };   // all he asks for
  const hypot = (x, y, z = 0, w = 0) => Math.sqrt(x * x + y * y + z * z + w * w);
  return Object.freeze({ PI, SQRT1_2: Math.SQRT1_2, abs: Math.abs, min: Math.min, max: Math.max, floor: Math.floor, round: Math.round, sign: Math.sign, sqrt: Math.sqrt, sin, cos, tan, atan2, acos, exp, pow, hypot });
})();
if (typeof module !== 'undefined') module.exports = NmMath;
