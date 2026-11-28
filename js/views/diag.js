'use strict';
/* ============================================================
 * 系统自检 · #/diag
 * 一键健康检查：视图渲染 / Store API / 数据完整性 /
 * 设备能力（TTS·麦克风·SW·存储），可复制报告。
 * 供家长、康复老师与维护者排查问题使用。
 * ============================================================ */

window.Views = window.Views || {};

Views.diag = (() => {
  const items = [];   // {name, ok, detail}
  let reportText = '';

  function check(name, fn) {
    try {
      const detail = fn();
      items.push({ name, ok: true, detail: detail || '' });
    } catch (e) {
      items.push({ name, ok: false, detail: e && e.message || String(e) });
    }
  }

  function runAll() {
    items.length = 0;

    /* 1. 数据层 API 完整性 */
    check('数据层 Store API', () => {
      const need = ['data', 'addStars', 'addSeconds', 'lingToday', 'saveLingResult', 'lingStreak', 'lingMissTrend',
        'setSpeakBest', 'speakWeakKeys', 'addWarmup', 'addListenGame', 'addSentence', 'addDrama',
        'addMpt', 'mptBest', 'getCount', 'addCount', 'chestClaimed', 'claimChest',
        'setMood', 'setNote', 'getMood', 'getNote', 'addStoryDone', 'getGameLevel',
        'addGuess', 'addSaidWord', 'markExported', 'needExportRemind', 'capLast', 'canRateCap', 'addCap',
        'addVoiceGame', 'weekMinutes', 'buyDress', 'wearDress', 'addAacUse', 'pushAacRecent',
        'snapToday', 'importData', 'exportText', 'resetAll', 'save', 'saveNow', 'streak',
        /* 多档案 */ 'profileId', 'profileName', 'createProfile', 'switchProfile', 'removeProfile', 'profileList',
        /* 今日训练引导 */ 'coachState', 'coachStart', 'coachCheck', 'coachSkip', 'coachSteps',
        /* 手语错题 */ 'signWrong', 'signWrongList',
        /* 噪声档位 */ 'noiseMeta', 'noiseRecommend',
        /* 晨检 */ 'devItems', 'devDone', 'toggleDev', 'devAllDone', 'devStreak', 'giveDevStar',
        /* 记忆广度/对话/复述/打印 */ 'setSpanBest', 'addDialogue', 'addShadowWin', 'addPrint',
        /* AAC 自定义与收藏 */ 'aacCustomList', 'addAacCustom', 'removeAacCustom', 'aacFavList', 'toggleAacFav',
        /* 全量备份 */ 'exportAllProfiles', 'importFullBackup'];
      const dataMembers = { data: 1, noiseMeta: 1, devItems: 1, achievements: 1, capLevels: 1, dressItems: 1, profileList: 0 };
      const missing = need.filter(k => typeof Store[k] !== 'function' && !dataMembers[k]);
      if (missing.length) throw new Error('缺少 API: ' + missing.join(','));
      return need.length + ' 个接口全部就绪';
    });

    /* 1b. 内容库规模 */
    check('内容库规模', () => {
      const w = [];
      if ((window.SPEAK_TOTAL || 0) < 50) throw new Error('发音课程数量异常: ' + window.SPEAK_TOTAL);
      w.push('课程 ' + window.SPEAK_TOTAL);
      if ((window.WORD_POOL || []).length < 120) throw new Error('词库数量异常: ' + (window.WORD_POOL || []).length);
      w.push('词库 ' + window.WORD_POOL.length);
      if ((window.SIGN_TOTAL || 0) < 79) throw new Error('手语数量异常: ' + window.SIGN_TOTAL);
      w.push('手语 ' + window.SIGN_TOTAL);
      if ((window.SHADOW_SENTS || []).length < 57) throw new Error('复述句库异常: ' + (window.SHADOW_SENTS || []).length);
      w.push('复述句 ' + window.SHADOW_SENTS.length);
      const map = window.SPEAK_MAP;
      const phones = map ? map.consonants.reduce((s, g) => s + g.list.length, 0) + map.finals.reduce((s, g) => s + g.list.length, 0) : 0;
      if (phones < 41) throw new Error('声韵音位数异常: ' + phones);
      w.push('声韵 ' + phones + ' 音');
      if (Snd.animalNames.length < 15) throw new Error('音效库异常: ' + Snd.animalNames.length);
      w.push('音效 ' + Snd.animalNames.length);
      return w.join(' · ');
    });

    /* 2. localStorage 可写 */
    check('本地存储可读写', () => {
      const k = '__diag_test__';
      localStorage.setItem(k, '1');
      if (localStorage.getItem(k) !== '1') throw new Error('读取失败');
      localStorage.removeItem(k);
      const size = (localStorage.getItem('xingyu.kangjian.v1') || '').length;
      return '正常（数据体积 ' + Math.round(size / 1024) + ' KB）';
    });

    /* 3. 数据完整性 */
    check('训练数据完整性', () => {
      const d = Store.data;
      if (!d.module || !d.module.speak || !d.module.listen) throw new Error('module 结构缺失');
      if (typeof d.totalStars !== 'number') throw new Error('星星数据异常');
      if (!Array.isArray(d.plan)) throw new Error('计划数据异常');
      return '星星 ' + d.totalStars + '（累计 ' + (d.lifetimeStars || 0) + '）· 发音 ' +
        d.module.speak.doneItems.length + ' 项 · 词汇 ' + d.module.words.learned.length +
        ' · 手语 ' + d.module.sign.learned.length;
    });

    /* 4. 成就定义 */
    check('成就系统', () => {
      if (Store.achievements.length < 29) throw new Error('成就数量异常: ' + Store.achievements.length);
      const won = Object.keys(Store.data.achievements).length;
      return Store.achievements.length + ' 枚已定义，已解锁 ' + won;
    });

    /* 5. 各视图渲染（隐藏容器逐个渲染收集错误） */
    check('全部页面渲染', () => {
      const ids = ['home', 'voice', 'speak', 'listen', 'sign', 'words', 'aac', 'health'];
      const holder = document.createElement('div');
      holder.style.cssText = 'position:absolute;left:-9999px;width:400px;';
      document.body.appendChild(holder);
      const broken = [];
      ids.forEach(id => {
        try {
          const v = Views[id];
          if (!v) throw new Error('视图不存在');
          holder.innerHTML = '';
          v.render(holder);
          if (!holder.innerHTML || holder.innerHTML.length < 50) throw new Error('渲染内容为空');
        } catch (e) { broken.push(id + ': ' + (e.message || e)); }
      });
      document.body.removeChild(holder);
      if (broken.length) throw new Error(broken.join('；'));
      return ids.length + ' 个页面全部渲染正常';
    });

    /* 6. 声音引擎能力 */
    check('声音合成（Web Audio）', () => {
      const c = Snd.ensure();
      if (!c) throw new Error('AudioContext 不可用');
      Snd.tone(660, 0.1, { vol: 0.15 });
      return '正常 · 采样率 ' + c.sampleRate;
    });
    check('语音播报（TTS）', () => {
      if (!('speechSynthesis' in window)) return '不支持（示范朗读将静音，其它功能不受影响）';
      const vs = speechSynthesis.getVoices();
      const zh = vs.filter(v => /zh|Chinese/i.test(v.lang + v.name)).length;
      return '支持 · ' + vs.length + ' 个语音（中文 ' + zh + ' 个）';
    });
    check('麦克风（跟读评分用）', () => {
      if (!window.isSecureContext) return '当前非本地服务器/https 打开，麦克风不可用（请用 start.bat 启动）';
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return '浏览器不支持';
      return '可用（权限未测试，进入声音魔法屋时会询问）';
    });
    check('录音回放（MediaRecorder）', () => 'MediaRecorder ' + (('MediaRecorder' in window) ? '支持' : '不支持（将隐藏回放按钮）'));
    check('离线缓存（Service Worker）', () => {
      if (!('serviceWorker' in navigator)) return '不支持（在线使用不受影响）';
      return (navigator.serviceWorker.controller ? '已启用 · 可离线使用' : '未激活（刷新一次页面后生效）');
    });

    /* 7. 版本信息 */
    check('版本信息', () => '星语乐园 · 第 100 轮构建 · ' + new Date().toLocaleString('zh-CN'));

    /* 汇总 */
    const fail = items.filter(x => !x.ok);
    reportText = '【星语乐园 · 系统自检】\n' + items.map(x =>
      (x.ok ? '✓ ' : '✗ ') + x.name + (x.detail ? ' — ' + x.detail : '')).join('\n') +
      '\n\n结论：' + (fail.length ? '发现 ' + fail.length + ' 项异常' : '全部正常 🎉');
    return fail.length;
  }

  function render(root) {
    root.innerHTML = `
      <div class="panel center-panel">
        <div class="big-emoji">🔧</div>
        <h2>系统自检</h2>
        <p class="lead muted">一键检查软件各部件是否正常，<br>排查问题时可把报告发给开发/维护人员。</p>
        <button class="btn btn-primary btn-xl" id="diag-run">▶ 开始检查</button>
        <div id="diag-result"></div>
      </div>`;
    root.querySelector('#diag-run').addEventListener('click', () => {
      const fails = runAll();
      const box = root.querySelector('#diag-result');
      box.innerHTML = `
        <div class="diag-list">
          ${items.map(x => `
            <div class="diag-item ${x.ok ? 'ok' : 'bad'}">
              <span class="di-flag">${x.ok ? '✓' : '✗'}</span>
              <span class="di-name">${x.name}</span>
              <span class="di-detail">${x.detail}</span>
            </div>`).join('')}
        </div>
        <div class="diag-sum ${fails ? 'bad' : 'ok'}">${fails ? '发现 ' + fails + ' 项异常' : '全部正常 🎉'}</div>
        <div class="result-btns">
          <button class="btn btn-ghost" id="diag-copy">📋 复制报告</button>
          <button class="btn btn-ghost" id="diag-home">← 回首页</button>
        </div>`;
      box.querySelector('#diag-copy').addEventListener('click', () => {
        const ta = document.createElement('textarea');
        ta.value = reportText;
        ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        ta.remove();
        UI.toast(ok ? '报告已复制' : '复制失败，请手动截图', ok ? '📋' : '⚠️');
      });
      box.querySelector('#diag-home').addEventListener('click', () => App.navigate('home'));
    });
  }

  const view = { id: 'diag', render };
  return view;
})();
