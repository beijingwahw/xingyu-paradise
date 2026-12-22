'use strict';
/* ============================================================
 * 我会说话 · 发音跟读训练
 * ① 口部运动热身操（构音训练前的标准流程）
 * ② 课程：元音 -> 音节 -> 词语 -> 短句
 *    每步：听示范(TTS) -> 看口型(动画) -> 跟读(麦克风评分)
 * ③ 录音回放对比（听自己 vs 听示范，仅内存回放不保存）
 * ④ 历史最佳成绩 + 重点练习（薄弱项重练）
 * ============================================================ */

window.Views = window.Views || {};

Views.speak = (() => {
  const LESSONS = [
    {
      name: '第一课 · 张大小嘴巴（元音）', icon: '😮',
      items: [
        { t: 'ā',  word: '啊', py: 'ā',  tip: '嘴巴张大，像医生检查喉咙："啊——"', open: 1.0 },
        { t: 'ō',  word: '喔', py: 'ō',  tip: '嘴唇拢圆，变成一个小圆圈："喔——"', open: 0.75, round: true },
        { t: 'ē',  word: '鹅', py: 'ē',  tip: '嘴巴扁扁的，舌头往后缩："鹅——"', open: 0.55 },
        { t: 'ī',  word: '衣', py: 'ī',  tip: '嘴角向两边咧开，露出小牙齿："衣——"', open: 0.3 },
        { t: 'ū',  word: '屋', py: 'ū',  tip: '嘴巴噘起来，像小鱼吐泡泡："屋——"', open: 0.3, round: true },
        { t: 'ǖ',  word: '鱼', py: 'ǖ',  tip: '先说"衣"，嘴唇再慢慢变圆："鱼——"', open: 0.35, round: true },
      ],
    },
    {
      name: '第二课 · 叫出家人（音节）', icon: '👨‍👩‍👧',
      items: [
        { t: 'mā',  word: '妈', py: 'mā',  emoji: '👩', tip: '双唇先闭上，再张开："妈"', open: 0.6 },
        { t: 'bā',  word: '爸', py: 'bā',  emoji: '👨', tip: '和"妈"一样，嘴唇放开时轻一点："爸"', open: 0.6 },
        { t: 'gē',  word: '哥', py: 'gē',  emoji: '👦', tip: '舌根抬起来碰一碰："哥"', open: 0.5 },
        { t: 'jiě', word: '姐', py: 'jiě', emoji: '👧', tip: '先"机"再"也"，连起来："姐"', open: 0.45 },
        { t: 'dì',  word: '弟', py: 'dì',  emoji: '🧒', tip: '舌尖顶住上牙齿后面："弟"', open: 0.45 },
        { t: 'nǎi', word: '奶', py: 'nǎi', emoji: '👵', tip: '鼻子出气说"奶"', open: 0.6 },
        { t: 'yé',  word: '爷', py: 'yé',  emoji: '👴', tip: '嘴角拉开说"爷"', open: 0.45 },
        { t: 'wá',  word: '娃', py: 'wá',  emoji: '👶', tip: '嘴巴先圆后大："娃"', open: 0.7 },
      ],
    },
    {
      name: '第三课 · 说说身边事（词语）', icon: '🍎',
      items: [
        { t: 'píng guǒ', word: '苹果', emoji: '🍎', tip: '"苹"嘴巴扁，"果"嘴巴圆' },
        { t: 'xī guā',   word: '西瓜', emoji: '🍉', tip: '"西"露牙齿，"瓜"嘴巴圆' },
        { t: 'xiǎo gǒu', word: '小狗', emoji: '🐶', tip: '"小"舌头翘一点' },
        { t: 'qì chē',   word: '汽车', emoji: '🚙', tip: '"汽"气从窄缝里出来' },
        { t: 'hē shuǐ',  word: '喝水', emoji: '💧', tip: '"喝"舌头后缩，"水"翘舌尖' },
        { t: 'chī fàn',  word: '吃饭', emoji: '🍚', tip: '"吃"舌头卷起来' },
        { t: 'wán jù',   word: '玩具', emoji: '🧸', tip: '"玩"嘴巴先圆后扁' },
        { t: 'shàng xué', word: '上学', emoji: '🎒', tip: '"上"嘴巴张大，"学"嘴巴圆' },
      ],
    },
    {
      name: '第四课 · 完整小句子', icon: '💬',
      items: [
        { t: 'wǒ yào hē shuǐ',   word: '我要喝水',   emoji: '💧', tip: '一个词一个词慢慢说' },
        { t: 'xiè xie mā ma',    word: '谢谢妈妈',   emoji: '❤️', tip: '说完"谢谢"停一停再说"妈妈"' },
        { t: 'wǒ ài nǐ',         word: '我爱你',     emoji: '💖', tip: '"爱"的嘴巴张大' },
        { t: 'nǐ hǎo ya',        word: '你好呀',     emoji: '👋', tip: '带着笑容说会更清楚' },
        { t: 'lǎo shī zǎo shang hǎo', word: '老师早上好', emoji: '🏫', tip: '句子长，中间换气：老师 / 早上好' },
        { t: 'bà ba zài jiàn',   word: '爸爸再见',   emoji: '🫶', tip: '"再见"的嘴巴先扁后大' },
      ],
    },
    {
      name: '第五课 · 神奇四声（声调）', icon: '🎵',
      items: [
        { t: 'mā', word: '妈', py: 'mā', emoji: '👩', tone: 1, tip: '声音高高地走平路：妈——', open: 0.6 },
        { t: 'má', word: '麻', py: 'má', emoji: '🧵', tone: 2, tip: '声音从低往高爬坡：麻？', open: 0.6 },
        { t: 'mǎ', word: '马', py: 'mǎ', emoji: '🐴', tone: 3, tip: '声音先下去再上来：马 ∨', open: 0.6 },
        { t: 'mà', word: '骂', py: 'mà', emoji: '😤', tone: 4, tip: '声音从高往下降：骂！', open: 0.6 },
        { t: 'yī', word: '衣', py: 'yī', emoji: '👕', tone: 1, tip: '平平地说：衣——', open: 0.35 },
        { t: 'yí', word: '移', py: 'yí', emoji: '📦', tone: 2, tip: '声音往上爬：移？', open: 0.35 },
        { t: 'yǐ', word: '椅', py: 'yǐ', emoji: '🪑', tone: 3, tip: '下去再上来：椅 ∨', open: 0.35 },
        { t: 'yì', word: '易', py: 'yì', emoji: '✅', tone: 4, tip: '从高处往下降：易！', open: 0.35 },
      ],
    },
    {
      name: '第六课 · 唱唱儿歌（韵律）', icon: '🎶',
      items: [
        { t: 'liǎng zhī lǎo hǔ', word: '两只老虎，跑得快', emoji: '🐯', tip: '像唱歌一样，节奏均匀地念' },
        { t: 'méi yǒu ěr duo', word: '一只没有耳朵', emoji: '🙈', tip: '"耳"要卷舌头' },
        { t: 'méi yǒu wěi ba', word: '一只没有尾巴', emoji: '🐒', tip: '"尾"嘴巴撮圆' },
        { t: 'zhēn qí guài', word: '真奇怪', emoji: '🤔', tip: '带着好奇的语气说' },
        { t: 'yī shǎn yī shǎn', word: '一闪一闪亮晶晶', emoji: '✨', tip: '"闪"和"晶"翘舌头，像星星眨眼' },
        { t: 'mǎn tiān xīng xing', word: '满天都是小星星', emoji: '⭐', tip: '"星"的后鼻音拖长一点' },
        { t: 'zhù nǐ shēng rì', word: '祝你生日快乐', emoji: '🎂', tip: '"祝你"轻轻的，"快乐"笑起来说' },
        { t: 'bá luó bo', word: '拔萝卜，拔萝卜', emoji: '🥕', tip: '"拔"嘴巴张大，用力气' },
        { t: 'hēi yō hēi yō', word: '嘿哟嘿哟拔不动', emoji: '💪', tip: '像用力拉的样子，一起加油' },
        { t: 'xiǎo tù zi guāi guāi', word: '小兔子乖乖，把门开开', emoji: '🐰', tip: '"乖乖"嘴巴撮圆' },
        { t: 'bù kāi bù kāi', word: '不开不开我不开', emoji: '🙅', tip: '摇头说"不开"，语气坚决' },
        { t: 'mā ma huí lái', word: '妈妈没回来', emoji: '👩', tip: '"妈"的嘴要闭一下再张开' },
        { t: 'mén qián dà qiáo xià', word: '门前大桥下，游过一群鸭', emoji: '🦆', tip: '"桥"嘴巴圆，"鸭"嘴巴张大' },
        { t: 'èr sì liù bā', word: '快来数一数，二四六七八', emoji: '🔢', tip: '数数要说得清楚响亮' },
        { t: 'zhǎo ya zhǎo ya', word: '找呀找呀找朋友', emoji: '🔍', tip: '"找"的嘴巴先圆后大' },
        { t: 'jìng gè lǐ ya', word: '敬个礼呀握握手', emoji: '🤝', tip: '"礼"和"手"要翘舌头' },
        { t: 'tài yáng dāng kōng zhào', word: '太阳当空照，花儿对我笑', emoji: '🌞', tip: '"照"和"笑"翘舌头，笑嘻嘻地说' },
        { t: 'bèi shàng xiǎo shū bāo', word: '你为什么背上小书包', emoji: '🎒', tip: '句子长，中间轻轻换一口气' },
      ],
    },
    {
      name: '第七课 · 日常小短语（高频表达）', icon: '💬',
      items: [
        { t: 'děng yí xià', word: '等一下', py: 'děng yí xià', emoji: '⏳', tip: '先说"等"，停一停，再说"一下"', open: 0.5 },
        { t: 'méi guān xi', word: '没关系', py: 'méi guān xi', emoji: '😊', tip: '嘴角上扬，轻轻地安慰别人', open: 0.5 },
        { t: 'wǒ zì jǐ lái', word: '我自己来', py: 'wǒ zì jǐ lái', emoji: '💪', tip: '"自己"要说得清楚又响亮', open: 0.55 },
        { t: 'xiǎo xīn yì diǎn', word: '小心一点', py: 'xiǎo xīn yì diǎn', emoji: '⚠️', tip: '"小心"两个词都要说完整', open: 0.4 },
        { t: 'hǎo de, mǎ shàng', word: '好的，马上', py: 'hǎo de mǎ shàng', emoji: '🏃', tip: '"马上"的嘴巴先圆后大', open: 0.6 },
        { t: 'duì bù qǐ', word: '对不起', py: 'duì bù qǐ', emoji: '🙇', tip: '"对"嘴巴撅圆，"不起"连起来说', open: 0.5 },
        { t: 'bú yòng le, xiè xie', word: '不用了，谢谢', py: 'bú yòng le xiè xie', emoji: '🙏', tip: '先轻轻摇头，再礼貌地说谢谢', open: 0.5 },
        { t: 'qǐng bāng bang wǒ', word: '请帮帮我', py: 'qǐng bāng bang wǒ', emoji: '🤝', tip: '"帮帮"重复的字要说清楚', open: 0.55 },
        { t: 'wǒ zhī dào le', word: '我知道了', py: 'wǒ zhī dào le', emoji: '💡', tip: '"知道"的舌头碰到上牙齿', open: 0.5 },
        { t: 'zài jiàn, míng tiān jiàn', word: '再见，明天见', py: 'zài jiàn míng tiān jiàn', emoji: '👋', tip: '结尾的"见"嘴巴咧开笑一笑', open: 0.55 },
      ],
    },
    {
      name: '第八课 · 礼貌用语（社交金句）', icon: '🙏',
      items: [
        { t: 'qǐng', word: '请', py: 'qǐng', emoji: '🤲', tip: '手掌向上轻轻一送的感觉', open: 0.45 },
        { t: 'xiè xie nǐ', word: '谢谢你', py: 'xiè xie nǐ', emoji: '💖', tip: '"谢谢"说清楚，"你"轻轻收尾', open: 0.5 },
        { t: 'bú kè qi', word: '不客气', py: 'bú kè qi', emoji: '😊', tip: '"不"嘴巴先闭一下再张开', open: 0.5 },
        { t: 'qǐng jìn', word: '请进', py: 'qǐng jìn', emoji: '🚪', tip: '"进"的字音短促有力', open: 0.45 },
        { t: 'qǐng zuò', word: '请坐', py: 'qǐng zuò', emoji: '💺', tip: '"坐"嘴巴先圆后大', open: 0.5 },
        { t: 'dǎ rǎo yí xià', word: '打扰一下', py: 'dǎ rǎo yí xià', emoji: '🙋', tip: '"打扰"两个字连起来说', open: 0.5 },
        { t: 'huān yíng', word: '欢迎', py: 'huān yíng', emoji: '🎉', tip: '"迎"的后鼻音拖长一点', open: 0.45 },
        { t: 'màn zǒu', word: '慢走', py: 'màn zǒu', emoji: '🚶', tip: '轻轻地说，像送客一样', open: 0.4 },
        { t: 'xīn kǔ le', word: '辛苦了', py: 'xīn kǔ le', emoji: '💪', tip: '"辛"的字音要说完整', open: 0.45 },
        { t: 'zǎo shang hǎo', word: '早上好', py: 'zǎo shang hǎo', emoji: '🌅', tip: '三个字说得响亮又清楚', open: 0.55 },
      ],
    },
    {
      name: '第九课 · 数字与数量表达', icon: '🔢',
      items: [
        { t: 'yī', word: '一', py: 'yī', emoji: '1️⃣', tip: '嘴巴向两边轻轻拉开，像微笑', open: 0.4 },
        { t: 'èr', word: '二', py: 'èr', emoji: '2️⃣', tip: '舌头轻轻卷一下再说"尔"', open: 0.4 },
        { t: 'sān', word: '三', py: 'sān', emoji: '3️⃣', tip: '嘴巴先小后大，"三"送气要说满', open: 0.5 },
        { t: 'sì', word: '四', py: 'sì', emoji: '4️⃣', tip: '上下牙齿对齐，气流"嘶"地送出', open: 0.45 },
        { t: 'wǔ', word: '五', py: 'wǔ', emoji: '5️⃣', tip: '嘴巴圆起来，第三声先降再升', open: 0.45 },
        { t: 'jǐ', word: '几', py: 'jǐ', emoji: '❓', tip: '像提问一样，声音尾巴翘起来', open: 0.4 },
        { t: 'hěn duō', word: '很多', py: 'hěn duō', emoji: '🍬', tip: '"很"短一点，"多"拖长一点', open: 0.5 },
        { t: 'yì diǎn diǎn', word: '一点点', py: 'yì diǎn diǎn', emoji: '☝️', tip: '越说越轻，像小蚂蚁一样小声', open: 0.35 },
        { t: 'liǎng gè', word: '两个', py: 'liǎng gè', emoji: '🧦', tip: '"两"嘴巴先圆再扁，"个"轻轻收', open: 0.45 },
        { t: 'dì yī', word: '第一', py: 'dì yī', emoji: '🥇', tip: '"第"和"一"分开说，响亮清楚', open: 0.5 },
      ],
    },
    {
      /* 第十轮次新增：主动提问与求助——听障儿童融合沟通的"自我倡导"核心句式，
         与对话情景中的倡导型选项（"请再说一遍好吗"等）互相呼应 */
      name: '第十课 · 学会提问与求助（主动表达）', icon: '🙋',
      items: [
        { t: 'shén me', word: '什么', py: 'shén me', emoji: '❓', tip: '"什"的舌头卷起来，"么"轻轻收尾', open: 0.45 },
        { t: 'zhè shì shén me', word: '这是什么？', py: 'zhè shì shén me', emoji: '👀', tip: '先指一指东西，再好奇地问出来', open: 0.5 },
        { t: 'wèi shén me', word: '为什么？', py: 'wèi shén me', emoji: '🤔', tip: '结尾的声音往上扬，像在问问题', open: 0.5 },
        { t: 'zài nǎ lǐ', word: '在哪里？', py: 'zài nǎ lǐ', emoji: '📍', tip: '"哪"嘴巴先圆后大，像在找东西', open: 0.55 },
        { t: 'wǒ méi tīng qīng', word: '我没听清', py: 'wǒ méi tīng qīng', emoji: '👂', tip: '大胆告诉别人，"听清"两个字说完整', open: 0.5 },
        { t: 'qǐng zài shuō yí biàn', word: '请再说一遍', py: 'qǐng zài shuō yí biàn', emoji: '🔁', tip: '"说"嘴巴先圆后扁，"遍"轻轻收尾', open: 0.5 },
        { t: 'qǐng děng yí xià', word: '请等一下', py: 'qǐng děng yí xià', emoji: '✋', tip: '"等"的舌头卷起来抵一抵上颚', open: 0.5 },
        { t: 'kě yǐ bāng bang wǒ ma', word: '可以帮帮我吗？', py: 'kě yǐ bāng bang wǒ ma', emoji: '🤝', tip: '结尾的"吗"声音轻轻扬上去，像在问', open: 0.5 },
        { t: 'wǒ bù zhī dào', word: '我不知道', py: 'wǒ bù zhī dào', emoji: '🤷', tip: '"不"嘴巴先闭一下再张开', open: 0.5 },
        { t: 'zěn me bàn', word: '怎么办？', py: 'zěn me bàn', emoji: '💭', tip: '"怎"的舌头卷起来，"办"嘴巴张大', open: 0.55 },
      ],
    },
    {
      /* 第一百零七轮：方位与介词——空间关系语言是学前认知评估常项，呼应听指令游戏的方向理解 */
      name: '第十一课 · 方位与介词表达', icon: '🧭',
      items: [
        { t: 'shàng miàn', word: '上面', py: 'shàng miàn', emoji: '⬆️', tip: '"上"嘴巴张大，"面"嘴唇轻碰说 m', open: 0.6 },
        { t: 'xià miàn', word: '下面', py: 'xià miàn', emoji: '⬇️', tip: '"下"嘴巴先小后大，"面"轻轻收尾', open: 0.55 },
        { t: 'lǐ miàn', word: '里面', py: 'lǐ miàn', emoji: '📥', tip: '"里"的舌头卷起来抵上颚', open: 0.45 },
        { t: 'wài miàn', word: '外面', py: 'wài miàn', emoji: '📤', tip: '"外"嘴巴先小后大再圆', open: 0.65 },
        { t: 'qián miàn', word: '前面', py: 'qián miàn', emoji: '➡️', tip: '"前"舌头卷起来，嘴巴先扁后圆', open: 0.5 },
        { t: 'hòu miàn', word: '后面', py: 'hòu miàn', emoji: '⬅️', tip: '"后"的舌头根抬起来，嘴巴圆', open: 0.45 },
        { t: 'páng biān', word: '旁边', py: 'páng biān', emoji: '↔️', tip: '"旁"嘴巴张大，"边"嘴巴先扁后圆', open: 0.6 },
        { t: 'zhōng jiān', word: '中间', py: 'zhōng jiān', emoji: '🎯', tip: '"中"的舌面贴上去，"间"轻轻发', open: 0.5 },
        { t: 'xiǎo māo zài zhuō zi xià miàn', word: '小猫在桌子下面', py: 'xiǎo māo zài zhuō zi xià miàn', emoji: '🐱', tip: '介词句：小猫 / 在 / 桌子 / 下面，一块一块慢慢说', open: 0.55 },
        { t: 'qiú zài hé zi lǐ miàn', word: '球在盒子里面', py: 'qiú zài hé zi lǐ miàn', emoji: '📦', tip: '"在"要说清楚，"里面"连起来说', open: 0.5 },
      ],
    },
  ];
  const TOTAL = LESSONS.reduce((s, l) => s + l.items.length, 0);
  window.SPEAK_TOTAL = TOTAL;

  /* ---------- 声母特训营：按构音发育顺序分 7 组、21 个声母 ---------- */
  const CONSONANTS = [
    { group: '第一组 · 双唇音', age: '最先学会（约3岁半前）', list: [
      { c: 'b', tip: '双唇闭上，再猛地弹开', words: [
        { w: '爸爸', py: 'bà ba', emoji: '👨' }, { w: '抱抱', py: 'bào bao', emoji: '🤗' }, { w: '白兔', py: 'bái tù', emoji: '🐰' }] },
      { c: 'p', tip: '像吹蜡烛，气流"噗"地送出', words: [
        { w: '皮球', py: 'pí qiú', emoji: '⚽' }, { w: '泡泡', py: 'pào pao', emoji: '🫧' }, { w: '跑步', py: 'pǎo bù', emoji: '🏃' }] },
      { c: 'm', tip: '双唇闭住，声音从鼻子里出来', words: [
        { w: '妈妈', py: 'mā ma', emoji: '👩' }, { w: '小猫', py: 'xiǎo māo', emoji: '🐱' }, { w: '米饭', py: 'mǐ fàn', emoji: '🍚' }] },
    ]},
    { group: '第二组 · 唇齿音', age: '约3岁半前', list: [
      { c: 'f', tip: '上牙轻轻咬住下唇，吹气摩擦', words: [
        { w: '飞机', py: 'fēi jī', emoji: '✈️' }, { w: '衣服', py: 'yī fu', emoji: '👕' }, { w: '大风', py: 'dà fēng', emoji: '🌬️' }] },
    ]},
    { group: '第三组 · 舌尖音', age: '约4岁', list: [
      { c: 'd', tip: '舌尖顶住上牙背，弹开发声', words: [
        { w: '弟弟', py: 'dì di', emoji: '🧒' }, { w: '大象', py: 'dà xiàng', emoji: '🐘' }, { w: '鸡蛋', py: 'jī dàn', emoji: '🥚' }] },
      { c: 't', tip: '和 d 一样但气流更强', words: [
        { w: '兔子', py: 'tù zi', emoji: '🐰' }, { w: '糖果', py: 'táng guǒ', emoji: '🍬' }, { w: '太阳', py: 'tài yáng', emoji: '☀️' }] },
      { c: 'n', tip: '舌尖顶上牙背，声音走鼻子', words: [
        { w: '奶牛', py: 'nǎi niú', emoji: '🐮' }, { w: '奶奶', py: 'nǎi nai', emoji: '👵' }, { w: '牛奶', py: 'niú nǎi', emoji: '🥛' }] },
      { c: 'l', tip: '舌尖舔上牙背，声音从舌边出来', words: [
        { w: '老虎', py: 'lǎo hǔ', emoji: '🐯' }, { w: '梨', py: 'lí', emoji: '🍐' }, { w: '来了', py: 'lái le', emoji: '🙌' }] },
    ]},
    { group: '第四组 · 舌根音', age: '约4岁', list: [
      { c: 'g', tip: '舌根抬起来顶住软腭', words: [
        { w: '哥哥', py: 'gē ge', emoji: '👦' }, { w: '小狗', py: 'xiǎo gǒu', emoji: '🐶' }, { w: '西瓜', py: 'xī guā', emoji: '🍉' }] },
      { c: 'k', tip: '和 g 一样但气流更强', words: [
        { w: '卡车', py: 'kǎ chē', emoji: '🚚' }, { w: '裤子', py: 'kù zi', emoji: '👖' }, { w: '看看', py: 'kàn kan', emoji: '👀' }] },
      { c: 'h', tip: '舌根接近软腭，像哈气', words: [
        { w: '老虎叫', py: 'hǔ', emoji: '🐯' }, { w: '花朵', py: 'huā duǒ', emoji: '🌸' }, { w: '红色', py: 'hóng sè', emoji: '🔴' }] },
    ]},
    { group: '第五组 · 舌面音', age: '约4-5岁', list: [
      { c: 'j', tip: '舌面贴硬腭前部，嘴角向两边', words: [
        { w: '小鸡', py: 'xiǎo jī', emoji: '🐤' }, { w: '姐姐', py: 'jiě jie', emoji: '👧' }, { w: '家里', py: 'jiā lǐ', emoji: '🏠' }] },
      { c: 'q', tip: '和 j 一样但气流更强', words: [
        { w: '气球', py: 'qì qiú', emoji: '🎈' }, { w: '七星瓢虫', py: 'qī xīng', emoji: '🐞' }, { w: '青菜', py: 'qīng cài', emoji: '🥬' }] },
      { c: 'x', tip: '舌面靠近硬腭，像蛇"嘶——"', words: [
        { w: '西瓜', py: 'xī guā', emoji: '🍉' }, { w: '小象', py: 'xiǎo xiàng', emoji: '🐘' }, { w: '星星', py: 'xīng xing', emoji: '⭐' }] },
    ]},
    { group: '第六组 · 翘舌音', age: '约5-6岁（较难）', list: [
      { c: 'zh', tip: '舌尖翘起顶住硬腭前', words: [
        { w: '蜘蛛', py: 'zhī zhū', emoji: '🕷️' }, { w: '纸', py: 'zhǐ', emoji: '📄' }, { w: '植树', py: 'zhí shù', emoji: '🌳' }] },
      { c: 'ch', tip: '和 zh 一样但送气强', words: [
        { w: '汽车', py: 'qì chē', emoji: '🚗' }, { w: '吃饭', py: 'chī fàn', emoji: '🍚' }, { w: '尺子', py: 'chǐ zi', emoji: '📏' }] },
      { c: 'sh', tip: '舌尖翘起接近硬腭，吹气摩擦', words: [
        { w: '狮子', py: 'shī zi', emoji: '🦁' }, { w: '大树', py: 'dà shù', emoji: '🌳' }, { w: '老师', py: 'lǎo shī', emoji: '👩‍🏫' }] },
      { c: 'r', tip: '和 sh 一样但声带振动', words: [
        { w: '日出', py: 'rì chū', emoji: '🌅' }, { w: '热闹', py: 'rè nao', emoji: '🎉' }, { w: '烤肉', py: 'kǎo ròu', emoji: '🍖' }] },
    ]},
    { group: '第七组 · 平舌音', age: '约5-6岁（较难）', list: [
      { c: 'z', tip: '舌尖平伸顶住上牙背', words: [
        { w: '早起', py: 'zǎo qǐ', emoji: '⏰' }, { w: '自己', py: 'zì jǐ', emoji: '🙋' }, { w: '枣', py: 'zǎo', emoji: '🫘' }] },
      { c: 'c', tip: '和 z 一样但送气强', words: [
        { w: '操场', py: 'cāo chǎng', emoji: '🏟️' }, { w: '彩虹', py: 'cǎi hóng', emoji: '🌈' }, { w: '刺猬', py: 'cì wei', emoji: '🦔' }] },
      { c: 's', tip: '舌尖接近上牙背，像蚕"嘶——"', words: [
        { w: '三四', py: 'sān sì', emoji: '3️⃣' }, { w: '松鼠', py: 'sōng shǔ', emoji: '🐿️' }, { w: '送给', py: 'sòng gei', emoji: '🎁' }] },
    ]},
  ];
  const ALL_CONS = CONSONANTS.flatMap(g => g.list);

  /* ---------- 韵母特训营：20 个复韵母/鼻韵母分 5 组 ---------- */
  const FINALS = [
    { group: '第一组 · 前响复韵母', age: '约4岁', list: [
      { c: 'ai', tip: '先张大嘴发"啊"，快速滑向"衣"', words: [
        { w: '白菜', py: 'bái cài', emoji: '🥬' }, { w: '大海', py: 'dà hǎi', emoji: '🌊' }, { w: '爱你', py: 'ài nǐ', emoji: '❤️' }] },
      { c: 'ei', tip: '嘴巴从半开滑向扁', words: [
        { w: '妹妹', py: 'mèi mei', emoji: '👧' }, { w: '杯子', py: 'bēi zi', emoji: '🥤' }, { w: '玫瑰', py: 'méi gui', emoji: '🌹' }] },
      { c: 'ao', tip: '先"啊"后"乌"，嘴唇渐圆', words: [
        { w: '小猫', py: 'xiǎo māo', emoji: '🐱' }, { w: '桃子', py: 'táo zi', emoji: '🍑' }, { w: '外套', py: 'wài tào', emoji: '🧥' }] },
      { c: 'ou', tip: '嘴唇撮圆，从"哦"滑到"乌"', words: [
        { w: '走路', py: 'zǒu lù', emoji: '🚶' }, { w: '豆子', py: 'dòu zi', emoji: '🫘' }, { w: '张口', py: 'zhāng kǒu', emoji: '👄' }] },
    ]},
    { group: '第二组 · 后响复韵母', age: '约4岁', list: [
      { c: 'ie', tip: '先扁嘴"衣"，再滑向"诶"', words: [
        { w: '蝴蝶', py: 'hú dié', emoji: '🦋' }, { w: '爷爷', py: 'yé ye', emoji: '👴' }, { w: '叶子', py: 'yè zi', emoji: '🍃' }] },
      { c: 'üe', tip: '先圆唇"迂"，再滑向"诶"', words: [
        { w: '月亮', py: 'yuè liang', emoji: '🌙' }, { w: '学习', py: 'xué xí', emoji: '📚' }, { w: '下雪', py: 'xià xuě', emoji: '❄️' }] },
      { c: 'er', tip: '舌头卷起来，发"儿"', words: [
        { w: '耳朵', py: 'ěr duo', emoji: '👂' }, { w: '二', py: 'èr', emoji: '2️⃣' }, { w: '儿子', py: 'ér zi', emoji: '👦' }] },
    ]},
    { group: '第三组 · 中响复韵母', age: '约4-5岁', list: [
      { c: 'iao', tip: '"衣+啊+乌"连成一气', words: [
        { w: '小鸟', py: 'xiǎo niǎo', emoji: '🐦' }, { w: '大桥', py: 'dà qiáo', emoji: '🌉' }, { w: '手表', py: 'shǒu biǎo', emoji: '⌚' }] },
      { c: 'iu', tip: '"衣"快速滑向"乌"', words: [
        { w: '皮球', py: 'pí qiú', emoji: '⚽' }, { w: '小牛', py: 'xiǎo niú', emoji: '🐮' }, { w: '六', py: 'liù', emoji: '6️⃣' }] },
      { c: 'uai', tip: '"乌+啊+衣"连成一气', words: [
        { w: '真快', py: 'zhēn kuài', emoji: '💨' }, { w: '一块糖', py: 'yí kuài táng', emoji: '🍬' }, { w: '奇怪', py: 'qí guài', emoji: '🤔' }] },
      { c: 'ui', tip: '"乌"快速滑向"衣"', words: [
        { w: '喝水', py: 'hē shuǐ', emoji: '💧' }, { w: '乌龟', py: 'wū guī', emoji: '🐢' }, { w: '嘴巴', py: 'zuǐ ba', emoji: '👄' }] },
    ]},
    { group: '第四组 · 前鼻韵母', age: '约4-5岁', list: [
      { c: 'an', tip: '结尾舌尖顶住上牙背，鼻子出气', words: [
        { w: '大山', py: 'dà shān', emoji: '⛰️' }, { w: '雨伞', py: 'yǔ sǎn', emoji: '☂️' }, { w: '三', py: 'sān', emoji: '3️⃣' }] },
      { c: 'en', tip: '结尾舌根稍抬，鼻子出气', words: [
        { w: '开门', py: 'kāi mén', emoji: '🚪' }, { w: '花盆', py: 'huā pén', emoji: '🪴' }, { w: '本子', py: 'běn zi', emoji: '📓' }] },
      { c: 'in', tip: '先"衣"，舌尖顶上牙背收尾', words: [
        { w: '爱心', py: 'ài xīn', emoji: '❤️' }, { w: '弹琴', py: 'tán qín', emoji: '🎹' }, { w: '金鱼', py: 'jīn yú', emoji: '🐠' }] },
      { c: 'un', tip: '先"乌"，舌尖顶上牙背收尾', words: [
        { w: '春天', py: 'chūn tiān', emoji: '🌸' }, { w: '轮船', py: 'lún chuán', emoji: '🚢' }, { w: '存钱罐', py: 'cún qián guàn', emoji: '🐷' }] },
      { c: 'ün', tip: '先圆唇"迂"，鼻子出气收尾', words: [
        { w: '云朵', py: 'yún duǒ', emoji: '☁️' }, { w: '裙子', py: 'qún zi', emoji: '👗' }, { w: '一群羊', py: 'yì qún yáng', emoji: '🐑' }] },
    ]},
    { group: '第五组 · 后鼻韵母', age: '约5-6岁（较难）', list: [
      { c: 'ang', tip: '结尾舌根抬起，嘴巴张着鼻音"昂"', words: [
        { w: '山羊', py: 'shān yáng', emoji: '🐐' }, { w: '糖果', py: 'táng guǒ', emoji: '🍬' }, { w: '蜘蛛网', py: 'zhī zhū wǎng', emoji: '🕸️' }] },
      { c: 'eng', tip: '结尾舌根抬起，发"鞥"的鼻音', words: [
        { w: '台灯', py: 'tái dēng', emoji: '💡' }, { w: '刮风', py: 'guā fēng', emoji: '🌬️' }, { w: '城堡', py: 'chéng bǎo', emoji: '🏙️' }] },
      { c: 'ing', tip: '先"衣"，舌根抬起鼻音收尾', words: [
        { w: '冰块', py: 'bīng kuài', emoji: '🧊' }, { w: '铃铛', py: 'líng dang', emoji: '🔔' }, { w: '星星', py: 'xīng xing', emoji: '⭐' }] },
      { c: 'ong', tip: '嘴唇撮圆，舌根抬起鼻音收尾', words: [
        { w: '恐龙', py: 'kǒng lóng', emoji: '🦖' }, { w: '中国龙', py: 'lóng', emoji: '🐲' }, { w: '彩虹', py: 'cǎi hóng', emoji: '🌈' }] },
    ]},
  ];

  /* ---------- 例词扩充（第 25 轮）：每个声母/韵母从 3 词增至 5 词 ---------- */
  const EXTRA_C = {
    b: [{ w: '背包', py: 'bèi bāo', emoji: '🎒' }, { w: '白云', py: 'bái yún', emoji: '☁️' }],
    p: [{ w: '苹果', py: 'píng guǒ', emoji: '🍎' }, { w: '拍照', py: 'pāi zhào', emoji: '📸' }],
    m: [{ w: '毛巾', py: 'máo jīn', emoji: '🧻' }, { w: '帽子', py: 'mào zi', emoji: '👒' }],
    f: [{ w: '饭菜', py: 'fàn cài', emoji: '🍽️' }, { w: '放学', py: 'fàng xué', emoji: '🏫' }],
    d: [{ w: '大山', py: 'dà shān', emoji: '⛰️' }, { w: '蛋糕', py: 'dàn gāo', emoji: '🎂' }],
    t: [{ w: '头发', py: 'tóu fa', emoji: '💇' }, { w: '天空', py: 'tiān kōng', emoji: '🌌' }],
    n: [{ w: '南瓜', py: 'nán guā', emoji: '🎃' }, { w: '奶昔', py: 'nǎi xī', emoji: '🥤' }],
    l: [{ w: '老师', py: 'lǎo shī', emoji: '👩‍🏫' }, { w: '铃铛', py: 'líng dang', emoji: '🔔' }],
    g: [{ w: '高兴', py: 'gāo xìng', emoji: '😄' }, { w: '果汁', py: 'guǒ zhī', emoji: '🧃' }],
    k: [{ w: '筷子', py: 'kuài zi', emoji: '🥢' }, { w: '口罩', py: 'kǒu zhào', emoji: '😷' }],
    h: [{ w: '河马', py: 'hé mǎ', emoji: '🦛' }, { w: '猴子', py: 'hóu zi', emoji: '🐵' }],
    j: [{ w: '饺子', py: 'jiǎo zi', emoji: '🥟' }, { w: '桔子', py: 'jú zi', emoji: '🍊' }],
    q: [{ w: '铅笔', py: 'qiān bǐ', emoji: '✏️' }, { w: '秋千', py: 'qiū qiān', emoji: '🎠' }],
    x: [{ w: '鞋子', py: 'xié zi', emoji: '👟' }, { w: '熊猫', py: 'xióng māo', emoji: '🐼' }],
    zh: [{ w: '竹子', py: 'zhú zi', emoji: '🎍' }, { w: '照片', py: 'zhào piàn', emoji: '🖼️' }],
    ch: [{ w: '虫子', py: 'chóng zi', emoji: '🐛' }, { w: '唱歌', py: 'chàng gē', emoji: '🎤' }],
    sh: [{ w: '手表', py: 'shǒu biǎo', emoji: '⌚' }, { w: '书包', py: 'shū bāo', emoji: '🎒' }],
    r: [{ w: '软的', py: 'ruǎn de', emoji: '🧸' }, { w: '日历', py: 'rì lì', emoji: '📅' }],
    z: [{ w: '走路', py: 'zǒu lù', emoji: '🚶' }, { w: '早晨', py: 'zǎo chén', emoji: '🌅' }],
    c: [{ w: '草莓', py: 'cǎo méi', emoji: '🍓' }, { w: '猜一猜', py: 'cāi yi cāi', emoji: '🤔' }],
    s: [{ w: '扫地', py: 'sǎo dì', emoji: '🧹' }, { w: '雨伞', py: 'yǔ sǎn', emoji: '☂️' }],
  };
  const EXTRA_F = {
    ai: [{ w: '海豚', py: 'hǎi tún', emoji: '🐬' }, { w: '奶茶', py: 'nǎi chá', emoji: '🧋' }],
    ei: [{ w: '北方', py: 'běi fāng', emoji: '🧭' }, { w: '背包', py: 'bèi bāo', emoji: '🎒' }],
    ao: [{ w: '面包', py: 'miàn bāo', emoji: '🍞' }, { w: '逃跑', py: 'táo pǎo', emoji: '🏃' }],
    ou: [{ w: '猴子', py: 'hóu zi', emoji: '🐵' }, { w: '楼房', py: 'lóu fáng', emoji: '🏢' }],
    ie: [{ w: '鞋子', py: 'xié zi', emoji: '👟' }, { w: '写字', py: 'xiě zì', emoji: '✍️' }],
    üe: [{ w: '音乐', py: 'yīn yuè', emoji: '🎵' }, { w: '月亮船', py: 'yuè liang chuán', emoji: '🚣' }],
    er: [{ w: '儿歌', py: 'ér gē', emoji: '🎶' }, { w: '二胡', py: 'èr hú', emoji: '🎻' }],
    iao: [{ w: '面条', py: 'miàn tiáo', emoji: '🍜' }, { w: '喵喵叫', py: 'miāo miāo', emoji: '🐱' }],
    iu: [{ w: '溜滑梯', py: 'liū huá tī', emoji: '🛝' }, { w: '旧书', py: 'jiù shū', emoji: '📚' }],
    uai: [{ w: '摔倒', py: 'shuāi dǎo', emoji: '🤕' }, { w: '帅气', py: 'shuài qì', emoji: '😎' }],
    ui: [{ w: '睡觉', py: 'shuì jiào', emoji: '😴' }, { w: '对了', py: 'duì le', emoji: '✅' }],
    an: [{ w: '看书', py: 'kàn shū', emoji: '📖' }, { w: '饭碗', py: 'fàn wǎn', emoji: '🥣' }],
    en: [{ w: '我们', py: 'wǒ men', emoji: '🧑‍🤝‍🧑' }, { w: '树根', py: 'shù gēn', emoji: '🌳' }],
    in: [{ w: '拼音', py: 'pīn yīn', emoji: '🔤' }, { w: '辛苦', py: 'xīn kǔ', emoji: '💪' }],
    un: [{ w: '馄饨', py: 'hún tun', emoji: '🍜' }, { w: '春游', py: 'chūn yóu', emoji: '🌸' }],
    ün: [{ w: '军人', py: 'jūn rén', emoji: '🎖️' }, { w: '白云', py: 'bái yún', emoji: '☁️' }],
    ang: [{ w: '大象', py: 'dà xiàng', emoji: '🐘' }, { w: '帮忙', py: 'bāng máng', emoji: '🤝' }],
    eng: [{ w: '灯笼', py: 'dēng long', emoji: '🏮' }, { w: '冷的', py: 'lěng de', emoji: '🥶' }],
    ing: [{ w: '蜻蜓', py: 'qīng tíng', emoji: '🦋' }, { w: '欢迎', py: 'huān yíng', emoji: '👋' }],
    ong: [{ w: '熊猫', py: 'xióng māo', emoji: '🐼' }, { w: '空调', py: 'kōng tiáo', emoji: '❄️' }],
  };
  CONSONANTS.forEach(g => g.list.forEach(cn => (EXTRA_C[cn.c] || []).forEach(x => cn.words.push(x))));
  FINALS.forEach(g => g.list.forEach(fn => (EXTRA_F[fn.c] || []).forEach(x => fn.words.push(x))));

  /* ---------- 例词二次扩充（第 68 轮）：每音再补 2 词，共 41 音 × 7 词 = 287 ---------- */
  const EXTRA2_C = {
    b: [{ w: '冰箱', py: 'bīng xiāng', emoji: '🧊' }, { w: '饼干', py: 'bǐng gān', emoji: '🍪' }],
    p: [{ w: '朋友', py: 'péng you', emoji: '👫' }, { w: '喷泉', py: 'pēn quán', emoji: '⛲' }],
    m: [{ w: '摸摸', py: 'mō mo', emoji: '🤲' }, { w: '慢的', py: 'màn de', emoji: '🐢' }],
    f: [{ w: '房间', py: 'fáng jiān', emoji: '🚪' }, { w: '风车', py: 'fēng chē', emoji: '🎡' }],
    d: [{ w: '打鼓', py: 'dǎ gǔ', emoji: '🥁' }, { w: '蛋筒', py: 'dàn tǒng', emoji: '🍦' }],
    t: [{ w: '桃花', py: 'táo huā', emoji: '🌸' }, { w: '提包', py: 'tí bāo', emoji: '👜' }],
    n: [{ w: '挠痒痒', py: 'náo yǎng yang', emoji: '🖐️' }, { w: '年糕', py: 'nián gāo', emoji: '🍡' }],
    l: [{ w: '老鼠', py: 'lǎo shǔ', emoji: '🐭' }, { w: '铃声', py: 'líng shēng', emoji: '🔔' }],
    g: [{ w: '鸽子', py: 'gē zi', emoji: '🕊️' }, { w: '骨头', py: 'gǔ tou', emoji: '🦴' }],
    k: [{ w: '烤串', py: 'kǎo chuàn', emoji: '🍢' }, { w: '矿泉水', py: 'kuàng quán shuǐ', emoji: '💧' }],
    h: [{ w: '河水', py: 'hé shuǐ', emoji: '🏞️' }, { w: '呼啦圈', py: 'hū lā quān', emoji: '🌀' }],
    j: [{ w: '金子', py: 'jīn zi', emoji: '🥇' }, { w: '鲫鱼', py: 'jì yú', emoji: '🐟' }],
    q: [{ w: '秋叶', py: 'qiū yè', emoji: '🍁' }, { w: '拳头', py: 'quán tou', emoji: '✊' }],
    x: [{ w: '西红柿', py: 'xī hóng shì', emoji: '🍅' }, { w: '香肠', py: 'xiāng cháng', emoji: '🌭' }],
    zh: [{ w: '中间', py: 'zhōng jiān', emoji: '📍' }, { w: '桌子', py: 'zhuō zi', emoji: '🪑' }],
    ch: [{ w: '窗户', py: 'chuāng hu', emoji: '🪟' }, { w: '城市', py: 'chéng shì', emoji: '🏙️' }],
    sh: [{ w: '书架', py: 'shū jià', emoji: '📚' }, { w: '山洞', py: 'shān dòng', emoji: '🕳️' }],
    r: [{ w: '日光', py: 'rì guāng', emoji: '🌞' }, { w: '绒球', py: 'róng qiú', emoji: '🧶' }],
    z: [{ w: '字典', py: 'zì diǎn', emoji: '📔' }, { w: '走廊', py: 'zǒu láng', emoji: '🚶' }],
    c: [{ w: '草地', py: 'cǎo dì', emoji: '🌿' }, { w: '彩灯', py: 'cǎi dēng', emoji: '💡' }],
    s: [{ w: '三明治', py: 'sān míng zhì', emoji: '🥪' }, { w: '松树', py: 'sōng shù', emoji: '🌲' }],
  };
  const EXTRA2_F = {
    ai: [{ w: '爱好', py: 'ài hào', emoji: '❤️' }, { w: '海苔', py: 'hǎi tái', emoji: '🍙' }],
    ei: [{ w: '北极', py: 'běi jí', emoji: '🐻‍❄️' }, { w: '美味', py: 'měi wèi', emoji: '😋' }],
    ao: [{ w: '稻草', py: 'dào cǎo', emoji: '🌾' }, { w: '棉袄', py: 'mián ǎo', emoji: '🧥' }],
    ou: [{ w: '楼层', py: 'lóu céng', emoji: '🏢' }, { w: '豆腐', py: 'dòu fu', emoji: '🧈' }],
    ie: [{ w: '贴纸', py: 'tiē zhǐ', emoji: '🌟' }, { w: '铁盒', py: 'tiě hé', emoji: '📦' }],
    üe: [{ w: '月饼', py: 'yuè bǐng', emoji: '🥮' }, { w: '雪人', py: 'xuě rén', emoji: '⛄' }],
    er: [{ w: '儿童', py: 'ér tóng', emoji: '🧒' }, { w: '耳机', py: 'ěr jī', emoji: '🎧' }],
    iao: [{ w: '小桥', py: 'xiǎo qiáo', emoji: '🌉' }, { w: '鸟窝', py: 'niǎo wō', emoji: '🪺' }],
    iu: [{ w: '篮球', py: 'lán qiú', emoji: '🏀' }, { w: '优秀', py: 'yōu xiū', emoji: '👍' }],
    uai: [{ w: '怀抱', py: 'huái bào', emoji: '🫂' }, { w: '快乐', py: 'kuài lè', emoji: '🎉' }],
    ui: [{ w: '尾巴', py: 'wěi ba', emoji: '🐒' }, { w: '嘴唇', py: 'zuǐ chún', emoji: '👄' }],
    an: [{ w: '蓝天', py: 'lán tiān', emoji: '🌤️' }, { w: '蛋壳', py: 'dàn ké', emoji: '🥚' }],
    en: [{ w: '分数', py: 'fēn shù', emoji: '💯' }, { w: '森林', py: 'sēn lín', emoji: '🌳' }],
    in: [{ w: '音乐', py: 'yīn yuè', emoji: '🎶' }, { w: '邻居', py: 'lín jū', emoji: '🏘️' }],
    un: [{ w: '春卷', py: 'chūn juǎn', emoji: '🍣' }, { w: '顺路', py: 'shùn lù', emoji: '🛣️' }],
    ün: [{ w: '云海', py: 'yún hǎi', emoji: '☁️' }, { w: '军队', py: 'jūn duì', emoji: '🎖️' }],
    ang: [{ w: '房子', py: 'fáng zi', emoji: '🏠' }, { w: '上山', py: 'shàng shān', emoji: '⛰️' }],
    eng: [{ w: '风筝', py: 'fēng zheng', emoji: '🪁' }, { w: '灯塔', py: 'dēng tǎ', emoji: '🗼' }],
    ing: [{ w: '星光', py: 'xīng guāng', emoji: '✨' }, { w: '冰淇淋', py: 'bīng qí lín', emoji: '🍦' }],
    ong: [{ w: '龙舟', py: 'lóng zhōu', emoji: '🚣' }, { w: '红色', py: 'hóng sè', emoji: '🔴' }],
  };
  CONSONANTS.forEach(g => g.list.forEach(cn => (EXTRA2_C[cn.c] || []).forEach(x => cn.words.push(x))));
  FINALS.forEach(g => g.list.forEach(fn => (EXTRA2_F[fn.c] || []).forEach(x => fn.words.push(x))));

  /* 声母 / 韵母 两个特训家族共用一套渲染框架 */
  const PHONES = {
    c: { prefix: 'c', name: '声母', title: '🔤 声母特训营（21 个声母）', data: CONSONANTS, all: ALL_CONS,
         hint: '按<b>构音发育顺序</b>排列：从最容易的双唇音到最难的翘舌音。' },
    f: { prefix: 'f', name: '韵母', title: '🎼 韵母特训营（20 个韵母）', data: FINALS, all: FINALS.flatMap(g => g.list),
         hint: '复韵母和鼻韵母：<b>先单韵母、后鼻韵母</b>，从易到难排列。' },
  };
  /* 供健康小屋"发音进度地图"使用 */
  window.SPEAK_MAP = {
    lessons: LESSONS.map(l => ({ name: l.name.split(' · ')[0], icon: l.icon, items: l.items.map(i => i.word) })),
    consonants: CONSONANTS.map(g => ({ group: g.group, list: g.list.map(c => ({ c: c.c, n: c.words.length })) })),
    finals: FINALS.map(g => ({ group: g.group, list: g.list.map(c => ({ c: c.c, n: c.words.length })) })),
  };

  /* ---------- 口部运动热身操 ---------- */
  const WARM = [
    { name: '张大嘴巴', emoji: '😮', tip: '像小狮子打哈欠，嘴巴张到最大再合上', dur: 15, mouth: 'open' },
    { name: '抿住嘴唇', emoji: '😗', tip: '嘴唇轻轻抿紧——数 3 下——再松开', dur: 12, mouth: 'close' },
    { name: '噘嘴与咧嘴', emoji: '🐣', tip: '嘴巴噘成小鸡嘴，再咧开笑一笑', dur: 15, mouth: 'round' },
    { name: '鼓起腮帮', emoji: '🐿️', tip: '像小松鼠藏坚果，两颊鼓鼓坚持住', dur: 10, mouth: 'hold' },
    { name: '伸出小舌头', emoji: '👅', tip: '舌头伸出来——缩回去——伸出来', dur: 12, mouth: null },
    { name: '舌头左右舔', emoji: '🍭', tip: '舌头舔左右嘴角，像在擦嘴巴', dur: 15, mouth: null },
    { name: '弹舌打响', emoji: '🐴', tip: '舌头弹上颚"嗒嗒嗒"，像小马跑步', dur: 12, mouth: null },
    { name: '轻轻吹气', emoji: '💨', tip: '嘴唇噘成小圆圈，慢慢吹气像吹泡泡', dur: 12, mouth: 'round' },
  ];

  let offFrame = null;
  let recState = null;
  let els = null;
  let warmTimer = null;      // 热身操 interval
  let warmAnim = null;       // 热身操口型动画 interval
  let reviewQueue = null;    // 重点练习队列
  let shadowS = null;        // 复述挑战会话 { round, total, score, sent, phase }
  let mirrorStream = null;   // 照镜子：前置摄像头流
  let mirrorOn = false;

  /* ---------- 照镜子练口型（前置摄像头，画面不录制不保存） ---------- */
  async function attachMirror(videoEl) {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('no-camera');
      if (!mirrorStream) {
        mirrorStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        });
      }
      videoEl.srcObject = mirrorStream;
      try { videoEl.play(); } catch (e) {}
      return true;
    } catch (e) {
      mirrorOn = false;
      UI.toast('打不开摄像头镜子，请检查摄像头权限', '⚠️');
      return false;
    }
  }
  function stopMirror() {
    if (mirrorStream) { mirrorStream.getTracks().forEach(t => t.stop()); mirrorStream = null; }
    mirrorOn = false;
  }

  /* ---------- 录音（仅内存回放，绝不保存） ---------- */
  let mediaRecorder = null, recChunks = [], lastRecURL = null;
  function startRecording() {
    recChunks = [];
    if (lastRecURL) { try { URL.revokeObjectURL(lastRecURL); } catch (e) {} lastRecURL = null; }
    try {
      if (Snd.mic.stream && window.MediaRecorder) {
        mediaRecorder = new MediaRecorder(Snd.mic.stream);
        mediaRecorder.ondataavailable = e => { if (e.data && e.data.size) recChunks.push(e.data); };
        mediaRecorder.onstop = () => {
          if (!recChunks.length) return;
          try {
            const blob = new Blob(recChunks, { type: mediaRecorder.mimeType || 'audio/webm' });
            lastRecURL = URL.createObjectURL(blob);
            const btn = document.getElementById('btn-playme');
            if (btn) btn.removeAttribute('disabled');
          } catch (e) {}
        };
        mediaRecorder.start();
      }
    } catch (e) { mediaRecorder = null; }
  }
  function stopRecording() {
    try { if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop(); } catch (e) {}
  }
  function playLastRecording() {
    if (!lastRecURL) { UI.toast('正在准备回放，稍等一下再点', '⏳'); return; }
    try {
      const a = new Audio(lastRecURL);
      a.volume = Math.max(0.1, Math.min(1, Store.data.settings.volume));
      a.play();
    } catch (e) { UI.toast('回放失败，再试一次吧', '🙈'); }
  }

  const speakKey = (li, ii) => li + '-' + ii;
  function findItemByKey(key) {
    const [li, ii] = key.split('-').map(Number);
    if (LESSONS[li] && LESSONS[li].items[ii]) return { li, ii };
    return null;
  }

  function savedLesson() {
    const m = Store.data.module.speak;
    const li = Number.isInteger(m.lesson) && LESSONS[m.lesson] ? m.lesson : 0;
    const ii = Number.isInteger(m.item) && LESSONS[li].items[m.item] ? m.item : 0;
    const hasProgress = li > 0 || ii > 0 ||
      (Array.isArray(m.doneItems) && m.doneItems.some(key => /^\d+-\d+$/.test(key)));
    return { li, ii, hasProgress };
  }

  function render(root) {
    if (shadowS) { drawShadow(root); return; }
    if (reviewQueue) {
      // 声母键（c-开头）不属于课程体系，重点练习只排课程项
      while (reviewQueue.length && !findItemByKey(reviewQueue[0])) reviewQueue.shift();
      if (reviewQueue.length) { const pos = findItemByKey(reviewQueue[0]); drawLesson(root, pos.li, pos.ii, true); return; }
      reviewQueue = null;
    }
    const { li, ii } = savedLesson();
    drawLesson(root, li, ii);
  }

  function drawLesson(root, li, ii, isReview) {
    cancelSay();
    const lesson = LESSONS[li];
    if (ii >= lesson.items.length) ii = 0;
    const item = lesson.items[ii];
    const m = Store.data.module.speak;
    const doneItems = m.doneItems;
    const key = speakKey(li, ii);
    const done = doneItems.includes(key);
    const best = m.best[key] || 0;
    const weakKeys = isReview ? [] : Store.speakWeakKeys();

    root.innerHTML = `
      ${UI.micHintHTML()}
      <div class="speak-top-row">
        <div class="lesson-chips">
          ${LESSONS.map((l, i) => `<button class="chip ${!isReview && i === li ? 'active' : ''}" data-l="${i}">${l.icon} 第${['一','二','三','四','五','六','七','八','九','十','十一','十二'][i] || i + 1}课</button>`).join('')}
          ${weakKeys.length ? `<button class="chip chip-weak" id="weak-btn">🎯 重点练习 (${weakKeys.length})</button>` : ''}
          ${isReview ? '<span class="chip chip-review">🎯 重点练习中</span>' : ''}
        </div>
        <button class="btn btn-warmup" id="warmup-btn">🤸 口部热身操</button>
        <button class="btn btn-warmup btn-cons" id="cons-btn">🔤 声韵特训</button>
        <button class="btn btn-warmup btn-echo" id="shadow-btn">📝 复述挑战</button>
      </div>

      <div class="panel speak-panel">
        <div class="lesson-name">${isReview ? '🎯 ' : ''}${lesson.icon} ${lesson.name}</div>
        <div class="item-dots">
          ${lesson.items.map((it, i) => `<span class="dot ${doneItems.includes(speakKey(li, i)) ? 'done' : ''} ${i === ii ? 'now' : ''}" data-i="${i}"></span>`).join('')}
        </div>

        <div class="speak-item">
          <div class="speak-emoji">${item.emoji || '🗣️'}</div>
          <div class="speak-word">${item.word}${item.tone ? `<span class="tone-badge">${['', '一声', '二声', '三声', '四声'][item.tone]}</span>` : ''}</div>
          <div class="speak-py">${item.t}</div>
        </div>

        <div class="speak-face-row">
          ${UI.faceHTML('face-mid')}
          <div class="speak-tip" id="tipbox">${item.tip || ''}</div>
        </div>

        <div class="speak-controls" id="ctrl">
          <button class="btn btn-round" id="btn-listen"><span class="bi">🔊</span>听一听</button>
          <button class="btn btn-round" id="btn-mouth"><span class="bi">👄</span>看口型</button>
          <button class="btn btn-round" id="btn-mirror"><span class="bi">🪞</span>${mirrorOn ? '关镜子' : '照镜子'}</button>
          <button class="btn btn-round btn-primary" id="btn-say"><span class="bi">🎤</span>跟读（用麦克风）</button>
          <button class="btn btn-round btn-ghost" id="btn-no-mic">不用麦克风</button>
        </div>

        <div class="mirror-wrap" id="mirror-wrap" ${mirrorOn ? '' : 'hidden'}>
          <video id="mirror-video" autoplay playsinline muted></video>
          <div class="muted small">对照屏幕里的小脸，看着镜子里的自己一起做口型 👄</div>
        </div>

        <div class="speak-nav">
          <button class="btn btn-ghost" id="btn-prev" ${(ii === 0 && !isReview) ? 'disabled' : ''}>← 上一个</button>
          <span class="done-flag">${done ? '✅ 已完成' : ''}${best ? ` 最佳 ${'⭐'.repeat(best)}` : ''}</span>
          <button class="btn btn-ghost" id="btn-next">${isReview ? '下一个重点 →' : (ii === lesson.items.length - 1 ? '完成本课 🎉' : '下一个 →')}</button>
        </div>
      </div>`;

    els = { root, face: root.querySelector('.face-mid'), tip: root.querySelector('#tipbox'), ctrl: root.querySelector('#ctrl') };

    root.querySelector('#warmup-btn').addEventListener('click', () => drawWarmup(root));
    root.querySelector('#cons-btn').addEventListener('click', () => { reviewQueue = null; drawPhoneHome(root, 'c'); });
    root.querySelector('#shadow-btn').addEventListener('click', () => {
      shadowS = { round: 0, total: 5, score: 0, sent: '', phase: 'intro', level: 'short', src: 'all' };
      drawShadow(root);
    });
    const weakBtn = root.querySelector('#weak-btn');
    if (weakBtn) weakBtn.addEventListener('click', () => {
      reviewQueue = Store.speakWeakKeys();
      render(root);
    });

    if (!isReview) {
      root.querySelectorAll('.chip[data-l]').forEach(c =>
        c.addEventListener('click', () => {
          reviewQueue = null;
          Store.data.module.speak.lesson = +c.dataset.l;
          Store.data.module.speak.item = 0;
          Store.save();
          drawLesson(root, +c.dataset.l, 0);
        }));
      root.querySelectorAll('.dot').forEach(d =>
        d.addEventListener('click', () => {
          reviewQueue = null;
          Store.data.module.speak.item = +d.dataset.i; Store.save();
          drawLesson(root, li, +d.dataset.i);
        }));
    } else {
      root.querySelector('#btn-prev').addEventListener('click', () => { reviewQueue.push(reviewQueue.shift()); render(root); });
    }
    if (!isReview) {
      root.querySelector('#btn-prev').addEventListener('click', () => { drawLesson(root, li, ii - 1); });
    }
    root.querySelector('#btn-next').addEventListener('click', () => nextItem(root, li, ii, isReview));

    root.querySelector('#btn-listen').addEventListener('click', async () => {
      const b = root.querySelector('#btn-listen'); b.disabled = true;
      els.tip.textContent = '仔细听……🔊';
      const p = Snd.speak(item.word);
      talkMouth(item, p);
      await p;
      els.tip.textContent = item.tip || '';
      UI.setMouth(els.face, 0.05);
      b.disabled = false;
    });

    root.querySelector('#btn-mouth').addEventListener('click', async () => {
      const b = root.querySelector('#btn-mouth'); b.disabled = true;
      els.tip.textContent = '看好嘴巴的样子哦 👀';
      await playMouth(item, 2600);
      els.tip.textContent = item.tip || '';
      b.disabled = false;
    });

    root.querySelector('#btn-say').addEventListener('click', () => startSay(root, li, ii, item, isReview));
    root.querySelector('#btn-no-mic').addEventListener('click', () => startManualSay(root, li, ii, item, isReview));

    /* 照镜子：切页后自动重挂载已打开的摄像头 */
    if (mirrorOn) attachMirror(root.querySelector('#mirror-video'));
    root.querySelector('#btn-mirror').addEventListener('click', async () => {
      mirrorOn = !mirrorOn;
      const wrap = root.querySelector('#mirror-wrap');
      const btn = root.querySelector('#btn-mirror');
      if (mirrorOn) {
        wrap.hidden = false;
        btn.innerHTML = '<span class="bi">🪞</span>关镜子';
        await attachMirror(root.querySelector('#mirror-video'));
      } else {
        wrap.hidden = true;
        btn.innerHTML = '<span class="bi">🪞</span>照镜子';
        if (mirrorStream) { mirrorStream.getTracks().forEach(t => t.stop()); mirrorStream = null; }
      }
    });
  }

  /* ---------- 声母/韵母特训营（共用框架） ---------- */
  function drawPhoneHome(root, famKey) {
    cancelSay();
    const fam = PHONES[famKey];
    const best = Store.data.module.speak.best;
    const total = fam.all.length;
    let wonCount = 0;
    const groupsHtml = fam.data.map(g => `
      <div class="cons-group panel mini-panel">
        <div class="cg-title">${g.group} <span class="muted small">${g.age}</span></div>
        <div class="cons-grid">
          ${g.list.map(cn => {
            const starsAll = cn.words.map((w, i) => best[fam.prefix + '-' + cn.c + '-' + i] || 0);
            const min = Math.min(...starsAll);
            if (min >= 2) wonCount++;
            return `<button class="cons-card ${min >= 2 ? 'mastered' : ''}" data-c="${cn.c}">
              <span class="cc-letter" ${cn.c.length > 1 ? 'style="font-size:1.35rem"' : ''}>${cn.c}</span>
              <span class="cc-stars">${'⭐'.repeat(min)}${'·'.repeat(3 - min)}</span>
            </button>`;
          }).join('')}
        </div>
      </div>`).join('');
    root.innerHTML = `
      <div class="speak-top-row">
        <button class="btn btn-ghost btn-sm" id="cons-back">← 返回课程</button>
        <div class="round-title">${fam.title}</div>
        <button class="btn btn-warmup btn-cons" id="phone-switch">${famKey === 'c' ? '🎼 去练韵母' : '🔤 去练声母'}</button>
      </div>
      <div class="hint-bar">${fam.hint}<br>每个${fam.name}练 3 个词，全部 2 星以上就点亮 ✨（已点亮 <b>${wonCount} / ${total}</b>）</div>
      ${groupsHtml}
      <div class="muted small" style="text-align:center;margin:10px 0 20px">💡 一次练 2~3 个${fam.name}就够啦，贵在每天坚持</div>`;
    root.querySelector('#cons-back').addEventListener('click', () => { reviewQueue = null; render(root); });
    root.querySelector('#phone-switch').addEventListener('click', () => drawPhoneHome(root, famKey === 'c' ? 'f' : 'c'));
    root.querySelectorAll('.cons-card').forEach(b =>
      b.addEventListener('click', () => {
        const cn = fam.all.find(x => x.c === b.dataset.c);
        drawPhoneWords(root, famKey, cn, 0);
      }));
  }

  function drawPhoneWords(root, famKey, cn, idx) {
    cancelSay();
    const fam = PHONES[famKey];
    const word = cn.words[idx];
    const ck = fam.prefix + '-' + cn.c + '-' + idx;
    const m = Store.data.module.speak;
    const best = m.best[ck] || 0;
    const done = m.doneItems.includes(ck);
    root.innerHTML = `
      ${UI.micHintHTML()}
      <div class="speak-top-row">
        <button class="btn btn-ghost btn-sm" id="cw-back">← ${fam.name}表</button>
        <div class="round-title">${famKey === 'c' ? '🔤' : '🎼'} ${fam.name}「${cn.c}」</div>
      </div>
      <div class="panel speak-panel">
        <div class="item-dots">
          ${cn.words.map((w, i) => `<span class="dot ${m.doneItems.includes(fam.prefix + '-' + cn.c + '-' + i) ? 'done' : ''} ${i === idx ? 'now' : ''}"></span>`).join('')}
        </div>
        <div class="cons-tip-big">💡 要领：${cn.tip}</div>
        <div class="speak-item">
          <div class="speak-emoji">${word.emoji}</div>
          <div class="speak-word">${word.w}</div>
          <div class="speak-py">${word.py}</div>
        </div>
        <div class="speak-face-row">
          ${UI.faceHTML('face-mid')}
          <div class="speak-tip" id="tipbox">先听示范，再大声跟读：${word.w}</div>
        </div>
        <div class="speak-controls" id="ctrl">
          <button class="btn btn-round" id="btn-listen"><span class="bi">🔊</span>听一听</button>
          <button class="btn btn-round" id="btn-mouth"><span class="bi">👄</span>看口型</button>
          <button class="btn btn-round btn-primary" id="btn-say"><span class="bi">🎤</span>跟读（用麦克风）</button>
          <button class="btn btn-round btn-ghost" id="btn-no-mic">不用麦克风</button>
        </div>
        <div class="speak-nav">
          <span></span>
          <span class="done-flag">${done ? '✅ 已完成' : ''}${best ? ` 最佳 ${'⭐'.repeat(best)}` : ''}</span>
          <button class="btn btn-ghost" id="btn-cnext">${idx === cn.words.length - 1 ? `完成本${fam.name} ✨` : '下一个词 →'}</button>
        </div>
      </div>`;

    els = { root, face: root.querySelector('.face-mid'), tip: root.querySelector('#tipbox'), ctrl: root.querySelector('#ctrl') };
    const goNext = () => {
      if (idx + 1 < cn.words.length) drawPhoneWords(root, famKey, cn, idx + 1);
      else drawPhoneDone(root, famKey, cn);
    };
    const item = {
      word: word.w, t: word.py, py: word.py, emoji: word.emoji, tip: cn.tip, open: 0.6,
      _ck: ck,
      _onNext: goNext,
      _onDemo: () => drawPhoneWords(root, famKey, cn, idx),
    };

    root.querySelector('#cw-back').addEventListener('click', () => drawPhoneHome(root, famKey));
    root.querySelector('#btn-listen').addEventListener('click', async () => {
      const b = root.querySelector('#btn-listen'); b.disabled = true;
      els.tip.textContent = '仔细听……🔊';
      const p = Snd.speak(word.w);
      talkMouth(item, p);
      await p;
      els.tip.textContent = cn.tip;
      UI.setMouth(els.face, 0.05);
      b.disabled = false;
    });
    root.querySelector('#btn-mouth').addEventListener('click', async () => {
      const b = root.querySelector('#btn-mouth'); b.disabled = true;
      await playMouth(item, 2200);
      b.disabled = false;
    });
    root.querySelector('#btn-say').addEventListener('click', () => startSay(root, null, null, item, false));
    root.querySelector('#btn-no-mic').addEventListener('click', () => startManualSay(root, null, null, item, false));
    root.querySelector('#btn-cnext').addEventListener('click', goNext);
  }

  function drawPhoneDone(root, famKey, cn) {
    cancelSay();
    const fam = PHONES[famKey];
    const best = Store.data.module.speak.best;
    const stars = [0, 1, 2].map(i => best[fam.prefix + '-' + cn.c + '-' + i] || 0);
    const min = Math.min(...stars);
    root.innerHTML = `
      <div class="panel center-panel">
        <div class="big-emoji">${min >= 2 ? '🏆' : (famKey === 'c' ? '🔤' : '🎼')}</div>
        <h2>${fam.name}「${cn.c}」练完啦！</h2>
        <div class="cons-score-row">
          ${cn.words.map((w, i) => `<div class="cons-score">${w.emoji}<div class="cs-w">${w.w}</div><div>${'⭐'.repeat(stars[i]) || '·'}</div></div>`).join('')}
        </div>
        <p class="lead">${min >= 2 ? `全部 2 星以上，这个${fam.name}点亮啦 ✨` : '再练一轮，争取全部点亮！'}</p>
        <div class="result-btns">
          <button class="btn btn-ghost" id="again">再练一遍</button>
          <button class="btn btn-primary" id="back2">回${fam.name}表</button>
        </div>
      </div>`;
    if (min >= 2) UI.confetti(40);
    root.querySelector('#again').addEventListener('click', () => drawPhoneWords(root, famKey, cn, 0));
    root.querySelector('#back2').addEventListener('click', () => drawPhoneHome(root, famKey));
  }

  /* ---------- 热身操 ---------- */
  function drawWarmup(root) {
    cancelSay();
    let idx = 0;
    clearInterval(warmTimer);
    clearInterval(warmAnim);

    function drawOne() {
      if (idx >= WARM.length) return finishWarmup(root);
      const w = WARM[idx];
      let left = w.dur;
      root.innerHTML = `
        <div class="panel warmup-panel" data-idx="${idx}">
          <div class="warmup-head">
            <button class="btn btn-ghost btn-sm" id="wu-quit">← 退出</button>
            <div class="round-title">🤸 口部热身操</div>
            <div class="round-count">${idx + 1} / ${WARM.length}</div>
          </div>
          <div class="warmup-emoji wiggle">${w.emoji}</div>
          <div class="warmup-name">${w.name}</div>
          <div class="warmup-tip">${w.tip}</div>
          <div class="warmup-face">${UI.faceHTML('face-mid')}</div>
          <div class="warmup-count" id="wu-count">${left}</div>
          <div class="result-btns">
            <button class="btn btn-ghost" id="wu-skip">跳过这一节 ⏭</button>
          </div>
          <div class="muted small">跟着小脸一起做，做满时间就自动下一节</div>
        </div>`;

      const face = root.querySelector('.face-mid');
      Snd.speak(w.name);
      // 口型动画
      clearInterval(warmAnim);
      let t = 0;
      warmAnim = setInterval(() => {
        t += 0.4;
        if (!face || !document.body.contains(face)) { clearInterval(warmAnim); return; }
        const wave = (Math.sin(t * 2) + 1) / 2;
        if (w.mouth === 'open') UI.setMouth(face, 0.25 + 0.75 * wave);
        else if (w.mouth === 'close') UI.setMouth(face, 0.06 + 0.14 * wave);
        else if (w.mouth === 'round') { UI.setMouth(face, 0.3 + 0.35 * wave, wave > 0.5); }
        else if (w.mouth === 'hold') UI.setMouth(face, 0.08, true);
        else UI.setMouth(face, 0.1 + 0.15 * wave);
      }, 180);

      clearInterval(warmTimer);
      warmTimer = setInterval(() => {
        left--;
        const c = document.getElementById('wu-count');
        if (c) c.textContent = Math.max(0, left);
        if (left <= 5 && left > 0) Snd.tone(880, 0.08, { vol: .3 });
        if (left <= 0) {
          clearInterval(warmTimer); clearInterval(warmAnim);
          Snd.ding(true);
          idx++;
          setTimeout(drawOne, 400);
        }
      }, 1000);

      root.querySelector('#wu-quit').addEventListener('click', () => {
        clearInterval(warmTimer); clearInterval(warmAnim);
        reviewQueue = null;
        render(root);
      });
      root.querySelector('#wu-skip').addEventListener('click', () => {
        clearInterval(warmTimer); clearInterval(warmAnim);
        idx++;
        drawOne();
      });
    }
    drawOne();
  }

  function finishWarmup(root) {
    Store.addWarmup();
    Store.addStars(2, 'speak');
    const n = Store.data.module.speak.warmups;
    root.innerHTML = `
      <div class="panel center-panel">
        <div class="big-emoji">🤸</div>
        <h2>热身操做完了！</h2>
        <div class="stars-line">⭐⭐</div>
        <p class="lead">嘴巴和舌头都活动开了，<br>现在说话会更清楚哦！<br><span class="muted small">已完成热身操 ${n} 次</span></p>
        <div class="result-btns">
          <button class="btn btn-ghost" id="wu-again">再做一遍</button>
          <button class="btn btn-primary" id="wu-go">开始发音课 🗣️</button>
        </div>
      </div>`;
    UI.confetti(40);
    root.querySelector('#wu-again').addEventListener('click', () => drawWarmup(root));
    root.querySelector('#wu-go').addEventListener('click', () => {
      reviewQueue = null;
      render(root);
    });
  }

  /* ---------- 下一个 / 完成课程 ---------- */
  function nextItem(root, li, ii, isReview) {
    const m = Store.data.module.speak;
    if (isReview) {
      reviewQueue.shift();
      if (reviewQueue.length) { render(root); return; }
      reviewQueue = null;
      Store.addStars(2, 'speak');
      UI.awardStars(2, '重点练习完成！').then(() => render(root));
      return;
    }
    if (ii === LESSONS[li].items.length - 1) {
      Store.addStars(3, 'speak');
      UI.awardStars(3, '完成《' + LESSONS[li].name + '》');
      const nl = li + 1;
      if (nl < LESSONS.length) {
        UI.toast('解锁新课程！', '🎉');
        m.lesson = nl; m.item = 0;
      } else {
        UI.toast('全部课程完成，你真厉害！', '🏆');
        m.lesson = 0; m.item = 0;
      }
      Store.save();
      drawLesson(root, m.lesson, m.item);
    } else {
      m.lesson = li; m.item = ii + 1; Store.save();
      drawLesson(root, li, ii + 1);
    }
  }

  /* ---------- 口型动画 ---------- */
  function talkMouth(item, prom) {
    const iv = setInterval(() => {
      UI.setMouth(els.face, Math.random() * (item.open != null ? item.open : 0.8), item.round);
    }, 130);
    prom.then(() => {
      clearInterval(iv);
      UI.setMouth(els.face, 0.05);
    });
  }
  function playMouth(item, durMs) {
    return new Promise(res => {
      const t0 = performance.now();
      const iv = setInterval(() => {
        const t = (performance.now() - t0) / durMs;
        if (t >= 1) {
          clearInterval(iv);
          UI.setMouth(els.face, item.open != null ? item.open : 0.6, item.round);
          setTimeout(res, 600);
          return;
        }
        const wave = (Math.sin(t * Math.PI * 3 - Math.PI / 2) + 1) / 2;
        const base = item.open != null ? item.open : 0.6;
        UI.setMouth(els.face, base * (0.25 + 0.75 * wave), item.round);
      }, 70);
    });
  }

  /* ---------- 声调：目标调型曲线与方向判断 ---------- */
  const TONE_CURVES = {
    1: [0.72, 0.72, 0.72, 0.72, 0.72, 0.72],
    2: [0.30, 0.42, 0.54, 0.65, 0.76, 0.88],
    3: [0.68, 0.48, 0.36, 0.34, 0.50, 0.70],
    4: [0.90, 0.76, 0.62, 0.48, 0.34, 0.20],
  };
  const TONE_TIPS = {
    1: '尽量让声音保持平平的，不升也不降',
    2: '声音要像爬坡一样慢慢往上走 ↗',
    3: '声音先沉下去、再扬上来，像画个勾 ∨',
    4: '声音从高处果断地降下来 ↘',
  };
  function toneDirectionMatch(tone, pitches) {
    const v = (pitches || []).filter(p => p > 0);
    if (v.length < 4) return null;
    const avg = arr => arr.reduce((s, x) => s + x, 0) / arr.length;
    const n = v.length;
    const first = avg(v.slice(0, Math.max(1, Math.floor(n / 3))));
    const mid = avg(v.slice(Math.floor(n / 3), Math.floor(2 * n / 3)));
    const last = avg(v.slice(Math.floor(2 * n / 3)));
    switch (tone) {
      case 1: return Math.abs(last - first) < first * 0.12;
      case 2: return last - first > 15;
      case 3: return first - mid > 8 && last - mid > 8;
      case 4: return first - last > 15;
    }
    return null;
  }
  function drawToneCompare(cv, tone, pitches) {
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height, pad = 14;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#FFFDF5';
    ctx.fillRect(0, 0, W, H);
    const yOf = t => H - pad - t * (H - 2 * pad);
    // 目标调型：灰色虚线
    const curve = TONE_CURVES[tone] || TONE_CURVES[1];
    ctx.strokeStyle = '#B9AB93';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    curve.forEach((t, i) => {
      const x = pad + (i / (curve.length - 1)) * (W - 2 * pad);
      if (i === 0) ctx.moveTo(x, yOf(t)); else ctx.lineTo(x, yOf(t));
    });
    ctx.stroke();
    ctx.setLineDash([]);
    // 用户音高曲线：蓝色实线（无声处断开）
    const seq = pitches || [];
    const voiced = seq.filter(p => p > 0);
    if (voiced.length >= 2) {
      const mn = Math.min(...voiced), mx = Math.max(...voiced);
      const rng = Math.max(15, mx - mn);
      ctx.strokeStyle = '#3E8BFF';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      let drawing = false;
      seq.forEach((p, i) => {
        const x = pad + (i / Math.max(1, seq.length - 1)) * (W - 2 * pad);
        if (p > 0) {
          const t = 0.2 + 0.7 * ((p - mn) / rng);
          if (!drawing) { ctx.moveTo(x, yOf(t)); drawing = true; }
          else ctx.lineTo(x, yOf(t));
        } else drawing = false;
      });
      ctx.stroke();
    } else {
      ctx.fillStyle = '#B9AB93';
      ctx.font = '16px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('没有捕捉到音高，再试一次', W / 2, H / 2);
    }
  }

  /* ---------- 跟读环节 ---------- */
  function cancelSay() {
    if (!recState) return;
    const st = recState;
    recState = null;
    st.stopped = true;
    st.ai = null;
    clearTimeout(st.timer);
    if (st.recognition) st.recognition.abort();
    if (offFrame) { offFrame(); offFrame = null; }
    stopRecording();
    Snd.stopMic();
  }

  function startManualSay(root, li, ii, item, isReview, unavailable = false) {
    cancelSay();
    const ctrl = els.ctrl;
    ctrl.innerHTML = `
      <div class="say-box">
        <div class="say-title" id="manual-say-title" tabindex="-1">不用麦克风也能继续</div>
        <p>${unavailable ? '麦克风未开启。' : ''}跟着示范练习「${escapeHtml(item.word)}」。不会录音，也不会自动评分。</p>
        <div class="result-btns">
          <button class="btn btn-ghost" id="btn-demo-again">回到示范</button>
          <button class="btn btn-primary btn-xl" id="btn-done2">我练好了</button>
        </div>
      </div>`;
    ctrl.querySelector('#manual-say-title').focus({ preventScroll: true });
    ctrl.querySelector('#btn-demo-again').addEventListener('click', () => {
      if (item._onDemo) item._onDemo();
      else drawLesson(root, li, ii, isReview);
      root.querySelector('#btn-mouth').focus({ preventScroll: true });
    });
    const done = ctrl.querySelector('#btn-done2');
    done.addEventListener('click', () => {
      done.disabled = true;
      ctrl.querySelector('#btn-demo-again').disabled = true;
      markDoneKey(item._ck || speakKey(li, ii), li, ii);
      Store.addCount('say');
      Store.addTrace('say', '跟读练习「' + item.word + '」· 未用麦克风');
      Store.addStars(1, 'speak');
      UI.awardStars(1, '完成跟读！').then(() => {
        if (!ctrl.isConnected) return;
        if (item._onNext) item._onNext();
        else drawLesson(root, li, ii, isReview);
      });
    });
  }

  async function startSay(root, li, ii, item, isReview) {
    cancelSay();
    const ctrl = els.ctrl;
    ctrl.innerHTML = `
      <div class="say-box">
        <p class="say-title" role="status">正在等待麦克风权限</p>
        <p>如果浏览器询问权限，可以选择允许，也可以直接练习。</p>
        <button class="btn btn-ghost btn-xl" id="btn-skip-mic">不用麦克风</button>
      </div>`;

    const st = { frames: [], ai: null, timer: null, stopped: false };
    recState = st;
    const skip = ctrl.querySelector('#btn-skip-mic');
    skip.focus({ preventScroll: true });
    skip.addEventListener('click', () => startManualSay(root, li, ii, item, isReview));

    try {
      await Snd.startMic();
    } catch (e) {
      if (recState === st && ctrl.isConnected) startManualSay(root, li, ii, item, isReview, true);
      return;
    }
    if (recState !== st || !ctrl.isConnected) return;

    ctrl.innerHTML = `
      <div class="say-box">
        <div class="say-title">🎤 轮到你啦，大声说：「${escapeHtml(item.word)}」</div>
        <div class="say-meter"><div class="say-fill" id="sayfill"></div></div>
        <div class="say-face-row">${UI.faceHTML('face-mid-2')}</div>
        <button class="btn btn-primary btn-xl" id="btn-stop">说完了 👆</button>
        <div class="muted small">最长录 9 秒，说完就点按钮</div>
      </div>`;
    const face2 = ctrl.querySelector('.face-mid-2');
    const fill = ctrl.querySelector('#sayfill');
    const stop = ctrl.querySelector('#btn-stop');
    stop.focus({ preventScroll: true });
    stop.addEventListener('click', () => finishSay(root, li, ii, item, isReview));

    st.recognition = new AbortController();
    Snd.recognizeOnce(9500, st.recognition.signal, final => {
      if (recState === st && !st.stopped) st.ai = final;
    });
    startRecording();   // 录下这段跟读，仅用于内存回放
    offFrame = Snd.onFrame(fr => {
      if (st.stopped) return;
      st.frames.push(fr);
      UI.setMouth(face2, Math.min(1, fr.level * 1.45));
      fill.style.width = (fr.level * 100).toFixed(1) + '%';
    });
    st.timer = setTimeout(() => finishSay(root, li, ii, item, isReview), 9000);
  }

  function finishSay(root, li, ii, item, isReview) {
    if (!recState || recState.stopped) return;
    const st = recState;
    st.stopped = true;
    const ai = st.ai;
    const frames = st.frames;
    recState = null;
    clearTimeout(st.timer);
    if (offFrame) { offFrame(); offFrame = null; }
    stopRecording();
    Snd.stopMic();
    if (st.recognition) st.recognition.abort();

    const voiced = frames.filter(f => f.voiced);
    const voicedSec = voiced.reduce((s, f) => s + f.dt, 0);
    const peak = frames.reduce((s, f) => Math.max(s, f.level), 0);
    const avgV = voiced.length ? voiced.reduce((s, f) => s + f.level, 0) / voiced.length : 0;

    let stars = 0, tips = [];
    if (voicedSec < 0.3) {
      tips.push('没有听到你的声音，离麦克风近一点、大胆一点再试！');
    } else {
      stars = 1;
      if (avgV < 0.12) tips.push('声音有点小，再大声一点点 💪');
      if (voicedSec < 0.9) tips.push('很好！试着把声音拉得更长一些～');
      if (voicedSec >= 0.9 && avgV >= 0.12) stars = 2;
      if (voicedSec >= 1.8 && avgV >= 0.2) stars = 3;
    }

    let aiLine = '';
    if (ai && ai.heard) {
      const sim = Snd.textSimilar(ai.heard, item.word + item.t);
      aiLine = `<div class="ai-line">🤖 小助手听到你说：<b>“${escapeHtml(ai.heard)}”</b> ${sim >= 0.6 ? '✅ 很接近！' : '～ 再练一练'}</div>`;
      if (sim >= 0.6 && stars < 2) { stars = 2; tips = tips.filter(t => !t.includes('小')); }
      if (sim >= 0.9) stars = 3;
    } else if (ai === null && voicedSec >= 0.3) {
      aiLine = `<div class="ai-line muted small">🤖 本机语音识别不可用，已按声音大小和时长评分</div>`;
    }

    if (stars >= 2) tips.length = 0;
    if (stars === 3) tips.push('完美！声音响亮，说得又久又清楚 🎉');

    /* 声调课：音高曲线对比 + 方向判断 */
    let toneBlock = '';
    let tonePitches = null;
    if (item.tone && frames.length) {
      tonePitches = frames.map(f => f.pitch);
      const match = toneDirectionMatch(item.tone, tonePitches);
      let toneTip = '';
      if (match === true) {
        toneTip = '🎵 声调方向完全正确，太棒了！';
        if (stars > 0 && stars < 3) stars = Math.min(3, stars + 1);
      } else if (match === false) {
        toneTip = '🎵 ' + TONE_TIPS[item.tone];
      }
      toneBlock = `
        <div class="tone-compare">
          <canvas id="toneCanvas" width="320" height="150"></canvas>
          <div class="tone-legend">灰色虚线 = 标准调型 ｜ <span class="lg-blue">蓝色实线 = 你刚才的声音</span></div>
          ${toneTip ? `<div class="tips-line">${toneTip}</div>` : ''}
        </div>`;
    }

    const key = item._ck || speakKey(li, ii);
    let bestLine = '';
    if (stars > 0) {
      markDoneKey(key, li, ii);
      const improved = Store.setSpeakBest(key, stars);
      const best = Store.data.module.speak.best[key] || 0;
      bestLine = `<div class="best-line">${improved && stars === 3 ? '🎉 新纪录！' : '🏅 历史最佳：' + '⭐'.repeat(best)}</div>`;
      Store.addStars(stars, 'speak');
      Store.addCount('say');
      Store.addTrace('say', '跟读「' + item.word + '」' + '⭐'.repeat(stars));
    }

    const canReplay = !!(Snd.mic.stream || lastRecURL) || 'MediaRecorder' in window;
    const bar = (label, v) => `
      <div class="meter-row"><span>${label}</span>
        <div class="meter"><i style="width:${Math.round(Math.min(1, v) * 100)}%"></i></div>
      </div>`;

    els.ctrl.innerHTML = `
      <div class="say-result">
        <div class="stars-line">${'⭐'.repeat(Math.max(stars, 0)) || '😢'}</div>
        ${bestLine}
        ${aiLine}
        ${bar('音量', peak)}
        ${bar('发声时长', voicedSec / 2)}
        ${toneBlock}
        <div class="result-btns compact">
          <button class="btn btn-ghost" id="btn-model">🔊 听示范</button>
          <button class="btn btn-ghost" id="btn-playme" ${canReplay ? '' : 'disabled'}>▶️ 听我自己</button>
        </div>
        <div class="muted small compare-tip">先听示范，再听自己说的，找找不一样的地方</div>
        <div class="tips-line">${tips.map(t => '💡 ' + t).join('<br>') || '💡 太棒了，继续保持！'}</div>
        <div class="result-btns">
          <button class="btn btn-ghost" id="btn-retry">再来一次</button>
          <button class="btn btn-primary" id="btn-go">${stars > 0 ? '下一项 →' : '我再试试'}</button>
        </div>
      </div>`;

    els.ctrl.querySelector('#btn-model').addEventListener('click', () => Snd.speak(item.word));
    els.ctrl.querySelector('#btn-playme').addEventListener('click', playLastRecording);
    if (item.tone && tonePitches) drawToneCompare(document.getElementById('toneCanvas'), item.tone, tonePitches);
    els.ctrl.querySelector('#btn-retry').addEventListener('click', () => startSay(root, li, ii, item, isReview));
    els.ctrl.querySelector('#btn-go').addEventListener('click', () => {
      if (stars > 0) {
        UI.awardStars(stars, '说得真好！').then(() => (item._onNext ? item._onNext() : nextItem(root, li, ii, isReview)));
      } else {
        startSay(root, li, ii, item, isReview);
      }
    });
  }

  /* ---------- 复述挑战：听句子 → 复述 → 识别评分（句长三档 × 题库来源，定向训练） ---------- */
  const SHADOW_LEVELS = [
    { id: 'short', icon: '🌱', name: '短句入门', min: 0, max: 6 },
    { id: 'mid',   icon: '🌿', name: '中句练习', min: 7, max: 11 },
    { id: 'long',  icon: '🌳', name: '长句挑战', min: 12, max: 99 },
  ];
  const SHADOW_SOURCES = [
    { id: 'all',      icon: '🎲', name: '全部' },
    { id: 'dialogue', icon: '💬', name: '对话台词' },
    { id: 'story',    icon: '📖', name: '故事句子' },
    { id: 'song',     icon: '🎶', name: '儿歌韵句' },
  ];
  function shadowSentPool(levelId, srcId) {
    const all = [
      ...LESSONS[3].items.map(i => i.word),   // 课本短句（仅在"全部"中出现）
      ...LESSONS[5].items.map(i => i.word),   // 儿歌句
      ...(window.SHADOW_SENTS || []),          // 对话 + 故事
    ];
    let pool = all;
    if (srcId === 'dialogue') pool = window.SHADOW_SRC_D || [];
    else if (srcId === 'story') pool = window.SHADOW_SRC_S || [];
    else if (srcId === 'song') pool = LESSONS[5].items.map(i => i.word);
    if (!pool.length) pool = all;
    const lv = SHADOW_LEVELS.find(x => x.id === levelId);
    if (!lv) return pool;
    const filtered = pool.filter(s => s.length >= lv.min && s.length <= lv.max);
    return filtered.length >= 3 ? filtered : pool;   // 该档不足 3 句时放宽到该来源全部
  }

  function cancelShadow() {
    const s = shadowS;
    shadowS = null;
    if (!s) return;
    clearTimeout(s.timer);
    if (s.recognition) s.recognition.abort();
    Snd.stopSpeak();
  }

  function drawShadow(root) {
    cancelSay();
    const s = shadowS;
    const canRecognize = Snd.canRecognizeLocally();

    if (s.phase === 'intro') {
      const lvMeta = SHADOW_LEVELS.find(x => x.id === s.level);
      const srcMeta = SHADOW_SOURCES.find(x => x.id === s.src);
      root.innerHTML = `
        ${UI.micHintHTML()}
        <div class="panel center-panel">
          <div class="big-emoji">📝</div>
          <h2>复述挑战${lvMeta ? ` · ${lvMeta.name} ${lvMeta.icon}` : ''}${srcMeta && srcMeta.id !== 'all' ? ` · ${srcMeta.icon}${srcMeta.name}` : ''}</h2>
          <p class="lead">听一句话，<b>不看文字</b>，跟着复述出来！<br>练的是"听清 + 记住 + 说出来"整条链路。</p>
          <div class="muted small">${canRecognize ? '共 5 句 · 说得像就有星星 ⭐（浏览器会帮你听）' : '共 5 句 · 本浏览器不支持自动识别，由爸爸妈妈判断'}</div>
          <div class="muted small" style="margin-top:6px">① 句长：</div>
          <div class="result-btns shadow-levels">
            ${SHADOW_LEVELS.map(l => `
              <button class="btn ${s.level === l.id ? 'btn-primary' : 'btn-ghost'}" data-shlvl="${l.id}">
                ${l.icon} ${l.name}<span class="muted small">（${l.min === 0 ? '≤6' : l.min + '–' + (l.max === 99 ? '' : l.max)}字）</span>
              </button>`).join('')}
          </div>
          <div class="muted small" style="margin-top:8px">② 题库来源：</div>
          <div class="result-btns shadow-levels">
            ${SHADOW_SOURCES.map(sc => `
              <button class="btn ${s.src === sc.id ? 'btn-primary' : 'btn-ghost'}" data-shsrc="${sc.id}">${sc.icon} ${sc.name}</button>`).join('')}
          </div>
          <div class="result-btns">
            <button class="btn btn-ghost" id="sh-back">← 返回课程</button>
            <button class="btn btn-primary btn-xl" id="sh-start" ${s.level ? '' : 'disabled'}>开始挑战 🎧</button>
          </div>
        </div>`;
      root.querySelectorAll('[data-shlvl]').forEach(b =>
        b.addEventListener('click', () => {
          s.level = b.dataset.shlvl;
          drawShadow(root);
        }));
      root.querySelectorAll('[data-shsrc]').forEach(b =>
        b.addEventListener('click', () => {
          s.src = b.dataset.shsrc;
          drawShadow(root);
        }));
      root.querySelector('#sh-back').addEventListener('click', () => { cancelShadow(); render(root); });
      root.querySelector('#sh-start').addEventListener('click', () => { s.phase = 'listen'; shadowNextSent(); drawShadow(root); });
      return;
    }

    if (s.phase === 'summary') {
      const lvMeta = SHADOW_LEVELS.find(x => x.id === s.level);
      const srcMeta = SHADOW_SOURCES.find(x => x.id === s.src);
      const stars = s.score >= 4 ? 2 : s.score >= 2 ? 1 : 0;
      if (!s.rewarded) {
        s.rewarded = true;
        if (stars > 0) Store.addStars(stars, 'speak');
        UI.confetti(s.score >= 4 ? 40 : 20);
      }
      root.innerHTML = `
        <div class="panel center-panel">
          <div class="big-emoji">${s.score >= 4 ? '🏆' : '💪'}</div>
          <h2>复述挑战完成${lvMeta ? ` · ${lvMeta.name}` : ''}${srcMeta && srcMeta.id !== 'all' ? ` · ${srcMeta.name}` : ''}！</h2>
          <div class="sum-score">复述成功 <b>${s.score}</b> / ${s.total} 句</div>
          <div class="stars-line">${'⭐'.repeat(stars) || '继续加油'}</div>
          <div class="result-btns">
            <button class="btn btn-ghost" id="sh-again">再来一轮</button>
            <button class="btn btn-primary" id="sh-home">返回课程</button>
          </div>
        </div>`;
      root.querySelector('#sh-again').addEventListener('click', () => {
        shadowS = { round: 0, total: 5, score: 0, sent: '', phase: 'listen', level: s.level, src: s.src };
        shadowNextSent(); drawShadow(root);
      });
      root.querySelector('#sh-home').addEventListener('click', () => { cancelShadow(); render(root); });
      return;
    }

    /* listen / judging / result */
    const lvMeta = SHADOW_LEVELS.find(x => x.id === s.level);
    const srcMeta = SHADOW_SOURCES.find(x => x.id === s.src);
    root.innerHTML = `
      <div class="panel drama-panel">
        <div class="round-head">
          <button class="btn btn-ghost btn-sm" id="sh-quit">← 退出</button>
          <div class="round-title">📝 复述挑战${lvMeta ? ' · ' + lvMeta.name + ' ' + lvMeta.icon : ''}${srcMeta && srcMeta.id !== 'all' ? ' · ' + srcMeta.icon + srcMeta.name : ''}</div>
          <div class="round-count">${s.round + 1} / ${s.total}</div>
        </div>
        <div class="score-chip">已成功 <b>${s.score}</b> 句</div>
        <div class="sh-big" id="sh-text" data-slen="${s.sent.length}">${s.phase === 'result' ? escapeHtml(s.sent) : '👂 ？？？'}</div>
        <div class="feedback" id="fb">${s.phase === 'result' ? '' : '<span class="muted small">先仔细听，再大声复述</span>'}</div>
        <div class="result-btns" id="sh-btns"></div>
      </div>`;
    root.querySelector('#sh-quit').addEventListener('click', () => { cancelShadow(); render(root); });

    const btns = root.querySelector('#sh-btns');
    const fb = root.querySelector('#fb');

    if (s.phase === 'listen') {
      btns.innerHTML = `
        <button class="btn btn-round" id="sh-hear">🔊 听句子</button>
        <button class="btn btn-primary btn-round" id="sh-say">🎤 我来复述</button>`;
      btns.querySelector('#sh-hear').addEventListener('click', () => Snd.speak(s.sent, { rate: 0.75 }));
      s.timer = setTimeout(() => {
        if (shadowS === s && s.phase === 'listen') Snd.speak(s.sent, { rate: 0.75 });
      }, 350);
      btns.querySelector('#sh-say').addEventListener('click', async () => {
        if (shadowS !== s || s.phase !== 'listen') return;
        s.phase = 'judging';
        btns.querySelectorAll('button').forEach(button => { button.disabled = true; });
        clearTimeout(s.timer);
        Snd.stopSpeak();
        fb.innerHTML = '<span class="muted small">🎙 正在听你说……</span>';
        const recognition = new AbortController();
        s.recognition = recognition;
        const res = await Snd.recognizeOnce(6000, recognition.signal);
        if (shadowS !== s || s.recognition !== recognition) return;
        s.recognition = null;
        if (res && res.heard != null) {
          const sim = Snd.textSimilar(res.heard, s.sent);
          s.phase = 'result';
          s.lastHeard = res.heard;
          s.lastOk = sim >= 0.6;
          drawShadowResult();
        } else {
          // 无识别能力：家长判断模式
          s.phase = 'result';
          s.lastHeard = null;
          s.lastOk = null;
          drawShadowResult();
        }
      });
    }

    function drawShadowResult() {
      const ok = s.lastOk;
      const showBtns = () => {
        btns.innerHTML = '';
        if (ok === null) {
          fb.innerHTML = `<div class="muted small">本次不使用自动识别，请家长听完后判断：</div>`;
          const b1 = document.createElement('button');
          b1.className = 'btn btn-primary btn-round';
          b1.textContent = '说清楚了 ✅';
          b1.addEventListener('click', () => shadowScore(true));
          const b2 = document.createElement('button');
          b2.className = 'btn btn-ghost btn-round';
          b2.textContent = '还不行，下一句';
          b2.addEventListener('click', () => shadowNext());
          btns.append(b2, b1);
        } else if (ok) {
          fb.innerHTML = `<span class="fb-ok">✅ 复述得很好！${s.lastHeard ? '（听到：「' + escapeHtml(s.lastHeard) + '」）' : ''}</span>`;
          shadowScore(true);
        } else {
          fb.innerHTML = `<span class="fb-no">🤔 好像听到的是「${escapeHtml(s.lastHeard || '…')}」，再试一次！</span>`;
          const b1 = document.createElement('button');
          b1.className = 'btn btn-round';
          b1.textContent = '🔊 再听再试';
          b1.addEventListener('click', () => { s.phase = 'listen'; drawShadow(root); });
          const b2 = document.createElement('button');
          b2.className = 'btn btn-ghost btn-round';
          b2.textContent = '下一句 →';
          b2.addEventListener('click', () => shadowNext());
          btns.append(b1, b2);
        }
      };
      showBtns();
    }

    function shadowScore(good) {
      if (shadowS !== s || s.advancing) return;
      s.advancing = true;
      btns.querySelectorAll('button').forEach(button => { button.disabled = true; });
      if (good) {
        s.score++;
        Store.addCount('say');
        Store.addShadowWin();
        Snd.ding(true);
        UI.confetti(14);
        UI.vibrate(60);
      }
      s.timer = setTimeout(shadowNext, 900);
    }
    function shadowNext() {
      if (shadowS !== s) return;
      s.advancing = false;
      s.round++;
      if (s.round >= s.total) s.phase = 'summary';
      else { s.phase = 'listen'; shadowNextSent(); }
      drawShadow(root);
    }
  }
  function shadowNextSent() {
    const pool = shadowSentPool(shadowS.level, shadowS.src);
    const s = shadowS;
    let sent = s.sent;
    while (sent === s.sent && pool.length > 1) sent = pool[Math.floor(Math.random() * pool.length)];
    s.sent = sent;
  }

  function markDone(li, ii) {
    markDoneKey(speakKey(li, ii), li, ii);
  }
  function markDoneKey(key, li, ii) {
    const m = Store.data.module.speak;
    if (!m.doneItems.includes(key)) m.doneItems.push(key);
    if (li != null) { m.lesson = li; m.item = ii; }
    Store.save();
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  const view = {
    id: 'speak',
    savedLesson,
    resumeLesson() {
      reviewQueue = null;
      cancelShadow();
      App.navigate('speak');
    },
    render(root) { render(root); },
    onLeave() {
      cancelSay();
      cancelShadow();
      clearInterval(warmTimer);
      clearInterval(warmAnim);
      stopRecording();
      stopMirror();
      if (lastRecURL) { try { URL.revokeObjectURL(lastRecURL); } catch (e) {} lastRecURL = null; }
      Snd.stopMic();
      Snd.stopSpeak();
    },
  };
  return view;
})();
