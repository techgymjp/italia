'use strict';
/*
 * Pizzaiolo 3D
 * 奥の薪窯から職人さんが焼きたてピッツァを投げてくる。
 * 手前（プレイヤー目線）からお皿をフリックで投げ、テーブルの着地点に滑り込ませてキャッチする。
 * 単位はメートル。+Y が上、カメラは +Z 側から -Z（窯の方向）を見る。
 */
(() => {
  const $ = (s) => document.querySelector(s);

  // ---------- 言語（日本語 / English / Italiano） ----------
  const STR = {
    ja: {
      sub: '焼きたてピッツァが、窯から飛んでくる！',
      how1: '🔥 奥の窯から、職人さんが焼きたてピッツァを投げてきます',
      how2: '🎯 テーブルに出る着地マークと影で、落ちる場所を読もう',
      how3: '🍽 画面を上へ<b>フリック</b>してお皿を投げ、テーブルの上を滑らせて着地点へ',
      how4: '💥 1枚でも落としたら <b>ゲームオーバー</b>',
      keys: '指を動かした長さ＝距離、向き＝方向。動かしている間は、お皿が止まる位置に青い印が出ます。',
      keysKbd: 'キーボード：←→ で狙い、スペース長押しで力をためて離すと投げる',
      howtoBtn: 'あそびかた', howtoTitle: 'あそびかた', back: 'もどる',
      continueText: '広告を見ると、落としたピッツァをもう一度投げてもらえます', continueBtn: '▶ 広告を見て続ける', continueLeft: 'あと {n} 回使えます', giveUp: 'あきらめる',
      retries: 'やり直し {n} 回', shareRetry: '（やり直し {n} 回）',
      privacy: 'プライバシーポリシー', privacyUrl: 'https://techgym.jp/privacy-policy/', adSettings: '広告の設定',
      share: '結果をシェア', copy: 'コピー', copied: 'コピーしました！', copyFail: 'コピーできませんでした。この文章を選んでコピーしてください：',
      shareText: '🍕 Pizzaiolo でスコア {score}！ ピッツァを {catches} 枚キャッチ（ど真ん中 {perfects} 枚）。あなたは何枚キャッチできる？',
      getPlay: 'Google Play でダウンロード',   // @web-only
      loading: '音を準備中… {p}%', start: 'Andiamo! はじめる', resume: '再開する', toTitle: 'タイトルへ', retry: 'もう一度',
      overSub: 'ピッツァが落ちてしまった…', catches: 'キャッチ', perfects: 'ど真ん中', maxCombo: '最大コンボ',
      best: 'ベストスコア：{n}', newBest: '🎉 ベストスコア更新！', crash: 'ガシャン！', pause: '一時停止',
      bgmOn: '🎵 BGM オン', bgmOff: '🔇 BGM オフ', bgmAriaOn: 'BGMをオフにする', bgmAriaOff: 'BGMをオンにする',
      noThree: '3Dエンジンを読み込めませんでした。ページを再読み込みしてください。', noWebgl: 'この端末では3D表示（WebGL）が使えません。',
      desc: '窯から飛んでくる焼きたてピッツァを、お皿を投げて受け止める3Dゲーム',
    },
    en: {
      sub: 'Fresh pizzas are flying out of the oven!',
      how1: '🔥 The pizzaiolo tosses hot pizzas from the wood-fired oven',
      how2: '🎯 Read the landing mark and the shadow to see where each one will land',
      how3: '🍽 <b>Flick</b> up to throw a plate and slide it across the table to the landing spot',
      how4: '💥 Drop a single pizza and it’s <b>game over</b>',
      keys: 'How far you swipe sets the distance, the direction sets the aim. A blue mark shows where the plate will stop.',
      keysKbd: 'Keyboard: ← → to aim, hold Space to charge, release to throw.',
      howtoBtn: 'How to play', howtoTitle: 'How to play', back: 'Back',
      continueText: 'Watch an ad and the pizzaiolo will throw the dropped pizza again.', continueBtn: '▶ Watch an ad to continue', continueLeft: '{n} left', giveUp: 'Give up',
      retries: 'Retries: {n}', shareRetry: ' ({n} retries)',
      privacy: 'Privacy policy', privacyUrl: 'https://techgym.jp/privacy-policy-en/', adSettings: 'Ad settings',
      share: 'Share your score', copy: 'Copy', copied: 'Copied!', copyFail: 'Couldn’t copy. Select this text and copy it:',
      shareText: '🍕 I scored {score} in Pizzaiolo and caught {catches} pizzas ({perfects} perfect). How many can you catch?',
      getPlay: 'Get it on Google Play',   // @web-only
      loading: 'Preparing sound… {p}%', start: 'Andiamo! Start', resume: 'Resume', toTitle: 'Back to title', retry: 'Play again',
      overSub: 'A pizza hit the table…', catches: 'Catches', perfects: 'Perfect', maxCombo: 'Best combo',
      best: 'Best score: {n}', newBest: '🎉 New best score!', crash: 'Crash!', pause: 'Pause',
      bgmOn: '🎵 Music on', bgmOff: '🔇 Music off', bgmAriaOn: 'Turn music off', bgmAriaOff: 'Turn music on',
      noThree: 'The 3D engine didn’t load. Please reload the page.', noWebgl: 'This device can’t show 3D graphics (WebGL).',
      desc: 'A 3D game: catch fresh pizzas flying out of the oven by throwing plates.',
    },
    it: {
      sub: 'Le pizze appena sfornate volano dal forno!',
      how1: '🔥 Il pizzaiolo lancia pizze calde dal forno a legna',
      how2: '🎯 Guarda il segno e l’ombra sul tavolo per capire dove atterrerà',
      how3: '🍽 Fai uno <b>swipe</b> verso l’alto per lanciare un piatto e farlo scivolare sul tavolo fino al punto giusto',
      how4: '💥 Se ne cade anche una sola, è <b>game over</b>',
      keys: 'La lunghezza dello swipe decide la distanza, la direzione la mira. Un segno blu mostra dove si fermerà il piatto.',
      keysKbd: 'Tastiera: ← → per mirare, tieni premuto Spazio per caricare e rilascia per lanciare.',
      howtoBtn: 'Come si gioca', howtoTitle: 'Come si gioca', back: 'Indietro',
      continueText: 'Guarda una pubblicità e il pizzaiolo lancerà di nuovo la pizza caduta.', continueBtn: '▶ Guarda e continua', continueLeft: 'Ancora {n} volte', giveUp: 'Mi arrendo',
      retries: 'Riprovi: {n}', shareRetry: ' ({n} riprovi)',
      privacy: 'Privacy', privacyUrl: 'https://techgym.jp/privacy-policy-en/', adSettings: 'Impostazioni annunci',
      share: 'Condividi il punteggio', copy: 'Copia', copied: 'Copiato!', copyFail: 'Copia non riuscita. Seleziona e copia questo testo:',
      shareText: '🍕 Ho fatto {score} punti a Pizzaiolo prendendo {catches} pizze ({perfects} perfette). Quante ne prendi tu?',
      getPlay: 'Disponibile su Google Play',   // @web-only
      loading: 'Preparo l’audio… {p}%', start: 'Andiamo! Si comincia', resume: 'Riprendi', toTitle: 'Torna al menu', retry: 'Ancora una volta',
      overSub: 'Una pizza è caduta sul tavolo…', catches: 'Prese', perfects: 'Perfette', maxCombo: 'Combo massima',
      best: 'Record: {n}', newBest: '🎉 Nuovo record!', crash: 'Crac!', pause: 'Pausa',
      bgmOn: '🎵 Musica sì', bgmOff: '🔇 Musica no', bgmAriaOn: 'Disattiva la musica', bgmAriaOff: 'Attiva la musica',
      noThree: 'Impossibile caricare il motore 3D. Ricarica la pagina.', noWebgl: 'Questo dispositivo non supporta la grafica 3D (WebGL).',
      desc: 'Un gioco 3D: prendi al volo le pizze appena sfornate lanciando i piatti.',
    },
  };
  const LANGS = Object.keys(STR);
  const store0 = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  let lang = (() => {
    const h = (location.hash || '').slice(1).toLowerCase();
    if (LANGS.includes(h)) return h;
    const saved = store0('pizzaiolo.lang');
    if (LANGS.includes(saved)) return saved;
    for (const l of navigator.languages || [navigator.language || '']) { const c = String(l).slice(0, 2).toLowerCase(); if (LANGS.includes(c)) return c; }
    return 'en';
  })();
  const t = (key, vars = {}) => String(STR[lang][key] ?? STR.en[key] ?? key).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
  const onLangChange = [];
  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
    document.querySelectorAll('.lang-btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    const md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute('content', t('desc'));
    onLangChange.forEach((f) => f());
  }
  document.querySelectorAll('.lang-btn').forEach((b) => b.addEventListener('click', () => {
    lang = b.dataset.lang; try { localStorage.setItem('pizzaiolo.lang', lang); } catch { /* noop */ }
    applyLang();
  }));
  applyLang();

  const T3 = window.THREE;
  if (!T3) { $('#title-best').textContent = t('noThree'); return; }
  const V3 = T3.Vector3;

  // ---------- 定数 ----------
  const TABLE_TOP = 0.766;           // テーブルクロス上面の高さ
  const PLATE_SCALE = 1.25;
  const PLATE_R = 0.16 * PLATE_SCALE; // お皿の半径（直径40cm）
  const PIZZA_R = 0.156;             // ピッツァの半径（直径31cm、ナポリ風）
  const CATCH_R = 0.21;              // お皿の中心とピッツァの着地点がこれ以内ならキャッチ
  const PERFECT_R = 0.06;
  const GRAV = 9.8;
  const SLIDE_DECEL = 2.4;           // テーブルクロス上の減速度 m/s²
  const MAX_PLATES = 3;
  const PLATE_LOFT = 0.5;            // 投げ上げの角度（縦速度 / 水平速度）
  const PLATE_KEEP = 0.12;           // 着地後に残る水平速度の割合
  const TABLES = [                   // cx, cz, w(幅x), d(奥行z)
    { x: -0.78, z: 0.6, w: 0.95, d: 0.75 },
    { x: 0.78, z: 0.6, w: 0.95, d: 0.75 },
    { x: 0.0, z: -0.35, w: 1.1, d: 0.75 },
    { x: -0.78, z: -1.3, w: 0.95, d: 0.75 },
    { x: 0.78, z: -1.3, w: 0.95, d: 0.75 },
  ];
  const CLOTH_OVER = 0.04;           // クロスのはみ出し
  const ROOM = { x: 2.1, back: -7.0, front: 4.5, h: 3.3 };

  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // ---------- 保存 ----------
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* noop */ } },
  };
  let best = store.get('pizzaiolo3d.best', 0);

  // ---------- サウンド（効果音とBGMはすべて Web Audio で合成） ----------
  let actx = null, bus = null;
  function audio() {
    if (!actx) {
      try { actx = new (window.AudioContext || window.webkitAudioContext)(); bus = makeBus(actx, actx.destination, false); }
      catch { actx = null; }
    }
    if (actx && actx.state === 'suspended') actx.resume();
    return actx;
  }
  function makeBus(a, out, withReverb = true) {
    const master = a.createGain(); master.gain.value = 0.9;
    const comp = a.createDynamicsCompressor(); comp.threshold.value = -12; comp.ratio.value = 3;
    master.connect(comp); comp.connect(out);
    if (!withReverb) {
      const sfx = a.createGain(); sfx.connect(master);
      const music = a.createGain(); music.gain.value = 0.55; music.connect(master);
      const nlen = a.sampleRate, noise = a.createBuffer(1, nlen, a.sampleRate), nd = noise.getChannelData(0);
      for (let i = 0; i < nlen; i++) nd[i] = Math.random() * 2 - 1;
      return { master, sfx, music, noise };
    }
    // 小さな店の響き（簡易リバーブ）
    const len = Math.floor(a.sampleRate * 1.4), ir = a.createBuffer(2, len, a.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8); }
    const rev = a.createConvolver(); rev.buffer = ir;
    const revOut = a.createGain(); revOut.gain.value = 0.3; rev.connect(revOut); revOut.connect(master);
    const send = (node, amt) => { const s = a.createGain(); s.gain.value = amt; node.connect(s); s.connect(rev); };
    const sfx = a.createGain(); sfx.gain.value = 1; sfx.connect(master); send(sfx, 0.2);
    const music = a.createGain(); music.gain.value = 0.55; music.connect(master); send(music, 0.35);
    const nlen = a.sampleRate * 2, noise = a.createBuffer(1, nlen, a.sampleRate), nd = noise.getChannelData(0);
    for (let i = 0; i < nlen; i++) nd[i] = Math.random() * 2 - 1;
    return { master, sfx, music, noise };
  }
  // 基本の音源：オシレーター
  function osc(a, out, type, f, t, dur, vol, { attack = 0.004, slide = 0, detune = 0, lp = 0 } = {}) {
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = o;
    if (lp) { const fl = a.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; o.connect(fl); node = fl; }
    node.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02);
  }
  // 基本の音源：フィルタ付きノイズ（周波数スイープ可）
  function nz(a, out, buf, t, dur, vol, { type = 'bandpass', f = 1000, f2 = 0, q = 1, attack = 0.003 } = {}) {
    const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
    s.buffer = buf; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t);
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + dur + 0.02);
  }
  const bell = (a, out, f, t, dur, vol) => { osc(a, out, 'sine', f, t, dur, vol); osc(a, out, 'sine', f * 2.01, t, dur * 0.5, vol * 0.35); osc(a, out, 'sine', f * 3.02, t, dur * 0.25, vol * 0.15); };
  const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // 効果音の定義（a=AudioContext, o=出力, n=ノイズ, t=時刻）
  const SFX = {
    // お皿を投げる：ヒュッ
    plateThrow: (a, o, n, t) => { nz(a, o, n, t, 0.26, 0.5, { f: 700, f2: 3200, q: 2.5, attack: 0.07 }); nz(a, o, n, t + 0.05, 0.15, 0.15, { type: 'highpass', f: 6000 }); },
    // 職人さんがピッツァを投げる：ふわっと生地が風を切る音
    pizzaThrow: (a, o, n, t) => { osc(a, o, 'sine', 160, t, 0.09, 0.25, { slide: 0.5 }); nz(a, o, n, t + 0.03, 0.42, 0.32, { f: 350, f2: 1400, q: 1.5, attack: 0.12 }); },
    // お皿がテーブルに着地：カチャッ（磁器）
    clack: (a, o, n, t) => { [2093, 3322, 4980, 6230].forEach((f, i) => osc(a, o, 'sine', f * (0.98 + Math.random() * 0.04), t, 0.09 + i * 0.02, 0.09 / (i + 1))); nz(a, o, n, t, 0.04, 0.25, { type: 'highpass', f: 3000 }); osc(a, o, 'sine', 180, t, 0.06, 0.15); },
    // キャッチ成功：ポフッ＋上がっていくチャイム（コンボで音程が上がる）
    catch: (a, o, n, t, combo = 1) => {
      osc(a, o, 'sine', 150, t, 0.14, 0.45, { slide: 0.5 }); nz(a, o, n, t, 0.12, 0.3, { type: 'lowpass', f: 600 });
      const base = 72 + Math.min(combo - 1, 12);
      [0, 4, 7, 12].forEach((iv, i) => bell(a, o, midi(base + iv), t + 0.06 + i * 0.07, 0.5, 0.12));
    },
    // ど真ん中：キラキラ
    perfect: (a, o, n, t) => { [96, 100, 103, 108].forEach((m, i) => bell(a, o, midi(m), t + 0.3 + i * 0.05, 0.6, 0.06)); nz(a, o, n, t + 0.3, 0.5, 0.08, { type: 'highpass', f: 8000 }); },
    // 失敗：ベチャッ（生地がテーブルに落ちる）
    splat: (a, o, n, t) => { osc(a, o, 'sine', 110, t, 0.3, 0.6, { slide: 0.4 }); nz(a, o, n, t, 0.35, 0.7, { type: 'lowpass', f: 1400, f2: 180 }); nz(a, o, n, t + 0.02, 0.22, 0.35, { f: 1600, f2: 300, q: 4 }); },
    // 失敗のトロンボーン：ワワワワ〜ン
    miss: (a, o, n, t) => {
      [55, 54, 53, 52].forEach((m, i) => {
        const st = t + 0.35 + i * 0.32, dur = i === 3 ? 0.95 : 0.3;
        const s = a.createOscillator(), fl = a.createBiquadFilter(), g = a.createGain(), lfo = a.createOscillator(), lg = a.createGain();
        s.type = 'sawtooth'; s.frequency.value = midi(m);
        lfo.frequency.value = i === 3 ? 6 : 0; lg.gain.value = midi(m) * 0.025; lfo.connect(lg); lg.connect(s.frequency);
        fl.type = 'lowpass'; fl.frequency.setValueAtTime(500, st); fl.frequency.linearRampToValueAtTime(1300, st + 0.06); fl.frequency.linearRampToValueAtTime(700, st + dur);
        g.gain.setValueAtTime(0.0001, st); g.gain.linearRampToValueAtTime(0.16, st + 0.04); g.gain.setValueAtTime(0.16, st + dur - 0.06); g.gain.exponentialRampToValueAtTime(0.0001, st + dur);
        s.connect(fl); fl.connect(g); g.connect(o); s.start(st); lfo.start(st); s.stop(st + dur + 0.02); lfo.stop(st + dur + 0.02);
      });
    },
    // お皿が床で割れる：ガシャン
    crash: (a, o, n, t) => { nz(a, o, n, t, 0.45, 0.6, { type: 'highpass', f: 2500 }); for (let i = 0; i < 9; i++) osc(a, o, 'sine', 2500 + Math.random() * 5000, t + Math.random() * 0.12, 0.08 + Math.random() * 0.15, 0.06); osc(a, o, 'sine', 140, t, 0.1, 0.25, { slide: 0.6 }); },
    // レベルアップ：短いファンファーレ
    level: (a, o, n, t) => { [72, 76, 79, 84].forEach((m, i) => { osc(a, o, 'sawtooth', midi(m), t + i * 0.09, 0.22, 0.05, { lp: 2400, detune: -8 }); osc(a, o, 'sawtooth', midi(m), t + i * 0.09, 0.22, 0.05, { lp: 2400, detune: 8 }); }); },
  };
  // 効果音は読み込み時に書き出したバッファを鳴らすだけ（プレイ中に合成しないので途切れない）
  const sfxBuf = {};
  const sfx = new Proxy({}, { get: (_, name) => (arg) => {
    const a = audio(); if (!a) return;
    const buf = sfxBuf[name === 'catch' ? `catch${clamp(arg | 0 || 1, 1, 13)}` : name];
    if (buf) { const src = a.createBufferSource(); src.buffer = buf; src.connect(bus.sfx); src.start(); }
    else if (SFX[name]) SFX[name](a, bus.sfx, a.currentTime + 0.005, bus.noise, arg);   // 読み込み前の予備
  } });
  // 引数の並びを (a, o, n, t, arg) にそろえる
  Object.keys(SFX).forEach((k) => { const f = SFX[k]; SFX[k] = (a, o, t, n, arg) => f(a, o, n, t, arg); });

  // ---------- BGM：オリジナルのタランテッラ（6/8拍子） ----------
  const Music = (() => {
    const BPM = 112;                             // 付点4分音符 = 112
    const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    const hz = (n) => { const m = /^([A-G])(#|b)?(\d)$/.exec(n); return midi((+m[3] + 1) * 12 + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0)); };
    // 1小節 = 8分音符6つ。'-' は前の音を伸ばす、'.' は休符
    const A = ['E5 A5 A5 G#5 A5 B5', 'C6 B5 A5 E5 - -', 'D5 E5 F5 E5 D5 C5', 'B4 C5 D5 G#4 - -',
      'B4 D5 F5 E5 D5 B4', 'G#4 B4 E5 D5 C5 B4', 'A4 C5 E5 A5 E5 C5', 'A4 - - . . E4'];
    const B = ['G5 E5 C5 G5 E5 C5', 'E5 F5 G5 A5 G5 E5', 'F5 D5 B4 F5 D5 B4', 'D5 E5 F5 G5 F5 D5',
      'B5 A5 G5 F5 E5 D5', 'G5 F5 E5 D5 C5 B4', 'C5 E5 G5 C6 G5 E5', 'G#5 B5 E6 D6 B5 G#5'];
    const MEL = [...A, ...B].map((b) => b.split(' '));   // A → B を繰り返す（約17秒のループ）
    const CHA = ['Am', 'Am', 'E7', 'E7', 'E7', 'E7', 'Am', 'Am'], CHB = ['C', 'C', 'G7', 'G7', 'G7', 'G7', 'C', 'E7'];
    const CH = [...CHA, ...CHB];
    const CHORD = {
      Am: { bass: ['A2', 'E2'], tones: ['A3', 'C4', 'E4'] }, E7: { bass: ['E2', 'B1'], tones: ['G#3', 'D4', 'E4'] },
      C: { bass: ['C3', 'G2'], tones: ['E3', 'G3', 'C4'] }, G7: { bass: ['G2', 'D2'], tones: ['F3', 'B3', 'D4'] },
    };
    const STEPS = MEL.length * 6;
    // マンドリン：複弦のトレモロ
    function mandolin(a, o, f, t, eighths, d, vol) {
      const fl = a.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 3400; fl.Q.value = 1.5; fl.connect(o);
      const picks = eighths * 2;
      for (let k = 0; k < picks; k++) {
        const tk = t + k * d / 2, v = vol * (k === 0 ? 1 : 0.55 + 0.15 * (k % 2)) * (k === picks - 1 && picks > 2 ? 0.7 : 1);
        osc(a, fl, 'sawtooth', f, tk, 0.17, v * 0.72, { attack: 0.002, detune: k % 2 ? 6 : -6 });   // 複弦の揺らぎを交互のデチューンで
      }
    }
    // アコーディオン：ミュゼット調律（少しずらした2枚のリード）
    function accordion(a, o, freqs, t, dur, vol) {
      const fl = a.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 1700; fl.connect(o);
      const g = a.createGain(), v2 = vol * 0.6; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v2, t + 0.012); g.gain.setValueAtTime(v2, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); g.connect(fl);
      freqs.forEach((f) => [-11, 11].forEach((c) => { const s = a.createOscillator(); s.type = 'sawtooth'; s.frequency.value = f; s.detune.value = c; s.connect(g); s.start(t); s.stop(t + dur + 0.02); }));
    }
    // ウッドベース
    function bass(a, o, f, t, vol) { osc(a, o, 'triangle', f, t, 0.42, vol, { attack: 0.006 }); osc(a, o, 'sine', f, t, 0.5, vol * 0.7, { attack: 0.006 }); osc(a, o, 'sine', f * 2, t, 0.08, vol * 0.25); }
    // タンバリン
    function tamb(a, o, n, t, accent) { nz(a, o, n, t, accent ? 0.16 : 0.07, accent ? 0.22 : 0.09, { type: 'highpass', f: 7000 }); if (accent) nz(a, o, n, t, 0.25, 0.08, { f: 9500, q: 3 }); }
    function playStep(a, o, n, s, t, d) {
      const bar = Math.floor(s / 6) % MEL.length, e = s % 6, ch = CHORD[CH[bar]], note = MEL[bar][e];
      if (note !== '-' && note !== '.') { let len = 1; while (e + len < 6 && MEL[bar][e + len] === '-') len++; mandolin(a, o, hz(note), t, len, d, 0.14); }
      if (e === 0 || e === 3) bass(a, o, hz(ch.bass[e ? 1 : 0]), t, 0.3);
      else accordion(a, o, ch.tones.map(hz), t, d * 0.6, e === 1 || e === 4 ? 0.05 : 0.035);
      tamb(a, o, n, t, e === 0 || e === 3);
    }
    // 速さ違いのループ（標準・少し速い・速い）を前もって書き出しておき、継ぎ目なくループ再生する
    const TIERS = [1, 1.15, 1.3], loops = {};
    let enabled = store.get('pizzaiolo.bgm', true);
    let on = false, pending = false, tier = 1, src = null, srcGain = null, startedAt = 0, pausedFrac = 0;
    async function renderLoop(tempo) {
      const d = 60 / (BPM * 3) / tempo, L = STEPS * d, TAIL = 1.6;
      const buf = await renderOffline(L + TAIL, 24000, (oc, b) => { for (let st = 0; st < STEPS; st++) playStep(oc, b.music, b.noise, st, st * d, d); });
      // 最後の音の余韻をループの頭に重ねて、継ぎ目を消す
      const n = Math.round(L * buf.sampleRate), out = makeAudioBuffer(2, n, buf.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const src = buf.getChannelData(ch), o = out.getChannelData(ch);
        o.set(src.subarray(0, n));
        for (let k = n; k < src.length && k - n < n; k++) o[k - n] += src[k];
      }
      loops[tempo] = out;
      if (pending && tempo === tier) { pending = false; player.start(); }
    }
    const fraction = () => { if (!src) return pausedFrac; const dur = src.buffer.duration; return ((((actx.currentTime - startedAt) % dur) + dur) % dur) / dur; };
    function play(frac, fade = 0) {
      const buf = loops[tier], s0 = actx.createBufferSource(), g = actx.createGain(), off = frac * buf.duration;
      s0.buffer = buf; s0.loop = true; s0.connect(g); g.connect(bus.music);
      g.gain.setValueAtTime(fade ? 0.0001 : 1, actx.currentTime); if (fade) g.gain.exponentialRampToValueAtTime(1, actx.currentTime + fade);
      s0.start(0, off); src = s0; srcGain = g; startedAt = actx.currentTime - off;
    }
    function stopSrc(fade = 0) {
      if (!src) return;
      if (fade) { srcGain.gain.setTargetAtTime(0.0001, actx.currentTime, fade / 3); src.stop(actx.currentTime + fade); } else src.stop();
      src = null; srcGain = null;
    }
    const player = {
      get enabled() { return enabled; },
      get ready() { return !!loops[1]; },
      renderLoop,
      start() {
        if (!enabled || !audio() || on) return;   // audio() は毎回呼んで、止まっている音声を再開させる
        if (!loops[tier]) { pending = true; return; }
        on = true; play(pausedFrac);
      },
      stop() { if (on) { pausedFrac = fraction(); stopSrc(); } on = false; pending = false; },
      restart() { this.stop(); pausedFrac = 0; this.start(); },
      setTempo(x) {
        const nt = x >= 1.25 ? 1.3 : x >= 1.1 ? 1.15 : 1;
        if (nt === tier || !loops[nt]) return;           // まだ書き出し中なら今の速さのまま
        const f = fraction(); tier = nt;
        if (on) { stopSrc(0.35); play(f, 0.35); }
      },
      volume(v, time = 0.4) { if (bus) bus.music.gain.setTargetAtTime(v, actx.currentTime, time); },
      toggle() { enabled = !enabled; store.set('pizzaiolo.bgm', enabled); if (enabled) this.start(); else this.stop(); return enabled; },
      // オフライン書き出し（試聴・テスト用）
      render(seconds, sfxDemo = false) {
        const sr = 44100, oc = new OfflineAudioContext(2, sr * seconds, sr), b = makeBus(oc, oc.destination);
        const d = 60 / (BPM * 3); let t = 0.05;
        if (!sfxDemo) { for (let s = 0; t < seconds - 0.3; s++) { playStep(oc, b.music, b.noise, s % STEPS, t, d); t += d; } }
        else { [['plateThrow', 0.2], ['clack', 0.85], ['pizzaThrow', 1.7], ['catch', 2.6, 1], ['catch', 3.6, 6], ['perfect', 3.6], ['crash', 5.0], ['splat', 6.2], ['miss', 6.2], ['level', 8.8]].forEach(([k, at, arg]) => SFX[k](oc, b.sfx, at, b.noise, arg)); }
        return oc.startRendering();
      },
    };
    return player;
  })();

  // ---------- 音の事前書き出し（ゲーム開始前に済ませる） ----------
  const AUDIO_SR = 32000;
  function makeAudioBuffer(ch, len, sr) {
    try { return new AudioBuffer({ numberOfChannels: ch, length: len, sampleRate: sr }); }
    catch { return new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(ch, 1, sr).createBuffer(ch, len, sr); }
  }
  function renderOffline(seconds, sr, draw) {
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const oc = new OAC(2, Math.ceil(sr * seconds), sr), b = makeBus(oc, oc.destination, true);
    draw(oc, b);
    return oc.startRendering();
  }
  let audioReady = false;
  const onAudioProgress = [];
  async function preloadAudio() {
    const jobs = [['plateThrow', 0.7], ['pizzaThrow', 0.8], ['clack', 0.7], ['perfect', 1.7], ['splat', 1.3], ['miss', 2.8], ['crash', 1.2], ['level', 1.2]];
    for (let c = 1; c <= 13; c++) jobs.push([`catch${c}`, 1.5, 'catch', c]);
    const total = jobs.length + 8;   // BGM は重みを大きく
    let done = 0;
    const report = () => onAudioProgress.forEach((f) => f(Math.min(99, Math.round(done / total * 100))));
    try {
      report();
      await Music.renderLoop(1); done += 8; report();
      for (const [key, secs, name = key, arg] of jobs) {
        sfxBuf[key] = await renderOffline(secs, AUDIO_SR, (oc, b) => SFX[name](oc, b.sfx, 0.01, b.noise, arg));
        done++; report();
      }
    } catch (e) { /* 書き出しできない環境ではその場で合成する */ }
    audioReady = true; onAudioProgress.forEach((f) => f(100));
    // 速いテンポのBGMは裏で用意
    try { await Music.renderLoop(1.15); await Music.renderLoop(1.3); } catch { /* noop */ }
  }

  // ---------- レンダラー ----------
  // スマホ（タッチ操作の端末・アプリ）は描画を軽くする：解像度の自動調整、軽い影、照明を減らす
  const MOBILE = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform())
    || (window.matchMedia && matchMedia('(pointer: coarse)').matches);
  const canvas = $('#game');
  const fx = $('#fx'), fxc = fx.getContext('2d');
  let renderer;
  try {
    renderer = new T3.WebGLRenderer({ canvas, antialias: !MOBILE, powerPreference: 'high-performance' });
  } catch (e) {
    $('#title-best').textContent = t('noWebgl');
    return;
  }
  renderer.outputEncoding = T3.sRGBEncoding;
  renderer.toneMapping = T3.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = MOBILE ? T3.PCFShadowMap : T3.PCFSoftShadowMap;
  const maxAniso = MOBILE ? Math.min(4, renderer.capabilities.getMaxAnisotropy()) : renderer.capabilities.getMaxAnisotropy();

  const scene = new T3.Scene();
  scene.background = new T3.Color(0x120a06);
  scene.fog = new T3.Fog(0x1a0f08, 9, 18);
  const camera = new T3.PerspectiveCamera(55, 1, 0.05, 40);
  const LOOK = new V3(0, 0.78, -2.0), LOOK_TALL = new V3(0, 0.5, -1.7);

  // ---------- テクスチャ生成 ----------
  function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function tex(c, { srgb = true, repeat = null } = {}) {
    const t = new T3.CanvasTexture(c);
    if (srgb) t.encoding = T3.sRGBEncoding;
    if (repeat) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
    t.anisotropy = maxAniso;
    return t;
  }
  function blobs(g, w, h, n, colorFn, rMin, rMax, rnd = Math.random) {
    for (let i = 0; i < n; i++) {
      const x = rnd() * w, y = rnd() * h, r = rMin + rnd() * (rMax - rMin);
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const c = colorFn(rnd);
      gr.addColorStop(0, c); gr.addColorStop(1, c.replace(/[\d.]+\)$/, '0)'));
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }
  function speckle(g, w, h, n, colorFn, sMin, sMax, rnd = Math.random) {
    for (let i = 0; i < n; i++) { g.fillStyle = colorFn(rnd); const s = sMin + rnd() * (sMax - sMin); g.fillRect(rnd() * w, rnd() * h, s, s); }
  }
  // 色・凹凸・粗さを同じ形で描くためのヘルパ
  function triple(size, small, draw) {
    const c = makeCanvas(size, size), b = makeCanvas(small, small), r = makeCanvas(small, small);
    const layers = [
      { g: c.getContext('2d'), kind: 'color', k: 1 },
      { g: b.getContext('2d'), kind: 'bump', k: small / size },
      { g: r.getContext('2d'), kind: 'rough', k: small / size },
    ];
    layers.forEach((L) => { L.g.save(); L.g.scale(L.k, L.k); draw(L.g, L.kind); L.g.restore(); });
    return { map: tex(c), bump: tex(b, { srgb: false }), rough: tex(r, { srgb: false }) };
  }
  const gray = (v) => `rgb(${v},${v},${v})`;

  // テラコッタの床タイル（1枚 = 1.6m 四方）
  function floorTextures() {
    const S = 1024, n = 4, ts = S / n;
    const rnd = mulberry32(11);
    const tiles = [];
    for (let i = 0; i < n * n; i++) tiles.push({ h: 14 + rnd() * 10, s: 48 + rnd() * 14, l: 40 + rnd() * 12, rough: 150 + rnd() * 60 });
    const set = triple(S, 512, (g, kind) => {
      const R = mulberry32(99);
      g.fillStyle = kind === 'color' ? '#7d6e5d' : kind === 'bump' ? gray(40) : gray(240);
      g.fillRect(0, 0, S, S);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const t = tiles[y * n + x], gap = 7, px = x * ts + gap / 2, py = y * ts + gap / 2, w = ts - gap;
        if (kind === 'color') {
          g.fillStyle = `hsl(${t.h},${t.s}%,${t.l}%)`; g.fillRect(px, py, w, w);
          g.save(); g.beginPath(); g.rect(px, py, w, w); g.clip();
          blobs(g, S, S, 0, () => '', 1, 1);
          for (let k = 0; k < 40; k++) {
            const cx = px + R() * w, cy = py + R() * w, r = 10 + R() * 60, dark = R() < 0.5;
            const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r);
            gr.addColorStop(0, dark ? 'rgba(90,35,15,.18)' : 'rgba(255,200,150,.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
            g.fillStyle = gr; g.fillRect(cx - r, cy - r, r * 2, r * 2);
          }
          speckle(g, S, S, 0, () => '', 1, 1);
          for (let k = 0; k < 500; k++) { g.fillStyle = R() < 0.5 ? 'rgba(60,25,10,.10)' : 'rgba(255,220,190,.07)'; const s = 1 + R() * 2; g.fillRect(px + R() * w, py + R() * w, s, s); }
          const eg = g.createLinearGradient(px, py, px + w, py + w);
          eg.addColorStop(0, 'rgba(255,230,200,.08)'); eg.addColorStop(1, 'rgba(40,15,5,.12)');
          g.fillStyle = eg; g.fillRect(px, py, w, w);
          g.restore();
        } else if (kind === 'bump') {
          g.fillStyle = gray(200); g.fillRect(px, py, w, w);
          for (let k = 0; k < 40; k++) { R(); R(); R(); R(); }
          for (let k = 0; k < 500; k++) { const dark = R() < 0.5; g.fillStyle = dark ? gray(185) : gray(205); const s = 1 + R() * 2; g.fillRect(px + R() * w, py + R() * w, s, s); }
          g.strokeStyle = gray(160); g.lineWidth = 3; g.strokeRect(px + 2, py + 2, w - 4, w - 4);
        } else {
          g.fillStyle = gray(t.rough | 0); g.fillRect(px, py, w, w);
        }
      }
    });
    return set;
  }

  // レンガ（2m 四方）
  function brickTextures() {
    const S = 1024, bw = 123, bh = 33, mortar = 6;
    return triple(S, 512, (g, kind) => {
      const R = mulberry32(5);
      g.fillStyle = kind === 'color' ? '#8a7f70' : kind === 'bump' ? gray(60) : gray(245);
      g.fillRect(0, 0, S, S);
      for (let row = 0; row * bh < S; row++) for (let col = -1; col * bw < S; col++) {
        const x = col * bw + (row % 2 ? bw / 2 : 0) + mortar / 2, y = row * bh + mortar / 2, w = bw - mortar, h = bh - mortar;
        const hue = 8 + R() * 14, sat = 45 + R() * 20, lig = 26 + R() * 16, soot = R();
        if (kind === 'color') {
          g.fillStyle = `hsl(${hue},${sat}%,${lig}%)`; g.fillRect(x, y, w, h);
          for (let k = 0; k < 14; k++) { g.fillStyle = `rgba(${R() < .5 ? '30,10,5' : '255,190,150'},${0.05 + R() * 0.08})`; g.fillRect(x + R() * w, y + R() * h, 2 + R() * 10, 1 + R() * 4); }
          if (soot < 0.15) { g.fillStyle = 'rgba(20,10,5,.35)'; g.fillRect(x, y, w, h); }
        } else if (kind === 'bump') {
          g.fillStyle = gray(190 + (R() * 30 | 0)); g.fillRect(x, y, w, h);
          for (let k = 0; k < 14; k++) { R(); R(); R(); R(); R(); g.fillStyle = gray(170); g.fillRect(x + R() * w, y + R() * h, 3, 2); }
          R();
        } else {
          g.fillStyle = gray(190 + (R() * 40 | 0)); g.fillRect(x, y, w, h);
        }
      }
    });
  }

  function plasterTexture() {
    const S = 1024, c = makeCanvas(S, S), g = c.getContext('2d');
    g.fillStyle = '#cfa874'; g.fillRect(0, 0, S, S);
    blobs(g, S, S, 260, (r) => r() < 0.5 ? 'rgba(150,100,50,0.07)' : 'rgba(255,235,200,0.08)', 30, 160);
    speckle(g, S, S, 6000, (r) => r() < 0.5 ? 'rgba(120,80,40,.08)' : 'rgba(255,240,210,.08)', 1, 3);
    return tex(c, { repeat: [3, 1.5] });
  }

  function woodTexture(base = [92, 56, 32], seed = 3, planks = 6) {
    const S = 512, c = makeCanvas(S, S), g = c.getContext('2d'), R = mulberry32(seed);
    const pw = S / planks;
    for (let p = 0; p < planks; p++) {
      const v = 0.8 + R() * 0.35;
      g.fillStyle = `rgb(${base[0] * v | 0},${base[1] * v | 0},${base[2] * v | 0})`; g.fillRect(p * pw, 0, pw, S);
      for (let k = 0; k < 40; k++) {
        const x = p * pw + R() * pw, a = 0.05 + R() * 0.12;
        g.strokeStyle = `rgba(30,15,5,${a})`; g.lineWidth = 0.5 + R() * 1.5;
        g.beginPath(); g.moveTo(x, 0);
        for (let y = 0; y <= S; y += 16) g.lineTo(x + Math.sin(y * 0.02 + k) * 2 * R(), y);
        g.stroke();
      }
      g.fillStyle = 'rgba(15,8,3,.6)'; g.fillRect(p * pw, 0, 2, S);
    }
    return tex(c);
  }

  function marbleTexture() {
    const S = 1024, c = makeCanvas(S, S), g = c.getContext('2d'), R = mulberry32(8);
    g.fillStyle = '#ece6dc'; g.fillRect(0, 0, S, S);
    blobs(g, S, S, 120, (r) => r() < .5 ? 'rgba(200,190,175,.15)' : 'rgba(255,255,255,.15)', 40, 200, R);
    for (let v = 0; v < 14; v++) {
      let x = R() * S, y = R() * S, a = R() * Math.PI * 2;
      g.strokeStyle = `rgba(110,100,95,${0.15 + R() * 0.3})`; g.lineWidth = 0.6 + R() * 2.2;
      g.shadowColor = 'rgba(120,110,100,.5)'; g.shadowBlur = 6;
      g.beginPath(); g.moveTo(x, y);
      for (let s = 0; s < 60; s++) { a += (R() - 0.5) * 0.6; x += Math.cos(a) * 14; y += Math.sin(a) * 14; g.lineTo(x, y); }
      g.stroke();
    }
    return tex(c);
  }

  // ギンガムチェックのテーブルクロス（0.5m 四方）
  function clothTextures() {
    const S = 512, n = 8, cs = S / n;
    return triple(S, 256, (g, kind) => {
      if (kind === 'color') {
        g.fillStyle = '#f4efe5'; g.fillRect(0, 0, S, S);
        g.fillStyle = 'rgba(170,18,30,0.72)';
        for (let i = 0; i < n; i += 2) { g.fillRect(i * cs, 0, cs, S); g.fillRect(0, i * cs, S, cs); }
        for (let y = 0; y < S; y += 2) { g.fillStyle = `rgba(0,0,0,${0.025 + (y % 4 ? 0.02 : 0)})`; g.fillRect(0, y, S, 1); }
        for (let x = 0; x < S; x += 2) { g.fillStyle = 'rgba(255,255,255,0.03)'; g.fillRect(x, 0, 1, S); }
      } else if (kind === 'bump') {
        g.fillStyle = gray(128); g.fillRect(0, 0, S, S);
        for (let y = 0; y < S; y += 2) { g.fillStyle = gray(100); g.fillRect(0, y, S, 1); }
        for (let x = 0; x < S; x += 2) { g.fillStyle = 'rgba(160,160,160,.5)'; g.fillRect(x, 0, 1, S); }
      } else { g.fillStyle = gray(235); g.fillRect(0, 0, S, S); }
    });
  }

  // 窯のドームのモザイクタイル
  function mosaicTextures() {
    const S = 1024, ts = 28;
    return triple(S, 512, (g, kind) => {
      const R = mulberry32(21);
      g.fillStyle = kind === 'color' ? '#2b211a' : kind === 'bump' ? gray(40) : gray(240);
      g.fillRect(0, 0, S, S);
      for (let y = 0; y < S; y += ts) for (let x = 0; x < S; x += ts) {
        const band = Math.floor(y / (ts * 4)) % 3, r = R();
        let col;
        if (band === 1) col = r < 0.7 ? `hsl(${38 + R() * 8},${60 + R() * 20}%,${42 + R() * 14}%)` : `hsl(28,50%,${30 + R() * 10}%)`;
        else col = r < 0.12 ? `hsl(40,70%,${45 + R() * 12}%)` : `hsl(${8 + R() * 10},${55 + R() * 15}%,${22 + R() * 12}%)`;
        const j = 1 + R() * 1.5;
        if (kind === 'color') g.fillStyle = col;
        else if (kind === 'bump') g.fillStyle = gray(200 + (R() * 40 | 0));
        else g.fillStyle = gray(band === 1 ? 70 : 140);
        if (kind !== 'bump') R();
        g.fillRect(x + j, y + j, ts - 3, ts - 3);
      }
    });
  }

  // ---------- ピッツァのテクスチャ（ここに一番手間をかける） ----------
  // テクスチャの中心 = ピッツァの中心、半径 PR = PIZZA_R。外周 22% がコルニチョーネ（縁）。
  function pizzaTextures(variant, seed) {
    // 1024px = 直径 約31cm（1cm ≒ 32px）
    const S = 1024, C = S / 2, PR = 500, RIM = 0.79;
    const set = triple(S, 512, (g, kind) => {
      const R = mulberry32(seed);               // 形状用（全レイヤー共通の乱数列）
      const D = mulberry32(seed + 777);         // 色だけの細部用
      const isC = kind === 'color', isB = kind === 'bump';
      const at = (r, a) => [C + Math.cos(a) * r, C + Math.sin(a) * r];
      const randIn = (maxR) => { const a = R() * Math.PI * 2, r = Math.sqrt(R()) * maxR; return at(r, a); };
      const soft = (x, y, r, c0, c1 = null) => { const gg = g.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, c0); gg.addColorStop(1, c1 || c0.replace(/[\d.]+\)$/, '0)')); g.fillStyle = gg; g.fillRect(x - r, y - r, r * 2, r * 2); };
      const blobPath = (x, y, r, irr, n, rot = 0) => {
        const pts = []; for (let i = 0; i < n; i++) { const a = rot + i / n * Math.PI * 2, rr = r * (1 - irr / 2 + R() * irr); pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
        return (scale = 1) => {
          g.beginPath();
          const P = pts.map(([px, py]) => [x + (px - x) * scale, y + (py - y) * scale]);
          for (let i = 0; i <= n; i++) { const p = P[i % n], q = P[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; i ? g.quadraticCurveTo(p[0], p[1], mx, my) : g.moveTo(mx, my); }
          g.closePath();
        };
      };

      // ===== 生地 =====
      g.fillStyle = isC ? '#e3b176' : isB ? gray(120) : gray(205); g.fillRect(0, 0, S, S);
      if (isC) {
        const gr = g.createRadialGradient(C, C, PR * (RIM - 0.05), C, C, PR);
        gr.addColorStop(0, '#f0cb92'); gr.addColorStop(0.3, '#e2a865'); gr.addColorStop(0.62, '#c98840'); gr.addColorStop(0.88, '#a8652c'); gr.addColorStop(1, '#7d4520');
        g.fillStyle = gr; g.beginPath(); g.arc(C, C, PR, 0, Math.PI * 2); g.fill();
        for (let k = 0; k < 260; k++) {           // 焼きムラ
          const a = D() * Math.PI * 2, r = PR * (RIM + D() * (1 - RIM)), [x, y] = at(r, a);
          soft(x, y, 12 + D() * 45, D() < 0.6 ? `rgba(140,70,25,${0.18 + D() * 0.25})` : `rgba(255,225,170,${0.15 + D() * 0.2})`);
        }
      }
      // レオパード：縁の頂点付近に集まる、大小さまざまな焦げの気泡
      for (let k = 0; k < 75; k++) {
        const a = R() * Math.PI * 2, r = PR * (0.84 + R() * 0.12), [x, y] = at(r, a);
        const big = R() < 0.25, n = 1 + (R() * 4 | 0);
        for (let c = 0; c < n; c++) {
          const ox = x + (R() - 0.5) * 26, oy = y + (R() - 0.5) * 26, s = (big ? 7 : 2.5) + R() * (big ? 9 : 5), el = 0.55 + R() * 0.45, rot = R() * 3;
          if (isC) {
            soft(ox, oy, s * 3.2, 'rgba(110,50,15,.35)');
            g.save(); g.translate(ox, oy); g.rotate(rot); g.scale(1, el);
            const gg = g.createRadialGradient(0, 0, 0, 0, 0, s);
            gg.addColorStop(0, 'rgba(18,8,3,.95)'); gg.addColorStop(0.6, 'rgba(45,20,8,.85)'); gg.addColorStop(1, 'rgba(90,40,12,0)');
            g.fillStyle = gg; g.beginPath(); g.arc(0, 0, s, 0, Math.PI * 2); g.fill(); g.restore();
          } else {
            g.fillStyle = isB ? gray(165) : gray(240); g.beginPath(); g.ellipse(ox, oy, s * 1.4, s * 1.4 * el, rot, 0, Math.PI * 2); g.fill();
          }
        }
      }
      if (isC) for (let k = 0; k < 1400; k++) { const a = D() * Math.PI * 2, r = PR * (RIM + D() * (1 - RIM)), [x, y] = at(r, a); g.fillStyle = `rgba(255,248,232,${0.06 + D() * 0.18})`; g.fillRect(x, y, 1 + D() * 2.5, 1 + D() * 2.5); }

      // ===== ソース =====
      const bianca = variant === 'quattro';
      const sauceR = PR * RIM;
      const sauce = blobPath(C, C, sauceR * 0.985, 0.05, 48, R());
      if (isC) {
        g.save(); g.shadowColor = bianca ? 'rgba(235,215,170,.9)' : 'rgba(120,25,12,.85)'; g.shadowBlur = 22;
        g.fillStyle = bianca ? '#ecd096' : '#9c2214'; sauce(); g.fill(); g.restore();
        g.save(); sauce(); g.clip();
        if (!bianca) {
          for (let k = 0; k < 220; k++) {
            const x = C + (D() - 0.5) * sauceR * 2, y = C + (D() - 0.5) * sauceR * 2, t = D();
            soft(x, y, 8 + D() * 55, t < 0.35 ? `rgba(196,52,28,${0.25 + D() * 0.25})` : t < 0.7 ? `rgba(95,14,6,${0.2 + D() * 0.25})` : t < 0.85 ? `rgba(214,92,40,${0.2 + D() * 0.2})` : `rgba(60,8,4,${0.25})`);
          }
          for (let k = 0; k < 120; k++) {        // トマトの果肉
            const x = C + (D() - 0.5) * sauceR * 1.9, y = C + (D() - 0.5) * sauceR * 1.9, r = 3 + D() * 9;
            g.fillStyle = `rgba(${130 + D() * 60 | 0},${20 + D() * 20 | 0},10,.55)`; g.beginPath(); g.ellipse(x, y, r, r * (0.5 + D() * 0.5), D() * 3, 0, 7); g.fill();
            g.fillStyle = 'rgba(255,190,170,.25)'; g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.3, r * 0.35, r * 0.18, -0.6, 0, 7); g.fill();
          }
          const eg = g.createRadialGradient(C, C, sauceR * 0.72, C, C, sauceR);   // 縁で煮詰まった色
          eg.addColorStop(0, 'rgba(70,10,4,0)'); eg.addColorStop(1, 'rgba(70,10,4,.55)');
          g.fillStyle = eg; g.fillRect(0, 0, S, S);
        } else {
          for (let k = 0; k < 160; k++) { const x = C + (D() - 0.5) * sauceR * 2, y = C + (D() - 0.5) * sauceR * 2; soft(x, y, 15 + D() * 50, D() < 0.6 ? 'rgba(205,140,60,.35)' : 'rgba(255,245,220,.3)'); }
        }
        g.restore();
      } else {
        g.fillStyle = isB ? gray(118) : gray(bianca ? 140 : 110); sauce(); g.fill();
      }

      // ===== チーズ（溶けて広がる） =====
      function cheese(x, y, r, tint = 'mozz') {
        const path = blobPath(x, y, r, 0.38, 12, R() * 6);
        const browned = R(), spots = [];
        for (let i = 0; i < 2 + (R() * 4 | 0); i++) spots.push([x + (R() - 0.5) * r * 1.1, y + (R() - 0.5) * r * 1.1, r * (0.15 + R() * 0.25)]);
        const pal = { mozz: ['#fffef9', '#f7ecd2', 'rgba(244,176,120,.55)'], gorgo: ['#fbf7ea', '#ece1c4', 'rgba(240,215,170,.5)'], fontina: ['#fbe8ad', '#ecc36a', 'rgba(240,195,110,.5)'], parm: ['#f8e6a8', '#e2ba66', 'rgba(235,195,115,.5)'] }[tint];
        if (isC) {
          g.save(); g.fillStyle = pal[2]; g.shadowColor = pal[2]; g.shadowBlur = r * 0.5; path(1.12); g.fill(); g.restore();   // ソースに溶け込む縁
          const gr = g.createRadialGradient(x - r * 0.15, y - r * 0.2, r * 0.1, x, y, r * 1.15);
          gr.addColorStop(0, pal[0]); gr.addColorStop(0.7, pal[0]); gr.addColorStop(1, pal[1]);
          g.save(); g.shadowColor = 'rgba(255,245,220,.7)'; g.shadowBlur = r * 0.18; g.fillStyle = gr; path(); g.fill(); g.restore();
          g.save(); path(); g.clip();
          if (browned > (tint === 'mozz' ? 0.3 : 0.05)) spots.forEach(([sx, sy, sr]) => { soft(sx, sy, sr * 2.2, 'rgba(225,165,80,.55)'); soft(sx, sy, sr, 'rgba(170,100,35,.6)'); if (D() < 0.4) soft(sx + 2, sy + 1, sr * 0.35, 'rgba(90,45,15,.7)'); });
          if (tint === 'gorgo') for (let k = 0; k < 24; k++) { g.fillStyle = `rgba(${60 + D() * 30 | 0},${95 + D() * 30 | 0},${100 + D() * 20 | 0},${0.45 + D() * 0.4})`; g.beginPath(); g.ellipse(x + (D() - .5) * r * 1.5, y + (D() - .5) * r * 1.5, 1.5 + D() * 5, 1 + D() * 3, D() * 3, 0, 7); g.fill(); }
          soft(x - r * 0.25, y - r * 0.3, r * 0.5, 'rgba(255,255,255,.25)');   // とろりとした艶
          g.restore();
        } else {
          const gr = g.createRadialGradient(x, y, 0, x, y, r * 1.1);
          gr.addColorStop(0, isB ? gray(175) : gray(150)); gr.addColorStop(1, isB ? gray(135) : gray(160));
          g.fillStyle = gr; path(); g.fill();
          if (isB && browned > 0.3) spots.forEach(([sx, sy, sr]) => { soft(sx, sy, sr, 'rgba(200,200,200,.6)'); });
        }
      }

      // ===== トッピング =====
      function basil(x, y, len, rot) {
        const w = len * (0.5 + R() * 0.12), curl = (R() - 0.5) * 0.3, cook = R();
        g.save(); g.translate(x, y); g.rotate(rot);
        const leaf = () => { g.beginPath(); g.moveTo(-len / 2, 0); g.bezierCurveTo(-len * 0.25, -w * (0.85 + curl), len * 0.2, -w * 0.7, len / 2, curl * w); g.bezierCurveTo(len * 0.2, w * 0.65, -len * 0.25, w * (0.85 - curl), -len / 2, 0); g.closePath(); };
        if (isC) {
          g.save(); g.shadowColor = 'rgba(30,5,0,.45)'; g.shadowBlur = 10; g.shadowOffsetX = 3; g.shadowOffsetY = 5;
          const gr = g.createLinearGradient(0, -w / 2, 0, w / 2);
          if (cook < 0.3) { gr.addColorStop(0, '#1a4318'); gr.addColorStop(1, '#2a5e22'); } else { gr.addColorStop(0, '#22632a'); gr.addColorStop(0.5, '#2f7a2f'); gr.addColorStop(1, '#215c25'); }
          g.fillStyle = gr; leaf(); g.fill(); g.restore();
          g.save(); leaf(); g.clip();
          { const eg = g.createRadialGradient(0, 0, w * 0.25, 0, 0, len * 0.55); eg.addColorStop(0, 'rgba(0,0,0,0)'); eg.addColorStop(1, `rgba(15,30,8,${0.35 + cook * 0.4})`); g.fillStyle = eg; g.fillRect(-len, -len, len * 2, len * 2); }
          g.strokeStyle = 'rgba(150,205,120,.45)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-len / 2, 0); g.quadraticCurveTo(0, -w * 0.05, len / 2 - 6, curl * w * 0.8); g.stroke();
          g.lineWidth = 1.1; g.strokeStyle = 'rgba(140,195,110,.22)';
          for (let i = -4; i <= 4; i++) { if (!i) continue; const sx = Math.abs(i) * len * 0.09 - len * 0.18 + (i > 0 ? 0 : 0), sgn = Math.sign(i); g.beginPath(); g.moveTo(sx, 0); g.quadraticCurveTo(sx + len * 0.1, sgn * w * 0.18, sx + len * 0.16, sgn * w * 0.36); g.stroke(); }
          soft(-len * 0.1, -w * 0.2, len * 0.25, 'rgba(190,240,160,.12)');
          for (let k = 0; k < 3; k++) soft((D() - 0.5) * len * 0.6, (D() - 0.5) * w * 0.5, len * 0.12, 'rgba(10,25,5,.25)');   // しなり・焼けムラ
          g.restore();
        } else { g.fillStyle = isB ? gray(170) : gray(70); leaf(); g.fill(); }
        g.restore();
      }
      function salami(x, y, r) {
        const cup = R(), fl = [];
        for (let k = 0; k < 26; k++) { const a = R() * 7, d = Math.sqrt(R()) * r * 0.82; fl.push([Math.cos(a) * d, Math.sin(a) * d, 1.8 + R() * 3.5, R() * 3]); }
        g.save(); g.translate(x, y);
        if (isC) {
          g.save(); g.shadowColor = 'rgba(40,0,0,.5)'; g.shadowBlur = 10; g.shadowOffsetY = 4;
          const gr = g.createRadialGradient(-r * 0.2, -r * 0.2, r * 0.1, 0, 0, r);
          gr.addColorStop(0, '#b8331f'); gr.addColorStop(0.7, '#8e1d10'); gr.addColorStop(0.92, '#5a0f06'); gr.addColorStop(1, '#2e0702');
          g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore();
          fl.forEach(([fx, fy, s, rot]) => { g.fillStyle = 'rgba(248,212,192,.75)'; g.beginPath(); g.ellipse(fx, fy, s, s * 0.7, rot, 0, 7); g.fill(); });
          soft(0, 0, r * 0.9, 'rgba(255,110,40,0)', 'rgba(70,10,2,.35)');
          if (cup > 0.25) { soft(0, 0, r * 0.6, 'rgba(255,120,30,.55)'); soft(-r * 0.25, -r * 0.3, r * 0.3, 'rgba(255,255,255,.55)'); }
        } else {
          const gr = g.createRadialGradient(0, 0, 0, 0, 0, r);
          gr.addColorStop(0, isB ? gray(150) : gray(40)); gr.addColorStop(0.8, isB ? gray(170) : gray(60)); gr.addColorStop(1, isB ? gray(195) : gray(110));
          g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
        }
        g.restore();
      }
      function prosciutto(x, y, len, rot) {
        const wav = R() * 10, wid = len * (0.34 + R() * 0.1), folds = 3 + (R() * 3 | 0);
        g.save(); g.translate(x, y); g.rotate(rot);
        const edge = (t, side) => Math.sin(t * 5 + wav) * wid * 0.32 + side * wid / 2 * (0.75 + 0.25 * Math.sin(t * 9 + wav));
        const ribbon = () => { g.beginPath(); const n = 28; for (let i = 0; i <= n; i++) { const t = i / n; i ? g.lineTo((t - 0.5) * len, edge(t, -1)) : g.moveTo((t - 0.5) * len, edge(t, -1)); } for (let i = n; i >= 0; i--) { const t = i / n; g.lineTo((t - 0.5) * len, edge(t, 1)); } g.closePath(); };
        if (isC) {
          g.save(); g.shadowColor = 'rgba(60,10,10,.4)'; g.shadowBlur = 10; g.shadowOffsetY = 4;
          const gr = g.createLinearGradient(0, -wid / 2, 0, wid / 2); gr.addColorStop(0, '#e07f85'); gr.addColorStop(0.55, '#c95a64'); gr.addColorStop(1, '#ad424d');
          g.fillStyle = gr; ribbon(); g.fill(); g.restore();
          g.save(); ribbon(); g.clip();
          g.strokeStyle = 'rgba(255,238,232,.85)'; g.lineWidth = wid * 0.16; g.beginPath(); for (let i = 0; i <= 28; i++) { const t = i / 28; const yy = edge(t, 1) - wid * 0.08; i ? g.lineTo((t - 0.5) * len, yy) : g.moveTo((t - 0.5) * len, yy); } g.stroke();
          for (let k = 0; k < folds; k++) { const fx = (k + 0.5) / folds * len - len / 2 + (D() - .5) * 20; const fg = g.createLinearGradient(fx - 18, 0, fx + 18, 0); fg.addColorStop(0, 'rgba(90,10,20,0)'); fg.addColorStop(0.5, 'rgba(90,10,20,.35)'); fg.addColorStop(0.62, 'rgba(255,220,220,.35)'); fg.addColorStop(1, 'rgba(255,220,220,0)'); g.fillStyle = fg; g.fillRect(fx - 18, -wid, 36, wid * 2); }
          for (let k = 0; k < 10; k++) { g.strokeStyle = 'rgba(255,225,220,.3)'; g.lineWidth = 1 + D() * 2; g.beginPath(); const sx = (D() - .5) * len; g.moveTo(sx, -wid); g.quadraticCurveTo(sx + 10, 0, sx + (D() - .5) * 14, wid); g.stroke(); }
          g.restore();
        } else { for (let k = 0; k < folds; k++) R(); g.fillStyle = isB ? gray(170) : gray(90); ribbon(); g.fill(); }
        g.restore();
      }
      function rucola(x, y, len, rot) {
        const w = len * (0.22 + R() * 0.06), shade = R(), lobes = 3 + (R() * 2 | 0), bend = (R() - 0.5) * 0.5;
        g.save(); g.translate(x, y); g.rotate(rot);
        const shape = () => {
          g.beginPath(); g.moveTo(-len / 2, 0);
          for (let i = 0; i < lobes; i++) { const t0 = i / lobes, t1 = (i + 1) / lobes, x0 = -len / 2 + t0 * len, x1 = -len / 2 + t1 * len, ww = w * (0.55 + 0.45 * Math.sin(Math.PI * (t0 + t1) / 2)); g.bezierCurveTo(x0 + (x1 - x0) * 0.2, -ww * 1.3 + bend * 20, x1 - (x1 - x0) * 0.1, -ww * 1.2 + bend * 20, x1, -ww * 0.3 + bend * 10); }
          for (let i = lobes - 1; i >= 0; i--) { const t0 = i / lobes, t1 = (i + 1) / lobes, x0 = -len / 2 + t0 * len, x1 = -len / 2 + t1 * len, ww = w * (0.55 + 0.45 * Math.sin(Math.PI * (t0 + t1) / 2)); g.bezierCurveTo(x1 - (x1 - x0) * 0.1, ww * 1.2 + bend * 20, x0 + (x1 - x0) * 0.2, ww * 1.3 + bend * 20, x0, ww * 0.3 * (i ? 1 : 0)); }
          g.closePath();
        };
        if (isC) {
          g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 9; g.shadowOffsetX = 2; g.shadowOffsetY = 5;
          const gr = g.createLinearGradient(0, -w, 0, w); const base = shade < 0.4 ? ['#2c6420', '#3c7c2a'] : shade < 0.75 ? ['#367a28', '#4b9236'] : ['#2a5a1f', '#356d27'];
          gr.addColorStop(0, base[0]); gr.addColorStop(1, base[1]); g.fillStyle = gr; shape(); g.fill(); g.restore();
          g.strokeStyle = 'rgba(190,230,160,.55)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-len / 2 - 22, bend * 6); g.quadraticCurveTo(0, bend * 18, len / 2 - 8, bend * 10); g.stroke();
        } else { g.fillStyle = isB ? gray(180) : gray(120); shape(); g.fill(); }
        g.restore();
      }
      function shaving(x, y, len, rot) {
        const w = len * (0.3 + R() * 0.2), sk = (R() - 0.5) * 0.4;
        g.save(); g.translate(x, y); g.rotate(rot);
        const sh = () => { g.beginPath(); g.moveTo(-len / 2, -w / 2); g.lineTo(len / 2, -w * (0.3 + sk)); g.lineTo(len / 2 - 5, w / 2); g.lineTo(-len / 2 + 4, w * (0.35 - sk)); g.closePath(); };
        if (isC) { g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 5; g.shadowOffsetY = 3; g.fillStyle = 'rgba(247,231,168,.97)'; sh(); g.fill(); g.restore(); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(-len / 2 + 5, -w / 4, len * 0.6, 2); g.fillStyle = 'rgba(200,160,80,.35)'; g.fillRect(-len / 2 + 6, w * 0.15, len * 0.7, 2); }
        else { g.fillStyle = isB ? gray(200) : gray(130); sh(); g.fill(); }
        g.restore();
      }
      function oil(n, color) {
        for (let i = 0; i < n; i++) {
          let [x, y] = randIn(sauceR * 0.8), a = R() * 7; const lw = 3 + R() * 4;
          g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = lw;
          g.strokeStyle = isC ? color : isB ? gray(130) : gray(25);
          g.beginPath(); g.moveTo(x, y);
          for (let s = 0; s < 9; s++) { a += (R() - 0.5) * 1.1; x += Math.cos(a) * 20; y += Math.sin(a) * 20; g.lineTo(x, y); }
          g.stroke();
        }
      }
      function scatter(n, maxR, minDist, fn) {
        const placed = [];
        for (let i = 0, tries = 0; i < n && tries < n * 40; tries++) {
          const [x, y] = randIn(maxR);
          if (placed.some(([px, py]) => Math.hypot(px - x, py - y) < minDist)) continue;
          placed.push([x, y]); fn(x, y, i); i++;
        }
      }

      if (variant === 'margherita') {
        scatter(7, sauceR * 0.72, 150, (x, y) => cheese(x, y, 88 + R() * 32));
        oil(4, 'rgba(225,175,40,.28)');
        scatter(4, sauceR * 0.62, 210, (x, y) => basil(x, y, 185 + R() * 50, R() * 7));
      } else if (variant === 'diavola') {
        scatter(6, sauceR * 0.72, 150, (x, y) => cheese(x, y, 80 + R() * 28));
        scatter(9, sauceR * 0.8, 125, (x, y) => salami(x, y, 58 + R() * 8));
        oil(5, 'rgba(240,95,25,.35)');
        if (isC) for (let k = 0; k < 90; k++) { const x = C + (D() - .5) * sauceR * 1.7, y = C + (D() - .5) * sauceR * 1.7; if (Math.hypot(x - C, y - C) > sauceR * 0.9) continue; g.fillStyle = D() < 0.5 ? '#d8261a' : '#7a160a'; g.beginPath(); g.ellipse(x, y, 2 + D() * 3, 1.5 + D() * 2, D() * 3, 0, 7); g.fill(); }
        scatter(3, sauceR * 0.55, 220, (x, y) => basil(x, y, 165 + R() * 30, R() * 7));
      } else if (variant === 'crudo') {
        scatter(6, sauceR * 0.72, 150, (x, y) => cheese(x, y, 80 + R() * 28));
        scatter(5, sauceR * 0.6, 190, (x, y) => prosciutto(x, y, 290 + R() * 60, R() * 7));
        scatter(9, sauceR * 0.68, 120, (x, y) => rucola(x, y, 190 + R() * 60, R() * 7));
        scatter(10, sauceR * 0.66, 85, (x, y) => shaving(x, y, 70 + R() * 30, R() * 7));
        oil(3, 'rgba(225,175,40,.25)');
      } else if (variant === 'quattro') {
        const tints = ['mozz', 'gorgo', 'fontina', 'parm'];
        scatter(11, sauceR * 0.78, 125, (x, y, i) => cheese(x, y, 75 + R() * 30, tints[i % 4]));
        oil(4, 'rgba(225,175,40,.3)');
        if (isC) for (let k = 0; k < 160; k++) { const x = C + (D() - .5) * sauceR * 1.7, y = C + (D() - .5) * sauceR * 1.7; g.fillStyle = 'rgba(35,25,15,.65)'; g.fillRect(x, y, 1.5 + D() * 1.5, 1.5 + D() * 1.5); }
        scatter(3, sauceR * 0.55, 220, (x, y) => basil(x, y, 150 + R() * 30, R() * 7));
      }
    });
    blurTexture(set.bump, 6); blurTexture(set.bump, 3); blurTexture(set.rough, 3);
    return set;
  }
  // 凹凸・粗さマップをなめらかにする（縮小→拡大）
  function blurTexture(t, factor) {
    const c = t.image, w = c.width, h = c.height, tmp = makeCanvas(Math.max(1, w / factor | 0), Math.max(1, h / factor | 0));
    const tg = tmp.getContext('2d'); tg.imageSmoothingQuality = 'high'; tg.drawImage(c, 0, 0, tmp.width, tmp.height);
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.globalAlpha = 0.75; g.drawImage(tmp, 0, 0, w, h); g.globalAlpha = 1;
    t.needsUpdate = true;
  }

  function undersideTexture() {
    const S = 512, c = makeCanvas(S, S), g = c.getContext('2d'), C = S / 2, R = mulberry32(42);
    const gr = g.createRadialGradient(C, C, 0, C, C, C);
    gr.addColorStop(0, '#d9a764'); gr.addColorStop(0.8, '#c48a4a'); gr.addColorStop(1, '#9a5f2c');
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
    for (let k = 0; k < 160; k++) { const x = R() * S, y = R() * S, s = 2 + Math.pow(R(), 2) * 14; const gg = g.createRadialGradient(x, y, 0, x, y, s); gg.addColorStop(0, 'rgba(30,14,5,.9)'); gg.addColorStop(1, 'rgba(60,30,10,0)'); g.fillStyle = gg; g.fillRect(x - s, y - s, s * 2, s * 2); }
    for (let k = 0; k < 2500; k++) { g.fillStyle = `rgba(255,248,230,${0.1 + R() * 0.35})`; g.fillRect(R() * S, R() * S, 1 + R() * 2, 1 + R() * 2); }
    return tex(c);
  }

  function softTexture(inner, outer, size = 128) {
    const c = makeCanvas(size, size), g = c.getContext('2d'), C = size / 2;
    const gr = g.createRadialGradient(C, C, 0, C, C, C);
    gr.addColorStop(0, inner); gr.addColorStop(1, outer);
    g.fillStyle = gr; g.fillRect(0, 0, size, size);
    return tex(c);
  }
  function flameTexture() {
    const S = 128, c = makeCanvas(S, S * 2), g = c.getContext('2d');
    const gr = g.createRadialGradient(S / 2, S * 1.45, 4, S / 2, S * 1.2, S * 0.9);
    gr.addColorStop(0, 'rgba(255,250,210,1)'); gr.addColorStop(0.25, 'rgba(255,200,80,.95)'); gr.addColorStop(0.55, 'rgba(255,110,20,.6)'); gr.addColorStop(1, 'rgba(160,30,0,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(S / 2, 0); g.bezierCurveTo(S * 0.95, S * 0.9, S, S * 1.7, S / 2, S * 2); g.bezierCurveTo(0, S * 1.7, S * 0.05, S * 0.9, S / 2, 0); g.fill();
    return tex(c);
  }
  function ringTexture() {
    const S = 256, c = makeCanvas(S, S), g = c.getContext('2d'), C = S / 2;
    g.strokeStyle = '#fff'; g.lineWidth = 10; g.setLineDash([22, 14]);
    g.beginPath(); g.arc(C, C, C - 10, 0, Math.PI * 2); g.stroke();
    g.setLineDash([]); g.fillStyle = '#fff'; g.beginPath(); g.arc(C, C, 9, 0, 7); g.fill();
    g.lineWidth = 3; g.globalAlpha = 0.5; g.beginPath(); g.arc(C, C, C * 0.45, 0, 7); g.stroke();
    return tex(c);
  }
  function splatTexture() {
    const S = 256, c = makeCanvas(S, S), g = c.getContext('2d'), R = mulberry32(77);
    g.fillStyle = 'rgba(150,25,12,.9)';
    for (let k = 0; k < 18; k++) { const a = R() * 7, d = R() * 90, r = 8 + R() * 30; g.beginPath(); g.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, r, 0, 7); g.fill(); }
    for (let k = 0; k < 14; k++) { const a = R() * 7, d = 90 + R() * 30; g.beginPath(); g.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 3 + R() * 6, 0, 7); g.fill(); }
    return tex(c);
  }
  function paintingTexture() {
    const W = 512, H = 384, c = makeCanvas(W, H), g = c.getContext('2d');
    const sky = g.createLinearGradient(0, 0, 0, H * 0.6); sky.addColorStop(0, '#6f9cc4'); sky.addColorStop(1, '#f2c48d');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.fillStyle = '#5e5168'; g.beginPath(); g.moveTo(40, H * 0.62); g.lineTo(210, H * 0.26); g.lineTo(250, H * 0.3); g.lineTo(290, H * 0.24); g.lineTo(470, H * 0.62); g.fill();
    g.fillStyle = 'rgba(230,230,240,.6)'; g.beginPath(); g.ellipse(250, H * 0.17, 40, 18, 0.3, 0, 7); g.fill();
    const sea = g.createLinearGradient(0, H * 0.6, 0, H); sea.addColorStop(0, '#3d6f99'); sea.addColorStop(1, '#1e3d5a');
    g.fillStyle = sea; g.fillRect(0, H * 0.6, W, H * 0.4);
    g.fillStyle = 'rgba(255,230,190,.35)'; for (let i = 0; i < 40; i++) g.fillRect(Math.random() * W, H * 0.62 + Math.random() * H * 0.35, 20 + Math.random() * 40, 2);
    const R = mulberry32(4); for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${R() < .5 ? '0,0,0' : '255,255,255'},.05)`; g.fillRect(R() * W, R() * H, 3, 1); }
    return tex(c);
  }
  function signTexture() {
    const W = 1024, H = 256, c = makeCanvas(W, H), g = c.getContext('2d');
    const wood = g.createLinearGradient(0, 0, 0, H); wood.addColorStop(0, '#4a2a16'); wood.addColorStop(1, '#2e180b');
    g.fillStyle = wood; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(0,0,0,${Math.random() * 0.2})`; g.beginPath(); const y = Math.random() * H; g.moveTo(0, y); g.bezierCurveTo(W / 3, y + 6, W * 2 / 3, y - 6, W, y); g.stroke(); }
    g.strokeStyle = '#c9a24a'; g.lineWidth = 8; g.strokeRect(14, 14, W - 28, H - 28);
    g.font = 'italic 700 150px "Playball", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#f1d38a'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 8; g.fillText('Pizzeria', W / 2, H / 2 + 6);
    return tex(c);
  }

  // ---------- 環境マップ（光沢の映り込み用） ----------
  (function buildEnv() {
    const pm = new T3.PMREMGenerator(renderer);
    const env = new T3.Scene();
    const room = new T3.Mesh(new T3.BoxGeometry(10, 5, 14), new T3.MeshBasicMaterial({ color: 0x3a2518, side: T3.BackSide }));
    env.add(room);
    const panel = (w, h, color, x, y, z, ry = 0, rx = 0) => { const m = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshBasicMaterial({ color, side: T3.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); env.add(m); };
    panel(3, 1.2, 0xffc78a, 0, 2.4, 0, 0, Math.PI / 2);      // 天井の照明
    panel(2, 1, 0xff7a30, 0, 1.0, -6.5);                     // 窯の炎
    panel(1.5, 2, 0xfff0dc, -4.9, 1.8, 0, Math.PI / 2);      // 窓
    scene.environment = pm.fromScene(env, 0.04).texture;
    pm.dispose();
  })();

  // ---------- 素材 ----------
  const std = (o) => new T3.MeshStandardMaterial(o);
  const floorT = floorTextures();
  [floorT.map, floorT.bump, floorT.rough].forEach((t) => { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(ROOM.x * 2 / 1.6, (ROOM.front - ROOM.back) / 1.6); });
  const brickT = brickTextures();
  const clothT = clothTextures();
  [clothT.map, clothT.bump, clothT.rough].forEach((t) => { t.wrapS = t.wrapT = T3.RepeatWrapping; });
  const mosaicT = mosaicTextures();
  [mosaicT.map, mosaicT.bump, mosaicT.rough].forEach((t) => { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(2.5, 1.2); });
  const M = {
    floor: std({ map: floorT.map, bumpMap: floorT.bump, bumpScale: 0.25, roughnessMap: floorT.rough, roughness: 1, envMapIntensity: 0.6 }),
    plaster: std({ map: plasterTexture(), roughness: 0.95, envMapIntensity: 0.4 }),
    woodDark: std({ map: woodTexture([70, 40, 22], 3), roughness: 0.6, envMapIntensity: 0.7 }),
    woodMid: std({ map: woodTexture([110, 68, 38], 9, 8), roughness: 0.55, envMapIntensity: 0.7 }),
    marble: std({ map: marbleTexture(), roughness: 0.18, envMapIntensity: 1.0 }),
    iron: std({ color: 0x1c1c1c, roughness: 0.45, metalness: 0.7 }),
    copper: std({ color: 0xb06a3a, roughness: 0.35, metalness: 0.9 }),
    mosaic: std({ map: mosaicT.map, bumpMap: mosaicT.bump, bumpScale: 0.8, roughnessMap: mosaicT.rough, roughness: 1, metalness: 0.25, envMapIntensity: 1.2 }),
    soot: std({ color: 0x0b0604, roughness: 1 }),
    porcelain: new T3.MeshPhysicalMaterial({ color: 0xfbfbf8, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.1, side: T3.DoubleSide }),
    plateRim: std({ color: 0x1f3f7a, roughness: 0.2 }),
    jacket: std({ color: 0xf6f4ef, roughness: 0.85 }),
    skin: std({ color: 0xd99f7a, roughness: 0.55 }),
    hair: std({ color: 0x2a1a10, roughness: 0.7 }),
    scarf: std({ color: 0xb3121f, roughness: 0.7 }),
    pants: std({ color: 0x2b2b30, roughness: 0.8 }),
    eyeWhite: std({ color: 0xf4f1ea, roughness: 0.2 }),
    eyeDark: std({ color: 0x1a120c, roughness: 0.15 }),
    bark: std({ color: 0x4a3322, roughness: 0.95 }),
    logEnd: std({ color: 0xc8a477, roughness: 0.9 }),
    glass: std({ color: 0x1e3b22, roughness: 0.08, metalness: 0.2, envMapIntensity: 1.5 }),
    label: std({ color: 0xe9dfc8, roughness: 0.8 }),
    pot: std({ color: 0xa8552e, roughness: 0.85 }),
    leaf: std({ color: 0x2f7a2a, roughness: 0.5 }),
    lampShade: std({ color: 0x2a3b2f, roughness: 0.4, metalness: 0.6, side: T3.DoubleSide }),
    bulb: new T3.MeshBasicMaterial({ color: 0xffe2a8 }),
    frame: std({ color: 0x6b4a1e, roughness: 0.4, metalness: 0.5 }),
  };
  const clothMat = (w, d) => {
    const m = std({ map: clothT.map.clone(), bumpMap: clothT.bump.clone(), bumpScale: 0.3, roughnessMap: clothT.rough, roughness: 1, envMapIntensity: 0.5 });
    [m.map, m.bumpMap].forEach((t) => { t.needsUpdate = true; t.repeat.set(w / 0.5, d / 0.5); });
    return m;
  };

  // ---------- シーン構築 ----------
  const shadowy = (m, cast = true, recv = true) => { m.castShadow = cast; m.receiveShadow = recv; return m; };
  const box = (w, h, d, mat, x, y, z) => { const m = shadowy(new T3.Mesh(new T3.BoxGeometry(w, h, d), mat)); m.position.set(x, y, z); scene.add(m); return m; };
  const cyl = (rt, rb, h, mat, seg = 24) => shadowy(new T3.Mesh(new T3.CylinderGeometry(rt, rb, h, seg), mat));

  // 部屋
  const floor = shadowy(new T3.Mesh(new T3.PlaneGeometry(ROOM.x * 2, ROOM.front - ROOM.back), M.floor), false, true);
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, (ROOM.front + ROOM.back) / 2); scene.add(floor);
  const backWall = new T3.Mesh(new T3.PlaneGeometry(ROOM.x * 2, ROOM.h), std({ color: 0x7d6a60, map: brickT.map, bumpMap: brickT.bump, bumpScale: 1.2, roughnessMap: brickT.rough, roughness: 1, envMapIntensity: 0.4 }));
  [brickT.map, brickT.bump, brickT.rough].forEach((t) => { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(ROOM.x, ROOM.h / 2); });
  backWall.position.set(0, ROOM.h / 2, ROOM.back); backWall.receiveShadow = true; scene.add(backWall);
  [-1, 1].forEach((s) => {
    const wall = new T3.Mesh(new T3.PlaneGeometry(ROOM.front - ROOM.back, ROOM.h), M.plaster);
    wall.rotation.y = -s * Math.PI / 2; wall.position.set(s * ROOM.x, ROOM.h / 2, (ROOM.front + ROOM.back) / 2); wall.receiveShadow = true; scene.add(wall);
    const wain = box(0.04, 1.0, ROOM.front - ROOM.back, M.woodDark, s * (ROOM.x - 0.02), 0.5, (ROOM.front + ROOM.back) / 2);
    wain.castShadow = false;
    box(0.06, 0.05, ROOM.front - ROOM.back, M.woodMid, s * (ROOM.x - 0.03), 1.02, (ROOM.front + ROOM.back) / 2).castShadow = false;
  });
  // 天井と梁
  const ceil = new T3.Mesh(new T3.PlaneGeometry(ROOM.x * 2, ROOM.front - ROOM.back), M.woodDark);
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, ROOM.h, (ROOM.front + ROOM.back) / 2); scene.add(ceil);
  for (let z = ROOM.back + 1; z < ROOM.front; z += 1.6) box(ROOM.x * 2, 0.18, 0.16, M.woodMid, 0, ROOM.h - 0.09, z).castShadow = false;

  // 窯（ナポリ風、モザイクのドーム）
  const oven = new T3.Group(); oven.position.set(-0.25, 0, -6.25); scene.add(oven);
  const brickMat = backWall.material;
  const ob = shadowy(new T3.Mesh(new T3.BoxGeometry(2.3, 1.0, 1.7), brickMat)); ob.position.set(0, 0.5, 0); oven.add(ob);
  const ledge = shadowy(new T3.Mesh(new T3.BoxGeometry(2.4, 0.07, 0.3), M.marble)); ledge.position.set(0, 1.035, 0.82); oven.add(ledge);
  const dome = shadowy(new T3.Mesh(new T3.SphereGeometry(1, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2), M.mosaic)); dome.scale.set(1.12, 1.0, 0.82); dome.position.set(0, 1.0, -0.05); oven.add(dome);
  // 窯口のアーチ
  const archOuter = new T3.Shape(); archOuter.moveTo(-0.5, 0); archOuter.lineTo(-0.5, 0.36); archOuter.absarc(0, 0.36, 0.5, Math.PI, 0, true); archOuter.lineTo(0.5, 0); archOuter.lineTo(-0.5, 0);
  const archHole = new T3.Path(); archHole.moveTo(-0.33, 0); archHole.lineTo(-0.33, 0.2); archHole.absarc(0, 0.2, 0.33, Math.PI, 0, true); archHole.lineTo(0.33, 0); archHole.lineTo(-0.33, 0);
  archOuter.holes.push(archHole);
  const arch = shadowy(new T3.Mesh(new T3.ExtrudeGeometry(archOuter, { depth: 0.5, bevelEnabled: false }), std({ color: 0x8b3a22, roughness: 0.9 })));
  arch.position.set(0, 1.0, 0.45); oven.add(arch);
  // 窯の中
  const holeShape = new T3.Shape(); holeShape.moveTo(-0.33, 0); holeShape.lineTo(-0.33, 0.2); holeShape.absarc(0, 0.2, 0.33, Math.PI, 0, true); holeShape.lineTo(0.33, 0);
  const inner = new T3.Mesh(new T3.ShapeGeometry(holeShape), new T3.MeshBasicMaterial({ map: softTexture('rgba(255,140,40,1)', 'rgba(40,8,2,1)', 128) }));
  inner.position.set(0, 1.0, 0.5); oven.add(inner);
  const flameTex = flameTexture(), flames = [];
  for (let i = 0; i < 9; i++) {
    const sp = new T3.Sprite(new T3.SpriteMaterial({ map: flameTex, color: 0xffffff, blending: T3.AdditiveBlending, transparent: true, depthWrite: false }));
    sp.userData = { x: -0.22 + (i / 8) * 0.44 + rand(-0.03, 0.03), ph: rand(0, 6), sp: rand(5, 9), s: rand(0.12, 0.2) };
    sp.position.set(sp.userData.x, 1.08, 0.55); oven.add(sp); flames.push(sp);
  }
  const embers = new T3.Sprite(new T3.SpriteMaterial({ map: softTexture('rgba(255,180,60,1)', 'rgba(255,80,0,0)'), blending: T3.AdditiveBlending, transparent: true, depthWrite: false }));
  embers.scale.set(0.9, 0.35, 1); embers.position.set(0, 1.04, 0.6); oven.add(embers);
  const chimney = cyl(0.13, 0.15, 1.4, M.copper); chimney.position.set(0, 2.6, -0.3); oven.add(chimney);
  const sign = new T3.Mesh(new T3.PlaneGeometry(1.4, 0.35), std({ map: signTexture(), roughness: 0.5 })); sign.position.set(1.05, 2.3, ROOM.back + 0.02); scene.add(sign);   // 煙突に隠れないよう右側に
  // 薪の山
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) {
    const log = shadowy(new T3.Mesh(new T3.CylinderGeometry(0.07, 0.07, 0.5, 12), [M.bark, M.logEnd, M.logEnd]));
    log.rotation.x = Math.PI / 2; log.position.set(1.15 + i * 0.15 + r * 0.075, 0.07 + r * 0.125, -6.25 + rand(-0.03, 0.03)); scene.add(log);
  }
  // ピールを壁に立てかける
  const peel = new T3.Group(); peel.position.set(-1.75, 0, -6.75); peel.rotation.z = 0.12; scene.add(peel);
  const peelHandle = cyl(0.018, 0.018, 1.6, M.woodMid, 10); peelHandle.position.y = 0.8; peel.add(peelHandle);
  const peelHead = shadowy(new T3.Mesh(new T3.CylinderGeometry(0.2, 0.2, 0.01, 32), std({ color: 0x9aa0a6, metalness: 0.9, roughness: 0.3 }))); peelHead.rotation.x = Math.PI / 2; peelHead.position.y = 1.75; peel.add(peelHead);

  // 職人のカウンター（大理石の天板）
  box(3.8, 1.0, 0.55, M.woodDark, 0, 0.5, -4.8);
  box(3.9, 0.05, 0.65, M.marble, 0, 1.025, -4.8);
  // カウンターの小物：バジルの鉢とオリーブオイル
  const pot = cyl(0.09, 0.07, 0.14, M.pot, 20); pot.position.set(-1.5, 1.12, -4.8); scene.add(pot);
  for (let i = 0; i < 18; i++) { const l = shadowy(new T3.Mesh(new T3.SphereGeometry(0.035, 8, 6), M.leaf)); l.scale.set(1, 0.45, 0.7); l.position.set(-1.5 + rand(-0.08, 0.08), 1.22 + rand(0, 0.12), -4.8 + rand(-0.08, 0.08)); l.rotation.set(rand(0, 3), rand(0, 3), 0); scene.add(l); }
  const bottleProfile = [[0, 0], [0.04, 0], [0.042, 0.005], [0.042, 0.2], [0.03, 0.24], [0.014, 0.27], [0.013, 0.33], [0.016, 0.335], [0, 0.335]].map(([x, y]) => new T3.Vector2(x, y));
  const bottleGeo = new T3.LatheGeometry(bottleProfile, 24);
  const oil = shadowy(new T3.Mesh(bottleGeo, std({ color: 0x6b6a12, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.85, envMapIntensity: 1.6 }))); oil.position.set(-1.3, 1.05, -4.75); scene.add(oil);

  // 壁の棚とワインボトル
  box(0.25, 0.03, 1.4, M.woodMid, -ROOM.x + 0.13, 1.75, -2.6);
  for (let i = 0; i < 6; i++) { const b = shadowy(new T3.Mesh(bottleGeo, M.glass)); b.scale.set(1.05, 1.0, 1.05); b.position.set(-ROOM.x + 0.13, 1.765, -3.2 + i * 0.22); scene.add(b); const lab = cyl(0.043, 0.043, 0.07, M.label, 20); lab.position.set(-ROOM.x + 0.13, 1.87, -3.2 + i * 0.22); scene.add(lab); }
  // 絵画（ヴェスヴィオ）
  const picFrame = box(0.04, 0.68, 0.88, M.frame, ROOM.x - 0.02, 1.85, -2.2); picFrame.castShadow = false;
  const paint = new T3.Mesh(new T3.PlaneGeometry(0.8, 0.6), std({ map: paintingTexture(), roughness: 0.7 }));
  paint.rotation.y = -Math.PI / 2; paint.position.set(ROOM.x - 0.045, 1.85, -2.2); scene.add(paint);

  // テーブルと椅子
  function chair(x, z, rotY) {
    const g = new T3.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; scene.add(g);
    const add = (geo, mat, px, py, pz) => { const m = shadowy(new T3.Mesh(geo, mat)); m.position.set(px, py, pz); g.add(m); return m; };
    add(new T3.BoxGeometry(0.42, 0.04, 0.42), M.woodMid, 0, 0.46, 0);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => add(new T3.CylinderGeometry(0.017, 0.015, 0.46, 8), M.woodDark, a * 0.18, 0.23, b * 0.18));
    [-1, 1].forEach((a) => add(new T3.CylinderGeometry(0.017, 0.017, 0.5, 8), M.woodDark, a * 0.18, 0.72, -0.19));
    add(new T3.BoxGeometry(0.4, 0.06, 0.02), M.woodMid, 0, 0.92, -0.19);
    add(new T3.BoxGeometry(0.4, 0.04, 0.02), M.woodMid, 0, 0.75, -0.19);
  }
  TABLES.forEach((t) => {
    const g = new T3.Group(); g.position.set(t.x, 0, t.z); scene.add(g);
    const cw = t.w + CLOTH_OVER * 2, cd = t.d + CLOTH_OVER * 2;
    const top = shadowy(new T3.Mesh(new T3.BoxGeometry(t.w, 0.035, t.d), M.woodMid)); top.position.y = TABLE_TOP - 0.024; g.add(top);
    const cmat = clothMat(cw, cd);
    const cloth = shadowy(new T3.Mesh(new T3.BoxGeometry(cw, 0.006, cd), cmat), false, true); cloth.position.y = TABLE_TOP - 0.003; g.add(cloth);
    // 垂れ下がるクロス（ひだ付き）
    const drape = (len, rotY, off) => {
      const geo = new T3.PlaneGeometry(len, 0.26, 40, 4), pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), k = (0.13 - y) / 0.26; pos.setZ(i, Math.sin(x * 26) * 0.012 * k); }
      geo.computeVertexNormals();
      const m = std({ map: clothT.map.clone(), bumpMap: clothT.bump, bumpScale: 0.3, roughness: 0.95, side: T3.DoubleSide });
      m.map.needsUpdate = true; m.map.repeat.set(len / 0.5, 0.26 / 0.5);
      const mesh = shadowy(new T3.Mesh(geo, m)); mesh.rotation.y = rotY; mesh.position.set(Math.sin(rotY) * off, TABLE_TOP - 0.135, Math.cos(rotY) * off); g.add(mesh);
    };
    drape(cw, 0, cd / 2); drape(cw, Math.PI, cd / 2); drape(cd, Math.PI / 2, cw / 2); drape(cd, -Math.PI / 2, cw / 2);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const leg = cyl(0.025, 0.02, TABLE_TOP - 0.04, M.woodDark, 10); leg.position.set(a * (t.w / 2 - 0.06), (TABLE_TOP - 0.04) / 2, b * (t.d / 2 - 0.06)); g.add(leg); });
    const out = t.x < 0 ? -1 : t.x > 0 ? 1 : 0;
    if (out) chair(t.x + out * (t.w / 2 + 0.3), t.z, out > 0 ? -Math.PI / 2 : Math.PI / 2);
    else { chair(t.x - t.w / 2 - 0.3, t.z, Math.PI / 2); chair(t.x + t.w / 2 + 0.3, t.z, -Math.PI / 2); }
  });

  // ペンダントライト
  const lampLights = [];
  TABLES.map((t) => [t.x, t.z]).forEach(([x, z], i) => {
    const cord = cyl(0.004, 0.004, 0.7, M.iron, 4); cord.castShadow = false; cord.position.set(x, ROOM.h - 0.35, z); scene.add(cord);
    const shade = new T3.Mesh(new T3.CylinderGeometry(0.05, 0.2, 0.16, 32, 1, true), M.lampShade); shade.position.set(x, ROOM.h - 0.75, z); scene.add(shade);
    const bulb = new T3.Mesh(new T3.SphereGeometry(0.045, 16, 12), M.bulb); bulb.position.set(x, ROOM.h - 0.8, z); scene.add(bulb);
    if (!MOBILE && (i === 2 || i === 0)) { const l = new T3.PointLight(0xffc98f, 0.9, 6, 2); l.position.set(i === 0 ? 0 : 0, ROOM.h - 0.85, z); scene.add(l); lampLights.push(l); }
  });

  // ライティング
  scene.add(new T3.HemisphereLight(0xffe7cc, 0x3a2216, MOBILE ? 0.62 : 0.45));   // スマホはランプの点光源を省くぶん明るく
  const key = new T3.DirectionalLight(0xfff1df, 1.25);
  key.position.set(0, 7, -1.8); key.target.position.set(0, 0, -1.8);
  key.castShadow = true; key.shadow.mapSize.set(MOBILE ? 1024 : 2048, MOBILE ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -2.4, right: 2.4, top: 5.8, bottom: -5.8, near: 1, far: 10 });
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
  scene.add(key, key.target);
  const ovenLight = new T3.PointLight(0xff7a2a, 2.2, 7, 2); ovenLight.position.set(-0.25, 1.35, -5.2); scene.add(ovenLight);
  const fill = new T3.DirectionalLight(0xffd9b0, 0.35); fill.position.set(1.5, 2.5, 4); scene.add(fill);

  // ---------- 職人さん ----------
  const chef = { group: new T3.Group(), anim: 0, wind: 0, mood: 'happy', say: '', sayT: 0, t: 0 };
  (function buildChef() {
    const C = chef.group; C.position.set(0.7, 0, -5.25); C.rotation.y = -0.18; scene.add(C);
    const add = (parent, geo, mat, x, y, z) => { const m = shadowy(new T3.Mesh(geo, mat)); m.position.set(x, y, z); parent.add(m); return m; };
    // 脚（カウンターで隠れる）
    [-1, 1].forEach((s) => add(C, new T3.CapsuleGeometry(0.07, 0.7, 6, 12), M.pants, s * 0.1, 0.45, 0));
    const torso = new T3.Group(); torso.position.y = 0.95; C.add(torso); chef.torso = torso;
    const body = add(torso, new T3.CapsuleGeometry(0.2, 0.42, 10, 24), M.jacket, 0, 0.33, 0); body.scale.set(1.08, 1, 0.78);
    const belly = add(torso, new T3.SphereGeometry(0.2, 24, 16), M.jacket, 0, 0.18, 0.04); belly.scale.set(1.05, 0.95, 0.85);
    // ダブルのボタン
    const btnGeo = new T3.SphereGeometry(0.011, 10, 8);
    [-1, 1].forEach((s) => [0.22, 0.32, 0.42].forEach((y) => add(torso, btnGeo, M.eyeWhite, s * 0.07, y, 0.175)));
    // エプロン
    const apron = add(torso, new T3.CylinderGeometry(0.215, 0.24, 0.5, 24, 1, true, -1.2, 2.4), std({ color: 0xffffff, roughness: 0.9, side: T3.DoubleSide }), 0, -0.05, 0.0);
    apron.scale.z = 0.85;
    // スカーフ
    const scarf = add(torso, new T3.TorusGeometry(0.075, 0.025, 10, 24), M.scarf, 0, 0.62, 0.0); scarf.rotation.x = Math.PI / 2;
    const knot = add(torso, new T3.ConeGeometry(0.04, 0.08, 8), M.scarf, 0, 0.56, 0.08); knot.rotation.x = Math.PI;
    const neck = add(torso, new T3.CylinderGeometry(0.055, 0.06, 0.1, 16), M.skin, 0, 0.66, 0);
    // 頭
    const head = new T3.Group(); head.position.set(0, 0.8, 0.0); torso.add(head); chef.head = head;
    const skull = add(head, new T3.SphereGeometry(0.11, 32, 24), M.skin, 0, 0, 0); skull.scale.set(0.95, 1.08, 1.0);
    const jaw = add(head, new T3.SphereGeometry(0.09, 24, 16), M.skin, 0, -0.045, 0.02); jaw.scale.set(1, 0.8, 0.95);
    add(head, new T3.SphereGeometry(0.022, 12, 10), M.skin, 0, 0.0, 0.112).scale.set(1, 1.1, 1.3);   // 鼻
    [-1, 1].forEach((s) => {
      add(head, new T3.SphereGeometry(0.025, 10, 8), M.skin, s * 0.105, 0.0, -0.005).scale.set(0.5, 1, 0.8); // 耳
      add(head, new T3.SphereGeometry(0.014, 12, 10), M.eyeWhite, s * 0.038, 0.025, 0.093);
      add(head, new T3.SphereGeometry(0.008, 10, 8), M.eyeDark, s * 0.038, 0.025, 0.105);
      const brow = add(head, new T3.BoxGeometry(0.04, 0.009, 0.012), M.hair, s * 0.04, 0.052, 0.1); brow.rotation.z = -s * 0.15;
      const mus = add(head, new T3.TorusGeometry(0.03, 0.011, 8, 16, Math.PI * 0.9), M.hair, s * 0.027, -0.035, 0.105);
      mus.rotation.set(0, 0, s > 0 ? Math.PI * 1.05 : -Math.PI * 0.05 + Math.PI); mus.scale.set(1, 0.6, 1);
    });
    chef.mouth = add(head, new T3.SphereGeometry(0.014, 12, 10), M.eyeDark, 0, -0.058, 0.098); chef.mouth.scale.set(1.3, 0.4, 0.5);
    const hairBack = add(head, new T3.SphereGeometry(0.114, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.6), M.hair, 0, 0.0, -0.012); hairBack.rotation.x = -1.2;
    // コック帽（プリーツ付き）
    const band = add(head, new T3.CylinderGeometry(0.112, 0.112, 0.06, 32), M.jacket, 0, 0.095, -0.005);
    const pleatGeo = new T3.CylinderGeometry(0.15, 0.118, 0.17, 48, 4, true), pp = pleatGeo.attributes.position;
    for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), z = pp.getZ(i), a = Math.atan2(z, x), k = 1 + Math.sin(a * 14) * 0.035; pp.setX(i, x * k); pp.setZ(i, z * k); }
    pleatGeo.computeVertexNormals();
    add(head, pleatGeo, std({ color: 0xffffff, roughness: 0.9, side: T3.DoubleSide }), 0, 0.21, -0.01);
    add(head, new T3.SphereGeometry(0.155, 32, 16), M.jacket, 0, 0.3, -0.01).scale.set(1, 0.42, 1);
    band.castShadow = true;
    // 腕：肩 → 肘 → 手
    function arm(side) {
      const sh = new T3.Group(); sh.position.set(side * 0.25, 0.53, 0); torso.add(sh);
      add(sh, new T3.SphereGeometry(0.07, 16, 12), M.jacket, 0, 0, 0);
      add(sh, new T3.CapsuleGeometry(0.062, 0.2, 8, 16), M.jacket, 0, -0.14, 0);
      const el = new T3.Group(); el.position.set(0, -0.28, 0); sh.add(el);
      add(el, new T3.TorusGeometry(0.058, 0.02, 8, 20), M.jacket, 0, -0.01, 0).rotation.x = Math.PI / 2; // 袖まくり
      add(el, new T3.CapsuleGeometry(0.048, 0.18, 8, 16), M.skin, 0, -0.12, 0);
      const hand = add(el, new T3.SphereGeometry(0.052, 16, 12), M.skin, 0, -0.26, 0.01); hand.scale.set(0.85, 1.1, 0.6);
      return { sh, el, hand };
    }
    chef.armR = arm(-1); chef.armL = arm(1);
  })();

  // スマホでは、部屋・家具・職人さんは影を落とさない（影を落とすのは、あとで作るピッツァとお皿だけ）
  if (MOBILE) scene.traverse((o) => { if (o.isMesh) o.castShadow = false; });

  // ---------- ピッツァのモデル ----------
  const VARIANTS = ['margherita', 'diavola', 'quattro', 'margherita'];
  const underMat = std({ map: undersideTexture(), roughness: 0.85 });
  const PIZZA_SCALE = 1.5;    // 直径 約47cm（スマホでも見やすい大きめの一枚、お皿から少しはみ出す）
  // 生地の断面（中心 → 縁のコルニチョーネ → 外側の側面）
  const PROFILE = [[0, 0.0075], [0.06, 0.0078], [0.1, 0.0082], [0.113, 0.0095], [0.121, 0.015], [0.129, 0.024], [0.137, 0.03], [0.145, 0.031], [0.151, 0.027], [0.1555, 0.019], [0.157, 0.01]];
  const profileY = (r) => { for (let k = 1; k < PROFILE.length; k++) { const [r1, y1] = PROFILE[k], [r0, y0] = PROFILE[k - 1]; if (r <= r1) return lerp(y0, y1, (r - r0) / (r1 - r0)); } return 0.01; };
  // 凹凸マップの明るさを実際の高さにして、チーズの盛り上がり・バジル・縁の気泡を立体にする
  function pizzaReliefGeometry(heightCanvas, seed) {
    const W = heightCanvas.width, H = heightCanvas.height, px = heightCanvas.getContext('2d').getImageData(0, 0, W, H).data;
    const sample = (u, v) => {   // 双一次補間（CanvasTexture は上下反転で貼られる）
      const x = clamp(u * (W - 1), 0, W - 1), y = clamp((1 - v) * (H - 1), 0, H - 1), x0 = x | 0, y0 = y | 0, x1 = Math.min(W - 1, x0 + 1), y1 = Math.min(H - 1, y0 + 1), fx = x - x0, fy = y - y0;
      const g = (xx, yy) => px[(yy * W + xx) * 4];
      return lerp(lerp(g(x0, y0), g(x1, y0), fx), lerp(g(x0, y1), g(x1, y1), fx), fy);
    };
    const R = mulberry32(seed), ph = [R() * 7, R() * 7, R() * 7, R() * 7];
    const RINGS = 90, SEG = 168, rMax = 0.157, uvR = 2 * PIZZA_R * 1.02;
    const rings = []; for (let k = 0; k <= RINGS; k++) rings.push([rMax * Math.pow(k / RINGS, 0.85), null]);
    rings.push([0.154, 0.003], [0.148, 0.0]);   // 外側の側面（凹凸なし）
    const pos = [], uvs = [], idx = [];
    rings.forEach(([r0, fixedY]) => {
      for (let j = 0; j <= SEG; j++) {
        const a = j / SEG * Math.PI * 2;
        let r = r0, y = fixedY ?? profileY(r0);
        if (r0 > 0.105) {
          const f = clamp((r0 - 0.105) / 0.04, 0, 1);
          y *= 1 + (0.22 * Math.sin(a * 3 + ph[0]) + 0.14 * Math.sin(a * 5 + ph[1]) + 0.1 * Math.sin(a * 9 + ph[2]) + 0.06 * Math.sin(a * 17 + ph[3])) * f;
          r *= 1 + 0.018 * Math.sin(a * 4 + ph[1]) + 0.01 * Math.sin(a * 11 + ph[0]);
        }
        const x = Math.cos(a) * r, z = Math.sin(a) * r, u = 0.5 + x / uvR, v = 0.5 - z / uvR;
        if (fixedY === null) y += Math.max(0, sample(u, v) - 122) / 255 * 0.02;   // 最大 約4mm の盛り上がり
        pos.push(x, y, z); uvs.push(u, v);
      }
    });
    const row = SEG + 1;
    for (let k = 0; k < rings.length - 1; k++) for (let j = 0; j < SEG; j++) {
      const a = k * row + j, b = (k + 1) * row + j;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
    const geo = new T3.BufferGeometry();
    geo.setAttribute('position', new T3.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new T3.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    return geo;
  }
  // 粗さマップを反転して「つや（クリアコート）」の強さに：ソース・オイル・溶けたチーズは艶やかに、縁の生地はマットに
  function glossFromRough(roughCanvas) {
    const c = makeCanvas(roughCanvas.width, roughCanvas.height), g = c.getContext('2d');
    g.drawImage(roughCanvas, 0, 0);
    const im = g.getImageData(0, 0, c.width, c.height), d = im.data;
    for (let i = 0; i < d.length; i += 4) { const v = clamp((185 - d[i]) / 160, 0, 1) * 255; d[i] = d[i + 1] = d[i + 2] = v; }
    g.putImageData(im, 0, 0);
    return tex(c, { srgb: false });
  }
  const pizzaKinds = VARIANTS.slice(0, 3).map((v, i) => {
    const t = pizzaTextures(v, 1000 + i * 131);
    const mat = new T3.MeshPhysicalMaterial({
      map: t.map, bumpMap: t.bump, bumpScale: 0.06, roughnessMap: t.rough, roughness: 1,
      clearcoat: 0.7, clearcoatMap: glossFromRough(t.rough.image), clearcoatRoughness: 0.22,
      envMapIntensity: 0.6, side: T3.DoubleSide,
      emissive: 0xffffff, emissiveMap: t.map, emissiveIntensity: 0.28,   // 暗い背景の前でも色がはっきり見えるように
    });
    return { mat, geo: pizzaReliefGeometry(t.bump.image, 500 + i * 17) };
  });
  const underGeo = new T3.CircleGeometry(0.149, 64); underGeo.rotateX(Math.PI / 2);
  const haloTex = softTexture('rgba(255,235,200,0.9)', 'rgba(255,200,120,0)', 128);
  function makePizza() {
    const g = new T3.Group();
    let vi = Math.floor(Math.random() * VARIANTS.length); if (vi === 3) vi = 0;   // マルゲリータが多め
    const top = shadowy(new T3.Mesh(pizzaKinds[vi].geo, pizzaKinds[vi].mat), true, false);
    top.rotation.y = rand(0, Math.PI * 2);
    const under = shadowy(new T3.Mesh(underGeo, underMat), true, false); under.position.y = 0.0005;
    const halo = new T3.Sprite(new T3.SpriteMaterial({ map: haloTex, color: 0xffd9a0, blending: T3.AdditiveBlending, transparent: true, opacity: 0.55, depthWrite: false }));
    halo.scale.set(0.62, 0.62, 1); halo.position.y = 0.01; halo.renderOrder = -1;
    g.add(top, under, halo); g.scale.setScalar(PIZZA_SCALE); g.userData.variant = VARIANTS[vi]; g.userData.halo = halo;
    scene.add(g);
    return g;
  }

  // ---------- お皿 ----------
  const plateGeo = new T3.LatheGeometry([[0, 0.012], [0.1, 0.012], [0.112, 0.013], [0.13, 0.019], [0.148, 0.027], [0.158, 0.03], [0.161, 0.028], [0.158, 0.024], [0.135, 0.013], [0.09, 0.004], [0.085, 0], [0, 0]].map(([r, y]) => new T3.Vector2(r, y)), 64);
  const rimGeo = new T3.TorusGeometry(0.152, 0.0022, 6, 64); rimGeo.rotateX(Math.PI / 2);
  function makePlate() {
    const g = new T3.Group();
    g.add(shadowy(new T3.Mesh(plateGeo, M.porcelain)));
    const rim = new T3.Mesh(rimGeo, M.plateRim); rim.position.y = 0.0285; g.add(rim);
    g.scale.setScalar(PLATE_SCALE);
    scene.add(g);
    return g;
  }
  const handPlate = makePlate();

  // ---------- エフェクト ----------
  const ringTex = ringTexture(), splatTex = splatTexture();
  const steamTex = softTexture('rgba(255,255,255,0.55)', 'rgba(255,255,255,0)', 64);
  const sparkTex = softTexture('rgba(255,240,180,1)', 'rgba(255,200,80,0)', 64);
  let particles = [];
  const partGeo = new T3.SphereGeometry(1, 8, 6);
  const partMats = { sauce: std({ color: 0xa8241a, roughness: 0.4 }), cheese: std({ color: 0xfff6e0, roughness: 0.5 }), shard: M.porcelain, crust: std({ color: 0xc98a45, roughness: 0.8 }) };
  function spawnBits(pos, kind, n, speed = 2.5) {
    for (let i = 0; i < n; i++) {
      const m = new T3.Mesh(partGeo, partMats[kind]); const s = kind === 'shard' ? rand(0.008, 0.022) : rand(0.006, 0.016);
      m.scale.set(s, kind === 'shard' ? s * 0.25 : s * 0.6, s); m.position.copy(pos); m.castShadow = !MOBILE; scene.add(m);
      const a = rand(0, Math.PI * 2), v = rand(0.3, 1) * speed;
      particles.push({ obj: m, vel: new V3(Math.cos(a) * v, rand(0.8, 2.2), Math.sin(a) * v), life: rand(0.6, 1.2), floorY: pos.y - 0.002, spin: rand(-10, 10) });
    }
  }
  function spawnSprite(tex, pos, { size = 0.08, vel = new V3(0, 0.4, 0), life = 1, grow = 1.5, additive = false, opacity = 1 } = {}) {
    const sp = new T3.Sprite(new T3.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity, blending: additive ? T3.AdditiveBlending : T3.NormalBlending }));
    sp.position.copy(pos); sp.scale.setScalar(size); scene.add(sp);
    particles.push({ obj: sp, vel, life, max: life, grow, base: size, sprite: true, opacity });
  }
  function decal(tex, x, z, size, opacity = 1) {
    const m = new T3.Mesh(new T3.PlaneGeometry(size, size), new T3.MeshStandardMaterial({ map: tex, transparent: true, opacity, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.rotation.z = rand(0, 6); m.position.set(x, TABLE_TOP + 0.001, z); m.receiveShadow = true; scene.add(m);
    return m;
  }

  // ---------- ゲーム状態 ----------
  let state = 'title';
  let retries = 0, lastMiss = null, continueT = 0;
  const MAX_RETRIES = 3, CONTINUE_SECS = 7;   // リワード広告で続けられる回数と、案内を出しておく秒数
  let closeup = null, closeRect = null;   // キャッチしたピッツァのアップ（画面右上の小窓）
  const closeCam = new T3.PerspectiveCamera(32, 4 / 3, 0.02, 20);
  const PIZZA_NAMES = { margherita: 'Margherita', diavola: 'Diavola', quattro: 'Quattro Formaggi' };
  let pizzas = [], plates = [], decals = [], texts = [];
  let score = 0, catches = 0, perfects = 0, combo = 0, maxCombo = 0, level = 1;
  let throwTimer = 0, time = 0, shake = 0, deathTimer = 0, lastTable = -1, handCooldown = 0;

  function levelParams() {
    const L = level;
    return {
      interval: Math.max(1.35, 3.6 - (L - 1) * 0.22),
      flight: Math.max(1.3, 2.7 - (L - 1) * 0.12),
      curve: L >= 3 ? Math.min(0.5, 0.15 + (L - 3) * 0.08) : 0,
      double: L >= 5 ? Math.min(0.4, 0.15 + (L - 5) * 0.06) : 0,
      markFrom: L >= 7 ? Math.min(0.45, (L - 6) * 0.08) : 0,
    };
  }

  function clearWorld() {
    [...pizzas, ...plates].forEach((o) => { if (o.mesh) scene.remove(o.mesh); if (o.ring) scene.remove(o.ring); if (o.pizza) scene.remove(o.pizza); });
    particles.forEach((p) => scene.remove(p.obj)); decals.forEach((d) => scene.remove(d));
    pizzas = []; plates = []; particles = []; decals = []; texts = []; closeup = null; closeRect = null;
  }
  function reset() {
    clearWorld();
    score = 0; catches = 0; perfects = 0; combo = 0; maxCombo = 0; level = 1; retries = 0; lastMiss = null;
    throwTimer = 1.8; time = 0; shake = 0; lastTable = -1; handCooldown = 0;
    chef.mood = 'happy'; say('Benvenuti!', 1.4);
    updateHud();
  }
  function say(text, t = 1) { chef.say = text; chef.sayT = t; }

  function onTable(x, z, margin = 0) {
    return TABLES.findIndex((t) => Math.abs(x - t.x) <= t.w / 2 + CLOTH_OVER - margin && Math.abs(z - t.z) <= t.d / 2 + CLOTH_OVER - margin);
  }
  function pickTarget() {
    let i;
    do { i = Math.floor(Math.random() * TABLES.length); } while (i === lastTable && Math.random() < 0.65);
    lastTable = i;
    const t = TABLES[i], inset = 0.22;
    return new V3(t.x + rand(-1, 1) * (t.w / 2 - inset), TABLE_TOP, t.z + rand(-1, 1) * (t.d / 2 - inset));
  }

  function launchPizza(delay = 0, preset = null) {
    const p = levelParams(), target = preset ? preset.target.clone() : pickTarget();
    const ring = new T3.Mesh(new T3.PlaneGeometry(CATCH_R * 2, CATCH_R * 2), new T3.MeshBasicMaterial({ map: ringTex, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(target.x, TABLE_TOP + 0.002, target.z); scene.add(ring);
    const shape = preset || {
      dur: p.flight * rand(0.93, 1.08), peak: rand(0.55, 0.95), curve: Math.random() < p.curve ? rand(0.5, 0.9) * (Math.random() < 0.5 ? -1 : 1) : 0,
      spin: rand(5, 9) * (Math.random() < 0.5 ? -1 : 1), wob: rand(0, 6), markFrom: p.markFrom,
    };
    pizzas.push({
      t: -0.45 - delay, dur: shape.dur, target, ring, peak: shape.peak, curve: shape.curve, spin: shape.spin, wob: shape.wob, markFrom: shape.markFrom,
      mesh: null, p0: null, thrown: false, done: false,
    });
  }

  // 水平距離 D 進んで止まる投げる速さを求める（空中＋着地後の滑り）
  function speedFor(D, fromY) {
    const travel = (v) => { let y = fromY, vy = v * PLATE_LOFT, d = 0; const st = 1 / 240; while (y > TABLE_TOP || vy > 0) { vy -= GRAV * st; y += vy * st; d += v * st; if (d > 20) break; } const s = v * PLATE_KEEP; return d + s * s / (2 * SLIDE_DECEL); };
    let lo = 0.5, hi = 12; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (travel(m) < D) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  const REF_Z = 2.0;   // フリックの強さはこの位置からの距離に対応させる（画面の形で手の位置が変わっても同じ感覚）

  // お皿：手元から投げる
  function throwPlate(dirX, dirZ, speed) {
    if (state !== 'play' || handCooldown > 0) return false;
    const active = plates.filter((p) => !p.removing && (p.state === 'air' || p.state === 'slide' || p.state === 'rest') && !p.pizza);
    if (active.length >= MAX_PLATES) { const old = active.find((p) => p.state === 'rest') || active[0]; old.removing = 0.35; }
    const len = Math.hypot(dirX, dirZ) || 1;
    const mesh = makePlate();
    mesh.position.copy(handPlate.position);
    plates.push({ mesh, pos: handPlate.position.clone(), vel: new V3(dirX / len * speed, speed * PLATE_LOFT, dirZ / len * speed), state: 'air', spin: rand(10, 16) * (dirX < 0 ? 1 : -1), idle: 0, removing: 0, pizza: null, tilt: 0 });
    handCooldown = 0.3; handPlate.visible = false;
    sfx.plateThrow();
    return true;
  }

  function updatePlates(dt) {
    for (const p of plates) {
      if (p.removing) { p.removing -= dt; const f = Math.max(0.001, p.removing / 0.35); p.mesh.scale.setScalar(f * PLATE_SCALE); if (p.pizza) p.pizza.scale.setScalar(f * PIZZA_SCALE); if (p.removing <= 0) p.dead = true; continue; }
      p.mesh.rotation.y += p.spin * dt;
      if (p.state === 'air' || p.state === 'fall') {
        const prevY = p.pos.y;
        p.vel.y -= GRAV * dt;
        p.pos.addScaledVector(p.vel, dt);
        if (p.state === 'fall') { p.tilt += dt * 6; p.mesh.rotation.x = p.tilt; }
        else p.mesh.rotation.x = Math.sin(time * 20) * 0.04;
        if (p.state === 'air' && prevY > TABLE_TOP && p.pos.y <= TABLE_TOP) {
          if (onTable(p.pos.x, p.pos.z, -0.12) >= 0) {   // 縁に皿が少しでもかかれば乗る
            p.pos.y = TABLE_TOP; p.vel.y = 0; p.vel.x *= PLATE_KEEP; p.vel.z *= PLATE_KEEP; p.state = 'slide'; p.mesh.rotation.x = 0; p.spin *= 0.4; sfx.clack();
          }
        }
        if (p.pos.y <= 0.01) { crashPlate(p); continue; }
      } else if (p.state === 'slide') {
        const sp = Math.hypot(p.vel.x, p.vel.z), ns = Math.max(0, sp - SLIDE_DECEL * dt);
        if (sp > 0) { p.vel.x *= ns / sp; p.vel.z *= ns / sp; }
        p.pos.x += p.vel.x * dt; p.pos.z += p.vel.z * dt;
        p.spin *= Math.exp(-3 * dt);
        if (onTable(p.pos.x, p.pos.z) < 0) { p.state = 'fall'; p.vel.y = 0; }
        else if (ns <= 0.01) { p.state = 'rest'; p.vel.set(0, 0, 0); }
      } else if (p.state === 'rest') {
        p.spin *= Math.exp(-6 * dt);
        if (!p.pizza) { p.idle += dt; if (p.idle > 6) p.removing = 0.35; }
      }
      if (p.pizza) {
        p.served -= dt;
        if (p.served <= 0) p.removing = 0.35;
        p.pizza.position.set(p.pos.x, p.pos.y + 0.013 * PLATE_SCALE, p.pos.z);
      }
      p.mesh.position.copy(p.pos);
    }
    plates = plates.filter((p) => { if (p.dead) { scene.remove(p.mesh); if (p.pizza) scene.remove(p.pizza); } return !p.dead; });
  }
  function crashPlate(p) {
    p.dead = true; sfx.crash();
    spawnBits(new V3(p.pos.x, 0.01, p.pos.z), 'shard', 16, 1.6);
    texts.push({ pos: new V3(p.pos.x, 0.5, p.pos.z), text: t('crash'), color: '#ffffff', life: 0.8, size: 20 });
    combo = 0;
  }

  function pizzaPos(p, out) {
    const u = clamp(p.t / p.dur, 0, 1), a = p.p0, b = p.target;
    out.set(lerp(a.x, b.x, u), lerp(a.y, b.y + 0.014, u) + 4 * p.peak * u * (1 - u), lerp(a.z, b.z, u));
    if (p.curve) { const dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 1, k = Math.sin(Math.PI * u) * p.curve; out.x += (-dz / L) * k; out.z += (dx / L) * k; }
    return u;
  }

  const tmpV = new V3(), handW = new V3(), toCam = new V3(), UP = new V3(0, 1, 0);
  const qFace = new T3.Quaternion(), qTilt = new T3.Quaternion(), qSpin = new T3.Quaternion(), qWob = new T3.Quaternion(), eWob = new T3.Euler();
  function updatePizzas(dt) {
    chef.armR.hand.getWorldPosition(handW);
    let windup = 0;
    for (const p of pizzas) {
      p.t += dt;
      if (p.t < 0) {
        if (p.t > -0.45) {
          windup = Math.max(windup, 1 + p.t / 0.45);
          if (!p.mesh) p.mesh = makePizza();
          p.mesh.position.set(handW.x, handW.y + 0.06, handW.z + 0.05);
          p.mesh.rotation.set(0.25, p.mesh.rotation.y + dt * 0.5, 0);
        }
        continue;
      }
      if (!p.thrown) {
        p.thrown = true; if (!p.mesh) p.mesh = makePizza();
        p.p0 = new V3(handW.x, handW.y + 0.06, handW.z + 0.05);
        chef.anim = 1; sfx.pizzaThrow();
        if (Math.random() < 0.35) say(['Ecco!', 'Pronto!', 'Vai!', 'Calda!', 'Buon appetito!'][Math.floor(Math.random() * 5)], 0.9);
      }
      const u = pizzaPos(p, tmpV);
      p.mesh.position.copy(tmpV);
      // 目線の高さからだと平たいピッツァは線にしか見えないので、飛んでいる間は表面をプレイヤーへ傾ける（着地前に水平へ戻す）
      p.spinA = (p.spinA || 0) + p.spin * dt;
      const face = 0.72 * (1 - clamp((u - 0.7) / 0.3, 0, 1));
      toCam.copy(camera.position).sub(tmpV).normalize();
      qFace.setFromUnitVectors(UP, toCam); qTilt.identity().slerp(qFace, face);
      qSpin.setFromAxisAngle(UP, p.spinA);
      qWob.setFromEuler(eWob.set(Math.sin(time * 3 + p.wob) * 0.12 * (1 - u), 0, Math.cos(time * 2.4 + p.wob) * 0.08 * (1 - u)));
      p.mesh.quaternion.copy(qTilt).multiply(qWob).multiply(qSpin);
      p.steamT = (p.steamT || 0) - dt;
      if (p.steamT <= 0) p.steamT = MOBILE ? 0.12 : 0.05, spawnSprite(steamTex, tmpV.clone().add(new V3(rand(-0.08, 0.08), 0.03, rand(-0.08, 0.08))), { size: 0.07, vel: new V3(rand(-0.05, 0.05), rand(0.25, 0.45), 0), life: 1.0, grow: 3.2, opacity: 0.62 });
      // 着地マーク
      if (u >= p.markFrom) {
        const a = clamp((u - p.markFrom) / 0.2, 0, 1) * (0.45 + 0.55 * u);
        p.ring.material.opacity = a;
        p.ring.material.color.set(u > 0.72 ? 0xffd23f : 0xffffff);
        p.ring.scale.setScalar(1 + Math.sin(time * 14) * 0.05);
      }
      if (p.t >= p.dur && !p.done) { landPizza(p); if (state !== 'play') break; }
    }
    chef.wind = windup;
    pizzas = pizzas.filter((p) => { if (p.done) scene.remove(p.ring); return !p.done; });
  }

  function landPizza(p) {
    p.done = true;
    if (p.mesh && p.mesh.userData.halo) p.mesh.userData.halo.visible = false;   // 着地したら後光を消す
    let bestPlate = null, bestD = Infinity;
    for (const pl of plates) {
      if (pl.pizza || pl.removing || pl.state === 'fall') continue;
      if (Math.abs(pl.pos.y - TABLE_TOP) > 0.12) continue;
      const d = Math.hypot(pl.pos.x - p.target.x, pl.pos.z - p.target.z);
      if (d < bestD) { bestD = d; bestPlate = pl; }
    }
    if (bestPlate && bestD <= CATCH_R) {
      catches++; combo++; maxCombo = Math.max(maxCombo, combo);
      const perfect = bestD <= PERFECT_R;
      let pts = 100 + Math.min(combo - 1, 20) * 10;
      if (perfect) { pts += 100; perfects++; sfx.perfect(); }
      score += pts; sfx.catch(combo);
      bestPlate.pizza = p.mesh; bestPlate.served = 2.1; bestPlate.idle = 0;
      closeup = { plate: bestPlate, pizza: p.mesh, t: 0, dur: 1.1, perfect, a0: Math.PI / 2 + rand(-0.5, 0.5), dir: Math.random() < 0.5 ? -1 : 1, name: PIZZA_NAMES[p.mesh.userData.variant] || 'Pizza' };
      p.mesh.rotation.set(0, p.spinA || 0, 0);
      const at = new V3(bestPlate.pos.x, TABLE_TOP + 0.25, bestPlate.pos.z);
      texts.push({ pos: at, text: perfect ? `PERFETTO! +${pts}` : `+${pts}`, color: perfect ? '#ffd23f' : '#ffffff', life: 1.0, size: perfect ? 26 : 22 });
      if (combo > 1 && combo % 5 === 0) texts.push({ pos: at.clone().add(new V3(0, 0.15, 0)), text: `${combo} COMBO!`, color: '#7cf29a', life: 1.1, size: 22 });
      for (let i = 0; i < (perfect ? 14 : 6); i++) spawnSprite(sparkTex, at.clone().add(new V3(rand(-0.15, 0.15), rand(-0.2, 0), rand(-0.15, 0.15))), { size: 0.05, vel: new V3(rand(-0.4, 0.4), rand(0.3, 0.9), rand(-0.4, 0.4)), life: 0.6, grow: 0.3, additive: true });
      for (let i = 0; i < (MOBILE ? 3 : 6); i++) spawnSprite(steamTex, bestPlate.pos.clone().add(new V3(rand(-0.1, 0.1), 0.04, rand(-0.1, 0.1))), { size: 0.08, vel: new V3(0, rand(0.22, 0.38), 0), life: 1.4, grow: 3.4, opacity: 0.65 });
      const newLevel = 1 + Math.floor(catches / 6);
      if (newLevel > level) {
        level = newLevel; sfx.level(); Music.setTempo(1 + Math.min(level - 1, 8) * 0.045);   // だんだん速くなるタランテッラ
        texts.push({ screen: true, x: 0.5, y: 0.32, text: `LEVEL ${level}`, color: '#ffd23f', life: 1.6, size: 40 });
        say(level >= 6 ? 'Velocissimo!' : 'Più veloce!', 1.4);
      }
      updateHud();
    } else {
      // 落下 → ゲームオーバー
      combo = 0; sfx.splat(); sfx.miss(); Music.volume(0.15, 0.2); shake = 0.6;
      lastMiss = { preset: { target: p.target.clone(), dur: p.dur, peak: p.peak, curve: p.curve, spin: p.spin, wob: p.wob, markFrom: p.markFrom }, decalFrom: decals.length };
      p.mesh.position.set(p.target.x, TABLE_TOP + 0.004, p.target.z);
      p.mesh.rotation.set(rand(-0.06, 0.06), p.spinA || 0, rand(-0.06, 0.06));
      p.mesh.scale.set(1.04 * PIZZA_SCALE, 0.6 * PIZZA_SCALE, 1.04 * PIZZA_SCALE);
      decals.push(decal(splatTex, p.target.x, p.target.z, 0.75, 0.9));
      spawnBits(new V3(p.target.x, TABLE_TOP + 0.02, p.target.z), 'sauce', 18, 1.6);
      spawnBits(new V3(p.target.x, TABLE_TOP + 0.02, p.target.z), 'cheese', 10, 1.4);
      decals.push(p.mesh);
      chef.mood = 'shock'; say('Mamma mia!', 3);
      state = 'dying'; deathTimer = 2.4;   // 落ちた様子を見届けてから次へ
    }
  }

  function updateParticles(dt) {
    for (const q of particles) {
      q.life -= dt;
      if (q.sprite) {
        q.obj.position.addScaledVector(q.vel, dt);
        const k = 1 - q.life / q.max;
        q.obj.scale.setScalar(q.base * (1 + k * q.grow));
        q.obj.material.opacity = q.opacity * Math.min(1, q.life / q.max * 1.5);
      } else {
        q.vel.y -= GRAV * dt; q.obj.position.addScaledVector(q.vel, dt);
        q.obj.rotation.x += q.spin * dt;
        if (q.obj.position.y < q.floorY) { q.obj.position.y = q.floorY; q.vel.multiplyScalar(0.3); q.vel.y = Math.abs(q.vel.y) * 0.2; }
      }
    }
    particles = particles.filter((q) => { if (q.life <= 0) { scene.remove(q.obj); if (q.sprite) q.obj.material.dispose(); } return q.life > 0; });
    for (const t of texts) { t.life -= dt; if (t.pos) t.pos.y += 0.25 * dt; else t.y -= 0.03 * dt; }
    texts = texts.filter((t) => t.life > 0);
  }

  function updateChef(dt) {
    chef.t += dt;
    if (chef.sayT > 0) chef.sayT -= dt;
    chef.anim = Math.max(0, chef.anim - dt * 2.8);
    const w = chef.wind, a = chef.anim;
    const R = chef.armR, L = chef.armL;
    if (chef.mood === 'shock') {
      R.sh.rotation.set(0, 0, -2.6 + Math.sin(chef.t * 14) * 0.1); R.el.rotation.set(0, 0, -0.6);
      L.sh.rotation.set(0, 0, 2.6 - Math.sin(chef.t * 14) * 0.1); L.el.rotation.set(0, 0, 0.6);
      chef.head.rotation.set(-0.15, Math.sin(chef.t * 10) * 0.25, 0);
      chef.mouth.scale.set(0.9, 1.1, 0.5);
    } else {
      // 構え → 引き → 押し出すように投げる
      let s = -0.5, e = -1.3, tw = 0;
      if (w > 0) { s = lerp(-0.5, -0.15, w); e = lerp(-1.3, -2.1, w); tw = lerp(0, 0.3, w); }
      if (a > 0) { s = lerp(-0.5, -1.55, a); e = lerp(-1.3, -0.2, a); tw = lerp(0, -0.25, a); }
      R.sh.rotation.set(s, 0, 0.1); R.el.rotation.set(e, 0, 0);
      L.sh.rotation.set(-0.15 + Math.sin(chef.t * 1.5) * 0.04, 0, -0.12); L.el.rotation.set(-0.4, 0, 0);
      chef.torso.rotation.set(0, tw, 0);
      chef.head.rotation.set(Math.sin(chef.t * 1.2) * 0.03 + (w > 0 ? 0.1 : 0), -tw * 0.5 - 0.1 * Math.sin(chef.t * 0.6), 0);
      chef.mouth.scale.set(1.3, chef.sayT > 0 ? 0.4 + Math.abs(Math.sin(chef.t * 18)) * 0.6 : 0.4, 0.5);
    }
    chef.torso.position.y = 0.95 + Math.sin(chef.t * 2) * 0.004;
  }

  function update(dt) {
    time += dt;
    shake = Math.max(0, shake - dt * 1.5);
    updateChef(dt);
    // 炎
    flames.forEach((f) => { const d = f.userData, k = 0.75 + Math.sin(time * d.sp + d.ph) * 0.25 + Math.sin(time * 17 + d.ph) * 0.1; f.scale.set(d.s * k, d.s * 2 * k, 1); f.position.y = 1.03 + d.s * k; f.material.opacity = 0.75 + 0.25 * Math.sin(time * 9 + d.ph); });
    ovenLight.intensity = 2.0 + Math.sin(time * 11) * 0.25 + Math.sin(time * 23) * 0.15;
    embers.material.opacity = 0.7 + Math.sin(time * 5) * 0.15;

    if (state === 'play') {
      handCooldown = Math.max(0, handCooldown - dt);
      if (handCooldown <= 0) handPlate.visible = true;
      throwTimer -= dt;
      if (throwTimer <= 0) {
        const p = levelParams();
        launchPizza(0);
        if (Math.random() < p.double) launchPizza(rand(0.9, 1.2));
        throwTimer = p.interval * rand(0.85, 1.15);
      }
      updatePizzas(dt);
      updatePlates(dt);
      updateKeyboard(dt);
    } else if (state === 'dying') {
      updatePlates(dt);
      deathTimer -= dt;
      if (deathTimer <= 0) { if (canContinue()) showContinue(); else gameOver(); }
    } else if (state === 'continue') {
      continueT -= dt;
      $('#continue-bar').style.transform = `scaleX(${clamp(continueT / CONTINUE_SECS, 0, 1)})`;
      if (continueT <= 0) giveUp();
    } else {
      chef.wind = 0;
    }
    updateParticles(dt);
    if (closeup) { closeup.t += dt; if (closeup.t >= closeup.dur || !closeup.pizza.parent) { closeup = null; closeRect = null; } }
  }

  // ---------- 入力（フリック） ----------
  // フリックの解釈：距離は主に「指を動かした長さ」、速さは ±1割ほどの補助。向きは動かした方向全体から。
  const samples = []; let lastFlick = null, flickStart = null;
  let pointerActive = false;
  function readFlick(x, y, now) {
    const h = canvas.getBoundingClientRect().height || window.innerHeight;
    const dxT = x - flickStart.x, dyT = y - flickStart.y, L = -dyT / h;     // 上方向の長さ（画面の高さ比）
    let first = samples[0];
    for (let i = samples.length - 1; i >= 0; i--) { first = samples[i]; if (now - samples[i].t >= 80) break; }
    const dt = Math.max(16, now - first.t) / 1000, f = Math.hypot(x - first.x, y - first.y) / h / dt;   // 直近の速さ（画面の高さ／秒）
    const ang = clamp(Math.atan2(dxT, -dyT), -1.0, 1.0), a = ang * 0.85;
    const boost = clamp(0.9 + 0.06 * f, 0.9, 1.1);                          // 速さの影響は ±1割まで
    const dist = clamp(0.5 + 5.6 * L * boost, 0.6, 5.0) + Math.max(0, handPlate.position.z - REF_Z) / Math.cos(a);
    return { L, f, a, dist, ok: L > 0.03 && -dyT > 18 };
  }
  // 指を動かしている間、お皿が止まる予定の位置を表示
  function aimTexture() {
    const S = 256, c = makeCanvas(S, S), g = c.getContext('2d'), C = S / 2;
    g.fillStyle = 'rgba(40,140,255,0.38)'; g.beginPath(); g.arc(C, C, C - 12, 0, Math.PI * 2); g.fill();
    g.lineWidth = 16; g.strokeStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.arc(C, C, C - 12, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 7; g.strokeStyle = 'rgba(30,120,255,1)'; g.beginPath(); g.arc(C, C, C - 12, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(C, C, 12, 0, Math.PI * 2); g.fill();
    return tex(c);
  }
  const aimMark = new T3.Mesh(new T3.PlaneGeometry(PLATE_R * 2.1, PLATE_R * 2.1), new T3.MeshBasicMaterial({ map: aimTexture(), transparent: true, opacity: 0.95, depthWrite: false, depthTest: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  aimMark.rotation.x = -Math.PI / 2; aimMark.visible = false; aimMark.renderOrder = 5; scene.add(aimMark);
  function updateAimMark(x, y, now) {
    const r = readFlick(x, y, now);
    if (!r.ok) { aimMark.visible = false; return; }
    const o = handPlate.position, px = o.x + Math.sin(r.a) * r.dist, pz = o.z - Math.cos(r.a) * r.dist;
    aimMark.position.set(px, onTable(px, pz) >= 0 ? TABLE_TOP + 0.003 : 0.005, pz);
    aimMark.visible = true; aimMark.scale.setScalar(1.25 + Math.sin(performance.now() / 90) * 0.12);
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (state !== 'play') return;
    audio(); try { canvas.setPointerCapture(e.pointerId); } catch { /* 合成イベントなど */ }
    pointerActive = true; samples.length = 0; samples.push({ x: e.clientX, y: e.clientY, t: e.timeStamp });
    flickStart = { x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!pointerActive) return;
    samples.push({ x: e.clientX, y: e.clientY, t: e.timeStamp });
    while (samples.length > 3 && samples[samples.length - 1].t - samples[0].t > 300) samples.shift();
    updateAimMark(e.clientX, e.clientY, e.timeStamp);
  });
  const endFlick = (e) => {
    if (!pointerActive) return; pointerActive = false; aimMark.visible = false;
    if (state !== 'play') return;
    const r = readFlick(e.clientX, e.clientY, e.timeStamp);
    if (!r.ok) return;                                  // 上方向に動かしたときだけ投げる
    const speed = speedFor(r.dist, handPlate.position.y);
    lastFlick = { L: +r.L.toFixed(3), f: +r.f.toFixed(2), dist: +r.dist.toFixed(2), speed: +speed.toFixed(2) };
    throwPlate(Math.sin(r.a), -Math.cos(r.a), speed);
  };
  canvas.addEventListener('pointerup', endFlick);
  canvas.addEventListener('pointercancel', () => { pointerActive = false; aimMark.visible = false; });

  // キーボード：←→で狙い、スペース長押しで力をためて離すと投げる
  const keys = new Set(); let aim = 0, charge = -1;
  const meter = $('#power'), meterFill = $('#power-fill'), aimEl = $('#power-aim');
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if ((k === ' ' || k === 'enter') && (state === 'title' || state === 'over' || state === 'howto')) { e.preventDefault(); withInterstitial(startGame); return; }
    if ((k === 'p' || k === 'escape') && (state === 'play' || state === 'paused')) { togglePause(); return; }
    if (state !== 'play') return;
    if (['arrowleft', 'arrowright', 'a', 'd'].includes(k)) { keys.add(k); e.preventDefault(); }
    if (k === ' ' && charge < 0) { charge = 0; e.preventDefault(); audio(); }
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase(); keys.delete(k);
    if (k === ' ' && charge >= 0 && state === 'play') { throwPlate(Math.sin(aim), -Math.cos(aim), speedFor(0.6 + chargeLevel() * 3.4 + Math.max(0, handPlate.position.z - REF_Z), handPlate.position.y)); charge = -1; }
  });
  const chargeLevel = () => 1 - Math.abs(1 - (charge % 2));   // 0→1→0 と往復
  function updateKeyboard(dt) {
    const dir = (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') ? 1 : 0);
    aim = clamp(aim + dir * dt * 0.9, -0.8, 0.8);
    if (charge >= 0) charge += dt * 1.1;
    const showMeter = charge >= 0 || dir !== 0;
    meter.classList.toggle('show', showMeter);
    meterFill.style.height = `${(charge >= 0 ? chargeLevel() : 0) * 100}%`;
    aimEl.style.transform = `rotate(${aim}rad)`;
  }

  // ---------- 画面サイズとカメラ ----------
  let vw = 1, vh = 1, dpr = 1;
  // 描画の解像度（3D）。スマホは 1.5 倍までで始め、重ければ下げ、余裕があれば戻す
  const PR_MAX = Math.min(window.devicePixelRatio || 1, MOBILE ? 1.5 : 2), PR_MIN = Math.min(PR_MAX, 0.8);
  let glPR = PR_MAX, ftAvg = 16, ftCheck = 0;
  let adaptOff = false;
  function adaptResolution(frameMs) {
    if (adaptOff) return;
    ftAvg += (Math.min(frameMs, 100) - ftAvg) * 0.05;
    if ((ftCheck += frameMs) < 1500) return;
    ftCheck = 0;
    let next = glPR;
    if (ftAvg > 22 && glPR > PR_MIN) next = Math.max(PR_MIN, glPR - 0.15);        // 45fps を下回る → 下げる
    else if (ftAvg < 14.5 && glPR < PR_MAX) next = Math.min(PR_MAX, glPR + 0.1);  // 余裕がある → 少し戻す
    if (next !== glPR) { glPR = next; renderer.setPixelRatio(glPR); renderer.setSize(vw, vh, false); }
  }
  function resize() {
    const r = canvas.getBoundingClientRect();
    vw = Math.max(1, r.width || window.innerWidth); vh = Math.max(1, r.height || window.innerHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 2);   // 文字などの 2D 表示用
    renderer.setPixelRatio(glPR); renderer.setSize(vw, vh, false);
    fx.width = Math.round(vw * dpr); fx.height = Math.round(vh * dpr);
    const aspect = vw / vh;
    camera.aspect = aspect;
    const back = clamp((1.15 - aspect) * 0.8, 0, 0.6);   // 縦長画面では少し下がって全体を入れる
    camera.position.set(0, 1.68 + back * 0.85, 2.85 + back);
    camera.lookAt(aspect < 1 ? LOOK_TALL : LOOK);
    const halfW = aspect < 1 ? 1.08 : 1.35, dist = camera.position.z - TABLES[0].z;
    const hFov = 2 * Math.atan(halfW / dist);
    const vFov = 2 * Math.atan(Math.tan(hFov / 2) / aspect) * 180 / Math.PI;
    camera.fov = clamp(Math.max(48, vFov), 48, 80);
    camera.updateProjectionMatrix();
    camBase.copy(camera.position);
  }
  const camBase = new V3(), handPos = new V3();
  window.addEventListener('resize', resize);
  if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);

  // ---------- 2D オーバーレイ（文字・吹き出し） ----------
  function project(v) { tmpV.copy(v).project(camera); return { x: (tmpV.x * 0.5 + 0.5) * vw, y: (-tmpV.y * 0.5 + 0.5) * vh, behind: tmpV.z > 1 }; }
  const headW = new V3();
  // キャッチしたピッツァを小窓でアップに（ゆっくり回り込むカメラ）
  function renderCloseup() {
    if (!closeup || state === 'title') { closeRect = null; return; }
    const k = closeup.t, d = closeup.dur;
    const open = clamp(Math.min(k / 0.15, (d - k) / 0.2), 0, 1), e = 1 - Math.pow(1 - open, 3);
    if (e < 0.03) { closeRect = null; return; }
    // 職人さんの帽子より上に収まる大きさにする（画面上部、HUD の下）
    chef.head.getWorldPosition(headW); headW.y += 0.36;
    const hat = project(headW), y = 62;
    let full = Math.min(vw * (vw < 600 ? 0.6 : 0.42), vh * 0.42 / 0.72, 340);
    if (vw - full - 10 < hat.x + 70) full = Math.min(full, Math.max(80, hat.y - 14 - y) / 0.72);   // 横に職人さんと重なるときだけ、帽子より上に収める
    const w = Math.round(full * (0.55 + 0.45 * e)), h = Math.round(w * 0.72);
    const x = Math.round(vw - w - 10 - (full - w) / 2);
    closeRect = { x, y, w, h, e };
    const c = closeup.plate.pos, ang = closeup.a0 + closeup.dir * k * 0.45, dist = 0.66 - k * 0.05;
    closeCam.aspect = w / h; closeCam.updateProjectionMatrix();
    closeCam.position.set(c.x + Math.cos(ang) * dist, TABLE_TOP + 0.2 + 0.04 * Math.sin(k), c.z + Math.sin(ang) * dist);
    closeCam.lookAt(c.x, TABLE_TOP + 0.03, c.z);
    renderer.shadowMap.autoUpdate = false;
    renderer.setScissorTest(true); renderer.setScissor(x, vh - y - h, w, h); renderer.setViewport(x, vh - y - h, w, h);
    renderer.render(scene, closeCam);
    renderer.setScissorTest(false); renderer.setViewport(0, 0, vw, vh);
    renderer.shadowMap.autoUpdate = true;
  }
  function drawCloseupFrame(g) {
    if (!closeRect || !closeup) return;
    const { x, y, w, h, e } = closeRect;
    g.save(); g.globalAlpha = e;
    g.lineWidth = 4; g.strokeStyle = 'rgba(255,248,236,.95)'; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 12;
    g.beginPath(); g.roundRect(x - 2, y - 2, w + 4, h + 4, 8); g.stroke(); g.shadowBlur = 0;
    const bh = Math.max(26, h * 0.17), grd = g.createLinearGradient(0, y + h - bh * 1.6, 0, y + h);
    grd.addColorStop(0, 'rgba(30,15,8,0)'); grd.addColorStop(1, 'rgba(30,15,8,.75)');
    g.fillStyle = grd; g.fillRect(x, y + h - bh * 1.6, w, bh * 1.6);
    g.textBaseline = 'middle'; g.textAlign = 'left';
    g.font = `400 ${Math.round(bh * 0.85)}px "Playball", Georgia, serif`; g.fillStyle = '#fff3dc';
    g.fillText(closeup.name, x + 10, y + h - bh * 0.55);
    if (closeup.perfect) {   // 右上のバッジ
      g.font = `800 ${Math.round(bh * 0.48)}px "M PLUS Rounded 1c", sans-serif`;
      const tw = g.measureText('PERFETTO!').width + 16, th = bh * 0.8;
      g.fillStyle = '#c8102e'; g.beginPath(); g.roundRect(x + w - tw - 8, y + 8, tw, th, th / 2); g.fill();
      g.fillStyle = '#ffd23f'; g.textAlign = 'center'; g.fillText('PERFETTO!', x + w - 8 - tw / 2, y + 8 + th / 2 + 1);
    }
    g.restore();
  }
  function drawOverlay() {
    const g = fxc;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, vw, vh);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const t of texts) {
      const p = t.screen ? { x: t.x * vw, y: t.y * vh } : project(t.pos);
      g.globalAlpha = clamp(t.life * 2, 0, 1);
      g.font = `800 ${t.size}px "M PLUS Rounded 1c", sans-serif`;
      const half = g.measureText(t.text).width / 2 + 6; p.x = clamp(p.x, half, vw - half);   // 画面の端で切れないように
      g.lineWidth = 5; g.strokeStyle = 'rgba(40,22,12,.85)'; g.strokeText(t.text, p.x, p.y);
      g.fillStyle = t.color; g.fillText(t.text, p.x, p.y);
    }
    g.globalAlpha = 1;
    drawCloseupFrame(g);
    if (chef.sayT > 0 && chef.say && state !== 'title') {
      chef.head.getWorldPosition(headW); headW.y += 0.42;
      const p = project(headW);
      g.font = '800 17px "M PLUS Rounded 1c", sans-serif';
      const w = g.measureText(chef.say).width + 22, bx = p.x + 14, by = p.y - 30;
      g.fillStyle = 'rgba(255,248,236,.95)'; g.beginPath(); g.roundRect(bx, by, w, 30, 10); g.fill();
      g.beginPath(); g.moveTo(bx + 8, by + 26); g.lineTo(bx - 8, by + 40); g.lineTo(bx + 22, by + 28); g.fill();
      g.fillStyle = '#b3121f'; g.textAlign = 'left'; g.fillText(chef.say, bx + 11, by + 16);
    }
  }

  // ---------- ループ ----------
  let last = performance.now(), noRender = false, freeze = false, frameNo = 0;
  function frame(now) {
    const frameMs = now - last;
    const dt = Math.min(0.05, frameMs / 1000); last = now;
    if (!noRender && !document.hidden && state !== 'paused') adaptResolution(frameMs);
    if (state !== 'paused' && !freeze) update(dt);
    // 手元のお皿（プレイヤーが持っている）
    handPos.set(0, -0.82, 0.5).unproject(camera).sub(camera.position).normalize();
    handPlate.position.copy(camBase).addScaledVector(handPos, 1.15);
    handPlate.rotation.set(0.05, time * 0.2, 0);
    handPlate.visible = handPlate.visible && (state === 'play' || state === 'title' || state === 'paused');
    if (shake > 0) camera.position.set(camBase.x + rand(-1, 1) * shake * 0.03, camBase.y + rand(-1, 1) * shake * 0.03, camBase.z);
    else camera.position.copy(camBase);
    frameNo++;
    if (!noRender && (audioReady || frameNo % 4 === 0)) { renderer.render(scene, camera); renderCloseup(); drawOverlay(); }   // 音の準備中は描画を間引く
    requestAnimationFrame(frame);
  }
  resize();
  requestAnimationFrame(frame);

  // ---------- 画面遷移 ----------
  const show = (id, on) => $(id).classList.toggle('show', on);
  function updateHud() {
    $('#hud-score').textContent = score;
    $('#hud-level').textContent = level;
    $('#hud-best').textContent = Math.max(best, score);
  }
  const ALL_SCREENS = ['#screen-title', '#screen-howto', '#screen-continue', '#screen-over', '#screen-pause'];
  // 全画面広告（アプリのみ）を出してから次の画面へ。Web 版ではすぐに進む
  let busy = false;
  async function withInterstitial(next) {
    if (busy) return;
    busy = true;
    Ads.setBanner(next === toTitle);   // 広告が閉じたあとにバナーが一瞬出ないよう、次の画面に合わせておく
    try { await Ads.showInterstitial(); } finally { busy = false; }
    next();
  }
  function startGame() {
    if (!audioReady) return;
    audio(); reset();
    Music.setTempo(1); Music.volume(0.55, 0.1); Music.restart();
    state = 'play'; handPlate.visible = true;
    ALL_SCREENS.forEach((id) => show(id, false));
    $('#hud').classList.remove('hidden');
    Ads.setBanner(false);
  }
  function showHowto() {
    state = 'howto';
    show('#screen-title', false); show('#screen-howto', true);
    Ads.setBanner(true);
  }
  // ピッツァを落としたとき：リワード広告を見ると、同じピッツァをもう一度投げてもらえる（アプリのみ）
  const canContinue = () => Ads.rewardAvailable && retries < MAX_RETRIES;
  function showContinue() {
    state = 'continue'; continueT = CONTINUE_SECS;
    $('#continue-left').textContent = t('continueLeft', { n: MAX_RETRIES - retries });
    show('#screen-continue', true);
  }
  async function acceptContinue() {
    if (state !== 'continue') return;
    state = 'adwait';
    const result = await Ads.showRewarded();
    show('#screen-continue', false);
    if (result === 'rewarded') doRetry(); else gameOver();   // 最後まで見たときだけ続けられる
  }
  function giveUp() {
    if (state !== 'continue') return;
    show('#screen-continue', false);
    gameOver();
  }
  function doRetry() {
    retries++;
    const m = lastMiss; lastMiss = null;
    if (m) decals.splice(m.decalFrom).forEach((d) => scene.remove(d));   // 落ちたピッツァを片付ける
    chef.mood = 'happy'; say('Ancora!', 1.2);
    state = 'play'; Music.volume(0.55, 0.3); Music.start();
    if (m) launchPizza(0.6, m.preset);   // 同じ着地点・同じ軌道でもう一度
    throwTimer = Math.max(throwTimer, 2.4);
  }
  function gameOver() {
    state = 'over'; Music.setTempo(0.9); Music.volume(0.3, 0.8);
    const isBest = score > best;
    if (isBest) { best = score; store.set('pizzaiolo3d.best', best); }
    $('#over-score').textContent = score;
    $('#over-catches').textContent = catches;
    $('#over-perfect').textContent = perfects;
    $('#over-combo').textContent = maxCombo;
    $('#over-best').textContent = isBest ? t('newBest') : t('best', { n: best });
    $('#over-retries').hidden = !retries; $('#over-retries').textContent = t('retries', { n: retries });
    lastResult = { score, catches, perfects, retries }; updateShare();
    updateHud();
    show('#screen-over', true);
    Ads.setBanner(true);
  }
  function pauseGame() {
    if (state !== 'play') return;
    state = 'paused'; pointerActive = false; aimMark.visible = false; show('#screen-pause', true); Music.stop();
    Ads.setBanner(true);
  }
  function resumeGame() {
    if (state !== 'paused') return;
    state = 'play'; show('#screen-pause', false); Music.start();
    Ads.setBanner(false);
  }
  function togglePause() {
    if (state === 'play') pauseGame();
    else if (state === 'paused') withInterstitial(resumeGame);   // 再開の前に全画面広告（アプリのみ）
  }
  function toTitle() {
    state = 'title'; clearWorld(); chef.mood = 'happy'; chef.sayT = 0;
    Music.setTempo(1); Music.volume(0.55, 0.3); Music.start();
    ALL_SCREENS.forEach((id) => show(id, false));
    $('#hud').classList.add('hidden');
    $('#title-best').textContent = best ? t('best', { n: best }) : '';
    show('#screen-title', true);
    Ads.setBanner(true);
  }
  $('#btn-start').addEventListener('click', () => { if (audioReady) withInterstitial(startGame); });
  $('#btn-howto').addEventListener('click', showHowto);
  $('#btn-howto-play').addEventListener('click', () => { if (audioReady) withInterstitial(startGame); });
  $('#btn-howto-back').addEventListener('click', () => withInterstitial(toTitle));
  $('#btn-continue').addEventListener('click', acceptContinue);
  $('#btn-giveup').addEventListener('click', giveUp);

  // ---------- アプリ（Capacitor）だけの機能 ----------
  const NATIVE = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  const plugin = (name) => (NATIVE && window.Capacitor.Plugins ? window.Capacitor.Plugins[name] : null);
  // 広告を出している間は音を止める（ads.js から呼ばれる）
  window.GameAudio = {
    suspend() { if (actx) actx.suspend(); },
    resume() { if (actx && !document.hidden) actx.resume(); },
  };
  // Android の戻るボタン：プレイ中はポーズ、タイトルと結果画面ではアプリを終了
  const capApp = plugin('App');
  if (capApp) capApp.addListener('backButton', () => {
    if (Ads.showing || busy) return;
    if (state === 'play') pauseGame();
    else if (state === 'paused') withInterstitial(resumeGame);
    else if (state === 'continue') giveUp();
    else if (state === 'howto') withInterstitial(toTitle);
    else if (state === 'title' || state === 'over') capApp.exitApp();
  });
  // タイトル画面：ビルド番号・プライバシーポリシー・（EU などで必要なときだけ）広告の設定
  if (window.APP_VERSION && window.APP_VERSION !== 'dev') $('#build-info').textContent = window.APP_VERSION;
  const syncPrivacyLink = () => { $('#privacy-link').href = t('privacyUrl'); };
  syncPrivacyLink(); onLangChange.push(syncPrivacyLink);
  Ads.initDone.then(() => { if (Ads.privacyOptionsRequired) $('#ad-privacy').hidden = false; });
  $('#ad-privacy').addEventListener('click', () => Ads.showPrivacyOptions());
  Ads.setBanner(true);   // タイトル画面ではバナーを出す（アプリのみ）

  // ---------- 結果のシェア ----------
  const SHARE_URL = 'https://techgym.jp/column/claude-code-game-pizzaiolo/';   // ゲームを紹介している記事
  let lastResult = { score: 0, catches: 0, perfects: 0 };
  const shareText = () => `${t('shareText', lastResult)}${lastResult.retries ? t('shareRetry', { n: lastResult.retries }) : ''} #Pizzaiolo`;
  function updateShare() {
    const text = shareText();
    $('#share-x').href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(SHARE_URL)}`;
    $('#share-line').href = `https://line.me/R/share?text=${encodeURIComponent(`${text}\n${SHARE_URL}`)}`;
    $('#share-msg').textContent = '';
  }
  async function copyShare() {
    const text = `${shareText()}\n${SHARE_URL}`;
    try { await navigator.clipboard.writeText(text); $('#share-msg').textContent = t('copied'); }
    catch {
      // クリップボードが使えない環境：文章を表示して選択してもらう
      const msg = $('#share-msg'); msg.textContent = `${t('copyFail')} ${text}`;
      try { const r = document.createRange(); r.selectNodeContents(msg); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); } catch { /* noop */ }
    }
  }
  $('#btn-share').addEventListener('click', async () => {
    const nativeShare = plugin('Share');   // アプリでは Android の共有メニュー
    if (nativeShare) {
      try { await nativeShare.share({ title: 'Pizzaiolo', text: shareText(), url: SHARE_URL, dialogTitle: t('share') }); } catch { /* キャンセル */ }
      return;
    }
    if (navigator.share) {
      try { await navigator.share({ title: 'Pizzaiolo', text: shareText(), url: SHARE_URL }); return; }
      catch (e) { if (e && e.name === 'AbortError') return; }   // キャンセルは何もしない
    }
    copyShare();   // 共有シートが使えない環境ではコピー
  });
  $('#share-copy').addEventListener('click', copyShare);
  onLangChange.push(updateShare);
  updateShare();
  // 音の書き出しが終わるまで「はじめる」を押せないようにする
  let loadPct = 0;
  function syncStartButton() {
    for (const b of [$('#btn-start'), $('#btn-howto-play')]) {
      b.disabled = !audioReady; b.classList.toggle('loading', !audioReady);
      b.textContent = audioReady ? t('start') : t('loading', { p: loadPct });
    }
  }
  onAudioProgress.push((p) => { loadPct = p; syncStartButton(); if (audioReady && state === 'title' && Music.enabled && actx) Music.start(); });
  onLangChange.push(syncStartButton);
  syncStartButton();
  setTimeout(preloadAudio, 50);   // 画面を一度描いてから書き出し開始
  $('#btn-retry').addEventListener('click', () => withInterstitial(startGame));
  $('#btn-home').addEventListener('click', () => withInterstitial(toTitle));
  $('#btn-quit').addEventListener('click', () => withInterstitial(toTitle));
  $('#btn-resume').addEventListener('click', () => withInterstitial(resumeGame));
  $('#btn-pause').addEventListener('click', pauseGame);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state === 'play') pauseGame();
    if (actx) { if (document.hidden) actx.suspend(); else actx.resume(); }
  });
  // BGM：最初に画面に触れたときから流す（ブラウザは操作前の再生を許さないため）
  const firstGesture = () => { if (state !== 'paused') Music.start(); window.removeEventListener('pointerdown', firstGesture); window.removeEventListener('keydown', firstGesture); };
  window.addEventListener('pointerdown', firstGesture); window.addEventListener('keydown', firstGesture);
  function syncMusicButtons() {
    const on = Music.enabled;
    $('#btn-music').textContent = on ? '🎵' : '🔇';
    $('#btn-music').setAttribute('aria-label', t(on ? 'bgmAriaOn' : 'bgmAriaOff'));
    $('#btn-music-title').textContent = t(on ? 'bgmOn' : 'bgmOff');
  }
  const toggleMusic = (e) => { e.stopPropagation(); audio(); Music.toggle(); if (Music.enabled && state === 'paused') Music.stop(); syncMusicButtons(); };
  $('#btn-music').addEventListener('click', toggleMusic);
  $('#btn-music-title').addEventListener('click', toggleMusic);
  syncMusicButtons();
  onLangChange.push(syncMusicButtons, () => { $('#title-best').textContent = best ? t('best', { n: best }) : ''; });
  $('#title-best').textContent = best ? t('best', { n: best }) : '';

  // @web-only-start（テスト・撮影用。アプリ用のビルドでは scripts/build-web.js が取り除く）
  function wavBase64(ch, sr) {
    const n = ch[0].length, buf = new ArrayBuffer(44 + n * 4), v = new DataView(buf);
    const w = (o, str) => { for (let i = 0; i < str.length; i++) v.setUint8(o + i, str.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 4, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 4, true);
    for (let i = 0, o = 44; i < n; i++) for (let c = 0; c < 2; c++, o += 2) v.setInt16(o, Math.max(-1, Math.min(1, ch[c][i])) * 32767, true);
    let bin = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    return btoa(bin);
  }

  // テスト・デバッグ用
  window.__pizzaiolo = {
    get state() { return state; }, get score() { return score; }, get level() { return level; },
    set noRender(v) { noRender = v; }, set freeze(v) { freeze = v; },
    get pizzas() { return pizzas; }, get lastFlick() { return lastFlick; }, get plates() { return plates; },
    throwPlate, camera, scene, makePizza, makePlate, Music, handPlate,
    async renderAudio(seconds, sfxDemo) { const buf = await Music.render(seconds, sfxDemo); const ch = [buf.getChannelData(0), buf.getChannelData(1)]; let peak = 0; for (const c of ch) for (let i = 0; i < c.length; i += 7) peak = Math.max(peak, Math.abs(c[i])); return { peak, wav: wavBase64(ch, buf.sampleRate) }; },
    step(n = 1, dt = 1 / 60) { for (let i = 0; i < n; i++) update(dt); },
    fixResolution(pr) { adaptOff = true; glPR = pr; renderer.setPixelRatio(pr); renderer.setSize(vw, vh, false); },
    quiet() { chef.sayT = 0; },
    setLevel(n) { level = n; updateHud(); }, setScore(n) { score = n; updateHud(); }, setCombo(n) { combo = n; },
    launch(delay = 0, preset = null) { launchPizza(delay, preset); }, texts: () => texts,
        setCam(px, py, pz, lx, ly, lz) { camBase.set(px, py, pz); camera.position.copy(camBase); camera.lookAt(lx, ly, lz); },
    // 目標地点に止まる速度を数値的に求めて投げる（自動テスト用）
    throwAt(x, z) {
      const o = handPlate.position, dx = x - o.x, dz = z - o.z;
      return throwPlate(dx, dz, speedFor(Math.hypot(dx, dz), o.y));
    },
  };
  // @web-only-end
})();
