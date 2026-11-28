'use strict';
/* ============================================================
 * 我想说 · AAC 辅助沟通板
 * 给口语尚未发展或暂无法口语表达的孩子：
 * 点选卡片 → 立即大声朗读，可连点组成句子；
 * 快捷句覆盖日常高频需求，紧急需求高亮。
 * 这不是训练模块，而是每天的"表达工具"。
 * ============================================================ */

window.Views = window.Views || {};

Views.aac = (() => {
  /* 快捷句（高频需求，含紧急项） */
  const QUICK = [
    { w: '我要上厕所', e: '🚽' },
    { w: '我饿了', e: '😋' },
    { w: '我渴了，要喝水', e: '💧' },
    { w: '帮帮我', e: '🆘' },
    { w: '我累了，想休息', e: '😴' },
    { w: '我想妈妈', e: '🥰' },
    { w: '我还不舒服', e: '😷', urgent: true },
    { w: '这里痛', e: '😣', urgent: true },
    { w: '不要', e: '🙅' },
    { w: '还要', e: '🔁' },
    { w: '谢谢', e: '🙏' },
    { w: '我想玩', e: '🎈' },
  ];

  /* 核心词（组句基础） */
  const CORE = ['我', '你', '要', '不要', '好', '喜欢', '吃', '喝', '看', '玩'];

  /* 情景沟通页：一天中最常需要表达的四个场景 */
  const SCENES = [
    { id: 'eat', icon: '🍚', name: '吃饭', phrases: [
      { w: '我还要米饭', e: '🍚' }, { w: '我想喝水', e: '💧' }, { w: '太烫了，吹一吹', e: '💨' },
      { w: '我不饿了', e: '😌' }, { w: '真好吃！', e: '😋' }, { w: '帮我剥一下皮', e: '🧤' },
    ]},
    { id: 'sleep', icon: '🛏️', name: '睡觉', phrases: [
      { w: '我想睡觉了', e: '🛏️' }, { w: '给我讲个故事', e: '📖' }, { w: '我想去一下厕所', e: '🚽' },
      { w: '帮我关灯', e: '💡' }, { w: '我有点怕黑', e: '🌙' }, { w: '晚安，我爱你', e: '❤️' },
    ]},
    { id: 'play', icon: '⚽', name: '玩耍', phrases: [
      { w: '我想玩积木', e: '🧱' }, { w: '陪我一起玩', e: '🤝' }, { w: '该我了吗？', e: '🙋' },
      { w: '我赢啦！', e: '🏆' }, { w: '再玩一次', e: '🔁' }, { w: '我玩累了', e: '😮‍💨' },
    ]},
    { id: 'body', icon: '🩹', name: '身体', phrases: [
      { w: '我耳朵不舒服', e: '👂' }, { w: '我头有点疼', e: '🤕' }, { w: '肚子疼', e: '😖' },
      { w: '这里很痒', e: '🤲' }, { w: '我有点难受', e: '😣' }, { w: '想去看医生', e: '🏥' },
    ]},
    { id: 'out', icon: '🚌', name: '外出', phrases: [
      { w: '我想去公园玩', e: '🌳' }, { w: '我想回家', e: '🏠' }, { w: '车来了，我们要上车', e: '🚌' },
      { w: '我走累了，想坐一下', e: '🪑' }, { w: '我要牵着你的手', e: '🤝' }, { w: '那是什么？我想看看', e: '👀' },
    ]},
    { id: 'hospital', icon: '🏥', name: '就医', phrases: [
      { w: '医生你好，我不舒服', e: '😷' }, { w: '我耳朵听不清', e: '👂' }, { w: '可以轻一点吗？我怕痛', e: '🙏' },
      { w: '我有点害怕，陪我好吗', e: '🫂' }, { w: '轮到我了吗？', e: '🙋' }, { w: '谢谢医生，再见', e: '👋' },
    ]},
    { id: 'bath', icon: '🛁', name: '洗澡', phrases: [
      { w: '水太热了，加一点凉水', e: '🥵' }, { w: '水有点凉', e: '🥶' }, { w: '泡泡进眼睛里了', e: '😖' },
      { w: '帮我洗洗背', e: '🧼' }, { w: '我想再玩一会儿水', e: '🦆' }, { w: '洗好了，帮我拿毛巾', e: '🧺' },
    ]},
    { id: 'dressup', icon: '👕', name: '穿衣', phrases: [
      { w: '帮我拉拉链', e: '🧥' }, { w: '帮我系鞋带', e: '👟' }, { w: '这件衣服太紧了', e: '😣' },
      { w: '我想自己穿', e: '💪' }, { w: '袜子穿反了', e: '🧦' }, { w: '今天穿哪件好？', e: '🤔' },
    ]},
    { id: 'class', icon: '🎒', name: '上课', phrases: [
      { w: '老师，我想上厕所', e: '🚽' }, { w: '我还没有做完', e: '✍️' }, { w: '老师，请再说一遍', e: '👂' },
      { w: '我准备好了！', e: '🙋' }, { w: '可以帮我拿一下吗？', e: '🤝' }, { w: '我明白了', e: '💡' },
    ]},
    { id: 'mood', icon: '😊', name: '心情', phrases: [
      { w: '我很开心！', e: '😄' }, { w: '我有点难过', e: '😢' }, { w: '我生气了', e: '😠' },
      { w: '我有点害怕', e: '😨' }, { w: '我有点累，想歇一歇', e: '😮‍💨' }, { w: '我想你了', e: '💭' },
    ]},
    { id: 'festival', icon: '🎉', name: '祝福', phrases: [
      { w: '生日快乐！', e: '🎂' }, { w: '新年好！', e: '🧨' }, { w: '节日快乐！', e: '🎊' },
      { w: '祝您身体健康！', e: '🙏' }, { w: '祝你越来越好！', e: '🌟' }, { w: '恭喜恭喜！', e: '🧧' },
    ]},
    { id: 'tv', icon: '📺', name: '看电视', phrases: [
      { w: '我想看动画片', e: '🎨' }, { w: '声音太大了，调小一点', e: '🔊' }, { w: '我听不清，打开字幕', e: '👁️' },
      { w: '可以再看一集吗？', e: '🙏' }, { w: '这个不好看，换一个', e: '🔄' }, { w: '看完了，关电视睡觉', e: '🌙' },
    ]},
    { id: 'haircut', icon: '✂️', name: '理发', phrases: [
      { w: '我想剪短一点', e: '✂️' }, { w: '不要剪太短', e: '🙅' }, { w: '碎头发好痒，帮我扫一扫', e: '😖' },
      { w: '可以慢一点吗？我有点害怕', e: '😨' }, { w: '电推子嗡嗡响，我不舒服', e: '🔊' }, { w: '剪好了，谢谢叔叔', e: '🙏' },
    ]},
    { id: 'shop', icon: '🛒', name: '超市', phrases: [
      { w: '我想买饼干', e: '🍪' }, { w: '这个是什么呀？', e: '🤔' }, { w: '帮我拿上面的，我够不到', e: '🙏' },
      { w: '我想要这个，可以吗？', e: '👉' }, { w: '我想坐购物车', e: '🛒' }, { w: '买好了，我们回家吧', e: '🏠' },
    ]},
    { id: 'birthday', icon: '🎂', name: '生日会', phrases: [
      { w: '今天我生日！', e: '🎉' }, { w: '我要吹蜡烛许愿啦', e: '🕯️' }, { w: '可以再吃一块蛋糕吗？', e: '🍰' },
      { w: '谢谢你的礼物，我很喜欢', e: '🎁' }, { w: '一起来玩游戏吧', e: '🎮' }, { w: '祝你生日快乐！', e: '🎂' },
    ]},
    { id: 'sport', icon: '🏀', name: '运动课', phrases: [
      { w: '好渴呀，可以先喝口水吗？', e: '💧' }, { w: '老师，我摔倒了，膝盖好痛', e: '🤕' }, { w: '我跑不动了，想休息一下', e: '😮‍💨' },
      { w: '轮到我拍球了吗？', e: '🏀' }, { w: '我们一起玩，轮流来', e: '🤝' }, { w: '我接住球啦！我好棒！', e: '🎉' },
    ]},
    { id: 'party', icon: '🎊', name: '节日聚会', phrases: [
      { w: '谢谢你们邀请我来', e: '🙏' }, { w: '大家好，节日快乐！', e: '🎊' }, { w: '这个表演真好看！', e: '👏' },
      { w: '我们一起唱歌吧', e: '🎤' }, { w: '我吃好了，谢谢招待', e: '😋' }, { w: '时间不早了，我先回家，再见', e: '👋' },
    ]},
    { id: 'chores', icon: '🧹', name: '做家务', phrases: [
      { w: '妈妈，我来帮你扫地吧！', e: '🧹' }, { w: '这个抹布放在哪里呀？', e: '🤔' }, { w: '我把玩具都收进箱子里了', e: '🧸' },
      { w: '我帮忙擦桌子，擦得亮亮的', e: '✨' }, { w: '看，我收拾得真整齐！', e: '😎' }, { w: '明天我还要帮忙做家务', e: '💪' },
    ]},
    { id: 'rainy', icon: '🌧️', name: '雨天在家', phrases: [
      { w: '外面下雨了，我们在家玩', e: '🌧️' }, { w: '我想听下雨的声音', e: '👂' }, { w: '我们搭一个大城堡吧！', e: '🏰' },
      { w: '我想画画，画小雨点', e: '🖍️' }, { w: '下雨天在家也很开心！', e: '😄' }, { w: '雨停了，我想出去玩水坑', e: '💦' },
    ]},
    /* 第一百零二轮：呼应第一百轮对话情景与第一百零一轮职业词——AAC 即时表达 → 对话演练 → 词库认知三位一体 */
    { id: 'library', icon: '📚', name: '图书馆', phrases: [
      { w: '我想借这本恐龙书', e: '🦕' }, { w: '嘘——我会小声说话', e: '🤫' }, { w: '请问这本书在哪里？', e: '🔎' },
      { w: '我们可以一起看书吗？', e: '🤝' }, { w: '这本真好看，我还想看', e: '😍' }, { w: '谢谢阿姨，书我放回去了', e: '🙏' },
    ]},
    { id: 'pharmacy', icon: '💊', name: '药店', phrases: [
      { w: '我耳朵有点不舒服', e: '👂' }, { w: '阿姨，请说慢一点', e: '🐢' }, { w: '我看不到您的嘴巴', e: '😷' },
      { w: '药是饭前吃还是饭后吃？', e: '❓' }, { w: '一次吃多少呀？', e: '💊' }, { w: '谢谢阿姨，我记住了', e: '😊' },
    ]},
  ];

  /* 时段智能推荐：按一天中的时间推荐最可能要用的情景页（纯本地计算） */
  function sceneSuggest(h) {
    if (h >= 6 && h < 8) return { id: 'dressup', why: '早上起床，穿好衣服' };
    if (h >= 8 && h < 11) return { id: 'class', why: '上学上课时间' };
    if (h >= 11 && h < 13) return { id: 'eat', why: '午饭时间到啦' };
    if (h >= 13 && h < 15) return { id: 'sleep', why: '午睡休息一会儿' };
    if (h >= 15 && h < 17) return { id: 'play', why: '下午玩耍时间' };
    if (h >= 17 && h < 19) return { id: 'eat', why: '晚饭时间到啦' };
    if (h >= 19 && h < 21) return { id: 'tv', why: '放松一下，看会电视' };
    return { id: 'sleep', why: '天晚了，准备睡觉' };   // 21 点～次日 6 点
  }

  let cat = null;        // 当前分类（null = 快捷页）
  let scene = null;      // 当前情景页（null = 快捷页）
  let sentence = [];     // {w, e}

  function speakOut(text, word, emoji) {
    Snd.speak(text, { rate: 0.9 });
    if (word) {
      Store.addAacUse();
      Store.pushAacRecent(word);
    }
    UI.vibrate(50);
    Snd.visualFlash(true);
  }

  /* ---------- 我的最爱：收藏单元格构造 ---------- */
  function favStarBtn(text, cats) {
    const on = Store.aacFavList().includes(text);
    return `<button class="fav-star ${on ? 'on' : ''}" data-fav="${escapeAttr(text)}" title="${on ? '取消收藏' : '收藏到我的最爱'}">${on ? '★' : '☆'}</button>`;
  }
  function aacCell(text, emoji, attrs, cls) {
    return `<div class="aac-cell">
      <button class="aac-card ${cls || ''}" ${attrs}>
        <span class="aac-e">${emoji}</span>
        <span class="aac-w">${text}</span>
      </button>
      ${favStarBtn(text)}
    </div>`;
  }
  /* 长按 600ms 收藏 / 取消收藏（触发后屏蔽随后的 click 发声） */
  function bindLongPressFav(el) {
    let timer = null;
    el.addEventListener('pointerdown', e => {
      const target = e.currentTarget;
      timer = setTimeout(() => {
        timer = null;
        target.dataset.lp = '1';   // 标记：随后的 click 不发声
        const text = target.dataset.q || target.dataset.sq || target.dataset.fq || '';
        if (text) doToggleFav(text);
      }, 600);
    });
    const cancel = () => { if (timer) { clearTimeout(timer); timer = null; } };
    el.addEventListener('pointerup', cancel);
    el.addEventListener('pointerleave', cancel);
    el.addEventListener('pointercancel', cancel);
  }
  function doToggleFav(text) {
    const r = Store.toggleAacFav(text);
    if (r === true) { UI.toast('⭐ 已加入我的最爱', '⭐'); Snd.ding(true); }
    else if (r === false) { UI.toast('已取消收藏', '☆'); }
    else UI.toast('最爱已满（12 条），先取消一个吧', '⚠️');
    UI.vibrate(40);
    render(document.getElementById('view'));
  }
  function bindFavStars(root) {
    root.querySelectorAll('[data-fav]').forEach(b =>
      b.addEventListener('click', e => {
        e.stopPropagation();
        doToggleFav(b.dataset.fav);
      }));
  }
  function bindCardsLp(root) {
    root.querySelectorAll('.aac-card[data-q], .aac-card[data-sq], .aac-card[data-fq]').forEach(bindLongPressFav);
  }

  function render(root) {
    const cats = window.WORD_CATS || [];
    const recent = (Store.data.module.aac || {}).recent || [];
    const custom = Store.aacCustomList();
    const favs = Store.aacFavList();
    const curScene = scene && cat === null ? (scene === 'fav' ? 'fav' : SCENES.find(s => s.id === scene)) : null;
    const sug = cat === null && scene === null ? sceneSuggest(new Date().getHours()) : null;
    const sugScene = sug ? SCENES.find(s => s.id === sug.id) : null;

    root.innerHTML = `
      <div class="panel aac-panel">
        <div class="aac-sent-bar">
          <span class="aac-sent-label">我想说：</span>
          <div class="aac-sent-chips" id="sent-chips">
            ${sentence.length
              ? sentence.map((x, i) => `<button class="aac-chip" data-del="${i}">${x.e} ${x.w}</button>`).join('')
              : '<span class="muted small">点下面的卡片，组成想说的话</span>'}
          </div>
          <button class="icon-btn aac-del" id="sent-del" title="删除一个">␡</button>
          <button class="btn btn-primary" id="sent-speak" ${sentence.length ? '' : 'disabled'}>🔊 大声说</button>
        </div>

        <div class="aac-tabs">
          <button class="chip ${cat === null ? 'active' : ''}" data-cat="">⚡ 快捷</button>
          ${cats.map(c => `<button class="chip ${cat === c.id ? 'active' : ''}" data-cat="${c.id}">${c.icon} ${c.name}</button>`).join('')}
        </div>

        ${cat === null ? `
          <div class="aac-scene-row">
            <button class="chip ${scene === 'fav' ? 'active' : ''}" data-scene="fav">⭐ 我的最爱${favs.length ? `（${favs.length}）` : ''}</button>
            <button class="chip ${scene === null ? 'active' : ''}" data-scene="">⚡ 快捷句</button>
            ${SCENES.map(s => `<button class="chip ${scene === s.id ? 'active' : ''}" data-scene="${s.id}">${s.icon} ${s.name}</button>`).join('')}
          </div>

          ${scene === 'fav' ? `
            ${favs.length ? `
              <div class="hint-bar">⭐ 这是「${escapeAttr(Store.data.settings.name)}」最常用的表达——点卡片大声说出来</div>
              <div class="aac-quick-grid">
                ${favs.map(t => aacCell(t, phraseEmoji(t, cats), `data-fq="${escapeAttr(t)}"`)).join('')}
              </div>` : `
              <div class="hint-bar">还没有收藏——点卡片右上角的 ☆，或<b>长按卡片</b>，把最常说的话加进来</div>`}
          ` : curScene ? `
            <div class="hint-bar">${curScene.icon} 「${curScene.name}」时间到——想说什么就点什么！</div>
            <div class="aac-quick-grid">
              ${curScene.phrases.map(p => aacCell(p.w, p.e, `data-sq="${escapeAttr(p.w)}" data-e="${p.e}"`)).join('')}
            </div>
          ` : `
            ${sug && sugScene ? `<button class="aac-suggest" data-go="${sugScene.id}">⏰ ${sug.why}——去「${sugScene.icon} ${sugScene.name}」页 <b>→</b></button>` : ''}
            <div class="hint-bar">👆 点一张卡片，手机会<b>大声帮你说出来</b>；点 ☆ 或长按可收藏到「我的最爱」</div>
            <div class="aac-quick-grid">
              ${QUICK.map(q => aacCell(q.w, q.e, `data-q="${q.w}"`, q.urgent ? 'urgent' : '')).join('')}
            </div>
            <div class="sec-title">🧩 组句小词</div>
            <div class="aac-core-row">
              ${CORE.map(w => `<button class="pool-chip" data-core="${w}">${w}</button>`).join('')}
            </div>
          `}

          <div class="sec-title aac-custom-title">⭐ 我的常用语
            <button class="link-btn" id="aac-custom-mgr">管理</button>
          </div>
          ${custom.length ? `
            <div class="aac-core-row">
              ${custom.map(t => `<span class="fav-wrap"><button class="pool-chip" data-cu="${escapeAttr(t)}">💬 ${t}</button><button class="fav-star ${favs.includes(t) ? 'on' : ''}" data-fav="${escapeAttr(t)}" title="收藏">${favs.includes(t) ? '★' : '☆'}</button></span>`).join('')}
            </div>` : '<div class="muted small">还没有自定义——点"管理"，把家里最常说的一句话加进来</div>'}
        ` : `
          <div class="word-grid">
            ${cats.find(c => c.id === cat).items.map(it => `
              <button class="word-card" data-w="${it.w}" data-e="${it.emoji}">
                <span class="wc-emoji">${it.emoji}</span>
                <span class="wc-word">${it.w}</span>
              </button>`).join('')}
          </div>
        `}

        ${recent.length ? `
          <div class="sec-title">🕘 刚才说过</div>
          <div class="aac-core-row">
            ${recent.map(w => {
              const e = phraseEmoji(w, cats);
              return `<button class="pool-chip" data-re="${escapeAttr(w)}">${e} ${w}</button>`;
            }).join('')}
          </div>` : ''}
      </div>`;

    root.querySelectorAll('[data-cat]').forEach(b =>
      b.addEventListener('click', () => { cat = b.dataset.cat || null; render(root); }));

    root.querySelectorAll('[data-scene]').forEach(b =>
      b.addEventListener('click', () => { scene = b.dataset.scene || null; render(root); }));

    const sugBtn = root.querySelector('[data-go]');
    if (sugBtn) sugBtn.addEventListener('click', () => { scene = sugBtn.dataset.go; render(root); });

    root.querySelectorAll('[data-sq]').forEach(b =>
      b.addEventListener('click', () => {
        if (b.dataset.lp) { delete b.dataset.lp; return; }   // 长按已处理，不发声
        const w = b.dataset.sq, e = b.dataset.e;
        sentence = [{ w, e }];
        speakOut(w, w);          // 先记账（使用数/最近说过），再刷新界面
        render(root);
      }));

    root.querySelectorAll('[data-fq]').forEach(b =>
      b.addEventListener('click', () => {
        if (b.dataset.lp) { delete b.dataset.lp; return; }
        const w = b.dataset.fq;
        const e = phraseEmoji(w, cats);
        sentence = [{ w, e }];
        speakOut(w, w);
        render(root);
      }));

    const mgrBtn = root.querySelector('#aac-custom-mgr');
    if (mgrBtn) mgrBtn.addEventListener('click', openCustomMgr);   // 分类网格视图下不存在该按钮，需判空

    root.querySelectorAll('[data-cu]').forEach(b =>
      b.addEventListener('click', () => {
        const w = b.dataset.cu;
        sentence = [{ w, e: '💬' }];
        speakOut(w, w);          // 先记账再刷新
        render(root);
      }));

    root.querySelectorAll('[data-q]').forEach(b =>
      b.addEventListener('click', () => {
        if (b.dataset.lp) { delete b.dataset.lp; return; }   // 长按已处理，不发声
        const q = QUICK.find(x => x.w === b.dataset.q);
        sentence = [{ w: q.w, e: q.e }];
        speakOut(q.w, q.w, q.e);   // 先记账（使用数/最近说过），再刷新界面
        render(root);
      }));

    root.querySelectorAll('[data-core]').forEach(b =>
      b.addEventListener('click', () => {
        if (sentence.length >= 6) return;
        const w = b.dataset.core;
        sentence.push({ w, e: '' });
        render(root);
        Snd.speak(w, { rate: 0.9 });
      }));

    root.querySelectorAll('[data-w]').forEach(b =>
      b.addEventListener('click', () => {
        const w = b.dataset.w, e = b.dataset.e;
        sentence.push({ w, e });
        if (sentence.length > 6) sentence.shift();
        render(root);
        speakOut(w, w, e);
      }));

    root.querySelectorAll('[data-re]').forEach(b =>
      b.addEventListener('click', () => {
        const w = b.dataset.re;
        const pool = cats.flatMap(c => c.items).find(x => x.w === w);
        const q = QUICK.find(x => x.w === w);
        speakOut(w, w, (pool && pool.emoji) || (q && q.e) || '💬');
      }));

    root.querySelectorAll('[data-del]').forEach(b =>
      b.addEventListener('click', () => {
        sentence.splice(+b.dataset.del, 1);
        render(root);
      }));
    root.querySelector('#sent-del').addEventListener('click', () => { sentence.pop(); render(root); });
    root.querySelector('#sent-speak').addEventListener('click', () => {
      const text = sentence.map(x => x.w).join('，');
      if (!text) return;
      speakOut(text);
    });

    /* 收藏星标 + 长按收藏 */
    bindFavStars(root);
    bindCardsLp(root);
  }

  /* ---------- 工具 ---------- */
  function escapeAttr(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function phraseEmoji(w, cats) {
    const pool = (cats || []).flatMap(c => c.items).find(x => x.w === w);
    if (pool) return pool.emoji;
    const q = QUICK.find(x => x.w === w);
    if (q) return q.e;
    const sc = SCENES.flatMap(s => s.phrases).find(x => x.w === w);
    return (sc && sc.e) || '💬';
  }

  /* ---------- 家长管理自定义常用语（需家长验证） ---------- */
  function openCustomMgr() {
    const draw = () => {
      const list = Store.aacCustomList();
      const md = UI.modal({
        title: '⭐ 我的常用语',
        body: `
          <div class="aac-custom-list">
            ${list.length ? list.map(t => `
              <div class="profile-row">
                <span class="pr-name">💬 ${t}</span>
                <button class="btn btn-sm btn-ghost pr-del" data-rm-c="${t}">🗑</button>
              </div>`).join('') : '<div class="muted small">还没有常用语，在下面加一句吧</div>'}
          </div>
          <div class="profile-add">
            <input id="new-custom" class="input" maxlength="20" placeholder="孩子最常说的一句话（如：我想去公园）">
            <button class="btn btn-sm btn-primary" id="add-custom">＋ 添加</button>
          </div>
          <p class="muted small">最多 12 条；点主页的常用语，手机会大声说出来。</p>`,
        actions: [{ label: '关闭', primary: true, onClick: close => { close(); render(document.getElementById('view')); } }],
      });
      md.root.querySelectorAll('[data-rm-c]').forEach(b =>
        b.addEventListener('click', () => {
          Store.removeAacCustom(b.dataset.rmC);
          md.close();
          draw();
        }));
      md.root.querySelector('#add-custom').addEventListener('click', () => {
        const input = md.root.querySelector('#new-custom');
        if (!Store.addAacCustom(input.value)) { UI.toast('加不了：可能为空、重复或已满 12 条', '⚠️'); return; }
        md.close();
        draw();
      });
    };
    UI.parentGate().then(ok => { if (ok) draw(); });
  }

  const view = {
    id: 'aac',
    render(root) { render(root); },
    onLeave() { Snd.stopSpeak(); },
    suggest: sceneSuggest,   // 测试钩子：按小时返回推荐情景
    sceneCount: SCENES.length,
  };
  return view;
})();
