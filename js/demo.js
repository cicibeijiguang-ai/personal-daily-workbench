// demo.js — optional sample data for showcasing the workbench.
// Open index.html?demo=1 with an empty workbench to load virtual sample
// entries. Existing data is never overwritten.
(function (global) {
  'use strict';
  if (!/[?&]demo=1\b/.test(global.location.search)) return;
  var store = global.PW.storage;
  if ((store.load('diary', []) || []).length) return; // never overwrite real data

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function key(offsetDays) {
    var d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function at(offsetDays, hour) {
    var d = new Date();
    d.setDate(d.getDate() + offsetDays);
    d.setHours(hour || 21, 12, 0, 0);
    return d.toISOString();
  }
  var n = 0;
  function id() { return 'demo-' + (++n); }

  store.save('profile', { birthDate: '1996-03-21' });

  store.save('diary', [
    { id: id(), date: key(-21), createdAt: at(-21), type: '自我观察', title: '',
      content: '自己强大的标志，就是能够很快从低落的情绪里跳出来，重新对世界好奇。今天做到了。',
      moods: ['平静', '激励'] },
    { id: id(), date: key(-14), createdAt: at(-14), type: '日记', title: '地铁上的灵感',
      content: '通勤路上突然想通一个卡了很久的问题：不是没时间，是启动的门槛太高。把第一步拆到五分钟能做完，剩下的自然就动起来了。',
      moods: ['兴奋'] },
    { id: id(), date: key(-9), createdAt: at(-9), type: '工作感悟', title: '',
      content: '开会时发现，大家缺的不是更多信息，是一个能把散落想法收拢的地方。先记录、后整理，顺序不能反。',
      moods: ['平静'] },
    { id: id(), date: key(-5), createdAt: at(-5), type: '观后感', title: '重看《心灵奇旅》',
      content: '火花不是目标，是你准备好生活的那一刻。NFP 的快乐本来就藏在日常的小闪光里，不用等一个大成就来批准。',
      moods: ['开心', '感恩'] },
    { id: id(), date: key(-2), createdAt: at(-2), type: '心情', title: '',
      content: '想法很多、执行力为零的一天。但把它们都写下来了，没有丢，这也算推进。',
      moods: ['疲惫', '激励'] },
    { id: id(), date: key(-1), createdAt: at(-1), type: '自我总结', title: '',
      content: '这个月最大的变化：开始回看旧记录了。以前写完就忘，现在复习段落每天把一条旧想法摆回来，好几个都真的落地了。',
      moods: ['感恩', '激励'] }
  ]);

  store.save('topics', [
    { id: id(), createdAt: at(-12), title: '没有成果的人，凭什么写思考？',
      note: '过程型可信度 vs 山顶型可信度；写给和我一样在路上的人。', link: '', status: '在写' },
    { id: id(), createdAt: at(-6), title: 'NFP 的执行力自救指南',
      note: '低门槛启动、复盘回看、把意志力外包给系统。', link: '', status: '想法' },
    { id: id(), createdAt: at(-3), title: '把生活过成宋式美学',
      note: '留白、浅色、细线——审美也是生产力。', link: '', status: '想法' }
  ]);

  store.save('todos', [
    { id: id(), createdAt: at(-2, 9), title: '把选题「没有成果的人」写出初稿', done: false },
    { id: id(), createdAt: at(-1, 9), title: '给阳台的花换土', done: false },
    { id: id(), createdAt: at(-1, 10), title: '预约下周的瑜伽课', done: false },
    { id: id(), createdAt: at(-3, 9), title: '整理手机相册', done: true }
  ]);

  store.save('events', [
    { id: id(), createdAt: at(-4, 9), date: key(0), time: '10:00', title: '和朋友去看展', note: '带相机' },
    { id: id(), createdAt: at(-4, 9), date: key(0), time: '19:30', title: '练字半小时', note: '' },
    { id: id(), createdAt: at(-2, 9), date: key(1), time: '09:00', title: '晨间散步 + 买咖啡豆', note: '' }
  ]);

  store.save('leisure', [
    { id: id(), createdAt: at(-10), category: '看', name: '《请回答1988》', note: '冬天重温', done: false },
    { id: id(), createdAt: at(-8), category: '看', name: '宫崎骏纪录片《梦与疯狂的王国》', note: '', done: false },
    { id: id(), createdAt: at(-7), category: '去', name: '去植物园看睡莲', note: '清晨人少', done: false },
    { id: id(), createdAt: at(-4), category: '去', name: '老城区随便走走，拍十张照片', note: '', done: false },
    { id: id(), createdAt: at(-3), category: '做', name: '用毛笔写一幅小字送朋友', note: '', done: false },
    { id: id(), createdAt: at(-15), category: '做', name: '拼完那幅 1000 片拼图', note: '', done: true }
  ]);

  store.save('briefings', [
    { id: id(), createdAt: at(0, 8), date: key(0),
      title: '示例简报：把信息喂给未来的自己',
      body: '这是一条虚拟的简报条目。原版中简报由 AI 每天自动生成；开源版可以手动添加或 JSON 导入。',
      link: '' }
  ]);
})(window);
