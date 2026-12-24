// balls29.js: the ball of a man by name (men29.js). L and noBall: topic 27's; the others the new one
const BallOf = require('./ball-sprint29.js'); module.exports = (n, M) => BallOf(M, !/^[KL]$|noBall/.test(n));
