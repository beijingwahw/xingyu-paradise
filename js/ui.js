'use strict';
/* ============================================================
 * 星语乐园 · 共享 UI 组件
 * ui.js —— 提示条 / 彩带 / 星星奖励 / 弹窗 / 会说话的小脸
 * ============================================================ */

const UI = (() => {
  const overlayRoot = () => document.getElementById('overlay-root');

  /** HTML 字符串 -> Element */
  function el(html) {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }

  /* ---------- 轻提示 ---------- */
  let toastTimer = null;
  function toast(msg, icon = '💬') {
    let n = document.querySelector('.ui-toast');
    if (n) n.remove();
    n = el(`<div class="ui-toast">${icon} <span></span></div>`);
    n.querySelector('span').textContent = msg;
    document.body.appendChild(n);
    requestAnimationFrame(() => n.classList.add('show'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      n.classList.remove('show');
      setTimeout(() => n.remove(), 300);
    }, 2200);
  }

  /* ---------- 震动反馈（听障儿童的重要反馈通道） ---------- */
  function vibrate(p) {
    if (Store.data.settings.vibrate && navigator.vibrate) {
      try { navigator.vibrate(p); } catch (e) {}
    }
  }

  /* ---------- 彩带庆祝 ---------- */
  function confetti(n = 42) {
    if (typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#FF6B81', '#FFD93D', '#6BCB77', '#4D96FF', '#B983FF', '#FF9F45'];
    const wrap = el('<div class="ui-confetti"></div>');
    for (let i = 0; i < n; i++) {
      const p = el('<i></i>');
      p.style.left = Math.random() * 100 + 'vw';
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = (Math.random() * 0.5) + 's';
      p.style.animationDuration = (1.4 + Math.random() * 1.2) + 's';
      const size = 7 + Math.random() * 8;
      p.style.width = size + 'px';
      p.style.height = size * (0.4 + Math.random()) + 'px';
      p.style.transform = 'rotate(' + Math.random() * 360 + 'deg)';
      wrap.appendChild(p);
    }
    overlayRoot().appendChild(wrap);
    setTimeout(() => wrap.remove(), 3200);
  }

  /* ---------- 星星奖励弹层（主要视觉激励） ---------- */
  function awardStars(n, title) {
    n = Math.max(1, Math.min(5, n));
    return new Promise(resolve => {
      const stars = '⭐'.repeat(n);
      const ov = el(`
        <div class="ui-star-overlay">
          <div class="ui-star-card">
            <div class="ui-star-title">${title || '太棒了！'}</div>
            <div class="ui-stars">${stars.split('').map(() => '<span class="ui-star">⭐</span>').join('')}</div>
            <div class="ui-star-tap">点一下继续</div>
          </div>
        </div>`);
      overlayRoot().appendChild(ov);
      Snd.ding(true);
      vibrate([60, 40, 60, 40, 120]);
      confetti(50);
      ov.querySelectorAll('.ui-star').forEach((s, i) => {
        setTimeout(() => s.classList.add('pop'), 150 + i * 220);
        setTimeout(() => Snd.tone(700 + i * 150, 0.1, { vol: .3 }), 150 + i * 220);
      });
      const close = () => { ov.remove(); resolve(); };
      ov.addEventListener('click', close);
      setTimeout(close, 1800 + n * 260);
    });
  }

  /* ---------- 通用弹窗 ---------- */
  function modal(opt) {
    const { title = '', body = '', actions = null, onClose = null } = opt || {};
    const ov = el(`
      <div class="ui-modal-overlay">
        <div class="ui-modal">
          ${title ? '<div class="ui-modal-title"></div>' : ''}
          <div class="ui-modal-body"></div>
          <div class="ui-modal-actions"></div>
        </div>
      </div>`);
    if (title) ov.querySelector('.ui-modal-title').textContent = title;
    const bodyEl = ov.querySelector('.ui-modal-body');
    if (typeof body === 'string') bodyEl.innerHTML = body;
    else if (body) bodyEl.appendChild(body);
    const actEl = ov.querySelector('.ui-modal-actions');
    const close = () => { ov.remove(); if (onClose) onClose(); };
    const acts = actions || [{ label: '好的', primary: true }];
    acts.forEach(a => {
      const b = el(`<button class="btn ${a.primary ? 'btn-primary' : ''}"></button>`);
      b.textContent = a.label;
      b.addEventListener('click', () => {
        if (a.onClick) a.onClick(close); else close();
      });
      actEl.appendChild(b);
    });
    overlayRoot().appendChild(ov);
    return { close, root: ov };
  }

  /* ---------- 可选键盘弹窗：只允许最上层接收焦点 ---------- */
  const keyboardDialogs = [];
  function closeKeyboardDialogs() {
    // 跳转时先关闭内层，才能按相反顺序还原背景的 inert 状态。
    while (keyboardDialogs.length) keyboardDialogs[keyboardDialogs.length - 1].close();
  }

  function keyboardModal(options, { titleId, opener, cancelIndex = null, startOnCancel = false, firstForward } = {}) {
    const background = [document.getElementById('app'), ...document.querySelectorAll('#overlay-root > .ui-modal-overlay')]
      .map(node => [node, node.getAttribute('inert')]);
    const overlayModal = modal({
      ...options,
      onClose: () => {
        const index = keyboardDialogs.indexOf(overlayModal);
        if (index < 0) return;
        keyboardDialogs.splice(index, 1);
        if (!keyboardDialogs.length) window.removeEventListener('hashchange', closeKeyboardDialogs);
        background.forEach(([node, prior]) => {
          if (prior === null) node.removeAttribute('inert');
          else node.setAttribute('inert', prior);
        });
        if (opener && opener.isConnected) opener.focus({ preventScroll: true });
        options.onClose?.();
      },
    });
    const dialog = overlayModal.root.querySelector('.ui-modal');
    const heading = dialog.querySelector('.ui-modal-title');
    const cancel = cancelIndex === null ? null : dialog.querySelectorAll('.ui-modal-actions button')[cancelIndex];
    const question = dialog.querySelector('.pg-question b');
    if (question) dialog.querySelector('#pg-input').setAttribute('aria-label', '家长验证：' + question.textContent.trim());
    heading.id = titleId;
    heading.tabIndex = -1;
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-labelledby', titleId);
    background.forEach(([node]) => node.setAttribute('inert', ''));
    (startOnCancel && cancel ? cancel : heading).focus({ preventScroll: true });
    dialog.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (cancel) cancel.click();
        else overlayModal.close();
        return;
      }
      if (e.key !== 'Tab') return;
      const controls = [...dialog.querySelectorAll('input:not([disabled]), button:not([disabled])')];
      const first = controls[0], last = controls[controls.length - 1];
      if (!first) return;
      const active = document.activeElement;
      const forward = active === heading && firstForward ? dialog.querySelector(firstForward) || first : first;
      if (!controls.includes(active) || (e.shiftKey && active === first) || (!e.shiftKey && active === last)) {
        e.preventDefault();
        (e.shiftKey ? last : forward).focus();
      }
    });
    if (!keyboardDialogs.length) window.addEventListener('hashchange', closeKeyboardDialogs);
    keyboardDialogs.push(overlayModal);
    return overlayModal;
  }

  function confirmDialog(title, text, okLabel, openDialog = modal) {
    return new Promise(resolve => {
      let confirmed = false;
      openDialog({
        title,
        body: `<p class="muted">${text}</p>`,
        actions: [
          { label: '取消' },
          { label: okLabel || '确定', primary: true, onClick: close => { confirmed = true; close(); } },
        ],
        onClose: () => resolve(confirmed),
      });
    });
  }

  /* ---------- 家长验证门（防孩子误操作危险项） ---------- */
  function parentGate(openDialog = modal) {
    return new Promise(resolve => {
      const a = 3 + Math.floor(Math.random() * 9);
      const b = 4 + Math.floor(Math.random() * 9);
      let verified = false;
      const m = openDialog({
        title: '👨‍👩‍👧 家长验证',
        body: `
          <p class="muted">这个操作需要家长来完成，请算一算：</p>
          <div class="pg-question"><b>${a} + ${b} =</b> <input id="pg-input" class="input pg-input" type="number" inputmode="numeric" autocomplete="off"></div>`,
        actions: [
          { label: '取消' },
          { label: '验证', primary: true, onClick: () => {
            const v = document.getElementById('pg-input').value;
            if (+v === a + b) { verified = true; m.close(); }
            else { toast('答案不对，请家长再试一次', '🔒'); }
          } },
        ],
        onClose: () => resolve(verified),
      });
      if (openDialog === modal) setTimeout(() => { const i = m.root.querySelector('#pg-input'); if (i) i.focus(); }, 100);
      m.root.querySelector('#pg-input').addEventListener('keydown', e => {
        if (e.key === 'Enter' && +e.target.value === a + b) {
          if (openDialog !== modal) e.preventDefault();
          verified = true;
          m.close();
        }
      });
    });
  }

  /* ---------- 会做口型的小脸 ---------- */
  function faceHTML(extra) {
    return `
      <div class="face ${extra || ''}">
        <div class="face-inner">
          <div class="eye eye-l"></div><div class="eye eye-r"></div>
          <div class="blush blush-l"></div><div class="blush blush-r"></div>
          <div class="mouth"></div>
        </div>
      </div>`;
  }
  /**
   * 设置嘴巴开合程度
   * open: 0~1（0 闭嘴，1 大张） round: 是否圆唇（u/ü）
   */
  function setMouth(faceEl, open, round) {
    const m = faceEl && faceEl.querySelector('.mouth');
    if (!m) return;
    open = Math.max(0, Math.min(1, open));
    const h = 6 + open * 34;
    const w = round ? 16 + open * 10 : 26 - open * 6;
    m.style.height = h + 'px';
    m.style.width = w + 'px';
    m.style.borderRadius = round ? '50%' : '40% 40% 46% 46%';
  }

  /* ---------- 常用页面片段 ---------- */
  function sectionTitle(icon, text, right) {
    return `<div class="sec-title"><span class="sec-icon">${icon}</span><span class="sec-text">${text}</span>${right ? `<span class="sec-right">${right}</span>` : ''}</div>`;
  }

  /** 安全上下文（麦克风可用）提示条 */
  function micHintHTML() {
    if (window.isSecureContext) return '';
    return `
      <div class="hint-bar">
        🎤 当前用"文件方式"打开，麦克风不可用。<br>
        请双击项目里的 <b>start.bat</b> 启动本软件后再使用声音功能（声音播放不受影响）。
      </div>`;
  }

  return { el, toast, vibrate, confetti, awardStars, modal, keyboardModal, confirmDialog, parentGate, faceHTML, setMouth, sectionTitle, micHintHTML };
})();
