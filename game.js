'use strict';
/*
 * Pizzaiolo — 窯から飛んでくるピッツァを、お皿を滑らせてキャッチするゲーム
 * 論理座標 600 x 900（縦長）で描画し、画面に合わせて拡大縮小する。
 */
(() => {
  const W = 600, H = 900;
  const FLOOR_TOP = 270;               // ここより下がダイニング
  const PLATE_R = 46;                  // お皿の半径
  const CATCH_R = 40;                  // 中心距離がこれ以内ならキャッチ
  const PERFECT_R = 13;                // ど真ん中判定
  const CHEF = { x: 300, y: 190 };     // 投げる位置
  const TABLES = [
    { x: 135, y: 395, r: 88 }, { x: 465, y: 395, r: 88 },
    { x: 300, y: 590, r: 88 },
    { x: 135, y: 785, r: 88 }, { x: 465, y: 785, r: 88 },
  ];

  const $ = (s) => document.querySelector(s);
  const canvas = $('#game');
  const ctx = canvas.getContext('2d');
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------- 保存 ----------
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* noop */ } },
  };
  let best = store.get('pizzaiolo.best', 0);

  // ---------- サウンド ----------
  let actx = null;
  function audio() {
    if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch { actx = null; } }
    if (actx && actx.state === 'suspended') actx.resume();
    return actx;
  }
  function tone(freq, dur, type = 'sine', vol = 0.15, slide = 0) {
    const a = audio(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur);
  }
  function noise(dur, vol = 0.25, freq = 800) {
    const a = audio(); if (!a) return;
    const len = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol;
    s.buffer = buf; s.connect(f).connect(g).connect(a.destination); s.start();
  }
  const sfx = {
    throw: () => noise(0.25, 0.12, 1800),
    catch: (combo) => { const f = 520 * Math.pow(2, Math.min(combo, 12) / 12); tone(f, 0.12, 'triangle', 0.18); setTimeout(() => tone(f * 1.5, 0.14, 'triangle', 0.14), 70); },
    perfect: () => { tone(880, 0.1, 'square', 0.08); setTimeout(() => tone(1320, 0.18, 'square', 0.08), 80); },
    splat: () => { noise(0.4, 0.45, 600); tone(180, 0.5, 'sawtooth', 0.12, -120); },
    level: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.15, 'triangle', 0.12), i * 90)),
  };

  // ---------- 画面スケーリング ----------
  let scale = 1, offX = 0, offY = 0, dpr = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect(), vw = r.width || window.innerWidth, vh = r.height || window.innerHeight;
    canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
    scale = Math.min(vw / W, vh / H);
    offX = (vw - W * scale) / 2; offY = (vh - H * scale) / 2;
  }
  window.addEventListener('resize', resize);
  if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
  resize();

  // ---------- スプライト生成 ----------
  function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  const pizzaSprites = [];
  function buildPizza(variant, seed) {
    const S = 128, c = makeCanvas(S, S), g = c.getContext('2d'), R = 60;
    let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    g.translate(S / 2, S / 2);
    // 生地（コルニチョーネ）
    const crust = g.createRadialGradient(0, 0, R * 0.6, 0, 0, R);
    crust.addColorStop(0, '#e9b36a'); crust.addColorStop(0.8, '#d18b45'); crust.addColorStop(1, '#a8642c');
    g.fillStyle = crust; g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.fill();
    // 焦げ目（レオパード）
    for (let i = 0; i < 16; i++) {
      const a = rnd() * Math.PI * 2, d = R * (0.82 + rnd() * 0.13);
      g.fillStyle = `rgba(60,30,15,${0.5 + rnd() * 0.4})`;
      g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, 1.5 + rnd() * 3, 0, Math.PI * 2); g.fill();
    }
    // ソース
    if (variant !== 'bianca') {
      g.fillStyle = '#c0321f'; g.beginPath(); g.arc(0, 0, R * 0.8, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(120,20,10,.35)';
      for (let i = 0; i < 10; i++) { g.beginPath(); g.arc((rnd() - .5) * R, (rnd() - .5) * R, 4 + rnd() * 6, 0, Math.PI * 2); g.fill(); }
    } else {
      g.fillStyle = '#f4e3b8'; g.beginPath(); g.arc(0, 0, R * 0.8, 0, Math.PI * 2); g.fill();
    }
    // モッツァレラ
    const cheese = variant === 'marinara' ? 0 : variant === 'bianca' ? 10 : 7;
    for (let i = 0; i < cheese; i++) {
      const a = rnd() * Math.PI * 2, d = rnd() * R * 0.6, x = Math.cos(a) * d, y = Math.sin(a) * d;
      g.fillStyle = '#fffaf0'; g.beginPath();
      const r = 9 + rnd() * 6, n = 8;
      for (let k = 0; k <= n; k++) { const t = k / n * Math.PI * 2, rr = r * (0.8 + rnd() * 0.35); g.lineTo(x + Math.cos(t) * rr, y + Math.sin(t) * rr); }
      g.fill();
      g.fillStyle = 'rgba(220,150,60,.5)'; g.beginPath(); g.arc(x + 2, y + 2, 2.5, 0, Math.PI * 2); g.fill();
    }
    const topping = (fn, n) => { for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, d = rnd() * R * 0.62; g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(rnd() * 6.28); fn(); g.restore(); } };
    if (variant === 'margherita') topping(() => { g.fillStyle = '#2f8f3a'; g.beginPath(); g.ellipse(0, 0, 9, 5, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#1d5e25'; g.lineWidth = 1; g.beginPath(); g.moveTo(-8, 0); g.lineTo(8, 0); g.stroke(); }, 4);
    if (variant === 'diavola') topping(() => { g.fillStyle = '#a3251d'; g.beginPath(); g.arc(0, 0, 9, 0, Math.PI * 2); g.fill(); g.fillStyle = '#f0c0ae'; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc((rnd() - .5) * 10, (rnd() - .5) * 10, 1.4, 0, Math.PI * 2); g.fill(); } }, 7);
    if (variant === 'funghi') topping(() => { g.fillStyle = '#cdb597'; g.beginPath(); g.arc(0, -2, 8, Math.PI, 0); g.lineTo(3, 6); g.lineTo(-3, 6); g.closePath(); g.fill(); g.strokeStyle = '#8a7259'; g.lineWidth = 1; g.stroke(); }, 7);
    if (variant === 'marinara') topping(() => { g.fillStyle = '#f3ead2'; g.beginPath(); g.ellipse(0, 0, 4, 3, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#4f6b2a'; g.fillRect(6, 3, 2, 2); }, 12);
    if (variant === 'bianca') topping(() => { g.fillStyle = '#5c7f88'; g.beginPath(); g.arc(0, 0, 2, 0, Math.PI * 2); g.fill(); }, 14);
    return c;
  }
  ['margherita', 'diavola', 'funghi', 'marinara', 'bianca'].forEach((v, i) => pizzaSprites.push(buildPizza(v, 1234 + i * 977)));

  // 背景（床・壁・窯・テーブル）を一度だけ描く
  const bg = makeCanvas(W, H);
  (function drawBackground() {
    const g = bg.getContext('2d');
    // 床：テラコッタタイル
    const T = 60;
    for (let y = FLOOR_TOP; y < H; y += T) for (let x = 0; x < W; x += T) {
      const odd = ((x / T) + (y - FLOOR_TOP) / T) % 2;
      g.fillStyle = odd ? '#c9774a' : '#bd6a40'; g.fillRect(x, y, T, T);
      g.strokeStyle = 'rgba(90,40,20,.35)'; g.strokeRect(x + .5, y + .5, T - 1, T - 1);
    }
    // 壁：レンガ
    g.fillStyle = '#8a3a22'; g.fillRect(0, 0, W, FLOOR_TOP);
    for (let r = 0; r * 22 < FLOOR_TOP; r++) for (let c = -1; c < W / 44 + 1; c++) {
      const x = c * 44 + (r % 2 ? 22 : 0), y = r * 22;
      g.fillStyle = (r * 7 + c * 3) % 5 === 0 ? '#9b452a' : '#913f26';
      g.fillRect(x + 1, y + 1, 42, 20);
    }
    // 窯
    const ox = 300, oy = 150;
    g.fillStyle = '#5b2a1a'; g.beginPath(); g.ellipse(ox, oy + 40, 190, 150, 0, Math.PI, 0); g.fill();
    for (let i = 0; i < 9; i++) {           // ドームのレンガ目地
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2;
      g.beginPath(); g.ellipse(ox, oy + 40, 190 - i * 18, 150 - i * 14, 0, Math.PI, 0); g.stroke();
    }
    g.fillStyle = '#e0c49b'; g.fillRect(ox - 200, oy + 36, 400, 18); // 窯の台
    // 窯口
    const mouth = g.createRadialGradient(ox, oy + 30, 5, ox, oy + 30, 95);
    mouth.addColorStop(0, '#ffe08a'); mouth.addColorStop(0.35, '#ff8a1f'); mouth.addColorStop(0.75, '#7a1f08'); mouth.addColorStop(1, '#1a0904');
    g.fillStyle = mouth; g.beginPath(); g.ellipse(ox, oy + 36, 95, 70, 0, Math.PI, 0); g.fill();
    // カウンター
    g.fillStyle = '#6b4226'; g.fillRect(0, FLOOR_TOP - 34, W, 34);
    g.fillStyle = '#8b5a36'; g.fillRect(0, FLOOR_TOP - 34, W, 8);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, FLOOR_TOP, W, 10);
    // テーブル
    TABLES.forEach((t) => {
      g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(t.x + 6, t.y + 10, t.r, t.r * 0.95, 0, 0, Math.PI * 2); g.fill();
      g.save(); g.beginPath(); g.arc(t.x, t.y, t.r, 0, Math.PI * 2); g.clip();
      const cs = 16;
      for (let y = t.y - t.r; y < t.y + t.r; y += cs) for (let x = t.x - t.r; x < t.x + t.r; x += cs) {
        const k = (Math.floor((x - t.x) / cs) + Math.floor((y - t.y) / cs)) & 1;
        g.fillStyle = k ? '#d9363e' : '#fbf3e6'; g.fillRect(x, y, cs, cs);
      }
      g.restore();
      g.strokeStyle = '#a5232b'; g.lineWidth = 4; g.beginPath(); g.arc(t.x, t.y, t.r, 0, Math.PI * 2); g.stroke();
    });
  })();

  // ---------- 状態 ----------
  const plate = { x: 300, y: 690, vx: 0, vy: 0, wob: 0 };
  let state = 'title';           // title | play | paused | dying | over
  let pizzas = [], particles = [], texts = [];
  let score = 0, catches = 0, perfects = 0, combo = 0, maxCombo = 0, level = 1;
  let throwTimer = 0, time = 0, shake = 0, deathTimer = 0, lastTable = -1;
  const chef = { anim: 0, windup: 0, say: '', sayT: 0, mood: 'happy' };

  function levelParams() {
    const L = level;
    return {
      interval: Math.max(0.55, 2.0 - (L - 1) * 0.14),
      flight: Math.max(0.9, 1.75 - (L - 1) * 0.07),
      curve: L >= 3 ? Math.min(0.55, 0.15 + (L - 3) * 0.08) : 0,   // 曲がるピッツァの確率
      double: L >= 4 ? Math.min(0.45, 0.15 + (L - 4) * 0.06) : 0,  // 2枚同時の確率
      markFrom: L >= 6 ? Math.min(0.45, (L - 5) * 0.08) : 0,        // 着地マークが見え始めるタイミング
    };
  }

  function reset() {
    pizzas = []; particles = []; texts = [];
    score = 0; catches = 0; perfects = 0; combo = 0; maxCombo = 0; level = 1;
    throwTimer = 1.2; time = 0; shake = 0; lastTable = -1;
    plate.x = 300; plate.y = 690; plate.vx = plate.vy = 0;
    chef.mood = 'happy'; say('Ecco!', 1);
    updateHud();
  }

  function say(text, t = 0.9) { chef.say = text; chef.sayT = t; }

  function pickTarget() {
    let i;
    do { i = Math.floor(Math.random() * TABLES.length); } while (i === lastTable && Math.random() < 0.6);
    lastTable = i;
    const t = TABLES[i], a = rand(0, Math.PI * 2), d = Math.sqrt(Math.random()) * t.r * 0.55;
    return { x: t.x + Math.cos(a) * d, y: t.y + Math.sin(a) * d };
  }

  function launch(delay = 0) {
    const p = levelParams(), tgt = pickTarget();
    pizzas.push({
      sx: CHEF.x + rand(-20, 20), sy: CHEF.y + 10, tx: tgt.x, ty: tgt.y,
      t: -delay, dur: p.flight * rand(0.92, 1.1),
      peak: rand(230, 330),
      curve: Math.random() < p.curve ? rand(90, 150) * (Math.random() < 0.5 ? -1 : 1) : 0,
      spin: rand(4, 9) * (Math.random() < 0.5 ? -1 : 1), rot: rand(0, 6.28),
      sprite: pizzaSprites[Math.floor(Math.random() * pizzaSprites.length)],
      markFrom: p.markFrom, thrown: false,
    });
  }

  // 飛行中の位置（地面上の位置と高さ）
  function pizzaPos(p) {
    const u = clamp(p.t / p.dur, 0, 1);
    let gx = p.sx + (p.tx - p.sx) * u, gy = p.sy + (p.ty - p.sy) * u;
    if (p.curve) {
      const dx = p.tx - p.sx, dy = p.ty - p.sy, len = Math.hypot(dx, dy) || 1;
      const k = Math.sin(Math.PI * u) * p.curve;
      gx += (-dy / len) * k; gy += (dx / len) * k;
    }
    const h = 4 * p.peak * u * (1 - u) + 40 * (1 - u); // 手元の高さから放物線
    return { gx, gy, h, u };
  }

  // ---------- 入力 ----------
  const input = { down: false, px: 0, py: 0, offX: 0, offY: 0, keys: new Set() };
  function toWorld(e) { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left - offX) / scale, y: (e.clientY - r.top - offY) / scale }; }
  canvas.addEventListener('pointerdown', (e) => {
    if (state !== 'play') return;
    audio();
    canvas.setPointerCapture(e.pointerId);
    const p = toWorld(e);
    input.down = true; input.px = p.x; input.py = p.y;
    // お皿の近くを掴んだらその位置関係を保つ。遠くならそこへ滑らせる
    if (Math.hypot(p.x - plate.x, p.y - plate.y) < 110) { input.offX = plate.x - p.x; input.offY = plate.y - p.y; }
    else { input.offX = 0; input.offY = 0; }
  });
  canvas.addEventListener('pointermove', (e) => { if (!input.down) return; const p = toWorld(e); input.px = p.x; input.py = p.y; });
  const release = () => { input.down = false; };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's'].includes(k)) { input.keys.add(k); e.preventDefault(); audio(); }
    if ((k === 'p' || k === 'escape') && (state === 'play' || state === 'paused')) togglePause();
    if ((k === ' ' || k === 'enter') && (state === 'title' || state === 'over')) { e.preventDefault(); startGame(); }
  });
  window.addEventListener('keyup', (e) => input.keys.delete(e.key.toLowerCase()));

  // ---------- 更新 ----------
  function updatePlate(dt) {
    if (input.down) {
      const tx = input.px + input.offX, ty = input.py + input.offY;
      const k = 22;                                   // 追従の強さ（滑る感じを残す）
      plate.vx = (tx - plate.x) * k; plate.vy = (ty - plate.y) * k;
      const sp = Math.hypot(plate.vx, plate.vy), max = 2600;
      if (sp > max) { plate.vx *= max / sp; plate.vy *= max / sp; }
    } else {
      const ax = (input.keys.has('arrowright') || input.keys.has('d') ? 1 : 0) - (input.keys.has('arrowleft') || input.keys.has('a') ? 1 : 0);
      const ay = (input.keys.has('arrowdown') || input.keys.has('s') ? 1 : 0) - (input.keys.has('arrowup') || input.keys.has('w') ? 1 : 0);
      plate.vx += ax * 5200 * dt; plate.vy += ay * 5200 * dt;
      const f = Math.exp(-(ax || ay ? 5 : 2.6) * dt); // 手を離すとテーブルクロスの上を滑って止まる
      plate.vx *= f; plate.vy *= f;
    }
    plate.x += plate.vx * dt; plate.y += plate.vy * dt;
    const minX = PLATE_R, maxX = W - PLATE_R, minY = FLOOR_TOP + PLATE_R - 10, maxY = H - PLATE_R;
    if (plate.x < minX) { plate.x = minX; plate.vx = Math.abs(plate.vx) * 0.45; }
    if (plate.x > maxX) { plate.x = maxX; plate.vx = -Math.abs(plate.vx) * 0.45; }
    if (plate.y < minY) { plate.y = minY; plate.vy = Math.abs(plate.vy) * 0.45; }
    if (plate.y > maxY) { plate.y = maxY; plate.vy = -Math.abs(plate.vy) * 0.45; }
    plate.wob = Math.max(0, plate.wob - dt * 3);
  }

  function update(dt) {
    time += dt;
    if (chef.sayT > 0) chef.sayT -= dt;
    chef.anim = Math.max(0, chef.anim - dt * 3);
    shake = Math.max(0, shake - dt * 30);

    if (state === 'play') {
      updatePlate(dt);
      throwTimer -= dt;
      if (throwTimer <= 0) {
        const p = levelParams();
        launch(0);
        if (Math.random() < p.double) launch(rand(0.45, 0.7));
        throwTimer = p.interval * rand(0.85, 1.2);
      }
      for (const p of pizzas) {
        const wasPending = p.t < 0;
        p.t += dt; p.rot += p.spin * dt;
        if (!p.thrown && p.t >= 0) {
          p.thrown = true; chef.anim = 1; sfx.throw();
          if (wasPending || Math.random() < 0.25) say(['Ecco!', 'Pronto!', 'Vai!', 'Ancora!', 'Calda!'][Math.floor(Math.random() * 5)]);
        }
        if (p.t >= p.dur && !p.done) land(p);
        if (state !== 'play') break;
      }
      pizzas = pizzas.filter((p) => !p.done);
    } else if (state === 'dying') {
      deathTimer -= dt;
      const f = Math.exp(-4 * dt); plate.vx *= f; plate.vy *= f;
      plate.x += plate.vx * dt; plate.y += plate.vy * dt;
      if (deathTimer <= 0) gameOver();
    }

    for (const q of particles) { q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt; }
    particles = particles.filter((q) => q.life > 0);
    for (const t of texts) { t.y -= 40 * dt; t.life -= dt; }
    texts = texts.filter((t) => t.life > 0);
  }

  function land(p) {
    p.done = true;
    const d = Math.hypot(p.tx - plate.x, p.ty - plate.y);
    if (d <= CATCH_R) {
      catches++; combo++; maxCombo = Math.max(maxCombo, combo);
      const perfect = d <= PERFECT_R;
      let pts = 100 + Math.min(combo - 1, 20) * 10;
      if (perfect) { pts += 100; perfects++; sfx.perfect(); }
      score += pts;
      sfx.catch(combo);
      plate.wob = 1;
      texts.push({ x: plate.x, y: plate.y - 60, text: perfect ? `PERFETTO! +${pts}` : `+${pts}`, color: perfect ? '#ffd23f' : '#fff', life: 0.9, size: perfect ? 26 : 22 });
      if (combo > 1 && combo % 5 === 0) texts.push({ x: plate.x, y: plate.y - 92, text: `${combo} COMBO!`, color: '#7cf29a', life: 1, size: 22 });
      for (let i = 0; i < (perfect ? 18 : 8); i++) particles.push({ x: plate.x, y: plate.y, vx: rand(-220, 220), vy: rand(-320, -80), g: 600, life: rand(0.4, 0.8), color: perfect ? '#ffd23f' : '#fff3c4', r: rand(2, 4) });
      // キャッチしたピッツァはお客さんへ（少し表示して消える）
      plate.carry = { sprite: p.sprite, rot: p.rot, t: 0.45 };
      const newLevel = 1 + Math.floor(catches / 8);
      if (newLevel > level) {
        level = newLevel; sfx.level();
        texts.push({ x: W / 2, y: 330, text: `LEVEL ${level}`, color: '#ffd23f', life: 1.6, size: 40 });
        say(level >= 6 ? 'Velocissimo!' : 'Più veloce!', 1.4);
      }
      updateHud();
    } else {
      // 落下！ゲームオーバー
      combo = 0; sfx.splat(); shake = 14;
      p.splat = { x: p.tx, y: p.ty, rot: p.rot, sprite: p.sprite };
      splats.push(p.splat);
      for (let i = 0; i < 30; i++) particles.push({ x: p.tx, y: p.ty, vx: rand(-300, 300), vy: rand(-380, 40), g: 900, life: rand(0.5, 1), color: Math.random() < 0.6 ? '#c0321f' : '#fffaf0', r: rand(3, 7) });
      chef.mood = 'shock'; say('Mamma mia!', 3);
      state = 'dying'; deathTimer = 1.4; input.down = false;
    }
  }
  let splats = [];

  // ---------- 描画 ----------
  function drawChef(g) {
    const x = CHEF.x, y = CHEF.y + 40, swing = chef.anim;
    g.save(); g.translate(x, y);
    // 体
    g.fillStyle = '#fdfdfb'; g.beginPath(); g.roundRect(-34, -10, 68, 60, 18); g.fill();
    g.fillStyle = '#c8102e'; g.fillRect(-34, 8, 68, 7);           // スカーフ
    // 腕（投げモーション）
    const armA = -0.4 - swing * 1.6;
    g.save(); g.translate(26, 4); g.rotate(armA);
    g.fillStyle = '#fdfdfb'; g.beginPath(); g.roundRect(-7, -6, 14, 44, 7); g.fill();
    g.fillStyle = '#f2c79e'; g.beginPath(); g.arc(0, 42, 8, 0, Math.PI * 2); g.fill();
    g.restore();
    g.save(); g.translate(-26, 4); g.rotate(0.35);
    g.fillStyle = '#fdfdfb'; g.beginPath(); g.roundRect(-7, -6, 14, 40, 7); g.fill();
    g.fillStyle = '#f2c79e'; g.beginPath(); g.arc(0, 38, 8, 0, Math.PI * 2); g.fill();
    g.restore();
    // 顔
    g.fillStyle = '#f2c79e'; g.beginPath(); g.arc(0, -30, 24, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#3a2418';
    if (chef.mood === 'shock') {
      g.beginPath(); g.arc(-8, -34, 3.5, 0, Math.PI * 2); g.arc(8, -34, 3.5, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(0, -20, 5, 7, 0, 0, Math.PI * 2); g.fill();
    } else {
      g.lineWidth = 2.5; g.strokeStyle = '#3a2418';
      g.beginPath(); g.arc(-8, -33, 3, Math.PI, 0); g.stroke(); g.beginPath(); g.arc(8, -33, 3, Math.PI, 0); g.stroke();
    }
    // ひげ
    g.fillStyle = '#3a2418'; g.beginPath();
    g.ellipse(-8, -24, 9, 4, 0.25, 0, Math.PI * 2); g.ellipse(8, -24, 9, 4, -0.25, 0, Math.PI * 2); g.fill();
    // コック帽
    g.fillStyle = '#ffffff'; g.fillRect(-18, -60, 36, 12);
    g.beginPath(); g.arc(-12, -66, 12, 0, Math.PI * 2); g.arc(12, -66, 12, 0, Math.PI * 2); g.arc(0, -74, 14, 0, Math.PI * 2); g.fill();
    g.restore();
    // 吹き出し
    if (chef.sayT > 0 && chef.say) {
      g.save(); g.font = '800 20px "M PLUS Rounded 1c", sans-serif';
      const w = g.measureText(chef.say).width + 24, bx = x + 50, by = y - 112;
      g.fillStyle = '#fff8ec'; g.beginPath(); g.roundRect(bx, by, w, 34, 12); g.fill();
      g.beginPath(); g.moveTo(bx + 10, by + 30); g.lineTo(bx - 6, by + 46); g.lineTo(bx + 24, by + 32); g.fill();
      g.fillStyle = '#c8102e'; g.textBaseline = 'middle'; g.fillText(chef.say, bx + 12, by + 18);
      g.restore();
    }
  }

  function drawPizzaSprite(g, sprite, x, y, size, rot) {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.drawImage(sprite, -size / 2, -size / 2, size, size);
    g.restore();
  }

  function drawPlate(g) {
    const s = 1 + Math.sin(plate.wob * 12) * plate.wob * 0.06;
    g.save(); g.translate(plate.x, plate.y); g.scale(s, s);
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(4, 7, PLATE_R, PLATE_R * 0.92, 0, 0, Math.PI * 2); g.fill();
    const grd = g.createRadialGradient(-10, -12, 5, 0, 0, PLATE_R);
    grd.addColorStop(0, '#ffffff'); grd.addColorStop(1, '#dfe3e8');
    g.fillStyle = grd; g.beginPath(); g.arc(0, 0, PLATE_R, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#b9c0c8'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, PLATE_R * 0.72, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#2b5fa8'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, PLATE_R - 4, 0, Math.PI * 2); g.stroke();
    g.restore();
    if (plate.carry) {
      const c = plate.carry;
      g.save(); g.globalAlpha = clamp(c.t / 0.45, 0, 1);
      drawPizzaSprite(g, c.sprite, plate.x, plate.y, 78, c.rot);
      g.restore();
    }
  }

  function render() {
    const g = ctx;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#2a1610'; g.fillRect(0, 0, canvas.width, canvas.height);
    const sx = shake ? rand(-shake, shake) : 0, sy = shake ? rand(-shake, shake) : 0;
    g.setTransform(scale * dpr, 0, 0, scale * dpr, (offX + sx * scale) * dpr, (offY + sy * scale) * dpr);
    g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip();

    g.drawImage(bg, 0, 0);
    // 窯の炎のゆらぎ
    const flick = 0.55 + Math.sin(time * 9) * 0.15 + Math.sin(time * 23) * 0.08;
    g.fillStyle = `rgba(255,170,60,${flick * 0.35})`;
    g.beginPath(); g.ellipse(300, 186, 70, 44, 0, Math.PI, 0); g.fill();

    drawChef(g);

    // 落ちたピッツァ
    for (const s of splats) drawPizzaSprite(g, s.sprite, s.x, s.y, 96, s.rot);

    // 着地マーク・影
    for (const p of pizzas) {
      if (p.t < 0) continue;
      const { gx, gy, h, u } = pizzaPos(p);
      if (u >= p.markFrom) {
        const a = clamp((u - p.markFrom) / 0.25, 0, 1) * (0.5 + 0.5 * u);
        const pulse = 1 + Math.sin(time * 14) * 0.06;
        g.save(); g.globalAlpha = a;
        g.strokeStyle = u > 0.75 ? '#ffd23f' : '#ffffff'; g.lineWidth = 3; g.setLineDash([8, 6]);
        g.beginPath(); g.arc(p.tx, p.ty, CATCH_R * pulse, 0, Math.PI * 2); g.stroke();
        g.setLineDash([]); g.beginPath(); g.arc(p.tx, p.ty, 4, 0, Math.PI * 2); g.fillStyle = g.strokeStyle; g.fill();
        g.restore();
      }
      if (gy > FLOOR_TOP - 40) {
        const sh = clamp(1 - h / 420, 0.3, 1);
        g.fillStyle = `rgba(0,0,0,${0.12 + 0.25 * u})`;
        g.beginPath(); g.ellipse(gx, gy, 36 * sh, 30 * sh, 0, 0, Math.PI * 2); g.fill();
      }
    }

    drawPlate(g);

    // 飛んでいるピッツァ（低い順に描く）
    const flying = pizzas.filter((p) => p.t >= 0).map((p) => ({ p, ...pizzaPos(p) })).sort((a, b) => a.h - b.h);
    for (const f of flying) {
      const size = 80 * (1 + f.h / 420);
      // 湯気
      if (Math.random() < 0.3) particles.push({ x: f.gx + rand(-15, 15), y: f.gy - f.h, vx: rand(-10, 10), vy: -60, g: 0, life: 0.5, color: 'rgba(255,255,255,.5)', r: rand(3, 6) });
      g.save(); g.translate(f.gx, f.gy - f.h); g.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(f.p.rot * 0.35)));
      g.rotate(f.p.rot);
      g.drawImage(f.p.sprite, -size / 2, -size / 2, size, size);
      g.restore();
    }

    for (const q of particles) { g.globalAlpha = clamp(q.life * 2, 0, 1); g.fillStyle = q.color; g.beginPath(); g.arc(q.x, q.y, q.r, 0, Math.PI * 2); g.fill(); }
    g.globalAlpha = 1;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const t of texts) {
      g.globalAlpha = clamp(t.life * 2, 0, 1);
      g.font = `800 ${t.size}px "M PLUS Rounded 1c", sans-serif`;
      g.lineWidth = 5; g.strokeStyle = 'rgba(58,36,24,.85)'; g.strokeText(t.text, t.x, t.y);
      g.fillStyle = t.color; g.fillText(t.text, t.x, t.y);
    }
    g.globalAlpha = 1; g.textAlign = 'start';
    g.restore();
  }

  // ---------- ループ ----------
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (state !== 'paused') {
      update(dt);
      if (plate.carry) { plate.carry.t -= dt; if (plate.carry.t <= 0) plate.carry = null; }
    }
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // ---------- 画面遷移 ----------
  const show = (id, on) => $(id).classList.toggle('show', on);
  function updateHud() {
    $('#hud-score').textContent = score;
    $('#hud-level').textContent = level;
    $('#hud-best').textContent = Math.max(best, score);
  }
  function startGame() {
    audio(); reset(); splats = [];
    chef.mood = 'happy';
    state = 'play';
    ['#screen-title', '#screen-over', '#screen-pause'].forEach((id) => show(id, false));
    $('#hud').classList.remove('hidden');
  }
  function gameOver() {
    state = 'over';
    const isBest = score > best;
    if (isBest) { best = score; store.set('pizzaiolo.best', best); }
    $('#over-score').textContent = score;
    $('#over-catches').textContent = catches;
    $('#over-perfect').textContent = perfects;
    $('#over-combo').textContent = maxCombo;
    $('#over-best').textContent = isBest ? '🎉 ベストスコア更新！' : `ベストスコア：${best}`;
    updateHud();
    show('#screen-over', true);
  }
  function togglePause() {
    if (state === 'play') { state = 'paused'; input.down = false; show('#screen-pause', true); }
    else if (state === 'paused') { state = 'play'; show('#screen-pause', false); }
  }
  function toTitle() {
    state = 'title'; pizzas = []; splats = []; particles = []; texts = [];
    chef.mood = 'happy';
    ['#screen-over', '#screen-pause'].forEach((id) => show(id, false));
    $('#hud').classList.add('hidden');
    $('#title-best').textContent = best ? `ベストスコア：${best}` : '';
    show('#screen-title', true);
  }
  $('#btn-start').addEventListener('click', startGame);
  $('#btn-retry').addEventListener('click', startGame);
  $('#btn-home').addEventListener('click', toTitle);
  $('#btn-quit').addEventListener('click', toTitle);
  $('#btn-resume').addEventListener('click', togglePause);
  $('#btn-pause').addEventListener('click', togglePause);
  document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play') togglePause(); });
  $('#title-best').textContent = best ? `ベストスコア：${best}` : '';
  // テスト・デバッグ用の読み取り口
  window.__pizzaiolo = { plate, get pizzas() { return pizzas; }, get state() { return state; }, get score() { return score; }, get level() { return level; } };
})();
