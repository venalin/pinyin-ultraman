// 把要念的内容拆成「台词」和「拼音读音片段」。台词交给人声音频，拼音一律播放单独生成的拼音读音，
// 不会把拼音字母当成英文念。浏览器和生成音频的脚本共用这份逻辑。
(function (root) {
  const C = root.PY_CONTENT;
  const MARKS = 'āáǎàōóǒòēéěèīíǐìūúǔùǖǘǚǜ';
  const TONE = {};
  [...MARKS].forEach((m, i) => { TONE[m] = (i % 4) + 1; });
  const toneOf = py => { for (const ch of py) if (TONE[ch]) return TONE[ch]; return 0; };

  // 拼音读音片段：key -> { char: 发音素材字, tone: 声调 }。生成时每个片段都按课本的标准调形校正音高：
  // 单念一个字时语音常把一声读得尾巴下掉、二声扬不上去，孩子学声调需要标准、一致的调形。
  const CLIPS = {};
  C.LEVELS.forEach(lv => lv.items.forEach(it => it.v.forEach(([py, char]) => {
    CLIPS['syl:' + py] = { char, tone: toneOf(py) || 1 };
  })));
  Object.entries(C.PHON.initials).forEach(([k, [char, , tone]]) => { CLIPS['ini:' + k] = { char, tone: tone || 1 }; });
  Object.entries(C.PHON.finals).forEach(([k, [char, , tone]]) => {
    CLIPS['fin:' + k] = { char, tone: tone || 1 };
    // 拼读时韵母要带音节本身的声调（bì = 波、yì、bì），每个韵母四个声调各生成一段
    for (let t = 1; t <= 4; t++) CLIPS['fin:' + k + ':' + t] = { char, tone: t };
  });

  const PY_TOKEN = new RegExp(`[a-zü${MARKS}]+`, 'g');
  function clipForToken(tok) {
    if (CLIPS['ini:' + tok]) return 'ini:' + tok;
    if (CLIPS['fin:' + tok]) return 'fin:' + tok;
    if (CLIPS['syl:' + tok]) return 'syl:' + tok;
    return null;
  }

  // 返回 [{ clip }, { text, role }]；拼音之间的顿号、空格丢掉，只保留真正要念的台词
  function parts(text, role) {
    const out = [];
    let last = 0;
    const pushText = s => {
      const t = s.replace(/^[\s、，,]+|[\s、,]+$/g, '');
      if (t && /[\u4e00-\u9fff0-9]/.test(t)) out.push({ text: t, role });
    };
    for (const m of text.matchAll(PY_TOKEN)) {
      const clip = clipForToken(m[0]);
      if (!clip) continue;
      pushText(text.slice(last, m.index));
      out.push({ clip });
      last = m.index + m[0].length;
    }
    pushText(text.slice(last));
    return out;
  }

  root.PY_VOICE = { CLIPS, parts, toneOf, ttsKey: (role, text) => role + '|' + text };
})(typeof window !== 'undefined' ? window : globalThis);
