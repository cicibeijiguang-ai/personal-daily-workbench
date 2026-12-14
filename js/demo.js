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

  // 每日有价值信息获取与学习 —— 示例为「中国经济社会每日简报」风格：
  // 多源对照、标注信息源与立场、逻辑思维链路、对普通人的影响，支持批注追问。
  store.save('briefings', [
    { id: id(), createdAt: at(0, 8), date: key(0),
      title: '示例 · 明年政策定调：财政继续多花钱，但更讲效果',
      body: '中央经济工作会议为明年定调：财政政策保持积极，赤字率与专项债规模维持高位，同时强调资金使用效率，钱更多投向民生与科技。降准降息都留了口子，视经济数据再决定。',
      source: '新华社通稿 + 财新解读', stance: '官方发布 / 中国商业媒体',
      chain: '内需偏弱 → 财政加力托底 → 专项债与补贴落地 → 基建、消费与就业受支撑',
      impact: '房贷利率可能再降一点；以旧换新补贴大概率延续，换家电汽车可以等等政策细则。',
      link: '',
      annotations: [
        { id: id(), quote: '降准降息都留了口子', note: '为什么不直接降？是怕汇率压力，还是想留后手？',
          replies: ['追问：和去年的定调相比，措辞上最大的变化是什么？'] }
      ] },
    { id: id(), createdAt: at(0, 8), date: key(0),
      title: '示例 · 新能源车渗透率再创新高，价格战转向智能化',
      body: '新能源乘用车零售渗透率突破七成，车企竞争焦点从降价转向智驾与座舱体验。行业媒体认为尾部品牌出清加速，头部集中度继续提升。',
      source: '乘联会数据 + 第一财经', stance: '行业数据 / 中国商业媒体',
      chain: '渗透率过七成 → 增量红利见顶 → 竞争转向智能化与品牌 → 尾部车企加速出清',
      impact: '买车别只比价格，智驾与售后网络更重要；小众品牌车主注意维修与保值风险。',
      link: '', annotations: [] },
    { id: id(), createdAt: at(-1, 8), date: key(-1),
      title: '示例 · 国际视角：中国出口韧性超预期',
      body: '国际媒体报道中国出口在关税压力下仍保持增长，新兴市场订单抵消了对美下滑；也有分析指出低价竞争引发更多贸易摩擦。同一议题，立场不同，结论不同——这正是多源对照的意义。',
      source: 'Reuters / Bloomberg', stance: '国际主流媒体',
      chain: '对美关税上升 → 企业转单东南亚与中东 → 出口总量稳住 → 贸易摩擦扩散到更多国家',
      impact: '外贸相关岗位短期稳住；跨境电商与物流行业仍有机会，但合规成本上升。',
      link: '', annotations: [] }
  ]);

  // 监控任务 —— 示例：对「湾区产品经理招聘」这一话题的持续关注。
  store.save('monitors', [
    { id: id(), createdAt: at(-20, 9), name: '湾区产品经理招聘', type: '话题关注',
      keywords: 'Product Manager, Bay Area, AI 产品, 招聘',
      frequency: '每周',
      note: '持续关注湾区 PM 岗位的数量、方向与要求变化，判断市场冷暖与技能风向。',
      updates: [
        { id: id(), date: key(-14), createdAt: at(-14, 9), link: '',
          text: '示例动态：多家大厂新增 AI 产品经理岗位，JD 普遍要求有大模型落地经验，纯 B 端 PM 岗位占比下降。' },
        { id: id(), date: key(-7), createdAt: at(-7, 9), link: '',
          text: '示例动态：初创公司 PM 招聘回暖，a16z 系公司扎堆招 Growth PM；薪资带宽较去年同期略升。' },
        { id: id(), date: key(-1), createdAt: at(-1, 9), link: '',
          text: '示例动态：岗位总量环比 +8%，「AI + 垂直行业」组合最抢手；英语写作与数据分析成为高频要求。' }
      ] },
    { id: id(), createdAt: at(-12, 9), name: 'AI Agent 行业监控', type: '行业监控',
      keywords: 'AI agent, 融资, 产品发布',
      frequency: '每天',
      note: '跟踪 Agent 赛道的融资、产品与大厂动向。',
      updates: [
        { id: id(), date: key(-2), createdAt: at(-2, 9), link: '',
          text: '示例动态：两家 Agent 初创同周完成 B 轮，赛道从演示走向企业级落地。' }
      ] }
  ]);
})(window);
