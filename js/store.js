'use strict';
/* ============================================================
 * 星语乐园 · 聋哑儿童智能康健系统
 * store.js —— 本地数据层
 * 全部数据保存在浏览器 localStorage，不上传任何个人信息。
 * ============================================================ */

const STORE_BASE = 'xingyu.kangjian.v1';
const PROFILE_REG_KEY = 'xingyu.profiles';      // 档案注册表 [{id, name}]
const PROFILE_ACTIVE_KEY = 'xingyu.activeProfile';
const PROFILE_RESTORE_REV_KEY = 'xingyu.restoreRevision';

/* ---------- 多档案（一台设备多个孩子 / 特教老师） ----------
 * 每个档案独立一套训练数据；默认档案 p0 沿用历史存储键，老数据无缝兼容。 */
const ProfileMgr = {
  list() {
    let arr;
    try { arr = JSON.parse(localStorage.getItem(PROFILE_REG_KEY)) || []; } catch (e) { arr = []; }
    if (!Array.isArray(arr) || !arr.length) {
      let nm = '小朋友';
      try { nm = ((JSON.parse(localStorage.getItem(STORE_BASE)) || {}).settings || {}).name || '小朋友'; } catch (e) {}
      arr = [{ id: 'p0', name: String(nm).slice(0, 8) }];
    }
    return arr;
  },
  saveReg(arr) {
    try { localStorage.setItem(PROFILE_REG_KEY, JSON.stringify(arr)); } catch (e) {}
  },
  readActive() {
    const id = localStorage.getItem(PROFILE_ACTIVE_KEY);
    return ProfileMgr.list().some(p => p.id === id) ? id : 'p0';
  },
  keyOf(id) { return id === 'p0' ? STORE_BASE : STORE_BASE + '.' + id; },
};

/* 成就定义（test 返回 true 即解锁） */
const ACHIEVEMENTS = [
  { id: 'first_sound', icon: '🌟', name: '第一次发声', desc: '在声音魔法屋发出自己的声音' },
  { id: 'first_word', icon: '📖', name: '小小读书郎', desc: '学会第 1 个词语' },
  { id: 'first_sign', icon: '🤟', name: '手语初学者', desc: '学会第 1 个手语' },
  { id: 'listen_10', icon: '👂', name: '听觉小达人', desc: '听辨游戏累计答对 10 题' },
  { id: 'speak_20', icon: '🎓', name: '发音小明星', desc: '完成发音课程的 20 个练习' },
  { id: 'stars_50', icon: '⭐', name: '五十星少年', desc: '累计获得 50 颗星星' },
  { id: 'stars_200', icon: '🏆', name: '二百星冠军', desc: '累计获得 200 颗星星' },
  { id: 'week_streak', icon: '🔥', name: '坚持一周', desc: '连续 7 天完成训练' },
  { id: 'ling_7', icon: '📋', name: '听检小卫士', desc: '连续 7 天完成林氏六音听检' },
  { id: 'sentence_10', icon: '🏗️', name: '小小句子家', desc: '在句子工厂造出 10 个句子' },
  { id: 'warmup_3', icon: '🤸', name: '口操小达人', desc: '完成 3 次口部热身操' },
  { id: 'tone_8', icon: '🎵', name: '声调小达人', desc: '声调小侦探累计答对 8 题' },
  { id: 'mpt_5', icon: '🚀', name: '长音小冠军', desc: '一次长音坚持 5 秒以上' },
  { id: 'memory_5', icon: '🧠', name: '听觉小记忆', desc: '听觉记忆游戏累计答对 5 题' },
  { id: 'cons_10', icon: '🔤', name: '声母小勇士', desc: '在声母特训营练出 10 个二星声母' },
  { id: 'story_4', icon: '📖', name: '故事小作家', desc: '在故事小剧场排出 4 个故事' },
  { id: 'guess_10', icon: '🎭', name: '手语小老师', desc: '亲子"你比我猜"猜对 10 次' },
  { id: 'said_15', icon: '🗣️', name: '词语发言人', desc: '看图说出 15 个词语' },
  { id: 'final_10', icon: '🎼', name: '韵母小标兵', desc: '韵母特训营练出 10 个二星韵母' },
  { id: 'song_8', icon: '🎶', name: '儿歌小歌手', desc: '跟唱 8 句儿歌' },
  { id: 'pitch_3', icon: '✈️', name: '音高小机长', desc: '音高小飞机闯关 3 次' },
  { id: 'vol_3', icon: '🎚️', name: '音量小管家', desc: '音量遥控器闯关 3 次' },
  { id: 'aac_20', icon: '💬', name: '沟通小能手', desc: '用「我想说」表达 20 次' },
  { id: 'span_4', icon: '🧩', name: '记忆小超人', desc: '听觉记忆一次记住 4 个词' },
  { id: 'dev_7', icon: '🔧', name: '晨检小管家', desc: '连续 7 天完成助听设备晨检' },
  { id: 'shadow_5', icon: '📝', name: '复述小达人', desc: '复述挑战累计成功 5 句' },
  { id: 'dlg_3', icon: '💬', name: '对话小明星', desc: '生活对话累计完成 3 次' },
  { id: 'print_1', icon: '🖨️', name: '词卡设计师', desc: '第一次打印词卡' },
  { id: 'noise_hero', icon: '🌍', name: '抗噪小勇士', desc: '中档以上噪声下听辨正确率达 70%' },
];

