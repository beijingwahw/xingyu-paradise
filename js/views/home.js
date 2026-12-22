'use strict';
/* ============================================================
 * 首页 · 问候 / 今日概况 / 每日计划 / 模块入口 / 最近徽章
 * ============================================================ */

window.Views = window.Views || {};

Views.home = (() => {
  const LEVELS = [
    { at: 0,   name: '见习小星星', icon: '🌱' },
    { at: 30,  name: '星语学徒',   icon: '⭐' },
    { at: 80,  name: '星语魔法师', icon: '🌟' },
    { at: 150, name: '星语骑士',   icon: '🛡️' },
    { at: 250, name: '星语大师',   icon: '👑' },
    { at: 400, name: '传奇星语王', icon: '🏆' },
  ];
  function levelOf(stars) {
    let idx = 0;
    LEVELS.forEach((l, i) => { if (stars >= l.at) idx = i; });
    const cur = LEVELS[idx];
    const next = LEVELS[idx + 1] || null;
    const pct = next ? Math.min(100, Math.round((stars - cur.at) / (next.at - cur.at) * 100)) : 100;
    return { cur, next, pct, idx };
  }

  function dailyTasks() {
    return [
      { icon: '🔧', text: '完成助听设备晨检', done: Store.devAllDone() },
      { icon: '📋', text: '完成每日听检', done: !!Store.lingToday() },
      { icon: '🎧', text: '玩 1 局听辨游戏', done: Store.getCount('game') >= 1 },
      { icon: '🗣️', text: '完成 3 次发音跟读', done: Store.getCount('say') >= 3 },
    ];
  }
  function greeting() {
    const h = new Date().getHours();
    if (h < 6) return '夜深了';
    if (h < 9) return '早上好';
    if (h < 12) return '上午好';
    if (h < 14) return '中午好';
    if (h < 18) return '下午好';
    return '晚上好';
  }

  /* 今日足迹：交互时间线（按完成时间排列，点看详情/再来一次） */
  const TRACE_META = {
    ling: { icon: '📋', nav: 'listen', name: '每日听检' },
    game: { icon: '🎧', nav: 'listen', name: '听辨游戏' },
    say: { icon: '🗣️', nav: 'speak', name: '发音跟读' },
    word: { icon: '📖', nav: 'words', name: '学词' },
    sign: { icon: '🤟', nav: 'sign', name: '学手语' },
    mpt: { icon: '🚀', nav: 'voice', name: '长音挑战' },
    care: { icon: '🔧', nav: 'health', name: '设备保养' },
  };
  function fmtTime(t) {
    const d = new Date(t);
    return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }
  function todayTrace() {
    const traces = Store.getTraces();
    if (!traces.length) return '';
    const rows = traces.slice(-8).reverse().map(tr => {
      const meta = TRACE_META[tr.k] || { icon: '⭐', nav: 'home', name: '训练' };
      return `<button class="trace-item" data-tr="${tr.t}">
        <span class="ti-time">${fmtTime(tr.t)}</span>
        <span class="ti-icon">${meta.icon}</span>
        <span class="ti-text">${escapeHtml(tr.d)}</span>
      </button>`;
    }).join('');
    return `<div class="trace-timeline">${rows}</div>`;
  }
  function openTraceDetail(t) {
    const tr = Store.getTraces().find(x => x.t === t);
    if (!tr) return;
    const meta = TRACE_META[tr.k] || { icon: '⭐', nav: 'home', name: '训练' };
    UI.modal({
      title: meta.icon + ' ' + meta.name,
      body: `<div class="day-sum-row"><span>时间</span><b>${fmtTime(tr.t)}</b></div>
        <div class="day-sum-row"><span>内容</span><b>${escapeHtml(tr.d)}</b></div>`,
      actions: [
        { label: '再来一次 →', primary: true, onClick: close => { close(); App.navigate(meta.nav); } },
      ],
    });
  }

  function buildRecommend() {
    if (!Store.lingToday()) {
      return { icon: '📋', text: '开始今天的家庭听检', sub: '林氏六音 · 记录对声音的回应', nav: 'listen' };
    }
    // 上午设备晨检未完成 → 提醒（晨检是听检的前提）
    const h = new Date().getHours();
    if (!Store.devAllDone() && h >= 6 && h < 12) {
      return { icon: '🔧', text: '还没做「助听设备晨检」', sub: '健康小屋 · 1 分钟五项检查', nav: 'health' };
    }
    // 家庭听检点选与播放音不一致 → 查看记录，不作归因
    const missed = Store.lingToday().missed || [];
    if (missed.length) {
      return { icon: '📋', text: '今天有些点选与播放音不一致', sub: '查看家庭听检记录 · 不是诊断结果', nav: 'health' };
    }
    const weak = Store.speakWeakKeys();
    if (weak.length) {
      return { icon: '🎯', text: `有 ${weak.length} 个发音可以练得更好`, sub: '我会说话 · 重点练习', nav: 'speak' };
    }
    // 噪声进阶：听辨战绩已支持更高噪声档（至少 2 局数据，避免单局偶然）
    const nr = Store.noiseRecommend();
    const curNoise = Store.data.settings.noise || 0;
    if (nr.lv > curNoise && Store.data.module.listen.rounds >= 20) {
      const nm = Store.noiseMeta[nr.lv];
      return { icon: '🌍', text: `听辨进阶：挑战「${nm.name}」档噪声环境`, sub: nr.text + ' · 小小听力家', nav: 'listen' };
    }
    // 周目标进度落后：提醒今天多练一会儿
    const goalMin = Store.data.settings.weeklyGoal || 60;
    const weekMin = Store.weekMinutes();
    const daysGone = new Date().getDay() || 7;
    if (weekMin < goalMin && weekMin < goalMin * daysGone / 7 - 8) {
      const today = Store.day();
      const order = ['voice', 'speak', 'listen', 'sign', 'words'].sort((a, b) => (today.sec[a] || 0) - (today.sec[b] || 0));
      const meta2 = { voice: '声音魔法屋', speak: '我会说话', listen: '小小听力家', sign: '手语乐园', words: '词语认知' };
      return { icon: '⏰', text: `本周还差 ${Math.max(1, goalMin - weekMin)} 分钟达标`, sub: `今天多练 10 分钟 · 从${meta2[order[0]]}开始`, nav: order[0] };
    }
    if ((Store.data.module.words.sentences || 0) < 10) {
      return { icon: '🏗️', text: '来句子工厂拼一个句子吧', sub: '词语认知 · 句子工厂', nav: 'words' };
    }
    if ((Store.data.module.words.storyCount || 0) < 4) {
      return { icon: '🎬', text: '去故事小剧场排一个故事', sub: '词语认知 · 故事剧场', nav: 'words' };
    }
    const today = Store.day();
    const order = ['voice', 'speak', 'listen', 'sign', 'words'].sort((a, b) => (today.sec[a] || 0) - (today.sec[b] || 0));
    const meta = {
      voice: ['🎤', '去声音魔法屋喊一喊', '看见自己的声音'],
      speak: ['🗣️', '练一课发音', '跟读训练'],
      listen: ['🎧', '玩一个听辨游戏', '听声辨音'],
      sign: ['🤟', '学一个新手语', '手语乐园'],
      words: ['📖', '学几个新词语', '看图学词'],
    };
    return { icon: meta[order[0]][0], text: meta[order[0]][1], sub: meta[order[0]][2], nav: order[0] };
  }

  function coachHtml() {
    const c = Store.coachState();
    if (!c) {
      return `
        <button class="coach-card" id="coach-start">
          <span class="coach-play">▶</span>
          <span class="coach-text">
            <span class="coach-title">开始今日训练</span>
            <span class="coach-sub">五步约 15 分钟 · 家长带着一步步走完</span>
          </span>
        </button>`;
    }
    if (c.done) {
      return `<div class="coach-card done"><span class="coach-play">🏅</span><span class="coach-text"><span class="coach-title">今日训练已完成！</span><span class="coach-sub">休息一下，明天再来</span></span></div>`;
    }
    const steps = Store.coachSteps();
    const idx = Math.min(c.step, steps.length - 1);
    const st = steps[idx];
    return `
      <div class="coach-card active">
        <span class="coach-play">${st.icon}</span>
        <span class="coach-text">
          <span class="coach-title">今日训练 · 第 ${idx + 1}/${steps.length} 步：${st.name}</span>
          <span class="coach-sub">${st.tip}</span>
          <span class="coach-dots">${steps.map((x, i) => `<span class="cdot ${i < c.step ? 'ok' : ''} ${i === idx ? 'now' : ''}"></span>`).join('')}</span>
        </span>
        <span class="coach-btns">
          <button class="btn btn-primary btn-sm" id="coach-go">去完成 →</button>
          <button class="link-btn" id="coach-skip">跳过</button>
        </span>
      </div>`;
  }

  function render(root) {
    const d = Store.data;
    const today = Store.day();
    const streak = Store.streak();
    const planDone = Store.planDoneMap();
    const rec = buildRecommend();
    const resume = Views.speak.savedLesson();
    const lt = Store.lingToday();
    const lv = levelOf(d.lifetimeStars || d.totalStars);
    const s = d.settings;
    const hatE = s.hat ? (Store.dressItems.find(x => x.id === s.hat) || {}).emoji : '';
    const glassE = s.glasses ? (Store.dressItems.find(x => x.id === s.glasses) || {}).emoji : '';
    const tasks = dailyTasks();
    const doneCount = tasks.filter(t => t.done).length;
    const allDone = doneCount === tasks.length;
    const chestDone = Store.chestClaimed();

    /* 今日训练引导：检查步骤完成情况，全部走完发奖励 */
    const coachRes = Store.coachCheck();
    if (coachRes === 'just-finished') {
      Store.addStars(2, null);
      UI.confetti(50);
      setTimeout(() => UI.modal({
        title: '🏅 今日训练全部完成！',
        body: `<div style="text-align:center;font-size:3.4rem">🎉</div>
          <p class="lead" style="text-align:center">晨检、听检、听辨、跟读、学词五步全走完了！<br>奖励 <b>2 ⭐</b>——休息一下，明天继续加油～</p>`,
        actions: [{ label: '太棒了！', primary: true }],
      }), 300);
    }

    const cards = App.moduleCards.map(m => `
      <button class="module-card card-${m.color}" data-nav="${m.id}">
        <div class="mc-icon">${m.icon}</div>
        <div class="mc-name">${m.name}</div>
        <div class="mc-desc">${m.desc}</div>
        <div class="mc-progress">${moduleProgressText(m.id)}</div>
      </button>`).join('');

    const planItems = d.plan.slice(0, 3).map(p => `
      <button class="plan-chip ${planDone[p.id] ? 'done' : ''}" data-plan="${p.id}">
        <span class="plan-ic">${planDone[p.id] ? '✅' : p.icon}</span>
        <span class="plan-tx">${p.text}</span>
      </button>`).join('');

    const won = Store.achievements.filter(a => d.achievements[a.id]);
    const badges = won.length
      ? won.slice(-6).map(a => `<div class="badge"><span class="badge-ic">${a.icon}</span><span class="badge-name">${a.name}</span></div>`).join('')
      : '<div class="muted small">完成训练就能点亮徽章哦 ✨</div>';

    root.innerHTML = `
      ${(() => {
        const lt = Store.lingMissTrend();
        return lt.persistent.length ? `
          <button class="hint-bar ling-warn-bar" id="fitting-warn">
            最近 5 次家庭听检中，「${escapeHtml(lt.persistent.join('、'))}」的播放音都与点选不一致。
            如有疑问，可把记录带给听力专业人员。 <span class="link-btn">查看记录 →</span>
          </button>` : '';
      })()}
      ${(() => {
        const cd = Store.careDue();
        const hits = [];
        if (cd.dry.due) hits.push(`干燥除湿已 ${cd.dry.days} 天（建议 ${cd.dry.cycle} 天一次）`);
        if (cd.battery.due) hits.push(`电池已用 ${cd.battery.days} 天（约 ${cd.battery.cycle} 天一换）`);
        return hits.length ? `
          <button class="hint-bar ling-warn-bar" id="care-warn">
            🔧 设备保养提醒：${hits.join('；')}——去健康小屋打卡 <span class="link-btn">去打卡 →</span>
          </button>` : '';
      })()}
      <div class="home-hero">
        <button class="hero-avatar bounce-in" id="avatar-btn" title="点我装扮">
          <span class="ha-hat">${hatE || ''}</span>${escapeHtml(s.avatar || '🐻')}<span class="ha-glasses">${glassE || ''}</span>
        </button>
        <div class="hero-text">
          <div class="hero-hi">${greeting()}，${escapeHtml(d.settings.name)}！</div>
          <div class="hero-sub">今天想练什么呢？</div>
          <div class="level-line">
            <span class="level-chip">${lv.cur.icon} ${lv.cur.name}</span>
            ${lv.next ? `<span class="level-pct">还差 ${lv.next.at - (d.lifetimeStars || d.totalStars)} ⭐ 升级</span>` : '<span class="level-pct">已满级 🎉</span>'}
          </div>
          <div class="level-bar"><i style="width:${lv.pct}%"></i></div>
        </div>
        <button class="icon-btn help-btn" id="help-btn" title="玩法说明" aria-label="玩法说明" aria-haspopup="dialog">❓</button>
      </div>

      <button type="button" class="home-aac-entry" data-nav="aac">
        <span class="home-aac-mark" aria-hidden="true">✦</span>
        <span class="home-aac-copy"><strong>我想说</strong><span>点卡片表达，不用开麦</span></span>
        <span class="home-aac-arrow" aria-hidden="true">→</span>
      </button>

      <section class="panel mini-panel family-shortcuts" aria-labelledby="family-shortcuts-title">
        <h2 id="family-shortcuts-title">家长快捷入口</h2>
        <p>发音课：第 ${resume.li + 1} 课 · 第 ${resume.ii + 1} 项</p>
        <div class="family-shortcut-actions">
          <button type="button" class="btn btn-ghost" id="home-speak-resume">${resume.hasProgress ? '继续发音课' : '开始发音课'}</button>
          <button type="button" class="btn btn-ghost" id="home-practice-records">查看练习记录</button>
        </div>
      </section>

      <div class="daily-panel panel mini-panel">
        <div class="dp-head">
          <div class="dp-title">🎁 今日任务（${doneCount}/${tasks.length}）</div>
        </div>
        <div class="dp-tasks">
          ${tasks.map(t => `<div class="dp-task ${t.done ? 'done' : ''}"><span class="dp-ic">${t.done ? '✅' : t.icon}</span><span>${t.text}</span></div>`).join('')}
        </div>
        ${chestDone
          ? '<div class="dp-chest claimed">🎁 宝箱已开启，明天再来！</div>'
          : allDone
            ? '<button class="btn btn-primary btn-xl dp-chest-btn" id="open-chest">🎁 打开宝箱（+3⭐）</button>'
            : `<div class="dp-chest muted">完成全部任务就能开宝箱啦 🎁</div>`}
      </div>

      <button class="rec-card" id="rec-btn">
        <div class="rec-icon">${rec.icon}</div>
        <div class="rec-text">
          <div class="rec-label">🌟 今日推荐</div>
          <div class="rec-main">${rec.text}</div>
          <div class="rec-sub">${rec.sub}</div>
        </div>
        <div class="rec-go">出发 ▶</div>
      </button>

      ${coachHtml()}

      <div class="stat-row">
        <div class="stat-chip"><span class="stat-num">${today.stars}</span><span class="stat-label">今日星星</span></div>
        <div class="stat-chip"><span class="stat-num">${d.totalStars}</span><span class="stat-label">总星星</span></div>
        <div class="stat-chip"><span class="stat-num">${streak}</span><span class="stat-label">连续打卡(天)</span></div>
        <button class="stat-chip stat-tap ${lt ? '' : 'warn'}" id="ling-chip">
          <span class="stat-num">${lt ? lt.score + '/' + lt.total : '🔔'}</span>
          <span class="stat-label">今日听检</span>
        </button>
      </div>

      ${section('📋', '今日康复计划', `<button class="link-btn" data-nav="health">全部</button>`)}
      <div class="plan-strip">${planItems || '<div class="muted small">还没有计划，去健康小屋添加吧</div>'}</div>

      ${section('🗺️', '训练乐园')}
      <div class="module-grid">${cards}</div>

      ${section('👣', '今日足迹')}
      <div class="panel mini-panel">
        ${todayTrace() || '<div class="muted small">今天还没有开始训练，点上面的卡片出发吧！</div>'}
      </div>
      ${section('🏅', '我的徽章')}
      <div class="badge-row">${badges}</div>

      <div class="footer-note">星语乐园 · 康复辅助训练软件（不能替代专业治疗）</div>
    `;

    root.querySelectorAll('[data-nav]').forEach(b =>
      b.addEventListener('click', () => App.navigate(b.dataset.nav)));
    root.querySelector('#home-speak-resume').addEventListener('click', Views.speak.resumeLesson);
    root.querySelector('#home-practice-records').addEventListener('click', App.openPracticeRecords);
    const fittingWarn = root.querySelector('#fitting-warn');
    if (fittingWarn) fittingWarn.addEventListener('click', () => App.navigate('health'));
    const careWarn = root.querySelector('#care-warn');
    if (careWarn) careWarn.addEventListener('click', () => App.navigate('health'));
    root.querySelector('#rec-btn').addEventListener('click', () => App.navigate(rec.nav));
    const coachStartBtn = root.querySelector('#coach-start');
    if (coachStartBtn) coachStartBtn.addEventListener('click', () => { Store.coachStart(); render(root); });
    const coachGo = root.querySelector('#coach-go');
    if (coachGo) coachGo.addEventListener('click', () => {
      const c = Store.coachState();
      if (c && !c.done) App.navigate(Store.coachSteps()[Math.min(c.step, 4)].nav);
    });
    const coachSkip = root.querySelector('#coach-skip');
    if (coachSkip) coachSkip.addEventListener('click', () => { Store.coachSkip(); render(root); });
    root.querySelectorAll('[data-tr]').forEach(b =>
      b.addEventListener('click', () => openTraceDetail(+b.dataset.tr)));
    root.querySelector('#avatar-btn').addEventListener('click', () => App.openDressShop());
    root.querySelector('#ling-chip').addEventListener('click', () => App.navigate('listen'));
    const helpButton = root.querySelector('#help-btn');
    helpButton.addEventListener('click', () => {
      const app = document.getElementById('app');
      const wasInert = app.hasAttribute('inert');
      const { root: overlay, close } = UI.modal({
        title: '❓ 玩法说明（给家长的指引）',
        body: `
          <div class="ach-list">
            <div class="ach-item"><div class="ach-ic">📋</div><div><b>每天先做听检</b>：小小听力家里的「林氏六音」用来记录回应，不能判断设备是否正常</div></div>
            <div class="ach-item"><div class="ach-ic">🎤</div><div><b>声音魔法屋</b>：孩子对着屏幕发声，画面会动——先让他敢发声、爱发声</div></div>
            <div class="ach-item"><div class="ach-ic">🤸</div><div><b>我会说话</b>：先做口部热身操，再上课程或声母特训；跟读后可以"听示范 / 听自己"对比</div></div>
            <div class="ach-item"><div class="ach-ic">👂</div><div><b>小小听力家</b>：从"察知"游戏开始，依次挑战分辨→识别→理解</div></div>
            <div class="ach-item"><div class="ach-ic">🤟</div><div><b>手语乐园</b>：分类学手语 + 情景剧场对话串练</div></div>
            <div class="ach-item"><div class="ach-ic">📖</div><div><b>词语认知</b>：看图学词 → 配对 → 句子工厂组句 → 故事剧场排顺序</div></div>
            <div class="ach-item"><div class="ach-ic">🏡</div><div><b>健康小屋</b>：发音进度地图看薄弱音、写观察日记、一键生成周报发给康复老师</div></div>
          </div>
          <p class="muted small">建议每天 15~30 分钟，多次短时；完成每日任务可以开宝箱！</p>`,
        actions: [{ label: '明白了', primary: true }],
        onClose: () => {
          if (!wasInert) app.removeAttribute('inert');
          window.removeEventListener('hashchange', close);
          if (helpButton.isConnected) helpButton.focus({ preventScroll: true });
        },
      });
      const dialog = overlay.querySelector('.ui-modal');
      const heading = dialog.querySelector('.ui-modal-title');
      const done = dialog.querySelector('.ui-modal-actions button');
      heading.id = 'home-help-title';
      heading.tabIndex = -1;
      dialog.setAttribute('role', 'dialog');
      dialog.setAttribute('aria-modal', 'true');
      dialog.setAttribute('aria-labelledby', heading.id);
      app.setAttribute('inert', '');
      heading.focus({ preventScroll: true });
      dialog.addEventListener('keydown', e => {
        if (e.key === 'Escape' || e.key === 'Tab') {
          e.preventDefault();
          if (e.key === 'Escape') close();
          else done.focus();
        }
      });
      window.addEventListener('hashchange', close, { once: true });
    });
    const chestBtn = root.querySelector('#open-chest');
    if (chestBtn) chestBtn.addEventListener('click', async () => {
      chestBtn.disabled = true;
      Store.claimChest();
      Store.addStars(3, null);
      UI.confetti(60);
      await UI.awardStars(3, '今日任务宝箱开启！');
      render(root);
    });
    root.querySelectorAll('[data-plan]').forEach(b =>
      b.addEventListener('click', () => {
        const done = Store.togglePlan(b.dataset.plan);
        b.classList.toggle('done', done);
        b.querySelector('.plan-ic').textContent = done ? '✅' : '…';
        if (done) { UI.vibrate(50); UI.confetti(20); }
        // 重新渲染以更新图标
        render(root);
      }));
    // 小脸打招呼动画
    const face = root.querySelector('.face');
    if (face) {
      let open = 0, dir = 1;
      const iv = setInterval(() => {
        open += dir * 0.18;
        if (open >= 1) dir = -1;
        if (open <= 0) { dir = 1; clearInterval(iv); }
        UI.setMouth(face, Math.max(0, open));
      }, 90);
      view.cleanup = () => clearInterval(iv);
    }
  }

  function moduleProgressText(id) {
    const m = Store.data.module;
    switch (id) {
      case 'voice':  return `累计发声 ${Math.round((m.voice.voicedSec || 0) / 60)} 分钟`;
      case 'speak':  return `已练 ${m.speak.doneItems.length} / ${window.SPEAK_TOTAL || '?'} 个`;
      case 'listen': return `答对 ${m.listen.correct} 题`;
      case 'sign':   return `已学 ${m.sign.learned.length} 个手语`;
      case 'words':  return `已学 ${m.words.learned.length} 个词`;
      case 'health': return '训练记录 · 家长中心';
      default: return '';
    }
  }

  function section(icon, text, right) {
    return UI.sectionTitle(icon, text, right);
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  const view = { id: 'home', render };
  return view;
})();
