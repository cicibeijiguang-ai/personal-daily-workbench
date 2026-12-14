// fortune.js — daily fortune （运势） from birth date + today's 干支.
// Traditional reference only; deterministic per (birth date, day).
(function (global) {
  'use strict';

  var lunar = (typeof module !== 'undefined' && module.exports)
    ? require('./lunar.js')
    : global.PW.lunar;

  var ELEMENTS = ['木', '火', '土', '金', '水'];
  // Generating cycle: 木→火→土→金→水→木 ; Controlling: 木→土→水→火→金→木
  var GENERATES = { '木': '火', '火': '土', '土': '金', '金': '水', '水': '木' };
  var CONTROLS = { '木': '土', '土': '水', '水': '火', '火': '金', '金': '木' };

  function generatedBy(el) { // element that generates el （生我）
    for (var k in GENERATES) if (GENERATES[k] === el) return k;
    return el;
  }
  function controlledBy(el) { // element that controls el （克我）
    for (var k in CONTROLS) if (CONTROLS[k] === el) return k;
    return el;
  }

  // Relation of today's element to the day-master element.
  function relation(todayEl, masterEl) {
    if (todayEl === masterEl) return 'same';        // 比和
    if (GENERATES[todayEl] === masterEl) return 'nourish'; // 生我
    if (GENERATES[masterEl] === todayEl) return 'express'; // 我生
    if (CONTROLS[todayEl] === masterEl) return 'clash';    // 克我
    return 'wealth';                                       // 我克
  }

  var RELATION_LABEL = {
    nourish: '生我 · 得助',
    same: '比和 · 同气',
    express: '我生 · 泄秀',
    wealth: '我克 · 求财',
    clash: '克我 · 受制'
  };
  var RELATION_STARS = { nourish: 5, same: 4, express: 3, wealth: 3, clash: 2 };

  // Color pools per element. Names are unique across elements, so a
  // recommended color can never collide with an avoid color by name.
  var COLOR_POOLS = {
    '木': [
      { name: '青绿', hex: '#5f8f6e' }, { name: '墨绿', hex: '#2f5240' },
      { name: '竹青', hex: '#7fa88f' }, { name: '艾绿', hex: '#a8bfa5' }
    ],
    '火': [
      { name: '朱红', hex: '#c8433c' }, { name: '胭脂', hex: '#a63d50' },
      { name: '绯红', hex: '#d96a5f' }, { name: '橘红', hex: '#e08a5a' }
    ],
    '土': [
      { name: '大地黄', hex: '#c9a45c' }, { name: '赭石', hex: '#a9714b' },
      { name: '驼色', hex: '#bfa07a' }, { name: '米黄', hex: '#e3d3a8' }
    ],
    '金': [
      { name: '纯白', hex: '#f4f4f2' }, { name: '香槟金', hex: '#d8c49a' },
      { name: '玫瑰金', hex: '#d9a08f' }, { name: '银灰', hex: '#b9bec4' }
    ],
    '水': [
      { name: '藏蓝', hex: '#2e4365' }, { name: '灰蓝', hex: '#7d93ad' },
      { name: '玄黑', hex: '#2b2f36' }, { name: '黛蓝', hex: '#4a5f7a' }
    ]
  };

  // Eight phrasings per relation; picked by day ordinal so consecutive
  // days never repeat, even when the relation stays the same.
  var ADVICE = {
    nourish: [
      '今天有人托底，适合开口求助，也适合把拖了很久的事推进一格。',
      '气顺的一天，先做最难的那件，后面会越做越顺。',
      '适合学习和充电，读进去的东西今天记得住。',
      '贵人运在暗处，主动打个招呼，可能有意外回音。',
      '把计划往前排一排，今天定的节奏大概率能守住。',
      '适合整理思路、写下来，模糊的事会自己变清楚。',
      '身体是加分项，睡个好觉比多熬一小时划算。',
      '适合签约、确认、落槌，犹豫的事今天可以有个结论。'
    ],
    same: [
      '同气相求，适合和同类人一起做事，单打独斗不如结伴。',
      '今天适合复盘自己，看看上周的决定还站不站得住。',
      '节奏平稳，适合把日常过扎实，不必强求突破。',
      '适合运动出汗，把积攒的闷气排出去。',
      '和朋友聊聊近况，你会发现自己并不孤单。',
      '适合整理桌面和文件，外在的秩序会带回内在的秩序。',
      '今天的直觉比较准，相信第一反应。',
      '适合给自己留一段空白，什么都不安排。'
    ],
    express: [
      '今天适合输出：写、讲、做出来，想法放着会过期。',
      '灵感比平时多，先记下来，再慢慢挑。',
      '适合展示和分享，你的表达今天有人听得进去。',
      '注意别把话说太满，留三分余地给明天。',
      '适合做手工、画画、做饭，手上的事最养人。',
      '输出之前先想清楚给谁看，事半功倍。',
      '今天适合教别人一点东西，教是最好的学。',
      '把积压的回复清一清，轻装上阵。'
    ],
    wealth: [
      '今天适合处理钱的事：记账、比价、谈价格。',
      '目标感强的一天，把大目标拆成今天能做完的一步。',
      '适合做决定、定方案，拖延的成本比选错更高。',
      '注意身体的信号，忙归忙，别跳过吃饭。',
      '适合清理订阅和闲置，断舍离今天很顺。',
      '谈判桌上你占理，温和而坚定就好。',
      '把待办按重要程度排一遍，只做前三件。',
      '适合给未来存一笔小钱，积少成多。'
    ],
    clash: [
      '今天节奏宜慢，照顾好身体，早点休息，养足了再发力也不迟。',
      '适合收尾和修补：整理文件、补觉、处理小麻烦，不宜开新战线。',
      '压力大的一天，把标准降一降，完成比完美重要。',
      '少和人争对错，今天的胜负不值得。',
      '适合独处充电，推掉可推可不推的局。',
      '把大事拆小，一件一件来，别想着一口吃完。',
      '注意作息和饮食，身体今天最需要被善待。',
      '遇到卡壳先放一放，明天再看会是另一番样子。'
    ]
  };

  var YI = {
    nourish: ['求助', '学习', '签约', '推进计划', '早睡', '复盘'],
    same: ['结伴', '运动', '整理', '复盘', '聊天', '留白'],
    express: ['写作', '分享', '手工', '记录灵感', '教学', '清理回复'],
    wealth: ['记账', '决策', '谈判', '断舍离', '排序待办', '储蓄'],
    clash: ['休息', '收尾', '修补', '独处', '散步', '降标准']
  };
  var JI = {
    nourish: ['熬夜', '逞强', '冲动消费', '拖延'],
    same: ['单打独斗', '钻牛角尖', '过度比较', '久坐'],
    express: ['话说太满', '冲动发言', '囤积想法', '熬夜赶工'],
    wealth: ['冲动投资', '跳过吃饭', '贪多', '借贷'],
    clash: ['开新战线', '争对错', '硬撑', '重大决策']
  };

  var DIRECTIONS = ['东', '东南', '南', '西南', '西', '西北', '北', '东北'];
  var ITEMS = ['一杯温水', '一本旧书', '一支顺手的笔', '一盆绿植', '一条围巾',
    '一副耳机', '一颗薄荷糖', '一张明信片', '一把木梳', '一盏暖灯'];

  function hashSeed(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function pick(rand, arr) { return arr[Math.floor(rand() * arr.length)]; }
  function pickN(rand, arr, n) {
    var copy = arr.slice(), out = [];
    while (out.length < n && copy.length) {
      out.push(copy.splice(Math.floor(rand() * copy.length), 1)[0]);
    }
    return out;
  }

  // Day-master element from a birth date (its day stem).
  function dayMaster(birthDate) {
    var gz = lunar.ganzhiDay(birthDate);
    return { gan: gz.gan, element: gz.ganElement, ganzhi: gz.name };
  }

  // fortuneFor(birthDate, date) → full fortune object for that day.
  function fortuneFor(birthDate, date) {
    var master = dayMaster(birthDate);
    var today = lunar.ganzhiDay(date);
    var todayEl = today.ganElement;
    var rel = relation(todayEl, master.element);
    var ordinal = lunar.dayOrdinal(date);
    var rand = rng(hashSeed(
      birthDate.getFullYear() + '-' + (birthDate.getMonth() + 1) + '-' + birthDate.getDate() +
      '|' + date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate()
    ));

    var nourishEl = generatedBy(master.element);   // 生我
    var clashEl = controlledBy(master.element);    // 克我

    // Recommended: one color from 生我， one from 本命， plus one daily
    // color for variation — except on 克我 days, when today's element IS
    // the clashing element and its color must never be recommended.
    var recommended = [];
    var usedNames = {};
    function addColor(el) {
      var pool = COLOR_POOLS[el].filter(function (c) { return !usedNames[c.name]; });
      if (!pool.length) return;
      var c = pick(rand, pool);
      usedNames[c.name] = true;
      recommended.push(c);
    }
    addColor(nourishEl);
    if (rel !== 'clash') addColor(todayEl);
    addColor(master.element);
    if (recommended.length < 3) addColor(nourishEl);
    if (recommended.length < 3) addColor(master.element);

    // Avoid: two colors from the clashing element. By construction these
    // can never overlap the recommended group.
    var avoid = pickN(rand, COLOR_POOLS[clashEl], 2);

    var advicePool = ADVICE[rel];
    var advice = advicePool[((ordinal % advicePool.length) + advicePool.length) % advicePool.length];

    return {
      date: date,
      ganzhi: today.name,
      todayElement: todayEl,
      masterGan: master.gan,
      masterElement: master.element,
      relation: rel,
      relationLabel: RELATION_LABEL[rel],
      stars: RELATION_STARS[rel],
      recommendedColors: recommended,
      avoidColors: avoid,
      luckyNumber: 1 + Math.floor(rand() * 9),
      luckyDirection: pick(rand, DIRECTIONS),
      luckyItem: pick(rand, ITEMS),
      yi: pickN(rand, YI[rel], 3),
      ji: pickN(rand, JI[rel], 2),
      advice: advice
    };
  }

  var api = {
    ELEMENTS: ELEMENTS,
    relation: relation,
    dayMaster: dayMaster,
    fortuneFor: fortuneFor,
    COLOR_POOLS: COLOR_POOLS
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.PW = global.PW || {};
  global.PW.fortune = api;
})(typeof window !== 'undefined' ? window : globalThis);
