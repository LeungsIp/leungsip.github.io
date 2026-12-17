/* ==========================================================================
   Aero-Chrome Arcade Core + 3 Built-in Interactive Canvas Modules
   Zero external dependencies · Web Audio API Synth · Local Achievements
   ========================================================================== */
(function () {
  'use strict';

  var STORAGE_KEY = 'aero_arcade_v1';
  var ACH_META = {
    'gp-first':  { title: '初試鋒芒',   points: 50 },
    'gp-nova':   { title: '超載脈衝',   points: 50 },
    'mb-chain':  { title: '清脆連擊',   points: 50 },
    'mb-multi':  { title: '水銀分裂',   points: 50 },
    'cs-ripple': { title: '聲光共鳴',   points: 50 },
    'cs-modes':  { title: '頻譜調校師', points: 50 }
  };

  /* ---------- Persistence ---------- */
  function defaultState() {
    return { muted: false, bestScores: {}, unlocked: [] };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      return {
        muted: Boolean(parsed.muted),
        bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {},
        unlocked: Array.isArray(parsed.unlocked) ? parsed.unlocked : []
      };
    } catch (e) {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  var state = loadState();

  /* ---------- Web Audio Synthesizer ---------- */
  var audioCtx = null;
  function getCtx() {
    if (state.muted) return null;
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { audioCtx = new AC(); } catch (e) { return null; }
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  function tone(freq, dur, type, vol, slideTo, delay) {
    var ctx = getCtx();
    if (!ctx) return;
    var t0 = ctx.currentTime + (delay || 0);
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(vol || 0.08, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  var sfx = {
    blip: function () { tone(680, 0.07, 'sine', 0.06, 880); },
    laser: function () { tone(860, 0.07, 'triangle', 0.035, 340); },
    glassHit: function (step) {
      var base = 520 + ((step || 0) % 6) * 75;
      tone(base, 0.11, 'sine', 0.075, base * 1.15);
    },
    explosion: function () {
      tone(190, 0.24, 'sawtooth', 0.07, 45);
      tone(320, 0.16, 'triangle', 0.05, 80, 0.02);
    },
    chord: function (freq) {
      tone(freq, 0.34, 'sine', 0.065, freq * 1.005);
      tone(freq * 1.5, 0.28, 'triangle', 0.028, freq * 1.5, 0.015);
    },
    achievementChime: function () {
      tone(523.25, 0.16, 'triangle', 0.08, 0, 0);
      tone(659.25, 0.16, 'triangle', 0.08, 0, 0.09);
      tone(783.99, 0.22, 'sine', 0.085, 0, 0.18);
      tone(1046.5, 0.38, 'sine', 0.09, 0, 0.28);
    }
  };

  /* ---------- Toast Notifications ---------- */
  var toastWrap = null;
  function showAchievementToast(title, pts) {
    if (!toastWrap) {
      toastWrap = document.createElement('div');
      toastWrap.className = 'ach-toast-wrap';
      toastWrap.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastWrap);
    }
    var el = document.createElement('div');
    el.className = 'ach-toast';
    el.innerHTML =
      '<div class="ach-toast__icon" aria-hidden="true">' +
        '<svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>' +
      '</div>' +
      '<div class="ach-toast__body">' +
        '<div class="ach-toast__eyebrow">ACHIEVEMENT UNLOCKED</div>' +
        '<div class="ach-toast__title"></div>' +
      '</div>' +
      '<span class="ach-toast__ap">+' + pts + ' AP</span>';
    el.querySelector('.ach-toast__title').textContent = title;
    toastWrap.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('is-show'); });
    setTimeout(function () {
      el.classList.remove('is-show');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 350);
    }, 3800);
  }

  /* ---------- UI Sync ---------- */
  function getEarnedAP() {
    var total = 0;
    state.unlocked.forEach(function (id) {
      total += (ACH_META[id] && ACH_META[id].points) || 50;
    });
    return total;
  }

  function syncUI() {
    var ap = getEarnedAP();
    document.querySelectorAll('[data-arcade-ap]').forEach(function (el) {
      var max = el.getAttribute('data-arcade-ap-max') || '300';
      el.textContent = ap + ' / ' + max + ' AP';
    });
    document.querySelectorAll('[data-arcade-ach-count]').forEach(function (el) {
      el.textContent = String(state.unlocked.length);
    });
    document.querySelectorAll('[data-ach-id]').forEach(function (el) {
      var id = el.getAttribute('data-ach-id');
      var on = state.unlocked.indexOf(id) !== -1;
      el.classList.toggle('is-unlocked', on);
      var statusEl = el.querySelector('.ach-item__status');
      if (statusEl) statusEl.textContent = on ? '已解鎖' : '未解鎖';
    });
    document.querySelectorAll('[data-arcade-best]').forEach(function (el) {
      var slug = el.getAttribute('data-arcade-best');
      var val = state.bestScores[slug];
      if (typeof val === 'number' && val > 0) {
        el.textContent = (slug === 'chrome-synth-lab' ? 'WAVES: ' : 'BEST: ') + val;
      } else {
        el.textContent = el.classList.contains('arcade-card__best') ? 'READY' : 'BEST: --';
      }
    });

    var sfxBtn = document.getElementById('arcade-sfx-toggle');
    if (sfxBtn) {
      sfxBtn.setAttribute('aria-pressed', String(state.muted));
      var lbl = sfxBtn.querySelector('span');
      if (lbl) lbl.textContent = state.muted ? '音效: 關' : '音效: 開';
    }
    var cabMute = document.getElementById('cabinet-mute');
    if (cabMute) {
      cabMute.setAttribute('aria-pressed', String(state.muted));
      cabMute.setAttribute('aria-label', state.muted ? '開啟音效' : '靜音');
    }
  }

  function unlock(id) {
    if (state.unlocked.indexOf(id) !== -1) return false;
    state.unlocked.push(id);
    saveState();
    var domItem = document.querySelector('[data-ach-id="' + id + '"] strong');
    var title = (domItem && domItem.textContent) || (ACH_META[id] && ACH_META[id].title) || id;
    var pts = (ACH_META[id] && ACH_META[id].points) || 50;
    sfx.achievementChime();
    showAchievementToast(title, pts);
    syncUI();
    return true;
  }

  function updateBest(slug, score) {
    var prev = state.bestScores[slug] || 0;
    if (score > prev) {
      state.bestScores[slug] = score;
      saveState();
      syncUI();
    }
    return state.bestScores[slug] || 0;
  }

  window.AeroArcade = { sfx: sfx, unlock: unlock, updateBest: updateBest, syncUI: syncUI };

  /* ---------- Lobby Controls (/arcade/) ---------- */
  var achToggle = document.getElementById('arcade-ach-toggle');
  var achDrawer = document.getElementById('arcade-ach-drawer');
  if (achToggle && achDrawer) {
    achToggle.addEventListener('click', function () {
      var open = achDrawer.hidden;
      achDrawer.hidden = !open;
      achToggle.setAttribute('aria-expanded', String(open));
      sfx.blip();
    });
  }

  var sfxToggle = document.getElementById('arcade-sfx-toggle');
  if (sfxToggle) {
    sfxToggle.addEventListener('click', function () {
      state.muted = !state.muted;
      saveState();
      syncUI();
      if (!state.muted) sfx.blip();
    });
  }

  var resetDataBtn = document.getElementById('arcade-reset-data');
  if (resetDataBtn) {
    resetDataBtn.addEventListener('click', function () {
      state.bestScores = {};
      state.unlocked = [];
      saveState();
      syncUI();
      sfx.blip();
    });
  }

  document.querySelectorAll('.blade-tab').forEach(function (tab) {
    tab.addEventListener('click', function () { sfx.blip(); });
  });

  /* ---------- Cabinet Chrome Controls ---------- */
  var cabinet = document.getElementById('arcade-cabinet');
  var cabMute = document.getElementById('cabinet-mute');
  var cabReset = document.getElementById('cabinet-reset');
  var cabFull = document.getElementById('cabinet-fullscreen');
  var cabHud = document.getElementById('cabinet-hud');
  var stage = document.getElementById('arcade-stage');
  var activeModule = null;

  function setHud(text) {
    if (cabHud) cabHud.textContent = text;
  }

  if (cabMute) {
    cabMute.addEventListener('click', function () {
      state.muted = !state.muted;
      saveState();
      syncUI();
      if (!state.muted) sfx.blip();
    });
  }

  if (cabReset) {
    cabReset.addEventListener('click', function () {
      sfx.blip();
      if (activeModule && activeModule.reset) activeModule.reset();
    });
  }

  function syncFullscreenBtn() {
    if (!cabFull || !cabinet) return;
    var active = cabinet.classList.contains('is-maximized');
    cabFull.setAttribute('aria-pressed', String(active));
    cabFull.setAttribute('aria-label', active ? '退出滿版' : '切換滿版模式');
    document.documentElement.style.overflow = active ? 'hidden' : '';
    document.documentElement.classList.toggle('arcade-maximized', active);
  }

  if (cabFull && cabinet) {
    cabFull.addEventListener('click', function () {
      sfx.blip();
      cabinet.classList.toggle('is-maximized');
      syncFullscreenBtn();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && cabinet.classList.contains('is-maximized')) {
        cabinet.classList.remove('is-maximized');
        syncFullscreenBtn();
      }
    });
  }

  syncUI();

  if (!stage) return;

  /* ---------- Canvas Mounting Helper ---------- */
  function createStageCanvas() {
    var canvas = document.createElement('canvas');
    canvas.className = 'cabinet__canvas';
    stage.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    var size = { w: 640, h: 400 };

    function resize() {
      var rect = stage.getBoundingClientRect();
      var w = Math.max(300, Math.round(rect.width));
      var h = Math.max(220, Math.round(rect.height));
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      size.w = w;
      size.h = h;
    }

    resize();
    if ('ResizeObserver' in window) {
      new ResizeObserver(resize).observe(stage);
    } else {
      window.addEventListener('resize', resize);
    }
    return { canvas: canvas, ctx: ctx, size: size, resize: resize };
  }

  function createOverlay(eyebrow, title, desc, btnId, btnText) {
    var wrap = document.createElement('div');
    wrap.className = 'stage-overlay';
    wrap.innerHTML =
      '<div class="stage-overlay__card">' +
        '<div class="stage-overlay__eyebrow"></div>' +
        '<h3 class="stage-overlay__title"></h3>' +
        '<p class="stage-overlay__desc"></p>' +
        '<div class="stage-overlay__score" hidden></div>' +
        '<button class="btn btn--grass" type="button" id="' + btnId + '">' +
          '<svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"/></svg>' +
          '<span>' + btnText + '</span>' +
        '</button>' +
      '</div>';
    wrap.querySelector('.stage-overlay__eyebrow').textContent = eyebrow;
    wrap.querySelector('.stage-overlay__title').textContent = title;
    wrap.querySelector('.stage-overlay__desc').textContent = desc;
    stage.appendChild(wrap);
    return wrap;
  }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  /* ========================================================================
     MODULE 1: Geometry Pulse DX (geometry-pulse)
     ======================================================================== */
  function initGeometryPulse(slug) {
    var env = createStageCanvas();
    var canvas = env.canvas, ctx = env.ctx, size = env.size;
    var overlay = createOverlay(
      'XBLA // 01 · TWIN-STYLE ARENA',
      '幾何脈衝 DX',
      'WASD / 方向鍵或拖曳閃避晶體；滑鼠瞄準或自動鎖定連發，滿能時按 Space 或點 NOVA 鍵施放全螢幕震波！',
      'gp-start-btn',
      '啟動機台 START'
    );
    var startBtn = document.getElementById('gp-start-btn');
    var scoreBox = overlay.querySelector('.stage-overlay__score');
    var titleEl = overlay.querySelector('.stage-overlay__title');
    var descEl = overlay.querySelector('.stage-overlay__desc');

    var novaBtn = document.createElement('button');
    novaBtn.type = 'button';
    novaBtn.id = 'gp-nova-btn';
    novaBtn.className = 'stage-nova-btn';
    novaBtn.innerHTML = '<svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/></svg><span>NOVA 震波</span>';
    novaBtn.hidden = true;
    stage.appendChild(novaBtn);

    var keys = {};
    var pointer = { x: size.w * 0.65, y: size.h * 0.5, active: false, dragging: false };
    var running = false;
    var score = 0;
    var mult = 1;
    var shields = 3;
    var novaCharge = 100;
    var wave = 1;
    var fireCd = 0;
    var spawnCd = 0.6;
    var invuln = 0;
    var shotCount = 0;
    var player = { x: 320, y: 200, vx: 0, vy: 0, angle: 0 };
    var bullets = [], enemies = [], orbs = [], particles = [], shockwaves = [];
    var bgNodes = [];

    for (var i = 0; i < 18; i++) {
      bgNodes.push({
        x: Math.random(), y: Math.random(),
        r: 4 + Math.random() * 14,
        sp: 0.015 + Math.random() * 0.03,
        ph: Math.random() * Math.PI * 2
      });
    }

    function updateHud() {
      setHud('SCORE ' + score + ' · x' + mult + ' · SHD ' + shields + ' · NOVA ' + Math.floor(novaCharge) + '%');
      novaBtn.disabled = novaCharge < 100;
      novaBtn.querySelector('span').textContent = novaCharge >= 100 ? 'NOVA 震波' : '充能 ' + Math.floor(novaCharge) + '%';
    }

    function startGame() {
      sfx.blip();
      score = 0;
      mult = 1;
      shields = 3;
      novaCharge = 100;
      wave = 1;
      invuln = 0.8;
      spawnCd = 0.35;
      player.x = size.w * 0.5;
      player.y = size.h * 0.5;
      player.vx = 0;
      player.vy = 0;
      bullets = [];
      enemies = [];
      orbs = [];
      particles = [];
      shockwaves = [];
      running = true;
      overlay.hidden = true;
      novaBtn.hidden = false;
      for (var k = 0; k < 4; k++) spawnEnemy();
      updateHud();
    }

    function gameOver() {
      running = false;
      novaBtn.hidden = true;
      sfx.explosion();
      var best = updateBest(slug, score);
      titleEl.textContent = '機體護盾歸零';
      descEl.textContent = '點擊下方按鈕再次出擊，挑戰更高連擊倍率。';
      scoreBox.hidden = false;
      scoreBox.textContent = '本局得分: ' + score + ' · 最高紀錄: ' + best;
      startBtn.querySelector('span').textContent = '再玩一次 RETRY';
      overlay.hidden = false;
      updateHud();
    }

    function burst(x, y, color, count) {
      for (var i = 0; i < count; i++) {
        var ang = Math.random() * Math.PI * 2;
        var sp = 60 + Math.random() * 190;
        particles.push({ x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 0.45 + Math.random() * 0.3, max: 0.75, color: color, r: 2 + Math.random() * 3 });
      }
    }

    function spawnEnemy() {
      var side = Math.floor(Math.random() * 4);
      var x = 0, y = 0;
      if (side === 0) { x = Math.random() * size.w; y = -22; }
      else if (side === 1) { x = size.w + 22; y = Math.random() * size.h; }
      else if (side === 2) { x = Math.random() * size.w; y = size.h + 22; }
      else { x = -22; y = Math.random() * size.h; }
      var roll = Math.random();
      var kind = roll < 0.55 ? 0 : (roll < 0.85 ? 1 : 2);
      enemies.push({
        x: x, y: y,
        kind: kind,
        hp: kind === 2 ? 3 : (kind === 1 ? 2 : 1),
        r: kind === 2 ? 18 : (kind === 1 ? 14 : 12),
        speed: kind === 1 ? 115 + wave * 6 : (kind === 2 ? 72 + wave * 4 : 90 + wave * 5),
        rot: Math.random() * Math.PI * 2
      });
    }

    function destroyEnemy(e, idx) {
      enemies.splice(idx, 1);
      var pts = (e.kind === 2 ? 60 : (e.kind === 1 ? 40 : 25)) * mult;
      score += pts;
      if (score >= 300) unlock('gp-first');
      if (score >= 1200) unlock('gp-nova');
      updateBest(slug, score);
      sfx.glassHit(e.kind * 2);
      burst(e.x, e.y, e.kind === 1 ? '#8ff76e' : '#5de8ff', 12);
      var dropCount = e.kind === 2 ? 3 : 1;
      for (var d = 0; d < dropCount; d++) {
        orbs.push({
          x: e.x + (Math.random() - 0.5) * 14,
          y: e.y + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 40,
          vy: (Math.random() - 0.5) * 40,
          life: 8
        });
      }
    }

    function triggerNova() {
      if (!running || novaCharge < 100) return;
      novaCharge = 0;
      shockwaves.push({ x: player.x, y: player.y, r: 16, maxR: Math.hypot(size.w, size.h) * 0.72, alpha: 1 });
      sfx.explosion();
      sfx.chord(523.25);
      unlock('gp-nova');
      for (var i = enemies.length - 1; i >= 0; i--) {
        if (Math.hypot(enemies[i].x - player.x, enemies[i].y - player.y) < 340) {
          destroyEnemy(enemies[i], i);
        }
      }
      updateHud();
    }

    startBtn.addEventListener('click', startGame);
    novaBtn.addEventListener('click', triggerNova);

    window.addEventListener('keydown', function (e) {
      keys[e.code] = true;
      if (running && (e.code === 'Space' || e.code.indexOf('Arrow') === 0)) {
        if (document.activeElement && document.activeElement.tagName === 'BUTTON') return;
        e.preventDefault();
        if (e.code === 'Space') triggerNova();
      }
    });
    window.addEventListener('keyup', function (e) { keys[e.code] = false; });

    function updatePointerPos(e) {
      var rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    }
    canvas.addEventListener('pointerdown', function (e) {
      updatePointerPos(e);
      pointer.active = true;
      if (e.pointerType !== 'mouse') pointer.dragging = true;
    });
    canvas.addEventListener('pointermove', function (e) {
      updatePointerPos(e);
      pointer.active = true;
    });
    window.addEventListener('pointerup', function () { pointer.dragging = false; });

    var last = performance.now();
    function tick(now) {
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      var w = size.w, h = size.h;

      // Background deep-aqua glass arena
      var bg = ctx.createRadialGradient(w * 0.5, h * 0.3, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
      bg.addColorStop(0, '#0f5680');
      bg.addColorStop(0.55, '#072d4d');
      bg.addColorStop(1, '#04162b');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle curved sonar rings
      ctx.strokeStyle = 'rgba(130, 232, 255, 0.1)';
      ctx.lineWidth = 1;
      for (var ring = 1; ring <= 4; ring++) {
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, ring * Math.min(w, h) * 0.16, 0, Math.PI * 2);
        ctx.stroke();
      }
      bgNodes.forEach(function (b) {
        b.y -= b.sp * dt;
        if (b.y < -0.08) b.y = 1.08;
        var bx = b.x * w + Math.sin(now * 0.001 + b.ph) * 14;
        var by = b.y * h;
        ctx.beginPath();
        ctx.arc(bx, by, b.r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(175, 245, 255, 0.16)';
        ctx.stroke();
      });

      if (running) {
        // Movement
        var mx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
        var my = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
        if (mx || my) {
          var len = Math.hypot(mx, my);
          player.vx = (mx / len) * 265;
          player.vy = (my / len) * 265;
        } else if (pointer.dragging) {
          player.vx = (pointer.x - player.x) * 8;
          player.vy = (pointer.y - player.y) * 8;
        } else {
          player.vx *= 0.85;
          player.vy *= 0.85;
        }
        player.x = clamp(player.x + player.vx * dt, 22, w - 22);
        player.y = clamp(player.y + player.vy * dt, 22, h - 22);

        // Aim: toward nearest enemy on touch/keyboard, or pointer if mouse moved
        var aimAngle = player.angle;
        if (enemies.length > 0 && (!pointer.active || pointer.dragging)) {
          var bestD = Infinity, bestE = enemies[0];
          enemies.forEach(function (en) {
            var d = Math.hypot(en.x - player.x, en.y - player.y);
            if (d < bestD) { bestD = d; bestE = en; }
          });
          aimAngle = Math.atan2(bestE.y - player.y, bestE.x - player.x);
        } else if (pointer.active) {
          aimAngle = Math.atan2(pointer.y - player.y, pointer.x - player.x);
        }
        player.angle = aimAngle;

        // Auto fire
        fireCd -= dt;
        if (fireCd <= 0) {
          fireCd = 0.14;
          var cos = Math.cos(aimAngle), sin = Math.sin(aimAngle);
          var px = -sin * 6, py = cos * 6;
          bullets.push({ x: player.x + cos * 16 + px, y: player.y + sin * 16 + py, vx: cos * 540, vy: sin * 540 });
          bullets.push({ x: player.x + cos * 16 - px, y: player.y + sin * 16 - py, vx: cos * 540, vy: sin * 540 });
          shotCount++;
          if (shotCount % 3 === 0) sfx.laser();
        }

        // Spawn enemies
        wave = 1 + Math.floor(score / 450);
        spawnCd -= dt;
        if (spawnCd <= 0 && enemies.length < 18 + wave * 2) {
          spawnEnemy();
          spawnCd = Math.max(0.32, 1.15 - wave * 0.09);
        }

        if (invuln > 0) invuln -= dt;

        // Update bullets
        for (var bi = bullets.length - 1; bi >= 0; bi--) {
          var bu = bullets[bi];
          bu.x += bu.vx * dt;
          bu.y += bu.vy * dt;
          if (bu.x < -20 || bu.x > w + 20 || bu.y < -20 || bu.y > h + 20) {
            bullets.splice(bi, 1);
            continue;
          }
          var hit = false;
          for (var ei = enemies.length - 1; ei >= 0; ei--) {
            var en = enemies[ei];
            if (Math.hypot(bu.x - en.x, bu.y - en.y) < en.r + 5) {
              en.hp -= 1;
              hit = true;
              burst(bu.x, bu.y, '#9bf5ff', 4);
              if (en.hp <= 0) destroyEnemy(en, ei);
              break;
            }
          }
          if (hit) bullets.splice(bi, 1);
        }

        // Update enemies
        for (var ej = enemies.length - 1; ej >= 0; ej--) {
          var e = enemies[ej];
          var ang = Math.atan2(player.y - e.y, player.x - e.x);
          e.x += Math.cos(ang) * e.speed * dt;
          e.y += Math.sin(ang) * e.speed * dt;
          e.rot += dt * (e.kind === 2 ? 3.5 : 1.8);
          if (invuln <= 0 && Math.hypot(e.x - player.x, e.y - player.y) < e.r + 13) {
            shields -= 1;
            mult = 1;
            invuln = 1.6;
            enemies.splice(ej, 1);
            burst(player.x, player.y, '#ffffff', 16);
            shockwaves.push({ x: player.x, y: player.y, r: 12, maxR: 150, alpha: 0.9 });
            if (shields <= 0) {
              gameOver();
              break;
            } else {
              sfx.explosion();
            }
          }
        }

        // Update energy orbs
        for (var oi = orbs.length - 1; oi >= 0; oi--) {
          var ob = orbs[oi];
          ob.life -= dt;
          var dist = Math.hypot(player.x - ob.x, player.y - ob.y);
          if (dist < 130) {
            ob.x += ((player.x - ob.x) / (dist || 1)) * 280 * dt;
            ob.y += ((player.y - ob.y) / (dist || 1)) * 280 * dt;
          } else {
            ob.x += ob.vx * dt;
            ob.y += ob.vy * dt;
          }
          if (dist < 20) {
            orbs.splice(oi, 1);
            score += 15 * mult;
            mult = Math.min(8, mult + 1);
            novaCharge = Math.min(100, novaCharge + 14);
            if (score >= 300) unlock('gp-first');
            if (score >= 1200) unlock('gp-nova');
            updateBest(slug, score);
            sfx.blip();
          } else if (ob.life <= 0) {
            orbs.splice(oi, 1);
          }
        }

        updateHud();
      } else {
        player.x = w * 0.5 + Math.cos(now * 0.0012) * 32;
        player.y = h * 0.5 + Math.sin(now * 0.0016) * 18;
        player.angle = now * 0.001;
      }

      // Shockwaves
      for (var si = shockwaves.length - 1; si >= 0; si--) {
        var sw = shockwaves[si];
        sw.r += 540 * dt;
        sw.alpha = Math.max(0, 1 - sw.r / sw.maxR);
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(130, 248, 175, ' + sw.alpha + ')';
        ctx.lineWidth = 4;
        ctx.stroke();
        if (sw.r >= sw.maxR) shockwaves.splice(si, 1);
      }

      // Energy Orbs
      orbs.forEach(function (ob) {
        ctx.beginPath();
        ctx.arc(ob.x, ob.y, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = '#92ff66';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });

      // Bullets
      ctx.fillStyle = '#8ef4ff';
      bullets.forEach(function (bu) {
        ctx.beginPath();
        ctx.arc(bu.x, bu.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      });

      // Enemies
      enemies.forEach(function (e) {
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.rotate(e.rot);
        ctx.beginPath();
        var sides = e.kind === 2 ? 6 : (e.kind === 1 ? 4 : 3);
        for (var k = 0; k < sides; k++) {
          var a = (k / sides) * Math.PI * 2;
          var px = Math.cos(a) * e.r, py = Math.sin(a) * e.r;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = e.kind === 2 ? 'rgba(188, 224, 248, 0.35)' : (e.kind === 1 ? 'rgba(126, 238, 102, 0.35)' : 'rgba(65, 220, 255, 0.35)');
        ctx.fill();
        ctx.strokeStyle = e.kind === 2 ? '#e6f5ff' : (e.kind === 1 ? '#9eff7a' : '#73eeff');
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      });

      // Particles
      for (var pi = particles.length - 1; pi >= 0; pi--) {
        var pt = particles[pi];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
        ctx.globalAlpha = Math.max(0, pt.life / pt.max);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        if (pt.life <= 0) particles.splice(pi, 1);
      }

      // Chrome Delta Ship
      if (!running || invuln <= 0 || Math.floor(invuln * 14) % 2 === 0) {
        ctx.save();
        ctx.translate(player.x, player.y);
        ctx.rotate(player.angle);
        var shipGrad = ctx.createLinearGradient(-14, -12, 16, 12);
        shipGrad.addColorStop(0, '#ffffff');
        shipGrad.addColorStop(0.5, '#9ab7cf');
        shipGrad.addColorStop(1, '#4ad5ff');
        ctx.beginPath();
        ctx.moveTo(17, 0);
        ctx.lineTo(-12, -11);
        ctx.lineTo(-7, 0);
        ctx.lineTo(-12, 11);
        ctx.closePath();
        ctx.fillStyle = shipGrad;
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }

      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    return {
      isPlaying: function () { return running; },
      reset: startGame
    };
  }

  /* ========================================================================
     MODULE 2: Mercury Breaker (mercury-breaker)
     ======================================================================== */
  function initMercuryBreaker(slug) {
    var env = createStageCanvas();
    var canvas = env.canvas, ctx = env.ctx, size = env.size;
    var overlay = createOverlay(
      'XBLA // 02 · CHROME PHYSICS',
      '水銀破磚台',
      '移動滑鼠、拖曳或按 A/D、←/→ 控制鈦銀磁力擋板，點擊或按空白鍵彈射液態水銀球擊碎玻璃磚！',
      'mb-start-btn',
      '啟動機台 START'
    );
    var startBtn = document.getElementById('mb-start-btn');
    var scoreBox = overlay.querySelector('.stage-overlay__score');
    var titleEl = overlay.querySelector('.stage-overlay__title');
    var descEl = overlay.querySelector('.stage-overlay__desc');

    var running = false;
    var score = 0;
    var lives = 3;
    var wave = 1;
    var wideTimer = 0;
    var paddle = { x: size.w * 0.5, w: 108, h: 14 };
    var balls = [], bricks = [], capsules = [], sparks = [];
    var keys = {};

    function updateHud() {
      setHud('SCORE ' + score + ' · WAVE ' + wave + ' · BALLS ' + lives);
    }

    function buildBricks() {
      bricks = [];
      var cols = 8, rows = 5;
      var padX = 24, gap = 7;
      var bw = (size.w - padX * 2 - gap * (cols - 1)) / cols;
      var bh = 22;
      var colors = [
        { fill: 'rgba(195, 224, 245, 0.82)', stroke: '#ffffff', hp: 2 },
        { fill: 'rgba(65, 215, 255, 0.72)', stroke: '#c7f9ff', hp: 1 },
        { fill: 'rgba(110, 232, 95, 0.72)', stroke: '#e8ffd8', hp: 1 },
        { fill: 'rgba(42, 162, 235, 0.74)', stroke: '#b8ecff', hp: 1 },
        { fill: 'rgba(85, 225, 200, 0.74)', stroke: '#dcfff8', hp: 1 }
      ];
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var cfg = colors[r % colors.length];
          bricks.push({
            x: padX + c * (bw + gap),
            y: 44 + r * (bh + gap),
            w: bw,
            h: bh,
            hp: cfg.hp,
            row: r,
            fill: cfg.fill,
            stroke: cfg.stroke
          });
        }
      }
    }

    function spawnBall(stuck) {
      balls.push({
        x: paddle.x,
        y: size.h - 36 - 8,
        vx: (Math.random() > 0.5 ? 1 : -1) * 185,
        vy: -290,
        r: 8,
        stuck: Boolean(stuck),
        trail: []
      });
    }

    function launchStuckBalls() {
      if (!running) return;
      var launched = false;
      balls.forEach(function (b) {
        if (b.stuck) {
          b.stuck = false;
          b.vx = (Math.random() - 0.5) * 180 || 120;
          b.vy = -310;
          launched = true;
        }
      });
      if (launched) sfx.blip();
    }

    function startGame() {
      sfx.blip();
      score = 0;
      lives = 3;
      wave = 1;
      wideTimer = 0;
      paddle.x = size.w * 0.5;
      balls = [];
      capsules = [];
      sparks = [];
      buildBricks();
      spawnBall(true);
      running = true;
      overlay.hidden = true;
      updateHud();
    }

    function gameOver() {
      running = false;
      sfx.explosion();
      var best = updateBest(slug, score);
      titleEl.textContent = '水銀球已耗盡';
      descEl.textContent = '再來一局，試著接住 MULTI 與 WIDE 能量膠囊！';
      scoreBox.hidden = false;
      scoreBox.textContent = '本局得分: ' + score + ' · 最高紀錄: ' + best;
      startBtn.querySelector('span').textContent = '再玩一次 RETRY';
      overlay.hidden = false;
      updateHud();
    }

    startBtn.addEventListener('click', startGame);

    function movePaddleClient(clientX) {
      var rect = canvas.getBoundingClientRect();
      paddle.x = clamp(clientX - rect.left, paddle.w * 0.5 + 8, size.w - paddle.w * 0.5 - 8);
    }
    canvas.addEventListener('pointerdown', function (e) {
      movePaddleClient(e.clientX);
      launchStuckBalls();
    });
    canvas.addEventListener('pointermove', function (e) {
      if (running) movePaddleClient(e.clientX);
    });
    window.addEventListener('keydown', function (e) {
      keys[e.code] = true;
      if (running && (e.code === 'Space' || e.code === 'ArrowLeft' || e.code === 'ArrowRight')) {
        if (document.activeElement && document.activeElement.tagName === 'BUTTON') return;
        e.preventDefault();
        if (e.code === 'Space') launchStuckBalls();
      }
    });
    window.addEventListener('keyup', function (e) { keys[e.code] = false; });

    var last = performance.now();
    function tick(now) {
      var dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      var w = size.w, h = size.h;

      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#105c8a');
      bg.addColorStop(0.55, '#093458');
      bg.addColorStop(1, '#041a31');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      if (bricks.length === 0 && !running) buildBricks();

      if (running) {
        if (wideTimer > 0) wideTimer -= dt;
        paddle.w = clamp(w * (wideTimer > 0 ? 0.25 : 0.17), 82, 190);
        var km = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
        if (km !== 0) {
          paddle.x = clamp(paddle.x + km * 440 * dt, paddle.w * 0.5 + 8, w - paddle.w * 0.5 - 8);
        }

        var py = h - 32;
        for (var bi = balls.length - 1; bi >= 0; bi--) {
          var b = balls[bi];
          if (b.stuck) {
            b.x = paddle.x;
            b.y = py - b.r - 2;
            continue;
          }
          b.trail.push({ x: b.x, y: b.y });
          if (b.trail.length > 7) b.trail.shift();

          b.x += b.vx * dt;
          b.y += b.vy * dt;

          if (b.x - b.r < 6) { b.x = 6 + b.r; b.vx = Math.abs(b.vx); sfx.glassHit(0); }
          if (b.x + b.r > w - 6) { b.x = w - 6 - b.r; b.vx = -Math.abs(b.vx); sfx.glassHit(1); }
          if (b.y - b.r < 6) { b.y = 6 + b.r; b.vy = Math.abs(b.vy); sfx.glassHit(2); }

          // Paddle bounce
          if (b.vy > 0 && b.y + b.r >= py && b.y - b.r <= py + paddle.h && b.x >= paddle.x - paddle.w * 0.5 - 4 && b.x <= paddle.x + paddle.w * 0.5 + 4) {
            var hitOffset = (b.x - paddle.x) / (paddle.w * 0.5);
            var speed = Math.min(440, Math.hypot(b.vx, b.vy) * 1.015);
            var bounceAngle = hitOffset * (Math.PI * 0.36);
            b.vx = Math.sin(bounceAngle) * speed;
            b.vy = -Math.cos(bounceAngle) * speed;
            b.y = py - b.r - 1;
            sfx.glassHit(3);
          }

          // Brick collisions
          for (var ki = bricks.length - 1; ki >= 0; ki--) {
            var br = bricks[ki];
            var nx = clamp(b.x, br.x, br.x + br.w);
            var ny = clamp(b.y, br.y, br.y + br.h);
            var dx = b.x - nx, dy = b.y - ny;
            if (dx * dx + dy * dy <= b.r * b.r) {
              if (Math.abs(dx) > Math.abs(dy)) b.vx = -b.vx;
              else b.vy = -b.vy;
              br.hp -= 1;
              sfx.glassHit(br.row);
              if (br.hp <= 0) {
                bricks.splice(ki, 1);
                score += 45 + wave * 5;
                if (score >= 400) unlock('mb-chain');
                updateBest(slug, score);
                for (var s = 0; s < 8; s++) {
                  sparks.push({ x: br.x + br.w * 0.5, y: br.y + br.h * 0.5, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.5) * 160, life: 0.45 });
                }
                if (Math.random() < 0.22) {
                  capsules.push({ x: br.x + br.w * 0.5, y: br.y + br.h * 0.5, vy: 120, kind: Math.random() < 0.55 ? 'MULTI' : 'WIDE' });
                }
              }
              break;
            }
          }

          if (b.y - b.r > h + 16) {
            balls.splice(bi, 1);
          }
        }

        if (balls.length === 0) {
          lives -= 1;
          if (lives <= 0) {
            gameOver();
          } else {
            sfx.explosion();
            spawnBall(true);
          }
        }

        if (bricks.length === 0 && running) {
          wave += 1;
          score += 200;
          unlock('mb-multi');
          if (score >= 400) unlock('mb-chain');
          updateBest(slug, score);
          sfx.achievementChime();
          buildBricks();
          balls = [];
          spawnBall(true);
        }

        // Capsules
        for (var ci = capsules.length - 1; ci >= 0; ci--) {
          var cap = capsules[ci];
          cap.y += cap.vy * dt;
          if (cap.y >= py - 10 && cap.y <= py + paddle.h + 10 && Math.abs(cap.x - paddle.x) <= paddle.w * 0.5 + 16) {
            capsules.splice(ci, 1);
            sfx.chord(659.25);
            if (cap.kind === 'WIDE') {
              wideTimer = 12;
            } else {
              unlock('mb-multi');
              var ref = balls[0];
              if (ref) {
                ref.stuck = false;
                balls.push({ x: ref.x, y: ref.y, vx: ref.vx + 95, vy: -Math.abs(ref.vy), r: 8, stuck: false, trail: [] });
                balls.push({ x: ref.x, y: ref.y, vx: ref.vx - 95, vy: -Math.abs(ref.vy), r: 8, stuck: false, trail: [] });
              }
            }
          } else if (cap.y > h + 20) {
            capsules.splice(ci, 1);
          }
        }

        updateHud();
      } else {
        paddle.x = w * 0.5 + Math.sin(now * 0.0014) * (w * 0.16);
      }

      // Draw bricks
      bricks.forEach(function (br) {
        ctx.fillStyle = br.fill;
        ctx.fillRect(br.x, br.y, br.w, br.h);
        ctx.fillStyle = 'rgba(255,255,255,0.34)';
        ctx.fillRect(br.x + 2, br.y + 2, br.w - 4, br.h * 0.4);
        ctx.strokeStyle = br.stroke;
        ctx.lineWidth = 1.4;
        ctx.strokeRect(br.x, br.y, br.w, br.h);
      });

      // Capsules
      capsules.forEach(function (cap) {
        ctx.fillStyle = cap.kind === 'MULTI' ? '#79f260' : '#4ee6ff';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(cap.x - 24, cap.y - 10, 48, 20, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#06263d';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(cap.kind, cap.x, cap.y + 0.5);
      });

      // Sparks
      for (var si = sparks.length - 1; si >= 0; si--) {
        var sp = sparks[si];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.life -= dt;
        ctx.globalAlpha = Math.max(0, sp.life / 0.45);
        ctx.fillStyle = '#bdf8ff';
        ctx.fillRect(sp.x - 2, sp.y - 2, 4, 4);
        ctx.globalAlpha = 1;
        if (sp.life <= 0) sparks.splice(si, 1);
      }

      // Brushed titanium paddle
      var px = paddle.x - paddle.w * 0.5, pyDraw = h - 32;
      var pGrad = ctx.createLinearGradient(0, pyDraw, 0, pyDraw + paddle.h);
      pGrad.addColorStop(0, '#ffffff');
      pGrad.addColorStop(0.5, '#9eb5ca');
      pGrad.addColorStop(1, '#58748f');
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.roundRect(px, pyDraw, paddle.w, paddle.h, 7);
      ctx.fill();
      ctx.strokeStyle = '#dff5ff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Liquid mercury balls
      balls.forEach(function (b) {
        b.trail.forEach(function (tr, idx) {
          ctx.beginPath();
          ctx.arc(tr.x, tr.y, b.r * (idx + 1) / 8, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(180, 238, 255, ' + (idx * 0.05) + ')';
          ctx.fill();
        });
        var mg = ctx.createRadialGradient(b.x - 2.5, b.y - 2.5, 1, b.x, b.y, b.r);
        mg.addColorStop(0, '#ffffff');
        mg.addColorStop(0.45, '#c6deef');
        mg.addColorStop(1, '#3f6282');
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = mg;
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      });

      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    return {
      isPlaying: function () { return running; },
      reset: startGame
    };
  }

  /* ========================================================================
     MODULE 3: Chrome Synth Lab (chrome-synth)
     ======================================================================== */
  function initChromeSynth(slug) {
    var env = createStageCanvas();
    var canvas = env.canvas, ctx = env.ctx, size = env.size;

    // 2D Wave simulation grid
    var gw = 96, gh = 60;
    var buf1 = new Float32Array(gw * gh);
    var buf2 = new Float32Array(gw * gh);
    var off = document.createElement('canvas');
    off.width = gw;
    off.height = gh;
    var offCtx = off.getContext('2d');
    var imgData = offCtx.createImageData(gw, gh);

    var mode = 'chrome';
    var damping = 0.968;
    var intensity = 1.05;
    var autoPulse = true;
    var autoTimer = 0;
    var lastSoundAt = 0;
    var ripplesCount = 0;
    var modesVisited = { chrome: true };
    var scale = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25];

    // Mount hardware controls into slot
    var slot = document.getElementById('cabinet-controls-slot');
    if (slot) {
      slot.hidden = false;
      slot.innerHTML =
        '<div class="synth-bar">' +
          '<div class="synth-modes" role="group" aria-label="渲染模式">' +
            '<button class="synth-btn is-active" type="button" data-synth-mode="chrome" id="synth-mode-chrome">液態水銀</button>' +
            '<button class="synth-btn" type="button" data-synth-mode="aqua" id="synth-mode-aqua">水光焦散</button>' +
            '<button class="synth-btn" type="button" data-synth-mode="blade" id="synth-mode-blade">光刃頻譜</button>' +
          '</div>' +
          '<div class="synth-sliders">' +
            '<label class="synth-slider"><span>波紋延展</span><input type="range" id="synth-damping" min="0.93" max="0.988" step="0.002" value="0.968"></label>' +
            '<label class="synth-slider"><span>金屬反射</span><input type="range" id="synth-intensity" min="0.6" max="1.6" step="0.05" value="1.05"></label>' +
            '<button class="synth-btn is-active" type="button" data-synth-action="auto" id="synth-auto-btn" aria-pressed="true">AUTO 律動</button>' +
            '<button class="synth-btn" type="button" data-synth-action="drop" id="synth-drop-btn">投下水滴 DROP</button>' +
          '</div>' +
        '</div>';

      slot.querySelectorAll('[data-synth-mode]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          mode = btn.getAttribute('data-synth-mode');
          modesVisited[mode] = true;
          slot.querySelectorAll('[data-synth-mode]').forEach(function (b) {
            b.classList.toggle('is-active', b === btn);
          });
          sfx.blip();
          updateHudText();
          if (modesVisited.chrome && modesVisited.aqua && modesVisited.blade) {
            unlock('cs-modes');
          }
        });
      });

      var dampInput = document.getElementById('synth-damping');
      var intInput = document.getElementById('synth-intensity');
      var autoBtn = document.getElementById('synth-auto-btn');
      var dropBtn = document.getElementById('synth-drop-btn');

      if (dampInput) dampInput.addEventListener('input', function () { damping = parseFloat(dampInput.value); });
      if (intInput) intInput.addEventListener('input', function () { intensity = parseFloat(intInput.value); });
      if (autoBtn) {
        autoBtn.addEventListener('click', function () {
          autoPulse = !autoPulse;
          autoBtn.classList.toggle('is-active', autoPulse);
          autoBtn.setAttribute('aria-pressed', String(autoPulse));
          sfx.blip();
        });
      }
      if (dropBtn) {
        dropBtn.addEventListener('click', function () {
          disturb(0.5, 0.5, 320, true);
        });
      }
    }

    function updateHudText() {
      var label = mode === 'chrome' ? 'CHROME' : (mode === 'aqua' ? 'AQUA' : 'BLADE');
      setHud('MODE: ' + label + ' · WAVES ' + ripplesCount);
    }

    function disturb(nx, ny, strength, userTriggered) {
      var cx = Math.floor(clamp(nx, 0.04, 0.96) * (gw - 1));
      var cy = Math.floor(clamp(ny, 0.04, 0.96) * (gh - 1));
      var rad = 3;
      for (var dy = -rad; dy <= rad; dy++) {
        for (var dx = -rad; dx <= rad; dx++) {
          var d = Math.hypot(dx, dy);
          if (d <= rad) {
            var idx = (cy + dy) * gw + (cx + dx);
            if (idx >= 0 && idx < buf1.length) {
              buf1[idx] += strength * (1 - d / (rad + 0.5));
            }
          }
        }
      }
      if (userTriggered) {
        ripplesCount += 1;
        updateBest(slug, ripplesCount);
        updateHudText();
        if (ripplesCount >= 10) unlock('cs-ripple');
        var now = performance.now();
        if (now - lastSoundAt > 90) {
          lastSoundAt = now;
          var noteIdx = Math.floor(clamp(nx, 0, 0.999) * scale.length);
          sfx.chord(scale[noteIdx]);
        }
      }
    }

    function resetLab() {
      buf1.fill(0);
      buf2.fill(0);
      disturb(0.5, 0.5, 260, false);
      updateHudText();
    }

    var dragging = false;
    function handlePointer(e, isClick) {
      var rect = canvas.getBoundingClientRect();
      var nx = (e.clientX - rect.left) / rect.width;
      var ny = (e.clientY - rect.top) / rect.height;
      disturb(nx, ny, isClick ? 260 : 120, true);
    }
    canvas.addEventListener('pointerdown', function (e) {
      dragging = true;
      handlePointer(e, true);
    });
    canvas.addEventListener('pointermove', function (e) {
      if (dragging || e.pointerType === 'mouse') {
        if (e.buttons || dragging || Math.random() < 0.25) handlePointer(e, false);
      }
    });
    window.addEventListener('pointerup', function () { dragging = false; });

    disturb(0.5, 0.5, 240, false);
    updateHudText();

    var last = performance.now();
    function tick(now) {
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (autoPulse) {
        autoTimer += dt;
        if (autoTimer >= 1.35) {
          autoTimer = 0;
          disturb(0.2 + Math.random() * 0.6, 0.2 + Math.random() * 0.6, 150, false);
        }
      }

      // Step 2D wave grid
      for (var y = 1; y < gh - 1; y++) {
        var row = y * gw;
        for (var x = 1; x < gw - 1; x++) {
          var idx = row + x;
          var next = ((buf1[idx - 1] + buf1[idx + 1] + buf1[idx - gw] + buf1[idx + gw]) * 0.5) - buf2[idx];
          buf2[idx] = next * damping;
        }
      }
      var tmp = buf1; buf1 = buf2; buf2 = tmp;

      // Render wave height + gradient specular shading across full buffer
      var data = imgData.data;
      for (var y2 = 0; y2 < gh; y2++) {
        var r2 = y2 * gw;
        var yPrev = Math.max(0, y2 - 1) * gw;
        var yNext = Math.min(gh - 1, y2 + 1) * gw;
        for (var x2 = 0; x2 < gw; x2++) {
          var i2 = r2 + x2;
          var xPrev = Math.max(0, x2 - 1);
          var xNext = Math.min(gw - 1, x2 + 1);
          var gx = (buf1[r2 + xNext] - buf1[r2 + xPrev]) * intensity;
          var gy = (buf1[yNext + x2] - buf1[yPrev + x2]) * intensity;
          var spec = Math.max(0, (gx * 0.65 - gy * 0.75) * 2.2);
          var hVal = Math.abs(buf1[i2]) * 0.45 * intensity;
          var p = i2 * 4;

          if (mode === 'chrome') {
            data[p]     = clamp(150 + spec + hVal * 0.5, 0, 255);
            data[p + 1] = clamp(185 + spec + hVal * 0.8, 0, 255);
            data[p + 2] = clamp(214 + spec + hVal, 0, 255);
            data[p + 3] = 255;
          } else if (mode === 'aqua') {
            data[p]     = clamp(22 + spec * 0.85 + hVal * 0.5, 0, 255);
            data[p + 1] = clamp(148 + spec + hVal * 1.1, 0, 255);
            data[p + 2] = clamp(198 + spec + hVal * 0.9, 0, 255);
            data[p + 3] = 255;
          } else {
            data[p]     = clamp(12 + spec * 0.7 + hVal * 0.4, 0, 255);
            data[p + 1] = clamp(72 + spec * 1.2 + hVal * 1.4, 0, 255);
            data[p + 2] = clamp(110 + spec * 0.9 + hVal * 0.8, 0, 255);
            data[p + 3] = 255;
          }
        }
      }
      offCtx.putImageData(imgData, 0, 0);

      var w = size.w, h = size.h;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(off, 0, 0, w, h);

      // Blade oscilloscope wave overlay in blade mode or subtle ring in chrome/aqua
      if (mode === 'blade') {
        ctx.beginPath();
        for (var sx = 0; sx <= w; sx += 8) {
          var gx2 = Math.floor((sx / w) * (gw - 2)) + 1;
          var sample = buf1[Math.floor(gh * 0.5) * gw + gx2] || 0;
          var wy = h * 0.5 + Math.sin(sx * 0.025 + now * 0.004) * 26 + sample * 0.65;
          if (sx === 0) ctx.moveTo(sx, wy); else ctx.lineTo(sx, wy);
        }
        ctx.strokeStyle = 'rgba(148, 255, 110, 0.92)';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.beginPath();
        for (var sx2 = 0; sx2 <= w; sx2 += 8) {
          var gx3 = Math.floor((sx2 / w) * (gw - 2)) + 1;
          var sample2 = buf1[Math.floor(gh * 0.35) * gw + gx3] || 0;
          var wy2 = h * 0.5 + Math.cos(sx2 * 0.02 - now * 0.003) * 20 - sample2 * 0.5;
          if (sx2 === 0) ctx.moveTo(sx2, wy2); else ctx.lineTo(sx2, wy2);
        }
        ctx.strokeStyle = 'rgba(120, 245, 255, 0.85)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    return {
      isPlaying: function () { return false; },
      reset: resetLab
    };
  }

  /* ---------- Mount Active Module ---------- */
  var mod = stage.getAttribute('data-module');
  var slug = stage.getAttribute('data-slug') || mod;
  if (mod === 'geometry-pulse') activeModule = initGeometryPulse(slug);
  else if (mod === 'mercury-breaker') activeModule = initMercuryBreaker(slug);
  else if (mod === 'chrome-synth') activeModule = initChromeSynth(slug);
})();
