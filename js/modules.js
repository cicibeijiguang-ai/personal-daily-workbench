// modules.js — 日记与觉察 / 选题 / 待办 / 日历 / 当我闲了 / 简报与活动
(function (global) {
  'use strict';
  var PW = global.PW, ui = PW.ui, state = ui.state, esc = ui.esc;
  var uid = PW.storage.uid;

  function todayKey() { return ui.dateKey(new Date()); }
  function byNewest(a, b) { return a.createdAt < b.createdAt ? 1 : -1; }

  /* ================= 日记与觉察 ================= */
  var DIARY_TYPES = ['日记', '工作感悟', '心情', '观后感', '自我观察', '自我总结'];
  var MOODS = ['平静', '开心', '低落', '疲惫', '兴奋', '焦虑', '感恩', '激励'];
  var diaryFilter = '全部';
  var editingDiaryId = null;
  var formMoods = [];

  function diaryFormHTML(entry) {
    entry = entry || { type: '日记', title: '', content: '', moods: [] };
    formMoods = (entry.moods || []).slice();
    return '<div class="card"><h2>' + (editingDiaryId ? '编辑记录' : '写一条') + '</h2>' +
      '<div class="form-grid">' +
      '<div><label>类型</label><select id="d-type">' +
      DIARY_TYPES.map(function (t) {
        return '<option' + (t === entry.type ? ' selected' : '') + '>' + t + '</option>';
      }).join('') + '</select></div>' +
      '<div><label>标题（可空）</label><input id="d-title" value="' + esc(entry.title) + '"></div>' +
      '<div class="full"><label>心情（可多选）</label><div class="chip-row" id="d-moods">' +
      MOODS.map(function (m) {
        return '<button type="button" class="chip' + (formMoods.indexOf(m) >= 0 ? ' on' : '') +
          '" data-mood="' + m + '">' + m + '</button>';
      }).join('') + '</div></div>' +
      '<div class="full"><label>内容</label><textarea id="d-content">' + esc(entry.content) + '</textarea></div>' +
      '</div><p><button class="btn" id="d-save">保存</button> ' +
      (editingDiaryId ? '<button class="ghost" id="d-cancel">取消编辑</button>' : '') + '</p></div>';
  }

  function monthlyStatsHTML() {
    var now = new Date();
    var prefix = now.getFullYear() + '-' + ui.pad(now.getMonth() + 1);
    var month = state.diary.filter(function (e) { return e.date.indexOf(prefix) === 0; });
    if (!month.length) return '';
    var byType = {}, byMood = {};
    month.forEach(function (e) {
      byType[e.type] = (byType[e.type] || 0) + 1;
      (e.moods || []).forEach(function (m) { byMood[m] = (byMood[m] || 0) + 1; });
    });
    function line(obj) {
      return Object.keys(obj).map(function (k) { return k + ' ' + obj[k]; }).join(' · ');
    }
    return '<div class="card"><h2>本月小结</h2><p>共 ' + month.length + ' 条。' +
      (Object.keys(byType).length ? '<br>类型：' + esc(line(byType)) : '') +
      (Object.keys(byMood).length ? '<br>心情：' + esc(line(byMood)) : '') +
      '</p><p class="muted">注：AI 月度总结是 Muse 版的功能；独立版提供本地统计。</p></div>';
  }

  function renderDiary() {
    var el = document.getElementById('view-diary');
    var editing = state.diary.filter(function (e) { return e.id === editingDiaryId; })[0];
    var list = state.diary.slice().sort(byNewest)
      .filter(function (e) { return diaryFilter === '全部' || e.type === diaryFilter; });

    el.innerHTML = '<h1>日记与觉察</h1>' + diaryFormHTML(editing) + monthlyStatsHTML() +
      '<div class="card"><div class="chip-row">' +
      ['全部'].concat(DIARY_TYPES).map(function (t) {
        return '<button class="chip' + (t === diaryFilter ? ' on' : '') +
          '" data-filter="' + t + '">' + t + '</button>';
      }).join('') + '</div>' +
      (list.length ? list.map(function (e) {
        return '<div class="entry"><div class="entry-head">' +
          '<span class="tag">' + esc(e.type) + '</span>' +
          (e.title ? '<span class="entry-title">' + esc(e.title) + '</span>' : '') +
          '<span class="muted">' + esc(e.date) + '</span>' +
          (e.moods || []).map(function (m) { return '<span class="tag">' + esc(m) + '</span>'; }).join('') +
          '<span class="entry-actions">' +
          '<button class="link-btn" data-edit="' + e.id + '">编辑</button>' +
          '<button class="link-btn danger" data-del="' + e.id + '">删除</button></span></div>' +
          '<div class="entry-body">' + esc(e.content) + '</div></div>';
      }).join('') : '<p class="empty">还没有记录。</p>') + '</div>';

    el.querySelectorAll('[data-mood]').forEach(function (b) {
      b.addEventListener('click', function () {
        var m = b.dataset.mood, i = formMoods.indexOf(m);
        if (i >= 0) formMoods.splice(i, 1); else formMoods.push(m);
        b.classList.toggle('on');
      });
    });
    el.querySelectorAll('[data-filter]').forEach(function (b) {
      b.addEventListener('click', function () { diaryFilter = b.dataset.filter; renderDiary(); });
    });
    document.getElementById('d-save').addEventListener('click', function () {
      var content = document.getElementById('d-content').value.trim();
      if (!content) { alert('先写点内容吧。'); return; }
      var data = {
        type: document.getElementById('d-type').value,
        title: document.getElementById('d-title').value.trim(),
        content: content,
        moods: MOODS.filter(function (m) { return formMoods.indexOf(m) >= 0; })
      };
      if (editingDiaryId) {
        state.diary.forEach(function (e) { if (e.id === editingDiaryId) Object.assign(e, data); });
        editingDiaryId = null;
      } else {
        state.diary.push(Object.assign({
          id: uid(), date: todayKey(), createdAt: new Date().toISOString()
        }, data));
      }
      ui.persist('diary');
      renderDiary();
    });
    var cancel = document.getElementById('d-cancel');
    if (cancel) cancel.addEventListener('click', function () { editingDiaryId = null; renderDiary(); });
    el.querySelectorAll('[data-edit]').forEach(function (b) {
      b.addEventListener('click', function () { editingDiaryId = b.dataset.edit; renderDiary(); });
    });
    el.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!confirm('删除这条记录？')) return;
        state.diary = state.diary.filter(function (e) { return e.id !== b.dataset.del; });
        ui.persist('diary');
        renderDiary();
      });
    });
  }
  PW.registerView('diary', renderDiary);

  /* ================= 选题 ================= */
  var TOPIC_STATUS = ['想法', '在写', '已完成', '搁置'];
  var editingTopicId = null;

  function renderTopics() {
    var el = document.getElementById('view-topics');
    var editing = state.topics.filter(function (t) { return t.id === editingTopicId; })[0] ||
      { title: '', note: '', link: '', status: '想法' };
    var list = state.topics.slice().sort(byNewest);
    el.innerHTML = '<h1>选题</h1><div class="card"><h2>' +
      (editingTopicId ? '编辑选题' : '新选题') + '</h2><div class="form-grid">' +
      '<div><label>标题</label><input id="t-title" value="' + esc(editing.title) + '"></div>' +
      '<div><label>状态</label><select id="t-status">' +
      TOPIC_STATUS.map(function (s) {
        return '<option' + (s === editing.status ? ' selected' : '') + '>' + s + '</option>';
      }).join('') + '</select></div>' +
      '<div class="full"><label>备注</label><textarea id="t-note">' + esc(editing.note) + '</textarea></div>' +
      '<div class="full"><label>链接（可空）</label><input id="t-link" value="' + esc(editing.link) + '"></div>' +
      '</div><p><button class="btn" id="t-save">保存</button> ' +
      (editingTopicId ? '<button class="ghost" id="t-cancel">取消编辑</button>' : '') + '</p></div>' +
      '<div class="card">' + (list.length ? list.map(function (t) {
        return '<div class="entry"><div class="entry-head"><span class="tag">' + esc(t.status) +
          '</span><span class="entry-title">' + esc(t.title) + '</span>' +
          '<span class="entry-actions"><button class="link-btn" data-edit="' + t.id + '">编辑</button>' +
          '<button class="link-btn danger" data-del="' + t.id + '">删除</button></span></div>' +
          (t.note ? '<div class="entry-body">' + esc(t.note) + '</div>' : '') +
          (t.link ? '<p><a href="' + esc(t.link) + '" target="_blank" rel="noopener">' + esc(t.link) + '</a></p>' : '') +
          '</div>';
      }).join('') : '<p class="empty">还没有选题。示例：把一个反复想的问题写成标题，先放着。</p>') + '</div>';

    document.getElementById('t-save').addEventListener('click', function () {
      var title = document.getElementById('t-title').value.trim();
      if (!title) { alert('先给选题一个标题。'); return; }
      var data = {
        title: title,
        status: document.getElementById('t-status').value,
        note: document.getElementById('t-note').value.trim(),
        link: document.getElementById('t-link').value.trim()
      };
      if (editingTopicId) {
        state.topics.forEach(function (t) { if (t.id === editingTopicId) Object.assign(t, data); });
        editingTopicId = null;
      } else {
        state.topics.push(Object.assign({ id: uid(), createdAt: new Date().toISOString() }, data));
      }
      ui.persist('topics');
      renderTopics();
    });
    var cancel = document.getElementById('t-cancel');
    if (cancel) cancel.addEventListener('click', function () { editingTopicId = null; renderTopics(); });
    el.querySelectorAll('[data-edit]').forEach(function (b) {
      b.addEventListener('click', function () { editingTopicId = b.dataset.edit; renderTopics(); });
    });
    el.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!confirm('删除这个选题？')) return;
        state.topics = state.topics.filter(function (t) { return t.id !== b.dataset.del; });
        ui.persist('topics');
        renderTopics();
      });
    });
  }
  PW.registerView('topics', renderTopics);

  /* ================= 待办 ================= */
  function renderTodos() {
    var el = document.getElementById('view-todos');
    var list = state.todos.slice().sort(function (a, b) {
      if (a.done !== b.done) return a.done ? 1 : -1;
      return byNewest(a, b);
    });
    el.innerHTML = '<h1>待办</h1><div class="card">' +
      '<div class="form-grid"><div><label>新待办</label><input id="todo-input" placeholder="要做的事…"></div>' +
      '<div style="align-self:end"><button class="btn" id="todo-add">添加</button></div></div>' +
      '<div style="margin-top:16px">' +
      (list.length ? list.map(function (t) {
        return '<div class="todo-row"><input type="checkbox" data-toggle="' + t.id + '"' +
          (t.done ? ' checked' : '') + '><span class="' + (t.done ? 'done-text' : '') + '">' +
          esc(t.title) + '</span><span class="entry-actions">' +
          '<button class="link-btn danger" data-del="' + t.id + '">删除</button></span></div>';
      }).join('') : '<p class="empty">没有待办，难得清静。</p>') + '</div></div>';

    function add() {
      var v = document.getElementById('todo-input').value.trim();
      if (!v) return;
      state.todos.push({ id: uid(), title: v, done: false, createdAt: new Date().toISOString() });
      ui.persist('todos');
      renderTodos();
    }
    document.getElementById('todo-add').addEventListener('click', add);
    document.getElementById('todo-input').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') add();
    });
    el.querySelectorAll('[data-toggle]').forEach(function (c) {
      c.addEventListener('change', function () {
        state.todos.forEach(function (t) { if (t.id === c.dataset.toggle) t.done = c.checked; });
        ui.persist('todos');
        renderTodos();
      });
    });
    el.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.todos = state.todos.filter(function (t) { return t.id !== b.dataset.del; });
        ui.persist('todos');
        renderTodos();
      });
    });
  }
  PW.registerView('todos', renderTodos);

  /* ================= 日历 ================= */
  var calCursor = new Date(); calCursor.setDate(1);
  var calSelected = todayKey();
  var editingEventId = null;

  function renderCalendar() {
    var el = document.getElementById('view-calendar');
    var year = calCursor.getFullYear(), month = calCursor.getMonth();
    var firstDow = new Date(year, month, 1).getDay();
    var daysInMonth = new Date(year, month + 1, 0).getDate();
    var daysInPrev = new Date(year, month, 0).getDate();

    var cells = '';
    ['日', '一', '二', '三', '四', '五', '六'].forEach(function (d) {
      cells += '<div class="cal-dow">' + d + '</div>';
    });
    for (var i = 0; i < 42; i++) {
      var dayNum, cellDate, other = false;
      if (i < firstDow) { dayNum = daysInPrev - firstDow + i + 1; cellDate = new Date(year, month - 1, dayNum); other = true; }
      else if (i >= firstDow + daysInMonth) { dayNum = i - firstDow - daysInMonth + 1; cellDate = new Date(year, month + 1, dayNum); other = true; }
      else { dayNum = i - firstDow + 1; cellDate = new Date(year, month, dayNum); }
      var key = ui.dateKey(cellDate);
      var evs = state.events.filter(function (e) { return e.date === key; });
      cells += '<div class="cal-day' + (other ? ' other' : '') +
        (key === todayKey() ? ' today' : '') + (key === calSelected ? ' selected' : '') +
        '" data-day="' + key + '">' + dayNum +
        evs.slice(0, 3).map(function (e) {
          return '<span class="cal-event">' + esc(e.title) + '</span>';
        }).join('') + '</div>';
    }

    var dayEvents = state.events.filter(function (e) { return e.date === calSelected; })
      .sort(function (a, b) { return (a.time || '') < (b.time || '') ? -1 : 1; });
    var editing = state.events.filter(function (e) { return e.id === editingEventId; })[0] ||
      { title: '', time: '', note: '' };

    el.innerHTML = '<h1>日历</h1><div class="card">' +
      '<div class="cal-head"><button class="ghost" id="cal-prev">← 上月</button>' +
      '<h2 style="margin:0">' + year + '年' + (month + 1) + '月</h2>' +
      '<button class="ghost" id="cal-next">下月 →</button>' +
      '<button class="ghost" id="cal-today">回到今天</button></div>' +
      '<div class="cal-grid">' + cells + '</div></div>' +
      '<div class="card"><h2>' + esc(calSelected) + ' 的安排</h2>' +
      (dayEvents.length ? dayEvents.map(function (e) {
        return '<div class="todo-row"><span>' + esc(e.time || '全天') + '</span><span>' +
          esc(e.title) + (e.note ? ' <span class="muted">' + esc(e.note) + '</span>' : '') +
          '</span><span class="entry-actions"><button class="link-btn" data-edit="' + e.id + '">编辑</button>' +
          '<button class="link-btn danger" data-del="' + e.id + '">删除</button></span></div>';
      }).join('') : '<p class="empty">这一天没有安排。</p>') +
      '<div class="form-grid" style="margin-top:16px">' +
      '<div><label>标题</label><input id="ev-title" value="' + esc(editing.title) + '"></div>' +
      '<div><label>时间（可空）</label><input id="ev-time" type="time" value="' + esc(editing.time) + '"></div>' +
      '<div class="full"><label>备注（可空）</label><input id="ev-note" value="' + esc(editing.note) + '"></div></div>' +
      '<p><button class="btn" id="ev-save">' + (editingEventId ? '保存修改' : '添加安排') + '</button> ' +
      (editingEventId ? '<button class="ghost" id="ev-cancel">取消编辑</button>' : '') + '</p>' +
      '<p class="muted">过期安排会在打开页面时自动清除。</p></div>';

    document.getElementById('cal-prev').addEventListener('click', function () {
      calCursor = new Date(year, month - 1, 1); renderCalendar();
    });
    document.getElementById('cal-next').addEventListener('click', function () {
      calCursor = new Date(year, month + 1, 1); renderCalendar();
    });
    document.getElementById('cal-today').addEventListener('click', function () {
      calCursor = new Date(); calCursor.setDate(1); calSelected = todayKey(); renderCalendar();
    });
    el.querySelectorAll('[data-day]').forEach(function (c) {
      c.addEventListener('click', function () { calSelected = c.dataset.day; editingEventId = null; renderCalendar(); });
    });
    document.getElementById('ev-save').addEventListener('click', function () {
      var title = document.getElementById('ev-title').value.trim();
      if (!title) { alert('先给安排一个标题。'); return; }
      var data = {
        title: title,
        time: document.getElementById('ev-time').value,
        note: document.getElementById('ev-note').value.trim()
      };
      if (editingEventId) {
        state.events.forEach(function (e) { if (e.id === editingEventId) Object.assign(e, data); });
        editingEventId = null;
      } else {
        state.events.push(Object.assign(
          { id: uid(), date: calSelected, createdAt: new Date().toISOString() }, data));
      }
      ui.persist('events');
      renderCalendar();
    });
    var cancel = document.getElementById('ev-cancel');
    if (cancel) cancel.addEventListener('click', function () { editingEventId = null; renderCalendar(); });
    el.querySelectorAll('[data-edit]').forEach(function (b) {
      b.addEventListener('click', function () { editingEventId = b.dataset.edit; renderCalendar(); });
    });
    el.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.events = state.events.filter(function (e) { return e.id !== b.dataset.del; });
        ui.persist('events');
        renderCalendar();
      });
    });
  }
  PW.registerView('calendar', renderCalendar);

  /* ================= 当我闲了 ================= */
  var LEISURE_CATS = ['看', '去', '做'];
  var leisureFilter = '不限';
  var lastPickId = null;
  var currentPick = null;

  function leisurePool() {
    return state.leisure.filter(function (i) {
      return !i.done && (leisureFilter === '不限' || i.category === leisureFilter);
    });
  }
  function pickLeisure() {
    var pool = leisurePool();
    if (!pool.length) { currentPick = null; return; }
    var candidates = pool.filter(function (i) { return i.id !== lastPickId; });
    if (!candidates.length) candidates = pool;
    currentPick = candidates[Math.floor(Math.random() * candidates.length)];
    lastPickId = currentPick.id;
  }

  function renderLeisure() {
    var el = document.getElementById('view-leisure');
    if (!currentPick || currentPick.done) pickLeisure();
    var open = state.leisure.filter(function (i) { return !i.done; });
    var done = state.leisure.filter(function (i) { return i.done; });

    el.innerHTML = '<h1>当我闲了</h1>' +
      '<div class="card"><h2>随便挑一个</h2>' +
      '<div class="chip-row">' + ['不限'].concat(LEISURE_CATS).map(function (c) {
        return '<button class="chip' + (c === leisureFilter ? ' on' : '') +
          '" data-cat="' + c + '">' + c + '</button>';
      }).join('') + '</div>' +
      (currentPick
        ? '<p class="review-para"><span class="tag">' + esc(currentPick.category) + '</span>' +
          esc(currentPick.name) + '</p>' +
          (currentPick.note ? '<p class="muted">' + esc(currentPick.note) + '</p>' : '') +
          '<p><button class="btn" id="leisure-again">换一个</button> ' +
          '<button class="ghost" id="leisure-done">就它了，做完了</button></p>'
        : '<p class="empty">清单是空的。示例：看——一部收藏了很久的电影；去——附近没去过的公园；做——给阳台的花换盆。</p>') +
      '</div>' +
      '<div class="card"><h2>加一条</h2><div class="form-grid">' +
      '<div><label>类别</label><select id="l-cat">' +
      LEISURE_CATS.map(function (c) { return '<option>' + c + '</option>'; }).join('') + '</select></div>' +
      '<div><label>名称</label><input id="l-name" placeholder="想看 / 想去 / 想做的事"></div>' +
      '<div class="full"><label>备注 / 链接（可空）</label><input id="l-note"></div></div>' +
      '<p><button class="btn" id="l-add">添加</button></p></div>' +
      '<div class="card"><h2>清单（' + open.length + '）</h2>' +
      (open.length ? open.map(function (i) {
        return '<div class="todo-row"><span class="tag">' + esc(i.category) + '</span><span>' +
          esc(i.name) + '</span><span class="entry-actions">' +
          '<button class="link-btn" data-done="' + i.id + '">完成</button>' +
          '<button class="link-btn danger" data-del="' + i.id + '">删除</button></span></div>';
      }).join('') : '<p class="empty">没有待挑的了。</p>') +
      (done.length ? '<h3 style="margin-top:20px">已完成的</h3>' + done.map(function (i) {
        return '<div class="todo-row"><span class="tag">' + esc(i.category) + '</span>' +
          '<span class="done-text">' + esc(i.name) + '</span><span class="entry-actions">' +
          '<button class="link-btn" data-restore="' + i.id + '">恢复</button>' +
          '<button class="link-btn danger" data-del="' + i.id + '">删除</button></span></div>';
      }).join('') : '') + '</div>';

    el.querySelectorAll('[data-cat]').forEach(function (b) {
      b.addEventListener('click', function () {
        leisureFilter = b.dataset.cat; currentPick = null; renderLeisure();
      });
    });
    var again = document.getElementById('leisure-again');
    if (again) again.addEventListener('click', function () { pickLeisure(); renderLeisure(); });
    var doneBtn = document.getElementById('leisure-done');
    if (doneBtn) doneBtn.addEventListener('click', function () {
      state.leisure.forEach(function (i) { if (i.id === currentPick.id) i.done = true; });
      ui.persist('leisure');
      currentPick = null;
      renderLeisure();
    });
    document.getElementById('l-add').addEventListener('click', function () {
      var name = document.getElementById('l-name').value.trim();
      if (!name) { alert('先写个名称。'); return; }
      state.leisure.push({
        id: uid(), category: document.getElementById('l-cat').value, name: name,
        note: document.getElementById('l-note').value.trim(), done: false,
        createdAt: new Date().toISOString()
      });
      ui.persist('leisure');
      renderLeisure();
    });
    el.querySelectorAll('[data-done]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.leisure.forEach(function (i) { if (i.id === b.dataset.done) i.done = true; });
        ui.persist('leisure'); renderLeisure();
      });
    });
    el.querySelectorAll('[data-restore]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.leisure.forEach(function (i) { if (i.id === b.dataset.restore) i.done = false; });
        ui.persist('leisure'); renderLeisure();
      });
    });
    el.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.leisure = state.leisure.filter(function (i) { return i.id !== b.dataset.del; });
        ui.persist('leisure'); renderLeisure();
      });
    });
  }
  PW.registerView('leisure', renderLeisure);

  /* ============ 每日有价值信息获取与学习 ============
     每条信息包含：信息本身、信息源与立场、逻辑思维链路（A → B → C）、
     对普通人意味着什么；支持划线批注与多轮追问。
     原版（Muse 版）由 AI 每天多源抓取生成；独立版手动添加或 JSON 导入。 */
  function annotationHTML(b, a) {
    return '<div class="annotation">' +
      (a.quote ? '<div class="anno-quote">「' + esc(a.quote) + '」</div>' : '') +
      '<div>' + esc(a.note) + '</div>' +
      (a.replies || []).map(function (r) {
        return '<div class="anno-reply">追问：' + esc(r) + '</div>';
      }).join('') +
      '<div class="anno-actions"><input placeholder="追问一句…" data-reply-input="' + b.id + ':' + a.id + '">' +
      '<button class="ghost" data-reply="' + b.id + ':' + a.id + '">追问</button>' +
      '<button class="link-btn danger" data-anno-del="' + b.id + ':' + a.id + '">删批注</button></div></div>';
  }

  function renderBriefings() {
    var el = document.getElementById('view-briefings');
    var list = state.briefings.slice().sort(byNewest);
    el.innerHTML = '<h1>每日有价值信息获取与学习</h1>' +
      '<div class="card"><p class="muted">不是刷新闻，是每天学一点有价值的信息：每条都标注<b>信息源与立场</b>、' +
      '拆出<b>逻辑思维链路</b>（A → B → C），并说明<b>对普通人意味着什么</b>；读到有想法的句子可以<b>批注</b>，' +
      '不懂的可以<b>追问</b>。原版（Muse 版）由 AI 每天从国际媒体、商业媒体、官方发布与智库研究多源对照生成；' +
      '独立版保留阅读与批注界面，内容手动添加或 JSON 导入。</p>' +
      '<div class="form-grid"><div><label>标题</label><input id="b-title"></div>' +
      '<div><label>日期</label><input id="b-date" type="date" value="' + todayKey() + '"></div>' +
      '<div class="full"><label>信息内容</label><textarea id="b-body"></textarea></div>' +
      '<div><label>信息源</label><input id="b-source" placeholder="如：财新 / Reuters / 官方发布"></div>' +
      '<div><label>立场</label><input id="b-stance" placeholder="如：中国商业媒体 / 国际主流媒体"></div>' +
      '<div class="full"><label>逻辑思维链路</label><input id="b-chain" placeholder="A → B → C"></div>' +
      '<div class="full"><label>对普通人意味着什么</label><input id="b-impact"></div>' +
      '<div class="full"><label>原文链接（可空）</label><input id="b-link"></div></div>' +
      '<p><button class="btn" id="b-add">添加一条</button> ' +
      '<label class="ghost file-label">导入 JSON<input type="file" id="b-import" accept="application/json" hidden></label></p></div>' +
      '<div class="card">' + (list.length ? list.map(function (b) {
        return '<div class="entry"><div class="entry-head"><span class="entry-title">' +
          esc(b.title) + '</span><span class="muted">' + esc(b.date || '') + '</span>' +
          (b.source ? '<span class="tag">' + esc(b.source) + (b.stance ? ' · ' + esc(b.stance) : '') + '</span>' : '') +
          '<span class="entry-actions"><button class="link-btn danger" data-del="' + b.id +
          '">删除</button></span></div>' +
          (b.body ? '<div class="entry-body">' + esc(b.body) + '</div>' : '') +
          (b.chain ? '<p class="chain">链条：' + esc(b.chain) + '</p>' : '') +
          (b.impact ? '<p class="muted">对普通人意味着什么：' + esc(b.impact) + '</p>' : '') +
          (b.link ? '<p><a href="' + esc(b.link) + '" target="_blank" rel="noopener">原文链接 →</a></p>' : '') +
          (b.annotations || []).map(function (a) { return annotationHTML(b, a); }).join('') +
          '<div class="anno-actions"><input placeholder="批注：引用一句原文（可空）" data-quote-input="' + b.id + '">' +
          '<input placeholder="写下你的批注或问题…" data-note-input="' + b.id + '">' +
          '<button class="ghost" data-anno-add="' + b.id + '">批注这条</button></div>' +
          '</div>';
      }).join('') : '<p class="empty">还没有信息条目，手动加一条或导入 JSON。</p>') + '</div>';

    function find(id) { return state.briefings.filter(function (x) { return x.id === id; })[0]; }

    document.getElementById('b-add').addEventListener('click', function () {
      var title = document.getElementById('b-title').value.trim();
      if (!title) { alert('先给条目一个标题。'); return; }
      state.briefings.push({
        id: uid(), title: title,
        date: document.getElementById('b-date').value,
        body: document.getElementById('b-body').value.trim(),
        source: document.getElementById('b-source').value.trim(),
        stance: document.getElementById('b-stance').value.trim(),
        chain: document.getElementById('b-chain').value.trim(),
        impact: document.getElementById('b-impact').value.trim(),
        link: document.getElementById('b-link').value.trim(),
        annotations: [],
        createdAt: new Date().toISOString()
      });
      ui.persist('briefings');
      renderBriefings();
    });
    document.getElementById('b-import').addEventListener('change', function (e) {
      var file = e.target.files[0];
      if (!file) return;
      file.text().then(function (text) {
        try {
          var items = JSON.parse(text);
          if (!Array.isArray(items)) throw new Error('需要 JSON 数组');
          items.forEach(function (it) {
            if (it && it.title) {
              state.briefings.push({
                id: uid(), title: String(it.title), body: String(it.body || ''),
                date: String(it.date || todayKey()), link: String(it.link || ''),
                source: String(it.source || ''), stance: String(it.stance || ''),
                chain: String(it.chain || ''), impact: String(it.impact || ''),
                annotations: Array.isArray(it.annotations) ? it.annotations : [],
                createdAt: new Date().toISOString()
              });
            }
          });
          ui.persist('briefings');
          renderBriefings();
        } catch (err) { alert('导入失败：' + err.message); }
      });
    });
    el.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.briefings = state.briefings.filter(function (x) { return x.id !== b.dataset.del; });
        ui.persist('briefings');
        renderBriefings();
      });
    });
    el.querySelectorAll('[data-anno-add]').forEach(function (b) {
      b.addEventListener('click', function () {
        var item = find(b.dataset.annoAdd);
        var note = el.querySelector('[data-note-input="' + b.dataset.annoAdd + '"]').value.trim();
        var quote = el.querySelector('[data-quote-input="' + b.dataset.annoAdd + '"]').value.trim();
        if (!item || !note) { alert('先写批注内容。'); return; }
        item.annotations = item.annotations || [];
        item.annotations.push({ id: uid(), quote: quote, note: note, replies: [] });
        ui.persist('briefings');
        renderBriefings();
      });
    });
    el.querySelectorAll('[data-reply]').forEach(function (b) {
      b.addEventListener('click', function () {
        var parts = b.dataset.reply.split(':');
        var item = find(parts[0]);
        var input = el.querySelector('[data-reply-input="' + b.dataset.reply + '"]');
        var text = input.value.trim();
        if (!item || !text) return;
        (item.annotations || []).forEach(function (a) {
          if (a.id === parts[1]) { a.replies = a.replies || []; a.replies.push(text); }
        });
        ui.persist('briefings');
        renderBriefings();
      });
    });
    el.querySelectorAll('[data-anno-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        var parts = b.dataset.annoDel.split(':');
        var item = find(parts[0]);
        if (item) item.annotations = (item.annotations || []).filter(function (a) { return a.id !== parts[1]; });
        ui.persist('briefings');
        renderBriefings();
      });
    });
  }
  PW.registerView('briefings', renderBriefings);

  /* ============ 监控任务 ============
     对某个话题的持续关注，或对某个行业的持续监控：
     设定主题与关键词，定期记录新动态，重要变化一眼可见。
     原版（Muse 版）由 AI 定时抓取更新；独立版手动记录动态。 */
  function renderMonitors() {
    var el = document.getElementById('view-monitors');
    var list = state.monitors.slice().sort(byNewest);
    el.innerHTML = '<h1>监控任务</h1>' +
      '<div class="card"><p class="muted">有些事值得<b>持续关注</b>而不是看一次就忘：一个话题（比如某类岗位的招聘动向），' +
      '或一个行业（比如某个赛道的融资与产品更新）。把主题、关键词和关注频率定下来，' +
      '每次有新动态记一条，时间线自然长出来。原版（Muse 版）由 AI 按频率自动抓取并推送变化；独立版手动记录。</p>' +
      '<div class="form-grid"><div><label>监控主题</label><input id="m-name" placeholder="如：湾区产品经理招聘"></div>' +
      '<div><label>类型</label><select id="m-type"><option>话题关注</option><option>行业监控</option></select></div>' +
      '<div><label>关键词</label><input id="m-keywords" placeholder="如：Product Manager, Bay Area, AI"></div>' +
      '<div><label>关注频率</label><select id="m-freq"><option>每天</option><option>每周</option><option>每月</option></select></div>' +
      '<div class="full"><label>为什么关注（可空）</label><input id="m-note"></div></div>' +
      '<p><button class="btn" id="m-add">新建监控任务</button></p></div>' +
      '<div class="card">' + (list.length ? list.map(function (m) {
        return '<div class="entry"><div class="entry-head"><span class="entry-title">' + esc(m.name) + '</span>' +
          '<span class="tag">' + esc(m.type) + '</span><span class="tag">' + esc(m.frequency) + '关注</span>' +
          (m.keywords ? '<span class="muted">关键词：' + esc(m.keywords) + '</span>' : '') +
          '<span class="entry-actions"><button class="link-btn danger" data-m-del="' + m.id + '">删除</button></span></div>' +
          (m.note ? '<p class="muted">' + esc(m.note) + '</p>' : '') +
          (m.updates || []).slice().sort(byNewest).map(function (u) {
            return '<div class="monitor-update"><span class="muted">' + esc(u.date) + '</span> ' + esc(u.text) +
              (u.link ? ' <a href="' + esc(u.link) + '" target="_blank" rel="noopener">来源 →</a>' : '') + '</div>';
          }).join('') +
          '<div class="anno-actions"><input placeholder="记录一条新动态…" data-update-input="' + m.id + '">' +
          '<button class="ghost" data-update-add="' + m.id + '">记动态</button></div></div>';
      }).join('') : '<p class="empty">还没有监控任务，新建一个你想持续关注的话题或行业。</p>') + '</div>';

    document.getElementById('m-add').addEventListener('click', function () {
      var name = document.getElementById('m-name').value.trim();
      if (!name) { alert('先给监控任务一个主题。'); return; }
      state.monitors.push({
        id: uid(), name: name,
        type: document.getElementById('m-type').value,
        keywords: document.getElementById('m-keywords').value.trim(),
        frequency: document.getElementById('m-freq').value,
        note: document.getElementById('m-note').value.trim(),
        updates: [], createdAt: new Date().toISOString()
      });
      ui.persist('monitors');
      renderMonitors();
    });
    el.querySelectorAll('[data-m-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.monitors = state.monitors.filter(function (x) { return x.id !== b.dataset.mDel; });
        ui.persist('monitors');
        renderMonitors();
      });
    });
    el.querySelectorAll('[data-update-add]').forEach(function (b) {
      b.addEventListener('click', function () {
        var input = el.querySelector('[data-update-input="' + b.dataset.updateAdd + '"]');
        var text = input.value.trim();
        if (!text) return;
        state.monitors.forEach(function (m) {
          if (m.id === b.dataset.updateAdd) {
            m.updates = m.updates || [];
            m.updates.push({ id: uid(), date: todayKey(), text: text, link: '', createdAt: new Date().toISOString() });
          }
        });
        ui.persist('monitors');
        renderMonitors();
      });
    });
  }
  PW.registerView('monitors', renderMonitors);
})(window);
