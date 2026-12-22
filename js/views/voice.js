'use strict';
/* ============================================================
 * 声音魔法屋 · 麦克风实时声音可视化
 * 把孩子的声音变成看得见的画面：小脸张嘴、蝴蝶随音高飞、
 * 音量点亮灯柱；附带"声音长龙""大声喊啊"两个发声挑战。
 * ============================================================ */

window.Views = window.Views || {};

Views.voice = (() => {
  let offFrame = null;
  let busy = false;            // 正在展示星星奖励时暂停计分
  let challenge = 'free';      // free | dragon | loud
  let voicedTotal = 0;         // 距下一次"发声 15 秒得星"的累计
  let voicedSecAcc = 0;        // 距下一次写入 Store 的累计
  let contVoice = 0, silentT = 0;
  let loudTotal = 0;
  let els = {};                // 缓存 DOM 引用
  let tapeBuf = [];            // 音高轨迹缓冲

  const CH = {
    free:   { icon: '🎈', name: '自由练习', msg: '对着麦克风发出声音，小脸会跟着你动哦！' },
    dragon: { icon: '🐉', name: '声音长龙', msg: '连续发声 3 秒，让小龙飞到终点！' },
    loud:   { icon: '📣', name: '大声喊"啊"', msg: '把灯柱点亮到星星那里，坚持 2 秒！' },
    mpt:    { icon: '🚀', name: '长音挑战', msg: '深吸一口气，把"啊——"拉得越长越好！' },
    pitch:  { icon: '✈️', name: '音高小飞机', msg: '让声音变成高一点/低一点，把蝴蝶停到目标花上！' },
    vol:    { icon: '🎚️', name: '音量遥控器', msg: '让声音保持在目标带里，别太大也别太小！' },
    echo:   { icon: '🎼', name: '音高模仿家', msg: '听一听范音，用"啊——"模仿它的高低！' },
    soft:   { icon: '🪶', name: '温柔起音', msg: '像羽毛飘起来一样，轻轻地开始发声——保护小嗓子！' },
    glide:  { icon: '🌊', name: '音量渐变', msg: '让声音从轻慢慢变响（或从响变轻），像海浪一样！' },
    tune:   { icon: '🎶', name: '旋律哼唱', msg: '听一段小旋律，用"啦——"跟着唱出来！' },
    rhythm: { icon: '🥁', name: '节奏模仿', msg: '听一段节奏，拍拍手或用"哒、哒"模仿出来！' },
    hold:   { icon: '⏱️', name: '长短音模仿', msg: '听两段声音，找出长（短）的那个，再模仿它！' },
    grade:  { icon: '📶', name: '声音大小分级', msg: '轻声、适中、大声——按目标档位说出"啊——"！' },
  };
  let mptState = 'idle';   // idle | armed | run | done
  let mptCur = 0, mptSilent = 0, mptArmedT = 0;
  /* 超音段游戏状态 */
  let pg = { playing: false, target: 1, hold: 0, round: 0 };
  let vg = { playing: false, target: 'loud', hold: 0, round: 0 };
  let eg = { playing: false, target: 300, hold: 0, round: 0 };   // 音高模仿
  let sg = { playing: false, round: 0, det: null, hardCount: 0 }; // 温柔起音
  let gg = { playing: false, round: 0, dir: 'up', det: null };    // 音量渐变
  let hg = { playing: false, round: 0, phase: 'quiz', askLong: true, order: 0, det: null, timer: null }; // 长短音模仿
  let mg = { playing: false, round: 0, melody: null, phase: 'idle', samples: [], humStart: 0, timer: null }; // 旋律哼唱
  let rg = { playing: false, round: 0, pattern: null, phase: 'idle', onsets: [], echoStart: 0, timer: null, lowT: 0, lastLv: 0 }; // 节奏模仿
  let grd = { playing: false, round: 0, order: [], phase: 'idle', det: null, result: null }; // 声音大小分级

  function render(root) {
    if (!Snd.mic.running) renderIntro(root);
    else renderStage(root);
  }

  /* ---------- 开场：请求麦克风 ---------- */
  function renderIntro(root) {
    root.innerHTML = `
      ${UI.micHintHTML()}
      <div class="panel center-panel">
        <div class="big-emoji">🎤</div>
        <h2>声音魔法屋</h2>
        <p class="lead">你的声音是有魔法的！<br>在这里，声音会变成<b>看得见</b>的画面：</p>
        <div class="steps">
          <div class="step"><span class="step-ic">😮</span>你一发声，小脸就张大嘴巴</div>
          <div class="step"><span class="step-ic">🦋</span>声音越高，蝴蝶飞得越高</div>
          <div class="step"><span class="step-ic">💛</span>声音越大，灯柱越亮</div>
        </div>
        <button class="btn btn-primary btn-xl" id="mic-start">🎤 打开麦克风</button>
        <p class="privacy">🔒 麦克风声音只在本机实时分析，<b>不会录音、不会上传</b>。</p>
      </div>`;
    root.querySelector('#mic-start').addEventListener('click', async () => {
      const btn = root.querySelector('#mic-start');
      btn.disabled = true; btn.textContent = '正在打开…';
      try {
        await Snd.startMic();
        if (btn.isConnected) renderStage(root);
      } catch (e) {
        if (!btn.isConnected) return;
        root.innerHTML = `
          <div class="panel center-panel">
            <div class="big-emoji">🙈</div>
            <h2>麦克风打不开</h2>
            <p class="lead">${escapeHtml(Snd.mic.error || e.message || '未知错误')}</p>
            <div class="muted small">
              小提示：浏览器地址栏的 🔒/ⓘ 图标里可以重新允许麦克风权限。
            </div>
            <button class="btn btn-primary" id="mic-retry">再试一次</button>
          </div>`;
        root.querySelector('#mic-retry').addEventListener('click', () => render(root));
      }
    });
  }

  /* ---------- 主舞台 ---------- */
  function renderStage(root) {
    root.innerHTML = `
      <div class="voice-tabs">
        ${Object.keys(CH).map(k => `
          <button class="tab-btn ${k === challenge ? 'active' : ''}" data-ch="${k}">
            <span class="tab-ic">${CH[k].icon}</span>${CH[k].name}
          </button>`).join('')}
      </div>

      <div class="voice-stage">
        <div class="pitch-col">
          <div class="pitch-mark top">高</div>
          <div class="pitch-track"><div class="butterfly" id="bfly">🦋</div></div>
          <div class="pitch-mark bot">低</div>
          <div class="pitch-hz" id="hz">—</div>
        </div>

        <div class="voice-face-wrap">
          <div class="glow" id="glow"></div>
          ${UI.faceHTML('face-big')}
          <div class="face-hint">看着我说话</div>
        </div>

        <div class="vol-col">
          <div class="vol-star">⭐</div>
          <div class="vol-track"><div class="vol-fill" id="volfill"></div></div>
          <div class="vol-label">音量</div>
        </div>
      </div>

      <div class="voice-msg" id="vmsg">${CH[challenge].msg}</div>

      <div class="pitch-tape-wrap">
        <canvas id="ptape" width="640" height="72"></canvas>
        <div class="tape-caption">刚才的音高轨迹：声音越高，彩条越高 🎵</div>
        <canvas id="spec" width="640" height="84"></canvas>
        <div class="tape-caption">声音的彩虹：左边是低音、右边是高音，颜色越亮能量越强 🌈</div>
      </div>

      <div class="challenge-zone" id="chzone"></div>

      <div class="voice-stats">
        <div>本次发声：<b id="vsec">0</b> 秒</div>
        <button class="link-btn" id="mic-stop">关闭麦克风</button>
      </div>`;

    els = {
      face: root.querySelector('.face-big'),
      glow: root.querySelector('#glow'),
      volfill: root.querySelector('#volfill'),
      bfly: root.querySelector('#bfly'),
      hz: root.querySelector('#hz'),
      msg: root.querySelector('#vmsg'),
      chzone: root.querySelector('#chzone'),
      vsec: root.querySelector('#vsec'),
      tape: root.querySelector('#ptape'),
      spec: root.querySelector('#spec'),
    };
    const tapeBuf = [];
    let tapeTick = 0;
    const specBuf = new Uint8Array(1024);
    let specTick = 0;

    voicedTotal = 0; voicedSecAcc = 0; contVoice = 0; silentT = 0; loudTotal = 0;
    let sessionSec = 0;

    root.querySelectorAll('.tab-btn').forEach(b =>
      b.addEventListener('click', () => {
        challenge = b.dataset.ch;
        contVoice = 0; loudTotal = 0; silentT = 0;
        root.querySelectorAll('.tab-btn').forEach(x => x.classList.toggle('active', x === b));
        els.msg.textContent = CH[challenge].msg;
        renderChallengeZone();
      }));

    root.querySelector('#mic-stop').addEventListener('click', () => {
      Snd.stopMic();
      renderIntro(root);
    });

    renderChallengeZone();

    if (offFrame) offFrame();
    offFrame = Snd.onFrame(fr => {
      /* —— 通用视觉 —— */
      const open = Math.min(1, fr.level * 1.45);
      UI.setMouth(els.face, open);
      els.face.style.transform = `scale(${1 + open * 0.1})`;
      els.glow.style.opacity = String(Math.min(1, fr.level * 1.6));
      els.volfill.style.height = (fr.level * 100).toFixed(1) + '%';
      if (fr.pitch > 0) {
        const t = Math.max(0, Math.min(1, (Math.log(fr.pitch) - Math.log(85)) / (Math.log(500) - Math.log(85))));
        els.bfly.style.bottom = (t * 100).toFixed(1) + '%';
        els.hz.textContent = Math.round(fr.pitch) + ' Hz';
        tapeBuf.push(t);
      } else {
        els.hz.textContent = '—';
        tapeBuf.push(-1);
      }
      if (tapeBuf.length > 64) tapeBuf.shift();
      tapeTick++;
      if (tapeTick % 3 === 0) drawTape();
      specTick++;
      if (specTick % 2 === 0) drawSpec();

      if (busy) return;

      if (challenge === 'mpt') {
        if (mptState === 'armed') {
          mptArmedT += fr.dt;
          if (fr.voiced) {
            mptState = 'run'; mptCur = 0; mptSilent = 0;
            renderMptZone();   // 切换到"正在测量"界面
          }
          else if (mptArmedT > 15) resetMptZone();
        } else if (mptState === 'run') {
          if (fr.voiced) { mptCur += fr.dt; mptSilent = 0; }
          else { mptSilent += fr.dt; if (mptSilent > 1.2) finishMpt(); }
          const num = document.getElementById('mptnum');
          if (num) num.textContent = mptCur.toFixed(1);
        }
      }

      /* —— 音高小飞机 —— */
      if (challenge === 'pitch' && pg.playing && fr.pitch > 0) {
        const zone = fr.pitch < 240 ? 0 : fr.pitch <= 330 ? 1 : 2;
        if (zone === pg.target) {
          pg.hold += fr.dt;
          const pct = Math.min(100, pg.hold / 1.0 * 100);
          const bar = document.getElementById('pgbar');
          if (bar) bar.style.width = pct.toFixed(0) + '%';
          if (pg.hold >= 1.0) pitchRoundClear();
        } else {
          pg.hold = Math.max(0, pg.hold - fr.dt * 0.5);
        }
        const bflyEl = document.getElementById('pgbfly');
        if (bflyEl) bflyEl.style.bottom = (zone * 33 + 6) + '%';
      }

      /* —— 音量遥控器 —— */
      if (challenge === 'vol' && vg.playing) {
        const vf = document.getElementById('vgfill');
        if (vf) vf.style.height = (fr.level * 100).toFixed(1) + '%';
        if (fr.voiced) {
          const inBand = vg.target === 'soft' ? (fr.level >= 0.06 && fr.level <= 0.25) : (fr.level >= 0.42);
          if (inBand) {
            vg.hold += fr.dt;
            const pct = Math.min(100, vg.hold / 1.5 * 100);
            const bar = document.getElementById('vgbar');
            if (bar) bar.style.width = pct.toFixed(0) + '%';
            if (vg.hold >= 1.5) volRoundClear();
          } else {
            vg.hold = Math.max(0, vg.hold - fr.dt * 0.6);
            const bar2 = document.getElementById('vgbar');
            if (bar2) bar2.style.width = (vg.hold / 1.5 * 100).toFixed(0) + '%';
          }
        }
      }

      /* —— 音高模仿家 —— */
      if (challenge === 'echo' && eg.playing && fr.pitch > 0) {
        const tol = echoTol();
        const fly = document.getElementById('egfly');
        if (fly) fly.style.bottom = (echoPos(fr.pitch) * 100).toFixed(1) + '%';
        if (Math.abs(fr.pitch - eg.target) / eg.target <= tol) {
          eg.hold += fr.dt;
          const bar = document.getElementById('egbar');
          if (bar) bar.style.width = Math.min(100, eg.hold / 1.2 * 100).toFixed(0) + '%';
          if (eg.hold >= 1.2) echoRoundClear();
        } else {
          eg.hold = Math.max(0, eg.hold - fr.dt * 0.5);
          const bar2 = document.getElementById('egbar');
          if (bar2) bar2.style.width = (eg.hold / 1.2 * 100).toFixed(0) + '%';
        }
      }

      /* —— 温柔起音 —— */
      if (challenge === 'soft' && sg.playing && sg.det) {
        const ev = sg.det.frame(fr.level, fr.dt);
        handleSoftEvent(ev, fr);
      }

      /* —— 音量渐变 —— */
      if (challenge === 'glide' && gg.playing && gg.det) {
        const ev = gg.det.frame(fr.level, fr.dt);
        handleGlideEvent(ev, fr);
      }

      /* —— 旋律哼唱：采集音高样本 + 实时蝴蝶 + 唱满提前判分 —— */
      if (challenge === 'tune' && mg.playing && mg.phase === 'hum') {
        const now = performance.now();
        if (fr.pitch > 0) {
          mg.samples.push({ t: now, p: fr.pitch });
          const fly = document.getElementById('mgfly');
          if (fly) fly.style.bottom = Math.max(0, Math.min(100, (fr.pitch - 240) / 200 * 100)).toFixed(0) + '%';
        }
        const pct = Math.min(100, (now - mg.humStart) / 4500 * 100);
        const bar = document.getElementById('mgbar');
        if (bar) bar.style.width = pct.toFixed(0) + '%';
        if (mg.samples.length >= 60 && now - mg.humStart > 2400) tuneEvaluate();   // 唱得够了提前收卷
      }

      /* —— 节奏模仿：采集起振时点（拍手/"哒"的瞬态） —— */
      if (challenge === 'rhythm' && rg.playing && rg.phase === 'echo') {
        const t = (performance.now() - rg.echoStart) / 1000;
        if (fr.level > 0.12 && rg.lastLv <= 0.06 && rg.lowT > 0.08) {
          rg.onsets.push(t);
          rg.lowT = 0;
        }
        rg.lowT = fr.level < 0.06 ? rg.lowT + fr.dt : 0;
        rg.lastLv = fr.level;
        const bar = document.getElementById('rgbar');
        if (bar) bar.style.width = Math.min(100, fr.level * 100).toFixed(0) + '%';
      }

      /* —— 长短音模仿：时长保持检测（复用纯函数检测器） —— */
      if (challenge === 'hold' && hg.playing && hg.phase === 'imitate' && hg.det) {
        const ev = hg.det.frame(fr.level, fr.dt);
        handleHoldEvent(ev, fr);
      }

      /* —— 声音大小分级：平均音量归档判定（复用帧循环 level） —— */
      if (challenge === 'grade' && grd.playing && grd.phase === 'speak' && grd.det) {
        const ev = grd.det.frame(fr.level, fr.dt);
        handleGradeEvent(ev, fr);
      }

      /* —— 计分 —— */
      if (fr.voiced) {
        voicedTotal += fr.dt;
        voicedSecAcc += fr.dt;
        sessionSec += fr.dt;
        els.vsec.textContent = Math.round(sessionSec);
        silentT = 0;
        if (challenge === 'dragon') {
          contVoice += fr.dt;
          if (contVoice >= 3) win('小龙飞到终点啦！', '🐉');
        } else if (challenge === 'loud') {
          if (fr.level >= 0.5) {
            loudTotal += fr.dt;
            if (loudTotal >= 2) win('你的声音真响亮！', '📣');
          }
        }
      } else {
        silentT += fr.dt;
        if (challenge === 'dragon' && silentT > 0.7) contVoice = 0;
      }

      if (voicedTotal >= 15) {
        voicedTotal -= 15;
        award(1, '坚持发声 15 秒！');
      }
      if (voicedSecAcc >= 3) {
        Store.addVoicedSec(voicedSecAcc);
        voicedSecAcc = 0;
      }

      /* —— 挑战进度条 —— */
      if (challenge === 'dragon' && els.dragonFill) {
        els.dragonFill.style.width = Math.min(100, contVoice / 3 * 100).toFixed(0) + '%';
      }
      if (challenge === 'loud' && els.loudFill) {
        els.loudFill.style.width = Math.min(100, loudTotal / 2 * 100).toFixed(0) + '%';
      }
    });
  }

  function drawSpec() {
    const cv = els.spec;
    const an = Snd.mic.analyser;
    if (!cv || !an) return;
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    an.getByteFrequencyData(specBuf);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#FBF4E4';
    ctx.fillRect(0, 0, W, H);
    const n = 48, bw = W / n;
    // 取前 96 个 bin（约 0~4kHz，覆盖语音与林氏六音频段），两 bin 合一柱
    for (let i = 0; i < n; i++) {
      const v = (specBuf[i * 2] + specBuf[i * 2 + 1]) / 510;
      const h = 4 + v * (H - 12);
      ctx.fillStyle = 'hsl(' + ((i / n) * 300) + ', 80%, ' + (45 + v * 25) + '%)';
      ctx.globalAlpha = 0.35 + v * 0.65;
      ctx.fillRect(i * bw + 1, H - h - 4, bw - 2, h);
    }
    ctx.globalAlpha = 1;
  }

  function drawTape() {
    const cv = els.tape;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#FBF4E4';
    ctx.fillRect(0, 0, W, H);
    const n = 64, bw = W / n;
    tapeBuf.forEach((v, i) => {
      if (v < 0) {
        ctx.fillStyle = '#EDE2CC';
        ctx.fillRect(i * bw + 1, H - 6, bw - 2, 4);
      } else {
        const h = 8 + v * (H - 16);
        const hue = 200 - v * 200; // 低=蓝 高=红
        ctx.fillStyle = 'hsl(' + hue + ', 75%, 60%)';
        ctx.fillRect(i * bw + 1, H - h - 4, bw - 2, h);
      }
    });
  }

  function renderChallengeZone() {
    if (challenge === 'mpt') { mptState = 'idle'; renderMptZone(); return; }
    if (challenge === 'pitch') { pg.playing = false; pg.round = 0; pg.hold = 0; renderPitchZone(); return; }
    if (challenge === 'vol') { vg.playing = false; vg.round = 0; vg.hold = 0; renderVolZone(); return; }
    if (challenge === 'echo') { eg.playing = false; eg.round = 0; eg.hold = 0; renderEchoZone(); return; }
    if (challenge === 'soft') { sg.playing = false; sg.round = 0; sg.det = null; renderSoftZone(); return; }
    if (challenge === 'glide') { gg.playing = false; gg.round = 0; gg.det = null; renderGlideZone(); return; }
    if (challenge === 'tune') { clearTimeout(mg.timer); mg = { playing: false, round: 0, melody: null, phase: 'idle', samples: [], humStart: 0, timer: null }; renderTuneZone(); return; }
    if (challenge === 'rhythm') { clearTimeout(rg.timer); rg = { playing: false, round: 0, pattern: null, phase: 'idle', onsets: [], echoStart: 0, timer: null, lowT: 0, lastLv: 0 }; renderRhythmZone(); return; }
    if (challenge === 'hold') { clearTimeout(hg.timer); hg = { playing: false, round: 0, phase: 'quiz', askLong: true, order: 0, det: null, timer: null }; renderHoldZone(); return; }
    if (challenge === 'grade') { grd = { playing: false, round: 0, order: gradeShuffle(), phase: 'idle', det: null, result: null }; renderGradeZone(); return; }
    if (challenge === 'dragon') {
      els.chzone.innerHTML = `
        <div class="dragon-track">
          <div class="dragon-fill" id="dragonFill"></div>
          <span class="dragon-head">🐉</span>
          <span class="dragon-flag">🚩</span>
        </div>`;
    } else if (challenge === 'loud') {
      els.chzone.innerHTML = `
        <div class="loud-track-wrap">
          <div class="loud-track"><div class="loud-fill" id="loudFill"></div></div>
          <div class="loud-goal">目标：点亮 2 秒 🌟</div>
        </div>`;
    } else {
      els.chzone.innerHTML = `
        <div class="free-tips">
          <span>😮 试试"啊——"</span><span>🕊️ 试试"呜——"</span><span>🎵 试试哼歌</span>
        </div>`;
    }
    els.dragonFill = els.chzone.querySelector('#dragonFill');
    els.loudFill = els.chzone.querySelector('#loudFill');
  }

  /* ---------- 长音挑战（最长声时 MPT） ---------- */
  /* ---------- 音高小飞机（音高区间控制） ---------- */
  const PITCH_ZONES = [
    { name: '低音', emoji: '🌼', hint: '声音放低沉一点，像大熊' },
    { name: '中音', emoji: '🌷', hint: '平时说话的声音' },
    { name: '高音', emoji: '🌻', hint: '声音尖一点，像小鸟' },
  ];
  function renderPitchZone() {
    const z = PITCH_ZONES[pg.target];
    if (pg.playing) {
      els.chzone.innerHTML = `
        <div class="pg-zone">
          <div class="pg-flowers">
            ${PITCH_ZONES.map((p, i) => `
              <div class="pg-flower ${i === pg.target ? 'goal' : ''}">
                <span class="pgf">${i === pg.target ? '🦋' : ''}${p.emoji}</span>
                <span class="pgf-name">${p.name}</span>
              </div>`).join('')}
          </div>
          <div class="pg-hint">${z.hint}（第 ${pg.round + 1} / 3 关）</div>
          <div class="loud-track"><div class="loud-fill" id="pgbar" style="width:0%"></div></div>
          <div class="muted small">蝴蝶会跟着你的声音飞，用声音把它送到目标花上停 1 秒</div>
        </div>`;
    } else if (pg.round >= 3) {
      els.chzone.innerHTML = `
        <div class="mpt-zone">
          <div class="mpt-num">🏆</div>
          <div class="mpt-sub">三关全部通过，你是音高小机长！✈️</div>
          <button class="btn btn-primary btn-xl" id="pgagain">再玩一次</button>
        </div>`;
      els.chzone.querySelector('#pgagain').addEventListener('click', () => {
        pg = { playing: false, target: Math.floor(Math.random() * 3), hold: 0, round: 0 };
        renderPitchZone();
      });
    } else {
      els.chzone.innerHTML = `
        <div class="mpt-zone">
          <div class="mpt-num">✈️</div>
          <div class="mpt-sub">让蝴蝶停在目标花上，共 3 关</div>
          <button class="btn btn-primary btn-xl" id="pgstart">开始挑战</button>
        </div>`;
      els.chzone.querySelector('#pgstart').addEventListener('click', () => {
        pg.playing = true;
        renderPitchZone();
      });
    }
  }
  async function pitchRoundClear() {
    pg.round++;
    pg.hold = 0;
    Snd.ding(true);
    UI.vibrate(60);
    if (pg.round >= 3) {
      pg.playing = false;
      Store.addVoiceGame('pitch');
      Store.addStars(1, 'voice');
      await UI.awardStars(1, '音高小飞机通关！');
    }
    pg.target = Math.floor(Math.random() * 3);
    renderPitchZone();
  }

  /* ---------- 音量遥控器（音量带控制） ---------- */
  function renderVolZone() {
    if (vg.playing) {
      const isSoft = vg.target === 'soft';
      const band = isSoft ? { b: 6, h: 19 } : { b: 45, h: 40 }; // bottom%/height%（灯柱比例）
      els.chzone.innerHTML = `
        <div class="vg-zone">
          <div class="vg-col">
            <div class="vg-track">
              <div class="vg-band" style="bottom:${band.b}%;height:${band.h}%"></div>
              <div class="vg-fill" id="vgfill"></div>
            </div>
            <div class="vol-label">音量</div>
          </div>
          <div class="vg-info">
            <div class="vg-goal">目标：<b>${isSoft ? '轻声说 🤫' : '响亮地说 📣'}</b>（第 ${vg.round + 1} / 3 关）</div>
            <div class="loud-track"><div class="loud-fill" id="vgbar" style="width:0%"></div></div>
            <div class="muted small">让灯柱保持在<b>发光的目标带</b>里 1.5 秒</div>
          </div>
        </div>`;
    } else if (vg.round >= 3) {
      els.chzone.innerHTML = `
        <div class="mpt-zone">
          <div class="mpt-num">🏆</div>
          <div class="mpt-sub">三关全部通过，你是音量小管家！🎚️</div>
          <button class="btn btn-primary btn-xl" id="vgagain">再玩一次</button>
        </div>`;
      els.chzone.querySelector('#vgagain').addEventListener('click', () => {
        vg = { playing: false, target: Math.random() < 0.5 ? 'soft' : 'loud', hold: 0, round: 0 };
        renderVolZone();
      });
    } else {
      els.chzone.innerHTML = `
        <div class="mpt-zone">
          <div class="mpt-num">🎚️</div>
          <div class="mpt-sub">轻声或响亮？把音量控制好！</div>
          <button class="btn btn-primary btn-xl" id="vgstart">开始挑战</button>
        </div>`;
      els.chzone.querySelector('#vgstart').addEventListener('click', () => {
        vg.playing = true;
        renderVolZone();
      });
    }
  }
  async function volRoundClear() {
    vg.round++;
    vg.hold = 0;
    Snd.ding(true);
    UI.vibrate(60);
    if (vg.round >= 3) {
      vg.playing = false;
      Store.addVoiceGame('vol');
      Store.addStars(1, 'voice');
      await UI.awardStars(1, '音量遥控器通关！');
    }
    vg.target = Math.random() < 0.5 ? 'soft' : 'loud';
    renderVolZone();
  }

  /* ---------- 音高模仿家（听范音 → 用声音匹配音高：听辨到发声的闭环） ---------- */
  const ECHO_FREQS = [210, 250, 300, 360, 420];
  const echoTol = () => [0.28, 0.24, 0.20][Math.min(eg.round, 2)];
  const echoPos = hz => Math.max(0, Math.min(1, (Math.log(hz) - Math.log(85)) / (Math.log(500) - Math.log(85))));
  function echoPlayTarget() { Snd.tone(eg.target, 1.0, { vol: .55, type: 'triangle' }); }
  function renderEchoZone() {
    if (eg.playing) {
      const tol = echoTol();
      const mid = echoPos(eg.target);
      const lo = echoPos(eg.target * (1 - tol));
      const hi = echoPos(eg.target * (1 + tol));
      const bandB = (lo * 100).toFixed(1);
      const bandH = Math.max(8, (hi - lo) * 100).toFixed(1);
      els.chzone.innerHTML = `
        <div class="vg-zone eg-zone">
          <div class="vg-col">
            <div class="vg-track">
              <div class="vg-band" style="bottom:${bandB}%;height:${bandH}%"></div>
              <div class="butterfly eg-fly" id="egfly" style="bottom:${mid * 100}%">🦋</div>
            </div>
            <div class="vol-label">音高</div>
          </div>
          <div class="vg-info">
            <div class="vg-goal">范音 ${eg.target} Hz · 模仿它的高低（第 ${eg.round + 1} / 3 关）</div>
            <button class="btn btn-round btn-sm" id="eghear">🔊 再听范音</button>
            <div class="loud-track"><div class="loud-fill" id="egbar" style="width:0%"></div></div>
            <div class="muted small">用"啊——"跟着唱，让🦋停在发光带里 1.2 秒</div>
          </div>
        </div>`;
      els.chzone.querySelector('#eghear').addEventListener('click', echoPlayTarget);
      setTimeout(echoPlayTarget, 300);
    } else if (eg.round >= 3) {
      els.chzone.innerHTML = `
        <div class="mpt-zone">
          <div class="mpt-num">🏆</div>
          <div class="mpt-sub">三关全部通过，你是音高模仿家！🎼</div>
          <button class="btn btn-primary btn-xl" id="egagain">再玩一次</button>
        </div>`;
      els.chzone.querySelector('#egagain').addEventListener('click', () => {
        eg = { playing: false, target: ECHO_FREQS[Math.floor(Math.random() * ECHO_FREQS.length)], hold: 0, round: 0 };
        renderEchoZone();
      });
    } else {
      els.chzone.innerHTML = `
        <div class="mpt-zone">
          <div class="mpt-num">🎼</div>
          <div class="mpt-sub">先听范音，再用声音模仿它的高低</div>
          <button class="btn btn-primary btn-xl" id="egstart">开始挑战</button>
        </div>`;
      els.chzone.querySelector('#egstart').addEventListener('click', () => {
        eg.playing = true;
        renderEchoZone();
      });
    }
  }
  async function echoRoundClear() {
    eg.round++;
    eg.hold = 0;
    Snd.ding(true);
    UI.vibrate(60);
    if (eg.round >= 3) {
      eg.playing = false;
      Store.addStars(1, 'voice');
      await UI.awardStars(1, '音高模仿家通关！');
    } else {
      let next = eg.target;
      while (next === eg.target) next = ECHO_FREQS[Math.floor(Math.random() * ECHO_FREQS.length)];
      eg.target = next;
    }
    renderEchoZone();
  }

  /* ---------- 温柔起音（软起音训练，防硬起声/嗓音滥用） ---------- */
  function renderSoftZone() {
    if (sg.playing) {
      els.chzone.innerHTML = `
        <div class="vg-zone sg-zone" data-sg="run">
          <div class="vg-col">
            <div class="vg-track">
              <div class="sg-band"></div>
              <div class="sg-feather" id="sgfly">🪶</div>
            </div>
            <div class="vol-label">音量</div>
          </div>
          <div class="vg-info">
            <div class="vg-goal">先安静一下，然后<b>轻轻地</b>开始"哈——"（第 ${sg.round + 1} / 3 关）</div>
            <div class="sg-dots">${[0, 1, 2].map(i => `<span class="cdot ${i < sg.round ? 'ok' : ''} ${i === sg.round ? 'now' : ''}"></span>`).join('')}</div>
            <div class="loud-track"><div class="loud-fill" id="sgbar" style="width:0%"></div></div>
            <div class="sg-msg" id="sgmsg">等安静后，像羽毛一样轻柔地飘起来 🪶</div>
            <div class="muted small" id="sgrise">${sg.det && sg.det.lastRise ? '上次起音爬升：' + sg.det.lastRise.toFixed(2) + ' 秒' : '太猛的起音会伤小嗓子，温柔一点～'}</div>
          </div>
        </div>`;
    } else if (sg.round >= 3) {
      els.chzone.innerHTML = `
        <div class="mpt-zone">
          <div class="mpt-num">🏆</div>
          <div class="mpt-sub">三次温柔起音全部成功，小嗓子谢谢你！🪶</div>
          <button class="btn btn-primary btn-xl" id="sgagain">再玩一次</button>
        </div>`;
      els.chzone.querySelector('#sgagain').addEventListener('click', () => {
        sg = { playing: false, round: 0, det: null, hardCount: 0 };
        renderSoftZone();
      });
    } else {
      els.chzone.innerHTML = `
        <div class="mpt-zone">
          <div class="mpt-num">🪶</div>
          <div class="mpt-sub">别猛地喊——像叹气一样"哈——"轻轻开始，再稳稳保持</div>
          <div class="muted small">👨‍👩‍👧 给家长：硬起音（起声太猛）长期会造成声带小结；这个练习引导孩子温和起音</div>
          <button class="btn btn-primary btn-xl" id="sgstart">开始练习</button>
        </div>`;
      els.chzone.querySelector('#sgstart').addEventListener('click', () => {
        sg.playing = true;
        sg.det = Snd.createSoftOnset();
        renderSoftZone();
      });
    }
  }
  function softMsg(text, isErr) {
    const el = document.getElementById('sgmsg');
    if (el) { el.textContent = text; el.classList.toggle('bad', !!isErr); }
  }
  async function handleSoftEvent(ev, fr) {
    const bar = document.getElementById('sgbar');
    if (bar && fr) bar.style.width = Math.min(100, fr.level * 100).toFixed(0) + '%';
    if (!ev) return;
    if (ev === 'ready') softMsg('现在轻轻开始～像羽毛飘起来 🪶');
    else if (ev === 'gentle') { softMsg('起音很温柔！保持住……'); Snd.ding(true); }
    else if (ev === 'hard') {
      sg.hardCount++;
      softMsg('有点猛啦！先安静，再像叹气"哈——"慢慢开始', true);
      const rise = document.getElementById('sgrise');
      if (rise) rise.textContent = '上次起音爬升：' + sg.det.lastRise.toFixed(2) + ' 秒（太快）';
      Snd.ding(false);
      UI.vibrate([40, 50, 40]);
    } else if (ev === 'success') {
      sg.round++;
      Snd.ding(true);
      UI.vibrate(60);
      UI.confetti(12);
      const rise = document.getElementById('sgrise');
      if (rise) rise.textContent = '上次起音爬升：' + sg.det.lastRise.toFixed(2) + ' 秒 ✅';
      if (sg.round >= 3) {
        sg.playing = false;
        Store.addStars(1, 'voice');
        await UI.awardStars(1, '温柔起音三连成功！');
      } else {
        softMsg('成功！再安静一下，来下一次～');
      }
      renderSoftZone();
    } else if (ev === 'lost') {
      softMsg('声音断了——没关系，从安静重新开始', true);
    }
  }

  /* ---------- 音量渐变（轻↔响平滑过渡，与音高模仿家对偶的音量维度） ---------- */
  function renderGlideZone() {
    if (gg.playing) {
      const up = gg.dir === 'up';
      els.chzone.innerHTML = `
        <div class="vg-zone glide-zone" data-gg="run">
          <div class="vg-col">
            <div class="vg-track">
              <div class="glide-path"></div>
              <div class="sg-feather" id="ggfly">${up ? '🎈' : '🍂'}</div>
            </div>
            <div class="vol-label">音量</div>
          </div>
          <div class="vg-info">
            <div class="vg-goal">${up ? '从<b>轻声</b>慢慢变到<b>响亮</b> 🎈（第 ' + (gg.round + 1) + ' / 3 关）' : '从<b>响亮</b>慢慢变到<b>轻声</b> 🍂（第 ' + (gg.round + 1) + ' / 3 关）'}</div>
            <div class="sg-dots">${[0, 1, 2].map(i => `<span class="cdot ${i < gg.round ? 'ok' : ''} ${i === gg.round ? 'now' : ''}"></span>`).join('')}</div>
            <div class="loud-track"><div class="loud-fill" id="ggbar" style="width:0%"></div></div>
            <div class="sg-msg" id="ggmsg">${up ? '先安静一下，然后"啊——"由轻到响，像气球慢慢升高' : '先大声"啊——"，然后慢慢变小声，像叶子轻轻落下'}</div>
            <div class="muted small" id="ggrise">${gg.det && gg.det.lastGlide ? '上次渐变用时：' + gg.det.lastGlide.toFixed(2) + ' 秒' : '变化要"慢慢来"——太快就算突变哦'}</div>
          </div>
        </div>`;
    } else if (gg.round >= 3) {
      els.chzone.innerHTML = `
        <div class="mpt-zone">
          <div class="mpt-num">🏆</div>
          <div class="mpt-sub">三次音量渐变全部成功，你是音量魔法师！🌊</div>
          <button class="btn btn-primary btn-xl" id="ggagain">再玩一次</button>
        </div>`;
      els.chzone.querySelector('#ggagain').addEventListener('click', () => {
        gg = { playing: false, round: 0, dir: Math.random() < 0.5 ? 'up' : 'down', det: null };
        renderGlideZone();
      });
    } else {
      els.chzone.innerHTML = `
        <div class="mpt-zone">
          <div class="mpt-num">🌊</div>
          <div class="mpt-sub">让声音像海浪：由轻到响，或由响到轻，平滑地变化</div>
          <button class="btn btn-primary btn-xl" id="ggstart">开始挑战</button>
        </div>`;
      els.chzone.querySelector('#ggstart').addEventListener('click', () => {
        gg.playing = true;
        gg.det = Snd.createVolGlide(gg.dir);
        renderGlideZone();
      });
    }
  }
  function glideMsg(text, isErr) {
    const el = document.getElementById('ggmsg');
    if (el) { el.textContent = text; el.classList.toggle('bad', !!isErr); }
  }
  async function handleGlideEvent(ev, fr) {
    const bar = document.getElementById('ggbar');
    const fly = document.getElementById('ggfly');
    if (bar && fr) bar.style.width = Math.min(100, fr.level * 100).toFixed(0) + '%';
    if (fly && fr) fly.style.bottom = Math.min(100, fr.level * 100).toFixed(0) + '%';
    if (!ev) return;
    if (ev === 'ready') glideMsg(gg.dir === 'up' ? '现在开始——由轻到响，慢慢来～ 🎈' : '现在开始——由响到轻，慢慢变小～ 🍂');
    else if (ev === 'success') {
      gg.round++;
      Snd.ding(true);
      UI.vibrate(60);
      UI.confetti(14);
      const rise = document.getElementById('ggrise');
      if (rise) rise.textContent = '上次渐变用时：' + gg.det.lastGlide.toFixed(2) + ' 秒 ✅';
      if (gg.round >= 3) {
        gg.playing = false;
        Store.addStars(1, 'voice');
        await UI.awardStars(1, '音量渐变三连成功！');
      } else {
        glideMsg('成功！下一关方向会变一变～');
      }
      renderGlideZone();
    } else if (ev === 'hard') {
      glideMsg('变化太快啦！要"慢慢地"变，不是一下子 🌊', true);
      const rise = document.getElementById('ggrise');
      if (rise) rise.textContent = '上次用时：' + gg.det.lastGlide.toFixed(2) + ' 秒（太快）';
      Snd.ding(false);
      UI.vibrate([40, 50, 40]);
      gg.det = Snd.createVolGlide(gg.dir);
    } else if (ev === 'lost') {
      glideMsg('渐变断了——深呼吸，重新开始', true);
      gg.det = Snd.createVolGlide(gg.dir);
    }
  }

  /* ---------- 旋律哼唱（听三音旋律 → "啦——"跟唱，按音高轨迹匹配判定） ---------- */
  const TUNE_MELODIES = [
    { name: '上楼梯', notes: [262, 330, 392], hint: 'do-mi-sol · 一级一级往上走' },
    { name: '下楼梯', notes: [392, 330, 262], hint: 'sol-mi-do · 一级一级往下走' },
    { name: '小星星', notes: [262, 262, 392], hint: 'do-do-sol · 平平然后向上' },
    { name: '小雨点', notes: [330, 392, 330], hint: 'mi-sol-mi · 先上后下像滑梯' },
    { name: '两只老虎', notes: [262, 294, 330], hint: 'do-re-mi · 慢慢升高' },
  ];
  function tunePlayMelody() {
    mg.melody.notes.forEach((f, i) => Snd.tone(f, 0.55, { vol: .5, when: i * 0.75, type: 'triangle' }));
    clearTimeout(mg.timer);
    mg.timer = setTimeout(() => {
      mg.phase = 'hum';
      mg.samples = [];
      mg.humStart = performance.now();
      // 4.5 秒后收卷评判（提前唱满也可由帧循环判定）
      mg.timer = setTimeout(() => tuneEvaluate(), 4500);
      renderTuneZone();
    }, 3 * 0.75 + 0.5);
  }
  function tuneEvaluate() {
    clearTimeout(mg.timer);
    const s = mg.samples.filter(x => x.p > 0);
    if (s.length < 8) {
      mg.phase = 'result';
      mg.result = { ok: false, msg: '没听到你的歌声——对着麦克风用"啦——"唱', hit: 0 };
      renderTuneZone();
      return;
    }
    // 按时间三等分取中位音高，与旋律三个音逐个比对（±22% 容差 ≈ ±3.5 半音）
    const t0 = s[0].t, t1 = s[s.length - 1].t;
    const span = Math.max(1, t1 - t0);
    const thirds = [0, 1, 2].map(i => {
      const seg = s.filter(x => (x.t - t0) / span >= i / 3 && (x.t - t0) / span < (i + 1) / 3).map(x => x.p);
      if (!seg.length) return -1;
      seg.sort((a, b) => a - b);
      return seg[Math.floor(seg.length / 2)];
    });
    let hit = 0;
    thirds.forEach((p, i) => {
      if (p > 0 && Math.abs(p / mg.melody.notes[i] - 1) <= 0.22) hit++;
    });
    mg.phase = 'result';
    mg.result = { ok: hit >= 2, hit, msg: hit >= 2 ? `唱对 ${hit}/3 个音，${hit === 3 ? '完美跟唱！🎵' : '很棒的跟唱！'}` : `唱对 ${hit}/3 个音，再听一遍慢慢跟` };
    if (hit >= 2) {
      mg.round++;
      Snd.ding(true);
      UI.confetti(14);
      UI.vibrate(60);
      if (mg.round >= 3) { Store.addStars(1, 'voice'); UI.awardStars(1, '旋律哼唱三连成功！').then(() => renderTuneZone()); return; }
    } else {
      Snd.ding(false);
    }
    renderTuneZone();
  }
  function renderTuneZone() {
    if (!mg.playing) {
      if (mg.round >= 3) {
        els.chzone.innerHTML = `
          <div class="mpt-zone">
            <div class="mpt-num">🏆</div>
            <div class="mpt-sub">三段旋律全部跟唱成功，你是小小歌唱家！🎶</div>
            <button class="btn btn-primary btn-xl" id="mgagain">再玩一次</button>
          </div>`;
        els.chzone.querySelector('#mgagain').addEventListener('click', () => {
          mg = { playing: false, round: 0, melody: null, phase: 'idle', samples: [], humStart: 0, timer: null };
          renderTuneZone();
        });
        return;
      }
      els.chzone.innerHTML = `
        <div class="mpt-zone">
          <div class="mpt-num">🎶</div>
          <div class="mpt-sub">听三个音的小旋律，用"啦——"跟着唱出来</div>
          <button class="btn btn-primary btn-xl" id="mgstart">开始挑战</button>
        </div>`;
      els.chzone.querySelector('#mgstart').addEventListener('click', () => {
        mg.playing = true;
        mg.round = 0;
        mg.melody = TUNE_MELODIES[Math.floor(Math.random() * TUNE_MELODIES.length)];
        mg.phase = 'listen';
        tunePlayMelody();
        renderTuneZone();
      });
      return;
    }
    const m = mg.melody;
    const hz = n => Math.round(n);
    const html = `
      <div class="vg-zone tune-zone" data-mg="${mg.phase}">
        <div class="vg-col">
          <div class="vg-track">
            ${m.notes.map((n, i) => `<div class="tune-note" style="bottom:${(n - 240) / 200 * 100}%" title="${hz(n)}Hz">${['♩', '♪', '♬'][i]}</div>`).join('')}
            <div class="sg-feather" id="mgfly" style="bottom:0">🎵</div>
          </div>
          <div class="vol-label">音高</div>
        </div>
        <div class="vg-info">
          <div class="vg-goal">${m.name} · ${m.hint}（第 ${mg.round + 1} / 3 关）</div>
          <div class="sg-dots">${[0, 1, 2].map(i => `<span class="cdot ${i < mg.round ? 'ok' : ''} ${i === mg.round ? 'now' : ''}"></span>`).join('')}</div>
          ${mg.phase === 'listen' ? `
            <button class="btn btn-round btn-sm" id="mgreplay">🔊 再听一遍</button>
            <div class="sg-msg">认真听三个音的走向……</div>` : ''}
          ${mg.phase === 'hum' ? `
            <div class="loud-track"><div class="loud-fill" id="mgbar" style="width:0%"></div></div>
            <div class="sg-msg">现在用"啦——"跟着唱！（唱完自动判分）</div>` : ''}
          ${mg.phase === 'result' ? `
            <div class="sg-msg ${mg.result.ok ? '' : 'bad'}">${mg.result.msg}</div>
            <div class="result-btns compact">
              ${mg.result.ok ? '<button class="btn btn-primary btn-sm" id="mgnext">下一段 →</button>' : '<button class="btn btn-primary btn-sm" id="mgretry">再试一次</button>'}
            </div>` : ''}
        </div>
      </div>`;
    els.chzone.innerHTML = html;
    const replay = els.chzone.querySelector('#mgreplay');
    if (replay) replay.addEventListener('click', () => {
      mg.phase = 'listen';
      tunePlayMelody();
      renderTuneZone();
    });
    const next = els.chzone.querySelector('#mgnext');
    if (next) next.addEventListener('click', () => {
      let mel = mg.melody;
      while (mel === mg.melody) mel = TUNE_MELODIES[Math.floor(Math.random() * TUNE_MELODIES.length)];
      mg.melody = mel;
      mg.phase = 'listen';
      tunePlayMelody();
      renderTuneZone();
    });
    const retry = els.chzone.querySelector('#mgretry');
    if (retry) retry.addEventListener('click', () => {
      mg.phase = 'listen';
      tunePlayMelody();
      renderTuneZone();
    });
  }

  /* ---------- 节奏模仿（听节奏型 → 拍手/"哒"模仿，起振时点匹配判定） ---------- */
  const RHYTHM_PATTERNS = [
    { name: '走走走停', beats: [{ t: 0, d: 0.14 }, { t: 0.5, d: 0.14 }, { t: 1.0, d: 0.14 }, { t: 1.5, d: 0.3 }], hint: '四下均匀，最后一拍长' },
    { name: '哒—哒哒', beats: [{ t: 0, d: 0.3 }, { t: 0.8, d: 0.14 }, { t: 1.1, d: 0.14 }], hint: '先长后两个短' },
    { name: '小马蹄', beats: [{ t: 0, d: 0.14 }, { t: 0.3, d: 0.14 }, { t: 0.8, d: 0.14 }, { t: 1.1, d: 0.14 }], hint: '哒哒·哒哒，像小马跑' },
  ];
  function rhythmPlay() {
    rg.pattern.beats.forEach(b => Snd.tone(b.d > 0.2 ? 523 : 660, b.d, { vol: .55, when: b.t, type: 'square' }));
    clearTimeout(rg.timer);
    rg.timer = setTimeout(() => {
      rg.phase = 'echo';
      rg.onsets = [];
      rg.echoStart = performance.now();
      rg.lowT = 99; rg.lastLv = 0;   // lowT=99 表示允许第一拍即刻起振
      const span = rg.pattern.beats[rg.pattern.beats.length - 1].t + 1.4;
      rg.timer = setTimeout(() => rhythmEvaluate(), span * 1000 + 600);
      renderRhythmZone();
    }, (rg.pattern.beats[rg.pattern.beats.length - 1].t + 0.6) * 1000);
  }
  function rhythmEvaluate() {
    clearTimeout(rg.timer);
    const beats = rg.pattern.beats;
    let hit = 0;
    beats.forEach(b => {
      if (rg.onsets.some(t => Math.abs(t - b.t) <= 0.25)) hit++;
    });
    const ok = rg.onsets.length > 0 && hit >= Math.max(1, beats.length - 1);
    rg.phase = 'result';
    rg.result = { ok, hit, msg: rg.onsets.length === 0
      ? '没有听到拍手或"哒"声——跟着节奏再试一次'
      : (ok ? `节奏感很棒！${hit}/${beats.length} 拍对上啦` : `对上 ${hit}/${beats.length} 拍，再听一遍找找感觉`) };
    if (ok) {
      rg.round++;
      Snd.ding(true);
      UI.confetti(14);
      UI.vibrate(60);
      if (rg.round >= 3) {
        Store.addStars(1, 'voice');
        UI.awardStars(1, '节奏模仿三连成功！').then(() => renderRhythmZone());
        return;
      }
    } else {
      Snd.ding(false);
    }
    renderRhythmZone();
  }
  function renderRhythmZone() {
    if (!rg.playing) {
      if (rg.round >= 3) {
        els.chzone.innerHTML = `
          <div class="mpt-zone">
            <div class="mpt-num">🏆</div>
            <div class="mpt-sub">三段节奏全部模仿成功，你是节奏小鼓手！🥁</div>
            <button class="btn btn-primary btn-xl" id="rgagain">再玩一次</button>
          </div>`;
        els.chzone.querySelector('#rgagain').addEventListener('click', () => {
          rg = { playing: false, round: 0, pattern: null, phase: 'idle', onsets: [], echoStart: 0, timer: null, lowT: 0, lastLv: 0 };
          renderRhythmZone();
        });
        return;
      }
      els.chzone.innerHTML = `
        <div class="mpt-zone">
          <div class="mpt-num">🥁</div>
          <div class="mpt-sub">听一段节奏，拍拍手或用"哒、哒"模仿出来</div>
          <button class="btn btn-primary btn-xl" id="rgstart">开始挑战</button>
        </div>`;
      els.chzone.querySelector('#rgstart').addEventListener('click', () => {
        rg.playing = true;
        rg.round = 0;
        rg.pattern = RHYTHM_PATTERNS[Math.floor(Math.random() * RHYTHM_PATTERNS.length)];
        rg.phase = 'listen';
        rhythmPlay();
        renderRhythmZone();
      });
      return;
    }
    const p = rg.pattern;
    const blocks = p.beats.map(b => `<span class="beat-block ${b.d > 0.2 ? 'long' : ''}" style="animation-delay:${b.t}s"></span>`).join('');
    els.chzone.innerHTML = `
      <div class="vg-zone rhythm-zone" data-rp="${rg.phase}">
        <div class="vg-info" style="flex:1">
          <div class="vg-goal">${p.name} · ${p.hint}（第 ${rg.round + 1} / 3 关）</div>
          <div class="beat-row">${blocks}</div>
          <div class="sg-dots">${[0, 1, 2].map(i => `<span class="cdot ${i < rg.round ? 'ok' : ''} ${i === rg.round ? 'now' : ''}"></span>`).join('')}</div>
          ${rg.phase === 'listen' ? `
            <button class="btn btn-round btn-sm" id="rgreplay">🔊 再听一遍</button>
            <div class="sg-msg">竖起耳朵，记住长短和间隔……</div>` : ''}
          ${rg.phase === 'echo' ? `
            <div class="loud-track"><div class="loud-fill" id="rgbar" style="width:0%"></div></div>
            <div class="sg-msg">现在轮到你——拍手或"哒、哒"模仿！🥁</div>` : ''}
          ${rg.phase === 'result' ? `
            <div class="sg-msg ${rg.result.ok ? '' : 'bad'}">${rg.result.msg}</div>
            <div class="result-btns compact">
              ${rg.result.ok ? '<button class="btn btn-primary btn-sm" id="rgnext">下一段 →</button>' : '<button class="btn btn-primary btn-sm" id="rgretry">再试一次</button>'}
            </div>` : ''}
        </div>
      </div>`;
    const replay = els.chzone.querySelector('#rgreplay');
    if (replay) replay.addEventListener('click', () => { rg.phase = 'listen'; rhythmPlay(); renderRhythmZone(); });
    const next = els.chzone.querySelector('#rgnext');
    if (next) next.addEventListener('click', () => {
      let p2 = rg.pattern;
      while (p2 === rg.pattern) p2 = RHYTHM_PATTERNS[Math.floor(Math.random() * RHYTHM_PATTERNS.length)];
      rg.pattern = p2;
      rg.phase = 'listen';
      rhythmPlay();
      renderRhythmZone();
    });
    const retry = els.chzone.querySelector('#rgretry');
    if (retry) retry.addEventListener('click', () => { rg.phase = 'listen'; rhythmPlay(); renderRhythmZone(); });
  }

  function renderMptZone() {
    const best = Store.mptBest();
    if (mptState === 'idle' || mptState === 'done') {
      const last = mptState === 'done' ? mptCur : null;
      els.chzone.innerHTML = `
        <div class="mpt-zone">
          ${last != null ? `
            <div class="mpt-result">
              <div class="mpt-num">${last.toFixed(1)}<small> 秒</small></div>
              <div class="mpt-sub">${last >= 1 ? '真棒！' + (last >= best ? ' 刷新纪录 🎉' : ' 历史最佳 ' + best.toFixed(1) + ' 秒') : '有点短，再吸一大口气试试！'}</div>
            </div>` : ''}
          <div class="mpt-best">🏅 历史最佳：${best ? best.toFixed(1) + ' 秒' : '还没有记录'}</div>
          <button class="btn btn-primary btn-xl" id="mptstart">🚀 ${last != null ? '再来一次' : '开始（先深吸一口气）'}</button>
          <div class="muted small">点开始后随时发声，声音停 1 秒多就结束测量</div>
        </div>`;
      const b = els.chzone.querySelector('#mptstart');
      if (b) b.addEventListener('click', () => {
        mptState = 'armed'; mptArmedT = 0;
        renderMptZone();
      });
    } else {
      els.chzone.innerHTML = `
        <div class="mpt-zone">
          <div class="mpt-cur"><span id="mptnum">${mptCur.toFixed(1)}</span><small> 秒</small></div>
          <div class="mpt-sub">${mptState === 'armed' ? '准备……随时开始发声！💪' : '正在测量，坚持住——！'}</div>
        </div>`;
    }
  }
  async function finishMpt() {
    mptState = 'done';
    const sec = mptCur;
    let best = Store.mptBest();
    if (sec >= 1) {
      best = Store.addMpt(sec);
      const stars = sec >= 6 ? 3 : sec >= 4 ? 2 : sec >= 2 ? 1 : 0;
      if (stars > 0) {
        Store.addStars(stars, 'voice');
        await UI.awardStars(stars, `长音 ${sec.toFixed(1)} 秒！`);
      }
    }
    renderMptZone();
  }
  function resetMptZone() {
    mptState = 'idle';
    renderMptZone();
  }

  async function win(msg, icon) {
    contVoice = 0; loudTotal = 0;
    await award(1, msg, icon);
  }

  async function award(n, msg, icon) {
    busy = true;
    Store.addStars(n, 'voice');
    await UI.awardStars(n, msg);
    busy = false;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  /* ---------- 长短音模仿（时长的听辨 + 生产控制） ----------
   * 每关两步：① 听两段同频异长的音（短 0.45s / 长 2s，先后随机），判"长（短）的是第几个"；
   * ② 模仿刚才找出的那个：长音连续拖住 ≥1.2s（实时判），短音轻轻"啊"一下 0.25~0.9s（结束判）。
   * askLong 每关随机 → 长短两个方向的听辨与产生都被练到。 */
  function playHoldPair() {
    const F = 440;   // 同一频率：只凭长短区分，练纯时长的听辨
    const firstIsShort = hg.order === 0;
    const first = firstIsShort ? { d: 0.45 } : { d: 2.0 };
    const second = firstIsShort ? { d: 2.0 } : { d: 0.45 };
    Snd.tone(F, first.d, { vol: 0.5 });
    Snd.tone(F, second.d, { vol: 0.5, when: first.d + 0.55 });
  }
  function holdNewRound() {
    hg.askLong = Math.random() < 0.5;
    hg.order = Math.random() < 0.5 ? 0 : 1;
    hg.phase = 'quiz';
    hg.det = null;
    renderHoldZone();
    clearTimeout(hg.timer);
    hg.timer = setTimeout(playHoldPair, 450);
  }
  function renderHoldZone() {
    if (!hg.playing) {
      if (hg.round >= 3) {
        els.chzone.innerHTML = `
          <div class="mpt-zone">
            <div class="mpt-num">🏆</div>
            <div class="mpt-sub">三关长短音全部通过，你是声音小闹钟！⏱️</div>
            <button class="btn btn-primary btn-xl" id="hgagain">再玩一次</button>
          </div>`;
        els.chzone.querySelector('#hgagain').addEventListener('click', () => {
          hg = { playing: false, round: 0, phase: 'quiz', askLong: true, order: 0, det: null, timer: null };
          renderHoldZone();
        });
        return;
      }
      els.chzone.innerHTML = `
        <div class="mpt-zone">
          <div class="mpt-num">⏱️</div>
          <div class="mpt-sub">先听两段声音，找出长（短）的那个，再用"啊——"模仿它，共 3 关</div>
          <div class="muted small">👨‍👩‍👧 给家长：控制发声长短是超音段训练的重要一环——长音练最长声时，短音练收音干脆</div>
          <button class="btn btn-primary btn-xl" id="hgstart">开始挑战</button>
        </div>`;
      els.chzone.querySelector('#hgstart').addEventListener('click', () => {
        hg.playing = true;
        holdNewRound();
      });
      return;
    }
    if (hg.phase === 'quiz') {
      const which = hg.askLong ? '长' : '短';
      els.chzone.innerHTML = `
        <div class="vg-zone hg-zone" data-hg="quiz">
          <div class="vg-info">
            <div class="vg-goal">第 ${hg.round + 1} / 3 关：仔细听——<b>${which}</b>的是第几个声音？</div>
            <div class="sg-dots">${[0, 1, 2].map(i => `<span class="cdot ${i < hg.round ? 'ok' : ''} ${i === hg.round ? 'now' : ''}"></span>`).join('')}</div>
            <div class="result-btns">
              <button class="btn btn-primary" data-hgans="1">① 第一个</button>
              <button class="btn btn-primary" data-hgans="2">② 第二个</button>
              <button class="btn btn-ghost" id="hgreplay">🔊 再听一遍</button>
            </div>
            <div class="sg-msg" id="hgmsg">两段声音有点像，注意听谁${which}～</div>
          </div>
        </div>`;
      const answer = hg.askLong ? (hg.order === 0 ? 2 : 1) : (hg.order === 0 ? 1 : 2);
      els.chzone.querySelectorAll('[data-hgans]').forEach(b =>
        b.addEventListener('click', () => {
          if (+b.dataset.hgans === answer) {
            Snd.ding(true);
            hg.phase = 'imitate';
            hg.det = Snd.createHoldJudge(hg.askLong ? { min: 1.2, max: Infinity } : { min: 0.25, max: 0.9 });
            renderHoldZone();
          } else {
            Snd.ding(false);
            const m = document.getElementById('hgmsg');
            if (m) { m.textContent = '再听一次试试——注意声音拖了多久～'; m.classList.add('bad'); }
            clearTimeout(hg.timer);
            hg.timer = setTimeout(playHoldPair, 700);
          }
        }));
      els.chzone.querySelector('#hgreplay').addEventListener('click', playHoldPair);
    } else {
      const isLong = hg.askLong;
      els.chzone.innerHTML = `
        <div class="vg-zone hg-zone" data-hg="imitate">
          <div class="vg-info">
            <div class="vg-goal">答对啦！现在模仿<b>${isLong ? '长' : '短'}</b>的那个：${isLong ? '把"啊——"稳稳拖住 1.2 秒！' : '轻轻地"啊"一小下，干脆收音！'}</div>
            <div class="sg-dots">${[0, 1, 2].map(i => `<span class="cdot ${i < hg.round ? 'ok' : ''} ${i === hg.round ? 'now' : ''}"></span>`).join('')}</div>
            <div class="loud-track"><div class="loud-fill" id="hgbar" style="width:0%"></div></div>
            <div class="sg-msg" id="hgmsg">${isLong ? '深吸一口气，像小火车一样"啊————"🚂' : '像小雨点一样"啊！"一下就停 💧'}</div>
            <div class="muted small">上次坚持：<span id="hglast">—</span></div>
          </div>
        </div>`;
    }
  }
  async function handleHoldEvent(ev, fr) {
    const bar = document.getElementById('hgbar');
    const isLong = hg.askLong;
    if (bar && fr) bar.style.width = Math.min(100, (isLong ? hg.det.held / 1.2 : fr.level) * 100).toFixed(0) + '%';
    if (!ev) return;
    const msg = document.getElementById('hgmsg');
    if (ev === 'ready') { if (msg) { msg.textContent = isLong ? '开始——稳稳地"啊——"！' : '准备好，轻轻地"啊"一下！'; msg.classList.remove('bad'); } }
    else if (ev === 'holding') {
      const last = document.getElementById('hglast');
      if (last) last.textContent = hg.det.held.toFixed(1) + ' 秒';
    }
    else if (ev === 'pass') {
      hg.round++;
      hg.phase = 'quiz';
      Snd.ding(true);
      UI.vibrate(60);
      UI.confetti(14);
      if (hg.round >= 3) {
        hg.playing = false;
        Store.addVoiceGame('hold');
        Store.addStars(1, 'voice');
        await UI.awardStars(1, '长短音模仿通关！');
        renderHoldZone();
        return;
      }
      holdNewRound();
    }
    else if (ev === 'toolong') {
      if (msg) { msg.textContent = '拖得太久啦——短音要像小雨点，快快收住！'; msg.classList.add('bad'); }
      Snd.ding(false);
    }
    else if (ev === 'tooshort') {
      if (msg) { msg.textContent = '太短啦——再拖长一点点，数"1 秒"'; msg.classList.add('bad'); }
      Snd.ding(false);
    }
    else if (ev === 'lost') {
      if (msg) { msg.textContent = '等你好久了——准备好就开始吧！'; }
    }
  }

  /* ---------- 声音大小分级（响度分档控制：轻声/适中/大声三档，第 99 轮） ----------
   * 三关恰好覆盖三档（随机顺序）：看目标档 → 听示范音量 → 用"啊——"说出对应响度，
   * 检测器按平均音量归档（soft<0.10 / mid<0.30 / loud），与目标一致过关。 */
  const GRADE_LEVELS = [
    { id: 'soft', icon: '🤫', name: '轻声', hint: '像说悄悄话，只有身边人听得到', demo: 0.12 },
    { id: 'mid',  icon: '🗣️', name: '适中', hint: '像平时和爸爸妈妈说话一样', demo: 0.38 },
    { id: 'loud', icon: '📣', name: '大声', hint: '像在操场喊加油，响亮有力', demo: 0.85 },
  ];
  const gradeMeta = id => GRADE_LEVELS.find(g => g.id === id);
  const gradeBands = [
    { id: 'soft', b: 0, h: 10 },   // 灯柱比例 %：与 level×100 线性一致
    { id: 'mid', b: 10, h: 20 },
    { id: 'loud', b: 30, h: 70 },
  ];
  function gradeShuffle() {
    const arr = ['soft', 'mid', 'loud'];
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return arr;
  }
  function gradeDemo() {
    const g = gradeMeta(grd.order[grd.round]);
    Snd.speak(g.name + '，' + g.hint);
    Snd.tone(440, 0.9, { vol: g.demo, when: 0.05 });
  }
  async function finishGrade() {
    grd.playing = false;
    Store.addVoiceGame('grade');
    Store.addStars(1, 'voice');
    await UI.awardStars(1, '声音大小分级通关！');
    renderGradeZone();
  }
  function renderGradeZone() {
    if (!grd.playing) {
      if (grd.round >= 3) {
        els.chzone.innerHTML = `
          <div class="mpt-zone">
            <div class="mpt-num">🏆</div>
            <div class="mpt-sub">轻声、适中、大声全部说对，你是音量小主持人！📶</div>
            <button class="btn btn-primary btn-xl" id="grdagain">再玩一次</button>
          </div>`;
        els.chzone.querySelector('#grdagain').addEventListener('click', () => {
          grd = { playing: false, round: 0, order: gradeShuffle(), phase: 'idle', det: null, result: null };
          renderGradeZone();
        });
        return;
      }
      els.chzone.innerHTML = `
        <div class="mpt-zone">
          <div class="mpt-num">📶</div>
          <div class="mpt-sub">轻声🤫、适中🗣️、大声📣——三档音量各说一次，共 3 关</div>
          <div class="muted small">👨‍👩‍👧 给家长：戴助听设备的孩子常把握不好响度（容易喊叫或声音过轻）；分档练习帮孩子建立"音量刻度"——先听示范音，再照着说出来</div>
          <button class="btn btn-primary btn-xl" id="grdstart">开始挑战</button>
        </div>`;
      els.chzone.querySelector('#grdstart').addEventListener('click', () => {
        grd.playing = true;
        grd.round = 0;
        grd.phase = 'speak';
        grd.det = Snd.createVolumeGrade(grd.order[grd.round]);
        renderGradeZone();
      });
      return;
    }
    const g = gradeMeta(grd.order[grd.round]);
    const bands = gradeBands.map(b => `
      <div class="vg-band ${b.id === g.id ? 'goal' : ''}" style="bottom:${b.b}%;height:${b.h}%"></div>`).join('');
    const legend = GRADE_LEVELS.map(x => `<span class="grade-chip ${x.id === g.id ? 'goal' : ''}">${x.icon}${x.name}</span>`).join('');
    const r = grd.result;
    els.chzone.innerHTML = `
      <div class="vg-zone grade-zone" data-grd="${grd.phase}">
        <div class="vg-col">
          <div class="vg-track">${bands}<div class="vg-fill" id="grdfill"></div></div>
          <div class="vol-label">音量</div>
        </div>
        <div class="vg-info">
          <div class="vg-goal">第 ${grd.round + 1} / 3 关 · 目标：<b>${g.icon} ${g.name}</b>——${g.hint}</div>
          <div class="grade-legend">${legend}</div>
          <div class="sg-dots">${[0, 1, 2].map(i => `<span class="cdot ${i < grd.round ? 'ok' : ''} ${i === grd.round ? 'now' : ''}"></span>`).join('')}</div>
          <button class="btn btn-round btn-sm" id="grddemo">🔊 听一听这个音量</button>
          <div class="sg-msg" id="grdmsg">先安静一下……听到"开始"后，用<b>${g.name}</b>说"啊——"，说完停 1 秒自动判</div>
          ${grd.phase === 'result' && r ? `
            <div class="grade-result ${r.pass ? 'ok' : 'bad'}">${r.pass
              ? `✅ 就是${g.name}！平均音量 ${(r.avg * 100).toFixed(0)}%`
              : r.tooShort
                ? '⏱ 声音太短啦——说满 1 秒左右再停下来'
                : `你说的是「${gradeMeta(r.grade).icon}${gradeMeta(r.grade).name}」（平均 ${(r.avg * 100).toFixed(0)}%），目标是「${g.icon}${g.name}」——${r.grade === 'soft' ? '声音偏小，放开一点点' : r.grade === 'mid' ? (g.id === 'soft' ? '再轻一点，像说悄悄话' : '再响一点，提起精神') : '声音偏大，收一点点'}`}</div>
            <div class="result-btns compact">
              ${r.pass ? '<button class="btn btn-primary btn-sm" id="grdnext">下一关 →</button>' : '<button class="btn btn-primary btn-sm" id="grdretry">再试一次</button>'}
            </div>` : ''}
        </div>
      </div>`;
    els.chzone.querySelector('#grddemo').addEventListener('click', gradeDemo);
    const next = els.chzone.querySelector('#grdnext');
    if (next) next.addEventListener('click', () => {
      grd.round++;
      if (grd.round >= 3) { finishGrade(); return; }
      grd.phase = 'speak';
      grd.result = null;
      grd.det = Snd.createVolumeGrade(grd.order[grd.round]);
      renderGradeZone();
    });
    const retry = els.chzone.querySelector('#grdretry');
    if (retry) retry.addEventListener('click', () => {
      grd.phase = 'speak';
      grd.result = null;
      grd.det = Snd.createVolumeGrade(grd.order[grd.round]);
      renderGradeZone();
    });
  }
  async function handleGradeEvent(ev, fr) {
    const fill = document.getElementById('grdfill');
    if (fill && fr) fill.style.height = Math.min(100, fr.level * 100).toFixed(1) + '%';
    if (!ev) return;
    const msg = document.getElementById('grdmsg');
    if (ev === 'ready') { if (msg) { msg.textContent = '开始！用目标音量说"啊——"，说完停一下'; msg.classList.remove('bad'); } }
    else if (ev === 'lost') { if (msg) msg.textContent = '等你好久了——准备好了就开始！'; }
    else if (ev.ev === 'result') {
      grd.phase = 'result';
      grd.result = ev;
      if (ev.pass) {
        Snd.ding(true);
        UI.vibrate(60);
        UI.confetti(14);
      } else if (!ev.tooShort) {
        Snd.ding(false);
      }
      renderGradeZone();
    }
  }

  const view = {
    id: 'voice',
    render(root) { render(root); },
    onLeave() {
      if (voicedSecAcc > 0) { Store.addVoicedSec(voicedSecAcc); voicedSecAcc = 0; }
      if (offFrame) { offFrame(); offFrame = null; }
      clearTimeout(mg.timer);
      clearTimeout(rg.timer);
      clearTimeout(hg.timer);
      Snd.stopMic();
    },
  };
  return view;
})();
