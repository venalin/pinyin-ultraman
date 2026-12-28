// 界面与战斗流程
(function () {
  const C = window.PY_CONTENT, E = window.PY_ENGINE, A = window.PY_AUDIO, ART = window.PY_ART;
  const SAVE_KEY = 'pinyin-ultra-save-v1';
  const $app = document.getElementById('app');

  // ---------- 存档 ----------
  function defaultSave() {
    return {
      v: 1, mastery: {}, kp: {}, confuse: {}, team: [], dex: {}, stars: 0, unlocked: [], seen: { opening: false, levels: {}, chapters: {} },
      settings: { count: 20, sfx: true, showText: false, rest: true, freeLevels: [1], need: {} }
    };
  }
  function loadSave() {
    try {
      const s = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (s && s.v === 1) { const d = defaultSave(); return Object.assign(d, s, { settings: Object.assign(d.settings, s.settings), seen: Object.assign(d.seen, s.seen) }); }
    } catch (e) { /* 存档损坏时用新存档，原数据保留在 localStorage 里不覆盖，直到下一次保存 */ }
    return defaultSave();
  }
  let save = loadSave();
  function persist() { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
  A.setSfx(save.settings.sfx);

  A.setOnStuck(() => {
    const tip = document.createElement('div');
    tip.className = 'voice-tip';
    tip.innerHTML = '没有声音？浏览器的朗读功能卡住了。<br>请完全退出浏览器（Mac 上按 ⌘Q）再重新打开本页。<button>知道了</button>';
    tip.querySelector('button').onclick = () => tip.remove();
    document.body.appendChild(tip);
  });

  const sessionStart = Date.now();
  let restShown = false;
  let recognizeBroken = false; // 语音识别连不上服务时，这次打开期间都改用录音回放
  const SKIP_AFTER_MS = 20000;  // 一题做了这么久还没过，出现「跳过这题」

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  function toast(msg) {
    const old = document.querySelector('.toast'); if (old) old.remove();
    const el = document.createElement('div');
    el.className = 'toast'; el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }
  const chapterLevels = ch => C.LEVELS.filter(l => l.ch === ch);
  const chapterCleared = ch => chapterLevels(ch).every(l => E.levelCleared(save, l.id));

  // ---------- 开始页 ----------
  function showStart() {
    $app.innerHTML = `<div class="screen start">
      <div class="title-art">${ART.hero(C.ULTRAMEN.tiga.look)}</div>
      <h1>拼音奥特曼<br>救援战</h1>
      <button class="big-btn pulse" id="go">▶ 点我开始</button>
      <p class="hint">请打开声音 · 竖屏使用</p></div>`;
    document.getElementById('go').onclick = () => {
      A.unlock(); A.play('tap');
      showHome();
      // 第一句朗读必须在点击里直接发出，iPhone 才允许之后自动朗读
      const first = save.seen.opening ? C.LINES.start : C.LINES.opening;
      save.seen.opening = true; persist();
      A.say([[first, 'narrator']]);
    };
  }

  // ---------- 首页：拼音王国地图 ----------
  function showHome() {
    A.stopAll();
    const chapters = Object.keys(C.CHAPTERS).map(Number);
    const html = chapters.map(ch => {
      const lv = chapterLevels(ch);
      const u = C.ULTRAMEN[lv[0].ultra];
      return `<section class="chapter ${lv.some(l => E.levelUnlocked(save, l.id)) ? '' : 'locked'}">
        <div class="ch-head"><div class="mini-hero">${ART.hero(u.look)}</div>
          <div><div class="ch-no">第 ${ch} 章</div><div class="ch-name">${C.CHAPTERS[ch].name}</div></div></div>
        <div class="lv-row">${lv.map(levelButton).join('')}</div></section>`;
    }).join('');
    $app.innerHTML = `<div class="screen home">
      <header class="topbar"><div class="stars">⭐ ${save.stars}</div><div class="kingdom">拼音王国</div>
        <button class="icon-btn" id="parent" aria-label="家长中心">👪</button></header>
      <div class="map">${html}</div>
      <nav class="bottom-nav">
        <button class="nav-btn" data-go="team">🦸<span>光之队伍</span></button>
        <button class="nav-btn" data-go="free">🎯<span>自由练习</span></button>
        <button class="nav-btn" data-go="dex">👾<span>怪兽图鉴</span></button>
      </nav></div>`;
    $app.querySelectorAll('.lv-btn').forEach(b => b.onclick = () => {
      const id = Number(b.dataset.id);
      if (!E.levelUnlocked(save, id)) { A.stopAll(); A.say([[C.LINES.locked, 'narrator']]); return; }
      showLevel(id);
    });
    $app.querySelector('[data-go=team]').onclick = showTeam;
    $app.querySelector('[data-go=dex]').onclick = showDex;
    $app.querySelector('[data-go=free]').onclick = () => startBattle(save.settings.freeLevels.length ? save.settings.freeLevels : [1], 'free');
    document.getElementById('parent').onclick = () => parentGate('进入家长中心', showParent);
  }
  function levelButton(l) {
    const unlocked = E.levelUnlocked(save, l.id);
    const p = E.levelProgress(save, l.id);
    const m = C.MONSTERS[l.monster];
    const done = p.done === p.total;
    return `<button class="lv-btn ${unlocked ? '' : 'locked'} ${done ? 'done' : ''}" data-id="${l.id}">
      <div class="lv-mon">${unlocked ? ART.monster(m) : '🔒'}</div>
      <div class="lv-no">${l.id}</div><div class="lv-title">${esc(l.title)}</div>
      <div class="lv-prog">${done ? '✅' : `${p.done}/${p.total}`}</div></button>`;
  }


  // ---------- 关卡页：本关的拼音小人 ----------
  function showLevel(id) {
    A.stopAll();
    const l = E.levelById(id);
    const m = C.MONSTERS[l.monster];
    const u = C.ULTRAMEN[l.ultra];
    const p = E.levelProgress(save, id);
    $app.innerHTML = `<div class="screen level">
      <header class="topbar"><button class="icon-btn" id="back">⬅</button><div class="kingdom">第 ${id} 关 · ${esc(l.title)}</div><div></div></header>
      <div class="vs"><div class="vs-hero">${ART.hero(u.look)}<div>${esc(u.name)}</div></div><div class="vs-x">VS</div>
        <div class="vs-mon">${ART.monster(m)}<div>${esc(m.name)}</div></div></div>
      <p class="story">${esc(m.story)}</p>
      <div class="prog-line">${p.done === p.total ? '🎉 本关的拼音小人已经全部救出啦' : `已练会 ${p.done}/${p.total} 个拼音`}</div>
      <div class="kids">${l.items.map(it => ART.kid(esc(it.id), E.itemRescued(save, it.id))).join('')}</div>
      <button class="big-btn" id="fight" ${p.done === p.total ? 'disabled' : ''}>${p.done === p.total ? '本关已全部救出' : '⚔ 开始战斗'}</button></div>`;
    document.getElementById('back').onclick = showHome;
    document.getElementById('fight').onclick = () => startBattle([id], 'level');
    A.say([[m.story, 'narrator']]);
    A.preload(levelLines(l));
  }
  // 一关可能播放的声音，在关卡页讲故事时就开始下载
  function levelLines(l) {
    const u = C.ULTRAMEN[l.ultra];
    const lines = [[u.intro, 'ultra'], [C.MONSTERS[l.monster].story, 'narrator']];
    if (l.rule) lines.push([l.rule, 'narrator']);
    lines.push(...[...C.LINES.askListen, C.LINES.askCharLine, ...C.LINES.askRead].map(t => [t, 'monster']));
    l.items.forEach(it => it.v.forEach(([py]) => {
      lines.push(['syl:' + py, 'clip']);
      E.spellKeys({ item: it.id, py, level: l.id }).forEach(k => lines.push([k, 'clip']));
    }));
    [...u.normal, ...u.strong, u.finisher].forEach(m => lines.push([m + '！', 'ultra']));
    lines.push(...[...C.LINES.monsterHit, ...C.LINES.monsterAttack].map(t => [t, 'monster']));
    lines.push([C.LINES.tapHint, 'narrator']);
    return lines;
  }

  // ---------- 战斗 ----------
  let B = null;
  function startBattle(levelIds, mode) {
    A.stopAll();
    const top = E.levelById(Math.max(...levelIds));
    const count = save.settings.count === 10 ? 10 : 20;
    const qs = E.planRound(levelIds, count, save);
    if (!qs.length) {
      toast(mode === 'free' ? '选中的关卡里，拼音小人都已经救出来啦！可以在家长中心换几关练习。' : '这一关的拼音小人都已经救出来啦！去下一关看看吧。');
      return;
    }
    B = {
      alive: true, mode, levelIds, level: top, ultraKey: top.ultra, u: C.ULTRAMEN[top.ultra], m: C.MONSTERS[top.monster],
      qs, i: 0, count, maxHP: count, uHP: count, mHP: count, upgraded: false, energy: 0, streak: 0,
      flags: {}, lastMove: '', locked: true, state: 'intro', readTries: 0, before: snapshotMastery(levelIds)
    };
    renderBattle();
    A.preload(battleLines(B));
    runIntro();
  }
  // 这一局可能播放的声音，开局时预先下载，网上打开时播放不卡顿
  function battleLines(b) {
    const lines = [[b.u.intro, 'ultra'], [b.m.story, 'narrator'], [b.u.transform, 'ultra']];
    if (b.level.rule) lines.push([b.level.rule, 'narrator']);
    b.qs.forEach(q => {
      lines.push(['syl:' + q.target.py, 'clip']);
      E.spellKeys(q.target).forEach(k => lines.push([k, 'clip']));
    });
    [...b.u.normal, ...b.u.strong, b.u.finisher].forEach(m => lines.push([m + '！', 'ultra']));
    [...C.LINES.askListen, ...C.LINES.askRead, C.LINES.askCharLine, ...C.LINES.monsterHit, ...C.LINES.monsterAttack,
      C.LINES.monster70, C.LINES.monster50, C.LINES.monsterRage, C.LINES.monsterDefeated].forEach(t => lines.push([t, 'monster']));
    return lines;
  }
  function snapshotMastery(levelIds) {
    const out = {};
    levelIds.forEach(id => E.levelById(id).items.forEach(it => { out[it.id] = E.itemRescued(save, it.id); }));
    return out;
  }
  // 血条固定画 10 格，总血量跟着题量走：10 题一格 1 点血，20 题一格 2 点血（答对一题扣半格）
  function hpBar(hp, cls, max) {
    const total = Math.max(1, max || 10);
    const unit = total / 10;
    let s = '';
    for (let k = 0; k < 10; k++) {
      const left = Math.max(0, Math.min(unit, hp - k * unit));
      s += `<i style="--p:${Math.round(left / unit * 100)}%"></i>`;
    }
    return `<div class="hp ${cls}" data-max="${total}">${s}</div>`;
  }
  // 70%、50% 血量时触发的台词
  const hpAt = (b, ratio) => Math.round(b.maxHP * ratio);
  function renderBattle() {
    const b = B;
    const look = b.upgraded ? b.u.strongLook : b.u.look;
    const form = b.upgraded ? b.u.strongForm : b.u.base;
    const heroName = b.upgraded && b.u.strongName ? b.u.strongName : b.u.name;
    $app.innerHTML = `<div class="screen battle ${b.upgraded ? 'upgraded' : ''}">
      <header class="topbar"><button class="icon-btn" id="quit">⬅</button>
        <div class="top-mid"><div class="qcount">${Math.min(b.i + 1, b.count)} / ${b.count}</div><button class="skip-q hidden" id="skipQ">跳过 🔒</button></div>
        <div class="energy-wrap"><span class="bolt" aria-hidden="true">⚡</span><div class="energy">${[0, 1, 2].map(k => `<i class="${k < b.energy ? 'on' : ''}"></i>`).join('')}</div></div></header>
      <div class="arena">
        <div class="side hero-side"><div class="tag"><div class="name">${esc(heroName)} <small>${esc(form)}</small></div>${hpBar(b.uHP, 'hero', b.maxHP)}</div>
          <div class="fighter hero ${b.flags.u50 ? 'blink' : ''}" id="hero">${ART.hero(look, { glow: b.upgraded })}</div></div>
        <div class="vs-mid">VS</div>
        <div class="side mon-side"><div class="tag"><div class="name">${esc(b.m.name)}</div>${hpBar(b.mHP, 'mon', b.maxHP)}</div>
          <div class="fighter monster ${b.upgraded ? 'rage' : ''}" id="mon">${ART.monster(b.m, { rage: b.upgraded, cracked: b.flags.m70 && !b.flags.m50 })}${b.flags.m50 ? '' : '<div class="shield"></div>'}</div></div>
        <div class="move-flash" id="flash"></div>
        <div class="team-pop" id="teamPop"></div>
      </div>
      <div class="ground"></div>
      <div class="question" id="q"></div>
      <button class="skip-btn hidden" id="skip">跳过 ⏭</button>
    </div>`;
    document.getElementById('quit').onclick = () => { b.alive = false; A.stopAll(); showHome(); };
    document.getElementById('skip').onclick = () => { A.stopAll(); };
    document.getElementById('skipQ').onclick = () => askSkip(b);
  }
  function setSkip(on) { const s = document.getElementById('skip'); if (s) s.classList.toggle('hidden', !on); }
  function refreshBars() {
    const b = B;
    const mon = $app.querySelector('.hp.mon'); if (mon) mon.outerHTML = hpBar(b.mHP, 'mon', b.maxHP);
    const hero = $app.querySelector('.hp.hero'); if (hero) hero.outerHTML = hpBar(b.uHP, 'hero', b.maxHP);
    const en = $app.querySelector('.energy'); if (en) en.innerHTML = [0, 1, 2].map(k => `<i class="${k < b.energy ? 'on' : ''}"></i>`).join('');
    const qc = $app.querySelector('.qcount'); if (qc) qc.textContent = `${Math.min(b.i + 1, b.count)} / ${b.count}`;
  }
  function anim(id, cls, ms) {
    const el = document.getElementById(id); if (!el) return;
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), ms || 700);
  }
  function flash(text, kind) {
    const el = document.getElementById('flash'); if (!el) return;
    el.textContent = text; el.className = 'move-flash show ' + (kind || '');
    setTimeout(() => { if (el) el.className = 'move-flash'; }, 1600);
  }
  const alive = b => b === B && b.alive;

  async function runIntro() {
    const b = B;
    const lines = [];
    const l = b.level;
    if (b.mode === 'level') {
      if (!save.seen.chapters[l.ch]) { lines.push([b.u.intro, 'ultra']); save.seen.chapters[l.ch] = true; }
      if (!save.seen.levels[l.id]) { lines.push([b.m.story, 'narrator']); if (l.rule) lines.push([l.rule, 'narrator']); save.seen.levels[l.id] = true; }
      persist();
    }
    if (lines.length) { setSkip(true); await A.say(lines); setSkip(false); }
    if (!alive(b)) return;
    ask();
  }

  function promptLines(q) {
    const t = q.target;
    if (q.type === 'listen') return [[pick(C.LINES.askListen), 'monster'], ['syl:' + t.py, 'clip']];
    if (q.type === 'char') return [[C.LINES.askCharLine, 'monster'], ['syl:' + t.py, 'clip']];
    return [[pick(C.LINES.askRead), 'monster']];
  }

  function renderQuestion() {
    const b = B, q = b.qs[b.i], t = q.target;
    const el = document.getElementById('q'); if (!el) return;
    const textLine = save.settings.showText
      ? `<div class="qtext">${q.type === 'listen' ? `听音：${esc(t.py)}` : q.type === 'char' ? `看字：${esc(t.char)}` : `认读：${esc(t.py)}`}</div>` : '';
    let main = '';
    if (q.type === 'listen') main = `<button class="replay" id="replay" aria-label="再听一遍">🔊</button>`;
    if (q.type === 'char') main = `<button class="char-card" id="replay">${esc(t.char)}</button>`;
    if (q.type === 'read') {
      main = `<div class="read-card">${esc(t.py)}</div>
        <div class="read-btns"><button class="round-btn" id="std" aria-label="听标准音">🔊</button>
        <button class="round-btn mic" id="mic" aria-label="我来读">🎤</button>
        ${A.canRecognize() || A.canRecord() ? '' : '<button class="round-btn" id="done" aria-label="我读好了">👍</button>'}
        <button class="round-btn" id="mine" aria-label="听我的录音" ${A.canRecord() ? '' : 'hidden'}>👂</button></div>`;
    }
    const opts = q.options ? `<div class="options n${q.options.length}">${q.options.map((o, k) =>
      `<button class="opt" data-k="${k}">${esc(o.py)}</button>`).join('')}</div>` : '';
    el.innerHTML = textLine + `<div class="qmain">${main}</div>` + (q.type === 'read' ? '<div class="listen-tip" id="listenTip"></div>' : '') + opts;
    const replay = document.getElementById('replay');
    if (replay) replay.onclick = () => { if (b.locked && b.state !== 'answer') return; A.play('tap'); A.replay('syl:' + t.py, 'clip'); };
    el.querySelectorAll('.opt').forEach(btn => btn.onclick = () => onOption(Number(btn.dataset.k)));
    if (q.type === 'read') {
      document.getElementById('std').onclick = () => { if (b.state === 'answer') A.replay('syl:' + t.py, 'clip'); };
      document.getElementById('mic').onclick = onMic;
      const done = document.getElementById('done'); if (done) done.onclick = () => readSuccess(false);
      document.getElementById('mine').onclick = () => { if (b.state === 'answer') A.playRecording(); };
    }
  }

  async function ask() {
    const b = B;
    if (!alive(b)) return;
    await maybeRest(b);
    if (!alive(b)) return;
    b.state = 'prompt'; b.locked = true; b.readTries = 0; b.wrongOnce = false; b.listening = false;
    const token = b.qToken = (b.qToken || 0) + 1;
    showSkipQ(false);
    refreshBars();
    renderQuestion();
    await A.say(promptLines(b.qs[b.i]));
    if (!alive(b) || b.qToken !== token) return;
    b.state = 'answer'; b.locked = false;
    setTimeout(() => { if (alive(b) && b.qToken === token) showSkipQ(true); }, SKIP_AFTER_MS);
  }

  // ---------- 家长验证：做一道数学题 ----------
  // 两位数加一位数要进位、或者一位数乘法，家长几秒就能算出来，学龄前的孩子还不会
  function mathQuestion() {
    const r = n => Math.floor(Math.random() * n);
    if (Math.random() < 0.5) {
      const a = 3 + r(7), b = 3 + r(7);
      return { text: `${a} × ${b}`, answer: a * b };
    }
    const a = 12 + r(70), b = 9 - r(5);
    const a2 = a % 10 + b >= 10 ? a : a - a % 10 + 9; // 保证个位要进位
    return { text: `${a2} + ${b}`, answer: a2 + b };
  }
  function parentGate(title, onPass) {
    if (document.querySelector('.gate')) return;
    const q = mathQuestion();
    const ov = document.createElement('div');
    ov.className = 'overlay';
    ov.innerHTML = `<div class="sheet gate">
      <p>${esc(title)}</p><p class="sub-light">请家长回答</p>
      <div class="gate-q">${q.text} = <span class="gate-a" id="gateA">?</span></div>
      <div class="pin-keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-n="${n}">${n}</button>`).join('')}
        <button data-n="x">取消</button><button data-n="0">0</button><button data-n="del" aria-label="删除">⌫</button></div>
      <button class="big-btn gate-ok" id="gateOk">确定</button></div>`;
    document.body.appendChild(ov);
    let typed = '';
    const shown = ov.querySelector('#gateA');
    const draw = () => { shown.textContent = typed || '?'; };
    ov.querySelectorAll('.pin-keys button').forEach(btn => btn.onclick = () => {
      const n = btn.dataset.n;
      if (n === 'x') return ov.remove();
      if (n === 'del') typed = typed.slice(0, -1);
      else if (typed.length < 3) typed += n;
      draw();
    });
    ov.querySelector('#gateOk').onclick = () => {
      if (Number(typed) === q.answer && typed !== '') { ov.remove(); return onPass(); }
      const pad = ov.querySelector('.gate');
      pad.classList.remove('shake'); void pad.offsetWidth; pad.classList.add('shake');
      typed = ''; draw();
    };
  }

  // ---------- 跳过这题 ----------
  function showSkipQ(on) { const s = document.getElementById('skipQ'); if (s) s.classList.toggle('hidden', !on); }
  // 孩子正在作答、或者卡在听读音/录音时才能跳过；答对答错后的动画播放中不打断
  const canSkip = b => alive(b) && b.state === 'answer' && (!b.locked || b.listening);
  function askSkip(b) {
    if (!canSkip(b)) return;
    parentGate('跳过这题', () => skipQuestion(b));
  }
  function skipQuestion(b) {
    if (!canSkip(b)) return;
    b.qToken++;           // 让还在等识别、录音的流程作废
    b.state = 'skipped'; b.locked = true; b.listening = false;
    A.cancelListen();
    A.stopAll();
    showSkipQ(false);
    next(b);
  }

  async function maybeRest(b) {
    if (!save.settings.rest || restShown || Date.now() - sessionStart < 15 * 60 * 1000) return;
    restShown = true;
    const ov = document.createElement('div');
    ov.className = 'overlay';
    ov.innerHTML = `<div class="sheet"><div class="mini-hero big">${ART.hero(b.u.look)}</div><p>休息一下眼睛吧！</p><button class="big-btn" id="restOk">好的</button></div>`;
    document.body.appendChild(ov);
    A.say([[C.LINES.rest, 'ultra']]);
    // 要家长算一道题才能继续，孩子自己点不掉
    await new Promise(r => { ov.querySelector('#restOk').onclick = () => parentGate('休息好了，继续玩', () => { ov.remove(); r(); }); });
  }

  async function onOption(k) {
    const b = B;
    if (!alive(b) || b.state !== 'answer' || b.locked) return;
    const q = b.qs[b.i];
    const opt = q.options[k];
    const btns = $app.querySelectorAll('.opt');
    const correct = opt.py === q.target.py;
    if (b.wrongOnce) {
      if (!correct) { A.replay('syl:' + q.target.py, 'clipSlow'); return; }
      b.locked = true;
      A.stopAll();
      btns[k].classList.add('right');
      await A.say([['syl:' + q.target.py, 'clip']]);
      return next(b);
    }
    b.locked = true;
    if (correct) {
      btns[k].classList.add('right');
      E.record(save, q.target, true); persist();
      await correctSequence(b, q, true);
    } else {
      b.wrongOnce = true;
      E.record(save, q.target, false, opt.py); persist();
      btns[k].classList.add('dim');
      const ri = q.options.findIndex(o => o.py === q.target.py);
      btns[ri].classList.add('hint');
      b.streak = 0;
      await A.say([['syl:' + q.target.py, 'clipSlow']]);
      if (!alive(b)) return;
      await monsterAttack(b);
      if (!alive(b)) return;
      if (b.uHP <= 0) return finish(b, false);
      // 答错后要孩子点一下亮着的正确答案才进下一题；说出来，不然孩子不知道该做什么，像卡住了一样
      b.locked = false;
      const token = b.qToken;
      const waiting = () => alive(b) && b.qToken === token && b.state === 'answer' && !b.locked;
      A.say([[C.LINES.tapHint, 'narrator']]);
      setTimeout(() => { if (waiting()) A.say([['syl:' + q.target.py, 'clip'], [C.LINES.tapHint, 'narrator']]); }, 9000);
    }
  }

  // 招式像发牌一样轮流出：一轮里每招各出一次，打乱顺序，换轮时不和上一招重复。
  // 变身后普通招也留在牌里（强化招只有一两个时不会一直重复），变身后第一招一定是强化招。
  function nextMove(b) {
    const u = b.u;
    const phase = b.upgraded ? 'strong' : 'normal';
    if (b.movePhase !== phase) {
      b.movePhase = phase;
      b.moveDeck = phase === 'strong' ? [pick(u.strong)] : [];
    }
    if (!b.moveDeck.length) {
      const pool = phase === 'strong' ? [...new Set([...u.strong, ...u.normal])] : u.normal.slice();
      for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      if (pool.length > 1 && pool[0] === b.lastMove) pool.push(pool.shift());
      b.moveDeck = pool;
    }
    b.lastMove = b.moveDeck.shift();
    return b.lastMove;
  }

  async function correctSequence(b, q, speakTarget) {
    b.streak++;
    let firstEnergy = false;
    if (b.streak % 3 === 0 && b.energy < 3) {
      b.energy++; A.play('energy'); refreshBars();
      if (!save.seen.energy) { save.seen.energy = true; persist(); firstEnergy = true; }
    }
    const lines = [];
    if (speakTarget) {
      E.spellKeys(q.target).forEach(k => lines.push([k, 'clip']));
    }
    if (firstEnergy) lines.push([C.LINES.energyTip, 'narrator']);
    await A.say(lines, 120);
    if (!alive(b)) return;
    const ko = b.mHP - 1 <= 0;
    let move, role = 'ultra';
    if (ko) {
      move = b.u.finisher;
    } else if (b.energy >= 3) {
      const mate = teammate(b);
      const pop = document.getElementById('teamPop');
      if (pop) { pop.innerHTML = `<div class="mini-hero">${ART.hero(mate.look)}</div><div>${esc(mate.name)}</div>`; pop.classList.add('show'); }
      await A.say([[C.LINES.combo.replace('{name}', mate.name), 'narrator']]);
      if (!alive(b)) return;
      move = mate.finisher; role = 'team'; b.energy = 0;
      setTimeout(() => { const p = document.getElementById('teamPop'); if (p) p.classList.remove('show'); }, 2200);
    } else {
      move = nextMove(b);
    }
    flash(move + '！', ko ? 'finisher' : role === 'team' ? 'team' : '');
    anim('hero', 'attack', 800);
    A.play(ko ? 'transform' : 'beam');
    await A.say([[move + '！', role]], 60);
    if (!alive(b)) return;
    b.mHP = Math.max(0, b.mHP - 1);
    anim('mon', 'hit', 700);
    refreshBars();
    const after = [];
    if (!ko) after.push([pick(C.LINES.monsterHit), 'monster']);
    if (b.mHP <= hpAt(b, 0.7) && !b.flags.m70) { b.flags.m70 = true; after.push([C.LINES.monster70, 'monster']); }
    if (b.mHP <= hpAt(b, 0.5) && !b.flags.m50) { b.flags.m50 = true; after.push([C.LINES.monster50, 'monster']); }
    if (b.flags.m70 || b.flags.m50) refreshMonster(b);
    await A.say(after);
    if (!alive(b)) return;
    if (b.mHP <= 0) return finish(b, true);
    return next(b);
  }

  function refreshMonster(b) {
    const el = document.getElementById('mon'); if (!el) return;
    el.innerHTML = ART.monster(b.m, { rage: b.upgraded, cracked: b.flags.m70 && !b.flags.m50 }) + (b.flags.m50 ? '' : '<div class="shield"></div>');
  }
  function teammate(b) {
    const own = { 1: 'tiga', 2: 'orb', 3: 'z', 4: 'zero', 5: 'rob', 6: 'taiga' }[b.level.ch];
    const list = save.team.filter(k => k !== own).map(k => C.TEAM[k]).filter(Boolean);
    return list.length ? pick(list) : C.GUEST;
  }

  async function monsterAttack(b) {
    anim('mon', 'lunge', 700);
    A.play('swipe');
    await A.say([[pick(C.LINES.monsterAttack), 'monster']], 60);
    if (!alive(b)) return;
    b.uHP = Math.max(0, b.uHP - 1);
    anim('hero', 'hurt', 600);
    refreshBars();
    const lines = [];
    if (b.uHP <= hpAt(b, 0.7) && !b.flags.u70) { b.flags.u70 = true; lines.push([C.LINES.ultra70, 'ultra']); }
    if (b.uHP <= hpAt(b, 0.5) && !b.flags.u50) {
      b.flags.u50 = true; lines.push([C.LINES.ultra50, 'ultra']);
      const h = document.getElementById('hero'); if (h) h.classList.add('blink');
    }
    if (lines.length) await A.say(lines);
  }

  async function next(b) {
    if (!alive(b)) return;
    b.i++;
    // 这一轮里刚救出的小人，后面排好的题换成其他还没救出的小人的题，题量保持家长选的 10 或 20 题
    const refilled = E.refillRound(b.qs, b.i, b.count, b.levelIds, save);
    b.qs = refilled.qs;
    b.count = refilled.count;
    if (b.i < b.count && b.i >= b.count / 2 && !b.upgraded) {
      b.upgraded = true;
      await A.say([[C.LINES.monsterRage, 'monster']]);
      if (!alive(b)) return;
      A.play('transform');
      renderBattle();
      anim('hero', 'transform', 1200);
      flash(b.u.strongForm + '！', 'finisher');
      await A.say([[b.u.transform, 'ultra']]);
      if (!alive(b)) return;
    }
    if (b.i >= b.count) return finish(b, b.uHP >= b.mHP);
    await A.wait(450);
    if (!alive(b)) return;
    ask();
  }

  // ---------- 认读题 ----------
  async function onMic() {
    const b = B;
    if (!alive(b) || b.state !== 'answer' || b.locked) return;
    const q = b.qs[b.i];
    const token = b.qToken;
    const still = () => alive(b) && b.qToken === token;
    b.locked = true; b.listening = true;
    const mic = document.getElementById('mic');
    const tip = t => { const el = document.getElementById('listenTip'); if (el) el.textContent = t; };
    const stopUI = () => { b.listening = false; if (mic) mic.classList.remove('listening'); tip(''); };
    if (A.canRecognize() && !recognizeBroken) {
      mic.classList.add('listening'); tip('我在听，大声读出来…');
      const res = await A.recognize(6000);
      if (!still()) return;
      stopUI();
      if (res.texts.length || res.error === 'no-speech') {
        const it = E.ITEMS[q.target.item];
        const chars = it.v.map(v => v[1]);
        const heard = res.texts.join('');
        if (chars.some(ch => heard.includes(ch))) return readSuccess(true);
        b.readTries++;
        if (b.readTries < 2) {
          await A.say([[C.LINES.readAgain, 'narrator'], ['syl:' + q.target.py, 'clip']]);
          if (!still()) return;
          b.locked = false; return;
        }
        await A.say([[C.LINES.readOk, 'narrator']]);
        if (!still()) return;
        return next(b);
      }
      // 识别服务用不了（连不上、没权限、超时）：这次打开期间都改用录音回放，不再让孩子空等
      recognizeBroken = true;
      b.listening = true;
    }
    if (A.canRecord()) {
      mic.classList.add('listening'); tip('我在听，大声读出来…');
      const ok = await A.recordClip(2500);
      if (!still()) return;
      stopUI();
      if (ok) {
        tip('听听你读的');
        await A.playRecording();
        if (!still()) return;
        tip('');
        await A.say([['syl:' + q.target.py, 'clip']]);
        if (!still()) return;
      }
    }
    stopUI();
    return readSuccess(false);
  }
  async function readSuccess(verified) {
    const b = B;
    if (!alive(b)) return;
    b.locked = true;
    save.stars++; persist();
    A.play('star');
    flash('⭐', 'star');
    await A.say([[verified ? C.LINES.readGood : C.LINES.readOk, 'narrator']]);
    if (!alive(b)) return;
    await correctSequence(b, b.qs[b.i], false);
  }

  // ---------- 结算 ----------
  async function finish(b, win) {
    if (!alive(b)) return;
    b.alive = false;
    const after = snapshotMastery(b.levelIds);
    const rescued = Object.keys(after).filter(id => after[id] && !b.before[id]);
    const newlyCleared = [];
    const joined = [];
    if (win) { save.stars++; save.dex[Object.keys(C.MONSTERS).find(k => C.MONSTERS[k] === b.m)] = true; }
    C.LEVELS.forEach(l => {
      const was = b.levelIds.includes(l.id) && l.items.every(it => b.before[it.id]);
      if (b.levelIds.includes(l.id) && !was && E.levelCleared(save, l.id)) newlyCleared.push(l.id);
    });
    Object.keys(C.CHAPTERS).map(Number).forEach(ch => {
      const key = C.CHAPTERS[ch].team;
      if (key && chapterCleared(ch) && !save.team.includes(key)) { save.team.push(key); joined.push(C.TEAM[key]); }
    });
    persist();
    const lines = [];
    if (win) { lines.push([b.u.victory, 'ultra'], [C.LINES.monsterDefeated, 'monster']); A.play('win'); }
    else lines.push([C.LINES.lose.replace('{name}', b.upgraded && b.u.strongName ? b.u.strongName : b.u.name), 'narrator']);
    if (rescued.length) lines.push([C.LINES.rescued.replace('{n}', rescued.length), 'narrator']);
    newlyCleared.forEach(id => lines.push([id === 13 ? C.LINES.allClear : C.LINES.levelClear.replace('{n}', id), 'narrator']));
    joined.forEach(t => lines.push([C.LINES.joined.replace('{name}', t.name), 'narrator']));
    const l = b.level;
    const p = E.levelProgress(save, l.id);
    const anyLeft = b.levelIds.some(id => E.levelById(id).items.some(it => !E.itemRescued(save, it.id)));
    $app.innerHTML = `<div class="screen result ${win ? 'win' : 'lose'}">
      <div class="res-art">${win ? ART.hero(b.u.strongLook || b.u.look, { glow: true }) : ART.hero(b.u.look)}</div>
      <h2>${win ? '胜利！' : '再练一练'}</h2>
      ${rescued.length ? `<p>救出了 ${rescued.length} 个拼音小人</p><div class="kids">${rescued.map(id => ART.kid(esc(id), true)).join('')}</div>` : ''}
      ${b.mode === 'level' ? `<p class="prog-line">第 ${l.id} 关：已练会 ${p.done}/${p.total}</p>` : ''}
      ${newlyCleared.length ? `<p class="big-news">🎉 第 ${newlyCleared.join('、')} 关完成！</p>` : ''}
      ${joined.map(t => `<div class="join"><div class="mini-hero">${ART.hero(t.look)}</div>${esc(t.name)} 加入光之队伍！</div>`).join('')}
      <div class="res-btns">${anyLeft ? `<button class="big-btn" id="again">${win ? '再来一局' : '重打'}</button>` : ''}
      <button class="big-btn ghost" id="home">回地图</button></div></div>`;
    if (anyLeft) document.getElementById('again').onclick = () => startBattle(b.levelIds, b.mode);
    document.getElementById('home').onclick = showHome;
    A.say(lines);
  }

  // ---------- 光之队伍 / 怪兽图鉴 ----------
  function showTeam() {
    A.stopAll();
    const rows = Object.keys(C.TEAM).map(k => {
      const t = C.TEAM[k];
      const has = save.team.includes(k);
      const u = Object.values(C.ULTRAMEN).find(x => x.finisher === t.finisher) || {};
      return `<button class="card ${has ? '' : 'locked'}" data-say="${has ? esc(t.finisher + '！') : ''}">
        <div class="mini-hero">${ART.hero(t.look)}</div><div><b>${esc(t.name)}</b>
        <div class="sub">${has ? '必杀技：' + esc(t.finisher) : '通关本章后加入'}</div>
        ${has && u.normal ? `<div class="sub">${esc(u.normal.join('、'))}</div>` : ''}</div></button>`;
    }).join('');
    listScreen('光之队伍', `<p class="sub center">还没有队友时，合击由初代奥特曼客串</p>${rows}`, 'ultra');
  }
  function showDex() {
    A.stopAll();
    const rows = Object.keys(C.MONSTERS).map(k => {
      const m = C.MONSTERS[k];
      const has = save.dex[k];
      return `<button class="card ${has ? '' : 'locked'}" data-say="${has ? esc(m.story) : ''}">
        <div class="mini-mon">${has ? ART.monster(m) : '❓'}</div><div><b>${has ? esc(m.name) : '？？？'}</b>
        <div class="sub">${has ? esc(m.story) : '打败它就能收进图鉴'}</div></div></button>`;
    }).join('');
    listScreen('怪兽图鉴', rows, 'narrator');
  }
  function listScreen(title, body, role) {
    $app.innerHTML = `<div class="screen list"><header class="topbar"><button class="icon-btn" id="back">⬅</button><div class="kingdom">${title}</div><div></div></header>
      <div class="cards">${body}</div></div>`;
    document.getElementById('back').onclick = showHome;
    $app.querySelectorAll('.card').forEach(c => c.onclick = () => { if (c.dataset.say) { A.stopAll(); A.say([[c.dataset.say, role]]); } });
  }

  // ---------- 家长中心 ----------
  function showParent() {
    A.stopAll();
    const s = save.settings;
    const r = E.report(save);
    const levelRows = C.LEVELS.map(l => {
      const p = E.levelProgress(save, l.id);
      // 第 1 关和前一关练满后自动解锁的关卡，勾选框固定勾上；其余由家长决定
      const auto = l.id === 1 || E.levelCleared(save, l.id - 1);
      const on = auto || save.unlocked.includes(l.id);
      const need = E.needOf(save, l.id);
      return `<tr><td>${l.id}</td><td>${esc(l.title)}</td><td>${p.done}/${p.total}</td>
        <td><select class="need-sel" data-id="${l.id}" aria-label="第 ${l.id} 关答对几次救出">${[1, 2, 3, 4, 5].map(n => `<option value="${n}" ${n === need ? 'selected' : ''}>${n} 次</option>`).join('')}</select></td>
        <td><label><input type="checkbox" class="unlock" value="${l.id}" ${on ? 'checked' : ''} ${auto ? 'disabled' : ''}> 解锁</label></td>
        <td><label><input type="checkbox" class="free" value="${l.id}" ${s.freeLevels.includes(l.id) ? 'checked' : ''}> 练习</label></td></tr>`;
    }).join('');
    const kpRows = r.rows.length ? r.rows.map(x => `<tr><td>${esc(x.k)}</td><td>${x.n}</td><td>${Math.round(x.rate * 100)}%</td><td class="g-${x.grade}">${x.grade}</td></tr>`).join('')
      : '<tr><td colspan="4">还没有足够的作答记录</td></tr>';
    $app.innerHTML = `<div class="screen parent"><header class="topbar"><button class="icon-btn" id="back">⬅</button><div class="kingdom">家长中心</div><div></div></header>
      <div class="pbody">
      <h3>设置</h3>
      <div class="row">每局题量：<label><input type="radio" name="cnt" value="10" ${s.count === 10 ? 'checked' : ''}> 10 题</label>
        <label><input type="radio" name="cnt" value="20" ${s.count !== 10 ? 'checked' : ''}> 20 题</label></div>
      <div class="row"><label><input type="checkbox" id="sfx" ${s.sfx ? 'checked' : ''}> 音效</label>
        <label><input type="checkbox" id="showText" ${s.showText ? 'checked' : ''}> 显示题目文字</label>
        <label><input type="checkbox" id="rest" ${s.rest ? 'checked' : ''}> 15 分钟休息提醒</label></div>
      <h3>关卡解锁与自由练习范围</h3>
      <p class="sub">前一关的小人全部救出后，下一关会自动解锁；也可以在这里直接解锁。</p>
      <table><tr><th>关</th><th>内容</th><th>已练会</th><th>答对几次<br>算救出</th><th>解锁</th><th>自由练习</th></tr>${levelRows}</table>
      <p class="sub">每个拼音答对到设定的次数就算救出；已经救出的小人不再出现在题目里，调高次数只对还没救出的小人生效。</p>
      <h3>学习报告</h3>
      <table><tr><th>知识点</th><th>作答</th><th>正确率</th><th>程度</th></tr>${kpRows}</table>
      <p><b>最薄弱的拼音：</b>${r.weakItems.length ? r.weakItems.map(w => `${esc(w.id)}（${Math.round(w.rate * 100)}%）`).join('、') : '暂无'}</p>
      <p><b>最常混淆：</b>${r.pairs.length ? r.pairs.map(p => `${esc(p.t)} 错选成 ${esc(p.c)}（${p.n} 次）`).join('；') : '暂无'}</p>
      <h3>进度备份</h3>
      <p class="sub">iPhone 的 Safari 会清掉 7 天没打开过的网站数据。建议「分享 → 添加到主屏幕」后从图标打开，并定期导出备份。</p>
      <div class="row"><button class="small-btn" id="export">导出备份文件</button>
        <label class="small-btn">导入备份文件<input type="file" id="importFile" accept=".json,application/json" hidden></label></div>
      <h3>重置</h3>
      <button class="small-btn danger" id="reset">重置全部学习进度</button>
      </div></div>`;
    document.getElementById('back').onclick = showHome;
    $app.querySelectorAll('input[name=cnt]').forEach(x => x.onchange = () => { s.count = Number(x.value); persist(); });
    document.getElementById('sfx').onchange = e => { s.sfx = e.target.checked; A.setSfx(s.sfx); persist(); };
    document.getElementById('showText').onchange = e => { s.showText = e.target.checked; persist(); };
    document.getElementById('rest').onchange = e => { s.rest = e.target.checked; persist(); };
    $app.querySelectorAll('.need-sel').forEach(x => x.onchange = () => {
      const id = Number(x.dataset.id);
      E.stampRescued(save);          // 按原来的次数，已经达标的固定为救出
      s.need = s.need || {};
      s.need[id] = Number(x.value);
      E.stampRescued(save);          // 按新次数，刚达标的也固定为救出
      persist();
      const y = window.scrollY;
      showParent();
      requestAnimationFrame(() => window.scrollTo(0, y));
    });
    $app.querySelectorAll('.unlock:not([disabled])').forEach(x => x.onchange = () => {
      const id = Number(x.value);
      save.unlocked = save.unlocked.filter(v => v !== id);
      if (x.checked) save.unlocked.push(id);
      persist();
    });
    $app.querySelectorAll('.free').forEach(x => x.onchange = () => {
      s.freeLevels = [...$app.querySelectorAll('.free:checked')].map(y => Number(y.value));
      persist();
    });
    document.getElementById('export').onclick = () => {
      const blob = new Blob([JSON.stringify(save, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `拼音奥特曼进度-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a); a.click(); a.remove();
    };
    document.getElementById('importFile').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      try {
        const data = JSON.parse(await f.text());
        if (!data || data.v !== 1 || !data.mastery) throw new Error('格式不对');
        if (!confirm('导入后会替换当前进度，确定吗？')) return;
        save = Object.assign(defaultSave(), data);
        save.settings = Object.assign(defaultSave().settings, data.settings || {});
        save.unlocked = save.unlocked || [];
        persist(); A.setSfx(save.settings.sfx); showParent();
        alert('导入成功');
      } catch (err) { alert('导入失败：这不是拼音奥特曼的备份文件'); }
    };
    document.getElementById('reset').onclick = () => {
      if (!confirm('确定要重置全部学习进度吗？')) return;
      if (!confirm('再确认一次：所有关卡、小人、队友、星星都会清空，不能恢复。')) return;
      save = defaultSave(); persist(); A.setSfx(true); showParent();
    };
  }

  showStart();
})();
