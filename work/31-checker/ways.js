// the guards, by name, as the data names them (all: way t, standing rule, ball kept away, slower arms)
const L = { way: 't', stand: 1, shield: 1, ease: 1, square: 0, chest: 0, trust: 0, mem: 0, run: 0, reach: 0 };
module.exports = { old: L, sq: { ...L, square: 1 }, sqch: { ...L, square: 1, chest: 1 }, tr: { ...L, square: 1, trust: 1 }, onlytrust: { ...L, trust: 1 }, most: { ...L, square: 1, chest: 1, run: 1, reach: 1 }, nomem: { ...L, square: 1, chest: 1, run: 1, reach: 1, trust: 1 }, all: { ...L, square: 1, chest: 1, run: 1, reach: 1, trust: 1, mem: 1 } };
