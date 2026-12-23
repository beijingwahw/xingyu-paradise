'use strict';
/* ============================================================
 * 健康小屋 · 训练记录 / 图表 / 每日计划 / 助听设备保养 / 家长中心
 * ============================================================ */

window.Views = window.Views || {};

Views.health = (() => {
  const MODULE_META = [
    { id: 'voice',  icon: '🎤', name: '声音魔法屋' },
    { id: 'speak',  icon: '🗣️', name: '我会说话' },
    { id: 'listen', icon: '👂', name: '小小听力家' },
    { id: 'sign',   icon: '🤟', name: '手语乐园' },
    { id: 'words',  icon: '📖', name: '词语认知' },
  ];

  const DEVICE_TIPS = [
    '🔋 每天早上检查助听器 / 人工耳蜗的电池电量',
    '💧 晚上放进电子干燥盒，防止受潮',
    '🧻 耳模和导线用干布擦拭，不能用水冲',
    '🏥 按听力学建议定期调机（一般 3~6 个月一次）',
    '🚿 洗澡、游泳前记得先摘下设备',
    '🎒 准备备用电池，放在孩子书包的小盒子里',
  ];

  const PARENT_GUIDE = [
    { q: '怎样安排训练时间？', a: '「短时多次」比一次练很久更有效：每次 5~10 分钟，每天 3~5 次，把训练融入吃饭、洗澡、游戏等日常生活场景。' },
    { q: '孩子不愿意发声怎么办？', a: '任何发声（哪怕只是气声）都要马上回应和表扬，让孩子建立"我一发声就有好事发生"的联结。先鼓励发声，再逐步纠正发音，顺序不能反。' },
    { q: '口型练习有什么好方法？', a: '和孩子面对面、照着镜子一起练；让孩子把手放在你的喉咙上感受声带振动，再放到自己喉咙上模仿。本软件"看口型"功能可以反复示范。' },
    { q: '听觉训练的科学顺序？', a: '听觉口语法分四个阶段：察知（有没有声音）→ 分辨（声音是否相同）→ 识别（是什么声音）→ 理解（声音的意思）。"小小听力家"的高低调、大小声对应察知与分辨，动物声、数数对应识别与理解。' },
    { q: '什么是"声学强调"？', a: '跟孩子说话时，把关键词说得更慢、更重、稍作停顿（如"宝宝——要吃——苹——果——吗？"），帮助他把注意力锁在重要信息上。孩子熟悉后逐渐回归自然语速，这就是"先强调、再撤除"的技巧。' },
    { q: '什么是"听觉年龄"？', a: '康复进度要看"佩戴设备后的听觉年龄"，而不是实际年龄：开机才半年的孩子，听龄也只有半年。拿他跟"听龄相同"的孩子比才公平，进步慢不等于没效果。' },
    { q: '孩子快上幼儿园了，怎么准备？', a: '①提前和老师沟通设备佩戴与简单手语；②教孩子说"我没听清，请再说一遍"；③准备设备备用电池交给老师；④先从半日班开始适应。融合环境里的自然对话，是最好的语言课堂。' },
    { q: '孩子因听不清而发脾气、急躁怎么办？', a: '听不清带来的挫败是真实的，先接住情绪再纠正行为：①蹲下来共情："你很着急，因为没听清对不对？"②教一句替代语："请再说一遍"，比发脾气有用得多；③给一点控制感，让他自己选先玩哪个训练；④每一次好好表达都马上肯定。情绪被看见的孩子，才有力气练耳朵。' },
    { q: '家里其他孩子怎么参与康复？', a: '让兄弟姐妹当"小老师"是双赢：①请哥哥姐姐示范发音、一起玩"你比我猜"，两人都涨自信；②每天留一段只属于大孩子的专属时间，避免他觉得被忽视；③别让健听的孩子长期当"翻译"，以免小的过度依赖、减少开口；④全家一起学几个基础手语，让听障孩子感觉"我们是一队的"。' },
    { q: '怎样保护孩子的自信心？', a: '多肯定、少纠正；用"再试一次"代替"说错了"；创造和同龄小伙伴一起玩的机会；不要在孩子面前表现出焦虑。' },
    { q: '发音不清需要练"口肌"吗？', a: '大部分发音不清靠"听准→模仿"就能改善，不要盲目做吹气球、咬牙棒等口肌训练。先把听得准做扎实（每天听检+听辨游戏），再对照口型逐音练习；持续无改善请寻求言语治疗师评估。' },
    { q: '什么情况需要联系专业人员？', a: '发音进步停滞超过 3 个月、助听设备反复异常、孩子突然不愿佩戴设备或反应变差时，请及时联系听力师或言语康复治疗师。' },
  ];

  let tipIdx = 0;
  let calYM = null;   // 训练日历当前显示的 {y, m}（null = 本月）

  /* ---------- 训练日历月视图 ---------- */
  function calendarHtml() {
    const now = new Date();
    if (!calYM) calYM = { y: now.getFullYear(), m: now.getMonth() };
    const { y, m } = calYM;
    const first = new Date(y, m, 1);
    const days = new Date(y, m + 1, 0).getDate();
    // 周一开头：getDay() 0=周日 → (day+6)%7
    const lead = (first.getDay() + 6) % 7;
    const cells = [];
    for (let i = 0; i < lead; i++) cells.push('<span class="cal-cell blank"></span>');
    let trainDays = 0, totalMin = 0, lingDays = 0;
    for (let d = 1; d <= days; d++) {
      const dt = new Date(y, m, d);
      const k = Store.dateKey(dt);
      const rec = Store.data.daily[k];
      const ling = Store.data.module.ling.history[k];
      const min = rec && rec.sec ? Math.round(Object.values(rec.sec).reduce((s, x) => s + x, 0) / 60) : 0;
      if (min > 0 || (rec && rec.stars > 0)) trainDays++;
      totalMin += min;
      if (ling) lingDays++;
      const isToday = k === Store.todayKey();
      const isFuture = dt > now;
      cells.push(`<button class="cal-cell ${min > 0 || (rec && rec.stars > 0) ? 'has' : ''} ${isToday ? 'today' : ''}" data-cal="${k}" ${isFuture ? 'disabled' : ''}>
        <span class="cal-d">${d}</span>
        ${min > 0 ? `<span class="cal-min">${min}′</span>` : (rec && rec.stars > 0 ? `<span class="cal-star">⭐</span>` : '')}
        ${ling ? `<span class="cal-ling ${ling.score >= ling.total ? 'ok' : 'miss'}" title="听检 ${ling.score}/${ling.total}">📋</span>` : ''}
      </button>`);
    }
    const monthNames = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
    return {
      title: `${y}年${monthNames[m]}月`,
      stats: `本月训练 ${trainDays} 天 · 共 ${totalMin} 分钟 · 听检 ${lingDays} 天`,
      canPrev: true,
      canNext: new Date(y, m + 1, 1) <= new Date(now.getFullYear(), now.getMonth(), 1),
      cells: cells.join(''),
    };
  }
  function openDaySummary(k) {
    const rec = Store.data.daily[k] || {};
    const ling = Store.data.module.ling.history[k];
    const min = rec.sec ? Math.round(Object.values(rec.sec).reduce((s, x) => s + x, 0) / 60) : 0;
    const moodMap = { 1: '😢', 2: '😣', 3: '😐', 4: '🙂', 5: '😀' };
    const modMin = id => Math.round(((rec.sec || {})[id] || 0) / 60);
    UI.modal({
      title: '📅 ' + k + ' 当日摘要',
      body: `
        <div class="day-sum-row"><span>⭐ 星星</span><b>${rec.stars || 0}</b></div>
        <div class="day-sum-row"><span>⏱ 训练时长</span><b>${min} 分钟</b></div>
        <div class="day-sum-row"><span>📋 听检</span><b>${ling ? ling.score + '/' + ling.total + (ling.missed && ling.missed.length ? '（漏 ' + ling.missed.join('、') + '）' : ' 全对 ✅') : '未做'}</b></div>
        <div class="day-sum-row"><span>😊 心情</span><b>${moodMap[rec.mood] || '—'}</b></div>
        ${min > 0 ? `<div class="day-sum-mods">${MODULE_META.map(x => modMin(x.id) > 0 ? `<span class="pool-chip">${x.icon} ${x.name} ${modMin(x.id)}′</span>` : '').join('')}</div>` : ''}
        ${rec.note ? `<div class="day-sum-note">📔 ${escapeHtml(rec.note)}</div>` : ''}`,
      actions: [{ label: '关闭', primary: true }],
    });
  }

  /* ---------- 家庭听检观察卡（记录回应，供专业人员参考） ---------- */
  function fittingCardHtml() {
    const t = Store.lingMissTrend();
    if (!t.missCount.length) return '';
    const persistentSet = new Set(t.persistent);
    const top = t.missCount.slice(0, 3);
    const showFollowUp = t.persistent.length > 0 || t.missCount[0][1] >= 5;
    return `
      <div class="panel mini-panel fitting-card ${showFollowUp ? 'warn' : ''}">
        <div class="fc-title">📋 家庭听检观察卡</div>
        <div class="muted small">近 30 天共听检 ${t.checkDays} 天，点选与播放音不一致的次数：</div>
        <div class="fc-rows">
          ${top.map(([m, c]) => `
            <div class="fc-row ${persistentSet.has(m) ? 'bad' : ''}">
              <span class="fc-sound">${escapeHtml(m)}</span>
              <span><b>${c}</b> 次与点选不一致${persistentSet.has(m) ? ' · 最近 5 次均出现' : ''}</span>
            </div>`).join('')}
        </div>
        ${showFollowUp
          ? '<div class="fc-warn">有些播放音多次与点选不一致。如有疑问，可与听力专业人员讨论这份记录。</div>'
          : ''}
        <p class="muted small">家庭记录不能用于诊断，也不能据此判断设备状态。</p>
        <button class="btn btn-ghost btn-sm" id="print-fitting" style="margin-top:8px">🖨 打印听检观察卡</button>
      </div>`;
  }
  function printFittingCard() {
    const t = Store.lingMissTrend();
    const w = window.open('', '_blank', 'width=700,height=800');
    if (!w) { UI.toast('弹窗被拦截，请改用周报打印', '⚠️'); return; }
    const rows = t.missCount.map(([m, c]) =>
      `<tr><td style="padding:6px 14px;font-weight:bold">${escapeHtml(m)}</td><td style="padding:6px 14px">${c} 次与点选不一致${t.persistent.includes(m) ? '（最近 5 次均出现）' : ''}</td></tr>`).join('');
    w.document.write(`<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8">
      <title>星语乐园 · 家庭听检观察卡</title>
      <style>body{font-family:'PingFang SC','Microsoft YaHei',sans-serif;padding:32px;color:#333}
      table{border-collapse:collapse;margin:14px 0}td{border:1px solid #999}
      .warn{color:#C43B52;font-weight:bold}</style></head><body>
      <h2 style="text-align:center">📋 星语乐园 · 家庭听检观察卡</h2>
      <p>儿童：${escapeHtml(Store.profileName())} · 打印日期：${Store.todayKey()} · 近 30 天听检 ${t.checkDays} 天</p>
      <table>${rows || '<tr><td>没有点选不一致的条目</td></tr>'}</table>
      ${t.persistent.length ? `<p class="warn">最近 5 次家庭听检中，「${escapeHtml(t.persistent.join('、'))}」的播放音都与点选不一致。如有疑问，可与听力专业人员讨论这份记录。</p>` : ''}
      <p style="color:#888;font-size:13px">本卡仅整理家庭听检记录，供听力专业人员参考，不用于诊断或判断设备状态。</p>
      </body></html>`);
    w.document.close();
    w.focus();
    setTimeout(() => { try { w.print(); } catch (e) {} }, 400);
  }

  function fmtMin(sec) {
    if (!sec || sec < 30) return '0 分钟';
    return Math.round(sec / 60) + ' 分钟';
  }

  const MOODS = [
    { v: 5, e: '😀' }, { v: 4, e: '🙂' }, { v: 3, e: '😐' }, { v: 2, e: '😣' }, { v: 1, e: '😢' },
  ];

  const PRACTICE_LABELS = new Map([
    ['ling', '每日听检'], ['game', '听辨游戏'], ['say', '发音跟读'],
    ['word', '学词'], ['sign', '学手语'], ['mpt', '长音挑战'],
  ]);

  function practiceRecordsHTML(daily, now = new Date()) {
    const snapshots = [];
    for (let ago = 0; ago < 7; ago++) {
      const day = new Date(now);
      day.setDate(now.getDate() - ago);
      const date = Store.dateKey(day);
      const data = daily[date];
      const entries = data && Array.isArray(data.trace) ? data.trace : [];
      for (const [index, entry] of entries.entries()) {
        if (!entry || !PRACTICE_LABELS.has(entry.k) || !Number.isFinite(entry.t)) continue;
        const at = new Date(entry.t);
        if (!Number.isFinite(at.getTime())) continue;
        snapshots.push({ date, at, ago, entry, index });
      }
    }
    // 同一毫秒写入的记录，按原日志的追加顺序，最新条目优先。
    snapshots.sort((a, b) => b.date.localeCompare(a.date) || b.at - a.at || b.index - a.index);
    return snapshots.slice(0, 8).map(({ date, at, ago, entry }) => {
      const hour = String(at.getHours()).padStart(2, '0');
      const minute = String(at.getMinutes()).padStart(2, '0');
      const dayLabel = ago === 0 ? '今天' : ago === 1 ? '昨天' : date;
      return `<li class="practice-record-row">
        <time datetime="${at.toISOString()}">${dayLabel} ${hour}:${minute}</time>
        <span><strong>${PRACTICE_LABELS.get(entry.k)}</strong>
          ${typeof entry.d === 'string' && entry.d ? ' · ' + escapeHtml(entry.d) : ''}</span>
      </li>`;
    }).join('');
  }

  function render(root) {
    const d = Store.data;
    const practiceRows = practiceRecordsHTML(d.daily);
    const today = d.daily[Store.todayKey()] || { stars: 0, sec: {} };
    const totalTodaySec = MODULE_META.reduce((s, m) => s + (today.sec[m.id] || 0), 0);
    const lt = Store.lingToday();
    const curMood = Store.getMood();
    const curNote = Store.getNote();
    const weekMin = Store.weekMinutes();
    const goal = Store.data.settings.weeklyGoal || 60;
    const devDoneIds = Store.devDone();
    const devAll = Store.devAllDone();

    /* 语言清晰度自评区块 */
    const capHtml = (() => {
      const levels = Store.capLevels;
      const last = Store.capLast();
      const canRate = Store.canRateCap();
      const rateArea = canRate
        ? levels.map((desc, i) => `
            <button class="cap-opt" data-cap="${i + 1}">
              <span class="cap-num">${i + 1}</span>
              <span class="cap-desc">${desc}</span>
            </button>`).join('')
        : `<div class="muted small">已在 7 天内评过，下周再来～</div>`;
      return `
        ${last ? `<div class="cap-last">最近评分：<b>${last.score} / 5</b>（${last.date}）· 共 ${Store.data.module.speak.capLog.length} 次记录</div>` : '<div class="cap-last muted">还没有记录，请家长听孩子说几句话后选择最符合的一档：</div>'}
        <div class="cap-list">${rateArea}</div>`;
    })();

    /* 发音进度地图：课程 + 声母星级矩阵 */
    const pmapHtml = (() => {
      const map = window.SPEAK_MAP;
      if (!map) return '<div class="muted small">地图加载中，重新进入本页即可</div>';
      const best = d.module.speak.best || {};
      const cell = (label, st, tip) => `<span class="pmap-cell s${st}" title="${tip}">${label}</span>`;
      const lessons = map.lessons.map((l, li) => `
        <div class="pmap-row">
          <div class="pmap-lesson">${l.icon} ${l.name}</div>
          <div class="pmap-cells">${l.items.map((w, ii) => cell(w.slice(0, 2), best[li + '-' + ii] || 0, w)).join('')}</div>
        </div>`).join('');
      const groups = map.consonants.map(g => `
        <div class="pmap-row">
          <div class="pmap-lesson">🔤 ${g.group.split(' · ')[1] || g.group}</div>
          <div class="pmap-cells">${g.list.map(o => {
            const it = typeof o === 'string' ? { c: o, n: 5 } : o;   // 兼容旧数据结构
            const mn = Math.min(...Array.from({ length: it.n }, (_, i) => best['c-' + it.c + '-' + i] || 0));
            return cell(it.c, mn, '声母 ' + it.c);
          }).join('')}</div>
        </div>`).join('');
      const finals = (map.finals || []).map(g => `
        <div class="pmap-row">
          <div class="pmap-lesson">🎼 ${g.group.split(' · ')[1] || g.group}</div>
          <div class="pmap-cells">${g.list.map(o => {
            const it = typeof o === 'string' ? { c: o, n: 5 } : o;
            const mn = Math.min(...Array.from({ length: it.n }, (_, i) => best['f-' + it.c + '-' + i] || 0));
            return cell(it.c, mn, '韵母 ' + it.c);
          }).join('')}</div>
        </div>`).join('');
      return lessons + `<div class="pmap-divider"></div>` + groups + `<div class="pmap-divider"></div>` + finals;
    })();

    /* 最近长音记录 */
    const mptRows = (() => {
      const mpt = (d.module.voice.mpt || []).slice(-7).reverse();
      const best = Store.mptBest() || 1;
      return mpt.map(r => `
        <div class="plan-row">
          <span class="plan-text">${r.date} 拉了 ${r.sec.toFixed(1)} 秒</span>
          <div class="meter" style="flex:1;max-width:160px"><i style="width:${Math.min(100, r.sec / best * 100)}%"></i></div>
          ${r.sec >= best ? '<span>🏅</span>' : ''}
        </div>`).join('');
    })();

    /* 最近 7 天听检记录 */
    const lingRows = (() => {
      const rows = [];
      for (let i = 6; i >= 0; i--) {
        const dt = new Date(); dt.setDate(dt.getDate() - i);
        const k = Store.dateKey(dt);
        const rec = d.module.ling.history[k];
        if (!rec) continue;
        const mark = rec.score >= rec.total ? '✅' : rec.score >= rec.total - 1 ? '🟡' : '🔴';
        rows.push(`<div class="plan-row"><span>${mark}</span><span class="plan-text">${i === 0 ? '今天' : (dt.getMonth() + 1) + '/' + dt.getDate()} 点选一致 ${rec.score}/${rec.total}</span>${rec.missed && rec.missed.length ? `<span class="muted small">播放音不一致：${escapeHtml(rec.missed.join('、'))}</span>` : '<span class="muted small">全对</span>'}</div>`);
      }
      return rows.join('');
    })();

    /* 徽章墙 */
    const badges = Store.achievements.map(a => `
      <div class="badge ${d.achievements[a.id] ? 'won' : 'locked'}" title="${a.desc}">
        <span class="badge-ic">${d.achievements[a.id] ? a.icon : '🔒'}</span>
        <span class="badge-name">${a.name}</span>
      </div>`).join('');

    /* 成长大事记：徽章解锁 + 各项第一次，按时间排列 */
    const timeline = (() => {
      const items = [];
      Object.entries(d.achievements).forEach(([id, date]) => {
        const a = Store.achievements.find(x => x.id === id);
        if (a) items.push({ date, icon: a.icon, title: '解锁徽章「' + a.name + '」', sub: a.desc });
      });
      const lingKeys = Object.keys(d.module.ling.history).sort();
      if (lingKeys.length) items.push({ date: lingKeys[0], icon: '📋', title: '第一次每日听检', sub: '林氏六音 · 守护小耳朵的开始' });
      const mpt = d.module.voice.mpt || [];
      if (mpt.length) items.push({ date: mpt[0].date, icon: '🚀', title: '第一次长音挑战', sub: '坚持了 ' + mpt[0].sec.toFixed(1) + ' 秒' });
      const capLog = d.module.speak.capLog || [];
      if (capLog.length) items.push({ date: capLog[0].date, icon: '🎤', title: '第一次语言清晰度自评', sub: '评分 ' + capLog[0].score + '/5' });
      const devKeys = Object.keys(d.devCheck || {}).sort();
      if (devKeys.length) items.push({ date: devKeys[0], icon: '🔧', title: '第一次助听设备晨检', sub: '每天 1 分钟的好习惯' });
      return items.sort((a, b) => a.date < b.date ? 1 : -1).slice(0, 12); // 最新在前，最多 12 条
    })();

    /* 每日计划 */
    const doneMap = Store.planDoneMap();
    const planHtml = d.plan.map(p => `
      <div class="plan-row">
        <button class="plan-check ${doneMap[p.id] ? 'on' : ''}" data-pid="${p.id}">${doneMap[p.id] ? '✅' : '⬜'}</button>
        <span class="plan-text">${p.icon} ${escapeHtml(p.text)}</span>
        ${p.id.startsWith('c') ? `<button class="plan-del" data-del="${p.id}">✕</button>` : ''}
      </div>`).join('');

    /* 家长指南 */
    const guide = PARENT_GUIDE.map((g, i) => `
      <details class="guide-item">
        <summary>❓ ${g.q}</summary>
        <div class="guide-ans">${g.a}</div>
      </details>`).join('');

    root.innerHTML = `
      ${Store.needExportRemind() ? `
      <div class="hint-bar backup-hint">
        💾 训练数据只保存在这台设备上，建议<b>每周导出备份</b>一次（页面底部"数据管理"），
        换设备或清浏览器缓存前一定要先导出！
      </div>` : ''}
      <section class="panel mini-panel practice-records" aria-labelledby="practice-records-title">
        <h2 id="practice-records-title" tabindex="-1">最近练习记录</h2>
        <p>当前档案 · 近 7 天内最近 8 条。仅记录练习，不用于诊断或评估。</p>
        ${practiceRows ? `<ul class="practice-record-list">${practiceRows}</ul>` : '<p>近 7 天还没有练习记录。</p>'}
      </section>
      <div class="stat-row">
        <div class="stat-chip"><span class="stat-num">${today.stars}</span><span class="stat-label">今日星星</span></div>
        <div class="stat-chip"><span class="stat-num">${fmtMin(totalTodaySec)}</span><span class="stat-label">今日训练</span></div>
        <div class="stat-chip"><span class="stat-num">${Store.streak()}</span><span class="stat-label">连续打卡</span></div>
      </div>

      ${UI.sectionTitle('📆', '今日训练时长')}
      <div class="panel mini-panel">
        <div class="min-grid">
          ${MODULE_META.map(m => `
            <div class="min-chip">
              <span class="mc-icon">${m.icon}</span>
              <span class="min-name">${m.name}</span>
              <b class="min-val">${fmtMin(today.sec[m.id])}</b>
            </div>`).join('')}
        </div>
      </div>

      ${UI.sectionTitle('📋', '每日听检记录（林氏六音）', lt ? '' : '<button class="link-btn" id="go-ling">现在去做 →</button>')}
      <div class="panel mini-panel">
        ${lingRows || '<div class="muted small">还没有听检记录，做第一次听检吧！</div>'}
        <div class="muted small" style="margin-top:8px">连续听检 <b>${Store.lingStreak()}</b> 天</div>
        <canvas id="ling-chart" width="640" height="150" style="width:100%;margin-top:10px"></canvas>
        <div class="muted small" style="margin-top:6px">📈 近 14 天家庭听检记录（供听力专业人员参考）</div>
      </div>

      ${fittingCardHtml()}

      ${UI.sectionTitle('🔧', '助听设备晨检', `<span class="muted small">连续 ${Store.devStreak()} 天</span>`)}
      <div class="panel mini-panel">
        <div class="dev-list">
          ${Store.devItems.map(it => `
            <button class="dev-item ${devDoneIds.includes(it.id) ? 'on' : ''}" data-dev="${it.id}">
              <span class="dv-ic">${it.icon}</span>
              <span class="dv-tx">${it.text}</span>
              <span class="dv-check">${devDoneIds.includes(it.id) ? '✅' : '⬜'}</span>
            </button>`).join('')}
        </div>
        ${devAll
          ? '<div class="dev-done-line">🎉 今天晨检完成，设备状态良好！全天听得更清楚</div>'
          : '<div class="muted small" style="margin-top:8px">每天戴设备前花 1 分钟逐项检查；全部打勾可领 1 颗星 ⭐</div>'}
      </div>

      ${(() => {
        const cd = Store.careDue();
        const row = (kind, icon, name, hint, st) => `
          <div class="care-row ${st.due ? 'care-due' : ''}">
            <span class="dv-ic">${icon}</span>
            <div class="care-info">
              <div class="care-name">${name} <span class="muted small">（${hint}）</span>
                <button class="link-btn" data-care-cfg="${kind}" title="调整提醒周期（需家长验证）">⚙️ 周期 ${st.cycle} 天</button></div>
              <div class="care-status ${st.due ? 'bad' : ''}">${
                st.never ? '还没有记录——点右边开始跟踪吧'
                : st.days === 0 ? '✅ 今天已完成'
                : st.due ? `⚠️ 已 ${st.days} 天，超过 ${st.cycle} 天周期，该做啦！`
                : `距下次约 ${st.cycle - st.days} 天（上次 ${st.days} 天前）`
              }</div>
            </div>
            <button class="btn btn-sm ${st.due || st.never ? 'btn-primary' : 'btn-ghost'}" data-care="${kind}">打卡</button>
          </div>`;
        return `${UI.sectionTitle('🧴', '设备保养周期（干燥 / 电池）')}
        <div class="panel mini-panel">
          ${row('dry', '🌞', '干燥除湿', '电子干燥盒，建议 3 天一次', cd.dry)}
          ${row('battery', '🔋', '电池更换', '锌空电池约 7~14 天，按实际调整', cd.battery)}
          <div class="muted small" style="margin-top:8px">潮湿和低电是音量变小、失真的最常见原因；到期会自动在首页提醒 💡 点「⚙️ 周期」可自定义（需家长验证）</div>
        </div>`;
      })()}

      ${UI.sectionTitle('🎯', '本周训练目标', `<span class="link-btn" id="goal-cycle">换目标</span>`)}
      <div class="panel mini-panel">
        <div class="goal-line">
          <span class="goal-num">${weekMin}</span>
          <span class="goal-sep">/</span>
          <span class="goal-total">${goal} 分钟</span>
          <span class="goal-flag">${weekMin >= goal ? '🎉 已达成！' : `还差 ${goal - weekMin} 分钟`}</span>
        </div>
        <div class="level-bar goal-bar"><i style="width:${Math.min(100, Math.round(weekMin / goal * 100))}%"></i></div>
        <div class="muted small" style="margin-top:6px">建议节奏：每天 10~20 分钟，多次短时效果更好</div>
      </div>

      ${UI.sectionTitle('🚀', '最长声时（长音）记录')}
      <div class="panel mini-panel">
        ${mptRows || '<div class="muted small">还没有记录，去声音魔法屋的「长音挑战」试一次吧！</div>'}
        <canvas id="mpt-chart" width="640" height="140" style="width:100%;margin-top:10px"></canvas>
        <div class="muted small" style="margin-top:8px">💡 最长声时（MPT）＝一次持续发"啊——"的秒数，是言语康复的常用观察指标（学龄前儿童通常可达 5 秒以上）。数值仅供家庭参考，不作为诊断依据。</div>
      </div>

      ${UI.sectionTitle('📈', '学习成长曲线')}
      <div class="panel mini-panel">
        <canvas id="grow-chart" width="640" height="200"></canvas>
        <div class="grow-legend">🔵 发音 · 🟢 词汇 · 🟠 手语（累计学会数量，最近 14 天）</div>
      </div>

      ${UI.sectionTitle('📊', '最近 7 天训练（分钟）')}
      <div class="panel mini-panel"><canvas id="week-chart" width="640" height="240"></canvas></div>

      ${UI.sectionTitle('🔥', '近 4 周打卡')}
      <div class="panel mini-panel"><div class="heatmap" id="heatmap"></div>
        <div class="heat-legend">颜色越深 = 当天星星越多</div>
      </div>

      ${(() => {
        const cal = calendarHtml();
        return `
      ${UI.sectionTitle('📅', '训练日历 · ' + cal.title, `
        <span class="link-btn" id="cal-prev">← 上月</span>
        ${cal.canNext ? '<span class="link-btn" id="cal-next">下月 →</span>' : ''}`)}
      <div class="panel mini-panel">
        <div class="cal-grid">
          <span class="cal-wd">一</span><span class="cal-wd">二</span><span class="cal-wd">三</span><span class="cal-wd">四</span><span class="cal-wd">五</span><span class="cal-wd">六</span><span class="cal-wd">日</span>
          ${cal.cells}
        </div>
        <div class="muted small" style="margin-top:8px">${cal.stats} · 点某一天看当日详情</div>
      </div>`;
      })()}

      ${UI.sectionTitle('📋', '每日康复计划', '<button class="link-btn" id="plan-add">＋ 添加</button>')}
      <div class="panel mini-panel">
        ${planHtml || '<div class="muted small">暂无计划</div>'}
      </div>

      ${UI.sectionTitle('🏅', '徽章墙（' + Object.keys(d.achievements).length + ' / ' + Store.achievements.length + '）')}
      <div class="panel mini-panel"><div class="badge-row wrap">${badges}</div></div>

      ${timeline.length ? `
      ${UI.sectionTitle('🏆', '成长大事记')}
      <div class="panel mini-panel">
        <div class="timeline">
          ${timeline.map(t => `
            <div class="tl-row">
              <span class="tl-icon">${t.icon}</span>
              <span class="tl-body">
                <span class="tl-title">${t.title}</span>
                <span class="tl-sub">${t.sub}</span>
              </span>
              <span class="tl-date">${t.date}</span>
            </div>`).join('')}
        </div>
      </div>` : ''}

      ${UI.sectionTitle('🎧', '助听设备保养提醒', '<button class="link-btn" id="tip-next">换一条</button>')}
      <div class="panel mini-panel device-tip">${DEVICE_TIPS[tipIdx % DEVICE_TIPS.length]}</div>

      ${UI.sectionTitle('👨‍👩‍👧', '家长指南')}
      <div class="guide">${guide}</div>

      ${UI.sectionTitle('🗺️', '发音进度地图', '<span class="muted small">灰=未练 · 黄=1星 · 橙=2星 · 绿=3星</span>')}
      <div class="panel mini-panel">
        ${pmapHtml}
      </div>

      ${UI.sectionTitle('📔', '观察日记')}
      <div class="panel mini-panel">
        <div class="diary-mood">
          <span class="pool-tag">今天的心情：</span>
          ${MOODS.map(m => `<button class="mood-opt ${curMood === m.v ? 'on' : ''}" data-mood="${m.v}">${m.e}</button>`).join('')}
        </div>
        <textarea id="note-input" class="input note-input" maxlength="200" placeholder="家长记录：今天训练的配合度、设备情况、有趣的小事…">${escapeHtml(curNote)}</textarea>
        <div style="text-align:right;margin-top:8px">
          <button class="btn btn-primary btn-sm" id="note-save">保存日记</button>
        </div>
      </div>

      ${UI.sectionTitle('🎤', '语言清晰度自评', '<span class="muted small">每 7 天评一次 · 仅供家庭参考</span>')}
      <div class="panel mini-panel">
        ${capHtml}
      </div>

      ${UI.sectionTitle('📄', '康复周报')}
      <div class="panel mini-panel">
        <div class="muted small" style="margin-bottom:8px">生成最近 7 天的训练摘要，${REPORT_PRIVACY_NOTE}。可复制、下载或打印。</div>
        <button class="btn btn-primary" id="btn-report">📝 生成周报</button>
      </div>

      ${UI.sectionTitle('⚙️', '数据管理')}
      <div class="panel mini-panel data-panel">
        <p id="backup-privacy-note" class="muted small" style="flex-basis:100%;margin:0">JSON 用于备份和恢复，可能包含姓名、日记和沟通原句。要分享训练摘要，请用上方「康复周报」。</p>
        <button class="btn btn-ghost" id="btn-export" aria-describedby="backup-privacy-note">📤 下载本档案 JSON</button>
        <button class="btn btn-ghost" id="btn-export-all" aria-describedby="backup-privacy-note">📦 备份全部档案 JSON</button>
        <button class="btn btn-ghost" id="btn-import">📥 导入 JSON 备份</button>
        <input type="file" id="import-file" accept=".json,application/json" style="display:none">
        <button class="btn btn-danger-ghost" id="btn-reset">🗑 清空全部数据</button>
      </div>

      <div class="footer-note">
        ⚕️ 本软件为家庭康复<b>辅助</b>工具，不能替代专业言语康复治疗。<br>
        记录保存在本机浏览器。分享前请确认接收人；JSON 导出和备份可能包含个人记录，请妥善保管。
      </div>`;

    drawWeekChart(root.querySelector('#week-chart'));
    drawHeatmap(root.querySelector('#heatmap'));
    drawMptChart(root.querySelector('#mpt-chart'));
    drawGrowChart(root.querySelector('#grow-chart'));
    drawLingChart(root.querySelector('#ling-chart'));

    root.querySelectorAll('.plan-check').forEach(b =>
      b.addEventListener('click', () => {
        const on = Store.togglePlan(b.dataset.pid);
        b.classList.toggle('on', on);
        b.textContent = on ? '✅' : '⬜';
        if (on) { UI.vibrate(40); UI.confetti(14); }
      }));
    root.querySelectorAll('.plan-del').forEach(b =>
      b.addEventListener('click', () => { Store.removePlan(b.dataset.del); render(root); }));
    root.querySelector('#plan-add').addEventListener('click', () => {
      const box = UI.modal({
        title: '添加计划',
        body: `<input id="plan-input" class="input" maxlength="30" placeholder="例如：午饭后练习 10 分钟口型">`,
        actions: [
          { label: '取消' },
          { label: '添加', primary: true, onClick: close => {
            const i = document.getElementById('plan-input');
            if (i && i.value.trim()) { Store.addPlan(i.value); close(); render(root); } else close();
          } },
        ],
      });
      setTimeout(() => { const i = document.getElementById('plan-input'); if (i) i.focus(); }, 60);
      box.root.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          const i = document.getElementById('plan-input');
          if (i && i.value.trim()) { Store.addPlan(i.value); box.close(); render(root); }
        }
      });
    });
    const goLing = root.querySelector('#go-ling');
    if (goLing) goLing.addEventListener('click', () => App.navigate('listen'));
    const printFit = root.querySelector('#print-fitting');
    if (printFit) printFit.addEventListener('click', printFittingCard);

    /* 训练日历：翻月 + 点日摘要 */
    const calPrev = root.querySelector('#cal-prev');
    if (calPrev) calPrev.addEventListener('click', () => {
      calYM.m--; if (calYM.m < 0) { calYM.m = 11; calYM.y--; }
      render(root);
    });
    const calNext = root.querySelector('#cal-next');
    if (calNext) calNext.addEventListener('click', () => {
      calYM.m++; if (calYM.m > 11) { calYM.m = 0; calYM.y++; }
      render(root);
    });
    root.querySelectorAll('[data-cal]').forEach(c =>
      c.addEventListener('click', () => openDaySummary(c.dataset.cal)));
    root.querySelector('#tip-next').addEventListener('click', () => { tipIdx++; render(root); });

    /* 助听设备晨检 */
    root.querySelectorAll('.dev-item').forEach(b =>
      b.addEventListener('click', () => {
        const r = Store.toggleDev(b.dataset.dev);
        const got = r.all ? Store.giveDevStar() : false;
        if (got) { UI.confetti(20); UI.toast('晨检全部完成，+1 ⭐', '🔧'); }
        UI.vibrate(30);
        render(root);
      }));

    /* 设备保养周期打卡（干燥/电池） */
    root.querySelectorAll('[data-care]').forEach(b =>
      b.addEventListener('click', () => {
        Store.careTick(b.dataset.care);
        Snd.ding(true);
        UI.vibrate(40);
        UI.toast(b.dataset.care === 'dry' ? '干燥除湿已记录 🌞' : '电池更换已记录 🔋', '🔧');
        render(root);
      }));

    /* 保养周期自定义（家长验证门 → 快捷档 → 立即重算生效） */
    root.querySelectorAll('[data-care-cfg]').forEach(b =>
      b.addEventListener('click', () => {
        const kind = b.dataset.careCfg;
        UI.parentGate().then(ok => {
          if (!ok) return;
          const opts = kind === 'dry' ? [3, 5, 7] : [7, 10, 14];
          const cur = Store.careDue()[kind].cycle;
          const md = UI.modal({
            title: (kind === 'dry' ? '🌞 干燥除湿' : '🔋 电池更换') + ' · 提醒周期',
            body: `
              <div class="care-cfg-row">
                ${opts.map(d => `<button class="chip ${d === cur ? 'active' : ''}" data-cycle="${d}">${d} 天一次</button>`).join('')}
              </div>
              <p class="muted small" style="margin-top:10px">按设备说明书或验配师的建议选择；修改立即生效，到期提醒会自动更新。</p>`,
            actions: [{ label: '完成', primary: true, onClick: close => { close(); render(root); } }],
          });
          md.root.querySelectorAll('[data-cycle]').forEach(c =>
            c.addEventListener('click', () => {
              Store.careSetCycle(kind, +c.dataset.cycle);
              md.root.querySelectorAll('[data-cycle]').forEach(x => x.classList.toggle('active', x === c));
              UI.toast('提醒周期已改为 ' + c.dataset.cycle + ' 天一次', '🔧');
            }));
        });
      }));

    /* 每周目标切换（60/90/120 循环） */
    root.querySelector('#goal-cycle').addEventListener('click', () => {
      const opts = [60, 90, 120];
      Store.data.settings.weeklyGoal = opts[(opts.indexOf(goal) + 1) % 3];
      Store.save();
      render(root);
    });

    /* 清晰度自评 */
    root.querySelectorAll('.cap-opt').forEach(b =>
      b.addEventListener('click', async () => {
        const score = +b.dataset.cap;
        Store.addCap(score);
        Snd.ding(true);
        UI.toast('已记录清晰度评分 ' + score + '/5', '🎤');
        render(root);
      }));

    /* 观察日记 */
    root.querySelectorAll('.mood-opt').forEach(b =>
      b.addEventListener('click', () => {
        Store.setMood(+b.dataset.mood);
        root.querySelectorAll('.mood-opt').forEach(x => x.classList.toggle('on', x === b));
        UI.vibrate(40);
      }));
    root.querySelector('#note-save').addEventListener('click', () => {
      Store.setNote(root.querySelector('#note-input').value);
      if (Store.flushPendingSave() === 'saved') UI.toast('日记已保存', '📔');
      else if (Store.hasUnsavedEdits()) {
        const status = document.getElementById('profile-save-status');
        status?.focus({ preventScroll: true });
        status?.scrollIntoView({ block: 'center', behavior: 'instant' });
        UI.toast('日记未保存，可下载本页草稿', '⚠️');
      }
      else UI.toast('日记未保存；当前档案正在刷新', '⚠️');
    });

    /* 康复周报 */
    const reportTrigger = root.querySelector('#btn-report');
    reportTrigger.addEventListener('click', () => {
      const text = buildWeeklyReport();
      const app = document.getElementById('app');
      const wasInert = app.hasAttribute('inert');
      const { root: overlay, close } = UI.modal({
        title: '📄 康复周报（最近 7 天）',
        body: '<div class="report-box" role="region" aria-label="周报摘要" tabindex="0"></div>',
        actions: [
          { label: '复制文字', onClick: () => {
            copyText(text).then(ok => UI.toast(ok ? '已复制周报摘要' : '复制失败，请手动选择文字', ok ? '📋' : '⚠️'));
          } },
          { label: '🖼 保存 PNG', onClick: saveReportImage },
          { label: '📤 分享 PNG', onClick: shareReportImage },
          { label: '下载 .txt', onClick: () => downloadText('星语乐园-康复周报-' + Store.todayKey() + '.txt', text) },
          { label: '🖨 打印', onClick: () => printReport(text) },
          { label: '关闭', primary: true },
        ],
        onClose: () => {
          window.removeEventListener('hashchange', close);
          if (!wasInert) app.removeAttribute('inert');
          if (reportTrigger.isConnected) reportTrigger.focus({ preventScroll: true });
        },
      });
      const dialog = overlay.querySelector('.ui-modal');
      const heading = dialog.querySelector('.ui-modal-title');
      const content = dialog.querySelector('.report-box');
      const actions = dialog.querySelectorAll('.ui-modal-actions button');
      const last = actions[actions.length - 1];
      content.textContent = text;
      heading.id = 'weekly-report-title';
      heading.tabIndex = -1;
      dialog.setAttribute('role', 'dialog');
      dialog.setAttribute('aria-modal', 'true');
      dialog.setAttribute('aria-labelledby', heading.id);
      app.setAttribute('inert', '');
      heading.focus({ preventScroll: true });
      dialog.addEventListener('keydown', e => {
        if (e.key === 'Escape') { e.preventDefault(); close(); return; }
        if (e.key !== 'Tab') return;
        const focused = document.activeElement;
        if (focused === heading || (e.shiftKey && focused === content) || (!e.shiftKey && focused === last)) {
          e.preventDefault();
          (e.shiftKey ? last : content).focus();
        }
      });
      window.addEventListener('hashchange', close, { once: true });
    });

    /* 导入数据（需家长验证） */
    const fileInput = root.querySelector('#import-file');
    const importButton = root.querySelector('#btn-import');
    importButton.addEventListener('click', async () => {
      const ok = await UI.parentGate(options => UI.keyboardModal(options, {
        titleId: 'backup-gate-title', opener: importButton, cancelIndex: 0,
      }));
      if (!ok) return;
      fileInput.click();
    });
    fileInput.addEventListener('change', () => {
      const f = fileInput.files && fileInput.files[0];
      if (!f) return;
      fileInput.value = ''; // 取消后可以重新选择同一份备份。
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const obj = JSON.parse(reader.result);
          /* 全量备份包：选择恢复整个包或其中某个档案 */
          if (obj.type === 'xingyu-full-backup') {
            const md = UI.keyboardModal({
              title: '📦 从全量备份恢复',
              body: `
                <div class="muted small" style="margin-bottom:8px">备份包含 ${obj.registry.length} 个档案（${escapeHtml(obj.exportedAt || '日期未知')}）。单个档案会导入为新副本，不会覆盖本机记录。整包覆盖需要单独确认。</div>
                <div class="profile-list">
                  ${obj.registry.map(p => `
                    <div class="profile-row">
                      <span class="pr-name">👤 ${escapeHtml(p.name)}${p.id === obj.activeId ? '（导出时使用中）' : ''}</span>
                      <button class="btn btn-sm btn-primary" data-restore="${escapeHtml(p.id)}">导入为新档案</button>
                    </div>`).join('')}
                </div>`,
              actions: [
                { label: '整包恢复（覆盖全部）', onClick: async close => {
                  const ok = await confirmRestore('整包恢复', '本机现有的<b>全部档案与数据</b>都会被备份内容覆盖（包括其他孩子的记录），确定继续吗？', '覆盖恢复', {
                    titleId: 'backup-overwrite-title', opener: md.root.querySelector('.ui-modal-actions button'),
                  });
                  if (!ok) return;
                  if (Store.importFullBackup(obj, 'all')) { close(); UI.toast('整包恢复成功，正在刷新…', '✅'); setTimeout(() => location.reload(), 800); }
                  else if (Store.hasUnsavedEdits()) UI.toast('本页改动未保存，请先下载草稿', '⚠️');
                  else UI.toast('恢复失败，请检查备份文件和浏览器存储空间', '⚠️');
                } },
                { label: '取消', primary: true },
              ],
            }, { titleId: 'backup-profile-list-title', opener: importButton, cancelIndex: 1 });
            md.root.querySelectorAll('[data-restore]').forEach(b =>
              b.addEventListener('click', () => {
                const target = b.dataset.restore;
                const imported = Store.importFullBackup(obj, 'one', target);
                if (imported) {
                  md.close();
                  UI.toast('已导入新档案「' + imported.name + '」，可在「设置 → 儿童档案」切换查看。', '📦');
                } else UI.toast('导入失败，本机现有档案未更改。', '⚠️');
              }));
            return;
          }
          /* 普通单档案记录：沿用原流程 */
          const ok = await confirmRestore('导入本档案备份', `导入会<b>覆盖当前档案「${escapeHtml(Store.profileName())}」</b>的训练和观察记录，不会改动其他档案。确定继续吗？`, '覆盖导入', {
            titleId: 'backup-single-overwrite-title', opener: importButton,
          });
          if (!ok) return;
          const result = Store.importData(obj);
          if (result === 'saved') {
            UI.toast('导入成功，正在刷新…', '✅');
            setTimeout(() => location.reload(), 800);
          } else if (result === 'invalid') UI.toast('文件格式不对，导入失败', '⚠️');
          else if (result === 'unsaved') UI.toast('本页改动未保存，请先下载草稿', '⚠️');
          else if (result === 'stale') UI.toast('当前档案已在别页更新，未导入。请重新打开档案后再试', '⚠️');
          else UI.toast('浏览器未能写入，未导入。请检查本机存储', '⚠️');
        } catch (e) {
          UI.toast('无法读取该文件', '⚠️');
        }
      };
      reader.readAsText(f, 'utf-8');
    });

    root.querySelector('#btn-export').addEventListener('click', () => {
      Store.flushPendingSave();
      if (Store.hasUnsavedEdits()) { UI.toast('请用上方按钮下载本页未保存的草稿', '⚠️'); return; }
      const blob = new Blob([Store.exportText()], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = '星语乐园-训练记录-' + Store.todayKey() + '.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      Store.markExported();
      UI.toast('已导出训练记录', '📤');
    });
    root.querySelector('#btn-export-all').addEventListener('click', async () => {
      const gateOk = await UI.parentGate();
      if (!gateOk) return;
      const pack = Store.exportAllProfiles();
      const blob = new Blob([JSON.stringify(pack)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = '星语乐园-全部档案备份-' + Store.todayKey() + '.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      Store.markExported();
      UI.toast(Store.hasUnsavedEdits() ? '已备份本机记录，未保存的草稿请单独下载' : `已备份全部 ${pack.registry.length} 个档案`, '📦');
    });
    root.querySelector('#btn-reset').addEventListener('click', async () => {
      const gate = await UI.parentGate();
      if (!gate) return;
      const ok = await UI.confirmDialog('清空全部数据', '星星、记录、计划都会被删除，且无法恢复。确定要清空吗？', '清空');
      if (!ok) return;
      const result = Store.resetAll();
      if (result === 'saved') { UI.toast('数据已清空', '🗑'); render(root); }
      else if (result === 'unsaved') UI.toast('本页改动未保存，请先下载草稿', '⚠️');
      else UI.toast('无法清空，本机记录未改动', '⚠️');
    });
  }

  function confirmRestore(title, text, label, focusOptions) {
    return UI.confirmDialog(title, text, label, options => UI.keyboardModal(options, {
      ...focusOptions, cancelIndex: 0, startOnCancel: true,
    }));
  }

  /* ---------- 康复周报 ---------- */
  const REPORT_PRIVACY_NOTE = '不含档案姓名、观察日记或沟通原句';
  const AAC_READOUT_SCOPE = '不含安静点卡或大字展示';
  function buildWeeklyReport() {
    const d = Store.data;
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const dt = new Date(); dt.setDate(dt.getDate() - i);
      days.push({ dt, k: Store.dateKey(dt), rec: d.daily[Store.dateKey(dt)] });
    }
    const modMin = id => Math.round(days.reduce((s, x) => s + ((x.rec && x.rec.sec && x.rec.sec[id]) || 0), 0) / 60);
    const starsWeek = days.reduce((s, x) => s + ((x.rec && x.rec.stars) || 0), 0);
    const lingDays = days.filter(x => d.module.ling.history[x.k]);
    const lingMiss = {};
    lingDays.forEach(x => (d.module.ling.history[x.k].missed || []).forEach(m => { lingMiss[m] = (lingMiss[m] || 0) + 1; }));
    const missSorted = Object.entries(lingMiss).sort((a, b) => b[1] - a[1]);

    const advice = [];
    if (lingDays.length < 7) advice.push('每日听检还未坚持满 7 天（本周 ' + lingDays.length + ' 天），建议每天起床后固定时间做一次');
    if (missSorted.length) advice.push('本周较常与点选不一致的播放音：' + missSorted.slice(0, 2).map(x => x[0] + '（' + x[1] + '次）').join('、'));
    const lingTrend = Store.lingMissTrend();
    if (lingTrend.persistent.length) advice.push('最近 5 次家庭听检中，「' + lingTrend.persistent.join('、') + '」的播放音都与点选不一致。如有疑问，可把「家庭听检观察卡」带给听力专业人员。');
    const weak = Store.speakWeakKeys();
    if (weak.length) advice.push('有 ' + weak.length + ' 个发音练习未达到 2 星，可在"我会说话-重点练习"中巩固');
    if (modMin('speak') < 10) advice.push('本周发音跟读不足 10 分钟，构音训练建议每天 5~10 分钟、多次短时');

    const L = [];
    L.push('【星语乐园 · 康复周报】' + days[0].k + ' ~ ' + days[6].k);
    L.push('分享摘要 · ' + REPORT_PRIVACY_NOTE);
    L.push('');
    // 训练量环比（与前 7 天比）
    const weekMin = MODULE_META.reduce((s, m) => s + modMin(m.id), 0);
    let prevMin = 0;
    for (let i = 13; i >= 7; i--) {
      const dt = new Date(); dt.setDate(dt.getDate() - i);
      const rec = d.daily[Store.dateKey(dt)];
      if (rec && rec.sec) prevMin += Object.values(rec.sec).reduce((s, x) => s + x, 0) / 60;
    }
    prevMin = Math.round(prevMin);
    const wow = prevMin > 0 ? `（较前一周 ${weekMin >= prevMin ? '+' : ''}${Math.round((weekMin - prevMin) / prevMin * 100)}%）` : '';
    L.push('■ 打卡：连续训练 ' + Store.streak() + ' 天；本周星星 +' + starsWeek + '（累计 ' + d.totalStars + '）');
    L.push('■ 训练时长：本周 ' + weekMin + ' 分钟' + wow);
    L.push('■ 分项（分钟）：' + MODULE_META.map(m => m.name.replace('小小听力家', '听辨') + ' ' + modMin(m.id)).join(' / '));
    L.push('■ 每日听检：本周完成 ' + lingDays.length + '/7 天'
      + (lingDays.length ? '；逐日：' + days.map(x => {
          const r = d.module.ling.history[x.k];
          return r ? r.score + '/' + r.total : '未做';
        }).join('、') : ''));
    if (missSorted.length) L.push('■ 点选不一致的播放音：' + missSorted.map(x => x[0] + '×' + x[1]).join('、'));
    const GAME_NAMES = { detect: '有没有声音', high: '高还是低', loud: '大还是小', len: '长还是短', where: '声音在哪边', first: '首音辨听', pair: '最小对立对', animal: '是谁的声音', count: '听声数数', follow: '听指令', memory: '听觉记忆', span: '记忆广度', odd: '哪个不是一类', riddle: '听谜语', closure: '听觉闭合', keyword: '关键词捕捉' };
    const gEntries = Object.entries(d.module.listen.games || {});
    const gText = gEntries.length
      ? '；分项：' + gEntries.map(([id, it]) => (GAME_NAMES[id] || id) + ' ' + it.correct + '题').join('、')
      : '';
    L.push('■ 听辨游戏：累计答对 ' + d.module.listen.correct + ' 题' + gText);
    /* 噪声梯度对比：安静 vs 低/中/高噪声下的表现 */
    const byN = d.module.listen.byNoise || {};
    const nPct = g => (g && g.plays) ? Math.round(g.correct / (g.plays * 10) * 100) : 0;
    const NL = { 1: '低', 2: '中', 3: '高' };
    const playedNoise = [1, 2, 3].filter(i => byN[i] && byN[i].plays);
    if ((byN[0] && byN[0].plays) || playedNoise.length) {
      const parts = [];
      if (byN[0] && byN[0].plays) parts.push(`安静 ${byN[0].plays}局 ${nPct(byN[0])}%`);
      playedNoise.forEach(i => parts.push(`${NL[i]}噪 ${byN[i].plays}局 ${nPct(byN[i])}%`));
      L.push('■ 噪声梯度：' + parts.join(' / '));
      // 进阶建议
      const adv = (() => {
        const a = byN[0];
        if (a && a.plays && nPct(a) >= 85) {
          if (!playedNoise.length) return `安静环境正确率 ${nPct(a)}%，建议开启「低」档噪声训练`;
          const top = Math.max(...playedNoise);
          if (nPct(byN[top]) >= 85) return top < 3
            ? `「${NL[top]}」档噪声下正确率 ${nPct(byN[top])}%，可挑战「${NL[top + 1]}」档`
            : `嘈杂教室（高档）下仍有 ${nPct(byN[3])}%，真实环境听觉表现很好`;
          return `「${NL[top]}」档噪声下正确率 ${nPct(byN[top])}%，先在此档巩固再进阶`;
        }
        if (a && a.plays) return `安静环境正确率 ${nPct(a)}%，继续在安静环境打牢基础`;
        return '尚未在安静环境测试，建议先关掉噪声做几局';
      })();
      advice.push(adv);
    }
    /* 嗓音训练板块：13 大挑战通关统计 + MPT 最长声时趋势与建议（第七十九轮） */
    const VG_NAMES = { pitchGames: '音高小飞机', volGames: '音量遥控器', holdGames: '长短音模仿', gradeGames: '声音大小分级' };
    const vg = d.module.voice || {};
    const vgEntries = Object.entries(VG_NAMES).filter(([k]) => vg[k]);
    const vgTotal = vgEntries.reduce((s, [k]) => s + vg[k], 0);
    const mptAllV = vg.mpt || [];
    const weekKeySet = new Set(days.map(x => x.k));
    const mptWeek = mptAllV.filter(r => weekKeySet.has(r.date));
    const mptWeekBest = mptWeek.length ? Math.max(...mptWeek.map(r => r.sec)) : 0;
    const mptBestV = Store.mptBest();
    L.push('■ 嗓音训练：挑战通关累计 ' + vgTotal + ' 次'
      + (vgEntries.length ? '（' + vgEntries.map(([k, n]) => n + '×' + vg[k]).join('、') + '）' : '')
      + (mptBestV
        ? '；MPT 最长声时：本周最佳 ' + (mptWeekBest ? mptWeekBest.toFixed(1) + ' 秒' : '未测')
          + '、历史最佳 ' + mptBestV.toFixed(1) + ' 秒（最近 ' + mptAllV.slice(-3).map(r => r.sec.toFixed(1) + '″').join('、') + '）'
        : ''));
    if (mptWeekBest || mptBestV) {
      const ref = mptWeekBest || mptBestV;
      if (ref < 3) advice.push('最长声时 ' + ref.toFixed(1) + ' 秒偏短：每天玩 2~3 局「长音挑战」或「声音长龙」，深吸一口气再缓缓拖长"啊——"');
      else if (ref < 5) advice.push('最长声时 ' + ref.toFixed(1) + ' 秒不错：继续保持，向 5 秒冲刺，可以拉长唱歌的尾音来练');
      else advice.push('最长声时 ' + ref.toFixed(1) + ' 秒很棒：呼吸支持良好，可挑战「旋律哼唱」练语音连贯性');
    } else if (!vgTotal) {
      advice.push('嗓音挑战还没有通关记录：从「长短音模仿」「音量遥控器」开始，先玩起来最重要');
    }
    if (!advice.length) advice.push('各项训练均衡，保持现在的节奏就好！');
    const spanBest = d.module.listen.spanBest || 0;
    if (spanBest) L.push('■ 听觉记忆广度：最远一次记住 ' + spanBest + ' 个词（同龄参考：3~4 岁约 2 个，5~6 岁约 3~4 个）');
    const devWeek = Store.devDays(days.map(x => x.k));
    L.push('■ 设备晨检：本周完成 ' + devWeek + '/7 天；当前连续 ' + Store.devStreak() + ' 天');
    /* 设备保养板块（第九十三轮）：干燥/电池打卡记录与超期提示 */
    {
      const cd = Store.careDue();
      const weekCare = days.reduce((n, x) => n + (((x.rec || {}).trace || []).filter(t => t.k === 'care').length), 0);
      const fmt = (st, name) => !st.last
        ? name + '未开始记录'
        : name + '上次 ' + st.last + (st.due ? `（⚠️已 ${st.days} 天，超 ${st.cycle} 天周期）` : `（${st.days} 天前）`);
      L.push('■ 设备保养：本周打卡 ' + weekCare + ' 次；' + fmt(cd.dry, '干燥除湿') + '；' + fmt(cd.battery, '电池更换'));
      if (cd.dry.due) advice.push(`干燥除湿已 ${cd.dry.days} 天超期：受潮会让设备声音变小——今晚就放进电子干燥盒吧`);
      if (cd.battery.due) advice.push(`电池已用 ${cd.battery.days} 天：电量不足会失真，备一板锌空电池随换随用`);
      if (!cd.dry.last && !cd.battery.last) advice.push('设备保养还没开始记录：在健康小屋打卡干燥/电池，到期会自动提醒');
    }
    L.push('■ 发音课程：完成 ' + d.module.speak.doneItems.length + '/' + (window.SPEAK_TOTAL || 28)
      + '；热身操 ' + (d.module.speak.warmups || 0) + ' 次；待巩固 ' + weak.length + ' 项');
    L.push('■ 词语认知：已学 ' + d.module.words.learned.length + ' 词；句子工厂累计 ' + (d.module.words.sentences || 0) + ' 句；故事剧场 ' + (d.module.words.storyCount || 0) + ' 个');
    const dlgTotal = Object.values(d.module.words.dialogues || {}).reduce((s, x) => s + x, 0);
    L.push('■ 生活对话：情景演练累计完成 ' + dlgTotal + ' 次');
    /* 手语与沟通：周报只显示 AAC 次数，不读取词句。 */
    {
      const sg = d.module.sign || {};
      const aac = d.module.aac || {};
      const signTotal = window.SIGN_TOTAL || 106;
      const learnedN = (sg.learned || []).length;
      L.push('■ 手语与沟通：手语已学 ' + learnedN + '/' + signTotal + ' 个（' + Math.round(learnedN / signTotal * 100) + '%）'
        + '；剧场演出 ' + (sg.dramas || 0) + ' 场；你比我猜猜对 ' + (sg.guess || 0) + ' 次');
      L.push('■ AAC 辅助沟通：点卡朗读记录累计 ' + (aac.used || 0) + ' 次（本档案；' + AAC_READOUT_SCOPE + '）');
      if (!learnedN) advice.push('手语还没有学习记录：从「问候」分类开始，每天学 2~3 个，先会打招呼再见');
      else if (learnedN < 20) advice.push('手语已学 ' + learnedN + ' 个：保持每天 2~3 个新词，配合「你比我猜」亲子巩固');
      else if (!(sg.dramas || 0)) advice.push('手语词汇量不错：试试「情景剧场」把词串成完整对话演出');
      else if (!(sg.guess || 0)) advice.push('剧场演起来了：再玩「你比我猜」，让家人猜你比的手语');
      if (!(aac.used || 0)) advice.push('需要表达时，可以在「我想说」的「吃饭」「睡觉」情景页点卡。');
    }
    const capLog = d.module.speak.capLog || [];
    if (capLog.length) {
      const trend = capLog.slice(-4).map(x => x.score).join('→');
      L.push('■ 语言清晰度自评：' + trend + '（' + capLog[capLog.length - 1].score + '/5，共' + capLog.length + '次）');
    }
    L.push('');
    L.push('■ 建议：');
    advice.forEach(a => L.push('  · ' + a));
    L.push('');
    L.push('（本报告由星语乐园自动生成，供家长与康复老师参考，不作为诊断依据）');
    return L.join('\n');
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }
  function fallbackCopy(text) {
    const previous = document.activeElement;
    const ta = document.createElement('textarea');
    try {
      ta.value = text;
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      return document.execCommand('copy');
    } catch (e) {
      return false;
    } finally {
      ta.remove();
      if (previous && previous.isConnected) previous.focus({ preventScroll: true });
    }
  }
  function downloadText(name, text) {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    UI.toast('周报已下载', '📄');
  }
  function printReport(text) {
    const w = window.open('', '_blank', 'width=700,height=800');
    if (!w) { UI.toast('弹窗被拦截，请改用"复制/下载"', '⚠️'); return; }
    w.document.write(`<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8">
      <title>星语乐园 · 康复周报</title>
      <style>
        body { font-family: 'PingFang SC','Microsoft YaHei',sans-serif; padding: 32px; color: #333; }
        pre { white-space: pre-wrap; font-size: 14px; line-height: 1.9; }
      </style></head><body>
      <h2 style="text-align:center">⭐ 星语乐园 · 康复周报</h2>
      <pre>${text.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</pre>
      </body></html>`);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 400);
  }

  /* ---------- 周报可视化图片（canvas 三图表，一键分享/保存） ---------- */
  function drawReportImage() {
    const W = 720, H = 2140;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const d = Store.data;
    // 头部
    ctx.fillStyle = '#2E5A8A';
    ctx.fillRect(0, 0, W, 96);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 30px "Microsoft YaHei", sans-serif';
    ctx.fillText('⭐ 星语乐园 · 康复周报', 26, 46);
    ctx.font = '16px "Microsoft YaHei", sans-serif';
    const now = new Date();
    const range = Store.dateKey(new Date(now.getTime() - 6 * 86400000)) + ' ~ ' + Store.todayKey();
    ctx.fillText(`${range} · 分享摘要 · ${REPORT_PRIVACY_NOTE}`, 26, 76);
    let y = 130;
    const secTitle = t => {
      ctx.fillStyle = '#2E5A8A';
      ctx.font = 'bold 22px "Microsoft YaHei", sans-serif';
      ctx.fillText(t, 26, y);
      ctx.fillStyle = '#EADFC8';
      ctx.fillRect(26, y + 8, W - 52, 2);
      y += 34;
    };
    /* 关键数字 */
    let weekMin = 0, weekStars = 0, lingDays = 0;
    const days7 = [];
    for (let i = 6; i >= 0; i--) {
      const dt = new Date(); dt.setDate(dt.getDate() - i);
      const k = Store.dateKey(dt);
      const rec = d.daily[k];
      const min = rec && rec.sec ? Math.round(Object.values(rec.sec).reduce((s, x) => s + x, 0) / 60) : 0;
      weekMin += min;
      weekStars += (rec && rec.stars) || 0;
      if (d.module.ling.history[k]) lingDays++;
      days7.push({ label: (dt.getMonth() + 1) + '/' + dt.getDate(), min });
    }
    ctx.fillStyle = '#7A6A55';
    ctx.font = '17px "Microsoft YaHei", sans-serif';
    ctx.fillText(`本周训练 ${weekMin} 分钟 · 星星 +${weekStars} · 听检 ${lingDays}/7 天 · 连续打卡 ${Store.streak()} 天`, 26, y);
    y += 18;
    /* 图表一：近 7 天时长柱状 */
    secTitle('📊 近 7 天训练分钟');
    const bx = 26, bw = W - 52, bh = 150;
    const mx = Math.max(10, ...days7.map(x => x.min));
    days7.forEach((it, i) => {
      const cx = bx + bw / 7 * (i + 0.22), cwd = bw / 7 * 0.56;
      const h = bh * it.min / mx;
      ctx.fillStyle = i === 6 ? '#F0982E' : '#FFE0B2';
      ctx.fillRect(cx, y + bh - h, cwd, Math.max(h, 2));
      ctx.fillStyle = '#7A6A55';
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(it.label, cx + cwd / 2, y + bh + 18);
      if (it.min > 0) { ctx.fillStyle = '#E86A33'; ctx.fillText(it.min + '′', cx + cwd / 2, y + bh - h - 6); }
    });
    ctx.textAlign = 'left';
    y += bh + 40;
    /* 图表 1b：模块训练时长占比环形图 */
    secTitle('📊 模块训练时长占比');
    const DONUT_COLORS = { voice: '#F0982E', speak: '#6BCB77', listen: '#3E8BFF', sign: '#B78BE8', words: '#E86A8A' };
    const modMins = [];
    for (let i = 6; i >= 0; i--) {
      const dt = new Date(); dt.setDate(dt.getDate() - i);
      const rec = d.daily[Store.dateKey(dt)];
      MODULE_META.forEach(m => {
        const found = modMins.find(x => x.id === m.id);
        const add = rec && rec.sec ? (rec.sec[m.id] || 0) / 60 : 0;
        if (found) found.min += add;
        else modMins.push({ id: m.id, name: m.name, min: add });
      });
    }
    const modTotal = Math.round(modMins.reduce((s, x) => s + x.min, 0));
    if (modTotal > 0) {
      const cx = 118, cy = y + 72, r = 54;
      let a0 = -Math.PI / 2;
      modMins.forEach(m => {
        if (m.min <= 0) return;
        const a1 = a0 + m.min / (modTotal) * Math.PI * 2;
        ctx.fillStyle = DONUT_COLORS[m.id] || '#B9AB93';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, r, a0, a1);
        ctx.closePath();
        ctx.fill();
        a0 = a1;
      });
      ctx.fillStyle = '#FFFDF5';
      ctx.beginPath(); ctx.arc(cx, cy, 30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4A4034';
      ctx.font = 'bold 17px "Microsoft YaHei",sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(modTotal + '′', cx, cy + 6);
      ctx.textAlign = 'left';
      // 图例
      let ly = y + 26;
      modMins.forEach(m => {
        if (m.min <= 0) return;
        ctx.fillStyle = DONUT_COLORS[m.id] || '#B9AB93';
        ctx.fillRect(216, ly - 10, 14, 14);
        ctx.fillStyle = '#4A4034';
        ctx.font = '15px "Microsoft YaHei",sans-serif';
        const mm = Math.round(m.min);
        ctx.fillText(`${m.name}  ${mm} 分钟（${Math.round(m.min / modTotal * 100)}%）`, 238, ly + 2);
        ly += 26;
      });
      y += 156;
    } else {
      ctx.fillStyle = '#B9AB93'; ctx.font = '15px sans-serif';
      ctx.fillText('本周暂无分模块训练记录', 26, y + 18);
      y += 40;
    }
    /* 图表二：听检趋势（近 14 天） */
    secTitle('📋 六音点选记录趋势（近 14 天）');
    const ly0 = y, lh = 130;
    ctx.strokeStyle = '#D9CBB0'; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(26, ly0); ctx.lineTo(W - 26, ly0); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#B9AB93'; ctx.font = '12px sans-serif';
    ctx.fillText('满分', 28, ly0 - 6);
    let started = false;
    ctx.strokeStyle = '#3E8BFF'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    for (let i = 13; i >= 0; i--) {
      const dt = new Date(); dt.setDate(dt.getDate() - i);
      const rec = d.module.ling.history[Store.dateKey(dt)];
      const px = 40 + (13 - i) / 13 * (W - 80);
      if (rec) {
        const py = ly0 + lh - (rec.score / rec.total) * lh;
        if (!started) { ctx.beginPath(); ctx.moveTo(px, py); started = true; }
        else ctx.lineTo(px, py);
        ctx.fillStyle = rec.score >= rec.total ? '#2E9E5B' : '#F0982E';
        ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (started) ctx.stroke();
    y = ly0 + lh + 24;
    /* 图表三：噪声梯度对比（横向条） */
    secTitle('🌍 噪声梯度下听辨正确率');
    const byN = d.module.listen.byNoise || {};
    const NL = ['安静', '低噪', '中噪', '高噪'];
    const nPct = g => (g && g.plays) ? Math.round(g.correct / (g.plays * 10) * 100) : null;
    const levels = [0, 1, 2, 3].map(lv => ({ lv, pct: nPct(byN[lv]), plays: (byN[lv] || {}).plays || 0 }))
      .filter(x => x.pct != null);
    if (!levels.length) {
      ctx.fillStyle = '#B9AB93'; ctx.font = '15px sans-serif';
      ctx.fillText('还没有分档听辨记录', 26, y + 20);
      y += 44;
    } else {
      levels.forEach(it => {
        ctx.fillStyle = '#7A6A55'; ctx.font = '15px "Microsoft YaHei", sans-serif';
        ctx.fillText(`${NL[it.lv]}（${it.plays}局）`, 26, y + 14);
        ctx.fillStyle = '#F0E2CC';
        ctx.fillRect(150, y + 2, W - 260, 14);
        ctx.fillStyle = it.pct >= 70 ? '#6BCB77' : it.pct >= 45 ? '#F0982E' : '#E05A4E';
        ctx.fillRect(150, y + 2, (W - 260) * it.pct / 100, 14);
        ctx.fillStyle = '#4A4034';
        ctx.fillText(it.pct + '%', W - 92, y + 15);
        y += 28;
      });
    }
    /* 嗓音训练板块：挑战通关统计 + MPT 最长声时折线（第七十九轮） */
    secTitle('🎤 嗓音训练');
    const VG_NAMES = { pitchGames: '音高小飞机', volGames: '音量遥控器', holdGames: '长短音模仿', gradeGames: '声音大小分级' };
    const vg = d.module.voice || {};
    const vgEntries = Object.entries(VG_NAMES).filter(([k]) => vg[k]);
    const vgTotal = vgEntries.reduce((s, [k]) => s + vg[k], 0);
    ctx.fillStyle = '#4A4034'; ctx.font = '15px "Microsoft YaHei", sans-serif';
    ctx.fillText(`挑战通关累计 ${vgTotal} 次` + (vgEntries.length ? '：' + vgEntries.map(([k, n]) => `${n}×${vg[k]}`).join('、') : ''), 26, y + 16);
    y += 30;
    const mptShow = (vg.mpt || []).slice(-10);
    const mptBestImg = Store.mptBest() || 0;
    if (mptShow.length >= 2) {
      const ly0 = y, lh = 84;
      const mx2 = Math.max(3, ...mptShow.map(r => r.sec));
      ctx.strokeStyle = '#D9CBB0'; ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.moveTo(26, ly0 + lh); ctx.lineTo(W - 26, ly0 + lh); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = '#F0982E'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
      ctx.beginPath();
      mptShow.forEach((r, i) => {
        const px = 40 + i / (mptShow.length - 1) * (W - 80);
        const py = ly0 + lh - Math.min(1, r.sec / mx2) * (lh - 8);
        if (!i) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.stroke();
      mptShow.forEach((r, i) => {
        const px = 40 + i / (mptShow.length - 1) * (W - 80);
        const py = ly0 + lh - Math.min(1, r.sec / mx2) * (lh - 8);
        ctx.fillStyle = r.sec >= 3 ? '#2E9E5B' : '#E86A33';
        ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.fill();
      });
      y = ly0 + lh + 22;
      ctx.fillStyle = '#7A6A55'; ctx.font = '13px "Microsoft YaHei", sans-serif';
      ctx.fillText(`MPT 最长声时：历史最佳 ${mptBestImg.toFixed(1)} 秒（参考：同龄 3~4 岁约 3 秒、5~6 岁约 5 秒）`, 26, y);
      y += 10;
    } else if (mptShow.length === 1) {
      ctx.fillStyle = '#7A6A55'; ctx.font = '14px "Microsoft YaHei", sans-serif';
      ctx.fillText(`MPT 最长声时：${mptShow[0].sec.toFixed(1)} 秒（多测几次可以看到趋势线）`, 26, y + 4);
      y += 28;
    } else {
      ctx.fillStyle = '#B9AB93'; ctx.font = '15px sans-serif';
      ctx.fillText('还没有嗓音训练记录——来声音魔法屋玩一局吧', 26, y + 4);
      y += 28;
    }
    y += 6;
    /* 设备保养板块（第九十三轮）：干燥/电池状态 + 超期红字 */
    secTitle('🔧 设备保养');
    {
      const cd = Store.careDue();
      const line = (icon, name, st) => {
        ctx.fillStyle = '#7A6A55'; ctx.font = '15px "Microsoft YaHei", sans-serif';
        ctx.fillText(icon + ' ' + name, 26, y + 15);
        ctx.fillStyle = !st.last ? '#B9AB93' : st.due ? '#E05A4E' : '#4A4034';
        ctx.font = (st.due ? 'bold ' : '') + '15px "Microsoft YaHei", sans-serif';
        const txt = !st.last ? '未开始记录'
          : st.due ? `已 ${st.days} 天，超 ${st.cycle} 天周期 ⚠️`
          : `${st.days} 天前完成（周期 ${st.cycle} 天）`;
        ctx.fillText(txt, 170, y + 15);
        y += 26;
      };
      line('🌞', '干燥除湿', cd.dry);
      line('🔋', '电池更换', cd.battery);
      y += 4;
    }
    /* 手语与沟通：与文字周报一样，只显示 AAC 次数。 */
    secTitle('🤟 手语与沟通');
    {
      const sg = d.module.sign || {};
      const aac = d.module.aac || {};
      const signTotal = window.SIGN_TOTAL || 106;
      const learnedN = (sg.learned || []).length;
      ctx.fillStyle = '#4A4034'; ctx.font = '15px "Microsoft YaHei", sans-serif';
      ctx.fillText(`手语已学 ${learnedN}/${signTotal} 个 · 剧场演出 ${sg.dramas || 0} 场 · 你比我猜猜对 ${sg.guess || 0} 次`, 26, y + 16);
      y += 28;
      ctx.fillText(`AAC 点卡朗读记录累计 ${aac.used || 0} 次（本档案；${AAC_READOUT_SCOPE}）`, 26, y + 16);
      y += 32;
    }
    /* 徽章墙：已解锁徽章图标阵列 */
    const won = Store.achievements.filter(a => d.achievements[a.id]);
    secTitle(`🏅 徽章墙（${won.length}/${Store.achievements.length}）`);
    if (won.length) {
      const per = 6, cellW = (W - 52) / per;
      const show = won.slice(-12);
      show.forEach((a, i) => {
        const cx = 26 + (i % per) * cellW + cellW / 2;
        ctx.textAlign = 'center';
        ctx.font = '28px "Segoe UI Emoji","Microsoft YaHei",sans-serif';
        ctx.fillText(a.icon, cx, y + 26);
        ctx.font = '11px "Microsoft YaHei", sans-serif';
        ctx.fillStyle = '#8A7A64';
        ctx.fillText(a.name.length > 5 ? a.name.slice(0, 5) + '…' : a.name, cx, y + 44);
      });
      ctx.textAlign = 'left';
      y += Math.ceil(show.length / per) * 52 + 10;
    } else {
      ctx.fillStyle = '#B9AB93'; ctx.font = '15px sans-serif';
      ctx.fillText('还没有解锁徽章——完成训练就能点亮哦', 26, y + 18);
      y += 40;
    }
    /* 成长大事记：最近里程碑 */
    secTitle('🏆 成长大事记（最近）');
    const miles = Object.entries(d.achievements)
      .map(([id, date]) => ({ date, a: Store.achievements.find(x => x.id === id) }))
      .filter(x => x.a)
      .sort((a, b) => a.date < b.date ? 1 : -1)
      .slice(0, 4);
    if (miles.length) {
      miles.forEach(m => {
        ctx.fillStyle = '#B9AB93'; ctx.font = '13px sans-serif';
        ctx.fillText(m.date, 26, y + 16);
        ctx.font = '17px "Segoe UI Emoji","Microsoft YaHei",sans-serif';
        ctx.fillText(m.a.icon, 120, y + 17);
        ctx.fillStyle = '#4A4034'; ctx.font = 'bold 15px "Microsoft YaHei",sans-serif';
        ctx.fillText(m.a.name, 150, y + 17);
        y += 30;
      });
      y += 8;
    } else {
      ctx.fillStyle = '#B9AB93'; ctx.font = '15px sans-serif';
      ctx.fillText('训练一段时间后，这里会记录每个"第一次"', 26, y + 18);
      y += 40;
    }
    /* 康复建议：复用周报文字版的建议数组，渲染为可执行的下一步指引 */
    const adviceLines = buildWeeklyReport().split('\n')
      .filter(l => l.trim().startsWith('·'))
      .map(l => l.trim().replace(/^·\s*/, ''))
      .slice(0, 4);
    if (adviceLines.length) {
      secTitle('💡 康复建议（下一步行动）');
      ctx.font = '14px "Microsoft YaHei", sans-serif';
      adviceLines.forEach(adv => {
        // 画布换行：按 640px 宽度逐字折行
        let line = '';
        const drawLine = () => { ctx.fillStyle = '#4A4034'; ctx.fillText(line, 46, y); y += 22; };
        for (const ch of '· ' + adv) {
          if (ctx.measureText(line + ch).width > 620) { drawLine(); line = ch === ' ' ? '' : '   ' + ch; }
          else line += ch;
        }
        if (line) drawLine();
        y += 6;
      });
    }
    /* 页脚 */
    ctx.fillStyle = '#B9AB93';
    ctx.font = '13px "Microsoft YaHei", sans-serif';
    ctx.fillText('由星语乐园自动生成 · 供家长与康复老师参考，不作为诊断依据', 26, H - 24);
    return c;
  }
  async function createReportImageFile() {
    const canvas = drawReportImage();
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('no-blob');
    return new File([blob], '星语乐园-康复周报-' + Store.todayKey() + '.png', { type: 'image/png' });
  }
  async function saveReportImage() {
    try {
      const file = await createReportImageFile();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(file);
      a.download = file.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      UI.toast('周报摘要图片已保存', '🖼️');
    } catch (e) {
      UI.toast('生成图片失败，请改用复制文字', '⚠️');
    }
  }
  async function shareReportImage() {
    const unavailable = '此浏览器不能直接分享图片，请选择「保存 PNG」';
    if (typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') {
      UI.toast(unavailable, 'ℹ️');
      return;
    }
    try {
      const file = await createReportImageFile();
      const payload = { files: [file], title: '星语乐园 · 康复周报' };
      if (!navigator.canShare(payload)) { UI.toast(unavailable, 'ℹ️'); return; }
      await navigator.share(payload);
    } catch (e) {
      if (e && e.name === 'AbortError') UI.toast('图片未分享', 'ℹ️');
      else UI.toast('分享未完成，请重试或选择「保存 PNG」', '⚠️');
    }
  }

  /* ---------- MPT 折线趋势 ---------- */
  function drawMptChart(cv) {
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height, pad = 18;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#FFFDF5';
    ctx.fillRect(0, 0, W, H);
    const recs = (Store.data.module.voice.mpt || []).slice(-12);
    if (recs.length < 1) {
      ctx.fillStyle = '#B9AB93';
      ctx.font = '16px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('长音趋势：做一次长音挑战就会出现折线', W / 2, H / 2);
      return;
    }
    const mx = Math.max(5, ...recs.map(r => r.sec)) * 1.15;
    const xOf = i => pad + (recs.length === 1 ? (W - 2 * pad) / 2 : i / (recs.length - 1) * (W - 2 * pad));
    const yOf = v => H - pad - (v / mx) * (H - 2 * pad);
    // 参考线：5 秒
    ctx.strokeStyle = '#D9CBB0'; ctx.setLineDash([6, 5]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(pad, yOf(5)); ctx.lineTo(W - pad, yOf(5)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#B9AB93'; ctx.font = '12px system-ui'; ctx.textAlign = 'left';
    ctx.fillText('5秒参考', pad + 4, yOf(5) - 5);
    // 折线
    ctx.strokeStyle = '#F07E1F'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    recs.forEach((r, i) => { i === 0 ? ctx.moveTo(xOf(i), yOf(r.sec)) : ctx.lineTo(xOf(i), yOf(r.sec)); });
    ctx.stroke();
    // 数据点 + 标签
    ctx.fillStyle = '#F07E1F';
    recs.forEach((r, i) => {
      ctx.beginPath();
      ctx.arc(xOf(i), yOf(r.sec), 5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#7A6A55'; ctx.font = '12px system-ui'; ctx.textAlign = 'center';
    recs.forEach((r, i) => ctx.fillText(r.sec.toFixed(1) + '″', xOf(i), yOf(r.sec) - 10));
    ctx.fillStyle = '#B9AB93'; ctx.textAlign = 'left';
    ctx.fillText('最近 ' + recs.length + ' 次', pad, pad - 4);
  }

  /* ---------- 学习成长曲线（每日快照三线折线） ---------- */
  function drawGrowChart(cv) {
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height, pad = 20;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#FFFDF5';
    ctx.fillRect(0, 0, W, H);
    const days = [];
    for (let i = 13; i >= 0; i--) {
      const dt = new Date(); dt.setDate(dt.getDate() - i);
      const k = Store.dateKey(dt);
      const snap = (Store.data.daily[k] || {}).snap;
      if (snap) days.push({ k, snap, label: (dt.getMonth() + 1) + '/' + dt.getDate() });
    }
    if (days.length < 1) {
      ctx.fillStyle = '#B9AB93';
      ctx.font = '16px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('学习曲线：使用一两天后这里会长出三条线', W / 2, H / 2);
      return;
    }
    const series = [
      { key: 'speakDone', color: '#3E8BFF' },
      { key: 'words', color: '#6BCB77' },
      { key: 'signs', color: '#FF9F45' },
    ];
    const mx = Math.max(5, ...days.map(x => Math.max(x.snap.speakDone || 0, x.snap.words || 0, x.snap.signs || 0))) * 1.1;
    const xOf = i => pad + (days.length === 1 ? (W - 2 * pad) / 2 : i / (days.length - 1) * (W - 2 * pad));
    const yOf = v => H - pad - (v / mx) * (H - 2 * pad);
    // 网格与横轴标签
    ctx.strokeStyle = '#F0E2CC'; ctx.lineWidth = 1;
    ctx.fillStyle = '#B9AB93'; ctx.font = '12px system-ui'; ctx.textAlign = 'center';
    days.forEach((d, i) => {
      if (i % Math.ceil(days.length / 7) === 0) ctx.fillText(d.label, xOf(i), H - 4);
    });
    series.forEach(s => {
      ctx.strokeStyle = s.color; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath();
      days.forEach((d, i) => {
        const v = d.snap[s.key] || 0;
        i === 0 ? ctx.moveTo(xOf(i), yOf(v)) : ctx.lineTo(xOf(i), yOf(v));
      });
      ctx.stroke();
      // 终点数值
      const lastV = days[days.length - 1].snap[s.key] || 0;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(xOf(days.length - 1), yOf(lastV), 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = 'bold 12px system-ui';
      ctx.fillText(String(lastV), Math.min(W - 14, xOf(days.length - 1) + 14), yOf(lastV) - 6);
    });
  }

  /* ---------- 近 14 天听检趋势（调机参考） ---------- */
  function drawLingChart(cv) {
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height, pad = 20;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#FFFDF5';
    ctx.fillRect(0, 0, W, H);
    const days = [];
    for (let i = 13; i >= 0; i--) {
      const dt = new Date(); dt.setDate(dt.getDate() - i);
      const k = Store.dateKey(dt);
      days.push({ k, label: (dt.getMonth() + 1) + '/' + dt.getDate(), rec: Store.data.module.ling.history[k] });
    }
    const done = days.filter(d => d.rec);
    if (!done.length) {
      ctx.fillStyle = '#B9AB93';
      ctx.font = '14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('做一次听检，这里就会出现得分趋势', W / 2, H / 2);
      return;
    }
    const xOf = i => pad + (days.length === 1 ? (W - 2 * pad) / 2 : i / (days.length - 1) * (W - 2 * pad));
    const yOf = ratio => H - pad - ratio * (H - 2 * pad);
    // 满分参考线
    ctx.strokeStyle = '#D9CBB0'; ctx.setLineDash([6, 5]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(pad, yOf(1)); ctx.lineTo(W - pad, yOf(1)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#B9AB93'; ctx.font = '11px system-ui'; ctx.textAlign = 'left';
    ctx.fillText('满分', pad + 2, yOf(1) - 4);
    // 未做的日子画灰色小点
    days.forEach((d, i) => {
      if (!d.rec) {
        ctx.fillStyle = '#E4D8C2';
        ctx.beginPath(); ctx.arc(xOf(i), H - pad, 2.5, 0, Math.PI * 2); ctx.fill();
      }
    });
    // 折线（只连接有记录的日子）
    ctx.strokeStyle = '#3E8BFF'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    let started = false;
    days.forEach((d, i) => {
      if (!d.rec) return;
      const y = yOf(d.rec.score / d.rec.total);
      started ? ctx.lineTo(xOf(i), y) : ctx.moveTo(xOf(i), y);
      started = true;
    });
    ctx.stroke();
    // 数据点与日期
    days.forEach((d, i) => {
      if (!d.rec) return;
      const ratio = d.rec.score / d.rec.total;
      const y = yOf(ratio);
      ctx.fillStyle = ratio >= 1 ? '#2E9E5B' : ratio >= 0.7 ? '#F0982E' : '#E05A4E';
      ctx.beginPath(); ctx.arc(xOf(i), y, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7A6A55'; ctx.font = '11px system-ui'; ctx.textAlign = 'center';
      ctx.fillText(d.rec.score + '/' + d.rec.total, xOf(i), y - 9);
    });
    ctx.fillStyle = '#B9AB93'; ctx.font = '11px system-ui';
    days.forEach((d, i) => {
      if (i % 3 === 0) { ctx.textAlign = 'center'; ctx.fillText(d.label, xOf(i), H - 5); }
    });
  }

  /* ---------- 最近 7 天柱状图 ---------- */
  function drawWeekChart(cv) {
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const dt = new Date(); dt.setDate(dt.getDate() - i);
      const k = Store.dateKey(dt);
      const rec = Store.data.daily[k] || { sec: {} };
      const min = MODULE_META.reduce((s, m) => s + (rec.sec[m.id] || 0), 0) / 60;
      days.push({ label: i === 0 ? '今天' : (dt.getMonth() + 1) + '/' + dt.getDate(), min });
    }
    const max = Math.max(10, ...days.map(x => x.min));
    const padL = 40, padB = 34, padT = 16;
    const bw = (W - padL - 20) / 7 * 0.55;
    ctx.font = '22px system-ui, sans-serif';
    days.forEach((x, i) => {
      const cx = padL + (W - padL - 20) / 7 * (i + 0.5);
      const h = (H - padT - padB) * (x.min / max);
      const grad = ctx.createLinearGradient(0, H - padB - h, 0, H - padB);
      grad.addColorStop(0, '#FFB84D'); grad.addColorStop(1, '#FF9F45');
      ctx.fillStyle = i === 6 ? grad : '#FFE0B2';
      roundRect(ctx, cx - bw / 2, H - padB - h, bw, Math.max(h, 2), 8);
      ctx.fill();
      ctx.fillStyle = '#7A6A55';
      ctx.textAlign = 'center';
      ctx.fillText(x.label, cx, H - 10);
      if (x.min >= 1) {
        ctx.fillStyle = '#E86A33';
        ctx.fillText(Math.round(x.min) + '′', cx, H - padB - h - 8);
      }
    });
    ctx.strokeStyle = '#EAD9C0'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(padL - 10, H - padB); ctx.lineTo(W - 8, H - padB); ctx.stroke();
  }
  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* ---------- 近 4 周热力图 ---------- */
  function drawHeatmap(el) {
    if (!el) return;
    let html = '';
    for (let i = 27; i >= 0; i--) {
      const dt = new Date(); dt.setDate(dt.getDate() - i);
      const k = Store.dateKey(dt);
      const stars = (Store.data.daily[k] || {}).stars || 0;
      const lv = stars === 0 ? 0 : stars <= 2 ? 1 : stars <= 5 ? 2 : 3;
      html += `<span class="hm-cell lv${lv}" title="${k}：${stars} 颗星">${stars > 0 ? '⭐'.repeat(Math.min(stars, 3)) : ''}</span>`;
    }
    el.innerHTML = html;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  const view = { id: 'health', render };
  return view;
})();
