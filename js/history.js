// history.js — 历史上的今天 (on this day in history).
// Fetches from Chinese Wikipedia client-side; falls back to a small
// embedded dataset when offline or when the API has nothing.
(function (global) {
  'use strict';

  // Small fallback set (well-known events), keyed by MM-DD.
  var FALLBACK = {
    '01-01': { year: 1912, text: '中华民国成立，孙中山在南京就任临时大总统。' },
    '02-14': { year: 1876, text: '贝尔申请电话专利，现代通信时代由此开启。' },
    '03-15': { year: -44, text: '罗马独裁官凯撒在元老院遇刺身亡。' },
    '04-12': { year: 1961, text: '苏联宇航员加加林完成人类首次太空飞行。' },
    '05-04': { year: 1919, text: '北京爆发五四运动，青年学生走上街头。' },
    '06-06': { year: 1944, text: '盟军在诺曼底登陆，第二次世界大战欧洲战场迎来转折。' },
    '07-01': { year: 1921, text: '中国共产党第一次全国代表大会在上海开幕。' },
    '07-20': { year: 1969, text: '阿波罗11号登月，尼尔·阿姆斯特朗成为踏上月球的第一人。' },
    '08-15': { year: 1945, text: '日本宣布无条件投降，第二次世界大战结束。' },
    '09-03': { year: 1945, text: '中国人民抗日战争胜利纪念日，日本投降签字仪式在东京湾举行。' },
    '10-01': { year: 1949, text: '中华人民共和国成立，开国大典在北京天安门广场举行。' },
    '10-24': { year: 1945, text: '联合国正式成立。' },
    '11-09': { year: 1989, text: '柏林墙倒塌，冷战格局开始瓦解。' },
    '12-13': { year: 1937, text: '南京陷落，随后发生南京大屠杀。' },
    '12-17': { year: 1903, text: '莱特兄弟完成人类首次动力飞行。' },
    '12-26': { year: 1893, text: '毛泽东诞生于湖南湘潭韶山冲。' }
  };

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function wikiLink(date) {
    return 'https://zh.wikipedia.org/wiki/' + (date.getMonth() + 1) + '月' + date.getDate() + '日';
  }

  function formatYear(year) {
    if (year < 0) return '公元前' + (-year) + '年';
    return year + '年';
  }

  // Resolves to { year, text, link } — never rejects.
  function historyToday(date) {
    var mm = pad(date.getMonth() + 1), dd = pad(date.getDate());
    var link = wikiLink(date);
    var fallback = FALLBACK[mm + '-' + dd];
    var fallbackResult = fallback
      ? { year: fallback.year, text: fallback.text, link: link }
      : null;

    if (typeof fetch === 'undefined') return Promise.resolve(fallbackResult);

    var url = 'https://zh.wikipedia.org/api/rest_v1/feed/onthisday/events/' + mm + '/' + dd;
    return fetch(url, { headers: { 'Accept': 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (data) {
        var events = (data && data.events) || [];
        if (!events.length) return fallbackResult;
        // Heuristic for "most famous": the event whose text links to the
        // most other articles; ties broken by longer text.
        var best = events.slice().sort(function (a, b) {
          var la = (a.pages || []).length, lb = (b.pages || []).length;
          if (lb !== la) return lb - la;
          return (b.text || '').length - (a.text || '').length;
        })[0];
        if (!best || !best.text) return fallbackResult;
        return { year: best.year, text: best.text, link: link };
      })
      .catch(function () { return fallbackResult; });
  }

  global.PW = global.PW || {};
  global.PW.history = { historyToday: historyToday, formatYear: formatYear, FALLBACK: FALLBACK };
})(window);
