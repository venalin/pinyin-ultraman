// 出题、选项、掌握度。不碰界面和声音，可在 Node 里单独测试。
(function (root) {
  const C = root.PY_CONTENT;

  const TONE_MARKS = {
    a: ['ā', 'á', 'ǎ', 'à'], o: ['ō', 'ó', 'ǒ', 'ò'], e: ['ē', 'é', 'ě', 'è'],
    i: ['ī', 'í', 'ǐ', 'ì'], u: ['ū', 'ú', 'ǔ', 'ù'], 'ü': ['ǖ', 'ǘ', 'ǚ', 'ǜ']
  };
  const MARK_TO = {};
  Object.keys(TONE_MARKS).forEach(b => TONE_MARKS[b].forEach((m, i) => { MARK_TO[m] = { base: b, tone: i + 1 }; }));

  function toneOf(py) {
    for (const ch of py) if (MARK_TO[ch]) return MARK_TO[ch].tone;
    return 0;
  }
  function stripTone(py) {
    return [...py].map(ch => (MARK_TO[ch] ? MARK_TO[ch].base : ch)).join('');
  }

  const INITIALS = ['zh', 'ch', 'sh', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'r', 'z', 'c', 's', 'y', 'w'];
  const MEDIAL_FINALS = ['ia', 'ua', 'uo', 'uai', 'iao', 'ian', 'iang', 'uan', 'üan', 'uang', 'iong'];

  // 拆成声母 / 介母 / 韵母。j q x 后面写成 u 的其实是 ü。
  function split(plain) {
    let ini = '';
    for (const i of INITIALS) if (plain.startsWith(i)) { ini = i; break; }
    let fin = plain.slice(ini.length);
    if (ini && 'jqx'.includes(ini) && fin.startsWith('u')) fin = 'ü' + fin.slice(1);
    let med = '';
    if (ini && ini !== 'y' && ini !== 'w' && MEDIAL_FINALS.includes(fin)) { med = fin[0]; fin = fin.slice(1); }
    return { ini, med, fin };
  }

  const ITEMS = {};
  C.LEVELS.forEach(lv => lv.items.forEach(it => {
    it.level = lv.id;
    it.parts = split(stripTone(it.v[0][0]));
    ITEMS[it.id] = it;
  }));
  const levelById = id => C.LEVELS.find(l => l.id === id);

  // 干扰项只从「已学过的真实音节」里取：第 1、2 关各自只用本关内容；第 3 关起用第 3 关到当前最高关的音节。
  function poolFor(targetLevel, maxLevel) {
    const ids = targetLevel < 3 ? [targetLevel] : range(3, Math.max(targetLevel, maxLevel));
    const out = [];
    ids.forEach(id => levelById(id).items.forEach(it => it.v.forEach(([py, char]) => out.push({ item: it.id, py, char, level: it.level }))));
    return out;
  }
  function range(a, b) { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; }

  function pairHas(pairs, a, b) {
    return pairs.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  }
  function shuffle(arr, rnd) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  // 正确答案一定在选项里。干扰项排序：孩子以前错选过的 > 只差声调 > 易混声母/韵母 > 同声母或同韵母 > 其他。
  function makeOptions(target, pool, count, save, rnd) {
    const tp = ITEMS[target.item].parts;
    const tTone = toneOf(target.py);
    const wrongLog = (save && save.confuse && save.confuse[target.py]) || {};
    const seen = new Set([target.py]);
    const scored = [];
    pool.forEach(c => {
      if (seen.has(c.py)) return;
      seen.add(c.py);
      const cp = ITEMS[c.item].parts;
      const cTone = toneOf(c.py);
      const sameSound = cp.ini === tp.ini && cp.med === tp.med && cp.fin === tp.fin;
      let s = rnd() * 0.5;
      if (wrongLog[c.py]) s += 10 + wrongLog[c.py];
      if (sameSound) s += pairHas(C.CONFUSE.tones, tTone, cTone) ? 6 : 4;
      if (cp.med + cp.fin === tp.med + tp.fin && pairHas(C.CONFUSE.initials, cp.ini, tp.ini)) s += 5;
      if (cp.ini === tp.ini && pairHas(C.CONFUSE.finals, cp.med + cp.fin, tp.med + tp.fin)) s += 5;
      if (!sameSound && (cp.ini === tp.ini || cp.fin === tp.fin)) s += 1.5;
      if (cTone === tTone) s += 1;
      scored.push({ c, s });
    });
    scored.sort((a, b) => b.s - a.s);
    const picks = [target];
    for (const { c } of scored) { if (picks.length >= count) break; picks.push(c); }
    return shuffle(picks, rnd);
  }

  // ---------- 掌握度 ----------
  // 每个拼音答对几次算救出，家长可以按关卡设置（save.settings.need[关卡]），默认 3 次
  const DEFAULT_NEED = 3;
  function needOf(save, levelId) {
    const n = Number(save && save.settings && save.settings.need && save.settings.need[levelId]);
    return n >= 1 ? Math.min(9, Math.floor(n)) : DEFAULT_NEED;
  }
  function isMastered(s, need) {
    return !!s && s.c >= (need || DEFAULT_NEED);
  }
  function itemMastered(save, itemId) {
    const it = ITEMS[itemId];
    return isMastered(save.mastery && save.mastery[itemId], it ? needOf(save, it.level) : DEFAULT_NEED);
  }
  function record(save, target, ok, chosenPy) {
    save.mastery = save.mastery || {};
    const s = save.mastery[target.item] || (save.mastery[target.item] = { n: 0, c: 0, last: [] });
    s.n++; if (ok) s.c++;
    s.last.push(!!ok); if (s.last.length > 6) s.last.shift();
    // 小人救出后就一直算救出，之后答错只影响出题，不会再关回笼子
    if (isMastered(s, needOf(save, ITEMS[target.item].level))) { save.rescued = save.rescued || {}; save.rescued[target.item] = true; }
    const p = ITEMS[target.item].parts;
    const kps = [];
    if (p.ini) kps.push('声母 ' + p.ini);
    if (p.fin) kps.push('韵母 ' + (p.med + p.fin));
    const t = toneOf(target.py);
    if (t) kps.push('声调 ' + ['', '一声', '二声', '三声', '四声'][t]);
    save.kp = save.kp || {};
    kps.forEach(k => { const q = save.kp[k] || (save.kp[k] = { n: 0, c: 0 }); q.n++; if (ok) q.c++; });
    if (!ok && chosenPy) {
      save.confuse = save.confuse || {};
      const m = save.confuse[target.py] || (save.confuse[target.py] = {});
      m[chosenPy] = (m[chosenPy] || 0) + 1;
    }
  }
  function itemRescued(save, itemId) {
    return !!(save.rescued && save.rescued[itemId]) || itemMastered(save, itemId);
  }
  // 把当前已经达标的拼音固定记为「已救出」，之后家长把次数调高也不会再关回笼子
  function stampRescued(save) {
    Object.keys(ITEMS).forEach(id => {
      if (itemRescued(save, id)) { save.rescued = save.rescued || {}; save.rescued[id] = true; }
    });
  }
  function levelProgress(save, levelId) {
    const lv = levelById(levelId);
    return { done: lv.items.filter(it => itemRescued(save, it.id)).length, total: lv.items.length };
  }
  function levelCleared(save, levelId) {
    const p = levelProgress(save, levelId);
    return p.done === p.total;
  }
  // 前一关练满自动解锁；家长也可以在家长中心手动解锁（save.unlocked）
  function levelUnlocked(save, levelId) {
    return levelId === 1 || (save.unlocked || []).includes(levelId) || levelCleared(save, levelId - 1);
  }

  // ---------- 一局的题目 ----------
  // 只给还没救出的拼音小人出题；约 65% 出「本关没练会的 + 正确率低的」，其余复习正确率低的；同一个拼音至少隔 2 题再出。
  // 全部救出时返回空数组，由界面提示去下一关。
  function planRound(levelIds, count, save, rnd) {
    rnd = rnd || Math.random;
    const maxLevel = Math.max(...levelIds);
    const all = [];
    levelIds.forEach(id => levelById(id).items.forEach(it => all.push({ it, review: false })));
    if (levelIds.length === 1 && levelById(levelIds[0]).reviewEarlier) {
      range(3, levelIds[0] - 1).forEach(id => levelById(id).items.forEach(it => all.push({ it, review: true })));
    }
    const items = all.filter(x => !itemRescued(save, x.it.id));
    if (!items.length) return [];
    const needsWork = ({ it }) => {
      const s = save.mastery && save.mastery[it.id];
      return !isMastered(s, needOf(save, it.level)) || (s.n && s.c / s.n < 0.7);
    };
    const focus = items.filter(x => !x.review && needsWork(x));
    const rest = items.filter(x => !focus.includes(x));
    const fresh = items.every(({ it }) => !(save.mastery && save.mastery[it.id]));
    const optCount = Math.min(...levelIds.map(id => levelById(id).options || 4));
    const qs = [];
    const recent = [];
    for (let i = 0; i < count; i++) {
      let pick;
      if (fresh && i < focus.length) {
        pick = focus[i];
      } else {
        const wantFocus = focus.length && (!rest.length || rnd() < 0.65);
        const src = wantFocus ? focus : rest.length ? rest : focus;
        let cands = src.filter(x => !recent.includes(x.it.id));
        if (!cands.length) cands = items.filter(x => !recent.includes(x.it.id));
        if (!cands.length) cands = items;
        pick = cands[Math.floor(rnd() * cands.length)];
      }
      const it = pick.it;
      recent.push(it.id); if (recent.length > 2) recent.shift();
      const [py, char] = it.v[Math.floor(rnd() * it.v.length)];
      const target = { item: it.id, py, char, level: it.level };
      const r = rnd();
      const type = r < 0.15 ? 'read' : r < 0.4 && !levelById(it.level).noChar ? 'char' : 'listen';
      const q = { type, target };
      if (type !== 'read') q.options = makeOptions(target, poolFor(it.level, maxLevel), Math.min(optCount, levelById(it.level).options || 4), save, rnd);
      qs.push(q);
    }
    return qs;
  }

  // 一局答完到 start 题后（前面的题已答），把后面排好的题里属于已救出小人的去掉，
  // 换成其他还没救出的小人的题，总题数仍保持 count；所有小人都救出了没题可出时，count 缩到实际题数，提前结算。
  function refillRound(qs, start, count, levelIds, save, rnd) {
    const out = qs.slice(0, start);
    const rest = qs.slice(start).filter(q => !itemRescued(save, q.target.item));
    out.push(...rest);
    if (rest.length !== qs.length - start) {
      const missing = count - out.length;
      if (missing > 0) {
        const extra = planRound(levelIds, missing, save, rnd);
        if (extra.length) out.push(...extra);
      }
    }
    return { qs: out, count: Math.min(count, out.length) };
  }

  // 拆分读法：依次播放的拼音读音片段，如 bà → b、a、bà。整体认读、第 1–2 关和缺读音素材的韵母只读整个音节。
  function spellKeys(target) {
    const it = ITEMS[target.item];
    const whole = ['syl:' + target.py];
    if (it.whole || it.level < 3) return whole;
    const p = it.parts;
    if (!C.PHON.initials[p.ini] || !C.PHON.finals[p.fin]) return whole;
    // 韵母带上这个音节的声调（bì 读作 波、yì、bì），介母读本音
    const fin = 'fin:' + p.fin + ':' + (toneOf(target.py) || 1);
    if (p.med) return C.PHON.finals[p.med] ? ['ini:' + p.ini, 'fin:' + p.med, fin, whole[0]] : whole;
    return ['ini:' + p.ini, fin, whole[0]];
  }

  function report(save) {
    const rows = Object.entries(save.kp || {}).filter(([, v]) => v.n >= 2).map(([k, v]) => {
      const rate = v.c / v.n;
      return { k, n: v.n, rate, grade: rate >= 0.85 ? '熟练' : rate >= 0.6 ? '一般' : '薄弱' };
    }).sort((a, b) => a.rate - b.rate);
    const weakItems = Object.entries(save.mastery || {}).filter(([, v]) => v.n >= 2 && v.c < v.n)
      .map(([id, v]) => ({ id, rate: v.c / v.n, n: v.n })).sort((a, b) => a.rate - b.rate).slice(0, 3);
    const pairs = [];
    Object.entries(save.confuse || {}).forEach(([t, m]) => Object.entries(m).forEach(([c, n]) => pairs.push({ t, c, n })));
    pairs.sort((a, b) => b.n - a.n);
    return { rows, weakItems, pairs: pairs.slice(0, 3) };
  }

  root.PY_ENGINE = {
    ITEMS, toneOf, stripTone, split, poolFor, makeOptions, planRound, refillRound,
    record, needOf, isMastered, itemMastered, itemRescued, stampRescued, levelProgress, levelCleared, levelUnlocked, spellKeys, report, levelById
  };
})(typeof window !== 'undefined' ? window : globalThis);
