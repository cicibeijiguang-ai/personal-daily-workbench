// Quick correctness tests: node tests/test.js
'use strict';
const lunar = require('../js/lunar.js');
const fortune = require('../js/fortune.js');

let failures = 0;
function check(name, cond, extra) {
  if (cond) { console.log('ok   ' + name); }
  else { failures++; console.log('FAIL ' + name + (extra ? ' — ' + extra : '')); }
}

// --- Lunar conversion ---
const l1 = lunar.lunarDate(new Date(2026, 11, 13));
check('2026-12-13 lunar', l1 && l1.text === '农历丙午年十一月初五', l1 && l1.text);
const l2 = lunar.lunarDate(new Date(1984, 1, 2));
check('1984-02-02 lunar new year', l2 && l2.text === '农历甲子年正月初一', l2 && l2.text);
const l3 = lunar.lunarDate(new Date(2024, 1, 10));
check('2024-02-10 lunar new year', l3 && l3.text === '农历甲辰年正月初一', l3 && l3.text);
const l4 = lunar.lunarDate(new Date(2025, 0, 29));
check('2025-01-29 lunar new year', l4 && l4.text === '农历乙巳年正月初一', l4 && l4.text);

// --- Ganzhi day anchor + known dates ---
check('2026-12-13 is 辛酉', lunar.ganzhiDay(new Date(2026, 11, 13)).name === '辛酉');
check('2026-12-12 is 庚申', lunar.ganzhiDay(new Date(2026, 11, 12)).name === '庚申');
check('2000-01-01 is 戊午', lunar.ganzhiDay(new Date(2000, 0, 1)).name === '戊午',
  lunar.ganzhiDay(new Date(2000, 0, 1)).name);

// --- Fortune: color non-overlap, 730 days x 5 day-master elements ---
// Birth dates chosen to cover each day-master element.
const births = [];
for (let i = 0; i < 40 && births.length < 5; i++) {
  const d = new Date(1990, 0, 1 + i);
  const el = fortune.dayMaster(d).element;
  if (!births.some(b => fortune.dayMaster(b).element === el)) births.push(d);
}
check('five day-master elements covered', births.length === 5,
  births.map(b => fortune.dayMaster(b).element).join(','));

let overlap = 0, repeatAdvice = 0, checked = 0;
for (const birth of births) {
  let prevAdvice = null;
  for (let i = 0; i < 730; i++) {
    const date = new Date(2026, 0, 1 + i);
    const f = fortune.fortuneFor(birth, date);
    checked++;
    const rec = new Set(f.recommendedColors.map(c => c.name));
    if (f.avoidColors.some(c => rec.has(c.name))) overlap++;
    if (rec.size !== f.recommendedColors.length) overlap++; // dup within recommended
    if (prevAdvice !== null && f.advice === prevAdvice) repeatAdvice++;
    prevAdvice = f.advice;
  }
}
check(`no recommended/avoid color overlap (${checked} fortunes)`, overlap === 0, overlap + ' overlaps');
check('advice never repeats on consecutive days', repeatAdvice === 0, repeatAdvice + ' repeats');

// --- Clash-day spot check: metal day, wood master ---
const woodBirth = births.find(b => fortune.dayMaster(b).element === '木');
const clash = fortune.fortuneFor(woodBirth, new Date(2026, 11, 13)); // 辛酉 metal day
check('clash relation detected', clash.relation === 'clash', clash.relation);
check('clash day stars = 2', clash.stars === 2);
check('clash day recommended has no metal colors',
  clash.recommendedColors.every(c => !fortune.COLOR_POOLS['金'].some(m => m.name === c.name)),
  clash.recommendedColors.map(c => c.name).join(','));

console.log(failures ? `\n${failures} failure(s)` : '\nAll tests passed');
process.exit(failures ? 1 : 0);
