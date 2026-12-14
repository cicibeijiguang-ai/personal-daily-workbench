// lunar.js — Chinese lunar calendar + sexagenary (干支) day calculation.
// Uses the platform Intl Chinese calendar (accurate for 1900–2100 in all
// modern browsers and Node), so no hand-maintained lunar table is needed.
(function (global) {
  'use strict';

  var TIANGAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var DIZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  // Element of each heavenly stem: 甲乙木 丙丁火 戊己土 庚辛金 壬癸水
  var GAN_ELEMENT = ['木', '木', '火', '火', '土', '土', '金', '金', '水', '水'];
  // Element of each earthly branch (main qi): 子水 丑土 寅木 卯木 辰土 巳火
  // 午火 未土 申金 酉金 戌土 亥水
  var ZHI_ELEMENT = ['水', '土', '木', '木', '土', '火', '火', '土', '金', '金', '土', '水'];

  var LUNAR_DAY_NAMES = [
    '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
    '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
    '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'
  ];

  // Anchor for the sexagenary day cycle: 2026-12-13 is a 辛酉 day
  // (cycle index 57, since 57 % 10 = 7 → 辛 and 57 % 12 = 9 → 酉).
  var ANCHOR_UTC = Date.UTC(2026, 11, 13);
  var ANCHOR_INDEX = 57;

  function dayOrdinal(date) {
    // Whole days since epoch for the local calendar date of `date`.
    return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  }

  function ganzhiDay(date) {
    var diff = Math.round((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - ANCHOR_UTC) / 86400000);
    var idx = ((ANCHOR_INDEX + diff) % 60 + 60) % 60;
    return {
      index: idx,
      gan: TIANGAN[idx % 10],
      zhi: DIZHI[idx % 12],
      name: TIANGAN[idx % 10] + DIZHI[idx % 12],
      ganElement: GAN_ELEMENT[idx % 10],
      zhiElement: ZHI_ELEMENT[idx % 12]
    };
  }

  var lunarFormatter = null;
  try {
    lunarFormatter = new Intl.DateTimeFormat('zh-u-ca-chinese', {
      year: 'numeric', month: 'long', day: 'numeric'
    });
    // Probe: some very old engines silently fall back to Gregorian.
    var probe = lunarFormatter.formatToParts(new Date(2024, 1, 10, 12));
    var hasYearName = probe.some(function (p) { return p.type === 'yearName'; });
    if (!hasYearName) lunarFormatter = null;
  } catch (e) {
    lunarFormatter = null;
  }

  // Returns { yearName: '丙午', monthName: '十一月', day: 5, dayName: '初五',
  //           text: '农历丙午年十一月初五' } or null if unsupported.
  function lunarDate(date) {
    if (!lunarFormatter) return null;
    var noon = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
    var parts = lunarFormatter.formatToParts(noon);
    var yearName = '', monthName = '', day = 0;
    parts.forEach(function (p) {
      if (p.type === 'yearName') yearName = p.value;
      else if (p.type === 'month') monthName = p.value;
      else if (p.type === 'day') day = parseInt(p.value, 10);
    });
    if (!yearName || !monthName || !day) return null;
    var dayName = LUNAR_DAY_NAMES[day - 1] || String(day);
    return {
      yearName: yearName,
      monthName: monthName,
      day: day,
      dayName: dayName,
      text: '农历' + yearName + '年' + monthName + dayName
    };
  }

  var api = {
    TIANGAN: TIANGAN,
    DIZHI: DIZHI,
    GAN_ELEMENT: GAN_ELEMENT,
    ZHI_ELEMENT: ZHI_ELEMENT,
    dayOrdinal: dayOrdinal,
    ganzhiDay: ganzhiDay,
    lunarDate: lunarDate
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.PW = global.PW || {};
  global.PW.lunar = api;
})(typeof window !== 'undefined' ? window : globalThis);
