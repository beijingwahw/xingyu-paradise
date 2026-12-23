'use strict';
/* ============================================================
 * 星语乐园 · 主程序
 * app.js —— 路由 / 顶栏 / 底部导航 / 设置 / 成就弹窗 / 时长统计
 * ============================================================ */

const App = (() => {
  const moduleCards = [
    { id: 'voice',  name: '声音魔法屋', icon: '🎤', desc: '看见自己的声音',   color: 'peach' },
    { id: 'speak',  name: '我会说话',   icon: '🗣️', desc: '发音跟读训练',     color: 'mint' },
    { id: 'listen', name: '小小听力家', icon: '👂', desc: '每日听检 · 辨音游戏', color: 'sky' },
    { id: 'sign',   name: '手语乐园',   icon: '🤟', desc: '分类手语 · 情景剧场', color: 'lilac' },
    { id: 'words',  name: '词语认知',   icon: '📖', desc: '看图学词 · 句子工厂', color: 'lemon' },
    { id: 'aac',    name: '我想说',     icon: '💬', desc: '点卡片表达需求',     color: 'sky2' },
    { id: 'health', name: '健康小屋',   icon: '🏡', desc: '记录·计划·家长中心', color: 'rose' },
  ];
  const TRAIN_IDS = ['voice', 'speak', 'listen', 'sign', 'words', 'aac'];
  const TABS = [{ id: 'home', name: '首页', icon: '🏠' }, ...moduleCards];

  let currentId = null;
  let currentView = null;
  let focusRecordsOnHealthEntry = false;

  /* ---------- 路由 ---------- */
  function parseHash() {
    const m = location.hash.match(/^#\/?([a-z]+)/i);
    return m ? m[1].toLowerCase() : 'home';
  }
  function navigate(id, focusRecords = false) {
    focusRecordsOnHealthEntry = focusRecords && id === 'health' && id !== currentId;
    if (id === currentId) return;
    location.hash = '#/' + id;
  }
  function openPracticeRecords() { navigate('health', true); }

  function show(id, focusRecords = false) {
    if (!Views[id]) id = 'home';
    if (currentView && currentView.onLeave) { try { currentView.onLeave(); } catch (e) {} }
    currentId = id;
    currentView = Views[id];
    renderTopbar();
    renderTabs();
    const root = document.getElementById('view');
    root.className = 'view';
    currentView.render(root);
    window.scrollTo(0, 0);
    if (focusRecords && id === 'health') {
      const heading = root.querySelector('#practice-records-title');
      if (heading) {
        heading.focus({ preventScroll: true });
        const topbarHeight = document.getElementById('topbar').getBoundingClientRect().height;
        const top = window.scrollY + heading.getBoundingClientRect().top - topbarHeight - 12;
        window.scrollTo(0, Math.max(0, top));
      }
    }
  }
  window.addEventListener('hashchange', () => {
    const id = parseHash();
    const focusRecords = focusRecordsOnHealthEntry && id === 'health';
    focusRecordsOnHealthEntry = false;
    if (id !== currentId) show(id, focusRecords);
  });

  /* ---------- 顶栏 ---------- */
  function renderTopbar() {
    const bar = document.getElementById('topbar');
    const name = Views[currentId] && currentId !== 'home' ? Views[currentId].id : '';
    bar.innerHTML = `
      <div class="logo">⭐ 星语乐园</div>
      <div class="top-right">
        <div class="star-chip" id="starchip">⭐ <b id="starnum">${Store.data.totalStars}</b></div>
        <button class="icon-btn" id="btn-settings" title="设置">⚙️</button>
      </div>`;
    document.getElementById('btn-settings').addEventListener('click', openSettings);
  }
  function initProfileSaveNotice() {
    document.getElementById('topbar').insertAdjacentHTML('afterend', `
      <section class="hint-bar profile-save-notice" id="profile-save-notice" aria-label="本页未保存的记录" hidden>
        <p id="profile-save-status" role="alert" tabindex="-1"></p>
        <button type="button" class="btn btn-sm" id="download-profile-draft" aria-describedby="profile-save-status">下载本页草稿 JSON</button>
      </section>`);
    document.getElementById('download-profile-draft').addEventListener('click', downloadProfileDraft);
    updateProfileSaveNotice(Store.saveIssue);
  }
  function updateProfileSaveNotice(issue) {
    const notice = document.getElementById('profile-save-notice');
    if (!notice) return;
    const returnFocus = !issue && notice.contains(document.activeElement);
    notice.hidden = !issue;
    if (returnFocus) (document.getElementById('note-save') || document.getElementById('btn-settings'))?.focus({ preventScroll: true });
    if (issue) {
      const reason = issue === 'stale' ? '此档案已在别页更新。' : '浏览器未能写入记录。';
      notice.querySelector('#profile-save-status').textContent = reason + '本页改动未保存。草稿含姓名、日记等私密记录，下载后可导入为新档案。';
    }
  }
  function downloadProfileDraft() {
    const draft = Store.exportUnsavedDraft();
    if (!draft) return;
    const blob = new Blob([JSON.stringify(draft)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '星语乐园-本页草稿-' + Store.todayKey() + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  function showDraftBlocked() {
    if (Store.hasUnsavedEdits()) UI.toast('本页改动未保存，请先关闭弹窗并下载草稿', '⚠️');
  }
  function updateStarChip() {
    const el = document.getElementById('starnum');
    if (!el) return;
    el.textContent = Store.data.totalStars;
    const chip = document.getElementById('starchip');
    chip.classList.remove('bump');
    void chip.offsetWidth;
    chip.classList.add('bump');
  }

  /* ---------- 底部导航 ---------- */
  function syncTabbarSpace() {
    const nav = document.getElementById('tabbar');
    const height = Math.ceil(nav.getBoundingClientRect().height);
    if (height > 0) document.documentElement.style.setProperty('--tabbar-height', height + 'px');
  }

  function renderTabs() {
    const nav = document.getElementById('tabbar');
    const hadFocus = nav.contains(document.activeElement);
    nav.innerHTML = TABS.map(t => `
      <button type="button" class="tab ${t.id === currentId ? 'on' : ''}" data-t="${t.id}"${t.id === currentId ? ' aria-current="page"' : ''}>
        <span class="tab-icon" aria-hidden="true">${t.icon}</span>
        <span class="tab-name">${t.name}</span>
      </button>`).join('');
    nav.querySelectorAll('.tab').forEach(b =>
      b.addEventListener('click', () => navigate(b.dataset.t)));
    const active = nav.querySelector('.tab.on');
    if (hadFocus && active) active.focus({ preventScroll: true });
    syncTabbarSpace();
  }

  /* ---------- 设置 ---------- */
  function applySettings() {
    const s = Store.data.settings;
    document.body.classList.toggle('font-large', !!s.fontLarge);
    document.body.classList.toggle('contrast', !!s.contrast);
    document.body.classList.toggle('night', s.dark === true);
    Snd.setVolume(s.volume);
    syncTabbarSpace();
  }

  function openSettings() {
    const settingsButton = document.getElementById('btn-settings');
    const s = Store.data.settings;
    const m = UI.keyboardModal({
      title: '⚙️ 设置',
      body: `
        <div class="set-row">
          <label>儿童档案（当前：${escapeHtml(Store.profileName())}）</label>
          <button class="btn btn-sm btn-ghost" id="open-profiles" aria-label="管理儿童档案">👥 管理</button>
        </div>
        <div class="set-row">
          <label>我的头像</label>
          <div class="avatar-row">
            ${['🐻', '🐱', '🐰', '🦁', '🐼', '🐸'].map(a => `<button class="avatar-opt ${(s.avatar || '🐻') === a ? 'on' : ''}" data-a="${a}">${a}</button>`).join('')}
          </div>
        </div>
        <div class="set-row">
          <label>小朋友的名字</label>
          <input id="set-name" class="input" maxlength="8" value="${escapeHtml(s.name)}">
        </div>
        <div class="set-row">
          <label>大字体（看得更清楚）</label>
          <button class="toggle ${s.fontLarge ? 'on' : ''}" id="set-font"></button>
        </div>
        <div class="set-row">
          <label>高对比度</label>
          <button class="toggle ${s.contrast ? 'on' : ''}" id="set-contrast"></button>
        </div>
        <div class="set-row">
          <label>震动反馈</label>
          <button class="toggle ${s.vibrate ? 'on' : ''}" id="set-vib"></button>
        </div>
        <div class="set-row">
          <label>闪光提示（答对/答错时屏幕闪光）</label>
          <button class="toggle ${s.visualFlash !== false ? 'on' : ''}" id="set-flash"></button>
        </div>
        <div class="set-row">
          <label>听辨背景噪声（${Store.noiseMeta[s.noise || 0].name}档）</label>
          <button class="btn btn-sm btn-ghost" id="set-noise">🌐 换档位</button>
        </div>
        <div class="set-row">
          <label>休息提醒（每 15 分钟）</label>
          <button class="toggle ${s.restRemind !== false ? 'on' : ''}" id="set-rest"></button>
        </div>
        <div class="set-row">
          <label>夜间模式（晚间查看护眼）</label>
          <button class="toggle ${s.dark ? 'on' : ''}" id="set-dark"></button>
        </div>
        <div class="set-row">
          <label>装扮商店（用 ⭐${Store.data.totalStars} 兑换）</label>
          <button class="btn btn-sm btn-ghost" id="open-dress">🛍️ 打开</button>
        </div>
        <div class="set-row">
          <label>系统自检与关于</label>
          <button class="btn btn-sm btn-ghost" id="open-diag">🔧 自检</button>
        </div>
        <div class="set-row">
          <label>声音音量</label>
          <input type="range" id="set-vol" min="0.1" max="1" step="0.05" value="${s.volume}">
        </div>
        <div class="set-row">
          <label>朗读语速（跟读示范）</label>
          <input type="range" id="set-rate" min="0.5" max="1.2" step="0.05" value="${s.rate}">
        </div>
        <div class="muted small" style="margin-top:8px">🔒 所有数据只保存在这台设备上，不上传云端。</div>`,
      actions: [
        { label: '恢复默认', onClick: close => {
          Store.data.settings = { name: '小朋友', avatar: '🐻', fontLarge: false, contrast: false, volume: 0.9, rate: 0.8, vibrate: true, visualFlash: true, noise: 0, restRemind: true, introShown: true };
          const result = Store.save(); applySettings(); close();
          if (result === 'saved') UI.toast('已恢复默认设置', '⚙️');
          else showDraftBlocked();
        } },
        { label: '保存', primary: true, onClick: close => { close(); } },
      ],
    }, { titleId: 'settings-dialog-title', opener: settingsButton });
    const root = m.root;
    root.querySelectorAll('.avatar-opt').forEach(b =>
      b.addEventListener('click', () => {
        Store.data.settings.avatar = b.dataset.a;
        Store.save();
        root.querySelectorAll('.avatar-opt').forEach(x => x.classList.toggle('on', x === b));
      }));
    root.querySelector('#set-font').addEventListener('click', e => {
      e.target.classList.toggle('on');
      Store.data.settings.fontLarge = e.target.classList.contains('on');
      Store.save(); applySettings();
    });
    root.querySelector('#set-contrast').addEventListener('click', e => {
      e.target.classList.toggle('on');
      Store.data.settings.contrast = e.target.classList.contains('on');
      Store.save(); applySettings();
    });
    root.querySelector('#set-vib').addEventListener('click', e => {
      e.target.classList.toggle('on');
      Store.data.settings.vibrate = e.target.classList.contains('on');
      Store.save();
    });
    root.querySelector('#set-flash').addEventListener('click', e => {
      e.target.classList.toggle('on');
      Store.data.settings.visualFlash = e.target.classList.contains('on');
      Store.save();
      if (Store.data.settings.visualFlash) Snd.visualFlash(true); // 开启时预览一次
    });
    root.querySelector('#set-noise').addEventListener('click', () => {
      const lv = ((Store.data.settings.noise || 0) + 1) % 4;
      Store.data.settings.noise = lv;
      Store.save();
      const m = Store.noiseMeta[lv];
      UI.toast(`噪声档位：${m.icon} ${m.name}`, '🌐');
      const label = [...root.querySelectorAll('.set-row label')].find(x => x.textContent.includes('背景噪声'));
      if (label) label.textContent = `听辨背景噪声（${m.name}档）`;
      if (lv > 0) Snd.startNoiseLoop(lv); else Snd.stopNoiseLoop();
    });
    root.querySelector('#set-rest').addEventListener('click', e => {
      e.target.classList.toggle('on');
      Store.data.settings.restRemind = e.target.classList.contains('on');
      Store.save();
    });
    root.querySelector('#set-dark').addEventListener('click', e => {
      e.target.classList.toggle('on');
      Store.data.settings.dark = e.target.classList.contains('on');
      Store.save();
      applySettings();
    });
    root.querySelector('#open-dress').addEventListener('click', () => { m.close(); openDressShop(); });
    root.querySelector('#open-diag').addEventListener('click', () => { m.close(); navigate('diag'); });
    root.querySelector('#open-profiles').addEventListener('click', () => { m.close(); openProfiles(settingsButton); });
    root.querySelector('#set-vol').addEventListener('input', e => {
      Store.data.settings.volume = +e.target.value;
      Store.save(); applySettings();
      Snd.tone(660, 0.1, { vol: .5 });
    });
    root.querySelector('#set-rate').addEventListener('change', e => {
      Store.data.settings.rate = +e.target.value;
      Store.save();
      Snd.speak('这是现在的朗读速度');
    });
    root.querySelector('#set-name').addEventListener('change', e => {
      Store.data.settings.name = e.target.value.trim().slice(0, 8) || '小朋友';
      Store.save();
    });
  }

  /* ---------- 儿童档案（多孩子 / 特教老师共用一台设备） ---------- */
  function openProfiles(opener) {
    const draw = () => {
      const list = Store.profileList();
      const cur = Store.profileId();
      const md = UI.keyboardModal({
        title: '👥 儿童档案',
        body: `
          <div class="profile-list">
            ${list.map(p => `
              <div class="profile-row ${p.id === cur ? 'cur' : ''}">
                <span class="pr-name">${p.id === cur ? '▶ ' : ''}👤 ${escapeHtml(p.name)}</span>
                ${p.id === cur
                  ? '<span class="pr-tag">当前使用</span>'
                  : `<button class="btn btn-sm btn-primary" data-sw="${p.id}" aria-label="切换到：${escapeHtml(p.name)}">切换</button>`}
                ${list.length > 1 ? `<button class="btn btn-sm btn-ghost pr-del" data-rm="${p.id}" title="删除该档案" aria-label="删除档案：${escapeHtml(p.name)}">🗑</button>` : ''}
              </div>`).join('')}
          </div>
          <div class="profile-add">
            <input id="new-profile-name" class="input" maxlength="8" placeholder="新档案的名字（如：小明）">
            <button class="btn btn-sm btn-primary" id="add-profile">＋ 新建档案</button>
          </div>
          <p class="muted small">每个档案的星星、训练记录完全独立（适合家里有两个孩子、或老师用一台设备给多个孩子训练）。切换后页面会自动刷新。</p>`,
        actions: [{ label: '关闭', primary: true }],
      }, { titleId: 'profiles-dialog-title', opener, firstForward: '[data-sw]' });
      const box = md.root;
      box.querySelectorAll('[data-sw]').forEach(b =>
        b.addEventListener('click', () => { if (!Store.switchProfile(b.dataset.sw)) showDraftBlocked(); }));
      box.querySelectorAll('[data-rm]').forEach(b =>
        b.addEventListener('click', async () => {
          const target = list.find(p => p.id === b.dataset.rm);
          const gateOk = await UI.parentGate(options => UI.keyboardModal(options, {
            titleId: 'profile-delete-gate-title', opener: b, cancelIndex: 0,
          }));
          if (!gateOk) return;
          const ok = await UI.confirmDialog('删除档案', `将删除「${escapeHtml(target.name)}」的全部训练数据，且无法恢复。确定删除吗？`, '删除',
            options => UI.keyboardModal(options, {
              titleId: 'profile-delete-confirm-title', opener: b, cancelIndex: 0, startOnCancel: true,
            }));
          if (!ok) return;
          if (!Store.removeProfile(b.dataset.rm)) { showDraftBlocked(); return; }
          md.close();
          if (b.dataset.rm !== Store.profileId()) setTimeout(draw, 200); // 删除的不是当前档案时重开列表
        }));
      box.querySelector('#add-profile').addEventListener('click', () => {
        const input = box.querySelector('#new-profile-name');
        const name = input.value.trim();
        if (!name) { UI.toast('先给新档案起个名字', '👥'); return; }
        const id = Store.createProfile(name);
        if (id) Store.switchProfile(id);   // 新建后立即切换（页面刷新）
        else showDraftBlocked();
      });
      box.querySelector('#new-profile-name').addEventListener('keydown', e => {
        if (e.key === 'Enter') box.querySelector('#add-profile').click();
      });
    };
    draw();
  }

  /* ---------- 装扮商店 ---------- */
  function openDressShop() {
    const s = Store.data.settings;
    const draw = () => {
      const md = UI.modal({
        title: '🛍️ 装扮商店',
        body: `
          <div class="dress-preview">
            <span class="dp-hat">${s.hat ? Store.dressItems.find(x => x.id === s.hat).emoji : ''}</span>
            <span class="dp-avatar">${s.avatar || '🐻'}</span>
            <span class="dp-glasses">${s.glasses ? Store.dressItems.find(x => x.id === s.glasses).emoji : ''}</span>
          </div>
          <div class="dress-balance">我的星星：⭐ ${Store.data.totalStars}（累计获得 ${Store.data.lifetimeStars}）</div>
          <div class="dress-grid">
            ${Store.dressItems.map(it => {
              const owned = s.ownedDress.includes(it.id);
              const worn = s[it.type] === it.id;
              const afford = Store.data.totalStars >= it.price;
              return `<button class="dress-card ${worn ? 'worn' : ''} ${!owned && !afford ? 'poor' : ''}" data-d="${it.id}">
                <span class="dc-e">${it.emoji}</span>
                <span class="dc-n">${it.name}</span>
                <span class="dc-p">${owned ? (worn ? '✔ 佩戴中' : '点击佩戴') : '⭐ ' + it.price}</span>
              </button>`;
            }).join('')}
          </div>
          <p class="muted small">买了就永远是你的；点已拥有的装扮可戴上 / 摘下。星星从训练中来哦！</p>`,
        actions: [{ label: '关闭', primary: true }],
      });
      md.root.querySelectorAll('.dress-card').forEach(b =>
        b.addEventListener('click', () => {
          const id = b.dataset.d;
          const item = Store.dressItems.find(x => x.id === id);
          if (s.ownedDress.includes(id)) {
            Store.wearDress(id);
          } else if (Store.buyDress(id)) {
            Store.wearDress(id);
            Snd.ding(true);
            UI.confetti(30);
            UI.toast('买到啦：' + item.name + ' ' + item.emoji, '🛍️');
          } else {
            UI.toast('星星还不够，再去训练赚一些吧！', '⭐');
            Snd.ding(false);
          }
          md.close();
          openDressShop();
          App.refresh();   // 若正停在首页，刷新头像装扮显示
        }));
    };
    draw();
  }

  /* ---------- 成就解锁 ---------- */
  function bindAchievements() {
    Store.onAchievement(list => {
      UI.modal({
        title: '🏅 恭喜解锁新徽章！',
        body: `<div class="ach-list">${list.map(a => `
            <div class="ach-item">
              <div class="ach-ic">${a.icon}</div>
              <div><b>${a.name}</b><div class="muted small">${a.desc}</div></div>
            </div>`).join('')}</div>`,
        actions: [{ label: '太棒了！', primary: true }],
      });
      UI.confetti(50);
      Snd.ding(true);
    });
    Store.onStars(updateStarChip);
  }

  /* ---------- 首次使用引导 ---------- */
  function maybeWelcome() {
    if (Store.data.settings.introShown) return;
    Store.data.settings.introShown = true;
    Store.save(false);
    const app = document.getElementById('app');
    const wasInert = app.hasAttribute('inert');
    const previous = document.activeElement;
    const { root: overlay, close } = UI.modal({
      title: '🌟 欢迎来到星语乐园',
      body: `
        <p>这里是专为<b>听障小朋友</b>设计的康复乐园，声音会变成看得见的魔法！</p>
        <div class="ach-list">
          <div class="ach-item"><div class="ach-ic">🎤</div><div><b>声音魔法屋</b> —— 看见自己的声音</div></div>
          <div class="ach-item"><div class="ach-ic">🗣️</div><div><b>我会说话</b> —— 热身操 + 跟读，还能听自己说的</div></div>
          <div class="ach-item"><div class="ach-ic">👂</div><div><b>小小听力家</b> —— 每日听检（林氏六音）+ 辨音游戏</div></div>
          <div class="ach-item"><div class="ach-ic">🤟</div><div><b>手语乐园 + 词语认知</b> —— 手语剧场 + 句子工厂</div></div>
          <div class="ach-item"><div class="ach-ic">🏡</div><div><b>健康小屋</b> —— 一键生成康复周报</div></div>
        </div>
        <p class="muted small">👨‍👩‍👧 给家长：建议每天使用 15~30 分钟（多次短时），点击右上角 ⚙️ 可调整音量、语速和字体大小。</p>`,
      actions: [{ label: '开始训练 🚀', primary: true }],
      onClose: () => {
        if (!wasInert) app.removeAttribute('inert');
        window.removeEventListener('hashchange', close);
        const fallback = app.querySelector('.home-aac-entry, #tabbar .tab.on');
        const target = previous && previous.isConnected && previous !== document.body ? previous : fallback;
        if (target) {
          target.focus({ preventScroll: true });
          if (target === fallback) target.scrollIntoView({ block: 'nearest' });
        }
      },
    });
    const dialog = overlay.querySelector('.ui-modal');
    const heading = dialog.querySelector('.ui-modal-title');
    const content = dialog.querySelector('.ui-modal-body');
    const start = dialog.querySelector('.ui-modal-actions button');
    dialog.classList.add('welcome-modal');
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-labelledby', 'welcome-title');
    heading.id = 'welcome-title';
    heading.tabIndex = -1;
    content.tabIndex = 0;
    content.setAttribute('role', 'region');
    content.setAttribute('aria-label', '使用说明');
    app.setAttribute('inert', '');
    heading.focus({ preventScroll: true });
    dialog.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      } else if (e.key === 'Tab') {
        const focused = document.activeElement;
        if (e.shiftKey && (focused === heading || focused === content)) {
          e.preventDefault();
          start.focus();
        } else if (!e.shiftKey && focused === start) {
          e.preventDefault();
          content.focus();
        }
      }
    });
    window.addEventListener('hashchange', close, { once: true });
  }

  /* ---------- 训练时长统计（每 30 秒心跳）+ 休息提醒 ---------- */
  let sessionSec = 0;
  function startHeartbeat() {
    setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      if (TRAIN_IDS.includes(currentId)) Store.addSeconds(currentId, 30);
      Store.snapToday();
      sessionSec += 30;
      if (sessionSec >= 15 * 60) {
        const remindersOn = Store.data.settings.restRemind !== false;
        // 沟通板不是练习关卡；保留到期提醒，等离开后再提示。
        if (remindersOn && currentId === 'aac') return;
        sessionSec = 0;
        if (remindersOn) showRestReminder();
      }
    }, 30000);
  }
  function showRestReminder() {
    UI.modal({
      title: '😌 该休息一下啦！',
      body: `
        <div style="text-align:center;font-size:4rem">👁️🌿</div>
        <p class="lead" style="text-align:center">已经连续使用 <b>15 分钟</b>了！<br>
        让眼睛休息一下：看看窗外、喝口水、和爸爸妈妈说说话～<br>
        <span class="muted small">休息 3~5 分钟再回来，训练效果更好哦</span></p>`,
      actions: [
        { label: '我知道啦，休息一会儿 🌿', primary: true, onClick: close => { close(); navigate('home'); } },
      ],
    });
    Snd.ding(true);
    UI.vibrate([100, 60, 100]);
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function init() {
    initProfileSaveNotice();
    Store.onSaveIssue(updateProfileSaveNotice);
    applySettings();
    bindAchievements();
    show(parseHash());
    if (typeof ResizeObserver === 'function') {
      new ResizeObserver(syncTabbarSpace).observe(document.getElementById('tabbar'));
    } else {
      window.addEventListener('resize', syncTabbarSpace);
    }
    startHeartbeat();
    setTimeout(maybeWelcome, 600);
    // PWA 离线缓存（https / localhost 下生效，file:// 自动跳过）
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  }

  document.addEventListener('DOMContentLoaded', init);

  return { navigate, openPracticeRecords, moduleCards, openSettings, openDressShop, refresh: () => show(currentId) };
})();
