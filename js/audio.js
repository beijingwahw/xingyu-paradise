'use strict';
/* ============================================================
 * 星语乐园 · 声音引擎
 * audio.js —— 合成音效 / 语音播报(TTS) / 麦克风分析(音量·音高) / 语音识别
 * ============================================================ */

const Snd = (() => {
  let ctx = null;      // AudioContext
  let master = null;   // 主音量

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = Store.data.settings.volume;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function setVolume(v) { if (master) master.gain.value = v; }

  /* ============ 合成音 ============ */
  function tone(freq, dur = 0.3, opt = {}) {
    const c = ensure(); if (!c) return;
    const { type = 'sine', vol = 0.5, when = 0, sweepTo = null, pan = null } = opt;
    const t0 = c.currentTime + when;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(Math.max(1, freq), t0);
    if (sweepTo) o.frequency.exponentialRampToValueAtTime(Math.max(1, sweepTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.001, vol), t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    if (pan != null && c.createStereoPanner) {   // 方位辨听：-1 左 / 1 右
      const p = c.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      g.connect(p); p.connect(master);
    } else {
      g.connect(master);
    }
    o.start(t0); o.stop(t0 + dur + 0.05);
  }

  function noise(dur = 0.5, opt = {}) {
    const c = ensure(); if (!c) return;
    const { vol = 0.3, when = 0, freq = 1000, q = 1 } = opt;
    const t0 = c.currentTime + when;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(Math.max(0.001, vol), t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t0); src.stop(t0 + dur + 0.05);
  }

  /* 常见声音（全部本地合成，无需联网下载音频文件） */
  const sounds = {
    bird() {   // 小鸟叫
      for (let i = 0; i < 3; i++) tone(2300 + i * 150, 0.09, { sweepTo: 3600, vol: .35, when: i * 0.16 });
    },
    cat() {    // 猫叫 喵～
      tone(760, 0.55, { sweepTo: 470, vol: .3, type: 'sawtooth' });
      tone(380, 0.55, { sweepTo: 500, vol: .12, type: 'triangle' });
    },
    dog() {    // 狗叫 汪！汪！
      tone(430, 0.14, { sweepTo: 160, vol: .5, type: 'sawtooth' });
      tone(400, 0.16, { sweepTo: 150, vol: .5, type: 'sawtooth', when: 0.22 });
    },
    cow() {    // 牛叫 哞～
      tone(142, 0.75, { sweepTo: 118, vol: .38, type: 'square' });
      tone(284, 0.75, { vol: .14, type: 'sine' });
    },
    duck() {   // 鸭子 嘎嘎
      tone(330, 0.12, { sweepTo: 260, vol: .45, type: 'sawtooth' });
      tone(340, 0.12, { sweepTo: 240, vol: .45, type: 'sawtooth', when: 0.18 });
    },
    bell() {   // 门铃 叮咚
      tone(1318, 0.8, { vol: .4 });
      tone(880, 1.0, { vol: .4, when: 0.45 });
    },
    drum() {   // 鼓声 咚
      tone(170, 0.25, { sweepTo: 55, vol: .7 });
      noise(0.08, { vol: .18, freq: 300, q: 0.5 });
    },
    car() {    // 汽车喇叭
      tone(440, 0.45, { vol: .28, type: 'square' });
      tone(554, 0.45, { vol: .28, type: 'square' });
    },
    water() {  // 倒水声
      noise(0.8, { vol: .32, freq: 1800, q: 0.8 });
      tone(600, 0.8, { vol: .05, sweepTo: 900 });
    },
    sheep() {  // 小羊 咩～（颤动的锯齿波）
      tone(520, 0.22, { vol: .38, type: 'sawtooth', sweepTo: 470 });
      tone(500, 0.26, { vol: .38, type: 'sawtooth', sweepTo: 460, when: 0.26 });
      tone(260, 0.5, { vol: .1, when: 0 });
    },
    frog() {   // 青蛙 呱呱（低频方波双响）
      tone(150, 0.1, { vol: .42, type: 'square', sweepTo: 120 });
      tone(155, 0.1, { vol: .42, type: 'square', sweepTo: 118, when: 0.16 });
      noise(0.05, { vol: .1, freq: 400, q: 0.5 });
    },
    rooster() { // 公鸡 啼鸣（先升后降的经典轮廊）
      tone(620, 0.16, { vol: .35, type: 'sawtooth', sweepTo: 950 });
      tone(950, 0.38, { vol: .35, type: 'sawtooth', sweepTo: 480, when: 0.18 });
    },
    bee() {    // 蜜蜂 嗡嗡（失谐锯齿波持续震颤）
      tone(228, 1.1, { vol: .2, type: 'sawtooth' });
      tone(233, 1.1, { vol: .18, type: 'sawtooth' });
      tone(116, 1.1, { vol: .08, type: 'triangle' });
    },
    horse() {  // 小马 嘶鸣（高频滑落）
      tone(680, 0.65, { vol: .32, type: 'sawtooth', sweepTo: 300 });
      tone(340, 0.65, { vol: .1, type: 'triangle' });
    },
    chick() {  // 小鸡 叽叽叽（高频短促三连音）
      for (let i = 0; i < 3; i++) tone(1900, 0.06, { vol: .3, sweepTo: 2500, when: i * 0.14 });
    },
    clock() {  // 钟表 滴答（两组高低短击交替）
      for (let i = 0; i < 4; i++) {
        tone(i % 2 ? 2200 : 1700, 0.03, { vol: .3, when: i * 0.28 });
        noise(0.015, { vol: .08, freq: 4000, q: 1, when: i * 0.28 });
      }
    },
    rain() {   // 下雨（高频宽带沙沙）
      noise(1.4, { vol: .25, freq: 5500, q: 0.4 });
      noise(1.4, { vol: .12, freq: 2500, q: 0.6 });
    },
    knock() {  // 敲门 咚咚咚（低频闷击三连）
      for (let i = 0; i < 3; i++) {
        tone(150, 0.07, { vol: .55, sweepTo: 90, when: i * 0.4 });
        noise(0.03, { vol: .12, freq: 500, q: 0.5, when: i * 0.4 });
      }
    },
    thunder() { // 雷声（低频轰鸣滚落）
      tone(70, 1.2, { vol: .5, sweepTo: 42 });
      noise(1.0, { vol: .18, freq: 250, q: 0.4, when: 0.15 });
    },
    phone() {  // 电话铃（双高频颤音两段）
      for (let seg = 0; seg < 2; seg++) {
        for (let i = 0; i < 8; i++) tone(i % 2 ? 1750 : 1300, 0.025, { vol: .3, when: seg * 0.8 + i * 0.05 });
      }
    },
    whistle() { // 口哨（高频滑音上扬）
      tone(1500, 0.5, { vol: .35, sweepTo: 2300 });
      tone(3000, 0.5, { vol: .05 });
    },
  };
  function play(name) {
    const f = sounds[name];
    if (!f) return false;
    ensure(); f(); return true;
  }

  /* 林氏六音（Ling Six Sounds）合成：尽量贴近各音的频谱特征，
     用于佩戴助听设备儿童的每日听能检测 */
  const LING_SOUNDS = {
    m()  { tone(255, 0.8, { vol: .55 }); tone(510, 0.8, { vol: .12 }); },                    // 低频鼻音
    u()  { tone(330, 0.8, { vol: .5 });  tone(660, 0.8, { vol: .1 }); },                     // 低中频圆唇
    a()  { tone(720, 0.8, { vol: .6, type: 'triangle' }); tone(1440, 0.8, { vol: .12 }); },  // 中频开口
    i()  { tone(1750, 0.75, { vol: .32 }); tone(3500, 0.75, { vol: .07 }); },                 // 高频扁唇
    s()  { noise(0.8, { freq: 6300, q: 3, vol: .5 }); },                                      // 极高频擦音
    sh() { noise(0.8, { freq: 3600, q: 1.1, vol: .5 }); },                                    // 高频擦音
  };
  function ling(key) {
    const f = LING_SOUNDS[key];
    if (!f) return false;
    ensure(); f(); return true;
  }

  /* 鼓励音效 */
  function ding(ok = true) {
    if (ok) { tone(880, 0.12, { vol: .4 }); tone(1174, 0.22, { vol: .4, when: 0.12 }); }
    else { tone(320, 0.2, { vol: .3, sweepTo: 260 }); }
    visualFlash(ok);
  }
  /* 视觉闪光提示：听障儿童听不到提示音，用屏幕边缘闪光同步反馈 */
  function visualFlash(ok = true) {
    try {
      const on = typeof Store === 'undefined' || Store.data.settings.visualFlash !== false;
      if (!on) return;
      document.body.classList.remove('flash-ok', 'flash-no');
      void document.body.offsetWidth;
      document.body.classList.add(ok ? 'flash-ok' : 'flash-no');
      setTimeout(() => document.body.classList.remove('flash-ok', 'flash-no'), 450);
    } catch (e) {}
  }

  /* 汉语四声滑音合成（模拟元音 a 的基频轨迹，用于声调听辨训练） */
  function toneShape(toneIdx) {
    ensure();
    const base = 300 + Math.random() * 30;
    switch (toneIdx) {
      case 1: tone(base + 60, 0.7, { vol: .55 }); break;                                   // 阴平 55 高平
      case 2: tone(base - 40, 0.65, { vol: .55, sweepTo: base + 130 }); break;              // 阳平 35 上升
      case 3:                                                                             // 上声 214 降升
        tone(base + 40, 0.3, { vol: .55, sweepTo: base - 70 });
        tone(base - 70, 0.45, { vol: .5, sweepTo: base + 40, when: 0.3 });
        break;
      case 4: tone(base + 160, 0.6, { vol: .55, sweepTo: base - 90 }); break;              // 去声 51 下降
    }
  }

  /* ============ 语音播报 ============ */
  let voices = [];
  function refreshVoices() {
    try { voices = window.speechSynthesis ? speechSynthesis.getVoices() || [] : []; } catch (e) { voices = []; }
  }
  if ('speechSynthesis' in window) {
    refreshVoices();
    if (typeof speechSynthesis.onvoiceschanged !== 'undefined') speechSynthesis.onvoiceschanged = refreshVoices;
  }
  function pickVoice() {
    const zh = voices.filter(v => /zh|cmn|Chinese|中文/i.test((v.lang || '') + (v.name || '')));
    return zh.find(v => /xiaoxiao|yaoyao|huihui|yunyang|female|女/i.test(v.name || '')) || zh[0] || null;
  }
  /** 播报一句话（自动选择中文语音、放慢语速），返回 Promise */
  function speak(text, opt = {}) {
    const s = Store.data.settings;
    return new Promise(resolve => {
      if (!('speechSynthesis' in window)) {
        // 无 TTS 环境：按字数等待，保证口型动画仍可播放
        setTimeout(resolve, Math.min(3000, 500 + text.length * 180));
        return;
      }
      try { speechSynthesis.cancel(); } catch (e) {}
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'zh-CN';
      const v = pickVoice(); if (v) u.voice = v;
      u.rate = opt.rate != null ? opt.rate : s.rate;
      u.pitch = opt.pitch != null ? opt.pitch : 1.1;
      u.volume = Math.max(0.1, Math.min(1, s.volume));
      let done = false;
      const fin = () => { if (!done) { done = true; resolve(); } };
      u.onend = fin; u.onerror = fin;
      try { speechSynthesis.speak(u); } catch (e) { fin(); return; }
      setTimeout(fin, 1200 + text.length * 380); // 兜底：个别浏览器不触发 onend
    });
  }
  function stopSpeak() { try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) {} }

  /* ============ 麦克风分析 ============ */
  const mic = {
    running: false, level: 0, pitch: -1, voiced: false, error: '',
    stream: null, analyser: null, buf: null, raf: 0, cbs: new Set(),
    lastT: 0, frameNo: 0,
  };

  let pendingMic = null;

  function releaseMicStream(stream) {
    stream.getTracks().forEach(track => track.stop());
  }

  async function startMic(timeoutMs = 5000) {
    if (mic.running) return true;
    if (pendingMic) pendingMic.cancel();
    mic.error = '';
    if (!window.isSecureContext) {
      mic.error = '麦克风需要通过本地服务器（start.bat）或 https 打开本软件后使用';
      throw new Error(mic.error);
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      mic.error = '当前浏览器不支持麦克风采集';
      throw new Error(mic.error);
    }
    // 取消或超时不能撤回浏览器的提示，必须主动关闭迟到的轨道。
    let valid = true, timer, acquired;
    const req = {};
    const cancelled = new Promise((_, reject) => {
      req.cancel = () => {
        valid = false;
        reject(new DOMException('已取消麦克风请求', 'AbortError'));
      };
      timer = setTimeout(() => {
        valid = false;
        reject(new Error('打开麦克风超时：请检查浏览器的麦克风权限设置'));
      }, timeoutMs);
    });
    pendingMic = req;
    try {
      const capture = navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      }).then(stream => {
        if (!valid) {
          releaseMicStream(stream);
          throw new DOMException('已取消麦克风请求', 'AbortError');
        }
        acquired = stream;
        return stream;
      });
      const stream = await Promise.race([capture, cancelled]);
      if (!valid) throw new DOMException('已取消麦克风请求', 'AbortError');
      const c = ensure();
      if (!c) throw new Error('Web Audio 不可用');
      const src = c.createMediaStreamSource(stream);
      const analyser = c.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.4;
      src.connect(analyser);           // 只分析，不外放，避免啸叫
      mic.stream = stream;
      mic.analyser = analyser;
      mic.buf = new Float32Array(analyser.fftSize);
      mic.running = true;
      mic.frameNo = 0;
      mic.lastT = performance.now();
      loop();
      return true;
    } catch (err) {
      if (acquired && mic.stream === acquired) stopMic();
      else if (acquired) releaseMicStream(acquired);
      throw err;
    } finally {
      valid = false;
      clearTimeout(timer);
      if (pendingMic === req) pendingMic = null;
    }
  }

  function loop() {
    if (!mic.running) return;
    mic.raf = requestAnimationFrame(loop);
    mic.frameNo++;
    mic.analyser.getFloatTimeDomainData(mic.buf);
    let sum = 0;
    for (let i = 0; i < mic.buf.length; i++) sum += mic.buf[i] * mic.buf[i];
    const rms = Math.sqrt(sum / mic.buf.length);
    mic.level = Math.min(1, rms * 5.5);
    mic.voiced = mic.level > 0.05;
    // 音高检测比较耗时，每 3 帧算一次
    if (mic.voiced && mic.frameNo % 3 === 0) {
      const p = autoCorrelate(mic.buf, ctx.sampleRate);
      mic.pitch = (p > 60 && p < 600) ? p : -1;
    } else if (!mic.voiced) {
      mic.pitch = -1;
    }
    const now = performance.now();
    const dt = Math.min(0.1, (now - mic.lastT) / 1000);
    mic.lastT = now;
    const frame = { level: mic.level, pitch: mic.pitch, voiced: mic.voiced, dt };
    mic.cbs.forEach(cb => { try { cb(frame); } catch (e) {} });
  }

  function stopMic() {
    if (pendingMic) pendingMic.cancel();
    mic.running = false;
    cancelAnimationFrame(mic.raf);
    if (mic.stream) { releaseMicStream(mic.stream); mic.stream = null; }
    mic.level = 0; mic.voiced = false; mic.pitch = -1;
  }

  /** 注册逐帧回调，返回取消函数 */
  function onFrame(cb) { mic.cbs.add(cb); return () => mic.cbs.delete(cb); }

  /* 自相关音高检测（返回 Hz，无效返回 -1） */
  function autoCorrelate(bufFull, sampleRate) {
    const buf = bufFull.subarray(0, 1024);
    const SIZE = buf.length;
    let rms = 0;
    for (let i = 0; i < SIZE; i++) rms += buf[i] * buf[i];
    rms = Math.sqrt(rms / SIZE);
    if (rms < 0.012) return -1;
    // 去掉首尾静音
    let r1 = 0, r2 = SIZE - 1;
    const thres = 0.2;
    for (let i = 0; i < SIZE / 2; i++) if (Math.abs(buf[i]) < thres) { r1 = i; break; }
    for (let i = 1; i < SIZE / 2; i++) if (Math.abs(buf[SIZE - i]) < thres) { r2 = SIZE - i; break; }
    const b = buf.subarray(r1, r2);
    const N = b.length;
    if (N <= 2) return -1;
    const c = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      let s = 0;
      for (let j = 0; j < N - i; j++) s += b[j] * b[j + i];
      c[i] = s;
    }
    let d = 0;
    while (d < N - 1 && c[d] > c[d + 1]) d++;
    let maxval = -1, maxpos = -1;
    for (let i = d; i < N; i++) {
      if (c[i] > maxval) { maxval = c[i]; maxpos = i; }
    }
    if (maxpos <= 0) return -1;
    let T0 = maxpos;
    const x1 = c[T0 - 1], x2 = c[T0], x3 = T0 + 1 < N ? c[T0 + 1] : 0;
    const a = (x1 + x3 - 2 * x2) / 2, bb = (x3 - x1) / 2;
    if (a) T0 = T0 - bb / (2 * a);
    if (T0 <= 0) return -1;
    return sampleRate / T0;
  }

  /* ============ 语音识别（可选增强，需浏览器支持） ============ */
  function canRecognizeLocally() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    return !!(SR && SR.prototype && 'processLocally' in SR.prototype);
  }
  /** 只允许设备上识别；不支持或失败时使用现有的无识别流程。 */
  function recognizeOnce(timeoutMs = 6000, signal = null, onFinal = null) {
    return new Promise(resolve => {
      if ((signal && signal.aborted) || !canRecognizeLocally()) return resolve(null);
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      let rec;
      try {
        rec = new SR();
        rec.processLocally = true;
        if (rec.processLocally !== true) return resolve(null);
      } catch (e) { return resolve(null); }
      rec.lang = 'zh-CN';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      let settled = false;
      let heard = null;
      let timer = null;
      const done = (r, abort = false) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (signal) signal.removeEventListener('abort', onAbort);
        try { if (abort) rec.abort(); else rec.stop(); } catch (e) {}
        resolve(r);
      };
      const onAbort = () => done(null, true);
      if (signal) signal.addEventListener('abort', onAbort, { once: true });
      rec.onresult = e => {
        if (settled || !e.results) return;
        const first = Number.isInteger(e.resultIndex) ? e.resultIndex : 0;
        for (let i = first; i < e.results.length; i++) {
          const result = e.results[i];
          const value = result && result.isFinal && result[0] && result[0].transcript;
          if (typeof value !== 'string' || !value.trim()) continue;
          heard = value;
          // 完成按钮不等待 onend；只有此前送达的最终结果可以计入。
          if (onFinal) onFinal({ heard, soft: true });
        }
      };
      rec.onerror = () => done(heard != null ? { heard, soft: true } : null);
      rec.onend = () => done(heard != null ? { heard, soft: true } : null);
      try { rec.start(); } catch (e) { done(null); return; }
      if (!settled) timer = setTimeout(() => done(heard != null ? { heard, soft: true } : null), timeoutMs);
    });
  }
  /** 归一化比较：说出来的话与目标文本的相似度 0~1 */
  function textSimilar(a, b) {
    const norm = s => (s || '').replace(/[\s，。！？,.!?~·、'"“”]/g, '');
    const A = norm(a), B = norm(b);
    if (!A || !B) return 0;
    if (A === B) return 1;
    // 逐字符贪心匹配（适合单字/词/短句）
    let hit = 0, j = 0;
    for (let i = 0; i < A.length; i++) {
      const idx = B.indexOf(A[i], j);
      if (idx >= 0) { hit++; j = idx + 1; }
    }
    return Math.max(hit / A.length, hit / B.length);
  }

  /* ---------- 背景噪声循环（模拟安静房间→嘈杂教室，用于噪声下听辨训练） ---------- */
  const NOISE_GAINS = [0, 0.06, 0.12, 0.20];   // 0 关 / 1 低 / 2 中 / 3 高
  const noiseLoop = { src: null, on: false, gain: null, lv: 0 };
  function startNoiseLoop(lv = 2) {
    const c = ensure();
    if (!c) return;
    if (noiseLoop.on) { setNoiseLevel(lv); return; }
    const dur = 2, len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const ch = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      // 粉红噪声（低频能量更高，接近环境噪声）
      const white = Math.random() * 2 - 1;
      last = 0.98 * last + 0.02 * white;
      ch[i] = last * 8;
    }
    const src = c.createBufferSource();
    src.buffer = buf; src.loop = true;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
    const g = c.createGain(); g.gain.value = NOISE_GAINS[lv] || NOISE_GAINS[2];
    src.connect(lp); lp.connect(g); g.connect(master);
    src.start();
    noiseLoop.src = src; noiseLoop.on = true; noiseLoop.gain = g; noiseLoop.lv = lv;
  }
  function setNoiseLevel(lv) {
    noiseLoop.lv = lv;
    if (noiseLoop.gain) noiseLoop.gain.gain.value = NOISE_GAINS[lv] || 0;
  }
  function stopNoiseLoop() {
    if (!noiseLoop.on) return;
    try { noiseLoop.src.stop(); } catch (e) {}
    noiseLoop.src = null; noiseLoop.on = false; noiseLoop.gain = null; noiseLoop.lv = 0;
  }
  function noiseState() { return { on: noiseLoop.on, lv: noiseLoop.lv, gain: noiseLoop.gain ? noiseLoop.gain.gain.value : 0 }; }

  /* ---------- 软起音检测器（防硬起声/嗓音滥用） ----------
   * 硬起声：声音从静音猛地冲到高音量（起音斜率大），长期易致声带小结。
   * frame(level, dt) 逐帧喂入音量，返回事件：
   *   'ready'   静音就绪，可以开始
   *   'gentle'  起音温柔（0.05→0.30 音量爬升 ≥0.22 秒）
   *   'hard'    起音太猛（爬升 <0.22 秒）
   *   'success' 温柔起音后稳住 0.6 秒
   *   'lost'    保持阶段声音断掉 */
  function createSoftOnset() {
    const st = { phase: 'wait', silentT: 0, riseT: 0, holdT: 0, lastRise: 0 };
    st.frame = (level, dt) => {
      if (st.phase === 'wait') {
        if (level < 0.045) st.silentT += dt;
        else st.silentT = 0;
        if (st.silentT > 0.4) { st.phase = 'rising'; st.riseT = 0; st.silentT = 0; return 'ready'; }
      } else if (st.phase === 'rising') {
        if (level >= 0.05) {
          st.riseT += dt;
          if (level >= 0.30) {
            st.lastRise = st.riseT;
            if (st.riseT >= 0.22) { st.phase = 'hold'; st.holdT = 0; st.silentT = 0; return 'gentle'; }
            st.phase = 'wait'; st.silentT = 0; return 'hard';
          }
        }
      } else if (st.phase === 'hold') {
        if (level >= 0.06) {
          st.holdT += dt; st.silentT = 0;
          if (st.holdT >= 0.6) { st.phase = 'wait'; st.silentT = 0; return 'success'; }
        } else {
          st.silentT += dt;
          if (st.silentT > 1.2) { st.phase = 'wait'; st.silentT = 0; return 'lost'; }
        }
      }
      return null;
    };
    st.reset = () => { st.phase = 'wait'; st.silentT = 0; st.riseT = 0; st.holdT = 0; };
    return st;
  }

  /* ---------- 音量渐变检测器（超音段：控制音量变化的方向与速度） ----------
   * dir='up'：轻→响平滑渐强；dir='down'：响→轻平滑渐弱。
   * frame(level, dt) 事件：
   *   'ready'   起始状态就绪（up 需先安静 / down 需先响亮）
   *   'success' 在 0.5~3.5 秒内平滑完成渐变
   *   'hard'    变化太快（<0.5 秒跳到位，属于突变不是渐变）
   *   'lost'    渐变中断（超 4.5 秒没完成） */
  function createVolGlide(dir) {
    const up = dir !== 'down';
    const st = { phase: 'arm', t: 0, glideT: 0, lastGlide: 0, active: false };
    st.frame = (level, dt) => {
      if (st.phase === 'arm') {
        const ok = up ? level < 0.05 : level >= 0.4;
        st.t = ok ? st.t + dt : 0;
        if (st.t > 0.4) { st.phase = 'glide'; st.glideT = 0; return 'ready'; }
        return null;
      }
      const started = up ? level >= 0.07 : level <= 0.35;
      const reached = up ? level >= 0.45 : level <= 0.12;
      if (started) st.active = true;
      if (st.active) {
        st.glideT += dt;
        st.lastGlide = st.glideT;
        if (reached) {
          const smooth = st.glideT >= 0.5 && st.glideT <= 3.5;
          st.phase = 'arm'; st.t = 0; st.active = false;
          return smooth ? 'success' : 'hard';
        }
        if (st.glideT > 4.5) {
          st.phase = 'arm'; st.t = 0; st.active = false;
          return 'lost';
        }
      }
      return null;
    };
    st.reset = () => { st.phase = 'arm'; st.t = 0; st.glideT = 0; st.active = false; };
    return st;
  }

  /* ---------- 长短音保持检测器（时长控制，纯函数可单测） ----------
   * opt: { min, max } 目标连续发声时长区间（秒）；max 传 Infinity 表示无上限（长音）。
   * frame(level, dt) 事件：
   *   'ready'    就绪（需先安静 0.3 秒，防止上一关余音误触发）
   *   'holding'  正在发声（累计时长读 st.held）
   *   'pass'     达标：长音实时判（held ≥ min）；短音在发声结束（0.25 秒静音）后判 min ≤ held ≤ max
   *   'toolong'  短音超出上限仍在发声
   *   'tooshort' 发声结束但不足下限
   *   'lost'     就绪后 6 秒无声 */
  function createHoldJudge(opt) {
    const min = opt.min, max = opt.max, long = max === Infinity;
    const st = { phase: 'arm', silentT: 0, held: 0, endSilent: 0, idleT: 0 };
    st.frame = (level, dt) => {
      if (st.phase === 'arm') {
        st.silentT = level < 0.045 ? st.silentT + dt : 0;
        if (st.silentT > 0.3) { st.phase = 'wait'; st.silentT = 0; st.idleT = 0; return 'ready'; }
      } else if (st.phase === 'wait') {
        if (level >= 0.06) { st.phase = 'hold'; st.held = dt; st.endSilent = 0; return 'holding'; }
        st.idleT += dt;
        if (st.idleT > 6) { st.idleT = 0; return 'lost'; }
      } else if (st.phase === 'hold') {
        if (level >= 0.06) {
          st.held += dt;
          if (!long && st.held > max) { st.phase = 'reset'; return 'toolong'; }
          if (long && st.held >= min) { st.phase = 'done'; return 'pass'; }
          return 'holding';
        }
        st.endSilent += dt;
        if (st.endSilent > 0.25) {
          if (st.held >= min) { st.phase = 'done'; return 'pass'; }
          st.phase = 'reset';
          return 'tooshort';
        }
      } else if (st.phase === 'reset') {
        st.silentT = level < 0.045 ? st.silentT + dt : 0;
        if (st.silentT > 0.4) {
          st.phase = 'wait'; st.held = 0; st.endSilent = 0; st.silentT = 0; st.idleT = 0;
        }
      }
      return null;
    };
    st.reset = () => { st.phase = 'arm'; st.silentT = 0; st.held = 0; st.endSilent = 0; st.idleT = 0; };
    return st;
  }

  /** 声音大小分级检测器（第 99 轮）：按平均音量把一次发声归入三档——
   *  soft 轻声(<0.10) / mid 适中(0.10~0.30) / loud 大声(≥0.30)，与目标档一致才算过。
   *  arm（先安静 0.5s）→ capture（起音后只累计有声帧，停 0.6s 或满 3s 自动收卷）。
   *  返回事件：'ready' | {ev:'result', avg, grade, pass, tooShort} | 'lost' */
  function createVolumeGrade(target) {
    const QUIET = 0.03, ONSET = 0.035;
    const gradeOf = v => v < 0.10 ? 'soft' : v < 0.30 ? 'mid' : 'loud';
    const st = { phase: 'arm', quietT: 0, started: false, sum: 0, T: 0, silentT: 0, idleT: 0, avg: 0, grade: null };
    st.frame = (level, dt) => {
      if (st.phase === 'done') return null;
      if (st.phase === 'arm') {
        st.quietT = level < QUIET ? st.quietT + dt : 0;
        if (st.quietT >= 0.5) { st.phase = 'capture'; st.quietT = 0; st.idleT = 0; return 'ready'; }
        return null;
      }
      /* capture：只累计有声帧，安静 0.6s 收卷（说够了自动停） */
      if (level >= ONSET) {
        st.started = true;
        st.sum += level * dt;
        st.T += dt;
        st.silentT = 0;
      } else {
        st.silentT += dt;
        if (st.started && st.silentT >= 0.6) { st.phase = 'done'; st.avg = st.sum / st.T; st.grade = gradeOf(st.avg); const short0 = st.T < 0.5; return { ev: 'result', avg: st.avg, grade: st.grade, pass: st.grade === target && !short0, tooShort: short0 }; }
      }
      if (st.T >= 3.0) { st.phase = 'done'; st.avg = st.sum / st.T; st.grade = gradeOf(st.avg); const short1 = st.T < 0.5; return { ev: 'result', avg: st.avg, grade: st.grade, pass: st.grade === target && !short1, tooShort: short1 }; }
      if (!st.started) {
        st.idleT += dt;
        if (st.idleT > 5) { st.idleT = 0; st.phase = 'arm'; st.quietT = 0; return 'lost'; }
      }
      return null;
    };
    st.reset = () => { st.phase = 'arm'; st.quietT = 0; st.started = false; st.sum = 0; st.T = 0; st.silentT = 0; st.idleT = 0; st.avg = 0; st.grade = null; };
    return st;
  }

  return {
    ensure, setVolume,
    tone, noise, play, sounds, ding, ling, visualFlash, toneShape,
    startNoiseLoop, stopNoiseLoop, setNoiseLevel, noiseState,
    speak, stopSpeak,
    startMic, stopMic, onFrame, mic,
    canRecognizeLocally, recognizeOnce, textSimilar,
    createSoftOnset, createVolGlide, createHoldJudge, createVolumeGrade,
    animalNames: Object.keys(sounds),
  };
})();
