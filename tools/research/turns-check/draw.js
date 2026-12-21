// draw.js (CB1 check): draws 5 of B1's 26 sources at random, seeded (mulberry32, the game's own generator from sim/context.js),
// seed 20261221 (today's date). Sources numbered in the order they first appear in B1 section 4.
const S = ['Khobkhun 2022 Appl Sci', 'Khobkhun & Thanakamchokchai 2023 Sci Rep', 'Cullen pirouette J Dance Med Sci', 'Leenen 2022 Front Sports', 'Qiao, Brown & Jindrich 2014 J Exp Biol',
 'Jindrich 2006 J Biomech', 'Chang & Kram 2007 J Exp Biol', 'Loturco 2020 Biol Sport', 'Baena-Raya 2023 JSCR', 'Leidersdorf 2022 Sports',
 'Mohr & Federolf 2021 Eur J Sport Sci', 'Gait & Posture 2016 shuffle vs side-step', '2-2 shuffle (movement-realism S9)', 'Pojskic, Sekulic 2019 JSSM', 'Khoramipour 2021',
 'Buekers 1991', 'Vuong 2022 J Hum Kinet', 'Miyanishi & Endo ISBS', 'drop step vs hip turn, 14 college women', 'Uthoff 2018 Sports',
 'Uthoff 2021', 'Brennan 2026 rugby sevens', 'Knudsen & Andersen 2017', 'Scanlan 2015 reactive agility', 'Ostarello 2002 ISBS', 'Hurley 2024 NBA ACL'];
let s = 20261221 | 0;
const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const picked = [];
while (picked.length < 5) { const i = Math.floor(rnd() * S.length); if (!picked.includes(i)) picked.push(i); }
for (const i of picked) console.log(i + 1, S[i]);
