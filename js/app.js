// app.js — core: state, navigation, 今日 Overview.
(function (global) {
  'use strict';
  var PW = global.PW;
  var store = PW.storage;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dateKey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseDateKey(key) {
    var p = String(key).split('-');
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }
  var WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

  // ---- state ------------------------------------------------------------
  var state = {
    profile: store.load('profile', { birthDate: '' }),
    diary: store.load('diary', []),
    topics: store.load('topics', []),
    todos: store.load('todos', []),
    events: store.load('events', []),
    leisure: store.load('leisure', []),
    briefings: store.load('briefings', []),
    monitors: store.load('monitors', [])
  };
  function persist(key) { store.save(key, state[key]); }

  // Expired calendar events auto-clear on load.
  (function clearExpired() {
    var today = dateKey(new Date());
    var before = state.events.length;
    state.events = state.events.filter(function (e) { return e.date >= today; });
    if (state.events.length !== before) persist('events');
  })();

  PW.ui = {
    esc: esc, pad: pad, dateKey: dateKey, parseDateKey: parseDateKey,
    WEEKDAYS: WEEKDAYS, state: state, persist: persist
  };

  // ---- navigation -------------------------------------------------------
  var renderers = {};
  PW.registerView = function (name, fn) { renderers[name] = fn; };
  function showView(name) {
    document.querySelectorAll('.view').forEach(function (el) {
      el.classList.toggle('active', el.id === 'view-' + name);
    });
    document.querySelectorAll('#nav button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.view === name);
    });
    if (renderers[name]) renderers[name]();
  }
  PW.showView = showView;
  document.getElementById('nav').addEventListener('click', function (e) {
    if (e.target.dataset.view) showView(e.target.dataset.view);
  });

  // ---- export / import --------------------------------------------------
  document.getElementById('btn-export').addEventListener('click', store.downloadExport);
  document.getElementById('input-import').addEventListener('change', function (e) {
    var file = e.target.files[0];
    if (!file) return;
    file.text().then(function (text) {
      try {
        store.importAll(JSON.parse(text));
        location.reload();
      } catch (err) {
        alert('导入失败：' + err.message);
      }
    });
  });

  // ---- 今日 Overview -----------------------------------------------------
  function reviewEntry(today) {
    // One past entry per day, from the earliest, cycling after the last.
    if (!state.diary.length) return null;
    var sorted = state.diary.slice().sort(function (a, b) {
      return a.createdAt < b.createdAt ? -1 : 1;
    });
    var idx = PW.lunar.dayOrdinal(today) % sorted.length;
    return { entry: sorted[idx], index: idx, total: sorted.length };
  }

  function fortuneCardHTML(f, title) {
    function colors(list) {
      return list.map(function (c) {
        return '<span class="color-item"><span class="color-dot" style="background:' +
          esc(c.hex) + '"></span>' + esc(c.name) + '</span>';
      }).join('');
    }
    var stars = '★★★★★'.slice(0, f.stars) + '☆☆☆☆☆'.slice(0, 5 - f.stars);
    return '<h3>' + esc(title) + ' · ' + esc(f.ganzhi) + '日 · ' + esc(f.todayElement) + '气当令</h3>' +
      '<div><span class="stars">' + stars + '</span> ' +
      '<span class="muted">日主' + esc(f.masterGan) + esc(f.masterElement) + ' · ' +
      esc(f.relationLabel) + '</span></div>' +
      '<div class="color-group"><span class="label">推荐颜色</span>' + colors(f.recommendedColors) + '</div>' +
      '<div class="color-group"><span class="label">避讳颜色</span>' + colors(f.avoidColors) + '</div>' +
      '<div class="fortune-meta">' +
      '<span>幸运数字 <b>' + f.luckyNumber + '</b></span>' +
      '<span>吉方 <b>' + esc(f.luckyDirection) + '</b></span>' +
      '<span>幸运物 <b>' + esc(f.luckyItem) + '</b></span></div>' +
      '<p class="yi-ji"><b>宜</b> ' + f.yi.map(esc).join(' · ') + '</p>' +
      '<p class="yi-ji"><b>忌</b> ' + f.ji.map(esc).join(' · ') + '</p>' +
      '<p class="advice">' + esc(f.advice) + '</p>';
  }

  function renderOverview() {
    var el = document.getElementById('view-overview');
    var today = new Date();
    var lunar = PW.lunar.lunarDate(today);
    var review = reviewEntry(today);
    var todayKey = dateKey(today);
    var todayEvents = state.events.filter(function (e) { return e.date === todayKey; });
    var openTodos = state.todos.filter(function (t) { return !t.done; });

    var html = '<div class="card">' +
      '<div class="today-date">' + (today.getMonth() + 1) + '月' + today.getDate() + '日 ' +
      WEEKDAYS[today.getDay()] +
      (lunar ? '<span class="lunar">' + esc(lunar.text) + '</span>' : '') + '</div>';

    if (review) {
      html += '<p class="review-para">' + esc(review.entry.content) + '</p>' +
        '<p class="muted">复习 · 第 ' + (review.index + 1) + ' / ' + review.total +
        ' 条 · 写于 ' + esc(review.entry.date) + '</p>';
    } else {
      html += '<p class="review-para">还没有写过日记。写下第一条之后，这里每天会带你重温一条旧记录，从最早的那条开始。</p>';
    }
    html += '<p class="history-line" id="history-line">历史上的今天 · 加载中…</p></div>';

    // Fortune
    html += '<div class="card" id="fortune-card"><h2>今日运势</h2>';
    if (!state.profile.birthDate) {
      html += '<p class="muted">填一次出生日期，就能按你的日主五行算每日运势（只存在本地浏览器）。</p>' +
        '<div class="form-grid"><div><label>出生日期</label>' +
        '<input type="date" id="birth-input"></div>' +
        '<div style="align-self:end"><button class="btn" id="birth-save">保存</button></div></div>';
    } else {
      var birth = parseDateKey(state.profile.birthDate);
      var f = PW.fortune.fortuneFor(birth, today);
      html += fortuneCardHTML(f, '今日运势');
      html += '<p style="margin-top:14px"><button class="ghost" id="toggle-yesterday">复看昨日运势 ▾</button> ' +
        '<button class="link-btn" id="birth-edit">修改出生日期</button></p>' +
        '<div class="yesterday" id="yesterday-box" hidden></div>';
    }
    html += '</div>';

    // Schedule + todos
    html += '<div class="grid-2"><div class="card"><h2>今日行程</h2>';
    html += todayEvents.length
      ? todayEvents.map(function (e) {
          return '<div class="todo-row"><span>' + esc(e.time || '全天') + '</span><span>' +
            esc(e.title) + '</span></div>';
        }).join('')
      : '<p class="empty">今天没有安排。</p>';
    html += '</div><div class="card"><h2>待办</h2>';
    html += openTodos.length
      ? '<p>还有 <b>' + openTodos.length + '</b> 件事等着你。</p>' +
        openTodos.slice(0, 5).map(function (t) {
          return '<div class="todo-row"><span>' + esc(t.title) + '</span></div>';
        }).join('')
      : '<p class="empty">待办都清完了。</p>';
    html += '</div></div>';

    el.innerHTML = html;

    PW.history.historyToday(today).then(function (h) {
      var line = document.getElementById('history-line');
      if (!line) return;
      line.innerHTML = h
        ? '历史上的今天 · ' + esc(PW.history.formatYear(h.year)) + ' ' + esc(h.text) +
          ' <a href="' + esc(h.link) + '" target="_blank" rel="noopener">维基百科 →</a>'
        : '历史上的今天 · 暂无数据（离线时只显示内置条目）。';
    });

    var saveBtn = document.getElementById('birth-save');
    if (saveBtn) saveBtn.addEventListener('click', function () {
      var v = document.getElementById('birth-input').value;
      if (!v) return;
      state.profile.birthDate = v;
      persist('profile');
      renderOverview();
    });
    var editBtn = document.getElementById('birth-edit');
    if (editBtn) editBtn.addEventListener('click', function () {
      state.profile.birthDate = '';
      persist('profile');
      renderOverview();
    });
    var toggle = document.getElementById('toggle-yesterday');
    if (toggle) toggle.addEventListener('click', function () {
      var box = document.getElementById('yesterday-box');
      if (box.hidden) {
        var birth = parseDateKey(state.profile.birthDate);
        var y = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
        var fy = PW.fortune.fortuneFor(birth, y);
        var ft = PW.fortune.fortuneFor(birth, today);
        var diff = ft.stars - fy.stars;
        var note = diff === 0 ? '与今日同为 ' + ft.stars + ' 星'
          : '今日比昨日' + (diff > 0 ? '高 ' + diff : '低 ' + (-diff)) + ' 星';
        box.innerHTML = fortuneCardHTML(fy, '昨日运势 · ' + (y.getMonth() + 1) + '月' + y.getDate() + '日') +
          '<p class="muted">' + note + '</p>';
        box.hidden = false;
        toggle.textContent = '收起昨日运势 ▴';
      } else {
        box.hidden = true;
        toggle.textContent = '复看昨日运势 ▾';
      }
    });
  }

  PW.registerView('overview', renderOverview);
  document.addEventListener('DOMContentLoaded', function () {
    var m = /[?&]view=([a-z]+)/.exec(global.location.search);
    showView(m && renderers[m[1]] ? m[1] : 'overview');
  });
})(window);
