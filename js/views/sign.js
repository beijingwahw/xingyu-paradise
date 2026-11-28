'use strict';
/* ============================================================
 * 手语乐园 · 分类手语学习 + 小测验 + 情景剧场
 * 注意：手势描述为简化示意，供启蒙学习；
 * 系统化学习请结合专业《国家通用手语》教材或康复教师指导。
 * ============================================================ */

window.Views = window.Views || {};

Views.sign = (() => {
  const CATS = [
    { id: 'greet',  name: '问候', icon: '👋' },
    { id: 'family', name: '家人', icon: '👨‍👩‍👧' },
    { id: 'life',   name: '生活', icon: '🍚' },
    { id: 'animal', name: '动物', icon: '🐾' },
    { id: 'food',   name: '食物', icon: '🍎' },
    { id: 'color',  name: '颜色', icon: '🎨' },
    { id: 'number', name: '数字', icon: '🔢' },
    { id: 'school', name: '学校', icon: '🎒' },
    { id: 'time',   name: '时间', icon: '⏰' },
    { id: 'weather', name: '天气', icon: '🌦️' },
    { id: 'feel',   name: '情感', icon: '💖' },
    { id: 'wish',   name: '祝福', icon: '🎉' },
    { id: 'bodyfeel', name: '身体感受', icon: '💆' },
  ];

  const SIGNS = [
    // 问候
    { cat: 'greet', w: '你好', emoji: '👋', steps: ['伸出手掌，对对方轻轻摆一摆', '配上大大的微笑'] },
    { cat: 'greet', w: '谢谢', emoji: '👍', steps: ['伸出大拇指', '大拇指弯一弯，像在点头道谢'] },
    { cat: 'greet', w: '再见', emoji: '🫱', steps: ['抬起小手挥一挥', '手掌左右摆动'] },
    { cat: 'greet', w: '对不起', emoji: '🙇', steps: ['五指并拢放在胸前', '轻轻低下头弯弯腰'] },
    { cat: 'greet', w: '请', emoji: '🤲', steps: ['手掌伸平，掌心向上', '由身前向对方轻轻一送'] },
    { cat: 'greet', w: '没关系', emoji: '😊', steps: ['摆一摆小手', '笑一笑表示"不介意"'] },
    /* 第一百零四轮：社交礼貌增补 ×8——融合社交高频句，与发音课第八/十课、AAC 药店页呼应 */
    { cat: 'greet', w: '不客气', emoji: '🤗', steps: ['摆一摆小手', '笑着说"不客气"'] },
    { cat: 'greet', w: '请等一下', emoji: '✋', steps: ['伸出手掌面向对方', '轻轻按一按，像说"等一等"'] },
    { cat: 'greet', w: '请安静', emoji: '🤫', steps: ['食指竖起贴近嘴巴', '做出"嘘——"的样子'] },
    { cat: 'greet', w: '慢一点', emoji: '🐢', steps: ['手掌伸平掌心向下', '慢慢地、轻轻地往下压一压'] },
    { cat: 'greet', w: '再说一遍', emoji: '🔁', steps: ['伸出一根手指', '在空中画一个小圈圈，表示"再来一次"'] },
    { cat: 'greet', w: '好的', emoji: '👌', steps: ['拇指和食指圈成 O 形', '其余手指自然张开，点一点头'] },
    { cat: 'greet', w: '不用了', emoji: '🙅', steps: ['手掌伸平轻轻摆一摆', '微笑着表示"谢谢，不需要"'] },
    { cat: 'greet', w: '辛苦了', emoji: '💪', steps: ['双手握拳互相碰一碰', '向对方竖起大拇指'] },
    // 家人
    { cat: 'family', w: '我', emoji: '👉', steps: ['伸出食指', '指向自己的胸口'] },
    { cat: 'family', w: '你', emoji: '👈', steps: ['伸出食指', '指向对方'] },
    { cat: 'family', w: '他', emoji: '👆', steps: ['伸出食指', '指向第三个人'] },
    { cat: 'family', w: '妈妈', emoji: '👩', steps: ['伸出食指', '在脸颊上轻轻点两下'] },
    { cat: 'family', w: '爸爸', emoji: '👨', steps: ['伸出大拇指', '在额头上轻轻点两下'] },
    { cat: 'family', w: '爱', emoji: '🫶', steps: ['双手交叉放在胸口', '像抱住一颗爱心'] },
    { cat: 'family', w: '我爱你', emoji: '🤟', steps: ['食指指自己（我）', '双手抱在胸口（爱）', '食指指向对方（你）'] },
    // 生活
    { cat: 'life', w: '吃饭', emoji: '🍚', steps: ['五指并拢，像拿着小勺子', '送到嘴边做吃饭的样子'] },
    { cat: 'life', w: '喝水', emoji: '💧', steps: ['手心弯成小杯子的形状', '凑到嘴边，头轻轻一仰'] },
    { cat: 'life', w: '睡觉', emoji: '😴', steps: ['双手合十贴在脸颊边', '闭上眼睛，头轻轻一歪'] },
    { cat: 'life', w: '洗澡', emoji: '🛁', steps: ['双手放在身体上搓一搓', '像用毛巾擦身体'] },
    { cat: 'life', w: '上厕所', emoji: '🚽', steps: ['手掌轻轻拍拍小肚子', '身体左右扭一扭'] },
    { cat: 'life', w: '起床', emoji: '⏰', steps: ['双手握拳放在胸前', '像撑着床板坐起来'] },
    { cat: 'life', w: '冷', emoji: '🥶', steps: ['双手抱住自己的手臂', '轻轻发抖，缩起肩膀'] },
    { cat: 'life', w: '热', emoji: '🥵', steps: ['一只手在脸旁扇一扇', '皱皱眉头扇风'] },
    { cat: 'life', w: '饿', emoji: '😋', steps: ['手掌摊平', '轻轻拍拍肚子'] },
    { cat: 'life', w: '穿衣', emoji: '👕', steps: ['双手从腰间向肩上提', '像把衣服套上身'] },
    { cat: 'life', w: '刷牙', emoji: '🪥', steps: ['食指当作小牙刷', '在牙齿旁边上下刷一刷'] },
    { cat: 'life', w: '梳头', emoji: '💇', steps: ['五指张开当梳子', '从头顶向后梳一梳'] },
    { cat: 'life', w: '下雨', emoji: '🌧️', steps: ['五指从高处向下点一点', '像雨滴落下来'] },
    { cat: 'life', w: '手机', emoji: '📱', steps: ['手掌弯起贴在耳边', '像拿着手机打电话'] },
    { cat: 'life', w: '电视', emoji: '📺', steps: ['双手拇指食指张开', '在空中画一个方框'] },
    // 动物
    { cat: 'animal', w: '小狗', emoji: '🐶', steps: ['双手五指并拢竖在头顶', '学小狗耳朵动一动，嘴巴"汪汪"'] },
    { cat: 'animal', w: '小猫', emoji: '🐱', steps: ['双手在脸旁做胡须', '从两边轻轻捋一捋，"喵～"'] },
    { cat: 'animal', w: '小鸟', emoji: '🐦', steps: ['双臂当翅膀', '轻轻扇一扇飞一飞'] },
    { cat: 'animal', w: '大象', emoji: '🐘', steps: ['一只手臂弯在鼻子前面', '当长鼻子左右甩一甩'] },
    { cat: 'animal', w: '小鱼', emoji: '🐟', steps: ['双手手掌并拢', '贴在一起左右摆，像鱼游泳'] },
    { cat: 'animal', w: '熊猫', emoji: '🐼', steps: ['两手在眼睛旁画两个圈', '再拍拍圆圆的肚皮'] },
    // 食物
    { cat: 'food', w: '苹果', emoji: '🍎', steps: ['一手握拳当苹果', '另一手凑过去做咬一口的样子'] },
    { cat: 'food', w: '鸡蛋', emoji: '🥚', steps: ['双手食指拇指围成椭圆', '轻轻碰一碰，像磕鸡蛋'] },
    { cat: 'food', w: '米饭', emoji: '🍚', steps: ['五指并拢弯成小勺子', '一勺一勺送嘴边'] },
    { cat: 'food', w: '面条', emoji: '🍜', steps: ['双手食指当筷子夹一夹', '吸溜一下进嘴巴'] },
    { cat: 'food', w: '糖果', emoji: '🍬', steps: ['手指点点脸颊', '露出甜甜的笑容'] },
    { cat: 'food', w: '牛奶', emoji: '🥛', steps: ['双手握拳一上一下', '像挤牛奶一样压一压'] },
    // 颜色
    { cat: 'color', w: '红色', emoji: '🔴', steps: ['五指并拢放在嘴边', '向下一挥，像红旗飘起来'] },
    { cat: 'color', w: '黄色', emoji: '🟡', steps: ['一手捏住耳朵上方', '轻轻拉一拉'] },
    { cat: 'color', w: '蓝色', emoji: '🔵', steps: ['手指从嘴边向外抹一下', '像蓝天慢慢展开'] },
    { cat: 'color', w: '绿色', emoji: '🟢', steps: ['一手握拳放在胸前', '像小树一样摇一摇'] },
    { cat: 'color', w: '黑色', emoji: '⚫', steps: ['五指在眼前张开', '慢慢抓一抓握成拳'] },
    { cat: 'color', w: '白色', emoji: '⚪', steps: ['五指捏拢在一起', '再轻轻张开，像雪花散开'] },
    // 数字
    { cat: 'number', w: '一', emoji: '1️⃣', steps: ['握起小拳头', '只伸出食指'] },
    { cat: 'number', w: '二', emoji: '2️⃣', steps: ['握起小拳头', '伸出食指和中指'] },
    { cat: 'number', w: '三', emoji: '3️⃣', steps: ['握起小拳头', '伸出三根手指'] },
    { cat: 'number', w: '四', emoji: '4️⃣', steps: ['握起小拳头', '伸出四根手指'] },
    { cat: 'number', w: '五', emoji: '5️⃣', steps: ['五指全部张开', '像小扇子打开'] },
    { cat: 'number', w: '十', emoji: '🔟', steps: ['双手食指伸出', '交叉成一个十字'] },
    { cat: 'number', w: '一百', emoji: '💯', steps: ['一手食指向上立起（一）', '再握拳横放（百）'] },
    // 时间
    { cat: 'time', w: '今天', emoji: '📅', steps: ['双手在胸前交叠平放', '竖起食指向前点两下'] },
    { cat: 'time', w: '明天', emoji: '🌅', steps: ['手指向远处画一个小圈', '再指向前方'] },
    { cat: 'time', w: '昨天', emoji: '🌇', steps: ['手指向肩膀后方摆一摆', '表示"已经过去了"'] },
    { cat: 'time', w: '早上', emoji: '☀️', steps: ['一只手从肚子前慢慢升到头顶', '像太阳升起来'] },
    { cat: 'time', w: '晚上', emoji: '🌙', steps: ['双手合拢贴在脸颊边', '闭上眼睛，头轻轻一歪'] },
    // 天气（"下雨"已在生活分类）
    { cat: 'weather', w: '下雪', emoji: '❄️', steps: ['五指张开从高处慢慢飘下来', '像小雪花落下来'] },
    { cat: 'weather', w: '太阳', emoji: '☀️', steps: ['双手拇指食指围成圆圈举高', '从圆圈向外张开光芒'] },
    { cat: 'weather', w: '刮风', emoji: '🌬️', steps: ['嘴巴鼓起吹气', '手指随风的方向摆一摆'] },
    { cat: 'weather', w: '彩虹', emoji: '🌈', steps: ['一手在空中画一道大弧线', '手指张开变出七种颜色'] },
    { cat: 'weather', w: '月亮', emoji: '🌙', steps: ['一手弯成月牙形举到头顶', '另一手做睡觉的样子'] },
    { cat: 'weather', w: '星星', emoji: '⭐', steps: ['双手举高张开五指', '一闪一闪眨一眨'] },
    { cat: 'weather', w: '白云', emoji: '☁️', steps: ['双手在上空轻轻飘动', '像云朵慢慢飘过'] },
    // 学校
    { cat: 'school', w: '上学', emoji: '🎒', steps: ['做双肩背书包的动作', '迈开小步走一走'] },
    { cat: 'school', w: '读书', emoji: '📖', steps: ['双手手掌摊开合拢', '像翻开一本小书，眼睛看书'] },
    { cat: 'school', w: '写字', emoji: '✏️', steps: ['一只手摊平当作纸', '另一只手在掌心上写字'] },
    { cat: 'school', w: '老师', emoji: '👩‍🏫', steps: ['食指点点太阳穴', '再向外张开，像智慧闪光'] },
    { cat: 'school', w: '同学', emoji: '👧', steps: ['两手食指并排放好', '一起向前走走，表示伙伴'] },
    { cat: 'school', w: '上课', emoji: '📣', steps: ['一只手掌心向下轻轻压两下', '表示"现在开始"'] },
    { cat: 'school', w: '下课', emoji: '🎈', steps: ['一只手掌心向下', '向上一翻，表示"结束啦"'] },
    { cat: 'school', w: '问题', emoji: '❓', steps: ['食指在头旁边画一个问号', '皱皱眉头想一想'] },
    { cat: 'school', w: '作业', emoji: '📝', steps: ['一手摊平像本子', '另一手在掌心点两下，像写作业'] },
    // 情感
    { cat: 'feel', w: '开心', emoji: '😄', steps: ['双手在胸前交替轻拍', '露出大大的笑容'] },
    { cat: 'feel', w: '难过', emoji: '😢', steps: ['双手捂住脸颊', '慢慢向下滑，嘴角向下'] },
    { cat: 'feel', w: '喜欢', emoji: '🥰', steps: ['手掌贴在脸颊上', '轻轻点头，眼睛弯弯'] },
    { cat: 'feel', w: '害怕', emoji: '😨', steps: ['双手抱住肩膀', '缩一缩，睁大眼睛'] },
    { cat: 'feel', w: '帮帮我', emoji: '🆘', steps: ['伸出双手，掌心向上', '轻轻晃动，眼睛看向对方'] },
    { cat: 'feel', w: '想念', emoji: '💭', steps: ['手指轻贴心口', '再慢慢伸向远方'] },
    { cat: 'feel', w: '担心', emoji: '😟', steps: ['双手在胸前轻轻搓一搓', '眉头皱一皱'] },
    { cat: 'feel', w: '生气', emoji: '😠', steps: ['双手叉腰', '鼓起腮帮子'] },
    { cat: 'feel', w: '骄傲', emoji: '😎', steps: ['竖起大拇指', '高高举过头顶'] },
    { cat: 'feel', w: '加油', emoji: '💪', steps: ['双手握拳轻轻互碰', '一起向上举起'] },
    { cat: 'feel', w: '勇敢', emoji: '🦁', steps: ['拍拍自己的胸口', '挺起胸抬起头'] },
    { cat: 'feel', w: '分享', emoji: '🤲', steps: ['双手摊开捧着', '慢慢送给对方'] },
    // 祝福
    { cat: 'wish', w: '生日快乐', emoji: '🎂', steps: ['一手握拳像蛋糕', '另一手做点蜡烛再挥一挥', '配上开心的笑'] },
    { cat: 'wish', w: '新年好', emoji: '🧨', steps: ['双手抱拳举到胸前', '轻轻晃一晃，鞠一个小躬'] },
    { cat: 'wish', w: '节日快乐', emoji: '🎊', steps: ['双手举高撒开', '像放小烟花一样抖一抖'] },
    { cat: 'wish', w: '恭喜', emoji: '🧧', steps: ['双手抱拳', '上下抱一抱，笑眯眯点头'] },
    { cat: 'wish', w: '身体健康', emoji: '🙏', steps: ['双手交叠放胸前', '轻轻向上托一托'] },
    // 身体感受（第八十四轮增补：表达身体状态，联动就医/运动情景）
    { cat: 'bodyfeel', w: '舒服', emoji: '😌', steps: ['双手轻抚脸颊两侧', '眯起眼睛露出舒服的表情'] },
    { cat: 'bodyfeel', w: '好痒', emoji: '😖', steps: ['伸出食指', '在手臂上轻轻挠两三下', '皱皱鼻子做出痒的样子'] },
    { cat: 'bodyfeel', w: '累了', emoji: '😪', steps: ['双手握拳', '从肩膀往下垂，肩膀放松垮下来', '头轻轻歪向一边'] },
    { cat: 'bodyfeel', w: '头晕', emoji: '😵', steps: ['伸出食指', '在太阳穴旁边画小圈圈', '身体跟着轻轻晃一晃'] },
    { cat: 'bodyfeel', w: '口渴', emoji: '💧', steps: ['伸出食指指一指嘴唇', '再摊开手掌像要一杯水'] },
    { cat: 'bodyfeel', w: '出汗', emoji: '💦', steps: ['伸出手指', '从额头往脸颊抹一下', '像擦汗一样'] },
    { cat: 'bodyfeel', w: '打喷嚏', emoji: '🤧', steps: ['抬手捂住口鼻', '低下头轻轻"阿嚏"一下', '再摆摆手说不好意思'] },
  ];
  window.SIGN_TOTAL = SIGNS.length;   // 供系统自检统计

  /* ---------- 情景剧场 ---------- */
  const DRAMAS = [
    {
      name: '早上问好', icon: '🌅',
      lines: [
        { who: '妈妈', emoji: '👩', text: '宝宝，早上好！' },
        { who: '我', emoji: '🙋', text: '妈妈，早上好！' },
        { who: '我', emoji: '🙋', text: '我爱你，妈妈！' },
        { who: '妈妈', emoji: '👩', text: '宝贝真乖，去洗漱吧～' },
      ],
    },
    {
      name: '我想要苹果', icon: '🍎',
      lines: [
        { who: '我', emoji: '🙋', text: '妈妈，我想吃苹果。' },
        { who: '妈妈', emoji: '👩', text: '好的，给你一个大苹果。' },
        { who: '我', emoji: '🙋', text: '谢谢妈妈！' },
      ],
    },
    {
      name: '喝水时间', icon: '💧',
      lines: [
        { who: '老师', emoji: '👩‍🏫', text: '同学们，喝水啦。' },
        { who: '我', emoji: '🙋', text: '好的，我想喝水。' },
        { who: '老师', emoji: '👩‍🏫', text: '真棒，慢慢喝。' },
      ],
    },
    {
      name: '请帮帮我', icon: '🆘',
      lines: [
        { who: '我', emoji: '🙋', text: '老师，请帮帮我。' },
        { who: '老师', emoji: '👩‍🏫', text: '怎么了？' },
        { who: '我', emoji: '🙋', text: '我的书掉在地上了，谢谢你！' },
      ],
    },
    {
      name: '去医院看医生', icon: '🏥',
      lines: [
        { who: '妈妈', emoji: '👩', text: '宝宝，今天耳朵不舒服，我们去看医生。' },
        { who: '我', emoji: '🙋', text: '我有点害怕，妈妈陪我。' },
        { who: '医生', emoji: '🩺', text: '没关系，别怕，我轻轻地看一看。' },
        { who: '我', emoji: '🙋', text: '谢谢医生，我们明天见！' },
      ],
    },
    {
      name: '去公园玩', icon: '🚌',
      lines: [
        { who: '我', emoji: '🙋', text: '今天天气真好，我想去公园。' },
        { who: '爸爸', emoji: '👨', text: '好，先喝一杯牛奶，我们坐公交车出发。' },
        { who: '我', emoji: '🙋', text: '公园里有小鸟和小鱼，真开心！' },
        { who: '爸爸', emoji: '👨', text: '晚上我们早点回家吃饭。' },
      ],
    },
    {
      name: '生日会', icon: '🎂',
      lines: [
        { who: '妈妈', emoji: '👩', text: '宝宝，今天是你的生日，你五岁啦！' },
        { who: '我', emoji: '🙋', text: '谢谢妈妈！我最喜欢红色的气球！' },
        { who: '小伙伴', emoji: '🧒', text: '生日快乐！送你一盒蓝色的画笔。' },
        { who: '我', emoji: '🙋', text: '我太开心了，大家一起吹蜡烛！' },
      ],
    },
    {
      name: '放学路上', icon: '🚦',
      lines: [
        { who: '我', emoji: '🙋', text: '放学啦！绿色的灯亮了，可以过马路。' },
        { who: '爸爸', emoji: '👨', text: '对，红色的灯要停下，牵好我的手。' },
        { who: '我', emoji: '🙋', text: '路边黄色的花真漂亮，我喜欢！' },
        { who: '爸爸', emoji: '👨', text: '过了马路，晚上我们一起读书。' },
      ],
    },
    {
      name: '运动会', icon: '🏃',
      lines: [
        { who: '老师', emoji: '👩‍🏫', text: '今天运动会，你报了什么项目呀？' },
        { who: '我', emoji: '🙋', text: '我报了跑步！请大家给我加油！' },
        { who: '小伙伴', emoji: '🧒', text: '加油！加油！你跑得真快！' },
        { who: '我', emoji: '🙋', text: '我出汗了，有点累了，休息一下再跑！' },
        { who: '老师', emoji: '👩‍🏫', text: '比赛完记得喝水休息，明天继续加油！' },
      ],
    },
    {
      name: '去动物园', icon: '🐘',
      lines: [
        { who: '妈妈', emoji: '👩', text: '今天我们去动物园，看大象和熊猫！' },
        { who: '我', emoji: '🙋', text: '小鸟在唱歌，小鱼在水里游泳！' },
        { who: '我', emoji: '🙋', text: '我最喜欢大象的长鼻子！' },
        { who: '妈妈', emoji: '👩', text: '今天开心吗？下次再来看大象！' },
      ],
    },
    {
      name: '去图书馆', icon: '📚',
      lines: [
        { who: '妈妈', emoji: '👩', text: '今天我们去图书馆，里面要小声说话哦。' },
        { who: '我', emoji: '🙋', text: '好的，我想借恐龙书和画画书。' },
        { who: '管理员', emoji: '👩‍💼', text: '看完请放回书架，谢谢小朋友！' },
        { who: '我', emoji: '🙋', text: '谢谢阿姨，下次我还要来读书！' },
      ],
    },
    {
      name: '逛超市', icon: '🛒',
      lines: [
        { who: '妈妈', emoji: '👩', text: '今天带你去逛超市，买牛奶和苹果。' },
        { who: '我', emoji: '🙋', text: '我还要红色的草莓，甜甜的！' },
        { who: '妈妈', emoji: '👩', text: '好，再买一盒彩色的蜡笔画画用。' },
        { who: '我', emoji: '🙋', text: '今天真开心，谢谢妈妈！' },
      ],
    },
    {
      name: '去医院复查耳朵', icon: '👂',
      lines: [
        { who: '妈妈', emoji: '👩', text: '今天去医院复查小耳朵，宝宝最勇敢！' },
        { who: '听力师', emoji: '👩‍⚕️', text: '你好，小朋友！我们先玩一个听声音的游戏。' },
        { who: '我', emoji: '🙋', text: '好的！我听见小鸟一样的声音就举手。' },
        { who: '听力师', emoji: '👩‍⚕️', text: '全对！宝宝的小耳朵很棒，祝你身体健康！' },
        { who: '我', emoji: '🙋', text: '谢谢阿姨，再见！' },
      ],
    },
    {
      name: '家庭生日会', icon: '🥳',
      lines: [
        { who: '妈妈', emoji: '👩', text: '今天是奶奶的生日，我们一起布置客厅！' },
        { who: '我', emoji: '🙋', text: '奶奶，祝您生日快乐，身体健康！' },
        { who: '爸爸', emoji: '👨', text: '我买了大蛋糕，大家一起分享！' },
        { who: '我', emoji: '🙋', text: '我来分蛋糕，一人一块，分享真开心！' },
        { who: '奶奶', emoji: '👵', text: '谢谢宝宝，奶奶今天太开心了！' },
        { who: '妈妈', emoji: '👩', text: '祝奶奶身体健康，我们永远爱你！' },
      ],
    },
    {
      name: '学校运动会接力赛', icon: '🏃',
      lines: [
        { who: '老师', emoji: '👩‍🏫', text: '接力赛要开始了，大家先喝水做准备！' },
        { who: '我', emoji: '🙋', text: '我出汗了，但是我不累，还能跑！' },
        { who: '小伙伴', emoji: '🧒', text: '加油！把接力棒传给我！' },
        { who: '我', emoji: '🙋', text: '我们赢啦！好开心，一起分享这份荣誉！' },
        { who: '老师', emoji: '👩‍🏫', text: '比完累了的就休息一下，你们真勇敢！' },
      ],
    },
    {
      name: '第一次独自睡觉', icon: '🌙',
      lines: [
        { who: '妈妈', emoji: '👩', text: '今晚你试着自己睡觉，好不好？' },
        { who: '我', emoji: '🙋', text: '我有点害怕，可以开着小夜灯吗？' },
        { who: '妈妈', emoji: '👩', text: '别怕，小娃娃陪着你，妈妈就在隔壁。' },
        { who: '我', emoji: '🙋', text: '晚安妈妈，我爱你！' },
        { who: '我', emoji: '🙋', text: '早上醒来我自己穿衣，感觉真舒服！' },
      ],
    },
    {
      /* 第一百零八轮：呼应第 100/102 轮药店情景与第 104 轮社交礼貌手语（再说一遍/慢一点） */
      name: '社区药店买药', icon: '💊',
      lines: [
        { who: '妈妈', emoji: '👩', text: '你耳朵不舒服，我们去药店买药。' },
        { who: '药师', emoji: '👩‍⚕️', text: '小朋友你好，哪里不舒服呀？' },
        { who: '我', emoji: '🙋', text: '您戴着口罩我看不清，请再说一遍。' },
        { who: '药师', emoji: '👩‍⚕️', text: '好的，我说慢一点——这个药一天吃三次。' },
        { who: '我', emoji: '🙋', text: '谢谢！我会按时吃药，辛苦了。' },
      ],
    },
    {
      /* 第一百零八轮：呼应第 102 轮 AAC 做家务情景与第 104 轮分享/勇敢情感词 */
      name: '周末大扫除', icon: '🧹',
      lines: [
        { who: '妈妈', emoji: '👩', text: '周末我们一起大扫除，你来帮帮我好吗？' },
        { who: '我', emoji: '🙋', text: '好的！我负责擦桌子。' },
        { who: '我', emoji: '🙋', text: '擦完了，我出汗了，但是很开心。' },
        { who: '妈妈', emoji: '👩', text: '宝贝真能干，和大家分享你的劳动成果吧。' },
        { who: '我', emoji: '🙋', text: '帮忙做家务，我很勇敢，也很骄傲。' },
      ],
    },
  ];

  let mode = 'learn';   // learn | quiz | drama | guess
  let cat = CATS[0];
  let idx = 0;
  let quiz = null;
  let drama = null;
  let guessState = null;  // {word, judging}

  /* 台词中出现的手语词 → 卡片提示 */
  function relatedSigns(text) {
    return SIGNS.filter(s => s.w.length > 1 && text.includes(s.w)).slice(0, 3);
  }

  function render(root) {
    if (mode === 'quiz') {
      if (quiz) drawQuizQ(root);
      else startQuiz(root);
      return;
    }
    if (mode === 'drama') {
      if (drama) drawDramaPlay(root);
      else drawDramaList(root);
      return;
    }
    if (mode === 'guess') { drawGuess(root); return; }
    drawLearn(root);
  }

  /* ---------- 学习模式 ---------- */
  function drawLearn(root) {
    const learned = Store.data.module.sign.learned;
    const list = SIGNS.filter(s => s.cat === cat.id);
    if (idx >= list.length) idx = 0;
    const s = list[idx];
    root.innerHTML = `
      <div class="hint-bar">🤟 手势为<b>简化示意</b>，系统学习请结合《国家通用手语》或康复老师指导。</div>
      <div class="mode-tabs">
        <button class="tab-btn active" data-m="learn">📖 学一学</button>
        <button class="tab-btn" data-m="quiz">🎯 考考你</button>
        <button class="tab-btn" data-m="drama">🎬 情景剧场</button>
        <button class="tab-btn" data-m="guess">🎭 你比我猜</button>
      </div>
      <div class="cat-chips">
        ${CATS.map(c => `<button class="chip ${c.id === cat.id ? 'active' : ''}" data-c="${c.id}">${c.icon} ${c.name}</button>`).join('')}
      </div>

      <div class="panel sign-panel">
        <div class="sign-count">${idx + 1} / ${list.length} · 「${cat.name}」已学会 ${list.filter(x => learned.includes(x.w)).length} 个 · 全部 ${learned.length}/${SIGNS.length}</div>
        <div class="sign-emoji wiggle">${s.emoji}</div>
        <div class="sign-word">${s.w}</div>
        <ol class="sign-steps">
          ${s.steps.map(t => `<li>${t}</li>`).join('')}
        </ol>
        <div class="sign-btns">
          <button class="btn btn-round btn-ghost" id="prev">← 上一个</button>
          <button class="btn btn-round" id="tts">🔊 听一听</button>
          <button class="btn btn-round btn-primary" id="got">${learned.includes(s.w) ? '✅ 已学会' : '👍 我学会了'}</button>
          <button class="btn btn-round btn-ghost" id="next">下一个 →</button>
        </div>
      </div>`;
    root.querySelector('#prev').addEventListener('click', () => { idx = (idx - 1 + list.length) % list.length; drawLearn(root); });
    root.querySelector('#next').addEventListener('click', () => { idx = (idx + 1) % list.length; drawLearn(root); });
    root.querySelector('#tts').addEventListener('click', () => { Snd.speak(s.w); UI.toast(s.w, s.emoji); });
    root.querySelector('#got').addEventListener('click', () => {
      const m = Store.data.module.sign;
      if (!m.learned.includes(s.w)) {
        m.learned.push(s.w);
        Store.addStars(1, 'sign');
        Store.addTrace('sign', '学会手语「' + s.w + '」');
        UI.awardStars(1, '学会新手上语！').then(() => drawLearn(root));
      } else {
        idx = (idx + 1) % list.length;
        drawLearn(root);
      }
    });
    root.querySelectorAll('.chip[data-c]').forEach(c =>
      c.addEventListener('click', () => { cat = CATS.find(x => x.id === c.dataset.c); idx = 0; drawLearn(root); }));
    root.querySelectorAll('.tab-btn').forEach(b =>
      b.addEventListener('click', () => { mode = b.dataset.m; render(root); }));
  }

  /* ---------- 测验模式（答错的手语会被记住，优先复习） ---------- */
  function startQuiz(root, onlyWrong) {
    const wrongWords = Store.signWrongList();
    let wrongSigns = wrongWords.map(w => SIGNS.find(s => s.w === w)).filter(Boolean);
    if (onlyWrong && !wrongSigns.length) onlyWrong = false;
    let pool;
    if (onlyWrong) {
      pool = wrongSigns;
    } else {
      // 易错手语优先，其余随机补足
      const rest = SIGNS.filter(s => !wrongWords.includes(s.w)).sort(() => Math.random() - 0.5);
      pool = [...wrongSigns.slice(0, 5), ...rest].slice(0, 8);
    }
    const qs = pool.map(s => {
      const others = SIGNS.filter(x => x.w !== s.w).sort(() => Math.random() - 0.5).slice(0, 2);
      const opts = [...others, s].sort(() => Math.random() - 0.5);
      return { s, opts };
    });
    quiz = { qs, i: 0, score: 0 };
    drawQuizQ(root);
  }

  function drawQuizQ(root) {
    const q = quiz.qs[quiz.i];
    if (!q) return drawQuizEnd(root);
    root.innerHTML = `
      <div class="mode-tabs">
        <button class="tab-btn active" data-m="quiz">🎯 考考你</button>
        <button class="tab-btn" data-m="learn">📖 学一学</button>
        <button class="tab-btn" data-m="drama">🎬 情景剧场</button>
        <button class="tab-btn" data-m="guess">🎭 你比我猜</button>
      </div>
      <div class="panel quiz-panel">
        <div class="quiz-head">
          <div class="round-count">${quiz.i + 1} / ${quiz.qs.length}</div>
          <div class="score-chip">答对 <b>${quiz.score}</b></div>
        </div>
        <div class="quiz-q">这个手势是什么意思？</div>
        <div class="quiz-sign">${q.s.emoji}</div>
        <div class="quiz-hint-steps">${q.s.steps[0]}</div>
        <div class="answers answers-3">
          ${q.opts.map((o, i) => `
            <button class="answer-btn" data-i="${i}">
              <span class="ab-icon">${o.emoji}</span>
              <span class="ab-label">${o.w}</span>
            </button>`).join('')}
        </div>
      </div>`;
    let locked = false;
    root.querySelectorAll('.answer-btn').forEach(b =>
      b.addEventListener('click', () => {
        if (locked) return;
        locked = true;
        const o = q.opts[+b.dataset.i];
        const ok = o.w === q.s.w;
        Store.signWrong(q.s.w, ok);   // 答对清除错题，答错记入复习队列
        if (ok) {
          b.classList.add('right', 'chosen');
          quiz.score++;
          Snd.ding(true); UI.confetti(14); UI.vibrate(60);
        } else {
          b.classList.add('wrong', 'chosen');
          root.querySelectorAll('.answer-btn').forEach((bb, i) => { if (q.opts[i].w === q.s.w) bb.classList.add('right'); });
          Snd.ding(false);
        }
        setTimeout(() => { quiz.i++; drawQuizQ(root); }, 1300);
      }));
    root.querySelectorAll('.tab-btn').forEach(b =>
      b.addEventListener('click', () => { mode = b.dataset.m; quiz = null; render(root); }));
  }

  function drawQuizEnd(root) {
    const stars = quiz.score >= 7 ? 3 : quiz.score >= 5 ? 2 : 1;
    Store.addStars(stars, 'sign');
    const wrongLeft = Store.signWrongList();
    root.innerHTML = `
      <div class="panel center-panel">
        <div class="big-emoji">🤟</div>
        <h2>手语小测验完成！</h2>
        <div class="sum-score">答对 <b>${quiz.score}</b> / ${quiz.qs.length} 题</div>
        <div class="stars-line">${'⭐'.repeat(stars)}</div>
        ${wrongLeft.length ? `<p class="muted small">📌 有 ${wrongLeft.length} 个手语容易忘（${wrongLeft.slice(0, 3).join('、')}${wrongLeft.length > 3 ? '…' : ''}），再来一轮巩固一下吧</p>` : ''}
        <div class="result-btns">
          ${wrongLeft.length ? '<button class="btn btn-ghost" id="review">🎯 复习易错</button>' : ''}
          <button class="btn btn-ghost" id="again">再来一局</button>
          <button class="btn btn-primary" id="learn">去学新的</button>
        </div>
      </div>`;
    UI.confetti(30);
    const rv = root.querySelector('#review');
    if (rv) rv.addEventListener('click', () => startQuiz(root, true));
    root.querySelector('#again').addEventListener('click', () => startQuiz(root));
    root.querySelector('#learn').addEventListener('click', () => { mode = 'learn'; quiz = null; render(root); });
  }

  /* ---------- 情景剧场 ---------- */
  function drawDramaList(root) {
    const n = Store.data.module.sign.dramas || 0;
    root.innerHTML = `
      <div class="mode-tabs">
        <button class="tab-btn" data-m="learn">📖 学一学</button>
        <button class="tab-btn" data-m="quiz">🎯 考考你</button>
        <button class="tab-btn active" data-m="drama">🎬 情景剧场</button>
        <button class="tab-btn" data-m="guess">🎭 你比我猜</button>
      </div>
      ${UI.sectionTitle('🎬', '选一个小剧场，跟着一起比一比')}
      <div class="drama-grid">
        ${DRAMAS.map((d, i) => `
          <button class="drama-card" data-d="${i}">
            <div class="dc-icon">${d.icon}</div>
            <div class="dc-name">${d.name}</div>
            <div class="dc-desc">${d.lines.length} 句对话</div>
          </button>`).join('')}
      </div>
      <div class="panel mini-panel">
        <div class="sec-text">🎭 已完成剧场演出 ${n} 次</div>
      </div>`;
    root.querySelectorAll('.tab-btn').forEach(b =>
      b.addEventListener('click', () => { mode = b.dataset.m; render(root); }));
    root.querySelectorAll('.drama-card').forEach(c =>
      c.addEventListener('click', () => {
        drama = { d: DRAMAS[+c.dataset.d], i: 0 };
        drawDramaPlay(root);
      }));
  }

  function drawDramaPlay(root) {
    const { d, i } = drama;
    if (i >= d.lines.length) return drawDramaEnd(root);
    const line = d.lines[i];
    const rel = relatedSigns(line.text);
    root.innerHTML = `
      <div class="panel drama-panel">
        <div class="round-head">
          <button class="btn btn-ghost btn-sm" id="d-quit">← 退出</button>
          <div class="round-title">${d.icon} ${d.name}</div>
          <div class="round-count">${i + 1} / ${d.lines.length}</div>
        </div>
        <div class="drama-stage">
          <div class="drama-actor ${line.who === '我' ? 'me' : ''}">
            <div class="actor-emoji ${line.who === '我' ? 'bounce-in' : ''}">${line.emoji}</div>
            <div class="actor-name">${line.who}</div>
          </div>
          <div class="drama-bubble bounce-in">${line.text}</div>
        </div>
        ${rel.length ? `
          <div class="drama-rel">
            <div class="muted small">出场手语：</div>
            ${rel.map(s => `<button class="pool-chip rel-chip" data-rel="${s.w}">${s.emoji} ${s.w}</button>`).join('')}
          </div>` : ''}
        <div class="result-btns">
          <button class="btn btn-ghost" id="d-replay">🔊 再听一遍</button>
          <button class="btn btn-primary" id="d-next">${i === d.lines.length - 1 ? '演完了 🎉' : '下一句 →'}</button>
        </div>
      </div>`;
    Snd.speak(line.who === '我' ? line.text : line.text);
    root.querySelector('#d-quit').addEventListener('click', () => { drama = null; drawDramaList(root); });
    root.querySelector('#d-replay').addEventListener('click', () => Snd.speak(line.text));
    root.querySelector('#d-next').addEventListener('click', () => { drama.i++; drawDramaPlay(root); });
    root.querySelectorAll('[data-rel]').forEach(b =>
      b.addEventListener('click', () => {
        const s = SIGNS.find(x => x.w === b.dataset.rel);
        if (s) UI.modal({
          title: s.emoji + ' ' + s.w,
          body: `<ol class="sign-steps">${s.steps.map(t => `<li>${t}</li>`).join('')}</ol>`,
          actions: [{ label: '知道了', primary: true }],
        });
      }));
  }

  function drawDramaEnd(root) {
    Store.addDrama();
    Store.addStars(1, 'sign');
    const n = Store.data.module.sign.dramas;
    const played = DRAMAS.indexOf(drama.d);
    root.innerHTML = `
      <div class="panel center-panel">
        <div class="big-emoji">🎭</div>
        <h2>${DRAMAS[played].name} 演完啦！</h2>
        <div class="stars-line">⭐</div>
        <p class="lead">跟着把整段对话都比一遍了吗？<br>和爸爸妈妈在家也试试吧！</p>
        <div class="muted small">累计演出 ${n} 次</div>
        <div class="result-btns">
          <button class="btn btn-ghost" id="again">再演一次</button>
          <button class="btn btn-primary" id="back">换一个剧场</button>
        </div>
      </div>`;
    UI.confetti(40);
    drama = null;
    root.querySelector('#again').addEventListener('click', () => { drama = { d: DRAMAS[played], i: 0 }; drawDramaPlay(root); });
    root.querySelector('#back').addEventListener('click', () => drawDramaList(root));
  }

  /* ---------- 亲子"你比我猜" ----------
     屏幕出示手语卡（家长看得到），孩子比划动作，
     家长判断后点"比对了 / 再看看"，比划与判断分离，鼓励主动表达。
     第九十轮增强：分类选词（可专猜身体感受等新分类）+ 回合反馈动画 */
  let guessCat = null;   // null = 全部分类
  function drawGuess(root) {
    const learned = Store.data.module.sign.learned;
    const pool = learned.length >= 3 ? SIGNS.filter(s => learned.includes(s.w)) : SIGNS;
    if (!guessState) {
      const catPool = guessCat ? pool.filter(s => s.cat === guessCat) : pool;
      const use = catPool.length ? catPool : pool;
      guessState = { word: use[Math.floor(Math.random() * use.length)], judging: false };
    }
    const s = guessState.word;
    const guessCount = Store.data.module.sign.guess || 0;
    root.innerHTML = `
      <div class="mode-tabs">
        <button class="tab-btn" data-m="learn">📖 学一学</button>
        <button class="tab-btn" data-m="quiz">🎯 考考你</button>
        <button class="tab-btn" data-m="drama">🎬 情景剧场</button>
        <button class="tab-btn active" data-m="guess">🎭 你比我猜</button>
      </div>
      <div class="panel guess-panel">
        <div class="guess-head">
          <div class="round-title">🎭 亲子你比我猜</div>
          <div class="round-count">已猜对 ${guessCount} 次</div>
        </div>
        <div class="muted small" style="margin-bottom:10px">玩法：屏幕出示一个词——<b>孩子看词比手语</b>（不看步骤提示），家长判断后点下面的按钮</div>
        <div class="cat-chips">
          <button class="chip ${!guessCat ? 'active' : ''}" data-gc="">🎲 全部分类</button>
          ${CATS.map(c => `<button class="chip ${guessCat === c.id ? 'active' : ''}" data-gc="${c.id}">${c.icon} ${c.name}</button>`).join('')}
        </div>
        <div class="sign-emoji wiggle">${s.emoji}</div>
        <div class="sign-word">${s.w}</div>
        <details class="guess-hint"><summary class="muted small">家长偷看提示（孩子别看）👀</summary><ol class="sign-steps">${s.steps.map(t => `<li>${t}</li>`).join('')}</ol></details>
        <div class="result-btns">
          <button class="btn btn-ghost" id="g-skip">换一个词 🔁</button>
          <button class="btn btn-ghost" id="g-retry">再比一次 👀</button>
          <button class="btn btn-primary btn-xl" id="g-ok">比对了！✅</button>
        </div>
      </div>`;
    root.querySelectorAll('.tab-btn').forEach(b =>
      b.addEventListener('click', () => { mode = b.dataset.m; guessState = null; render(root); }));
    root.querySelectorAll('[data-gc]').forEach(c =>
      c.addEventListener('click', () => {
        guessCat = c.dataset.gc || null;
        guessState = null;
        drawGuess(root);
        const w = root.querySelector('.sign-word');
        if (w) w.classList.add('pop-in');
      }));
    root.querySelector('#g-skip').addEventListener('click', () => {
      guessState = null;
      drawGuess(root);
      const w = root.querySelector('.sign-word');   // 新词弹入动画
      if (w) w.classList.add('pop-in');
    });
    root.querySelector('#g-retry').addEventListener('click', () => {
      UI.toast('加油，再看着词比一次！', '💪');
      Snd.speak(s.w);
      const e = root.querySelector('.sign-emoji');   // emoji 抖动鼓励
      if (e) { e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); }
    });
    root.querySelector('#g-ok').addEventListener('click', async () => {
      Store.addGuess();
      Store.addStars(1, 'sign');
      Snd.ding(true); UI.vibrate(60);
      UI.confetti(18);
      // 即时庆祝动画：词卡弹跳变绿 + 庆祝条，再弹星章
      const wordEl = root.querySelector('.sign-word');
      const emoEl = root.querySelector('.sign-emoji');
      if (wordEl) {
        wordEl.classList.add('guess-pop');
        wordEl.insertAdjacentHTML('afterend', '<div class="guess-celebrate bounce-in">🎉 比对啦！你真棒！</div>');
      }
      if (emoEl) emoEl.classList.add('guess-pop');
      await new Promise(r => setTimeout(r, 800));
      guessState = null;
      await UI.awardStars(1, '比划正确！');
      drawGuess(root);
      const w = root.querySelector('.sign-word');
      if (w) w.classList.add('pop-in');
    });
  }

  const view = {
    id: 'sign',
    render(root) { render(root); },
    onLeave() { Snd.stopSpeak(); },
  };
  return view;
})();