const Store = (() => {
  let activeId = ProfileMgr.readActive();
  function storeKey() { return ProfileMgr.keyOf(activeId); }

  function defaults() {
    return {
      version: 1,
      settings: {
        name: '小朋友',
        avatar: '🐻',
        fontLarge: false,
        contrast: false,
        volume: 0.9,
        rate: 0.8,        // 语音播报语速（放慢利于跟读）
        vibrate: true,
        visualFlash: true, // 视觉闪光提示（听障儿童的重要反馈通道）
        noise: 0,           // 听辨背景噪声档位 0关/1低/2中/3高（模拟安静→嘈杂教室）
        restRemind: true,  // 连续使用 15 分钟的休息提醒（护眼）
        weeklyGoal: 60,    // 每周训练目标（分钟）
        hat: '',           // 头像装扮：帽子
        glasses: '',       // 头像装扮：眼镜
        ownedDress: [],    // 已拥有的装扮 id
        dark: false,       // 夜间模式
      },
      dressLog: [],           // 装扮购买记录（消费明细）
      totalStars: 0,          // 可用星星（可消费）
      lifetimeStars: 0,       // 累计获得（用于等级，只增不减）
      daily: {},           // 'YYYY-MM-DD' -> { stars, sec: {voice,speak,...} }
      module: {
        voice:  { stars: 0, voicedSec: 0, mpt: [], pitchGames: 0, volGames: 0 },   // mpt: 最长声时记录 [{date, sec}] 保留 30 条
        speak:  { lesson: 0, item: 0, stars: 0, doneItems: [], best: {}, warmups: 0, capLog: [], shadowWins: 0 },
        listen: { rounds: 0, correct: 0, stars: 0, games: {}, spanBest: 0, byNoise: {} },   // byNoise: 档位 -> {plays, correct}
        ling:   { history: {}, lastMissed: [] },   // history: date -> {score,total,missed[]}
        sign:   { learned: [], stars: 0, dramas: 0, guess: 0, wrong: {} },
        words:  { learned: [], stars: 0, sentences: 0, storyCount: 0, saidWords: [], dialogues: {}, prints: 0, matchStats: { plays: 0, perfect: 0 } },
        aac:    { used: 0, recent: [], custom: [], freq: {} },
      },
      achievements: {},    // id -> 解锁日期
      plan: [
        { id: 'p1', icon: '👂', text: '起床后戴好助听器 / 人工耳蜗' },
        { id: 'p2', icon: '🗣️', text: '发音跟读练习 5 分钟' },
        { id: 'p3', icon: '🎧', text: '听觉辨音游戏玩 1 局' },
        { id: 'p4', icon: '🤟', text: '学习 1 个新手语' },
        { id: 'p5', icon: '❤️', text: '睡前对爸爸妈妈比一个"我爱你"' },
      ],
      planDone: {},        // date -> { id:true }
      devCheck: {},        // date -> [已检查的设备晨检项 id]
    };
  }

  let lastStoredRaw = null;
  let lastStoredName = null;
  let lastRestoreRevision = null;
  let data = load();
  let onStarsCb = null;      // (n, module) => void
  let onAchievementCb = null;// (achievements[]) => void
  let saveTimer = null;
  let pendingEdit = false;
  let skipSaveUntilReload = false;
  let saveIssue = null;
  let onSaveIssue = null;

  function load() {
    try {
      const raw = localStorage.getItem(storeKey());
      lastStoredRaw = raw;
      lastStoredName = registeredName();
      lastRestoreRevision = localStorage.getItem(PROFILE_RESTORE_REV_KEY);
      if (!raw) return defaults();
      const d = JSON.parse(raw) || {};
      const base = defaults();
      const merged = Object.assign(base, d, {
        settings: Object.assign(base.settings, d.settings || {}),
        module: (() => {
          const mod = {};
          for (const k of Object.keys(base.module)) {
            mod[k] = Object.assign({}, base.module[k], (d.module || {})[k] || {});
          }
          return mod;
        })(),
      });
      // 老数据迁移：累计星数至少等于当前总数
      if (!merged.lifetimeStars || merged.lifetimeStars < merged.totalStars) {
        merged.lifetimeStars = merged.totalStars;
      }
      // 噪声开关（布尔）迁移为档位（数字）
      if (typeof merged.settings.noise === 'boolean') merged.settings.noise = merged.settings.noise ? 2 : 0;
      if (typeof merged.settings.noise !== 'number' || merged.settings.noise < 0 || merged.settings.noise > 3) {
        merged.settings.noise = 0;
      }
      return merged;
    } catch (e) {
      return defaults();
    }
  }

  function clearPendingSave() {
    clearTimeout(saveTimer);
    saveTimer = null;
    pendingEdit = false;
  }
  function saveLater(isEdit = true) {
    if (skipSaveUntilReload) return;
    pendingEdit ||= isEdit;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flushPendingSave, 120);
  }
  function registeredName() {
    return ProfileMgr.list().find(p => p && p.id === activeId)?.name ?? null;
  }
  function persistProfile(next) {
    try {
      // 只比较当前档案：别页增删不相关的档案不算冲突。
      if (localStorage.getItem(storeKey()) !== lastStoredRaw || registeredName() !== lastStoredName
        || localStorage.getItem(PROFILE_RESTORE_REV_KEY) !== lastRestoreRevision) return 'stale';
      const raw = JSON.stringify(next);
      localStorage.setItem(storeKey(), raw);
      lastStoredRaw = raw;
      lastStoredName = registeredName();
      return 'saved';
    } catch (e) { return 'failed'; }
  }
  function setSaveIssue(issue) {
    if (saveIssue === issue) return;
    saveIssue = issue;
    if (onSaveIssue) onSaveIssue(issue);
  }
  function saveNow(isEdit = true) {
    const retryEdit = pendingEdit || isEdit;
    clearPendingSave();
    if (skipSaveUntilReload) return 'blocked';
    // 已确认过期的页面只保留草稿，即使后续磁盘内容恰好又相同也不自动重放。
    if (saveIssue === 'stale') { pendingEdit = true; return 'stale'; }
    const result = persistProfile(data);
    if (result === 'saved') setSaveIssue(null);
    else if (retryEdit) {
      pendingEdit = true;
      setSaveIssue(result);
    }
    return result;
  }
  function flushPendingSave() {
    if (saveTimer !== null || pendingEdit) return saveNow(pendingEdit);
    return 'idle';
  }
  function canLeaveProfile() {
    flushPendingSave();
    return !pendingEdit && !skipSaveUntilReload;
  }
  function replaceCurrentData(next) {
    if (!canLeaveProfile()) return 'unsaved';
    const result = persistProfile(next);
    if (result === 'saved') data = next;
    return result;
  }
  function exportUnsavedDraft() {
    if (!pendingEdit || !saveIssue) return null;
    // 用现有备份格式，取回时可按“导入为新档案”保留两份。
    return {
      type: 'xingyu-full-backup', version: 1, exportedAt: todayKey(), activeId,
      registry: [{ id: activeId, name: lastStoredName || '本页草稿' }],
      profiles: { [activeId]: data },
    };
  }

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function dateKey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function todayKey() { return dateKey(new Date()); }

  function day(key) {
    const k = key || todayKey();
    if (!data.daily[k]) data.daily[k] = { stars: 0, sec: {}, counts: {} };
    const d = data.daily[k];
    if (!d.sec) d.sec = {};
    if (!d.counts) d.counts = {};
    if (typeof d.stars !== 'number') d.stars = 0;
    return d;
  }

  /* ---------- 观察日记（心情 / 家长备注） ---------- */
  function setMood(mood) { day().mood = mood; saveLater(); }
  function setNote(text) { day().note = String(text || '').slice(0, 200); saveLater(); }
  function getMood(key) { return (data.daily[key || todayKey()] || {}).mood || 0; }
  function getNote(key) { return (data.daily[key || todayKey()] || {}).note || ''; }

  /* ---------- 每日任务计数 / 宝箱 ---------- */
  function getCount(key) { return day().counts[key] || 0; }
  function addCount(key) { day().counts[key] = (day().counts[key] || 0) + 1; saveLater(); }
  function chestClaimed() { return !!day().chest; }
  function claimChest() { day().chest = true; saveLater(); }

  /* ---------- 星星 ---------- */
  function addStars(n, moduleName) {
    n = Math.max(0, Math.min(10, Math.round(n)));
    if (n <= 0) return 0;
    data.totalStars += n;
    data.lifetimeStars = (data.lifetimeStars || 0) + n;
    day().stars += n;
    if (moduleName && data.module[moduleName]) data.module[moduleName].stars += n;
    saveLater();
    if (onStarsCb) { try { onStarsCb(n, moduleName); } catch (e) {} }
    checkAchievements();
    return n;
  }

  /* ---------- 训练时长（秒） ---------- */
  function addSeconds(moduleName, sec) {
    if (!moduleName || sec <= 0) return;
    const d = day();
    d.sec[moduleName] = (d.sec[moduleName] || 0) + sec;
    saveLater();
  }

  function addVoicedSec(sec) {
    data.module.voice.voicedSec = (data.module.voice.voicedSec || 0) + sec;
    saveLater();
    checkAchievements();
  }

  /* ---------- 连续打卡天数 ---------- */
  function streak() {
    let n = 0;
    const cur = new Date();
    // 如果今天还没有星星，从昨天开始数（今天还没训练不算中断）
    if (!(day(dateKey(cur)).stars > 0)) cur.setDate(cur.getDate() - 1);
    for (let i = 0; i < 400; i++) {
      const k = dateKey(cur);
      if ((data.daily[k] && data.daily[k].stars > 0) ||
          (data.daily[k] && data.daily[k].sec && Object.keys(data.daily[k].sec).length)) {
        n++;
        cur.setDate(cur.getDate() - 1);
      } else break;
    }
    return n;
  }

  /* ---------- 每日康复计划 ---------- */
  function planDoneMap() {
    const k = todayKey();
    if (!data.planDone[k]) data.planDone[k] = {};
    return data.planDone[k];
  }
  function togglePlan(id) {
    const m = planDoneMap();
    if (m[id]) delete m[id]; else m[id] = true;
    saveLater();
    return !!m[id];
  }
  function addPlan(text) {
    const item = { id: 'c' + Date.now(), icon: '⭐', text: text.trim().slice(0, 30) };
    if (item.text) { data.plan.push(item); saveLater(); }
    return item;
  }
  function removePlan(id) {
    data.plan = data.plan.filter(p => p.id !== id);
    saveLater();
  }

  /* ---------- 成就 ---------- */
  function achTest(a) {
    const m = data.module;
    switch (a.id) {
      case 'first_sound': return m.voice.voicedSec >= 1;
      case 'first_word':  return m.words.learned.length >= 1;
      case 'first_sign':  return m.sign.learned.length >= 1;
      case 'listen_10':   return m.listen.correct >= 10;
      case 'speak_20':    return m.speak.doneItems.length >= 20;
      case 'stars_50':    return data.totalStars >= 50;
      case 'stars_200':   return data.totalStars >= 200;
      case 'week_streak': return streak() >= 7;
      case 'ling_7':      return lingStreak() >= 7;
      case 'sentence_10': return (m.words.sentences || 0) >= 10;
      case 'warmup_3':    return (m.speak.warmups || 0) >= 3;
      case 'tone_8':      return (m.listen.games.tone && m.listen.games.tone.correct >= 8);
      case 'mpt_5':       return (m.voice.mpt || []).some(r => r.sec >= 5);
      case 'memory_5':    return (m.listen.games.memory && m.listen.games.memory.correct >= 5);
      case 'cons_10': {
        const won = new Set();
        Object.keys(m.speak.best || {}).forEach(k => {
          if (k.startsWith('c-') && m.speak.best[k] >= 2) won.add(k.split('-')[1]);
        });
        return won.size >= 10;
      }
      case 'story_4':    return (m.words.storyCount || 0) >= 4;
      case 'guess_10':   return (m.sign.guess || 0) >= 10;
      case 'said_15':    return (m.words.saidWords || []).length >= 15;
      case 'final_10': {
        const wonF = new Set();
        Object.keys(m.speak.best || {}).forEach(k => {
          if (k.startsWith('f-') && m.speak.best[k] >= 2) wonF.add(k.split('-')[1]);
        });
        return wonF.size >= 10;
      }
      case 'song_8': {
        // 第六课（index 5）的完成项达到 8 个
        return m.speak.doneItems.filter(k => k.startsWith('5-')).length >= 8;
      }
      case 'pitch_3':   return (m.voice.pitchGames || 0) >= 3;
      case 'vol_3':     return (m.voice.volGames || 0) >= 3;
      case 'aac_20':    return (m.aac && m.aac.used >= 20);
      case 'span_4':    return (m.listen.spanBest || 0) >= 4;
      case 'dev_7':     return devStreak() >= 7;
      case 'shadow_5':  return (m.speak.shadowWins || 0) >= 5;
      case 'dlg_3':     return Object.values(m.words.dialogues || {}).reduce((s, x) => s + x, 0) >= 3;
      case 'print_1':   return (m.words.prints || 0) >= 1;
      case 'noise_hero': {
        const bn = m.listen.byNoise || {};
        return [2, 3].some(lv => bn[lv] && bn[lv].plays >= 1 && bn[lv].correct / (bn[lv].plays * 10) >= 0.7);
      }
      default: return false;
    }
  }
  function checkAchievements() {
    const won = [];
    for (const a of ACHIEVEMENTS) {
      if (!data.achievements[a.id] && achTest(a)) {
        data.achievements[a.id] = todayKey();
        won.push(a);
      }
    }
    if (won.length) {
      saveLater();
      if (onAchievementCb) { try { onAchievementCb(won); } catch (e) {} }
    }
    return won;
  }

  /* ---------- 林氏六音听检 ---------- */
  function lingToday() {
    return data.module.ling.history[todayKey()] || null;
  }
  function saveLingResult(score, total, missed) {
    const m = data.module.ling;
    m.history[todayKey()] = { score, total, missed: (missed || []).slice() };
    m.lastMissed = (missed || []).slice();
    const keys = Object.keys(m.history).sort();
    while (keys.length > 90) delete m.history[keys.shift()];
    addTrace('ling', `听检 ${score}/${total}`);
    saveLater();
    checkAchievements();
  }
  function lingStreak() {
    let n = 0;
    const cur = new Date();
    if (!lingToday()) cur.setDate(cur.getDate() - 1);
    for (let i = 0; i < 400; i++) {
      const k = dateKey(cur);
      const rec = data.module.ling.history[k];
      if (rec && rec.total > 0) { n++; cur.setDate(cur.getDate() - 1); }
      else break;
    }
    return n;
  }

  /* ---------- 漏音趋势分析（近 30 天：高频漏听 + 连续 5 次持续漏听） ---------- */
  function lingMissTrend() {
    const h = data.module.ling.history;
    const days = [];
    for (let i = 0; i < 30; i++) {
      const dt = new Date(); dt.setDate(dt.getDate() - i);
      const k = dateKey(dt);
      if (h[k] && h[k].total > 0) days.push({ k, missed: h[k].missed || [] });
    }
    const missCount = {};
    days.forEach(d => d.missed.forEach(m => { missCount[m] = (missCount[m] || 0) + 1; }));
    const recent5 = days.slice(0, 5);   // 最近 5 次听检（倒序）
    const persistent = recent5.length >= 5
      ? Object.keys(missCount).filter(m => recent5.every(d => d.missed.includes(m)))
      : [];
    const sorted = Object.entries(missCount).sort((a, b) => b[1] - a[1]);
    return { checkDays: days.length, missCount: sorted, persistent };
  }

  /* ---------- 发音模块：最佳成绩 / 热身操 ---------- */
  function setSpeakBest(key, stars) {
    const m = data.module.speak;
    const prev = m.best[key] || 0;
    if (stars > prev) { m.best[key] = stars; saveLater(); }
    return stars > prev;
  }
  function speakWeakKeys() {
    const m = data.module.speak;
    return m.doneItems.filter(k => (m.best[k] || 0) < 2);
  }
  function addWarmup() {
    data.module.speak.warmups = (data.module.speak.warmups || 0) + 1;
    saveLater(); checkAchievements();
  }

  /* ---------- 听辨游戏战绩（可按当时噪声档位分账） ---------- */
  function addListenGame(id, correct, noiseLv) {
    const g = data.module.listen.games;
    g[id] = g[id] || { plays: 0, correct: 0 };
    g[id].plays++;
    g[id].correct += correct;
    if (noiseLv != null && noiseLv >= 0 && noiseLv <= 3) {
      const bn = data.module.listen.byNoise = data.module.listen.byNoise || {};
      bn[noiseLv] = bn[noiseLv] || { plays: 0, correct: 0 };
      bn[noiseLv].plays++;
      bn[noiseLv].correct += correct;
    }
    saveLater();
    checkAchievements();
  }

  /* ---------- 最长声时（MPT） ---------- */
  function addMpt(sec) {
    const m = data.module.voice;
    m.mpt = m.mpt || [];
    m.mpt.push({ date: todayKey(), sec: +sec.toFixed(1) });
    m.mpt = m.mpt.slice(-30);
    addTrace('mpt', `长音 ${sec.toFixed(1)} 秒`);
    saveLater();
    checkAchievements();
    return mptBest();
  }
  function mptBest() {
    const m = data.module.voice;
    return (m.mpt || []).reduce((s, r) => Math.max(s, r.sec), 0);
  }

  /* ---------- 句子工厂 / 情景剧场 ---------- */
  function addSentence() {
    data.module.words.sentences = (data.module.words.sentences || 0) + 1;
    saveLater(); checkAchievements();
  }
  function addStoryDone() {
    data.module.words.storyCount = (data.module.words.storyCount || 0) + 1;
    saveLater(); checkAchievements();
  }
  function addDrama() {
    data.module.sign.dramas = (data.module.sign.dramas || 0) + 1;
    saveLater(); checkAchievements();
  }

  /* ---------- 听辨游戏难度（按历史正确率 1~3 阶自适应） ---------- */
  function getGameLevel(id) {
    const g = data.module.listen.games[id];
    if (!g || !g.plays) return 1;
    const ratio = g.correct / (g.plays * 10);
    return ratio >= 0.8 ? 3 : ratio >= 0.55 ? 2 : 1;
  }

  /* ---------- 亲子猜手语 / 说词 ---------- */
  function addGuess() {
    data.module.sign.guess = (data.module.sign.guess || 0) + 1;
    saveLater(); checkAchievements();
  }
  function addSaidWord(w) {
    const m = data.module.words;
    if (m.saidWords.includes(w)) return false;
    m.saidWords.push(w);
    saveLater(); checkAchievements();
    return true;
  }

  /* ---------- 数据导出时间 ---------- */
  function markExported() { data.settings.lastExport = todayKey(); saveLater(false); }
  function needExportRemind() {
    const last = data.settings.lastExport;
    if (!last) return Object.keys(data.daily).length >= 3; // 用了 3 天以上从未导出
    return (Date.now() - new Date(last + 'T00:00:00').getTime()) / 86400000 >= 7;
  }

  /* ---------- 语言清晰度自评（家长每 7 天评一次，CAP 简化 5 档） ---------- */
  const CAP_LEVELS = [
    '主要靠手势交流，口语几乎听不懂',
    '只有最熟悉的几个词能被听懂',
    '大约一半的话能被听懂',
    '大部分话能听懂，个别字音不准',
    '接近同龄孩子，说话基本都听得懂',
  ];
  function capLast() {
    const log = data.module.speak.capLog || [];
    return log.length ? log[log.length - 1] : null;
  }
  function canRateCap() {
    const last = capLast();
    if (!last) return true;
    return (Date.now() - new Date(last.date + 'T00:00:00').getTime()) / 86400000 >= 7;
  }
  function addCap(score) {
    data.module.speak.capLog = data.module.speak.capLog || [];
    data.module.speak.capLog.push({ date: todayKey(), score });
    data.module.speak.capLog = data.module.speak.capLog.slice(-26); // 保留半年
    saveLater();
    return true;
  }

  /* ---------- 超音段游戏计数 / 每周目标 ---------- */
  function addVoiceGame(kind) {
    const m = data.module.voice;
    if (kind === 'pitch') m.pitchGames = (m.pitchGames || 0) + 1;
    else if (kind === 'vol') m.volGames = (m.volGames || 0) + 1;
    else m[kind + 'Games'] = (m[kind + 'Games'] || 0) + 1;   // soft/glide/tune/rhythm/hold 等
    saveLater(); checkAchievements();
  }
  /* 本周（最近 7 天）训练分钟数与目标 */
  function weekMinutes() {
    let sec = 0;
    for (let i = 0; i < 7; i++) {
      const dt = new Date(); dt.setDate(dt.getDate() - i);
      const rec = data.daily[dateKey(dt)];
      if (rec && rec.sec) sec += Object.values(rec.sec).reduce((s, x) => s + x, 0);
    }
    return Math.round(sec / 60);
  }

  /* ---------- 每日学习快照（成长曲线数据源） ---------- */
  function snapToday() {
    const d = day();
    d.snap = {
      words: data.module.words.learned.length,
      signs: data.module.sign.learned.length,
      speakDone: data.module.speak.doneItems.length,
      stars: data.lifetimeStars,
    };
    saveLater(false);
  }

  function isRecord(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }
  function isProfilePayload(value) {
    // 旧版可以没有版本号、设置或新模块，但记录容器必须是对象。
    return isRecord(value) && isRecord(value.module) && isRecord(value.daily);
  }

  /* ---------- 多档案全量备份（换设备不丢任何一个孩子） ---------- */
  function exportAllProfiles() {
    const reg = ProfileMgr.list();
    const profiles = {};
    reg.forEach(p => {
      try { profiles[p.id] = JSON.parse(localStorage.getItem(ProfileMgr.keyOf(p.id))) || null; } catch (e) { profiles[p.id] = null; }
    });
    return {
      type: 'xingyu-full-backup',
      version: 1,
      exportedAt: todayKey(),
      activeId,
      registry: reg,
      profiles,
    };
  }
  /**
   * 恢复全量备份。
   * mode='all'：整包恢复（覆盖本机注册表与全部档案数据，并清掉备份里没有的旧档案）
   * mode='one'：把备份中的 targetId 恢复为本机新副本，返回新档案信息，绝不沿用源 id
   */
  function importFullBackup(obj, mode, targetId) {
    if (!isRecord(obj) || obj.type !== 'xingyu-full-backup'
      || !Array.isArray(obj.registry) || !isRecord(obj.profiles)) return false;
    if (mode === 'one') {
      const srcMeta = obj.registry.find(p => p && p.id === targetId);
      const src = Object.prototype.hasOwnProperty.call(obj.profiles, targetId)
        ? obj.profiles[targetId] : null;
      if (!srcMeta || !isProfilePayload(src)) return false;

      const reg = ProfileMgr.list();
      const sourceName = String(srcMeta.name || '小朋友').trim() || '小朋友';
      const copyName = n => {
        const suffix = '副本' + (n === 1 ? '' : n);
        let stem = '';
        for (const ch of sourceName) {
          if ((stem + ch + suffix).length > 8) break;
          stem += ch;
        }
        return stem + suffix;
      };
      let name = copyName(1);
      for (let n = 2; reg.some(p => p.name === name); n++) name = copyName(n);

      let writtenKey;
      try {
        const prefix = 'p' + Date.now();
        let id = prefix;
        for (let n = 2; id === targetId || reg.some(p => p.id === id)
          || localStorage.getItem(ProfileMgr.keyOf(id)) !== null; n++) id = prefix + '-' + n;
        const key = ProfileMgr.keyOf(id);
        const copy = { ...src, settings: { ...src.settings, name } };
        localStorage.setItem(key, JSON.stringify(copy));
        writtenKey = key;
        // 数据写入成功后才登记；登记失败时清掉未登记的副本。
        localStorage.setItem(PROFILE_REG_KEY, JSON.stringify([...reg, { id, name }]));
        return { id, name };
      } catch (e) {
        if (writtenKey) { try { localStorage.removeItem(writtenKey); } catch (e) {} }
        return false;
      }
    }
    if (!obj.registry.length || !canLeaveProfile()) return false;
    const ids = new Set();
    const updates = new Map();
    const written = [];
    const put = (key, value) => value === null
      ? localStorage.removeItem(key) : localStorage.setItem(key, value);
    try {
      // 应用备份会用 null 表示合法空档案；缺键不是空档案，必须在写入前拒绝。
      for (const p of obj.registry) {
        if (!isRecord(p) || typeof p.id !== 'string' || !p.id.trim()
          || typeof p.name !== 'string' || ids.has(p.id)
          || !Object.prototype.hasOwnProperty.call(obj.profiles, p.id)) return false;
        const value = obj.profiles[p.id];
        if (value !== null && !isProfilePayload(value)) return false;
        ids.add(p.id);
        updates.set(ProfileMgr.keyOf(p.id), value === null ? null : JSON.stringify(value));
      }
      const restoredId = ids.has(obj.activeId) ? obj.activeId : obj.registry[0].id;
      updates.set(PROFILE_REG_KEY, JSON.stringify(obj.registry));
      updates.set(PROFILE_ACTIVE_KEY, restoredId);
      // 整包可能换回相同字节；仍须让先前打开的页面识别这次替换。
      const revision = Number(localStorage.getItem(PROFILE_RESTORE_REV_KEY));
      updates.set(PROFILE_RESTORE_REV_KEY, String(Number.isSafeInteger(revision) && revision >= 0 && revision < Number.MAX_SAFE_INTEGER ? revision + 1 : 1));
      ProfileMgr.list().forEach(p => {
        if (!ids.has(p.id)) updates.set(ProfileMgr.keyOf(p.id), null);
      });

      // 先读取本轮涉及的键，只回滚已经成功写入且确实改变过的键。
      const previous = new Map([...updates.keys()].map(key => [key, localStorage.getItem(key)]));
      for (const [key, value] of updates) {
        const oldValue = previous.get(key);
        if (value === oldValue) continue;
        put(key, value);
        written.push([key, oldValue]);
      }
    } catch (e) {
      for (const [key, oldValue] of written.reverse()) {
        try { put(key, oldValue); } catch (rollbackError) {}
      }
      return false;
    }
    // 刷新前仍是旧页面内存，延迟保存与 beforeunload 都不得写回旧档案。
    skipSaveUntilReload = true;
    clearPendingSave();
    return true;
  }

  /* ---------- 数据导入 ---------- */
  function importData(obj) {
    if (!isProfilePayload(obj)) return 'invalid';
    const base = defaults();
    const mod = {};
    for (const k of Object.keys(base.module)) {
      mod[k] = Object.assign({}, base.module[k], obj.module[k] || {});
    }
    const next = Object.assign(base, obj, {
      settings: Object.assign(base.settings, obj.settings || {}),
      module: mod,
    });
    // 兼容旧导出文件：噪声开关（布尔）→ 档位（数字）
    if (typeof next.settings.noise === 'boolean') next.settings.noise = next.settings.noise ? 2 : 0;
    if (typeof next.settings.noise !== 'number' || next.settings.noise < 0 || next.settings.noise > 3) next.settings.noise = 0;
    return replaceCurrentData(next);
  }

  /* ---------- 导出 / 重置 ---------- */
  function exportText() { return JSON.stringify(data, null, 2); }
  function resetAll() { return replaceCurrentData(defaults()); }

  /* ---------- 装扮商店 ---------- */
  const DRESS_ITEMS = [
    { id: 'd_crown',  type: 'hat',     emoji: '👑', name: '小皇冠', price: 30 },
    { id: 'd_grad',   type: 'hat',     emoji: '🎓', name: '毕业帽', price: 25 },
    { id: 'd_top',    type: 'hat',     emoji: '🎩', name: '绅士帽', price: 20 },
    { id: 'd_cowboy', type: 'hat',     emoji: '🤠', name: '牛仔帽', price: 15 },
    { id: 'd_sun',    type: 'glasses', emoji: '🕶️', name: '墨镜',   price: 20 },
    { id: 'd_swim',   type: 'glasses', emoji: '🥽', name: '泳镜',   price: 15 },
    { id: 'd_eye',    type: 'glasses', emoji: '👓', name: '小眼镜', price: 12 },
  ];
  function buyDress(id) {
    const item = DRESS_ITEMS.find(x => x.id === id);
    if (!item || data.settings.ownedDress.includes(id) || data.totalStars < item.price) return false;
    data.totalStars -= item.price;
    data.settings.ownedDress.push(id);
    data.dressLog.push({ id, date: todayKey(), price: item.price });
    saveLater();
    return true;
  }
  function wearDress(id) {
    const item = DRESS_ITEMS.find(x => x.id === id);
    if (!item || !data.settings.ownedDress.includes(id)) return false;
    data.settings[item.type] = data.settings[item.type] === id ? '' : id;  // 再点一次可摘下
    saveLater();
    return true;
  }

  /* ---------- AAC 沟通板使用计数 ---------- */
  function addAacUse() {
    data.module.aac = data.module.aac || { used: 0, recent: [], freq: {} };
    data.module.aac.used++;
    saveLater(); checkAchievements();
  }
  function pushAacRecent(w) {
    const a = data.module.aac = data.module.aac || { used: 0, recent: [], freq: {} };
    a.freq = a.freq || {};                 // 老档案迁移（第一百零五轮）
    a.freq[w] = (a.freq[w] || 0) + 1;      // 高频表达统计，供康复周报 Top5
    a.recent = a.recent.filter(x => x !== w);
    a.recent.unshift(w);
    a.recent = a.recent.slice(0, 8);
    saveLater();
  }
  /* 家长自定义常用语（AAC 沟通板，最多 12 条） */
  function aacCustomList() {
    return ((data.module.aac || {}).custom || []).slice();
  }
  function addAacCustom(text) {
    const a = data.module.aac = data.module.aac || { used: 0, recent: [] };
    a.custom = a.custom || [];
    const t = String(text || '').trim().slice(0, 20);
    if (!t || a.custom.includes(t) || a.custom.length >= 12) return false;
    a.custom.push(t);
    saveLater();
    return true;
  }
  function removeAacCustom(text) {
    const a = data.module.aac;
    if (!a || !a.custom || !a.custom.includes(text)) return false;
    a.custom = a.custom.filter(x => x !== text);
    saveLater();
    return true;
  }
  /* 我的最爱收藏夹（AAC 高频表达，最多 12 条） */
  function aacFavList() {
    return ((data.module.aac || {}).favorites || []).slice();
  }
  function toggleAacFav(text) {
    const a = data.module.aac = data.module.aac || { used: 0, recent: [] };
    a.favorites = a.favorites || [];
    const t = String(text || '').trim().slice(0, 20);
    if (!t) return null;
    const i = a.favorites.indexOf(t);
    if (i >= 0) { a.favorites.splice(i, 1); saveLater(); return false; }   // 已取消
    if (a.favorites.length >= 12) return null;                              // 已满
    a.favorites.push(t);
    saveLater();
    return true;                                                            // 已收藏
  }

  /* ---------- 助听设备每日晨检 ---------- */
  const DEV_ITEMS = [
    { id: 'battery', icon: '🔋', text: '电池有电 / 耳蜗充满电' },
    { id: 'wear',   icon: '🎧', text: '戴上不啸叫、无松脱' },
    { id: 'clean',  icon: '🧻', text: '耳模 / 导线擦拭干净' },
    { id: 'listen', icon: '👂', text: '家长试听：声音正常' },
    { id: 'dry',    icon: '💧', text: '昨晚已放干燥盒除潮' },
  ];
  function devDone(key) {
    return (data.devCheck[key || todayKey()] || []).slice();
  }
  function toggleDev(id) {
    const k = todayKey();
    const list = data.devCheck[k] = data.devCheck[k] || [];
    const i = list.indexOf(id);
    if (i >= 0) list.splice(i, 1); else list.push(id);
    // 只保留最近 90 天
    const keys = Object.keys(data.devCheck).sort();
    while (keys.length > 90) delete data.devCheck[keys.shift()];
    saveLater();
    return { on: i < 0, all: devAllDone() };
  }
  function devAllDone(key) {
    const done = data.devCheck[key || todayKey()] || [];
    return DEV_ITEMS.every(x => done.includes(x.id));
  }
  function devStreak() {
    let n = 0;
    const cur = new Date();
    if (!devAllDone(dateKey(cur))) cur.setDate(cur.getDate() - 1);
    for (let i = 0; i < 400; i++) {
      if (devAllDone(dateKey(cur))) { n++; cur.setDate(cur.getDate() - 1); }
      else break;
    }
    return n;
  }
  function devDays(keys) { // 给定日期数组里完成晨检的天数
    return keys.filter(k => devAllDone(k)).length;
  }
  /* 全部打勾时发 1 颗星（每天仅一次） */
  function giveDevStar() {
    if (!devAllDone()) return false;
    const d = day();
    if (d.devStar) return false;
    d.devStar = true;
    addStars(1, null);
    return true;
  }

  /* ---------- 设备保养周期：干燥除湿（默认 3 天）/ 电池更换（默认 10 天） ----------
   * 第九十二轮：打卡记录上次时间，到期（≥周期）触发健康小屋与首页提醒条 */
  function careCfg() {
    if (!data.module.health) data.module.health = {};
    const h = data.module.health;
    if (!h.care) h.care = { dry: { last: '', cycle: 3 }, battery: { last: '', cycle: 10 } };
    if (!h.care.dry) h.care.dry = { last: '', cycle: 3 };
    if (!h.care.battery) h.care.battery = { last: '', cycle: 10 };
    return h.care;
  }
  function careTick(kind) {
    const c = careCfg();
    if (!c[kind]) return;
    c[kind].last = todayKey();
    addTrace('care', (kind === 'dry' ? '设备干燥除湿' : '更换设备电池') + '打卡');
    saveLater();
    checkAchievements();
  }
  function careSetCycle(kind, days) {
    const c = careCfg();
    if (!c[kind]) return;
    c[kind].cycle = Math.max(1, Math.min(60, Math.round(days)));
    saveLater();
  }
  function careDue() {
    const c = careCfg();
    const calc = it => {
      const days = it.last ? Math.max(0, Math.round((Date.parse(todayKey()) - Date.parse(it.last)) / 86400000)) : -1;
      return { last: it.last, days, cycle: it.cycle, never: !it.last, due: !!it.last && days >= it.cycle };
    };
    return { dry: calc(c.dry), battery: calc(c.battery) };
  }

  /* ---------- 听觉记忆广度 / 生活对话 ---------- */
  function setSpanBest(n) {
    if ((data.module.listen.spanBest || 0) >= n) return false;
    data.module.listen.spanBest = n;
    saveLater(); checkAchievements();
    return true;
  }
  function addDialogue(id) {
    const dg = data.module.words.dialogues = data.module.words.dialogues || {};
    dg[id] = (dg[id] || 0) + 1;
    saveLater(); checkAchievements();
    return dg[id];
  }
  /* 复述挑战成功句数 / 词卡打印次数 */
  function addShadowWin() {
    data.module.speak.shadowWins = (data.module.speak.shadowWins || 0) + 1;
    saveLater(); checkAchievements();
  }
  function addPrint() {
    data.module.words.prints = (data.module.words.prints || 0) + 1;
    saveLater(); checkAchievements();
  }

  /* ---------- 多档案管理 ---------- */
  function profileId() { return activeId; }
  function profileName() {
    const p = ProfileMgr.list().find(x => x.id === activeId);
    return p ? p.name : '小朋友';
  }
  function createProfile(name) {
    if (!canLeaveProfile()) return null;
    const nm = String(name || '').trim().slice(0, 8) || '小朋友';
    let id = 'p' + Date.now() + Math.floor(Math.random() * 1000);   // 随机后缀防同毫秒撞 id
    while (ProfileMgr.list().some(p => p.id === id)) id = 'p' + Date.now() + Math.floor(Math.random() * 1000);
    const arr = ProfileMgr.list();
    arr.push({ id, name: nm });
    ProfileMgr.saveReg(arr);
    return id;
  }
  function switchProfile(id) {
    if (id === activeId || !ProfileMgr.list().some(p => p.id === id) || !canLeaveProfile()) return false;
    localStorage.setItem(PROFILE_ACTIVE_KEY, id);
    location.reload();
    return true;
  }
  function removeProfile(id) {
    const arr = ProfileMgr.list();
    if (arr.length <= 1 || !arr.some(p => p.id === id) || (id === activeId && !canLeaveProfile())) return false;
    try { localStorage.removeItem(ProfileMgr.keyOf(id)); } catch (e) {}
    ProfileMgr.saveReg(arr.filter(p => p.id !== id));
    if (id === activeId) {
      skipSaveUntilReload = true;
      clearPendingSave();
      localStorage.setItem(PROFILE_ACTIVE_KEY, arr.filter(p => p.id !== id)[0].id);
      location.reload();
    }
    return true;
  }

  /* ---------- 今日训练引导（家长一键带练，五步走完约 15 分钟） ---------- */
  function coachSteps() {
    const c = day().coach;
    return [
      { icon: '🔧', name: '助听设备晨检', tip: '花 1 分钟检查设备', done: () => devAllDone(), nav: 'health' },
      { icon: '📋', name: '林氏六音听检', tip: '确认小耳朵今天在线', done: () => !!lingToday(), nav: 'listen' },
      { icon: '🎧', name: '玩 1 局听辨游戏', tip: '推荐从"察知"类开始', done: () => getCount('game') >= 1, nav: 'listen' },
      { icon: '🗣️', name: '跟读 3 次发音', tip: '先做口部热身操更好', done: () => getCount('say') >= 3, nav: 'speak' },
      { icon: '📖', name: '学会 1 个新词', tip: '看图学词，大声说一遍', done: () => c && data.module.words.learned.length > c.words0, nav: 'words' },
    ];
  }
  function coachState() { return day().coach || null; }
  function coachStart() {
    const d = day();
    if (!d.coach) {
      d.coach = { step: 0, words0: data.module.words.learned.length, done: false };
      saveLater();
    }
    return d.coach;
  }
  /* 渲染首页时调用：自动跳过已完成步骤；全部完成返回 'finished'（首次返回 'just-finished'） */
  function coachCheck() {
    const c = day().coach;
    if (!c || c.done) return c && c.done ? 'finished' : null;
    const steps = coachSteps();
    while (c.step < steps.length && steps[c.step].done()) c.step++;
    if (c.step >= steps.length) {
      c.done = true;
      saveLater();
      return 'just-finished';
    }
    saveLater();
    return { stepIdx: c.step, step: steps[c.step], total: steps.length };
  }
  function coachSkip() {
    const c = day().coach;
    if (!c || c.done) return;
    c.step++;
    saveLater();
  }

  /* ---------- 手语错题记录（测验答错的手语优先复习） ---------- */
  function signWrong(w, ok) {
    const m = data.module.sign;
    m.wrong = m.wrong || {};
    if (ok) delete m.wrong[w];
    else m.wrong[w] = (m.wrong[w] || 0) + 1;
    saveLater();
  }
  function signWrongList() {
    return Object.entries(data.module.sign.wrong || {})
      .sort((a, b) => b[1] - a[1]).map(x => x[0]);
  }

  /* ---------- 今日足迹事件日志（首页交互时间线数据源） ---------- */
  function addTrace(kind, detail) {
    const arr = day().trace = day().trace || [];
    arr.push({ t: Date.now(), k: kind, d: String(detail || '').slice(0, 40) });
    if (arr.length > 30) arr.shift();
    saveLater();
  }
  function getTraces() { return (day().trace || []).slice(); }

  /* ---------- 图词配对难度（按完美通关比例 1~3 阶自适应） ---------- */
  function addMatchResult(perfect) {
    const st = data.module.words.matchStats = data.module.words.matchStats || { plays: 0, perfect: 0 };
    st.plays++;
    if (perfect) st.perfect++;
    saveLater();
  }
  function getMatchLevel() {
    const st = data.module.words.matchStats;
    if (!st || st.plays < 2) return 1;
    const ratio = st.perfect / st.plays;
    return ratio >= 0.6 ? 3 : ratio >= 0.3 ? 2 : 1;
  }

  /* ---------- 噪声档位自适应推荐（按听辨战绩：从安静到嘈杂教室递进） ---------- */
  const NOISE_META = [
    { lv: 0, icon: '🔇', name: '安静' },
    { lv: 1, icon: '🌿', name: '低' },
    { lv: 2, icon: '🗣️', name: '中' },
    { lv: 3, icon: '📢', name: '高' },
  ];
  function noiseRecommend() {
    const m = data.module.listen;
    const plays = Object.values(m.games || {}).reduce((s, g) => s + (g.plays || 0), 0);
    if (!plays) return { lv: 0, ratio: 0, text: '先在安静环境练习，熟练后再加噪声' };
    const ratio = m.correct / Math.max(1, m.rounds);   // 每局 10 题
    let lv = 0;
    if (ratio >= 0.85) lv = 3;
    else if (ratio >= 0.65) lv = 2;
    else if (ratio >= 0.45) lv = 1;
    const meta = NOISE_META[lv];
    return {
      lv, ratio,
      text: `最近正确率 ${Math.round(ratio * 100)}%，建议「${meta.name}」档`,
    };
  }

  return {
    get data() { return data; },
    achievements: ACHIEVEMENTS,
    todayKey, dateKey, day,
    noiseMeta: NOISE_META, noiseRecommend,
    profileId, profileName, createProfile, switchProfile, removeProfile,
    profileList: ProfileMgr.list,
    coachState, coachStart, coachCheck, coachSkip, coachSteps,
    signWrong, signWrongList,
    addStars, addSeconds, addVoicedSec, streak, addTrace, getTraces,
    togglePlan, addPlan, removePlan, planDoneMap,
    checkAchievements, exportText, resetAll,
    lingToday, saveLingResult, lingStreak, lingMissTrend,
    setSpeakBest, speakWeakKeys, addWarmup,
    addListenGame, addSentence, addDrama, importData,
    addMpt, mptBest,
    getCount, addCount, chestClaimed, claimChest,
    setMood, setNote, getMood, getNote, addStoryDone,
    getGameLevel, addGuess, addSaidWord, markExported, needExportRemind,
    capLast, canRateCap, addCap, capLevels: CAP_LEVELS,
    exportAllProfiles, importFullBackup,
    addVoiceGame, weekMinutes,
    buyDress, wearDress, dressItems: DRESS_ITEMS,
    addAacUse, pushAacRecent, aacCustomList, addAacCustom, removeAacCustom, aacFavList, toggleAacFav, snapToday,
    devItems: DEV_ITEMS, devDone, toggleDev, devAllDone, devStreak, devDays, giveDevStar,
    careTick, careSetCycle, careDue,
    setSpanBest, addDialogue, addShadowWin, addPrint, addMatchResult, getMatchLevel,
    save: saveNow,
    saveNow, flushPendingSave, exportUnsavedDraft,
    get saveIssue() { return saveIssue; },
    hasUnsavedEdits: () => pendingEdit,
    onSaveIssue(cb) { onSaveIssue = cb; },
    onStars(cb) { onStarsCb = cb; },
    onAchievement(cb) { onAchievementCb = cb; },
  };
})();

window.addEventListener('beforeunload', e => {
  Store.flushPendingSave();
  if (Store.hasUnsavedEdits()) {
    e.preventDefault();
    e.returnValue = '';
  }
});
window.addEventListener('pagehide', () => Store.flushPendingSave());
