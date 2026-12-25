// 声音：所有声音排进一条队列，一段播完才播下一段；音效音量低于人声。
// 台词和拼音读音都播放提前生成的人声音频（js/audio-manifest.js 里登记）。只有清单里找不到的句子才退回系统朗读。
(function (root) {
  const V = root.PY_VOICE;
  const FILES = root.PY_AUDIO_FILES || {};
  const synth = root.speechSynthesis;

  // ---------- 人声音频 ----------
  const player = new Audio();
  player.preload = 'auto';
  let current = null;

  function playFile(src, rate) {
    return new Promise(resolve => {
      let done = false, timer = null;
      const finish = () => {
        if (done) return; done = true; clearTimeout(timer);
        player.onended = player.onerror = null; current = null; resolve();
      };
      player.onended = finish; player.onerror = finish;
      player.src = src;
      player.playbackRate = rate || 1;
      player.preservesPitch = true;
      player.onloadedmetadata = () => {
        clearTimeout(timer);
        timer = setTimeout(finish, (player.duration / (rate || 1)) * 1000 + 1500);
      };
      timer = setTimeout(finish, 8000);
      const p = player.play();
      if (p && p.catch) p.catch(finish);
    });
  }

  // ---------- 系统朗读（兜底） ----------
  const FALLBACK = { narrator: [0.95, 1.15], ultra: [1.05, 1.25], team: [1, 1.05], monster: [0.95, 0.45], clip: [0.8, 1] };
  let noStart = 0, stuckReported = false, onStuck = null;
  function speakFallback(text, role, rate) {
    return new Promise(resolve => {
      if (!synth || !text) return resolve();
      const [r, pitch] = FALLBACK[role] || FALLBACK.narrator;
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'zh-CN'; u.rate = r * (rate || 1); u.pitch = pitch;
      let done = false, timer = null;
      const finish = () => { if (done) return; done = true; clearTimeout(timer); resolve(); };
      // 4 秒没开始就跳过；连续两句没开始，判定为浏览器朗读服务卡死并提示家长
      timer = setTimeout(() => {
        noStart++;
        if (noStart >= 2) { synth.cancel(); if (!stuckReported && onStuck) { stuckReported = true; onStuck(); } }
        finish();
      }, 4000);
      u.onstart = () => { noStart = 0; clearTimeout(timer); timer = setTimeout(finish, [...text].length * 400 + 1500); };
      u.onend = finish; u.onerror = finish;
      synth.speak(u);
    });
  }

  // ---------- 下载 ----------
  // 网上打开时，音频先下载成内存里的文件再播放：同一个文件只下载一次；正要播放的插队先下，
  // 预先下载按播放顺序排队、最多同时 2 个，不和正在播放的抢网速。
  // 双击本地文件打开时浏览器不允许 fetch，也不需要下载，直接播放原文件。
  const LOCAL = root.location.protocol === 'file:';
  const loaded = new Map();   // 文件 -> Promise<可播放地址>
  const queue = [];
  let active = 0;
  function startLoad(f) {
    active++;
    const p = fetch(f)
      .then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); })
      .then(blob => URL.createObjectURL(blob))
      .catch(() => { loaded.delete(f); return f; }) // 下载失败时让播放器自己按原地址再请求一次
      .finally(() => { active--; pump(); });
    loaded.set(f, p);
    return p;
  }
  function pump() {
    while (active < 2 && queue.length) {
      const f = queue.shift();
      if (!loaded.has(f)) startLoad(f);
    }
  }
  function load(f) {
    if (LOCAL) return Promise.resolve(f);
    if (loaded.has(f)) return loaded.get(f);
    const i = queue.indexOf(f); if (i >= 0) queue.splice(i, 1);
    return startLoad(f);
  }
  function fileOf(part) {
    return part.clip ? FILES[part.clip] : FILES[V.ttsKey(part.role, part.text)];
  }
  // 把这些行用到的音频排进预先下载队列；urgent 为真时排到队首
  function enqueue(lines, urgent) {
    if (LOCAL) return;
    const srcs = [];
    lines.forEach(line => expand(line).forEach(p => {
      const f = fileOf(p);
      if (f && !loaded.has(f) && !srcs.includes(f)) srcs.push(f);
    }));
    srcs.forEach(f => { const i = queue.indexOf(f); if (i >= 0) queue.splice(i, 1); });
    if (urgent) queue.unshift(...srcs); else queue.push(...srcs);
    pump();
  }

  // 一段：{ clip, rate } 或 { text, role }
  async function playPart(part, gen) {
    const f = fileOf(part);
    if (f) {
      // 网太慢时最多等 5 秒，之后交给播放器按原地址边下边播（播放器自己也有超时），声音队列不会停住
      const src = await Promise.race([load(f), wait(5000).then(() => f)]);
      if (gen !== generation) return;
      return playFile(src, part.rate);
    }
    if (part.clip) {
      const c = V.CLIPS[part.clip];
      return speakFallback(c ? c.char : '', 'clip', part.rate);
    }
    return speakFallback(part.text, part.role);
  }

  // 把一行展开成若干段。行的写法：
  //   [文本, 角色]      角色为 narrator / ultra / team / monster；文本里的拼音自动换成拼音读音
  //   [片段key, 'clip'] 直接播放拼音读音，如 ['syl:bà', 'clip']；'clipSlow' 为慢速
  function expand([a, role]) {
    if (role === 'clip') return [{ clip: a }];
    if (role === 'clipSlow') return [{ clip: a, rate: 0.7 }];
    return V.parts(a, role);
  }

  let chain = Promise.resolve();
  let generation = 0;
  let speakingKey = null;

  function say(lines, gap) {
    const gen = generation;
    const list = (Array.isArray(lines[0]) ? lines : [lines]).filter(l => l && l[0]);
    if (!list.length) return chain;
    enqueue(list, true);
    chain = chain.then(async () => {
      for (const line of list) {
        if (gen !== generation) return;
        speakingKey = line.join('|');
        for (const part of expand(line)) {
          if (gen !== generation) return;
          // 一段出错只跳过这一段；队列一旦报错，之后的声音和游戏流程会全部停住
          try { await playPart(part, gen); } catch (e) { console.error('播放失败', part, e); }
          if (part.clip) await wait(60);
        }
        speakingKey = null;
        if (gen !== generation) return;
        await wait(gap == null ? 160 : gap);
      }
    }).catch(e => { console.error('声音队列出错', e); });
    return chain;
  }
  // 点击重听：同一句正在播放时不重复排队
  function replay(text, role) {
    if (speakingKey === [text, role].join('|')) return chain;
    return say([[text, role]]);
  }
  function stopAll() {
    generation++;
    player.pause();
    if (player.onended) player.onended();
    if (synth && (synth.speaking || synth.pending)) synth.cancel();
    speakingKey = null;
    chain = Promise.resolve();
  }
  function busy() { return !!speakingKey; }

  function preload(lines) { enqueue(lines, false); }
  const wait = ms => new Promise(r => setTimeout(r, ms));

  // 首次点击时调用：让同一个播放器在用户点击里先播一次（iPhone 之后才允许自动播放），并启动音效
  function unlock() {
    ensureCtx();
    player.src = silentWav();
    const p = player.play();
    if (p && p.catch) p.catch(() => { /* 静音片段播放失败不影响后续 */ });
  }
  function setOnStuck(fn) { onStuck = fn; }
  function silentWav() {
    const n = 800, buf = new ArrayBuffer(44 + n * 2), d = new DataView(buf);
    const w = (o, s) => [...s].forEach((c, i) => d.setUint8(o + i, c.charCodeAt(0)));
    w(0, 'RIFF'); d.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
    d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
    d.setUint32(24, 16000, true); d.setUint32(28, 32000, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true);
    w(36, 'data'); d.setUint32(40, n * 2, true);
    return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  }

  // ---------- 音效 ----------
  let ctx = null;
  let sfxOn = true;
  function ensureCtx() {
    if (!ctx) { const AC = root.AudioContext || root.webkitAudioContext; if (AC) ctx = new AC(); }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freqFrom, freqTo, dur, type, vol, delay) {
    const c = ensureCtx(); if (!c || !sfxOn) return;
    const t0 = c.currentTime + (delay || 0);
    const o = c.createOscillator(); const g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freqFrom, t0);
    o.frequency.exponentialRampToValueAtTime(freqTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.06, t0 + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }
  const SFX = {
    beam() { tone(300, 1400, 0.45, 'sawtooth', 0.035); tone(600, 2000, 0.45, 'sine', 0.04); },
    sparkle() { [0, 0.08, 0.16].forEach((d, i) => tone(1200 + i * 300, 1800 + i * 300, 0.15, 'sine', 0.035, d)); },
    swipe() { tone(500, 180, 0.25, 'triangle', 0.04); },
    energy() { tone(660, 990, 0.18, 'sine', 0.05); },
    star() { [0, 0.1, 0.2].forEach((d, i) => tone([880, 1100, 1320][i], [880, 1100, 1320][i], 0.18, 'sine', 0.05, d)); },
    win() { [0, 0.15, 0.3, 0.45].forEach((d, i) => tone([523, 659, 784, 1046][i], [523, 659, 784, 1046][i], 0.25, 'triangle', 0.05, d)); },
    transform() { tone(200, 1600, 0.9, 'sine', 0.05); tone(300, 2400, 0.9, 'triangle', 0.03); },
    tap() { tone(700, 700, 0.06, 'sine', 0.03); }
  };
  function play(name) { if (SFX[name]) SFX[name](); }
  function setSfx(on) { sfxOn = !!on; }

  // ---------- 跟读识别 ----------
  const Rec = root.SpeechRecognition || root.webkitSpeechRecognition;
  function canRecognize() { return !!Rec; }
  // 结果 { texts, error }。error：no-speech 没听到声音；timeout / network / not-allowed / no-result 等表示识别服务用不了
  // （Chrome 的识别走谷歌服务器，国内网络连不上时会一直等到超时）；cancelled 是家长跳过了这题。
  let stopListen = null;
  function recognize(timeoutMs) {
    return new Promise(resolve => {
      if (!Rec) return resolve({ texts: [], error: 'unsupported' });
      let r;
      try { r = new Rec(); } catch (e) { return resolve({ texts: [], error: 'unsupported' }); }
      r.lang = 'zh-CN'; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false;
      const texts = [];
      let done = false;
      const finish = error => {
        if (done) return; done = true; clearTimeout(timer); stopListen = null;
        try { r.abort(); } catch (e) { /* 已结束 */ }
        resolve({ texts, error: texts.length ? null : error });
      };
      const timer = setTimeout(() => finish('timeout'), timeoutMs || 6000);
      stopListen = () => finish('cancelled');
      r.onresult = e => { for (const res of e.results) for (const alt of res) texts.push(alt.transcript); finish(null); };
      r.onerror = e => finish(e.error || 'error');
      r.onend = () => finish('no-result');
      try { r.start(); } catch (e) { finish('error'); }
    });
  }
  function cancelListen() { if (stopListen) stopListen(); }

  // ---------- 录音回放（识别不可用时） ----------
  let lastRecording = null;
  async function recordClip(ms) {
    if (!navigator.mediaDevices || !root.MediaRecorder) return false;
    let stream, cancelled = false;
    stopListen = () => { cancelled = true; };
    // 麦克风权限弹窗没人点时，8 秒后放弃录音，不让孩子干等；之后才拿到的麦克风立刻关掉
    const ask = navigator.mediaDevices.getUserMedia({ audio: true });
    try { stream = await Promise.race([ask, wait(8000).then(() => null)]); } catch (e) { stopListen = null; return false; }
    if (!stream || cancelled) {
      if (stream) stream.getTracks().forEach(t => t.stop());
      else ask.then(st => st.getTracks().forEach(t => t.stop()), () => {});
      stopListen = null; return false;
    }
    return new Promise(resolve => {
      const chunks = [];
      const mr = new MediaRecorder(stream);
      mr.ondataavailable = e => chunks.push(e.data);
      mr.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        stopListen = null;
        if (cancelled) return resolve(false);
        lastRecording = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType }));
        resolve(true);
      };
      stopListen = () => { cancelled = true; if (mr.state !== 'inactive') mr.stop(); };
      mr.start();
      setTimeout(() => mr.state !== 'inactive' && mr.stop(), ms || 2500);
    });
  }
  function playRecording() {
    if (!lastRecording) return Promise.resolve();
    return new Promise(resolve => { const a = new Audio(lastRecording); a.onended = resolve; a.onerror = resolve; a.play().catch(resolve); });
  }
  function canRecord() { return !!(navigator.mediaDevices && root.MediaRecorder); }

  root.PY_AUDIO = { say, replay, stopAll, busy, preload, unlock, setOnStuck, wait, play, setSfx, canRecognize, recognize, cancelListen, recordClip, playRecording, canRecord };
})(window);
