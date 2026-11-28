'use strict';
/* ============================================================
 * 词语认知 · 分类看图学词（TTS + 合成音效）+ 图词配对游戏
 * ============================================================ */

window.Views = window.Views || {};

Views.words = (() => {
  const CATS = [
    {
      id: 'animal', name: '动物', icon: '🐾',
      items: [
        { w: '小狗', py: 'xiǎo gǒu', emoji: '🐶', snd: 'dog' },
        { w: '小猫', py: 'xiǎo māo', emoji: '🐱', snd: 'cat' },
        { w: '小鸟', py: 'xiǎo niǎo', emoji: '🐦', snd: 'bird' },
        { w: '小牛', py: 'xiǎo niú', emoji: '🐮', snd: 'cow' },
        { w: '小鸭', py: 'xiǎo yā', emoji: '🦆', snd: 'duck' },
        { w: '小鱼', py: 'xiǎo yú', emoji: '🐟' },
        { w: '七星瓢虫', py: 'qī xīng piáo chóng', emoji: '🐞' },
        { w: '大象', py: 'dà xiàng', emoji: '🐘' },
        { w: '熊猫', py: 'xióng māo', emoji: '🐼' },
      ],
    },
    {
      id: 'fruit', name: '水果', icon: '🍎',
      items: [
        { w: '苹果', py: 'píng guǒ', emoji: '🍎' },
        { w: '西瓜', py: 'xī guā', emoji: '🍉' },
        { w: '香蕉', py: 'xiāng jiāo', emoji: '🍌' },
        { w: '葡萄', py: 'pú táo', emoji: '🍇' },
        { w: '草莓', py: 'cǎo méi', emoji: '🍓' },
        { w: '桃子', py: 'táo zi', emoji: '🍑' },
        { w: '橘子', py: 'jú zi', emoji: '🍊' },
        { w: '梨', py: 'lí', emoji: '🍐' },
      ],
    },
    {
      id: 'food', name: '食物', icon: '🍚',
      items: [
        { w: '米饭', py: 'mǐ fàn', emoji: '🍚' },
        { w: '面条', py: 'miàn tiáo', emoji: '🍜' },
        { w: '鸡蛋', py: 'jī dàn', emoji: '🥚' },
        { w: '面包', py: 'miàn bāo', emoji: '🍞' },
        { w: '牛奶', py: 'niú nǎi', emoji: '🥛' },
        { w: '蛋糕', py: 'dàn gāo', emoji: '🎂' },
        { w: '糖果', py: 'táng guǒ', emoji: '🍬' },
        { w: '饼干', py: 'bǐng gān', emoji: '🍪' },
      ],
    },
    {
      id: 'traffic', name: '交通', icon: '🚗',
      items: [
        { w: '汽车', py: 'qì chē', emoji: '🚗', snd: 'car' },
        { w: '公交车', py: 'gōng jiāo chē', emoji: '🚌' },
        { w: '火车', py: 'huǒ chē', emoji: '🚂' },
        { w: '飞机', py: 'fēi jī', emoji: '✈️' },
        { w: '轮船', py: 'lún chuán', emoji: '🚢' },
        { w: '自行车', py: 'zì xíng chē', emoji: '🚲' },
        { w: '消防车', py: 'xiāo fáng chē', emoji: '🚒' },
        { w: '救护车', py: 'jiù hù chē', emoji: '🚑' },
      ],
    },
    {
      id: 'family', name: '家人', icon: '👨‍👩‍👧',
      items: [
        { w: '爸爸', py: 'bà ba', emoji: '👨' },
        { w: '妈妈', py: 'mā ma', emoji: '👩' },
        { w: '哥哥', py: 'gē ge', emoji: '👦' },
        { w: '姐姐', py: 'jiě jie', emoji: '👧' },
        { w: '弟弟', py: 'dì di', emoji: '🧒' },
        { w: '妹妹', py: 'mèi mei', emoji: '👶' },
        { w: '爷爷', py: 'yé ye', emoji: '👴' },
        { w: '奶奶', py: 'nǎi nai', emoji: '👵' },
        { w: '爷爷奶奶', py: 'yé ye nǎi nai', emoji: '👴👵' },
        { w: '爸爸妈妈', py: 'bà ba mā ma', emoji: '👨👩' },
      ],
    },
    {
      id: 'body', name: '身体', icon: '🖐️',
      items: [
        { w: '眼睛', py: 'yǎn jing', emoji: '👁️' },
        { w: '耳朵', py: 'ěr duo', emoji: '👂' },
        { w: '嘴巴', py: 'zuǐ ba', emoji: '👄' },
        { w: '鼻子', py: 'bí zi', emoji: '👃' },
        { w: '手', py: 'shǒu', emoji: '✋' },
        { w: '脚', py: 'jiǎo', emoji: '🦶' },
        { w: '头发', py: 'tóu fa', emoji: '💇' },
        { w: '牙齿', py: 'yá chǐ', emoji: '🦷' },
      ],
    },
    {
      id: 'clothes', name: '衣物', icon: '👕',
      items: [
        { w: '上衣', py: 'shàng yī', emoji: '👕' },
        { w: '裤子', py: 'kù zi', emoji: '👖' },
        { w: '裙子', py: 'qún zi', emoji: '👗' },
        { w: '鞋子', py: 'xié zi', emoji: '👟' },
        { w: '袜子', py: 'wà zi', emoji: '🧦' },
        { w: '帽子', py: 'mào zi', emoji: '👒' },
        { w: '手套', py: 'shǒu tào', emoji: '🧤' },
        { w: '围巾', py: 'wéi jīn', emoji: '🧣' },
      ],
    },
    {
      id: 'stationery', name: '文具', icon: '✏️',
      items: [
        { w: '铅笔', py: 'qiān bǐ', emoji: '✏️' },
        { w: '蜡笔', py: 'là bǐ', emoji: '🖍️' },
        { w: '尺子', py: 'chǐ zi', emoji: '📏' },
        { w: '本子', py: 'běn zi', emoji: '📓' },
        { w: '剪刀', py: 'jiǎn dāo', emoji: '✂️' },
        { w: '书包', py: 'shū bāo', emoji: '🎒' },
        { w: '画笔', py: 'huà bǐ', emoji: '🖌️' },
        { w: '文具盒', py: 'wén jù hé', emoji: '🧰' },
      ],
    },
    {
      id: 'color', name: '颜色', icon: '🎨',
      items: [
        { w: '红色', py: 'hóng sè', emoji: '🔴' },
        { w: '黄色', py: 'huáng sè', emoji: '🟡' },
        { w: '蓝色', py: 'lán sè', emoji: '🔵' },
        { w: '绿色', py: 'lǜ sè', emoji: '🟢' },
        { w: '黑色', py: 'hēi sè', emoji: '⚫' },
        { w: '白色', py: 'bái sè', emoji: '⚪' },
        { w: '紫色', py: 'zǐ sè', emoji: '🟣' },
        { w: '橙色', py: 'chéng sè', emoji: '🟠' },
      ],
    },
    {
      id: 'number', name: '数字', icon: '🔢',
      items: [
        { w: '一', py: 'yī', emoji: '1️⃣' },
        { w: '二', py: 'èr', emoji: '2️⃣' },
        { w: '三', py: 'sān', emoji: '3️⃣' },
        { w: '四', py: 'sì', emoji: '4️⃣' },
        { w: '五', py: 'wǔ', emoji: '5️⃣' },
        { w: '六', py: 'liù', emoji: '6️⃣' },
        { w: '七', py: 'qī', emoji: '7️⃣' },
        { w: '十', py: 'shí', emoji: '🔟' },
      ],
    },
    {
      id: 'verb', name: '动作', icon: '🏃',
      items: [
        { w: '睡觉', py: 'shuì jiào', emoji: '😴' },
        { w: '跑步', py: 'pǎo bù', emoji: '🏃' },
        { w: '跳舞', py: 'tiào wǔ', emoji: '💃' },
        { w: '画画', py: 'huà huà', emoji: '🎨' },
        { w: '唱歌', py: 'chàng gē', emoji: '🎤' },
        { w: '读书', py: 'dú shū', emoji: '📖' },
        { w: '洗手', py: 'xǐ shǒu', emoji: '🧼' },
        { w: '拍手', py: 'pāi shǒu', emoji: '👏' },
      ],
    },
    {
      id: 'adj', name: '反义词', icon: '⚖️',
      items: [
        { w: '大的', py: 'dà de', emoji: '🐘' },
        { w: '小的', py: 'xiǎo de', emoji: '🐭' },
        { w: '长的', py: 'cháng de', emoji: '🐍' },
        { w: '短的', py: 'duǎn de', emoji: '🐛' },
        { w: '高的', py: 'gāo de', emoji: '🦒' },
        { w: '矮的', py: 'ǎi de', emoji: '🐥' },
        { w: '快的', py: 'kuài de', emoji: '🐆' },
        { w: '慢的', py: 'màn de', emoji: '🐢' },
      ],
    },
    {
      id: 'weather', name: '天气', icon: '🌤️',
      items: [
        { w: '太阳', py: 'tài yáng', emoji: '☀️' },
        { w: '月亮', py: 'yuè liang', emoji: '🌙' },
        { w: '星星', py: 'xīng xing', emoji: '⭐' },
        { w: '白云', py: 'bái yún', emoji: '☁️' },
        { w: '下雨', py: 'xià yǔ', emoji: '🌧️' },
        { w: '下雪', py: 'xià xuě', emoji: '❄️' },
        { w: '刮风', py: 'guā fēng', emoji: '🌬️' },
        { w: '彩虹', py: 'cǎi hóng', emoji: '🌈' },
      ],
    },
    {
      id: 'place', name: '地点', icon: '📍',
      items: [
        { w: '家', py: 'jiā', emoji: '🏠' },
        { w: '学校', py: 'xué xiào', emoji: '🏫' },
        { w: '公园', py: 'gōng yuán', emoji: '🌳' },
        { w: '医院', py: 'yī yuàn', emoji: '🏥' },
        { w: '超市', py: 'chāo shì', emoji: '🛒' },
        { w: '车站', py: 'chē zhàn', emoji: '🚉' },
        { w: '图书馆', py: 'tú shū guǎn', emoji: '📚' },
        { w: '操场', py: 'cāo chǎng', emoji: '🏟️' },
      ],
    },
    {
      id: 'job', name: '职业', icon: '👩‍🚒',
      items: [
        { w: '医生', py: 'yī shēng', emoji: '🩺' },
        { w: '老师', py: 'lǎo shī', emoji: '👩‍🏫' },
        { w: '警察', py: 'jǐng chá', emoji: '👮' },
        { w: '消防员', py: 'xiāo fáng yuán', emoji: '🧑‍🚒' },
        { w: '厨师', py: 'chú shī', emoji: '👨‍🍳' },
        { w: '司机', py: 'sī jī', emoji: '🚕' },
        { w: '农民', py: 'nóng mín', emoji: '🧑‍🌾' },
        { w: '画家', py: 'huà jiā', emoji: '🎨' },
        /* 第一百零一轮职业拓展 ×8：社区服务与新兴职业，职业认知面翻倍 */
        { w: '护士', py: 'hù shi', emoji: '💉' },
        { w: '宇航员', py: 'yǔ háng yuán', emoji: '👨‍🚀' },
        { w: '邮递员', py: 'yóu dì yuán', emoji: '📮' },
        { w: '环卫工', py: 'huán wèi gōng', emoji: '🧹' },
        { w: '兽医', py: 'shòu yī', emoji: '🐾' },
        { w: '收银员', py: 'shōu yín yuán', emoji: '💳' },
        { w: '建筑工', py: 'jiàn zhù gōng', emoji: '👷' },
        { w: '教练', py: 'jiào liàn', emoji: '🏋️' },
      ],
    },
    {
      id: 'toy', name: '玩具游戏', icon: '🧸',
      items: [
        { w: '拼图', py: 'pīn tú', emoji: '🧩' },
        { w: '娃娃', py: 'wá wa', emoji: '🧸' },
        { w: '风筝', py: 'fēng zhēng', emoji: '🪁' },
        { w: '气球', py: 'qì qiú', emoji: '🎈' },
        { w: '木马', py: 'mù mǎ', emoji: '🎠' },
        { w: '滑梯', py: 'huá tī', emoji: '🛝' },
        { w: '跳绳', py: 'tiào shéng', emoji: '🪢' },
        { w: '捉迷藏', py: 'zhuō mí cáng', emoji: '🙈' },
        { w: '水桶', py: 'shuǐ tǒng', emoji: '🪣' },
      ],
    },
  ];

  let cat = CATS[0];
  let mode = 'learn';
  let storySession = null;   // {story, phase, frameIdx, slots, pool}
  let dialogueSession = null; // {sc, turn, log: [{who,emoji,text}]}

  /* 供 AAC 沟通板与听辨游戏使用的全局词库 */
  window.WORD_CATS = CATS;
  window.WORD_POOL = CATS.flatMap(c => c.items);
  const allItems = () => CATS.flatMap(c => c.items);

  function render(root) {
    if (mode === 'match') return drawMatch(root);
    if (mode === 'sentence') return drawSentence(root);
    if (mode === 'story') return drawStory(root);
    if (mode === 'dialogue') return drawDialogue(root);
    drawLearn(root);
  }

  /* ---------- 学一学 ---------- */
  function drawLearn(root) {
    const learned = Store.data.module.words.learned;
    root.innerHTML = `
      <div class="mode-tabs">
        <button class="tab-btn active" data-m="learn">📖 学一学</button>
        <button class="tab-btn" data-m="match">🧩 配对游戏</button>
        <button class="tab-btn" data-m="sentence">🏗️ 句子工厂</button>
        <button class="tab-btn" data-m="story">🎬 故事剧场</button>
        <button class="tab-btn" data-m="dialogue">💬 生活对话</button>
      </div>
      <div class="cat-chips">
        ${CATS.map(c => `<button class="chip ${c.id === cat.id ? 'active' : ''}" data-c="${c.id}">${c.icon} ${c.name}</button>`).join('')}
      </div>
      <div class="print-row">
        <button class="btn btn-ghost btn-sm" id="print-cards">🖨 打印「${cat.name}」词卡（${cat.items.length} 张）</button>
        <span class="muted small">A4 打印后沿虚线剪开，就是一套离线认知卡</span>
      </div>
      <div class="word-grid">
        ${cat.items.map((it, i) => `
          <button class="word-card ${learned.includes(it.w) ? 'learned' : ''}" data-i="${i}">
            <span class="wc-emoji">${it.emoji}</span>
            <span class="wc-word">${it.w}</span>
          </button>`).join('')}
      </div>`;
    root.querySelectorAll('.tab-btn').forEach(b =>
      b.addEventListener('click', () => { mode = b.dataset.m; render(root); }));
    root.querySelectorAll('.chip').forEach(c =>
      c.addEventListener('click', () => { cat = CATS.find(x => x.id === c.dataset.c); drawLearn(root); }));
    root.querySelector('#print-cards').addEventListener('click', () => printCards(cat));
    root.querySelectorAll('.word-card').forEach(b =>
      b.addEventListener('click', () => showItem(root, cat.items[+b.dataset.i])));
  }

  /* ---------- 词卡打印：A4 离线认知卡（沿虚线剪开） ---------- */
  function printCards(c) {
    Store.addPrint();   // 计入成就（即便弹窗被拦截也算一次打印意图）
    const w = window.open('', '_blank', 'width=820,height=900');
    if (!w) { UI.toast('弹窗被拦截，请允许弹窗后重试', '⚠️'); return; }
    const cards = c.items.map(it => `
      <div class="card">
        <div class="emoji">${it.emoji}</div>
        <div class="word">${it.w}</div>
        <div class="py">${it.py}</div>
      </div>`).join('');
    w.document.write(`<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8">
      <title>星语乐园 · ${c.name}词卡</title>
      <style>
        body { font-family: 'PingFang SC','Microsoft YaHei',sans-serif; padding: 24px; color: #333; }
        h2 { text-align: center; margin: 0 0 4px; }
        .sub { text-align: center; color: #999; font-size: 12px; margin-bottom: 16px; }
        .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0; }
        .card { border: 2px dashed #BBB; border-radius: 12px; margin: 5px; padding: 14px 6px; text-align: center;
          page-break-inside: avoid; break-inside: avoid; }
        .emoji { font-size: 52px; line-height: 1.2; }
        .word { font-size: 22px; font-weight: bold; margin-top: 6px; }
        .py { font-size: 14px; color: #888; margin-top: 2px; }
        .tip { margin-top: 14px; text-align: center; color: #999; font-size: 12px; }
        @media print { .tip { display: none; } }
      </style></head><body>
      <h2>${c.icon} ${c.name} · 认知词卡</h2>
      <div class="sub">星语乐园 · ${Store.data.settings.name} · ${Store.todayKey()}</div>
      <div class="grid">${cards}</div>
      <div class="tip">👆 沿虚线剪开使用：先看图说词，再翻过来考一考（打印窗口中按 Ctrl+P）</div>
      </body></html>`);
    w.document.close();
    w.focus();
    setTimeout(() => { try { w.print(); } catch (e) {} }, 400);
  }

  function showItem(root, it) {
    const learned = Store.data.module.words.learned;
    const first = !learned.includes(it.w);
    const saidList = Store.data.module.words.saidWords || [];
    const said = saidList.includes(it.w);
    const canRecognize = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
    const m = UI.modal({
      body: `
        <div class="item-detail">
          <div class="id-emoji bounce-in">${it.emoji}</div>
          <div class="id-word">${it.w} ${said ? '<span class="said-flag">🗣️ 会说</span>' : ''}</div>
          <div class="id-py">${it.py}</div>
          <div class="id-btns">
            <button class="btn btn-round" id="d-tts">🔊 听一听</button>
            ${it.snd ? '<button class="btn btn-round" id="d-snd">🎧 相关声音</button>' : ''}
            <button class="btn btn-round btn-primary" id="d-say">${canRecognize ? '🎤 我说说看' : '🎤 我会说'}</button>
          </div>
          <div class="say-word-zone" id="say-zone" style="margin-top:10px"></div>
        </div>`,
      actions: [{ label: '关闭', primary: true }],
      onClose: () => drawLearn(root),
    });
    const box = m.root;
    box.querySelector('#d-tts').addEventListener('click', () => { Snd.speak(it.w); });
    const sndBtn = box.querySelector('#d-snd');
    if (sndBtn) sndBtn.addEventListener('click', () => Snd.play(it.snd));

    const zone = box.querySelector('#say-zone');
    const markSaid = async () => {
      const isNew = Store.addSaidWord(it.w);
      if (isNew) Store.addStars(1, 'words');
      Snd.ding(true); UI.vibrate(60); UI.confetti(20);
      await UI.awardStars(1, '「' + it.w + '」说得真棒！');
      zone.innerHTML = '<div class="fb-ok">🗣️ 会说「' + it.w + '」啦！</div>';
      const flag = box.querySelector('.id-word');
      if (flag && !flag.querySelector('.said-flag')) flag.insertAdjacentHTML('beforeend', ' <span class="said-flag">🗣️ 会说</span>');
    };

    box.querySelector('#d-say').addEventListener('click', async () => {
      const res = await Snd.recognizeOnce(4500);
      if (res && res.heard != null) {
        const sim = Snd.textSimilar(res.heard, it.w);
        if (sim >= 0.6) {
          markSaid();
        } else {
          zone.innerHTML = `<div class="fb-no">🤖 好像听到的是「${escapeHtml(res.heard || '…')}」，再试一次！</div>`;
          Snd.ding(false);
        }
      } else {
        // 无语音识别：自评模式
        zone.innerHTML = `
          <div class="muted small">麦克风识别不可用——大声说完后，让爸爸妈妈点：</div>
          <div class="result-btns compact">
            <button class="btn btn-ghost btn-sm" id="d-notyet">还不太会</button>
            <button class="btn btn-primary btn-sm" id="d-yes">我说清楚了 ✅</button>
          </div>`;
        zone.querySelector('#d-yes').addEventListener('click', markSaid);
        zone.querySelector('#d-notyet').addEventListener('click', () => {
          zone.innerHTML = '<div class="muted small">没关系，多听几遍再说～</div>';
        });
      }
    });

    // 打开就播放一次读音
    Snd.speak(it.w);
    if (first) markLearned(it.w);
  }

  function markLearned(w) {
    const m = Store.data.module.words;
    if (m.learned.includes(w)) return;
    m.learned.push(w);
    Store.save();
    Store.addTrace('word', '学会「' + w + '」');
    Store.checkAchievements();
    UI.toast('学会「' + w + '」！', '📖');
  }

  /* ---------- 故事小剧场：先听故事，再排出正确顺序（叙事能力训练） ---------- */
  const STORIES = [
    {
      name: '小猫钓鱼', icon: '🎣',
      frames: [
        { e: '🐱', t: '小猫拿着鱼竿去钓鱼' },
        { e: '🎣', t: '它钓到了一条大鱼' },
        { e: '😋', t: '小猫吃鱼，真开心' },
      ],
      q: { q: '小猫用什么钓鱼？', opts: ['鱼竿', '大网', '水桶'], ans: 0 },
    },
    {
      name: '下雨了', icon: '🌧️',
      frames: [
        { e: '☁️', t: '天上飘来乌云' },
        { e: '🌧️', t: '哗啦啦，下雨了' },
        { e: '☂️', t: '我撑起小伞跑回家' },
      ],
      q: { q: '下雨了，"我"撑什么回家？', opts: ['小伞', '荷叶', '木板'] , ans: 0 },
    },
    {
      name: '分享的兔子', icon: '🥕',
      frames: [
        { e: '🐰', t: '小兔子拔了一个大萝卜' },
        { e: '🐿️', t: '它把萝卜分给小松鼠' },
        { e: '🤗', t: '两个好朋友都笑了' },
      ],
      q: { q: '小兔子把萝卜分给了谁？', opts: ['小松鼠', '小鸭子', '小猫'] , ans: 0 },
    },
    {
      name: '晚安月亮', icon: '🌙',
      frames: [
        { e: '🌙', t: '月亮升起来了' },
        { e: '🪥', t: '宝宝刷牙洗脸' },
        { e: '😴', t: '盖好被子，睡觉啦' },
      ],
      q: { q: '睡觉前宝宝先做了什么？', opts: ['刷牙洗脸', '看电视', '吃糖果'] , ans: 0 },
    },
    {
      name: '种小花', icon: '🌱',
      frames: [
        { e: '🌱', t: '把种子埋进土里' },
        { e: '💧', t: '每天给它浇浇水' },
        { e: '☀️', t: '太阳晒得暖暖的' },
        { e: '🌸', t: '开出一朵小花' },
      ],
      q: { q: '种子怎样才能开花？', opts: ['浇水晒太阳', '一直把它挖出来看', '什么也不做'] , ans: 0 },
    },
    {
      name: '小鸟学飞', icon: '🪶',
      frames: [
        { e: '🥚', t: '蛋壳裂开了' },
        { e: '🐣', t: '毛茸茸的小鸟出来了' },
        { e: '🪶', t: '它练习扇翅膀' },
        { e: '🕊️', t: '终于飞上了蓝天' },
      ],
      q: { q: '小鸟最后飞到了哪里？', opts: ['蓝天上', '大海里', '地洞里'] , ans: 0 },
    },
    {
      name: '去超市', icon: '🛒',
      frames: [
        { e: '🛒', t: '我推着购物车' },
        { e: '🍎', t: '挑了三个大苹果' },
        { e: '💰', t: '排队付钱' },
        { e: '🏠', t: '开心地回家啦' },
      ],
      q: { q: '在超市里挑了什么？', opts: ['三个大苹果', '三条小鱼', '三本书'] , ans: 0 },
    },
    {
      name: '晚饭时光', icon: '🍚',
      frames: [
        { e: '🍲', t: '妈妈在做晚饭' },
        { e: '🍽️', t: '我帮忙摆碗筷' },
        { e: '😋', t: '全家一起吃饭真香' },
        { e: '🧽', t: '吃完我帮忙擦桌子' },
      ],
      q: { q: '吃完晚饭"我"帮忙做了什么？', opts: ['擦桌子', '浇花', '喂鱼'] , ans: 0 },
    },
    {
      name: '第一次坐火车', icon: '🚂',
      frames: [
        { e: '🎫', t: '我拿着车票，和妈妈走进车站' },
        { e: '🚂', t: '火车呜呜地开来了' },
        { e: '🪟', t: '我靠窗坐着，看大树飞快地跑' },
        { e: '🏙️', t: '到站啦，火车慢慢停下来' },
      ],
      q: { q: '火车开的时候，"我"在做什么？', opts: ['靠窗看风景', '睡大觉', '大声唱歌'], ans: 0 },
    },
    {
      name: '分享玩具', icon: '🧸',
      frames: [
        { e: '🧸', t: '小伙伴来我家，我们都想玩小汽车' },
        { e: '🤝', t: '我们商量好，轮流交换玩具' },
        { e: '😄', t: '一起玩真开心，我们成了好朋友' },
      ],
      q: { q: '我们最后是怎么玩的？', opts: ['轮流交换玩具', '互相抢玩具', '各自回家'], ans: 0 },
    },
    {
      name: '下雨天在家玩', icon: '🌧️',
      frames: [
        { e: '🌧️', t: '下大雨了，不能去公园' },
        { e: '🏠', t: '我们在家搭积木城堡' },
        { e: '🎨', t: '我还画了一幅彩虹画' },
        { e: '🌈', t: '雨停了，天上真的出现了彩虹' },
      ],
      q: { q: '雨停之后发生了什么？', opts: ['天上出现彩虹', '开始打雷', '下起雪来'], ans: 0 },
    },
    {
      name: '帮妈妈买东西', icon: '🛍️',
      frames: [
        { e: '📝', t: '妈妈写了一张购物清单' },
        { e: '🛍️', t: '我拿着清单去小卖部，买了盐和鸡蛋' },
        { e: '👍', t: '妈妈夸我长大了，能帮家里做事了' },
      ],
      q: { q: '"我"拿什么去买东西？', opts: ['购物清单', '小汽车', '雨伞'], ans: 0 },
    },
    {
      name: '第一次去游泳馆', icon: '🏊',
      frames: [
        { e: '😨', t: '第一次来到游泳馆，我有点害怕' },
        { e: '🦸', t: '爸爸说"别怕，我在你身边"，我戴好泳镜下水了' },
        { e: '😄', t: '原来水这么好玩，我开心地打起了水花' },
      ],
      q: { q: '"我"一开始的心情是什么样的？', opts: ['有点害怕', '非常开心', '很想睡觉'], ans: 0 },
    },
    {
      name: '照顾小植物', icon: '🌱',
      frames: [
        { e: '🪴', t: '妈妈送我一盆小绿苗，让我照顾它' },
        { e: '💧', t: '我每天给它浇水，把它放到有太阳的地方' },
        { e: '🌸', t: '小绿苗开花啦，我骄傲地请全家来看' },
      ],
      q: { q: '"我"是怎么照顾小绿苗的？', opts: ['浇水晒太阳', '一直不理它', '天天拔它的叶子'], ans: 0 },
    },
    {
      /* 第一百零三轮：生活自理主题——整理书包（前备技能，入学自理） */
      name: '自己整理书包', icon: '🎒',
      frames: [
        { e: '📝', t: '晚上写完作业，我把课本和本子放整齐' },
        { e: '✏️', t: '铅笔、橡皮装进文具盒，水壶放侧袋' },
        { e: '😊', t: '书包整理好啦，明天上学不慌张！' },
      ],
      q: { q: '"我"把什么装进了文具盒？', opts: ['铅笔和橡皮', '玩具汽车', '好吃饼干'], ans: 0 },
    },
    {
      /* 第一百零三轮：生活自理主题——睡前洗漱刷牙（卫生习惯 + 顺序记忆） */
      name: '睡前洗漱刷牙', icon: '🪥',
      frames: [
        { e: '🛁', t: '睡觉时间快到了，我先去洗个热水澡' },
        { e: '🪥', t: '挤上牙膏，上刷刷下刷刷，刷够三分钟' },
        { e: '😴', t: '洗漱完钻进被窝，小嘴巴香香地睡着了' },
      ],
      q: { q: '刷完牙后"我"去做了什么？', opts: ['钻进被窝睡觉', '又去吃糖果', '继续看电视'], ans: 0 },
    },
  ];

  function drawStory(root) {
    if (storySession) {
      if (storySession.phase === 'listen') return drawStoryListen(root);
      if (storySession.phase === 'sort') return drawStorySort(root);
    }
    const total = Store.data.module.words.storyCount || 0;
    root.innerHTML = `
      <div class="mode-tabs">
        <button class="tab-btn" data-m="learn">📖 学一学</button>
        <button class="tab-btn" data-m="match">🧩 配对游戏</button>
        <button class="tab-btn" data-m="sentence">🏗️ 句子工厂</button>
        <button class="tab-btn active" data-m="story">🎬 故事剧场</button>
        <button class="tab-btn" data-m="dialogue">💬 生活对话</button>
      </div>
      ${UI.sectionTitle('🎬', '选一个故事：先听一听，再排出顺序！')}
      <div class="drama-grid">
        ${STORIES.map((s, i) => `
          <button class="drama-card" data-s="${i}">
            <div class="dc-icon">${s.icon}</div>
            <div class="dc-name">${s.name}</div>
            <div class="dc-desc">${s.frames.map(f => f.e).join(' ')}</div>
          </button>`).join('')}
      </div>
      <div class="panel mini-panel">
        <div class="sec-text">📚 已排出 ${total} 个故事${total >= 4 ? ' 🎖️ 故事小作家达成！' : ''}</div>
      </div>`;
    root.querySelectorAll('.tab-btn').forEach(b =>
      b.addEventListener('click', () => { mode = b.dataset.m; storySession = null; render(root); }));
    root.querySelectorAll('.drama-card').forEach(c =>
      c.addEventListener('click', () => {
        storySession = { story: STORIES[+c.dataset.s], phase: 'listen', frameIdx: 0 };
        drawStoryListen(root);
      }));
  }

  function drawStoryListen(root) {
    const { story, frameIdx } = storySession;
    const f = story.frames[frameIdx];
    root.innerHTML = `
      <div class="panel drama-panel">
        <div class="round-head">
          <button class="btn btn-ghost btn-sm" id="st-quit">← 退出</button>
          <div class="round-title">${story.icon} ${story.name} · 听一听</div>
          <div class="round-count">${frameIdx + 1} / ${story.frames.length}</div>
        </div>
        <div class="story-frame bounce-in">
          <div class="sf-emoji">${f.e}</div>
          <div class="sf-text">${f.t}</div>
        </div>
        <div class="story-dots">${story.frames.map((x, i) => `<span class="dot ${i <= frameIdx ? 'done' : ''} ${i === frameIdx ? 'now' : ''}"></span>`).join('')}</div>
        <div class="result-btns">
          <button class="btn btn-ghost" id="st-replay">🔊 再听一遍</button>
          <button class="btn btn-primary" id="st-next">${frameIdx === story.frames.length - 1 ? '听完了，去排顺序 →' : '下一句 →'}</button>
        </div>
      </div>`;
    Snd.speak(f.t);
    root.querySelector('#st-quit').addEventListener('click', () => { storySession = null; drawStory(root); });
    root.querySelector('#st-replay').addEventListener('click', () => Snd.speak(f.t, { rate: 0.75 }));
    root.querySelector('#st-next').addEventListener('click', () => {
      if (frameIdx === story.frames.length - 1) {
        storySession.phase = 'sort';
        storySession.slots = [];
        storySession.pool = story.frames.map((x, i) => ({ ...x, i })).sort(() => Math.random() - 0.5);
        drawStorySort(root);
      } else {
        storySession.frameIdx++;
        drawStoryListen(root);
      }
    });
  }

  function drawStorySort(root) {
    const { story, slots, pool } = storySession;
    const nextIdx = slots.length;
    root.innerHTML = `
      <div class="panel drama-panel">
        <div class="round-head">
          <button class="btn btn-ghost btn-sm" id="so-quit">← 退出</button>
          <div class="round-title">${story.icon} ${story.name} · 排顺序</div>
          <div class="round-count">${slots.length} / ${story.frames.length}</div>
        </div>
        <div class="match-tip">按故事的顺序，从第一句开始点！</div>
        <div class="story-slots">
          ${story.frames.map((f, i) => `
            <div class="story-slot ${i < slots.length ? 'filled' : ''} ${i === nextIdx ? 'next' : ''}">
              <div class="ss-idx">${i + 1}</div>
              ${i < slots.length ? `<div class="sf-emoji sm">${slots[i].e}</div><div class="ss-t">${slots[i].t}</div>` : '<div class="ss-empty">？</div>'}
            </div>`).join('')}
        </div>
        <div class="story-pool">
          ${pool.filter(p => !slots.includes(p)).map(p => `
            <button class="story-card" data-i="${p.i}">
              <span class="sc-emoji">${p.e}</span>
              <span class="sc-text">${p.t}</span>
            </button>`).join('')}
        </div>
        <div class="feedback" id="fb"></div>
      </div>`;
    root.querySelector('#so-quit').addEventListener('click', () => { storySession = null; drawStory(root); });
    root.querySelectorAll('.story-card').forEach(b =>
      b.addEventListener('click', () => {
        const p = storySession.pool.find(x => x.i === +b.dataset.i);
        const fb = root.querySelector('#fb');
        if (+b.dataset.i === nextIdx) {
          slots.push(p);
          Snd.ding(true); UI.vibrate(50); UI.confetti(10);
          if (slots.length === story.frames.length) {
            if (storySession.story.q) { storySession.phase = 'quiz'; return drawStoryQuiz(root); }
            return finishStory(root);
          }
          drawStorySort(root);
        } else {
          b.classList.add('nope');
          Snd.ding(false);
          fb.innerHTML = '<span class="fb-no">❌ 这一句不是第 ' + (nextIdx + 1) + ' 句，再想想～</span>';
          setTimeout(() => { if (b.isConnected) b.classList.remove('nope'); }, 500);
        }
      }));
  }

  /* ---------- 理解问答：排完顺序后回答一个关于故事的问题 ---------- */
  function drawStoryQuiz(root) {
    const { story } = storySession;
    const opts = story.q.opts.map((t, i) => ({ t, ok: i === story.q.ans })).sort(() => Math.random() - 0.5);
    root.innerHTML = `
      <div class="panel drama-panel">
        <div class="round-head">
          <button class="btn btn-ghost btn-sm" id="sq-quit">← 退出</button>
          <div class="round-title">${story.icon} ${story.name} · 理解问答</div>
          <div class="round-count">❓</div>
        </div>
        <div class="story-frames-mini">${story.frames.map(f => `<span title="${f.t}">${f.e}</span>`).join(' → ')}</div>
        <div class="quiz-q">🤔 ${story.q.q}</div>
        <div class="answers" id="sq-opts">
          ${opts.map((o, i) => `
            <button class="answer-btn" data-i="${i}" data-ok="${o.ok ? 1 : 0}">
              <span class="ab-label">${o.t}</span>
            </button>`).join('')}
        </div>
        <div class="feedback" id="fb"></div>
      </div>`;
    Snd.speak('考考你：' + story.q.q, { rate: 0.8 });
    root.querySelector('#sq-quit').addEventListener('click', () => { storySession = null; drawStory(root); });
    root.querySelectorAll('#sq-opts .answer-btn').forEach(b =>
      b.addEventListener('click', async () => {
        const fb = root.querySelector('#fb');
        if (+b.dataset.ok) {
          b.classList.add('right', 'chosen');
          Snd.ding(true); UI.vibrate(60); UI.confetti(16);
          Store.addStars(1, 'words');
          fb.innerHTML = '<span class="fb-ok">✅ 答对啦！你真的听懂了这个故事</span>';
          await UI.awardStars(1, '理解问答答对！');
          setTimeout(() => finishStory(root), 400);
        } else {
          b.classList.add('nope');
          Snd.ding(false);
          fb.innerHTML = '<span class="fb-no">❌ 再想一想故事里是怎么说的～</span>';
          Snd.speak(story.q.q, { rate: 0.75 });
          setTimeout(() => b.classList.remove('nope'), 500);
        }
      }));
  }

  async function finishStory(root) {
    const name = storySession.story.name;
    Store.addStoryDone();
    Store.addStars(2, 'words');
    storySession = null;
    root.innerHTML = `
      <div class="panel center-panel">
        <div class="big-emoji">🎖️</div>
        <h2>《${name}》排出顺序啦！</h2>
        <div class="stars-line">⭐⭐⭐</div>
        <p class="lead">你能看着图片，把故事讲给爸爸妈妈听吗？</p>
        <div class="result-btns">
          <button class="btn btn-ghost" id="again">再玩一次</button>
          <button class="btn btn-primary" id="back">换一个故事</button>
        </div>
      </div>`;
    UI.confetti(40);
    root.querySelector('#again').addEventListener('click', () => {
      const s = STORIES.find(x => x.name === name);
      storySession = { story: s, phase: 'listen', frameIdx: 0 };
      drawStoryListen(root);
    });
    root.querySelector('#back').addEventListener('click', () => drawStory(root));
  }

  /* ---------- 句子工厂：三格组句（主语+谓语+宾语） ---------- */
  const SENT_SUBJECTS = [
    { w: '我', emoji: '🙋' }, { w: '爸爸', emoji: '👨' }, { w: '妈妈', emoji: '👩' },
    { w: '老师', emoji: '👩‍🏫' }, { w: '小猫', emoji: '🐱' }, { w: '弟弟', emoji: '🧒' },
  ];
  const SENT_VERBS = [
    { w: '要吃', emoji: '🍽️', type: 'eat' },
    { w: '要喝', emoji: '🥤', type: 'drink' },
    { w: '要玩', emoji: '🎈', type: 'play' },
    { w: '喜欢', emoji: '💖', type: 'any' },
  ];
  const SENT_OBJS = {
    eat:   [{ w: '苹果', emoji: '🍎' }, { w: '米饭', emoji: '🍚' }, { w: '面条', emoji: '🍜' }, { w: '西瓜', emoji: '🍉' }, { w: '鸡蛋', emoji: '🥚' }, { w: '香蕉', emoji: '🍌' }],
    drink: [{ w: '水', emoji: '💧' }, { w: '牛奶', emoji: '🥛' }, { w: '果汁', emoji: '🧃' }],
    play:  [{ w: '球', emoji: '⚽' }, { w: '汽车', emoji: '🚗' }, { w: '积木', emoji: '🧱' }, { w: '泡泡', emoji: '🫧' }],
    any:   [],
  };
  SENT_OBJS.any = [...SENT_OBJS.eat, ...SENT_OBJS.drink, ...SENT_OBJS.play];
  /* 形容词（可选第四格：让句子变长，语言发育看句子长度 MLU） */
  const SENT_ADJS = [
    { w: '红色的', emoji: '🔴' }, { w: '大大的', emoji: '🔺' }, { w: '小小的', emoji: '🔻' },
    { w: '甜甜的', emoji: '🍬' }, { w: '圆圆的', emoji: '⭕' }, { w: '长长的', emoji: '📏' },
  ];

  let sentState = { sub: null, verb: null, obj: null, adj: null, session: 0 };

  function drawSentence(root) {
    const total = Store.data.module.words.sentences || 0;
    const s = sentState;
    const objPool = s.verb ? SENT_OBJS[s.verb.type] : [];
    const sentence = [s.sub, s.verb, s.adj, s.obj].filter(Boolean).map(x => x.w).join(' ');

    root.innerHTML = `
      <div class="mode-tabs">
        <button class="tab-btn" data-m="learn">📖 学一学</button>
        <button class="tab-btn" data-m="match">🧩 配对游戏</button>
        <button class="tab-btn active" data-m="sentence">🏗️ 句子工厂</button>
        <button class="tab-btn" data-m="story">🎬 故事剧场</button>
        <button class="tab-btn" data-m="dialogue">💬 生活对话</button>
      </div>

      <div class="panel sentence-panel">
        <div class="match-tip">点三个格子拼句子；加上<b>形容词</b>变长句，还能多拿 1 颗星！<span class="muted small">（谁 → 做什么 → 怎么样的 → 什么）</span></div>

        <div class="sent-slots">
          <div class="sent-slot" data-slot="sub">
            <div class="slot-label">谁</div>
            <div class="slot-val" id="slot-sub">${s.sub ? s.sub.emoji + ' ' + s.sub.w : '❓'}</div>
          </div>
          <div class="slot-arrow">➕</div>
          <div class="sent-slot" data-slot="verb">
            <div class="slot-label">做什么</div>
            <div class="slot-val" id="slot-verb">${s.verb ? s.verb.emoji + ' ' + s.verb.w : '❓'}</div>
          </div>
          <div class="slot-arrow">➕</div>
          <div class="sent-slot optional ${s.adj ? '' : 'empty'}" data-slot="adj">
            <div class="slot-label">怎么样的<span class="muted small">（选加）</span></div>
            <div class="slot-val" id="slot-adj">${s.adj ? s.adj.emoji + ' ' + s.adj.w : '＋'}</div>
          </div>
          <div class="slot-arrow">➕</div>
          <div class="sent-slot" data-slot="obj">
            <div class="slot-label">什么</div>
            <div class="slot-val" id="slot-obj">${s.obj ? s.obj.emoji + ' ' + s.obj.w : '❓'}</div>
          </div>
        </div>

        <div class="sent-result-line" id="sent-line">${sentence || '…'}</div>

        <div class="sent-pools">
          <div class="pool-row"><span class="pool-tag">① 谁：</span>
            ${SENT_SUBJECTS.map(x => `<button class="pool-chip ${s.sub === x ? 'on' : ''}" data-sub="${x.w}">${x.emoji}${x.w}</button>`).join('')}
          </div>
          <div class="pool-row"><span class="pool-tag">② 做什么：</span>
            ${SENT_VERBS.map(x => `<button class="pool-chip ${s.verb === x ? 'on' : ''}" data-verb="${x.w}">${x.emoji}${x.w}</button>`).join('')}
          </div>
          <div class="pool-row"><span class="pool-tag">③ 怎么样的：</span>
            ${SENT_ADJS.map(x => `<button class="pool-chip ${s.adj === x ? 'on' : ''}" data-adj="${x.w}">${x.emoji}${x.w}</button>`).join('')}
            ${s.adj ? '<button class="pool-chip" data-adj="">✖ 不用了</button>' : ''}
          </div>
          <div class="pool-row"><span class="pool-tag">④ 什么：</span>
            ${s.verb
              ? objPool.map(x => `<button class="pool-chip ${s.obj === x ? 'on' : ''}" data-obj="${x.w}">${x.emoji}${x.w}</button>`).join('')
              : '<span class="muted small">先选"做什么"，再选"什么"</span>'}
          </div>
        </div>

        <div class="result-btns">
          <button class="btn btn-ghost" id="sent-clear">清空 🔁</button>
          <button class="btn btn-round" id="sent-tts" ${sentence ? '' : 'disabled'}>🔊 听一听</button>
          <button class="btn btn-primary" id="sent-ok" ${(s.sub && s.verb && s.obj) ? '' : 'disabled'}>✅ 说对了！</button>
        </div>
        <div class="muted small">本次拼了 ${s.session} 个句子 · 累计 ${total} 个${total >= 10 ? ' 🏗️ 小小句子家达成！' : ''}</div>
      </div>`;

    root.querySelectorAll('.tab-btn').forEach(b =>
      b.addEventListener('click', () => { mode = b.dataset.m; render(root); }));

    root.querySelectorAll('[data-sub]').forEach(b =>
      b.addEventListener('click', () => { s.sub = SENT_SUBJECTS.find(x => x.w === b.dataset.sub); drawSentence(root); }));
    root.querySelectorAll('[data-verb]').forEach(b =>
      b.addEventListener('click', () => {
        s.verb = SENT_VERBS.find(x => x.w === b.dataset.verb);
        if (s.obj && !SENT_OBJS[s.verb.type].includes(s.obj)) s.obj = null; // 谓语变了，宾语可能不搭配
        drawSentence(root);
      }));
    root.querySelectorAll('[data-adj]').forEach(b =>
      b.addEventListener('click', () => {
        s.adj = b.dataset.adj ? SENT_ADJS.find(x => x.w === b.dataset.adj) : null;
        drawSentence(root);
      }));
    root.querySelectorAll('[data-obj]').forEach(b =>
      b.addEventListener('click', () => { s.obj = objPool.find(x => x.w === b.dataset.obj); drawSentence(root); }));

    root.querySelector('#sent-clear').addEventListener('click', () => {
      s.sub = s.verb = s.obj = s.adj = null;
      drawSentence(root);
    });
    root.querySelector('#sent-tts').addEventListener('click', () => {
      Snd.speak(sentence, { rate: 0.75 });
    });
    root.querySelector('#sent-ok').addEventListener('click', async () => {
      if (!(s.sub && s.verb && s.obj)) return;
      await Snd.speak(sentence + '！', { rate: 0.75 });
      s.session++;
      Store.addSentence();
      Store.addStars(1, 'words');
      if (s.adj) { Store.addStars(1, 'words'); UI.toast('用上形容词，长句奖励 +1 ⭐', '🌟'); }
      if (s.session % 5 === 0) { Store.addStars(1, 'words'); UI.confetti(40); }
      UI.vibrate(60);
      await UI.awardStars(s.adj ? 2 : 1, '句子：' + sentence);
      s.sub = s.verb = s.obj = s.adj = null;
      drawSentence(root);
    });
  }

  /* ---------- 图词配对（难度分级：lv1 四对 · lv2 六对 · lv3 翻牌记忆模式） ---------- */
  function drawMatch(root) {
    const lv = Store.getMatchLevel();
    const pairCount = lv >= 2 ? 6 : 4;
    const memoryMode = lv >= 3;

    if (memoryMode) return drawMatchMemory(root, pairCount);

    const picks = [...allItems()].sort(() => Math.random() - 0.5).slice(0, pairCount);
    const shuffled = [...picks].sort(() => Math.random() - 0.5);
    let selected = null, matched = 0, mistakes = 0;
    root.innerHTML = `
      <div class="mode-tabs">
        <button class="tab-btn" data-m="learn">📖 学一学</button>
        <button class="tab-btn active" data-m="match">🧩 配对游戏</button>
        <button class="tab-btn" data-m="sentence">🏗️ 句子工厂</button>
        <button class="tab-btn" data-m="story">🎬 故事剧场</button>
        <button class="tab-btn" data-m="dialogue">💬 生活对话</button>
      </div>
      <div class="panel match-panel">
        <div class="match-tip">先点一个<b>词语</b>，再点对应的<b>图画</b>${lv >= 2 ? `（难度 ${'⚡'.repeat(lv)} · ${pairCount} 对）` : ''}</div>
        <div class="match-cols">
          <div class="match-col" id="col-w">
            ${picks.map(p => `<button class="match-tile tile-word" data-w="${p.w}">${p.w}</button>`).join('')}
          </div>
          <div class="match-col" id="col-e">
            ${shuffled.map(p => `<button class="match-tile tile-emoji" data-w="${p.w}">${p.emoji}</button>`).join('')}
          </div>
        </div>
        <button class="btn btn-ghost btn-sm" id="newround">换一批 🔁</button>
      </div>`;
    root.querySelectorAll('.tab-btn').forEach(b =>
      b.addEventListener('click', () => { mode = b.dataset.m; render(root); }));
    root.querySelector('#newround').addEventListener('click', () => drawMatch(root));

    const tiles = [...root.querySelectorAll('.match-tile')];
    tiles.forEach(t => t.addEventListener('click', () => {
      if (t.classList.contains('ok') || t.classList.contains('sel')) return;
      if (t.classList.contains('tile-word')) {
        tiles.forEach(x => x.classList.remove('sel'));
        t.classList.add('sel');
        selected = t;
        Snd.speak(t.dataset.w, { rate: 1 });
      } else {
        if (!selected) { UI.toast('先选一个词语', '👆'); return; }
        if (selected.dataset.w === t.dataset.w) {
          selected.classList.remove('sel'); selected.classList.add('ok');
          t.classList.add('ok');
          Snd.ding(true); UI.vibrate(50);
          matched++;
          if (matched === picks.length) {
            Store.addMatchResult(mistakes === 0);
            Store.addStars(2, 'words');
            UI.confetti(40);
            UI.awardStars(2, mistakes === 0 ? '零失误全部配对！' : '全部配对成功！').then(() => drawMatch(root));
          }
        } else {
          mistakes++;
          t.classList.add('nope');
          Snd.ding(false);
          setTimeout(() => t.classList.remove('nope'), 500);
        }
        selected = null;
      }
    }));
  }

  /* ---------- 翻牌记忆模式（lv3）：全部盖住，翻开两张找词语↔图画配对 ---------- */
  function drawMatchMemory(root, pairCount) {
    const picks = [...allItems()].sort(() => Math.random() - 0.5).slice(0, pairCount);
    const cards = picks.flatMap(p => ([
      { w: p.w, face: p.w, kind: 'word' },
      { w: p.w, face: p.emoji, kind: 'emoji' },
    ])).sort(() => Math.random() - 0.5);
    let opened = [], matched = 0, mistakes = 0, lock = false;
    root.innerHTML = `
      <div class="mode-tabs">
        <button class="tab-btn" data-m="learn">📖 学一学</button>
        <button class="tab-btn active" data-m="match">🧩 配对游戏</button>
        <button class="tab-btn" data-m="sentence">🏗️ 句子工厂</button>
        <button class="tab-btn" data-m="story">🎬 故事剧场</button>
        <button class="tab-btn" data-m="dialogue">💬 生活对话</button>
      </div>
      <div class="panel match-panel">
        <div class="match-tip">🎴 翻牌记忆：翻开两张，找出<b>词语和它的图画</b>（难度 ⚡⚡⚡）</div>
        <div class="memory-grid" id="mem-grid">
          ${cards.map((c, i) => `
            <button class="mem-card" data-i="${i}" data-w="${c.w}">
              <span class="mem-back">🎴</span>
              <span class="mem-face ${c.kind}">${c.face}</span>
            </button>`).join('')}
        </div>
        <button class="btn btn-ghost btn-sm" id="newround">换一批 🔁</button>
      </div>`;
    root.querySelectorAll('.tab-btn').forEach(b =>
      b.addEventListener('click', () => { mode = b.dataset.m; render(root); }));
    root.querySelector('#newround').addEventListener('click', () => drawMatch(root));

    root.querySelectorAll('.mem-card').forEach(card =>
      card.addEventListener('click', () => {
        if (lock || card.classList.contains('open') || card.classList.contains('ok')) return;
        card.classList.add('open');
        Snd.speak(card.dataset.w, { rate: 1 });
        opened.push(card);
        if (opened.length < 2) return;
        lock = true;
        const [a, b] = opened;
        if (a.dataset.w === b.dataset.w && a !== b) {
          setTimeout(() => {
            a.classList.add('ok'); b.classList.add('ok');
            a.classList.remove('open'); b.classList.remove('open');
            Snd.ding(true); UI.vibrate(50);
            matched++;
            opened = []; lock = false;
            if (matched === pairCount) {
              Store.addMatchResult(mistakes === 0);
              Store.addStars(3, 'words');
              UI.confetti(50);
              UI.awardStars(3, mistakes === 0 ? '翻牌零失误！记忆小达人！' : '全部翻对啦！').then(() => drawMatch(root));
            }
          }, 350);
        } else {
          mistakes++;
          Snd.ding(false);
          setTimeout(() => {
            a.classList.remove('open'); b.classList.remove('open');
            opened = []; lock = false;
          }, 750);
        }
      }));
  }

  /* ---------- 生活对话：真实情景角色扮演（沟通泛化训练） ---------- */
  const DIALOGUES = [
    {
      id: 'greet', icon: '👋', name: '见面打招呼', place: '早上进幼儿园',
      turns: [
        { emoji: '👩', name: '老师', line: '小朋友，早上好呀！',
          opts: [{ t: '老师早上好！', ok: true }, { t: '老师再见！', ok: false }, { t: '我饿了。', ok: false }] },
        { emoji: '👩', name: '老师', line: '今天穿了新衣服，真精神！',
          opts: [{ t: '谢谢老师！', ok: true }, { t: '不好看。', ok: false }, { t: '你是谁呀？', ok: false }] },
        { emoji: '👩', name: '老师', line: '把书包放进小柜子，我们准备做操啦！',
          opts: [{ t: '好的，我马上放！', ok: true }, { t: '我不想做操。', ok: false }, { t: '书包是坏的。', ok: false }] },
      ],
    },
    {
      id: 'market', icon: '🛒', name: '超市买东西', place: '和妈妈在超市',
      turns: [
        { emoji: '🧑‍🌾', name: '售货员', line: '小朋友，想买什么呀？',
          opts: [{ t: '我想买牛奶。', ok: true }, { t: '我不知道。', ok: false }, { t: '你猜猜。', ok: false }] },
        { emoji: '🧑‍🌾', name: '售货员', line: '牛奶在这里，要几盒呢？',
          opts: [{ t: '要两盒，谢谢！', ok: true }, { t: '给我一百盒。', ok: false }, { t: '我不要了。', ok: false }] },
        { emoji: '🧑‍🌾', name: '售货员', line: '好嘞，一共六块钱。',
          opts: [{ t: '给你钱，谢谢阿姨！', ok: true }, { t: '我没有钱。', ok: false }, { t: '太贵了，不买了。', ok: false }] },
      ],
    },
    {
      id: 'restaurant', icon: '🍜', name: '餐厅点餐', place: '面馆里',
      turns: [
        { emoji: '👨‍🍳', name: '服务员', line: '你好！小朋友想吃点什么？',
          opts: [{ t: '我想吃面条。', ok: true }, { t: '我不饿。', ok: false }, { t: '你吃吧。', ok: false }] },
        { emoji: '👨‍🍳', name: '服务员', line: '面条马上就好，要喝水吗？',
          opts: [{ t: '请给我一杯水。', ok: true }, { t: '水是烫的！', ok: false }, { t: '给别人喝。', ok: false }] },
        { emoji: '👨‍🍳', name: '服务员', line: '面条来啦，请慢用！',
          opts: [{ t: '谢谢叔叔！', ok: true }, { t: '太难吃了。', ok: false }, { t: '端走！', ok: false }] },
      ],
    },
    {
      id: 'doctor', icon: '🩺', name: '看医生', place: '医院诊室',
      turns: [
        { emoji: '🩺', name: '医生', line: '小朋友，今天哪里不舒服呀？',
          opts: [{ t: '我耳朵有点疼。', ok: true }, { t: '我想去玩。', ok: false }, { t: '我不说。', ok: false }] },
        { emoji: '🩺', name: '医生', line: '哦？耳朵疼多久啦？',
          opts: [{ t: '从昨天开始疼的。', ok: true }, { t: '疼了一百年。', ok: false }, { t: '耳朵不疼。', ok: false }] },
        { emoji: '🩺', name: '医生', line: '我看了看，没关系。按时吃药，好好休息，很快就不疼了。',
          opts: [{ t: '好的，谢谢医生！', ok: true }, { t: '我不要吃药。', ok: false }, { t: '药是苦的，哼！', ok: false }] },
      ],
    },
    {
      id: 'friend', icon: '🤝', name: '交朋友', place: '幼儿园操场',
      turns: [
        { emoji: '🧒', name: '小伙伴', line: '你好！我可以和你一起玩吗？',
          opts: [{ t: '好呀，一起玩吧！', ok: true }, { t: '不行，你走开。', ok: false }, { t: '你是谁呀？', ok: false }] },
        { emoji: '🧒', name: '小伙伴', line: '太好了！我们搭积木好不好？',
          opts: [{ t: '好！我们一起搭城堡。', ok: true }, { t: '积木是我的。', ok: false }, { t: '你自己玩吧。', ok: false }] },
        { emoji: '🧒', name: '小伙伴', line: '哇，你搭的城堡真好看！',
          opts: [{ t: '谢谢！你也来搭一个。', ok: true }, { t: '不能碰我的城堡！', ok: false }, { t: '不好看。', ok: false }] },
      ],
    },
    {
      id: 'school', icon: '🎒', name: '上学问候', place: '早上校门口',
      turns: [
        { emoji: '👴', name: '门卫爷爷', line: '小朋友早！今天自己背书包来的呀？',
          opts: [{ t: '爷爷早上好！是我自己背的。', ok: true }, { t: '我不想上学。', ok: false }, { t: '书包是妈妈的。', ok: false }] },
        { emoji: '👩‍🏫', name: '老师', line: '早上好！把作业本交给老师吧。',
          opts: [{ t: '老师早上好，作业在这里。', ok: true }, { t: '给你钱。', ok: false }, { t: '我不认识你。', ok: false }] },
        { emoji: '🧒', name: '同学', line: '你好！今天课间我们一起玩好吗？',
          opts: [{ t: '好呀，课间见！', ok: true }, { t: '我不想理你。', ok: false }, { t: '现在就放学了吗？', ok: false }] },
      ],
    },
    {
      id: 'phone', icon: '☎️', name: '打电话', place: '和外婆视频通话',
      turns: [
        { emoji: '👵', name: '外婆', line: '喂？是宝宝吗？',
          opts: [{ t: '外婆好！是我呀。', ok: true }, { t: '你是谁呀？', ok: false }, { t: '我不说话。', ok: false }] },
        { emoji: '👵', name: '外婆', line: '宝宝最近听话吗？',
          opts: [{ t: '我很听话，还学会新手语了！', ok: true }, { t: '我不告诉你。', ok: false }, { t: '外婆再见。', ok: false }] },
        { emoji: '👵', name: '外婆', line: '真乖！周末回来看外婆好吗？',
          opts: [{ t: '好！周末见，外婆再见！', ok: true }, { t: '我不要去。', ok: false }, { t: '外婆给我钱。', ok: false }] },
      ],
    },
    {
      id: 'library', icon: '🤫', name: '去图书馆看书', place: '少儿图书馆',
      /* 第一百轮升级：安静规则 + 听不清请求重复 + 归位礼仪（台词联动词库「图书馆/读书」） */
      turns: [
        { emoji: '👩', name: '管理员阿姨', line: '欢迎来到图书馆！图书馆里要安安静静的，你想看什么书呀？',
          opts: [{ t: '阿姨好！我想看小动物的图画书。', ok: true }, { t: '大声喊：我要看书！', ok: false }, { t: '在书架之间跑来跑去。', ok: false }] },
        { emoji: '👦', name: '邻座小哥哥', line: '（小声地）你的书真好看，我们可以一起读书吗？',
          opts: [{ t: '小哥哥你说得太小声，我没听清，再说一遍好吗？', ok: true }, { t: '假装听懂了点点头。', ok: false }, { t: '把书抢过来看。', ok: false }] },
        { emoji: '👩', name: '管理员阿姨', line: '图书馆要闭馆啦，请把书放回原来的地方，下次再来看哦。',
          opts: [{ t: '谢谢阿姨！我把书放好，下次再来。', ok: true }, { t: '把书随手扔在桌子上。', ok: false }, { t: '偷偷把书塞进书包带走。', ok: false }] },
      ],
    },
    {
      id: 'sports', icon: '⚽', name: '运动课', place: '操场运动课',
      turns: [
        { emoji: '👩‍🏫', name: '老师', line: '今天运动课踢足球，谁想试一试？',
          opts: [{ t: '老师，我想试一试！', ok: true }, { t: '我不想动。', ok: false }, { t: '足球是坏的。', ok: false }] },
        { emoji: '🧒', name: '同学', line: '刚才那球踢得真好！',
          opts: [{ t: '谢谢！你也很棒！', ok: true }, { t: '哼，你踢得很差。', ok: false }, { t: '不要跟我说话。', ok: false }] },
        { emoji: '👩‍🏫', name: '老师', line: '运动完记得喝水、擦汗哦。',
          opts: [{ t: '好的，谢谢老师！', ok: true }, { t: '水是苦的。', ok: false }, { t: '我不擦汗。', ok: false }] },
      ],
    },
    {
      id: 'crossing', icon: '🚸', name: '过马路安全', place: '路口斑马线',
      turns: [
        { emoji: '👮', name: '交警叔叔', line: '小朋友，过马路要先看什么呀？',
          opts: [{ t: '先看红绿灯，绿灯才能走。', ok: true }, { t: '闭着眼睛跑过去。', ok: false }, { t: '看手机走过去。', ok: false }] },
        { emoji: '👨', name: '爸爸', line: '绿灯亮了，路上没车也要怎么做？',
          opts: [{ t: '走斑马线，牵着你的手慢慢走。', ok: true }, { t: '快点跑过去。', ok: false }, { t: '从汽车中间穿过去。', ok: false }] },
        { emoji: '👮', name: '交警叔叔', line: '真棒！过马路时耳朵要……',
          opts: [{ t: '仔细听，有没有汽车按喇叭。', ok: true }, { t: '戴上耳机听音乐。', ok: false }, { t: '大声喊叫。', ok: false }] },
      ],
    },
    {
      id: 'barber', icon: '💈', name: '去理发店', place: '理发店',
      turns: [
        { emoji: '💈', name: '理发师', line: '小朋友好！想剪什么样的头发呀？',
          opts: [{ t: '叔叔好！剪短一点，凉快。', ok: true }, { t: '把我剪成光头。', ok: false }, { t: '我不说话。', ok: false }] },
        { emoji: '💈', name: '理发师', line: '剪到耳朵旁边会痒痒的，忍一下好吗？',
          opts: [{ t: '好的，我不乱动。', ok: true }, { t: '我要大叫着跑掉。', ok: false }, { t: '把剪刀抢过来。', ok: false }] },
        { emoji: '👩', name: '妈妈', line: '剪好啦，真精神！跟叔叔说什么？',
          opts: [{ t: '谢谢叔叔，再见！', ok: true }, { t: '什么都不说就走。', ok: false }, { t: '头发好丑！', ok: false }] },
      ],
    },
    {
      id: 'picnic', icon: '🧺', name: '去公园野餐', place: '公园草坪',
      turns: [
        { emoji: '👩', name: '妈妈', line: '今天天气真好，我们去公园野餐吧！',
          opts: [{ t: '太好了！我来拿野餐垫。', ok: true }, { t: '我要在家看电视。', ok: false }, { t: '公园是坏地方。', ok: false }] },
        { emoji: '🧒', name: '小伙伴', line: '可以尝一尝你的三明治吗？',
          opts: [{ t: '可以！我们一起吃。', ok: true }, { t: '不行，都是我的。', ok: false }, { t: '你自己去买。', ok: false }] },
        { emoji: '👩', name: '妈妈', line: '吃完了记得把垃圾收到袋子里哦。',
          opts: [{ t: '好的，公园要干干净净的。', ok: true }, { t: '扔在草地上。', ok: false }, { t: '让别人捡。', ok: false }] },
      ],
    },
    {
      id: 'umbrella', icon: '☂️', name: '下雨天借伞', place: '幼儿园门口',
      turns: [
        { emoji: '🌧️', name: '老师', line: '下雨了，你没带伞怎么办呀？',
          opts: [{ t: '老师，可以借我一把伞吗？', ok: true }, { t: '我就淋雨跑回家。', ok: false }, { t: '把别人的伞抢来。', ok: false }] },
        { emoji: '🧒', name: '小伙伴', line: '我们一起打这把伞走吧！',
          opts: [{ t: '好呀，谢谢你！', ok: true }, { t: '伞给我一个人打。', ok: false }, { t: '我不要跟你走。', ok: false }] },
        { emoji: '👩', name: '妈妈', line: '到家啦，明天记得自己带伞哦。',
          opts: [{ t: '好的，我记住啦！', ok: true }, { t: '明天还要忘。', ok: false }, { t: '都怪妈妈没提醒我。', ok: false }] },
      ],
    },
    {
      id: 'bus', icon: '🚌', name: '坐公交车', place: '公交车站',
      turns: [
        { emoji: '👨‍✈️', name: '司机', line: '车来啦，大家排好队，一个一个上车哦。',
          opts: [{ t: '好的，我们排队上车。', ok: true }, { t: '我要第一个冲上去！', ok: false }, { t: '从后门挤上去。', ok: false }] },
        { emoji: '👨‍✈️', name: '司机', line: '小朋友坐好扶稳，还有三站就到公园啦。',
          opts: [{ t: '谢谢叔叔！我听不清报站，到站请提醒我一下好吗？', ok: true }, { t: '知道了。', ok: false }, { t: '我不喜欢坐公交车。', ok: false }] },
        { emoji: '👵', name: '老奶奶', line: '哎呀，车上没有空座位了。',
          opts: [{ t: '奶奶，您坐我这个位置吧！', ok: true }, { t: '假装没看见。', ok: false }, { t: '我先抢着坐。', ok: false }] },
      ],
    },
    {
      id: 'dentist', icon: '🦷', name: '看牙医', place: '牙科诊所',
      turns: [
        { emoji: '👨‍⚕️', name: '牙医', line: '小朋友，张开嘴巴，我看看你的小牙齿。',
          opts: [{ t: '好的，啊——', ok: true }, { t: '我不要看牙！', ok: false }, { t: '把嘴巴闭得紧紧的。', ok: false }] },
        { emoji: '😷', name: '牙医', line: '（戴着口罩，声音闷闷的）小朋友，现在感觉怎么样呀？',
          opts: [{ t: '医生，我看不到您的嘴巴，可以慢一点再说一遍吗？', ok: true }, { t: '点点头混过去。', ok: false }, { t: '不理他。', ok: false }] },
        { emoji: '👨‍⚕️', name: '牙医', line: '真勇敢！小牙齿刷得挺干净，要保持每天刷两次哦。',
          opts: [{ t: '谢谢医生，我每天早晚都刷牙！', ok: true }, { t: '刷牙太麻烦了。', ok: false }, { t: '下次不来了。', ok: false }] },
      ],
    },
    {
      id: 'vegmarket', icon: '🥬', name: '去菜市场买菜', place: '菜市场摊位',
      turns: [
        { emoji: '🧑‍🌾', name: '摊主', line: '（周围人声嘈杂）小朋友，想买点什么菜呀？',
          opts: [{ t: '叔叔好！我想买一棵白菜。', ok: true }, { t: '随便指一下，不说话。', ok: false }, { t: '快点给我菜！', ok: false }] },
        { emoji: '🧑‍🌾', name: '摊主', line: '（叫卖声很响，听不太清）要大的还是小的呀？',
          opts: [{ t: '叔叔，这里太吵了，请您慢一点再说一遍好吗？', ok: true }, { t: '随便点点头说"要"。', ok: false }, { t: '哼，听不见，不买了！', ok: false }] },
        { emoji: '👩', name: '妈妈', line: '白菜买好啦，该对叔叔说什么呀？',
          opts: [{ t: '谢谢叔叔，再见！', ok: true }, { t: '拿起菜扭头就走。', ok: false }, { t: '什么都不说。', ok: false }] },
      ],
    },
    {
      id: 'neighbor', icon: '🐕', name: '小区散步遇邻居', place: '小区花园',
      turns: [
        { emoji: '👩', name: '邻居阿姨', line: '哟，是小宝呀，出来散步啦？',
          opts: [{ t: '阿姨好！我和妈妈在散步。', ok: true }, { t: '低着头跑过去。', ok: false }, { t: '假装没看见。', ok: false }] },
        { emoji: '🐕', name: '邻居阿姨', line: '（旁边的小狗汪汪叫）今天天气真好呀！',
          opts: [{ t: '阿姨，小狗叫得太吵我没听清，您再说一遍好吗？', ok: true }, { t: '假装听懂了点点头。', ok: false }, { t: '我不想跟你说话。', ok: false }] },
        { emoji: '🐕', name: '邻居阿姨', line: '来和小狗打个招呼吧，它很乖的。',
          opts: [{ t: '小狗你好！我可以轻轻摸摸它吗？', ok: true }, { t: '伸手就去抓小狗。', ok: false }, { t: '吓得躲到妈妈身后。', ok: false }] },
      ],
    },
    {
      id: 'photo', icon: '📸', name: '去照相馆拍照', place: '照相馆',
      turns: [
        { emoji: '📷', name: '摄影师', line: '小朋友，看镜头，笑一个～',
          opts: [{ t: '好的，茄子——😀', ok: true }, { t: '闭上眼睛不动。', ok: false }, { t: '扭头躲开镜头。', ok: false }] },
        { emoji: '📷', name: '摄影师', line: '（隔着布帘大声喊）往左边一点，再往左边！',
          opts: [{ t: '叔叔，我听不清您说什么，可以走近一点再说吗？', ok: true }, { t: '随便乱动一下。', ok: false }, { t: '不理他，自己乱站。', ok: false }] },
        { emoji: '👩', name: '妈妈', line: '照片洗出来啦，拍得真好！该对叔叔说什么呀？',
          opts: [{ t: '谢谢叔叔，拍得真好！', ok: true }, { t: '照片一点也不好看。', ok: false }, { t: '拿起照片就走。', ok: false }] },
      ],
    },
    {
      id: 'taxi', icon: '🚕', name: '雨天坐出租车', place: '出租车上',
      turns: [
        { emoji: '🧑‍✈️', name: '司机', line: '下雨天路上堵，小朋友坐好扶稳哦。',
          opts: [{ t: '好的，谢谢叔叔。', ok: true }, { t: '在座位上跳来跳去。', ok: false }, { t: '乱按车窗按钮。', ok: false }] },
        { emoji: '🧑‍✈️', name: '司机', line: '（雨点打在车顶哗哗响）小朋友，到哪儿下车呀？',
          opts: [{ t: '叔叔，雨声太吵我听不清——我们去人民医院门口。', ok: true }, { t: '小声随便说一个地方。', ok: false }, { t: '不说话。', ok: false }] },
        { emoji: '🧑‍✈️', name: '司机', line: '医院到了，路上滑，慢点下车。',
          opts: [{ t: '谢谢叔叔，再见！', ok: true }, { t: '推开车门就跑。', ok: false }, { t: '什么都不说。', ok: false }] },
      ],
    },
    {
      /* 第一百轮新增：药店——口罩读唇自我倡导（听障儿童真实高频痛点） */
      id: 'pharmacy', icon: '💊', name: '去药店买药', place: '社区药店',
      turns: [
        { emoji: '👩‍⚕️', name: '药师阿姨', line: '小朋友你好，今天是不舒服来看医生吗？',
          opts: [{ t: '阿姨好，我耳朵有点不舒服，妈妈带我来买药。', ok: true }, { t: '自己去乱拿药架上的药。', ok: false }, { t: '在药店里面大声跑跳。', ok: false }] },
        { emoji: '👩‍⚕️', name: '药师阿姨', line: '（戴着口罩）这个药一天吃三次，每次吃半包，饭后吃。',
          opts: [{ t: '阿姨，您戴着口罩我看不清嘴巴，可以说慢一点吗？', ok: true }, { t: '没听清也随便点点头。', ok: false }, { t: '转身就跑出药店。', ok: false }] },
        { emoji: '👩‍⚕️', name: '药师阿姨', line: '药拿好啦！回家按时吃药、好好睡觉，很快就会好的。',
          opts: [{ t: '谢谢阿姨！我会按时吃药，好好休息。', ok: true }, { t: '嫌药苦，偷偷把药扔掉。', ok: false }, { t: '自己再多拿一颗吃。', ok: false }] },
      ],
    },
  ];

  /* 供「我会说话 · 复述挑战」使用的句子库（对话台词 + 故事句子）
     注意：必须放在 DIALOGUES 声明之后（const 存在暂时性死区） */
  window.SHADOW_SENTS = [
    ...DIALOGUES.flatMap(d => d.turns.map(t => t.line)),
    ...STORIES.flatMap(s => s.frames.map(f => f.t)),
  ];
  /* 第八十九轮：复述挑战定向扩容——中长句 16 句（复诊/课堂/家庭/安全/情绪主题，进入「全部」来源） */
  window.SHADOW_EXTRA = [
    '我明天要去医院复查耳朵',
    '上课的时候要看着老师的嘴巴',
    '听到大声音要捂住耳朵保护它',
    '爸爸每天送我到学校门口',
    '睡觉前要把助听器放进小盒子',
    '下雨天路滑，走路要慢一点',
    '我不会说的话可以用手指一指',
    '过马路要先停下来看红绿灯',
    '奶奶做的面条是最好吃的',
    '我的小耳朵要每天检查才放心',
    '老师夸我今天读课文很大声',
    '和小伙伴轮流玩才开心',
    '洗澡的时候不能戴助听器',
    '我不舒服要告诉妈妈哪里疼',
    '医生说我的耳朵保护得很好',
    '晚上讲故事的时间是我最喜欢的',
    /* 第一百零一轮：职业主题 ×4——与词库职业拓展词联动，进入复述挑战「全部」来源 */
    '护士阿姨帮我量了体温',
    '邮递员叔叔送来了一个大包裹',
    '环卫工人把马路扫得干干净净',
    '教练教我们游泳前要先做热身',
  ];
  window.SHADOW_SENTS = [...window.SHADOW_SENTS, ...window.SHADOW_EXTRA];
  /* 分来源句集（供复述挑战按情景抽题） */
  window.SHADOW_SRC_D = DIALOGUES.flatMap(d => d.turns.map(t => t.line));
  window.SHADOW_SRC_S = STORIES.flatMap(s => s.frames.map(f => f.t));

  function drawDialogue(root) {
    if (dialogueSession) return drawDialoguePlay(root);
    const doneMap = Store.data.module.words.dialogues || {};
    const total = Object.values(doneMap).reduce((s, x) => s + x, 0);
    root.innerHTML = `
      <div class="mode-tabs">
        <button class="tab-btn" data-m="learn">📖 学一学</button>
        <button class="tab-btn" data-m="match">🧩 配对游戏</button>
        <button class="tab-btn" data-m="sentence">🏗️ 句子工厂</button>
        <button class="tab-btn" data-m="story">🎬 故事剧场</button>
        <button class="tab-btn active" data-m="dialogue">💬 生活对话</button>
      </div>
      ${UI.sectionTitle('💬', '选一个情景：听对方说话，选合适的回答！')}
      <div class="drama-grid">
        ${DIALOGUES.map((sc, i) => `
          <button class="drama-card" data-d="${i}">
            <div class="dc-icon">${sc.icon}</div>
            <div class="dc-name">${sc.name}</div>
            <div class="dc-desc">${sc.place} · ${sc.turns.length} 轮对话${doneMap[sc.id] ? ` · 完成过 ${doneMap[sc.id]} 次` : ''}</div>
          </button>`).join('')}
      </div>
      <div class="panel mini-panel">
        <div class="sec-text">🗣️ 情景对话累计完成 <b>${total}</b> 次 · 建议先听完整句再选，选完大声跟读一遍</div>
      </div>`;
    root.querySelectorAll('.tab-btn').forEach(b =>
      b.addEventListener('click', () => { mode = b.dataset.m; render(root); }));
    root.querySelectorAll('.drama-card').forEach(c =>
      c.addEventListener('click', () => {
        dialogueSession = { sc: DIALOGUES[+c.dataset.d], turn: 0, log: [] };
        drawDialoguePlay(root);
      }));
  }

  function drawDialoguePlay(root) {
    const s = dialogueSession;
    if (s.turn >= s.sc.turns.length) return drawDialogueEnd(root);
    const t = s.sc.turns[s.turn];
    const rows = s.log.map(m => `
      <div class="dl-row ${m.who === 'me' ? 'me' : ''}">
        <span class="dl-ava">${m.emoji}</span>
        <div class="dl-bubble">${m.text}</div>
      </div>`).join('');
    root.innerHTML = `
      <div class="panel drama-panel" id="dl-panel">
        <div class="round-head">
          <button class="btn btn-ghost btn-sm" id="dl-quit">← 退出</button>
          <div class="round-title">${s.sc.icon} ${s.sc.name} · ${s.sc.place}</div>
          <div class="round-count">${s.turn + 1} / ${s.sc.turns.length}</div>
        </div>
        <div class="dl-chat" id="dl-chat">
          ${rows}
          <div class="dl-row bounce-in">
            <span class="dl-ava">${t.emoji}</span>
            <div class="dl-bubble"><b>${t.name}：</b>${t.line}</div>
          </div>
        </div>
        <div class="quiz-q">这时候你说什么？</div>
        <div class="answers dl-opts" id="dl-opts">
          ${t.opts.map((o, i) => `
            <button class="answer-btn" data-i="${i}" data-ok="${o.ok ? 1 : 0}">
              <span class="ab-label">${o.t}</span>
            </button>`).join('')}
        </div>
        <div class="feedback" id="fb"></div>
        <div class="result-btns compact">
          <button class="btn btn-ghost btn-sm" id="dl-replay">🔊 再听一遍对方的话</button>
        </div>
      </div>`;

    const say = () => Snd.speak(t.line, { rate: 0.85 });
    setTimeout(say, 350);
    root.querySelector('#dl-replay').addEventListener('click', say);
    root.querySelector('#dl-quit').addEventListener('click', () => { dialogueSession = null; drawDialogue(root); });

    root.querySelectorAll('#dl-opts .answer-btn').forEach(b =>
      b.addEventListener('click', () => {
        if (s.locked) return;
        const opt = t.opts[+b.dataset.i];
        const fb = root.querySelector('#fb');
        if (opt.ok) {
          s.locked = true;
          b.classList.add('right', 'chosen');
          s.log.push({ who: 'other', emoji: t.emoji, text: t.line });
          s.log.push({ who: 'me', emoji: Store.data.settings.avatar || '🐻', text: opt.t });
          Snd.speak(opt.t, { rate: 0.8 });
          Snd.ding(true); UI.vibrate(60); UI.confetti(12);
          fb.innerHTML = '<span class="fb-ok">✅ 说得真好！</span>';
          setTimeout(() => { s.turn++; s.locked = false; drawDialoguePlay(root); }, 1500);
        } else {
          b.classList.add('nope');
          Snd.ding(false); UI.vibrate([40, 50, 40]);
          fb.innerHTML = '<span class="fb-no">❌ 想一想：这样回答礼貌吗？再选一次～</span>';
          setTimeout(() => b.classList.remove('nope'), 500);
        }
      }));
  }

  async function drawDialogueEnd(root) {
    const s = dialogueSession;
    const name = s.sc.name;
    Store.addDialogue(s.sc.id);
    Store.addStars(2, 'words');
    dialogueSession = null;
    root.innerHTML = `
      <div class="panel center-panel">
        <div class="big-emoji">💬</div>
        <h2>「${name}」对话完成！</h2>
        <div class="stars-line">⭐⭐</div>
        <p class="lead">你在真实情景里说对了每一句话！</p>
        <p class="muted small">👨‍👩‍👧 下次真的去超市、去医院时，试着像刚才一样说——生活中说出来才算真正学会哦。</p>
        <div class="result-btns">
          <button class="btn btn-ghost" id="again">再练一次</button>
          <button class="btn btn-primary" id="back">换一个情景</button>
        </div>
      </div>`;
    Snd.ding(true);
    UI.confetti(36);
    const sc = DIALOGUES.find(x => x.name === name);
    root.querySelector('#again').addEventListener('click', () => {
      dialogueSession = { sc, turn: 0, log: [] };
      drawDialoguePlay(root);
    });
    root.querySelector('#back').addEventListener('click', () => drawDialogue(root));
  }

  const view = {
    id: 'words',
    render(root) { render(root); },
    onLeave() { Snd.stopSpeak(); },
  };
  return view;
})();
