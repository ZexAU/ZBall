// Why he is late: one start with the stick 170 degrees behind him
const { start, DT } = require('./man.js'), r = start('K', 7, false), { man } = r; for (let k = 0; k < 240; k++) r.step({ x: 0, z: 0 }); const a = man.yaw + 2.97, i = { x: Math.sin(a), z: Math.cos(a), fast: true, low: false };
for (let k = 1; k <= 260; k++) { r.step(i); if (k % 10 === 0) console.log((k * DT).toFixed(2), 'v', Math.hypot(man.vx, man.vz).toFixed(2), 'mode', man.mode, 'gen', !!man.gen, 'piece', man.c.id, 'pend', !!man.pend, 'mix', !!man.mix); }
