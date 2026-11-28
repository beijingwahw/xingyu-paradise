'use strict';
/* ============================================================
 * 小小听力家 · 听觉康复训练（听觉口语法 AVT 四阶段）
 * 察知：有没有声音 → 分辨：高/低、大/小、长/短
 * 识别：是谁的声音、听声数数 → 理解：听指令做一做
 * 另含「林氏六音每日听检」（Ling Six-Sound Test）：
 * 佩戴助听器/人工耳蜗儿童每天必做的听能检测。
 * ============================================================ */

window.Views = window.Views || {};

Views.listen = (() => {
  const ANIMALS = [
    { key: 'dog',   icon: '🐶', name: '小狗' },
    { key: 'cat',   icon: '🐱', name: '小猫' },
    { key: 'bird',  icon: '🐦', name: '小鸟' },
    { key: 'cow',   icon: '🐮', name: '小牛' },
    { key: 'duck',  icon: '🦆', name: '小鸭' },
    { key: 'bell',  icon: '🔔', name: '门铃' },
    { key: 'drum',  icon: '🥁', name: '小鼓' },
    { key: 'car',   icon: '🚗', name: '汽车' },
    { key: 'water', icon: '💧', name: '倒水' },
    { key: 'sheep',   icon: '🐑', name: '小羊' },
    { key: 'frog',    icon: '🐸', name: '青蛙' },
    { key: 'rooster', icon: '🐓', name: '公鸡' },
    { key: 'bee',     icon: '🐝', name: '蜜蜂' },
    { key: 'horse',   icon: '🐴', name: '小马' },
    { key: 'chick',   icon: '🐤', name: '小鸡' },
    { key: 'clock',   icon: '⏰', name: '钟表滴答' },
    { key: 'rain',    icon: '🌧️', name: '下雨声' },
    { key: 'knock',   icon: '🚪', name: '敲门声' },
    { key: 'thunder', icon: '🌩️', name: '雷声' },
    { key: 'phone',   icon: '☎️', name: '电话铃' },
    { key: 'whistle', icon: '📯', name: '口哨声' },
  ];

  /* ---------- 林氏六音 ---------- */
  const LING = [
    { key: 'm',  cn: '嗯', emoji: '🫦' },
    { key: 'u',  cn: '呜', emoji: '🐥' },
    { key: 'a',  cn: '啊', emoji: '😮' },
    { key: 'i',  cn: '衣', emoji: '👕' },
    { key: 's',  cn: '嘶', emoji: '🐍' },
    { key: 'sh', cn: '嘘', emoji: '🤫' },
  ];
  const lingByKey = k => LING.find(x => x.key === k);

  const GAMES = [
    {
      id: 'detect', icon: '🔍', name: '有没有声音', stage: '察知', desc: '听一听：有声音，还是没声音？',
      gen() {
        const has = Math.random() < 0.5;
        return {
          play() {
            if (!has) return;
            if (Math.random() < 0.5) Snd.tone(650 + Math.random() * 350, 0.45, { vol: .6 });
            else Snd.play(ANIMALS[Math.floor(Math.random() * ANIMALS.length)].key);
          },
          answerKey: () => (has ? 'sound' : 'silent'),
          options: [
            { key: 'sound',  label: '有声音', icon: '🔊', correct: has },
            { key: 'silent', label: '没声音', icon: '🤫', correct: !has },
          ],
        };
      },
    },
    {
      id: 'tone', icon: '🎵', name: '声调小侦探', stage: '分辨', desc: '听一听：是第几声？（高级听双音节声调搭配）',
      gen() {
        const lv = Store.getGameLevel('tone');
        const META = {
          1: { icon: 'ā', label: '一声 · 平平 —' },
          2: { icon: 'á', label: '二声 · 上扬 ↗' },
          3: { icon: 'ǎ', label: '三声 · 先下再上 ∨' },
          4: { icon: 'à', label: '四声 · 下降 ↘' },
        };
        const MARKS = ['ā', 'á', 'ǎ', 'à'];
        // 双音节声调组合（高级混入）：两个滑音连播，辨别"一+四"这类搭配
        const diProb = lv >= 3 ? 0.6 : lv === 2 ? 0.3 : 0;
        if (Math.random() < diProb) {
          const rnd = () => 1 + Math.floor(Math.random() * 4);
          const combo = [rnd(), rnd()];
          const opts = [combo];
          while (opts.length < 4) {
            const c = [rnd(), rnd()];
            if (!opts.some(x => x[0] === c[0] && x[1] === c[1])) opts.push(c);
          }
          const shuffled = opts.sort(() => Math.random() - 0.5);
          return {
            play() {
              Snd.toneShape(combo[0]);
              setTimeout(() => Snd.toneShape(combo[1]), 1000);
            },
            question: '两个音各是第几声？',
            options: shuffled.map(c => ({
              label: `m${MARKS[c[0] - 1]}·m${MARKS[c[1] - 1]}（${c[0]}+${c[1]}声）`,
              icon: MARKS[c[0] - 1] + MARKS[c[1] - 1],
              correct: c[0] === combo[0] && c[1] === combo[1],
            })),
          };
        }
        const tone = 1 + Math.floor(Math.random() * 4);
        return {
          play() { Snd.toneShape(tone); },
          options: [1, 2, 3, 4].map(t => ({ label: META[t].label, icon: META[t].icon, correct: t === tone })),
        };
      },
    },
    {
      id: 'band', icon: '🎚️', name: '分频察知', stage: '察知', desc: '听一听：是低音、中音、高音，还是没有声音？',
      gen() {
        const lv = Store.getGameLevel('band');
        const bands = [
          { key: 'low',  freq: 300,  label: '低音（像大熊）', icon: '🐻' },
          { key: 'mid',  freq: 1200, label: '中音（像唱歌）', icon: '🎵' },
          { key: 'high', freq: 3500, label: '高音（像小哨）', icon: '🏓' },
        ];
        const has = Math.random() < 0.7;
        const pick = bands[Math.floor(Math.random() * 3)];
        const volByLv = { 1: 0.7, 2: 0.42, 3: 0.22 };   // 级别越高声音越小声
        return {
          play() { if (has) Snd.tone(pick.freq, 0.55, { vol: volByLv[lv] }); },
          options: [
            { label: bands[0].label, icon: '🐻', correct: has && pick.key === 'low' },
            { label: bands[1].label, icon: '🎵', correct: has && pick.key === 'mid' },
            { label: bands[2].label, icon: '🏓', correct: has && pick.key === 'high' },
            { label: '没有声音', icon: '🤫', correct: !has },
          ],
        };
      },
    },
    {
      id: 'high', icon: '🎢', name: '高还是低', stage: '分辨', desc: '声音像小鸟还是像大熊？',
      gen() {
        const lv = Store.getGameLevel('high');
        const range = { 1: [340, 1300], 2: [440, 1050], 3: [560, 850] }[lv]; // 级别越高差距越小
        const high = Math.random() < 0.5;
        return {
          play() { Snd.tone(high ? range[1] + Math.random() * 120 : range[0] + Math.random() * 50, 0.5, { vol: .6 }); },
          options: [
            { label: '高高的', icon: '🐦', correct: high },
            { label: '低低的', icon: '🐻', correct: !high },
          ],
        };
      },
    },
    {
      id: 'loud', icon: '📢', name: '大还是小', stage: '分辨', desc: '声音是大声还是小声？',
      gen() {
        const lv = Store.getGameLevel('loud');
        const pair = { 1: [0.9, 0.10], 2: [0.7, 0.22], 3: [0.6, 0.36] }[lv]; // 级别越高越接近
        const loud = Math.random() < 0.5;
        return {
          play() { Snd.tone(750, 0.5, { vol: loud ? pair[0] : pair[1] }); },
          options: [
            { label: '大声', icon: '📢', correct: loud },
            { label: '小声', icon: '🤫', correct: !loud },
          ],
        };
      },
    },
    {
      id: 'len', icon: '🐍', name: '长还是短', stage: '分辨', desc: '声音是长长的还是短短的？',
      gen() {
        const lv = Store.getGameLevel('len');
        const pair = { 1: [1.0, 0.18], 2: [0.7, 0.26], 3: [0.5, 0.34] }[lv];
        const long = Math.random() < 0.5;
        return {
          play() { Snd.tone(700, long ? pair[0] : pair[1], { vol: .55 }); },
          options: [
            { label: '长长的', icon: '🐍', correct: long },
            { label: '短短的', icon: '⚡', correct: !long },
          ],
        };
      },
    },
    {
      id: 'where', icon: '🎧', name: '声音在哪边', stage: '分辨', desc: '戴上耳机：声音从左边还是右边来？',
      gen() {
        const lv = Store.getGameLevel('where');
        const pan = { 1: 0.95, 2: 0.7, 3: 0.45 }[lv];   // 级别越高越靠中间、越难分辨
        const left = Math.random() < 0.5;
        return {
          play() { Snd.tone(780 + Math.random() * 120, 0.5, { vol: .65, pan: left ? -pan : pan }); },
          options: [
            { label: '左边', icon: '👈', correct: left },
            { label: '右边', icon: '👉', correct: !left },
          ],
        };
      },
    },
    {
      id: 'syl', icon: '🔤', name: '数音节', stage: '识别', desc: '听一听数一数：这个词有几个音节？（高级含四音节）',
      gen() {
        const lv = Store.getGameLevel('syl');
        const maxSyl = lv >= 2 ? 4 : 3;   // 高级放开四音节（如七星瓢虫）
        const pool = (window.WORD_POOL || []).filter(x => (x.py.match(/ /g) || []).length + 1 <= maxSyl);
        if (pool.length < 3) {
          return {
            play() { Snd.speak('西瓜'); },
            show: '🍉 西瓜',
            options: [{ label: '1 个', icon: '1️⃣', correct: false }, { label: '2 个', icon: '2️⃣', correct: true }, { label: '3 个', icon: '3️⃣', correct: false }],
          };
        }
        // 高级有概率专出四音节词
        let item;
        const four = pool.filter(x => (x.py.match(/ /g) || []).length === 3);
        if (lv >= 3 && four.length && Math.random() < 0.35) item = four[Math.floor(Math.random() * four.length)];
        else item = pool[Math.floor(Math.random() * pool.length)];
        const n = (item.py.match(/ /g) || []).length + 1;
        const optN = Math.max(3, n);
        return {
          play() { Snd.speak(item.w); },
          show: item.emoji + ' ' + item.w,
          options: Array.from({ length: optN }, (_, i) => ({ label: (i + 1) + ' 个', icon: ['1️⃣', '2️⃣', '3️⃣', '4️⃣'][i], correct: i + 1 === n })),
        };
      },
    },
    {
      id: 'first', icon: '🔠', name: '首音小侦探', stage: '识别', desc: '听词语：它的开头是哪个音？（上学识字预备）',
      gen() {
        const lv = Store.getGameLevel('first');
        // 声母 → 用于选项提示的示例词
        const PIN = { b: '爸', p: '皮', m: '妈', f: '飞', d: '大', t: '兔', n: '奶', l: '老', g: '哥', k: '看', h: '花', j: '鸡', q: '球', x: '西', z: '早', c: '彩', s: '三', zh: '蜘', ch: '吃', sh: '狮', r: '日', y: '爷', w: '屋' };
        const initialOf = py => {
          const syl = py.split(' ')[0];
          for (const k of ['zh', 'ch', 'sh']) if (syl.startsWith(k)) return k;
          return PIN[syl[0]] ? syl[0] : null;
        };
        const pool = (window.WORD_POOL || []).map(x => ({ ...x, ini: initialOf(x.py) })).filter(x => x.ini && PIN[x.ini]);
        if (pool.length < 6) {
          return {
            play() { Snd.speak('爸爸'); },
            show: '👨 爸爸',
            question: '它的开头是哪个音？',
            options: [{ label: 'b（爸）', icon: 'b', correct: true }, { label: 'm（妈）', icon: 'm', correct: false }, { label: 'd（大）', icon: 'd', correct: false }],
          };
        }
        const sets = {
          1: ['b', 'm', 'd', 'g', 'h', 'l'],                       // 差异大，容易听
          2: ['b', 'p', 'd', 't', 'g', 'k', 'j', 'q', 'x', 'h', 'y', 'w'],   // 含送气对立 + y/w 零声母
          3: ['b', 'p', 'd', 't', 'g', 'k', 'z', 'c', 's', 'zh', 'ch', 'sh'], // 平翘舌都上
        }[lv];
        const picks = [];
        while (picks.length < 3) {
          const ini = sets[Math.floor(Math.random() * sets.length)];
          if (picks.some(p => p.ini === ini)) continue;
          const cands = pool.filter(x => x.ini === ini);
          if (!cands.length) continue;
          picks.push(cands[Math.floor(Math.random() * cands.length)]);
        }
        const answer = picks[Math.floor(Math.random() * 3)];
        return {
          play() { Snd.speak(answer.w, { rate: 0.8 }); },
          show: answer.emoji + ' ' + answer.w,
          question: '它的开头是哪个音？',
          options: picks.map(p => ({ label: p.ini + '（' + PIN[p.ini] + '）', icon: p.ini, correct: p === answer })),
        };
      },
    },
    {
      id: 'pair', icon: '⚖️', name: '最小对立对', stage: '识别', desc: '词与词只差一点点（高级有三连对立）',
      gen() {
        const lv = Store.getGameLevel('pair');
        // 最小对立对：只差一个音的词组（AVT 经典训练），2 词或 3 词（三连对立）
        const GROUPS = {
          1: [ // 送气对立 b/p · d/t · p/b + 圆唇对立 i/ü
            [{ w: '弟弟', e: '🧒' }, { w: '梯子', e: '🪜' }],
            [{ w: '泡泡', e: '🫧' }, { w: '抱抱', e: '🤗' }],
            [{ w: '跑步', e: '🏃' }, { w: '宝宝', e: '👶' }],
            [{ w: '气', e: '🎈' }, { w: '去', e: '🚶' }],
            [{ w: '衣', e: '👕' }, { w: '鱼', e: '🐟' }],
          ],
          2: [ // 平翘舌 s/sh · z/zh + 前后鼻音 an/ang
            [{ w: '四', e: '4️⃣' }, { w: '十', e: '🔟' }],
            [{ w: '水', e: '💧' }, { w: '嘴', e: '👄' }],
            [{ w: '三', e: '3️⃣' }, { w: '山', e: '⛰️' }],
            [{ w: '篮子', e: '🧺' }, { w: '狼', e: '🐺' }],
            [{ w: '轮船', e: '🚢' }, { w: '床', e: '🛏️' }],
          ],
          3: [ // 声调对立（含三连：一声/二声/三声同音节）
            [{ w: '鱼', e: '🐟' }, { w: '雨', e: '🌧️' }],
            [{ w: '书', e: '📚' }, { w: '树', e: '🌳' }],
            [{ w: '猫', e: '🐱' }, { w: '毛', e: '🧶' }],
            [{ w: '妈', e: '👩' }, { w: '麻', e: '🧵' }, { w: '马', e: '🐴' }],
            [{ w: '衣', e: '👕' }, { w: '移', e: '📦' }, { w: '椅', e: '🪑' }],
          ],
        };
        const group = GROUPS[lv];
        const set = group[Math.floor(Math.random() * group.length)];
        const answer = set[Math.floor(Math.random() * set.length)];
        const opts = set.map(x => ({ label: x.w, icon: x.e, correct: x === answer })).sort(() => Math.random() - 0.5);
        return {
          play() { Snd.speak(answer.w, { rate: 0.75 }); },
          question: set.length > 2 ? '三连对立：听到的是哪一个？' : '听到的是哪一个？',
          options: opts,
        };
      },
    },
    {
      id: 'animal', icon: '🐾', name: '是谁的声音', stage: '识别', desc: '听一听，是谁在说话？',
      gen() {
        const pool = [...ANIMALS].sort(() => Math.random() - 0.5);
        const picks = pool.slice(0, 3);
        const answer = picks[Math.floor(Math.random() * 3)];
        return {
          play() { Snd.play(answer.key); },
          options: picks.map(p => ({ label: p.name, icon: p.icon, correct: p.key === answer.key })),
        };
      },
    },
    {
      id: 'count', icon: '🔢', name: '听声数数', stage: '识别', desc: '叮了几下？（高级听数量+物品组合）',
      gen() {
        const lv = Store.getGameLevel('count');
        // 数量理解变体：听"三个苹果"，点出对应数量的物品图卡（联动词库，高级混入干扰物品）
        const diProb = { 1: 0.2, 2: 0.5, 3: 0.7 }[lv];
        if (Math.random() < diProb) {
          const NUMW = ['一个', '两个', '三个'];
          const numberWords = ['一', '二', '三', '四', '五', '六', '七', '十'];
          const pool = (window.WORD_POOL || []).filter(x => !numberWords.includes(x.w));
          const item = pool.length ? pool[Math.floor(Math.random() * pool.length)] : { w: '苹果', emoji: '🍎' };
          const n = 1 + Math.floor(Math.random() * 3);
          // 三个数量图卡（1/2/3 各一张，答案为 n 个）；lv3 把一张错误卡换成别的物品
          const counts = [1, 2, 3].sort(() => Math.random() - 0.5);
          let other = null;
          if (lv >= 3 && pool.length > 1) {
            do { other = pool[Math.floor(Math.random() * pool.length)]; } while (other === item);
          }
          const opts = counts.map(c => {
            const useOther = other && c !== n;
            const it = useOther ? other : item;
            return { label: '　', icon: it.emoji.repeat(c), correct: c === n };
          });
          return {
            play() { Snd.speak('请找一找：' + NUMW[n - 1] + item.w, { rate: 0.85 }); },
            question: '听一听：有几个？是什么？',
            options: opts,
          };
        }
        // 原经典模式：叮声计数
        const n = 1 + Math.floor(Math.random() * 3);
        return {
          play() { for (let i = 0; i < n; i++) Snd.tone(880, 0.2, { vol: .6, when: i * 0.5 }); },
          options: [1, 2, 3].map(i => ({ label: i + ' 下', icon: i === 1 ? '1️⃣' : i === 2 ? '2️⃣' : '3️⃣', correct: i === n })),
        };
      },
    },
    {
      id: 'follow', icon: '🎯', name: '听指令做一做', stage: '理解', desc: '听指令，点出正确的图画（高级有否定/条件句/三步指令）！',
      gen() {
        const pool = (window.WORD_POOL || []).slice();
        if (pool.length < 3) {
          return {
            play() { Snd.speak('请点一点小猫'); },
            options: [{ label: '小猫', icon: '🐱', correct: true }, { label: '小狗', icon: '🐶', correct: false }, { label: '小牛', icon: '🐮', correct: false }],
          };
        }
        const shuffled = pool.sort(() => Math.random() - 0.5);
        const picks = shuffled.slice(0, 3);
        const lv = Store.getGameLevel('follow');
        // 否定指令变体：不要点X，也不要点Y——请点Z（抑制听到就点的冲动，练工作记忆）
        const negProb = [0, 0.3, 0.5][lv - 1] || 0;
        if (Math.random() < negProb) {
          const target = picks[0], n1 = picks[1], n2 = picks[2];
          const inst = '不要点' + n1.w + '，也不要点' + n2.w + '，请点' + target.w;
          return {
            play() { Snd.speak(inst, { rate: 0.85 }); },
            textInst: inst,
            question: '听清楚：不要点哪两个？',
            options: picks.map(p => ({ label: p.w, icon: p.emoji, correct: p === target })).sort(() => Math.random() - 0.5),
          };
        }
        // 三步指令变体（高级）：先A，再B，最后C——练更长序列的听觉记忆与顺序理解（复用序列槽位框架）
        if (lv >= 3 && Math.random() < 0.35) {
          const seq3 = [picks[0].w, picks[1].w, picks[2].w];
          const inst3 = '先点' + seq3[0] + '，再点' + seq3[1] + '，最后点' + seq3[2];
          return {
            play() { Snd.speak(inst3, { rate: 0.8 }); },
            textInst: inst3,
            sequence: seq3,
            question: '听指令，按顺序点三下！',
            options: picks.map(p => ({ label: p.w, icon: p.emoji, correct: false })).sort(() => Math.random() - 0.5),
          };
        }
        // 条件句变体（难度2起）："如果我说A，就点B"——先记住映射规则，再按规则行动（抑制听到A就点A的冲动）
        if (lv >= 2 && Math.random() < 0.3) {
          const a = picks[0], b = picks[1];
          const rule = '如果我说' + a.w + '，就点' + b.w;
          const instC = '小耳朵考考你：' + rule + '。听好啦——我说：' + a.w + '！';
          return {
            play() { Snd.speak(instC, { rate: 0.8 }); },
            textInst: instC,
            question: '按规则点：我说' + a.w + '，你应该点…？',
            options: picks.map(p => ({ label: p.w, icon: p.emoji, correct: p === b })),
          };
        }
        // 两步指令变体：先点X再点Y（难度2起概率上升），练听觉记忆 + 顺序理解
        if (Math.random() < (lv >= 2 ? 0.5 : 0.2)) {
          const seq = [picks[0].w, picks[1].w];
          const inst = '先点' + seq[0] + '，再点' + seq[1];
          return {
            play() { Snd.speak(inst, { rate: 0.85 }); },
            textInst: inst,
            sequence: seq,
            question: '听指令，按顺序点两下！',
            options: picks.map(p => ({ label: p.w, icon: p.emoji, correct: false })).sort(() => Math.random() - 0.5),
          };
        }
        const answer = picks[Math.floor(Math.random() * 3)];
        const tpl = ['请点一点', '找一找', '哪个是'];
        const inst = tpl[Math.floor(Math.random() * 3)] + answer.w + (Math.random() < 0.3 ? '呢' : '');
        return {
          play() { Snd.speak(inst); },
          textInst: inst,
          options: picks.map(p => ({ label: p.w, icon: p.emoji, correct: p.w === answer.w })),
        };
      },
    },
    {
      id: 'odd', icon: '🧐', name: '哪个不是一类', stage: '理解', desc: '听问题：哪一个和其他不一样？',
      gen() {
        const cats = (window.WORD_CATS || []).filter(c => c.items.length >= 3);
        if (cats.length < 2) {
          return {
            play() { Snd.speak('哪一个不是水果？', { rate: 0.8 }); },
            question: '哪一个不是水果？',
            options: [
              { label: '苹果', icon: '🍎', correct: false },
              { label: '西瓜', icon: '🍉', correct: false },
              { label: '汽车', icon: '🚗', correct: true },
            ],
          };
        }
        const a = cats[Math.floor(Math.random() * cats.length)];
        let b = a;
        while (b.id === a.id) b = cats[Math.floor(Math.random() * cats.length)];
        const inItems = [...a.items].sort(() => Math.random() - 0.5).slice(0, 3);
        const oddItem = b.items[Math.floor(Math.random() * b.items.length)];
        const q = '哪一个不是' + a.name + '？';
        const opts = [
          ...inItems.map(x => ({ label: x.w, icon: x.emoji, correct: false })),
          { label: oddItem.w, icon: oddItem.emoji, correct: true },
        ].sort(() => Math.random() - 0.5);
        return {
          play() { Snd.speak(q, { rate: 0.8 }); },
          question: q,
          options: opts,
        };
      },
    },
    {
      id: 'riddle', icon: '🕵️', name: '听谜语猜一猜', stage: '理解', desc: '听描述，猜猜它是什么？',
      gen() {
        const RID = [
          { t: '它汪汪叫，是人类的好朋友', w: '小狗', e: '🐶' },
          { t: '红色的水果，圆圆的脆脆的', w: '苹果', e: '🍎' },
          { t: '长长的鼻子，大大的耳朵', w: '大象', e: '🐘' },
          { t: '它叽叽喳喳，在天上飞', w: '小鸟', e: '🐦' },
          { t: '下雨的时候，我们撑着它回家', w: '雨伞', e: '☂️' },
          { t: '黑白相间，最爱吃竹子', w: '熊猫', e: '🐼' },
          { t: '它嘎嘎叫，会在水里游', w: '小鸭', e: '🦆' },
          { t: '晚上挂在天上，会发光', w: '月亮', e: '🌙' },
          { t: '有四个轮子，嘀嘀嘀在路上跑', w: '汽车', e: '🚗' },
          { t: '穿白大褂，会给病人看病', w: '医生', e: '🩺' },
          { t: '白色的，甜甜的，喝了长得高', w: '牛奶', e: '🥛' },
          { t: '一闪一闪亮晶晶，挂在天上像眼睛', w: '星星', e: '⭐' },
          { t: '黄色的小船，剥了皮才能吃', w: '香蕉', e: '🍌' },
          { t: '它喵喵叫，还会抓老鼠', w: '小猫', e: '🐱' },
          { t: '我们每天背着它去上学', w: '书包', e: '🎒' },
          { t: '白色一朵朵，飘在蓝天上', w: '白云', e: '☁️' },
          { t: '它哞哞叫，产的奶给我们喝', w: '小牛', e: '🐮' },
          { t: '着火了它就会来，呜哇呜哇', w: '消防车', e: '🚒' },
          { t: '两只小门扇，住在头两边，帮我们听声音', w: '耳朵', e: '👂' },
          { t: '十个好兄弟，帮你拿东西、写写字', w: '手', e: '✋' },
          { t: '白色小石头，排队住嘴里，嚼碎香喷喷的饭', w: '牙齿', e: '🦷' },
          { t: '两只小小船，脚儿穿里边，走起路来哒哒哒', w: '鞋子', e: '👟' },
          { t: '头上的小房子，冬天戴它暖暖的', w: '帽子', e: '👒' },
          { t: '长长的一条，冬天绕在脖子上真暖和', w: '围巾', e: '🧣' },
          { t: '五个小房间，手指住里面', w: '手套', e: '🧤' },
          { t: '细细又长长，写字画画都靠它', w: '铅笔', e: '✏️' },
          { t: '写错了字不要怕，它来帮你擦一擦', w: '橡皮', e: '🧽' },
          { t: '直直一条线，能画直线量长短', w: '尺子', e: '📏' },
          { t: '两张小嘴巴，咔嚓咔嚓剪彩纸', w: '剪刀', e: '✂️' },
          { t: '早上升起来，晚上落下山，晒得暖洋洋', w: '太阳', e: '☀️' },
          { t: '穿在上身，有两个袖子', w: '上衣', e: '👕' },
          { t: '两条腿的衣裳，穿在下面', w: '裤子', e: '👖' },
          { t: '夏天转起来，像花儿一样开', w: '裙子', e: '👗' },
          { t: '脚趾的小房子，藏在鞋子里', w: '袜子', e: '🧦' },
          { t: '粗粗的彩色小棒，涂色画画用', w: '蜡笔', e: '🖍️' },
          { t: '一页一页翻，写字画画在上面', w: '本子', e: '📓' },
          { t: '铅笔尺子橡皮，都住在它里面', w: '文具盒', e: '🧰' },
          { t: '在大水上开，呜——地拉着汽笛', w: '轮船', e: '🚢' },
          { t: '白色的车闪着灯，送病人去医院', w: '救护车', e: '🚑' },
          { t: '白白的椭圆，母鸡妈妈下的', w: '鸡蛋', e: '🥚' },
          { t: '天上哗啦啦，小花伞开啦', w: '下雨', e: '🌧️' },
          { t: '天上亮一亮，跟着轰隆隆', w: '闪电', e: '⚡' },
          { t: '雨后天上架起七彩的桥', w: '彩虹', e: '🌈' },
          { t: '白头发白胡子，爸爸的爸爸', w: '爷爷', e: '👴' },
          { t: '慈祥的老奶奶，妈妈的妈妈', w: '奶奶', e: '👵' },
          { t: '方方小块搭呀搭，搭出高楼和城堡', w: '积木', e: '🧱' },
          { t: '会走路会说话，人类的金属朋友', w: '机器人', e: '🤖' },
          { t: '生日蛋糕上，一吹就熄灭', w: '蜡烛', e: '🕯️' },
          { t: '圆圆的会飞，一松手飘上天', w: '气球', e: '🎈' },
          { t: '嗡嗡飞来采花蜜，酿出甜甜的糖', w: '蜜蜂', e: '🐝' },
          /* 第七十七轮扩容：生活与自然类 ×10 */
          { t: '绿绿的圆皮球，切开红瓤黑籽，夏天吃它最解渴', w: '西瓜', e: '🍉' },
          { t: '红红的小果子，身上长满小点点，酸酸甜甜', w: '草莓', e: '🍓' },
          { t: '摇摇尾巴吐泡泡，水里游来游去', w: '小鱼', e: '🐟' },
          { t: '耳朵长长，蹦蹦跳跳，最爱吃萝卜', w: '兔子', e: '🐰' },
          { t: '早上喔喔叫，喊我们起床，天亮了', w: '公鸡', e: '🐓' },
          { t: '亮晶晶的小窗户，一眨一眨，帮我们看世界', w: '眼睛', e: '👁️' },
          { t: '天上飞的小白花，六个瓣，落在手心就不见', w: '雪花', e: '❄️' },
          { t: '高高的个子绿头发，小鸟在它身上安家', w: '大树', e: '🌳' },
          { t: '黄黄的大圆盘，白天跟着太阳转', w: '向日葵', e: '🌻' },
          { t: '两个轮子转呀转，铃铃铃，骑着它上学', w: '自行车', e: '🚲' },
          /* 第一百零一轮职业谜语 ×8：与词库职业拓展词一一对应 */
          { t: '穿白衣戴帽子，打针喂药照顾病人', w: '护士', e: '💉' },
          { t: '穿着厚厚的航天服，坐着火箭上太空', w: '宇航员', e: '👨‍🚀' },
          { t: '背着大大的包，把信和包裹送到家', w: '邮递员', e: '📮' },
          { t: '天不亮就扫地，把街道打扫得干干净净', w: '环卫工', e: '🧹' },
          { t: '给小猫小狗看病，是动物的好朋友', w: '兽医', e: '🐾' },
          { t: '站在超市的机器前，帮你算钱收钱', w: '收银员', e: '💳' },
          { t: '戴着安全帽盖高楼，砖头一层一层垒', w: '建筑工', e: '👷' },
          { t: '吹着哨子教你跑步、游泳、做运动', w: '教练', e: '🏋️' },
        ];
        window.RIDDLE_POOL = RID;   // 测试/自检钩子
        const picks = [...RID].sort(() => Math.random() - 0.5).slice(0, 3);
        const answer = picks[Math.floor(Math.random() * 3)];
        return {
          play() { Snd.speak(answer.t, { rate: 0.8 }); },
          question: '猜猜它是什么？',
          options: picks.map(p => ({ label: p.w, icon: p.e, correct: p === answer })),
        };
      },
    },
    {
      id: 'memory', icon: '🧠', name: '听觉记忆', stage: '理解', desc: '记住顺序！（高级有三步序列）',
      gen() {
        const lv = Store.getGameLevel('memory');
        const pool = (window.WORD_POOL || []).slice();
        if (pool.length < 3) {
          return {
            play() { Snd.speak('先点小猫，再点小狗'); },
            question: '第一个说的是什么？',
            options: [{ label: '小猫', icon: '🐱', correct: true }, { label: '小狗', icon: '🐶', correct: false }, { label: '小牛', icon: '🐮', correct: false }],
          };
        }
        const shuffled = pool.sort(() => Math.random() - 0.5);
        const picks = shuffled.slice(0, 3);
        // 三步序列变体：先A、再B、最后C——按顺序点满三个槽位（复用序列点选框架）
        if (Math.random() < [0, 0.35, 0.7][lv - 1] || 0) {
          const inst = '先点' + picks[0].w + '，再点' + picks[1].w + '，最后点' + picks[2].w;
          return {
            play() { Snd.speak(inst, { rate: 0.85 }); },
            sequence: picks.map(p => p.w),
            question: '按顺序把三个都点出来！',
            options: picks.map(p => ({ label: p.w, icon: p.emoji, correct: false })).sort(() => Math.random() - 0.5),
          };
        }
        // 经典两步问答
        const [a, b] = picks;
        const askFirst = Math.random() < 0.5;
        const answer = askFirst ? a : b;
        return {
          play() { Snd.speak('先点' + a.w + '，再点' + b.w); },
          question: (askFirst ? '第一个' : '第二个') + '说的是什么？',
          options: picks.map(p => ({ label: p.w, icon: p.emoji, correct: p.w === answer.w })),
        };
      },
    },
    {
      id: 'span', icon: '🧩', name: '记忆小超人', stage: '理解', desc: '记住一串词语，按顺序点出来！', special: true,
      gen() { return null; },
    },
    {
      /* 关键词捕捉：长句中听出目标词——变体A 纯听辨句中词，变体B 判断目标词有没有出现（难度2起） */
      id: 'keyword', icon: '🎣', name: '关键词捕捉', stage: '理解', desc: '听长句子，钓出关键词！（高级有"有没有"判断）',
      gen() {
        const pool = window.WORD_POOL || [];
        if (pool.length < 4) {
          return {
            play() { Snd.speak('小猫在沙发上睡着了'); },
            question: '句子里有哪个词？',
            options: [{ label: '小猫', icon: '🐱', correct: true }, { label: '帽子', icon: '👒', correct: false }, { label: '米饭', icon: '🍚', correct: false }],
          };
        }
        const lv = Store.getGameLevel('keyword');
        const t = KEYWORD_SENTS[Math.floor(Math.random() * KEYWORD_SENTS.length)];
        const distract = (excl, n) => pool.filter(x => !excl.includes(x.w)).sort(() => Math.random() - 0.5).slice(0, n);
        // 变体B（难度2起 30%）：给目标词，听句子判断"有没有"——练听到没有的否定判断
        if (lv >= 2 && Math.random() < 0.3) {
          const inIt = Math.random() < 0.5;
          const target = inIt ? t.words[Math.floor(Math.random() * t.words.length)] : distract(t.words, 1)[0].w;
          return {
            play() { Snd.speak(t.s, { rate: 0.85 }); },
            show: '目标词：' + target,
            question: '仔细听句子——里面有这个词吗？',
            options: [
              { label: '有，听到了！', icon: '✅', correct: inIt },
              { label: '没有听到', icon: '❌', correct: !inIt },
            ],
          };
        }
        // 变体A：纯听句子，从图卡中钓出句中出现的词
        const answer = t.words[Math.floor(Math.random() * t.words.length)];
        const dis = distract(t.words, 2);
        return {
          play() { Snd.speak(t.s, { rate: 0.85 }); },
          question: '句子里有哪个词？钓上来！',
          options: [{ label: answer, icon: (pool.find(x => x.w === answer) || {}).emoji || '💬', correct: true },
            ...dis.map(x => ({ label: x.w, icon: x.emoji, correct: false }))].sort(() => Math.random() - 0.5),
        };
      },
    },
    {
      /* 听觉排序（第一百零六轮）：听一句话，按词出现的先后顺序点出图卡——与「记忆小超人」
         （孤立词序列记忆）互补，这里练的是句子语境中的词序提取，更贴近课堂听记。 */
      id: 'wordseq', icon: '🔢', name: '听觉排序', stage: '识别', desc: '听句子，按先后顺序点出词语！（高级有干扰卡）',
      gen() {
        const pool = window.WORD_POOL || [];
        const emo = w => (pool.find(x => x.w === w) || {}).emoji || '💬';
        if (pool.length < 5) {
          return {
            play() { Snd.speak('妈妈买了香蕉和牛奶', { rate: 0.8 }); },
            question: '按听到的先后顺序，点出句子里的词语！',
            sequence: ['香蕉', '牛奶'],
            options: [{ label: '香蕉', icon: '🍌' }, { label: '牛奶', icon: '🥛' }, { label: '袜子', icon: '🧦' }].sort(() => Math.random() - 0.5),
          };
        }
        const lv = Store.getGameLevel('wordseq');
        const cand = WORDSEQ_SENTS.filter(t => t.words.length === (lv >= 2 ? 3 : 2));
        const t = (cand.length ? cand : WORDSEQ_SENTS)[Math.floor(Math.random() * (cand.length || WORDSEQ_SENTS.length))];
        // 干扰卡：难度 3 起加 1 张不在句中的词卡
        const dis = lv >= 3 ? pool.filter(x => !t.words.includes(x.w)).sort(() => Math.random() - 0.5).slice(0, 1) : [];
        return {
          play() { Snd.speak(t.s, { rate: 0.8 }); },
          question: '按听到的先后顺序，点出句子里的词语！',
          sequence: t.words.slice(),
          options: [...t.words.map(w => ({ label: w, icon: emo(w) })), ...dis.map(x => ({ label: x.w, icon: x.emoji }))].sort(() => Math.random() - 0.5),
        };
      },
    },
    {
      /* 听觉闭合（AVT 经典训练项）：听缺词句子，从图卡选出补全缺失的词；难度越高遮挡越多（1~2 词） */
      id: 'closure', icon: '🕳️', name: '听觉闭合', stage: '识别', desc: '听句子，把缺掉的词补上！（高级补两个）',
      gen() {
        const pool = window.WORD_POOL || [];
        if (pool.length < 4) {
          return {
            play() { Snd.speak('我喝了一杯嗯～'); },
            show: '我喝了一杯＿＿',
            question: '缺掉的词是哪个？',
            options: [{ label: '牛奶', icon: '🥛', correct: true }, { label: '面包', icon: '🍞', correct: false }, { label: '袜子', icon: '🧦', correct: false }],
          };
        }
        const lv = Store.getGameLevel('closure');
        const emo = w => (pool.find(x => x.w === w) || {}).emoji || '💬';
        const distract = (excl, n) => pool.filter(x => !excl.includes(x.w)).sort(() => Math.random() - 0.5).slice(0, n);
        // 双空句（难度 2 起 40% / 难度 3 起 70%）：按顺序补两个空，复用序列槽位框架
        if (Math.random() < ([0, 0.4, 0.7][lv - 1] || 0)) {
          const t = CLOSURE_S2[Math.floor(Math.random() * CLOSURE_S2.length)];
          const dis = distract(t.a, 1)[0];
          return {
            play() { Snd.speak(t.s.replace(/___/g, '嗯～'), { rate: 0.8 }); },
            show: t.s.replace(/___/g, '＿＿'),
            question: '按顺序把两个空补上！',
            sequence: t.a.slice(),
            options: [...t.a.map(w => ({ label: w, icon: emo(w), correct: false })), { label: dis.w, icon: dis.emoji, correct: false }].sort(() => Math.random() - 0.5),
          };
        }
        // 单空句
        const t = CLOSURE_S1[Math.floor(Math.random() * CLOSURE_S1.length)];
        const dis = distract([t.a], 2);
        return {
          play() { Snd.speak(t.s.replace(/___/g, '嗯～'), { rate: 0.8 }); },
          show: t.s.replace(/___/g, '＿＿'),
          question: '缺掉的词是哪个？',
          options: [{ label: t.a, icon: emo(t.a), correct: true }, ...dis.map(x => ({ label: x.w, icon: x.emoji, correct: false }))].sort(() => Math.random() - 0.5),
        };
      },
    },
  ];

  /* 关键词捕捉句库（每句含 2~3 个词库词） */
  const KEYWORD_SENTS = [
    { s: '小猫在沙发上睡着了', words: ['小猫'] },
    { s: '哥哥穿了一件红色的外套', words: ['哥哥', '红色'] },
    { s: '妈妈买了香蕉和牛奶', words: ['香蕉', '牛奶'] },
    { s: '弟弟在公园里放风筝', words: ['风筝'] },
    { s: '下雨了，小狗躲进了房子', words: ['下雨', '小狗'] },
    { s: '我用黄色的蜡笔画太阳', words: ['蜡笔', '太阳', '黄色'] },
    { s: '熊猫慢吞吞地走过来', words: ['熊猫'] },
    { s: '妹妹的裙子上有一朵白云', words: ['裙子', '白云', '妹妹'] },
    { s: '救护车和消防车都闪着灯', words: ['救护车', '消防车'] },
    { s: '我们把拼图拼成了大象', words: ['拼图', '大象'] },
    { s: '爷爷戴着帽子看报纸', words: ['爷爷', '帽子'] },
    { s: '幼儿园的午餐有鸡蛋和面条', words: ['鸡蛋', '面条'] },
  ];
  /* 听觉排序句库（第一百零六轮）：words 为按句中先后顺序出现的词库词，2 词 ×8 + 3 词 ×6 */
  const WORDSEQ_SENTS = [
    { s: '哥哥穿了一件红色的外套', words: ['哥哥', '红色'] },
    { s: '妈妈买了香蕉和牛奶', words: ['香蕉', '牛奶'] },
    { s: '下雨了，小狗躲进了房子', words: ['下雨', '小狗'] },
    { s: '救护车和消防车都闪着灯', words: ['救护车', '消防车'] },
    { s: '我们把拼图拼成了大象', words: ['拼图', '大象'] },
    { s: '爷爷戴着帽子看报纸', words: ['爷爷', '帽子'] },
    { s: '幼儿园的午餐有鸡蛋和面条', words: ['鸡蛋', '面条'] },
    { s: '弟弟在公园里放风筝', words: ['弟弟', '公园', '风筝'] },
    { s: '我用黄色的蜡笔画太阳', words: ['黄色', '蜡笔', '太阳'] },
    { s: '妹妹的红色裙子真好看', words: ['妹妹', '红色', '裙子'] },
    { s: '哥哥用蓝色画笔画彩虹', words: ['哥哥', '蓝色', '彩虹'] },
    { s: '姐姐戴着帽子在唱歌', words: ['姐姐', '帽子', '唱歌'] },
    { s: '太阳下山了，月亮升起来', words: ['太阳', '月亮'] },
    { s: '小猫在白云下跑步', words: ['小猫', '白云', '跑步'] },
    { s: '爸爸开车带我们去学校', words: ['爸爸', '学校'] },
  ];

  /* 听觉闭合句库（答案词均出自词库，图卡取词库 emoji） */
  const CLOSURE_S1 = [
    { s: '早上我喝了一杯___', a: '牛奶' },
    { s: '小猫最喜欢玩___', a: '球' },
    { s: '冬天好冷，我戴上暖和的___', a: '帽子' },
    { s: '我用___画了一幅画', a: '蜡笔' },
    { s: '过生日要吃甜甜的___', a: '蛋糕' },
    { s: '我用___写字', a: '铅笔' },
    { s: '小脚上穿着一双___', a: '袜子' },
    { s: '天上飞的大机器是___', a: '飞机' },
    { s: '我想吃红红的水果是___', a: '苹果' },
    { s: '肚子饿了想吃一碗___', a: '面条' },
  ];
  const CLOSURE_S2 = [
    { s: '早上我喝___，剥了一根___', a: ['牛奶', '香蕉'] },
    { s: '我穿好___，戴上___，出门上学', a: ['鞋子', '帽子'] },
    { s: '书包里放着___和___', a: ['铅笔', '本子'] },
    { s: '动物园里有___和___', a: ['大象', '熊猫'] },
  ];

  const ROUNDS = 10;
  let session = null;
  let lingSession = null;
  let spanSession = null;   // 记忆广度：{round,total,score,len,seq,tiles,inputIdx,mistakes,best}

  function render(root) {
    if (lingSession) { drawLingRound(root); return; }
    if (spanSession) { drawSpanRound(root); return; }
    if (session) { drawRound(root); return; }
    drawHome(root);
  }

  /* ---------- 游戏选择首页 ---------- */
  function drawHome(root) {
    const lt = Store.lingToday();
    const noiseLv = Store.data.settings.noise || 0;
    if (noiseLv > 0) Snd.startNoiseLoop(noiseLv); else Snd.stopNoiseLoop();
    const rec = Store.noiseRecommend();
    const games = Store.data.module.listen.games;
    const statText = id => {
      if (id === 'span') {
        const best = Store.data.module.listen.spanBest || 0;
        return best ? `最远记住 ${best} 个词 🎖️` : '';
      }
      const g = games[id];
      const lv = Store.getGameLevel(id);
      const lvText = ['high', 'loud', 'len', 'band'].includes(id) ? ' · 难度' + '⚡'.repeat(lv) : '';
      return g && g.plays ? `已玩 ${g.plays} 局 · 答对 ${g.correct} 题${lvText}` : '';
    };
    root.innerHTML = `
      <div class="hint-bar">
        👂 适合佩戴<b>助听器 / 人工耳蜗</b>的小朋友。
        听觉训练四阶段：<b>察知 → 分辨 → 识别 → 理解</b>，从上往下依次挑战。
      </div>

      <div class="noise-bar">
        <div class="noise-seg" id="noise-seg">
          ${Store.noiseMeta.map(m => `
            <button class="chip ${noiseLv === m.lv ? 'active' : ''}" data-nl="${m.lv}">${m.icon} ${m.name}</button>`).join('')}
        </div>
        <span class="muted small">🌍 从安静房间到嘈杂教室 · <button class="link-btn" id="noise-apply">${rec.text}，点此切换</button></span>
      </div>

      <button class="ling-card ${lt ? 'done' : ''}" id="ling-entry">
        <div class="ling-left">
          <div class="ling-icon">📋</div>
          <div class="ling-info">
            <div class="ling-name">每日听检 · 林氏六音</div>
            <div class="ling-desc">m / u / a / i / s / sh —— 每天一分钟，守护小耳朵</div>
          </div>
        </div>
        <div class="ling-status">${lt ? `✅ 今日 ${lt.score}/${lt.total}` : '🔔 今日未做'}</div>
      </button>

      ${UI.sectionTitle('🎮', '听辨游戏')}
      <div class="game-grid">
        ${GAMES.map(g => `
          <button class="game-card" data-g="${g.id}">
            <div class="gc-stage">${g.stage}</div>
            <div class="gc-icon">${g.icon}</div>
            <div class="gc-name">${g.name}</div>
            <div class="gc-desc">${g.desc}</div>
            <div class="gc-stat">${statText(g.id)}</div>
          </button>`).join('')}
      </div>
      <div class="panel mini-panel">
        <div class="sec-text">📊 听辨战绩：累计答对 <b>${Store.data.module.listen.correct}</b> 题 · 连续听检 <b>${Store.lingStreak()}</b> 天</div>
      </div>`;

    root.querySelector('#ling-entry').addEventListener('click', () => startLing(root));
    root.querySelector('#noise-seg').addEventListener('click', e => {
      const btn = e.target.closest('[data-nl]');
      if (!btn) return;
      const lv = +btn.dataset.nl;
      Store.data.settings.noise = lv;
      Store.save();
      if (lv > 0) Snd.startNoiseLoop(lv); else Snd.stopNoiseLoop();
      drawHome(root);
    });
    root.querySelector('#noise-apply').addEventListener('click', () => {
      Store.data.settings.noise = rec.lv;
      Store.save();
      if (rec.lv > 0) Snd.startNoiseLoop(rec.lv); else Snd.stopNoiseLoop();
      UI.toast('已切换到推荐档位', '🌍');
      drawHome(root);
    });
    root.querySelectorAll('.game-card').forEach(c =>
      c.addEventListener('click', () => {
        const g = GAMES.find(x => x.id === c.dataset.g);
        if (g.special) return startSpan(root);
        session = { game: g, round: 0, score: 0, noiseLv: Store.data.settings.noise || 0 };   // 记录开局时的噪声档位
        drawRound(root);
      }));
  }

  /* ---------- 记忆小超人：听觉记忆广度（2→4 词进阶） ---------- */
  function startSpan(root) {
    spanSession = { round: 0, total: 6, score: 0, len: 2, best: 0, seq: [], tiles: [], inputIdx: 0, mistakes: 0, done: false, noiseLv: Store.data.settings.noise || 0 };
    spanNewRound();
    drawSpanRound(root);
  }

  function spanNewRound() {
    const s = spanSession;
    const pool = (window.WORD_POOL || []).filter(x => (x.py.match(/ /g) || []).length === 0 || (x.py.match(/ /g) || []).length === 1);
    const seq = [];
    while (seq.length < s.len) {
      const p = pool[Math.floor(Math.random() * pool.length)];
      if (!seq.includes(p)) seq.push(p);
    }
    const distract = [];
    while (distract.length < 6 - s.len) {
      const p = pool[Math.floor(Math.random() * pool.length)];
      if (!seq.includes(p) && !distract.includes(p)) distract.push(p);
    }
    s.seq = seq;
    s.tiles = [...seq, ...distract].sort(() => Math.random() - 0.5);
    s.inputIdx = 0;
    s.mistakes = 0;
    s.done = false;
  }

  function spanPlay() {
    const s = spanSession;
    if (!s) return;
    s.playToken = (s.playToken || 0) + 1;   // 新一轮/重听会使上一轮未播完的词语失效
    const token = s.playToken;
    s.seq.forEach((p, i) => {
      setTimeout(() => {
        if (spanSession === s && s.playToken === token) Snd.speak(p.w, { rate: 0.85 });
      }, 400 + i * 1500);
    });
  }

  function drawSpanRound(root) {
    const s = spanSession;
    if (s.round >= s.total) return drawSpanEnd(root);
    if (!s.seq.length) spanNewRound();

    root.innerHTML = `
      <div class="panel listen-panel" id="span-panel" data-next="${s.seq[s.inputIdx] ? s.seq[s.inputIdx].w : ''}">
        <div class="round-head">
          <button class="btn btn-ghost btn-sm" id="quit">← 退出</button>
          <div class="round-title">🧩 记忆小超人 <span class="stage-tag">理解</span></div>
          <div class="round-count">${s.round + 1} / ${s.total}</div>
        </div>
        <div class="score-chip">答对 <b>${s.score}</b> 轮 · 本轮记住 <b>${s.len}</b> 个词</div>
        <div class="quiz-q">仔细听！记住词语的顺序 🔢</div>
        <div class="span-slots" id="span-slots">
          ${s.seq.map((p, i) => `
            <div class="span-slot ${i < s.inputIdx ? 'filled' : ''} ${i === s.inputIdx ? 'next' : ''}">
              <div class="ss-n">${i + 1}</div>
              <div class="ss-w">${i < s.inputIdx ? p.emoji + ' ' + p.w : '？'}</div>
            </div>`).join('')}
        </div>
        <button class="replay-btn" id="replay"><span class="replay-ic">🔊</span><span>再听一遍</span></button>
        <div class="span-grid" id="span-tiles">
          ${s.tiles.map((p, i) => `
            <button class="answer-btn span-tile" data-i="${i}" data-w="${p.w}">
              <span class="ab-icon">${p.emoji}</span>
              <span class="ab-label">${p.w}</span>
            </button>`).join('')}
        </div>
        <div class="feedback" id="fb"></div>
      </div>`;

    root.querySelector('#replay').addEventListener('click', spanPlay);
    setTimeout(spanPlay, 300);
    root.querySelector('#quit').addEventListener('click', () => { spanSession = null; drawHome(root); });

    root.querySelectorAll('.span-tile').forEach(b =>
      b.addEventListener('click', () => {
        if (s.done || b.classList.contains('used')) return;
        const want = s.seq[s.inputIdx];
        const fb = root.querySelector('#fb');
        if (b.dataset.w === want.w) {
          b.classList.add('right', 'used');
          s.inputIdx++;
          Snd.ding(true);
          UI.vibrate(40);
          fb.innerHTML = `<span class="fb-ok">✅ 第 ${s.inputIdx} 个对了！</span>`;
          if (s.inputIdx >= s.seq.length) {
            s.done = true;
            const clean = s.mistakes === 0;
            if (clean) { s.score++; s.best = Math.max(s.best, s.len); Store.setSpanBest(s.len); }
            UI.confetti(clean ? 24 : 10);
            fb.innerHTML = clean
              ? `<span class="fb-ok">🎉 一口气记住 ${s.len} 个词，太厉害了！</span>`
              : `<span class="fb-ok">👍 全部点对啦，下次争取不看错～</span>`;
            if (clean && s.len < 4) s.len++;
            setTimeout(() => { s.round++; s.seq = []; drawSpanRound(root); }, clean ? 1200 : 1600);
          } else {
            drawSpanSlots(root);
          }
        } else {
          s.mistakes++;
          b.classList.add('nope');
          Snd.ding(false);
          UI.vibrate([40, 50, 40]);
          fb.innerHTML = `<span class="fb-no">❌ 现在要找第 ${s.inputIdx + 1} 个词，再想一想～</span>`;
          setTimeout(() => b.classList.remove('nope'), 500);
        }
      }));
  }

  function drawSpanSlots(root) {
    const s = spanSession;
    const box = root.querySelector('#span-slots');
    if (!box) return;
    box.innerHTML = s.seq.map((p, i) => `
      <div class="span-slot ${i < s.inputIdx ? 'filled' : ''} ${i === s.inputIdx ? 'next' : ''}">
        <div class="ss-n">${i + 1}</div>
        <div class="ss-w">${i < s.inputIdx ? p.emoji + ' ' + p.w : '？'}</div>
      </div>`).join('');
    const panel = root.querySelector('#span-panel');
    if (panel) panel.dataset.next = s.seq[s.inputIdx] ? s.seq[s.inputIdx].w : '';
  }

  function drawSpanEnd(root) {
    const s = spanSession;
    Store.addListenGame('span', s.score, s.noiseLv);
    Store.addCount('game');
    Store.addTrace('game', `记忆小超人 ${s.score}/${s.total}`);
    Store.save();
    const stars = s.score >= 5 ? 3 : s.score >= 3 ? 2 : 1;
    Store.addStars(stars, 'listen');
    const bestAll = Store.data.module.listen.spanBest || 0;
    spanSession = null;

    root.innerHTML = `
      <div class="panel center-panel">
        <div class="big-emoji">🧩</div>
        <h2>记忆小超人结束！</h2>
        <div class="sum-score">完整记住 <b>${s.score}</b> / ${s.total} 轮</div>
        <div class="stars-line">${'⭐'.repeat(stars)}</div>
        <p class="lead">本次最远记住 <b>${s.best}</b> 个词 · 历史最远 <b>${bestAll}</b> 个词</p>
        <p class="muted small">💡 听觉记忆广度：3~4 岁通常 2 个词，5~6 岁 3~4 个词。能稳定记住 4 个词的顺序，听长句子就不容易"丢"信息啦。</p>
        <div class="result-btns">
          <button class="btn btn-ghost" id="again">再玩一次</button>
          <button class="btn btn-primary" id="back">换一个游戏</button>
        </div>
      </div>`;
    Snd.ding(true);
    UI.confetti(s.score >= 4 ? 40 : 20);
    root.querySelector('#again').addEventListener('click', () => startSpan(root));
    root.querySelector('#back').addEventListener('click', () => drawHome(root));
  }

  /* ---------- 林氏六音听检 ---------- */
  function startLing(root) {
    lingSession = { order: [...LING].sort(() => Math.random() - 0.5), i: 0, missed: [] };
    drawLingRound(root);
  }

  function drawLingRound(root) {
    const s = lingSession;
    if (s.i >= s.order.length) return drawLingEnd(root);
    const target = s.order[s.i];

    root.innerHTML = `
      <div class="panel listen-panel" id="ling-panel" data-answer="${target.key}">
        <div class="round-head">
          <button class="btn btn-ghost btn-sm" id="quit">← 退出</button>
          <div class="round-title">📋 每日听检 · 林氏六音</div>
          <div class="round-count">${s.i + 1} / ${s.order.length}</div>
        </div>
        <div class="quiz-q">听一听，是哪个音？</div>
        <button class="replay-btn" id="replay"><span class="replay-ic">🔊</span><span>再听一遍</span></button>
        <div class="ling-grid">
          ${LING.map(x => `
            <button class="ling-opt" data-k="${x.key}">
              <span class="lo-emoji">${x.emoji}</span>
              <span class="lo-key">${x.key}</span>
              <span class="lo-cn">${x.cn}</span>
            </button>`).join('')}
        </div>
        <div class="feedback" id="fb"></div>
        <div class="muted small ling-tip">👨‍👩‍👧 家长注意：真实的听检规范是<b>在孩子侧后方随机发音</b>，孩子举手或复述。这里用音箱播放代替，如连续两次 s / sh 听不出，建议调机时告知听力师。</div>
      </div>`;

    const doPlay = () => Snd.ling(target.key);
    root.querySelector('#replay').addEventListener('click', doPlay);
    setTimeout(doPlay, 500);
    root.querySelector('#quit').addEventListener('click', () => { lingSession = null; drawHome(root); });

    let locked = false;
    root.querySelectorAll('.ling-opt').forEach(b =>
      b.addEventListener('click', () => {
        if (locked) return;
        locked = true;
        const ok = b.dataset.k === target.key;
        if (ok) { b.classList.add('right'); Snd.ding(true); UI.confetti(12); UI.vibrate(50); }
        else {
          b.classList.add('wrong');
          root.querySelectorAll('.ling-opt').forEach(x => { if (x.dataset.k === target.key) x.classList.add('right'); });
          s.missed.push(target.key);
          Snd.ding(false);
        }
        const fb = root.querySelector('#fb');
        fb.innerHTML = ok ? '<span class="fb-ok">✅ 对啦！</span>' : `<span class="fb-no">❌ 这是「${target.key} ${target.cn}」哦</span>`;
        setTimeout(() => { s.i++; drawLingRound(root); }, ok ? 1000 : 1700);
      }));
  }

  function drawLingEnd(root) {
    const s = lingSession;
    const score = s.order.length - s.missed.length;
    Store.saveLingResult(score, s.order.length, s.missed);
    const stars = score >= 6 ? 3 : score >= 5 ? 2 : 1;
    Store.addStars(stars, 'listen');

    let advice = '全对！小耳朵状态很好，继续保持 👍';
    const hi = s.missed.filter(k => k === 's' || k === 'sh');
    const lo = s.missed.filter(k => k === 'm' || k === 'u');
    if (s.missed.length) {
      const parts = [];
      if (hi.length) parts.push(`高频音（${hi.join(' / ')}）听不清，可能与高频听力有关，<b>建议调机时告诉听力师</b>`);
      if (lo.length) parts.push(`低频音（${lo.join(' / ')}）听不清，请先检查设备电量与佩戴是否到位`);
      if (!hi.length && !lo.length) parts.push('多听几遍这几个音，明天再试试');
      advice = parts.join('；') + '。';
    }

    root.innerHTML = `
      <div class="panel center-panel">
        <div class="big-emoji">📋</div>
        <h2>今日听检完成！</h2>
        <div class="sum-score">听对 <b>${score}</b> / ${s.order.length} 个音</div>
        <div class="stars-line">${'⭐'.repeat(stars)}</div>
        ${s.missed.length ? `<div class="missed-line">没听出来的音：${s.missed.map(k => { const x = lingByKey(k); return x ? `${x.key} ${x.cn}` : k; }).join('、')}</div>` : ''}
        <div class="ling-advice">💡 ${advice}</div>
        <div class="result-btns">
          <button class="btn btn-ghost" id="again">再测一次</button>
          <button class="btn btn-primary" id="back">完成 ✅</button>
        </div>
      </div>`;
    Snd.ding(true);
    UI.confetti(score >= 5 ? 40 : 20);
    lingSession = null;
    root.querySelector('#again').addEventListener('click', () => startLing(root));
    root.querySelector('#back').addEventListener('click', () => drawHome(root));
  }

  /* ---------- 普通游戏回合 ---------- */
  function drawRound(root) {
    const s = session;
    if (!s) return drawHome(root);   // 会话已退出（答题进位的延迟回调晚于退出）
    if (s.round >= ROUNDS) return drawSummary(root);
    s.q = s.game.gen();
    s.locked = false;
    s.seqIdx = 0;   // 两步指令：已点对第几个
    const initAnswer = s.q.sequence
      ? s.q.options.findIndex(o => o.label === s.q.sequence[0])
      : s.q.options.findIndex(o => o.correct);

    root.innerHTML = `
      <div class="panel listen-panel" id="round-panel" data-answer="${initAnswer}">
        <div class="round-head">
          <button class="btn btn-ghost btn-sm" id="quit">← 退出</button>
          <div class="round-title">${s.game.icon} ${s.game.name} <span class="stage-tag">${s.game.stage}</span></div>
          <div class="round-count">${s.round + 1} / ${ROUNDS}</div>
        </div>
        <div class="score-chip">答对 <b>${s.score}</b> 题</div>
        ${s.q.question ? `<div class="quiz-q">${s.q.question}</div>` : ''}
        ${s.q.show ? `<div class="quiz-q syl-word">${s.q.show}</div>` : ''}
        ${s.q.sequence ? `<div class="span-slots" id="seq-slots">${s.q.sequence.map((w, i) => `
          <div class="span-slot ${i === 0 ? 'next' : ''}"><div class="ss-n">第${i + 1}步</div><div class="ss-w">？</div></div>`).join('')}</div>` : ''}

        <button class="replay-btn" id="replay" title="再听一遍">
          <span class="replay-ic">🔊</span>
          <span>点我听声音</span>
        </button>

        <div class="answers" id="answers">
          ${s.q.options.map((o, i) => `
            <button class="answer-btn" data-i="${i}">
              <span class="ab-icon">${o.icon}</span>
              <span class="ab-label">${o.label}</span>
            </button>`).join('')}
        </div>
        <div class="feedback" id="fb"></div>
      </div>`;

    const replay = root.querySelector('#replay');
    const doPlay = () => {
      replay.classList.remove('pulse');
      void replay.offsetWidth;
      replay.classList.add('pulse');
      s.q.play();
    };
    replay.addEventListener('click', doPlay);
    setTimeout(doPlay, s.game.id === 'follow' ? 300 : 500);

    root.querySelector('#quit').addEventListener('click', () => {
      session = null;
      drawHome(root);
    });

    const fillSeqSlot = () => {
      const slots = root.querySelectorAll('#seq-slots .span-slot');
      const panel = root.querySelector('#round-panel');
      slots.forEach((sl, i) => {
        if (i < s.seqIdx) { sl.classList.add('filled'); sl.classList.remove('next'); sl.querySelector('.ss-w').textContent = s.q.sequence[i]; }
        else if (i === s.seqIdx) sl.classList.add('next');
      });
      const nextIdx = s.seqIdx < s.q.sequence.length ? s.q.options.findIndex(o => o.label === s.q.sequence[s.seqIdx]) : -1;
      if (panel) panel.dataset.answer = String(nextIdx);
    };

    root.querySelectorAll('.answer-btn').forEach(b =>
      b.addEventListener('click', () => {
        if (s.locked || b.classList.contains('used')) return;
        const opt = s.q.options[+b.dataset.i];
        const fb = root.querySelector('#fb');

        /* —— 两步指令：按顺序点选 —— */
        if (s.q.sequence) {
          const expected = s.q.sequence[s.seqIdx];
          if (opt.label === expected) {
            b.classList.add('right', 'used');
            s.seqIdx++;
            Snd.ding(true);
            UI.vibrate(40);
            fillSeqSlot();
            if (s.seqIdx >= s.q.sequence.length) {
              s.score++;
              fb.innerHTML = '<span class="fb-ok">✅ 两步都点对啦！</span>';
              UI.confetti(16);
              setTimeout(() => { s.round++; drawRound(root); }, 1100);
            } else {
              fb.innerHTML = `<span class="fb-ok">👍 第一步对！再点 ${s.q.sequence[s.seqIdx]}</span>`;
            }
            return;
          }
          // 顺序点错：提示正确顺序，不加分
          s.locked = true;
          b.classList.add('wrong', 'chosen');
          fb.innerHTML = `<span class="fb-no">❌ 顺序是：先${s.q.sequence[0]}，再${s.q.sequence[1]}，再听一遍～</span>`;
          Snd.ding(false);
          setTimeout(doPlay, 900);
          setTimeout(() => { s.round++; drawRound(root); }, 2100);
          return;
        }

        /* —— 普通单选题 —— */
        s.locked = true;
        const buttons = [...root.querySelectorAll('.answer-btn')];
        buttons.forEach((btn, i) => { if (s.q.options[i].correct) btn.classList.add('right'); });
        if (opt.correct) {
          b.classList.add('right', 'chosen');
          s.score++;
          fb.innerHTML = '<span class="fb-ok">✅ 对啦！</span>';
          Snd.ding(true);
          UI.vibrate(80);
          UI.confetti(16);
        } else {
          b.classList.add('wrong', 'chosen');
          fb.innerHTML = '<span class="fb-no">❌ 再听一听～绿色的才是答案</span>';
          Snd.ding(false);
          UI.vibrate([50, 60, 50]);
          setTimeout(doPlay, 900);
        }
        setTimeout(() => { s.round++; drawRound(root); }, opt.correct ? 1100 : 1900);
      }));
  }

  function drawSummary(root) {
    const s = session;
    const m = Store.data.module.listen;
    m.rounds += ROUNDS;
    m.correct += s.score;
    Store.addListenGame(s.game.id, s.score, s.noiseLv);
    Store.addCount('game');
    Store.addTrace('game', `${s.game.name} ${s.score}/${ROUNDS}`);
    Store.save();
    const stars = s.score >= 9 ? 3 : s.score >= 7 ? 2 : 1;
    Store.addStars(stars, 'listen');
    const praise = s.score >= 9 ? '你的小耳朵太厉害啦！' : s.score >= 7 ? '很棒，再来一局满分！' : '坚持玩完就是胜利，再练一练吧！';
    session = null;

    root.innerHTML = `
      <div class="panel center-panel">
        <div class="big-emoji">🎧</div>
        <h2>${s.game.name} 结束！</h2>
        <div class="sum-score">答对 <b>${s.score}</b> / ${ROUNDS} 题</div>
        <div class="stars-line">${'⭐'.repeat(stars)}</div>
        <p class="lead">${praise}</p>
        <div class="result-btns">
          <button class="btn btn-ghost" id="again">再玩一次</button>
          <button class="btn btn-primary" id="back">换一个游戏</button>
        </div>
      </div>`;
    Snd.ding(true);
    UI.confetti(36);
    root.querySelector('#again').addEventListener('click', () => {
      session = { game: s.game, round: 0, score: 0 };
      drawRound(root);
    });
    root.querySelector('#back').addEventListener('click', () => drawHome(root));
  }

  const view = {
    id: 'listen',
    render(root) { render(root); },
    startLing,          // 供首页推荐一键直达
    onLeave() { Snd.stopSpeak(); Snd.stopNoiseLoop(); },
  };
  return view;
})();
