// 内容配置：知识点、关卡、角色、台词都在这里，改内容不用改程序。
// 音节写法：[带声调拼音, 注音字]。注音字交给系统朗读，所以必须是读音唯一的常用字。
(function (root) {
  const V = (id, variants, extra) => Object.assign({ id, v: variants }, extra || {});

  const ULTRAMEN = {
    tiga: {
      name: '迪迦', base: '复合型', strongForm: '强力型',
      normal: ['手掌切割', '迪迦光刃', '迪迦复合手刀', '击掌射击', '迪迦复合踢', '兰巴尔特光弹', '迪迦冰冻光线', '迪迦飞踢'],
      strong: ['迪拉修姆光流', '迪迦电光雷转踢', '强力型重拳'], finisher: '哉佩利敖光线',
      look: { body: '#d63a3a', accent: '#6b4bc4' }, strongLook: { body: '#d63a3a', accent: '#d63a3a' },
      intro: '我是迪迦！小朋友，和我一起夺回拼音王国的声音吧！',
      transform: '强力型！', victory: '我要用这光斩断你的黑暗！'
    },
    orb: {
      name: '欧布', base: '重光形态', strongForm: '燃烧炸弹形态',
      normal: ['斯派利敖光轮', '超级斯派利敖光轮', '斯派利敖切割', '欧布拳', '欧布踢'],
      strong: ['斯特比姆爆裂'], finisher: '斯派利敖光线',
      look: { body: '#c8323c', accent: '#5b3a9e' }, strongLook: { body: '#e0582a', accent: '#f2b233' },
      intro: '光之力，借用一下！我叫欧布。声母和韵母融合在一起，就能拼出新的声音！',
      transform: '燃烧炸弹形态！', victory: '谢谢你，小朋友！我们赢了！'
    },
    z: {
      name: '泽塔', base: '阿尔法装甲', strongForm: '贝塔冲击',
      normal: ['泽塔头镖', '泽斯蒂姆激射', '泽塔拳', '泽塔踢', '阿尔法燃烧踢'],
      strong: ['泽斯蒂姆上勾拳'], finisher: '泽斯蒂姆光线',
      look: { body: '#2f6fd6', accent: '#d63a3a' }, strongLook: { body: '#d63a3a', accent: '#c0c6d0' },
      intro: '我是泽塔！几个字母合在一起就是复韵母，就像我的勋章合体！',
      transform: '贝塔冲击！', victory: '谢谢你，小朋友！我们赢了！'
    },
    zero: {
      name: '赛罗', base: '赛罗', strongForm: '究极赛罗',
      normal: ['赛罗头镖攻击', '艾梅利姆切割', '赛罗针刺光束', '赛罗百裂拳', '奥特赛罗踢'],
      strong: ['究极赛罗之剑'], finisher: '赛罗集束射线',
      look: { body: '#2f5fd0', accent: '#d63a3a' }, strongLook: { body: '#2f5fd0', accent: '#e6e9ef' },
      intro: '我是赛罗！前鼻音和后鼻音，就像我的两把头镖，长得像，可不一样！',
      transform: '究极赛罗！', victory: '谢谢你，小朋友！我们赢了！'
    },
    rosso: {
      name: '罗索', base: '罗索·烈火', strongForm: '布鲁·跃水', strongName: '布鲁',
      normal: ['烈火球射线', '烈火爆弹', '罗索烈火拳', '罗索烈火踢'],
      strong: ['跃水斯特利姆'], finisher: '烈火跃水混合射击',
      look: { body: '#d63a3a', accent: '#f2b233' }, strongLook: { body: '#2f6fd6', accent: '#7fc8f2' },
      intro: '我们是罗布兄弟！翘舌音和平舌音，就像我们兄弟俩，长得像，可不一样！',
      transform: '弟弟，该你上场了！', victory: '谢谢你，小朋友！我们赢了！'
    },
    blu: {
      name: '布鲁', base: '布鲁·跃水', strongForm: '罗索·烈火', strongName: '罗索',
      normal: ['跃水斯特利姆', '跃水喷流', '兄弟双人踢'],
      strong: ['烈火球射线'], finisher: '烈火跃水混合射击',
      look: { body: '#2f6fd6', accent: '#7fc8f2' }, strongLook: { body: '#d63a3a', accent: '#f2b233' },
      intro: '这次轮到弟弟布鲁！舌头平平的，就是平舌音！',
      transform: '哥哥，该你上场了！', victory: '谢谢你，小朋友！我们赢了！'
    },
    taiga: {
      name: '泰迦', base: '泰迦', strongForm: '三重斯特利姆',
      normal: ['燕式光弹', '泰迦切割', '手部光束', '泰迦光轮', '斯特利姆爆裂'],
      strong: ['泰迦爆破', '泰塔斯燃烧重锤', '风魔烈火斩'], finisher: '三重斯特利姆爆裂',
      look: { body: '#d63a3a', accent: '#c0c6d0', horns: true }, strongLook: { body: '#d63a3a', accent: '#2f6fd6', horns: true },
      intro: '我们是泰迦三人小队！声母、介母、韵母，三个一起拼！',
      transform: '三重斯特利姆！', victory: '谢谢你，小朋友！我们赢了！'
    },
    tiga7: {
      name: '迪迦', base: '复合型', strongForm: '闪耀迪迦',
      normal: ['哉佩利敖光线', '手掌切割', '迪迦光刃', '迪迦复合手刀', '击掌射击', '迪迦复合踢', '兰巴尔特光弹', '迪迦冰冻光线', '迪迦飞踢'],
      strong: ['闪耀哉佩利敖光线', '迪拉修姆光流', '兰巴尔特光弹'], finisher: '特殊计时器闪光',
      look: { body: '#d63a3a', accent: '#6b4bc4' }, strongLook: { body: '#e8b830', accent: '#fff1a8' },
      intro: '小朋友，你学会的每一个声音，都会变成光！',
      transform: '大家的光，汇聚到我身上了！闪耀迪迦！', victory: '我要用这光斩断你的黑暗！'
    }
  };

  // 合击队友：章节通关后加入光之队伍。第 1 章没有队友时由初代奥特曼客串。
  const TEAM = {
    tiga: { name: '迪迦', finisher: '哉佩利敖光线', look: ULTRAMEN.tiga.look },
    orb: { name: '欧布', finisher: '斯派利敖光线', look: ULTRAMEN.orb.look },
    z: { name: '泽塔', finisher: '泽斯蒂姆光线', look: ULTRAMEN.z.look },
    zero: { name: '赛罗', finisher: '赛罗集束射线', look: ULTRAMEN.zero.look },
    rob: { name: '罗布兄弟', finisher: '烈火跃水混合射击', look: ULTRAMEN.rosso.look },
    taiga: { name: '泰迦', finisher: '三重斯特利姆爆裂', look: ULTRAMEN.taiga.look }
  };
  const GUEST = { name: '初代奥特曼', finisher: '斯派修姆光线', look: { body: '#d63a3a', accent: '#c0c6d0' } };

  const MONSTERS = {
    golza: { name: '哥尔赞', color: '#8a6a4a', spikes: 3, story: '哥尔赞钻进地底，把这些声音埋起来了：a、o、e、i、u、ü！' },
    melba: { name: '美尔巴', color: '#b0563a', spikes: 2, wings: true, story: '美尔巴一扇翅膀，把声调全吹乱了！' },
    redking: { name: '雷德王', color: '#c9a25a', spikes: 4, story: '雷德王抱走了这几个声母：b、p、m、f！' },
    gomora: { name: '哥莫拉', color: '#7a5a3a', spikes: 2, story: '哥莫拉用尾巴卷走了这几个声母：d、t、n、l！' },
    baltan: { name: '巴尔坦星人', color: '#4a4f7a', spikes: 0, claws: true, story: '巴尔坦星人变出好多分身，藏起了这几个声母：g、k、h！' },
    kingjoe: { name: '金古桥', color: '#c7a42f', spikes: 0, robot: true, story: '金古桥拆成几块，关住了这几个声母：j、q、x！' },
    kinggesura: { name: '格斯拉王', color: '#5f8a4a', spikes: 6, story: '格斯拉王背上的刺，把复韵母扎住了！' },
    bemstar: { name: '贝蒙斯坦', color: '#4a6a8a', spikes: 1, story: '贝蒙斯坦肚子上的大嘴，把前鼻音吞下去了！' },
    eleking: { name: '艾雷王', color: '#e8e2c8', spikes: 2, spots: true, story: '艾雷王放电，把后鼻音电晕了！' },
    tyrant: { name: '泰兰特', color: '#6a4a7a', spikes: 5, story: '泰兰特把翘舌音锁进了盔甲里！' },
    twintail: { name: '双尾怪', color: '#8a8a3a', spikes: 2, story: '双尾怪用两条尾巴，把平舌音缠住了！' },
    zetton: { name: '杰顿', color: '#2a2a2a', spikes: 2, glow: '#f2c94c', story: '杰顿把三拼音节拆散了，声母、介母、韵母找不到彼此！' },
    gatanothor: { name: '加坦杰厄', color: '#3a4a3a', spikes: 7, boss: true, story: '邪神加坦杰厄抢走了剩下所有的声音，拼音王国一片黑暗！' }
  };

  const LINES = {
    opening: '拼音王国的声音被怪兽抢走了，拼音小人也被抓走了。小朋友，快和奥特曼一起去救他们吧！',
    ultra70: '小朋友，要加油啊！我们一定能战胜困难！',
    ultra50: '我的胸灯开始闪烁了，坚持住，靠你了，小朋友。',
    lose: '{name}需要再练一练。',
    askListen: ['哼，听好了——', '这个你肯定听不出来！听好了——', '嘿嘿，猜猜是哪一个？听——'],
    askChar: ['这个字怎么读？'],
    askRead: ['你认识它吗？'],
    monsterHit: ['哎哟！', '哇呀！', '可恶！'],
    monsterAttack: ['嘿！看招！', '吃我一爪！'],
    monster70: '可恶，我的护盾裂开了！',
    monster50: '啊！我的护盾碎掉了！',
    monsterRage: '我生气了！看我的厉害！',
    monsterDefeated: '我输了……声音还给你们！',
    combo: '{name}来帮忙了！',
    readGood: '读得真棒！',
    readAgain: '再读一次试试！',
    readOk: '读得很好，继续加油！',
    rest: '小朋友，我们已经玩了好一会儿啦，休息一下眼睛吧！',
    start: '出发！',
    askCharLine: '看看这个字，是哪一个？',
    locked: '先把前面的拼音小人都救出来吧！',
    rescued: '救出了 {n} 个拼音小人！',
    levelClear: '第 {n} 关的小人全部得救啦！新的关卡打开了！',
    allClear: '你救出了所有拼音小人，声音回到了拼音王国！你真了不起！',
    joined: '{name}加入了光之队伍！',
    energyTip: '能量亮了！连续答对，攒满三格，就能叫队友来帮忙！',
    tapHint: '看，亮起来的那个才是对的，点一下它！'
  };

  // 声母、韵母的呼读音：[生成读音用的汉字, 'T' 表示素材字本身不是一声, 声调（默认一声）]。
  // 汉字只是发音素材，生成时统一校正成呼读的声调（如 德 dé → dē）。没有合适素材的（eng、ong）不拆分读。
  const PHON = {
    initials: { b: ['波'], p: ['坡'], m: ['摸'], f: ['佛', 'T'], d: ['德', 'T'], t: ['特', 'T'], n: ['讷', 'T'], l: ['勒', 'T'],
      g: ['哥'], k: ['科'], h: ['喝', 'T'], j: ['鸡'], q: ['七'], x: ['西'], zh: ['知'], ch: ['吃'], sh: ['诗'], r: ['日', '', 4],
      z: ['资'], c: ['词', 'T'], s: ['思'], y: ['衣'], w: ['乌'] },
    finals: { a: ['阿', 'T'], o: ['喔', 'T'], e: ['鹅', 'T'], i: ['衣'], u: ['乌'], 'ü': ['迂'], ai: ['哀'], ei: ['诶', 'T'],
      ui: ['威'], ao: ['熬', 'T'], ou: ['欧'], iu: ['优'], ie: ['耶'], 'üe': ['曰'], er: ['儿'], an: ['安'], en: ['恩'],
      in: ['因'], un: ['温'], 'ün': ['晕', 'T'], ang: ['昂', 'T'], ing: ['英'] }
  };

  const LEVELS = [
    { id: 1, ch: 1, chName: '光之觉醒', ultra: 'tiga', monster: 'golza', title: '单韵母', options: 3, noChar: true,
      items: [V('a', [['a', '阿', 'T']]), V('o', [['o', '喔', 'T']]), V('e', [['e', '鹅', 'T']]), V('i', [['i', '衣']]), V('u', [['u', '乌']]), V('ü', [['ü', '迂']])] },
    // 'T'：没有读音正好的常用字，用同韵母的字做素材，再把声调校正成拼音标的声调
    { id: 2, ch: 1, chName: '光之觉醒', ultra: 'tiga', monster: 'melba', title: '声调', options: 3, noChar: true,
      items: [
        V('ā', [['ā', '阿', 'T']]), V('á', [['á', '阿', 'T']]), V('ǎ', [['ǎ', '阿', 'T']]), V('à', [['à', '阿', 'T']]),
        V('ō', [['ō', '喔', 'T']]), V('ó', [['ó', '喔', 'T']]), V('ǒ', [['ǒ', '喔', 'T']]), V('ò', [['ò', '喔', 'T']]),
        V('ē', [['ē', '鹅', 'T']]), V('é', [['é', '鹅']]), V('ě', [['ě', '鹅', 'T']]), V('è', [['è', '饿']]),
        V('ī', [['ī', '衣']]), V('í', [['í', '姨']]), V('ǐ', [['ǐ', '椅']]), V('ì', [['ì', '亿']]),
        V('ū', [['ū', '乌']]), V('ú', [['ú', '无']]), V('ǔ', [['ǔ', '五']]), V('ù', [['ù', '雾']]),
        V('ǖ', [['ǖ', '迂']]), V('ǘ', [['ǘ', '鱼']]), V('ǚ', [['ǚ', '雨']]), V('ǜ', [['ǜ', '玉']])
      ] },
    { id: 3, ch: 2, chName: '融合拼读', ultra: 'orb', monster: 'redking', title: 'b p m f', options: 3,
      items: [
        V('ba', [['bā', '八'], ['bá', '拔'], ['bǎ', '把'], ['bà', '爸']]), V('bo', [['bō', '波'], ['bó', '脖']]),
        V('bi', [['bī', '逼'], ['bí', '鼻'], ['bǐ', '笔'], ['bì', '闭']]), V('bu', [['bǔ', '补'], ['bù', '布']]),
        V('pa', [['pā', '趴'], ['pá', '爬'], ['pà', '怕']]), V('po', [['pō', '坡'], ['pó', '婆'], ['pò', '破']]),
        V('pi', [['pī', '批'], ['pí', '皮'], ['pǐ', '匹'], ['pì', '屁']]), V('pu', [['pū', '扑'], ['pú', '葡'], ['pǔ', '普']]),
        V('ma', [['mā', '妈'], ['má', '麻'], ['mǎ', '马'], ['mà', '骂']]), V('mo', [['mō', '摸'], ['mó', '魔'], ['mò', '墨']]),
        V('mi', [['mī', '眯'], ['mí', '迷'], ['mǐ', '米'], ['mì', '蜜']]), V('mu', [['mǔ', '母'], ['mù', '木']]),
        V('fa', [['fā', '发'], ['fá', '罚'], ['fǎ', '法']]), V('fo', [['fó', '佛']]),
        V('fu', [['fū', '夫'], ['fú', '福'], ['fǔ', '斧'], ['fù', '父']])
      ] },
    { id: 4, ch: 2, chName: '融合拼读', ultra: 'orb', monster: 'gomora', title: 'd t n l', options: 4,
      items: [
        V('da', [['dā', '搭'], ['dǎ', '打'], ['dà', '大']]), V('de', [['dé', '德']]),
        V('di', [['dī', '低'], ['dí', '笛'], ['dǐ', '底'], ['dì', '弟']]), V('du', [['dú', '读'], ['dǔ', '堵'], ['dù', '度']]),
        V('ta', [['tā', '他'], ['tǎ', '塔'], ['tà', '踏']]), V('te', [['tè', '特']]),
        V('ti', [['tī', '踢'], ['tí', '题'], ['tǐ', '体'], ['tì', '替']]), V('tu', [['tū', '秃'], ['tú', '图'], ['tǔ', '土'], ['tù', '兔']]),
        V('na', [['ná', '拿'], ['nà', '纳']]), V('ni', [['ní', '泥'], ['nǐ', '你'], ['nì', '逆']]),
        V('nu', [['nú', '奴'], ['nǔ', '努'], ['nù', '怒']]), V('nü', [['nǚ', '女']]),
        V('la', [['lā', '拉'], ['là', '辣']]), V('li', [['lí', '梨'], ['lǐ', '李'], ['lì', '力']]),
        V('lu', [['lú', '炉'], ['lǔ', '鲁'], ['lù', '路']]), V('lü', [['lǚ', '旅'], ['lǜ', '律']])
      ] },
    { id: 5, ch: 2, chName: '融合拼读', ultra: 'orb', monster: 'baltan', title: 'g k h', options: 4,
      items: [
        V('ga', [['gā', '嘎']]), V('ge', [['gē', '哥'], ['gé', '格'], ['gè', '个']]), V('gu', [['gū', '姑'], ['gǔ', '鼓'], ['gù', '故']]),
        V('ka', [['kǎ', '卡']]), V('ke', [['kē', '科'], ['kě', '渴'], ['kè', '课']]), V('ku', [['kū', '哭'], ['kǔ', '苦'], ['kù', '裤']]),
        V('ha', [['hā', '哈']]), V('he', [['hé', '河'], ['hè', '贺']]), V('hu', [['hū', '呼'], ['hú', '湖'], ['hǔ', '虎'], ['hù', '户']])
      ] },
    { id: 6, ch: 2, chName: '融合拼读', ultra: 'orb', monster: 'kingjoe', title: 'j q x', options: 4,
      rule: '小朋友注意：j、q、x 碰到 ü，ü 上的两点要去掉！',
      items: [
        V('ji', [['jī', '鸡'], ['jí', '急'], ['jǐ', '挤'], ['jì', '记']]), V('ju', [['jū', '居'], ['jú', '菊'], ['jǔ', '举'], ['jù', '句']]),
        V('qi', [['qī', '七'], ['qí', '骑'], ['qǐ', '起'], ['qì', '气']]), V('qu', [['qū', '区'], ['qǔ', '取'], ['qù', '去']]),
        V('xi', [['xī', '西'], ['xí', '习'], ['xǐ', '洗'], ['xì', '戏']]), V('xu', [['xū', '需'], ['xǔ', '许'], ['xù', '序']])
      ] },
    { id: 7, ch: 3, chName: '韵母合体', ultra: 'z', monster: 'kinggesura', title: '复韵母', options: 4,
      items: [
        V('bai', [['bái', '白'], ['bǎi', '百']]), V('kai', [['kāi', '开']]), V('hai', [['hǎi', '海']]), V('lai', [['lái', '来']]),
        V('mei', [['méi', '梅'], ['měi', '美'], ['mèi', '妹']]), V('fei', [['fēi', '飞'], ['féi', '肥']]), V('hei', [['hēi', '黑']]),
        V('dui', [['duì', '对']]), V('gui', [['guī', '龟'], ['guì', '贵']]), V('mao', [['māo', '猫'], ['máo', '毛']]),
        V('tao', [['táo', '桃']]), V('gao', [['gāo', '高']]), V('gou', [['gǒu', '狗']]), V('tou', [['tóu', '头']]),
        V('niu', [['niú', '牛']]), V('jiu', [['jiǔ', '九']]), V('xie', [['xié', '鞋'], ['xiè', '谢']]),
        V('xue', [['xué', '学'], ['xuě', '雪']]), V('er', [['ér', '儿'], ['ěr', '耳'], ['èr', '二']])
      ] },
    { id: 8, ch: 4, chName: '双刃鼻音', ultra: 'zero', monster: 'bemstar', title: '前鼻韵母', options: 4,
      items: [
        V('fan', [['fàn', '饭']]), V('dan', [['dàn', '蛋']]), V('lan', [['lán', '蓝']]), V('pan', [['pán', '盘']]),
        V('man', [['mǎn', '满'], ['màn', '慢']]), V('men', [['mén', '门']]), V('ben', [['běn', '本']]), V('pen', [['pén', '盆']]),
        V('gen', [['gēn', '跟']]), V('lin', [['lín', '林']]), V('xin', [['xīn', '心']]), V('jin', [['jīn', '金']]),
        V('qin', [['qín', '琴']]), V('lun', [['lún', '轮']]), V('tun', [['tūn', '吞']]), V('gun', [['gǔn', '滚']]),
        V('jun', [['jūn', '军']]), V('qun', [['qún', '裙']])
      ] },
    { id: 9, ch: 4, chName: '双刃鼻音', ultra: 'zero', monster: 'eleking', title: '后鼻韵母', options: 4,
      items: [
        V('fang', [['fáng', '房']]), V('tang', [['táng', '糖']]), V('pang', [['pàng', '胖']]), V('mang', [['máng', '忙']]),
        V('bang', [['bàng', '棒']]), V('lang', [['láng', '狼']]), V('deng', [['dēng', '灯']]), V('feng', [['fēng', '风']]),
        V('leng', [['lěng', '冷']]), V('meng', [['mèng', '梦']]), V('ting', [['tīng', '听']]), V('bing', [['bīng', '冰']]),
        V('ming', [['míng', '明']]), V('xing', [['xīng', '星']]), V('qing', [['qíng', '晴']]), V('hong', [['hóng', '红']]),
        V('dong', [['dōng', '东']]), V('tong', [['tǒng', '桶']])
      ] },
    { id: 10, ch: 5, chName: '平翘兄弟', ultra: 'rosso', monster: 'tyrant', title: '翘舌音', options: 4,
      items: [
        V('zhu', [['zhū', '猪']]), V('chu', [['chū', '出']]), V('shu', [['shū', '书']]), V('ru', [['rù', '入']]),
        V('che', [['chē', '车']]), V('she', [['shé', '蛇']]), V('re', [['rè', '热']]), V('cha', [['chá', '茶']]),
        V('sha', [['shā', '沙']]), V('zhao', [['zhǎo', '找']]), V('shao', [['shāo', '烧']]), V('shou', [['shǒu', '手']]),
        V('rou', [['ròu', '肉']]), V('zhan', [['zhàn', '站']]), V('chang', [['chàng', '唱']]), V('shan', [['shān', '山']]),
        V('ren', [['rén', '人']]), V('zhen', [['zhēn', '针']])
      ] },
    { id: 11, ch: 5, chName: '平翘兄弟', ultra: 'blu', monster: 'twintail', title: '平舌音', options: 4,
      items: [
        V('zu', [['zú', '足']]), V('cu', [['cù', '醋']]), V('su', [['sū', '酥']]), V('za', [['zá', '杂']]),
        V('ca', [['cā', '擦']]), V('ze', [['zé', '责']]), V('ce', [['cè', '测']]), V('zao', [['zǎo', '早']]),
        V('cao', [['cǎo', '草']]), V('zou', [['zǒu', '走']]), V('cai', [['cài', '菜']]), V('sai', [['sài', '赛']]),
        V('san', [['sān', '三']]), V('cang', [['cāng', '仓']]), V('song', [['sòng', '送']]), V('ceng', [['céng', '层']]),
        V('zong', [['zǒng', '总']]), V('sen', [['sēn', '森']])
      ] },
    { id: 12, ch: 6, chName: '三拼小队', ultra: 'taiga', monster: 'zetton', title: '三拼音节', options: 4,
      items: [
        V('hua', [['huā', '花']]), V('gua', [['guā', '瓜']]), V('jia', [['jiā', '家']]), V('xia', [['xiā', '虾']]),
        V('guo', [['guō', '锅']]), V('huo', [['huǒ', '火']]), V('duo', [['duǒ', '朵']]), V('kuai', [['kuài', '快']]),
        V('niao', [['niǎo', '鸟']]), V('xiao', [['xiǎo', '小']]), V('piao', [['piāo', '飘']]), V('tian', [['tiān', '天']]),
        V('bian', [['biān', '边']]), V('xiang', [['xiāng', '香']]), V('huang', [['huáng', '黄']]), V('guang', [['guāng', '光']]),
        V('xiong', [['xióng', '熊']]), V('chuan', [['chuán', '船']])
      ] },
    { id: 13, ch: 7, chName: '光之终章', ultra: 'tiga7', monster: 'gatanothor', title: '整体认读 + y w', options: 4,
      reviewEarlier: true,
      items: [
        V('zhi', [['zhǐ', '纸'], ['zhī', '知']], { whole: true }), V('chi', [['chī', '吃']], { whole: true }),
        V('shi', [['shí', '十'], ['shī', '狮']], { whole: true }), V('ri', [['rì', '日']], { whole: true }),
        V('zi', [['zì', '字']], { whole: true }), V('ci', [['cì', '刺']], { whole: true }), V('si', [['sì', '四']], { whole: true }),
        V('yi', [['yī', '衣']], { whole: true }), V('wu', [['wǔ', '五']], { whole: true }), V('yu', [['yú', '鱼'], ['yǔ', '雨']], { whole: true }),
        V('ye', [['yè', '叶']], { whole: true }), V('yue', [['yuè', '月']], { whole: true }), V('yuan', [['yuán', '圆']], { whole: true }),
        V('yin', [['yīn', '音']], { whole: true }), V('yun', [['yún', '云']], { whole: true }), V('ying', [['yīng', '鹰']], { whole: true }),
        V('ya', [['yā', '鸭']]), V('yao', [['yǎo', '咬']]), V('you', [['yǒu', '有']]), V('yan', [['yǎn', '眼']]),
        V('yang', [['yáng', '羊']]), V('yong', [['yòng', '用']]), V('wa', [['wā', '蛙']]), V('wo', [['wǒ', '我']]),
        V('wai', [['wài', '外']]), V('wei', [['wèi', '胃']]), V('wan', [['wǎn', '碗']]), V('wen', [['wén', '文']]),
        V('wang', [['wáng', '王']]), V('weng', [['wēng', '翁']])
      ] }
  ];

  const CHAPTERS = {
    1: { name: '光之觉醒', team: 'tiga' }, 2: { name: '融合拼读', team: 'orb' }, 3: { name: '韵母合体', team: 'z' },
    4: { name: '双刃鼻音', team: 'zero' }, 5: { name: '平翘兄弟', team: 'rob' }, 6: { name: '三拼小队', team: 'taiga' },
    7: { name: '光之终章', team: null }
  };

  const CONFUSE = {
    initials: [['b', 'd'], ['p', 'q'], ['m', 'n'], ['n', 'l'], ['f', 'h'], ['z', 'zh'], ['c', 'ch'], ['s', 'sh'], ['b', 'p'], ['d', 't'], ['g', 'k'], ['j', 'q'], ['q', 'x']],
    finals: [['an', 'ang'], ['en', 'eng'], ['in', 'ing'], ['u', 'ü'], ['ie', 'üe'], ['ei', 'ui'], ['ai', 'ei'], ['ao', 'ou'], ['iu', 'ui'], ['un', 'ün'], ['o', 'e'], ['ian', 'iang'], ['uan', 'uang']],
    tones: [[2, 3], [1, 4], [1, 2], [3, 4]]
  };

  // 每个角色用的语音（提前生成音频时使用）
  const VOICES = {
    narrator: { voice: 'zh-CN-XiaoyiNeural', rate: '+0%', pitch: '+0Hz' },
    clip: { voice: 'zh-CN-XiaoxiaoNeural', rate: '-10%', pitch: '+0Hz' },
    ultra: { voice: 'zh-CN-YunxiNeural', rate: '+5%', pitch: '+0Hz' },
    team: { voice: 'zh-CN-YunjianNeural', rate: '+0%', pitch: '+0Hz' },
    monster: { voice: 'zh-CN-YunjianNeural', rate: '-5%', pitch: '-30Hz' }
  };

  root.PY_CONTENT = { ULTRAMEN, TEAM, GUEST, MONSTERS, LINES, PHON, LEVELS, CHAPTERS, CONFUSE, VOICES };
})(typeof window !== 'undefined' ? window : globalThis);
