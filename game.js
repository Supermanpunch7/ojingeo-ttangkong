// 오징어 땅콩: 정통 룰 1:1 — 비대칭 공수전 엔진
//  · 공격편: 바깥마당에서 깽깽이(한 발)로 출발 → 허리(강)를 건너면 암행어사(두 발)
//  · 수비편: 오징어 안에서만 움직임
//  · 선을 넘어가면(밀려나거나 끌려가면) 아웃 / 깽깽이 중 크리티컬은 휘청(스턴)만, 한 방 즉사 없음
//  · 공격편이 머리 원(만세통)을 밟으면 "만세!" 득점
//  · 전반: 내가 공격 / 후반: 공수 교대

(function () {
  const canvas = document.getElementById('arena-canvas');
  const ctx =
    canvas.getContext('2d', { alpha: false, desynchronized: true }) ||
    canvas.getContext('2d', { alpha: false }) ||
    canvas.getContext('2d');

  const topRoleNameEl = document.getElementById('plaque-role-name');
  const trophyValEl = document.getElementById('trophy-val');
  const blueScoreEl = document.getElementById('blue-score');
  const redScoreEl = document.getElementById('red-score');
  const blueCrownsEl = document.getElementById('blue-crowns');
  const redCrownsEl = document.getElementById('red-crowns');
  const timerPlaqueEl = document.getElementById('timer-plaque');
  const timerLabelEl = document.getElementById('timer-label');
  const timerValEl = document.getElementById('timer-val');
  const elixirBadgeEl = document.getElementById('elixir-rate-badge');
  const handContainer = document.getElementById('hand-cards');
  const nextPreviewEl = document.getElementById('next-card-preview');
  const elixirOrbValEl = document.getElementById('elixir-num');
  const elixirFillEl = document.getElementById('elixir-fill');
  const bigBannerEl = document.getElementById('big-banner');
  const subBannerEl = document.getElementById('sub-banner');
  const arenaWrapEl = document.getElementById('arena-wrap');
  const dragGhostEl = document.getElementById('drag-ghost');
  const lobbyModal = document.getElementById('lobby-modal');
  const resultModal = document.getElementById('result-modal');
  const emoteBtn = document.getElementById('emote-btn');
  const emotePopover = document.getElementById('emote-popover');
  const muteBtn = document.getElementById('mute-btn');
  const musicBtn = document.getElementById('music-btn');
  const menuBtn = document.getElementById('menu-btn');
  const diffRowEl = document.getElementById('diff-row');
  const onlinePanelEl = document.getElementById('online-panel');
  const joinCodeInput = document.getElementById('join-code-input');
  const randomCodeBtn = document.getElementById('random-code-btn');
  const enterRoomBtn = document.getElementById('enter-room-btn');
  const onlineStatusEl = document.getElementById('online-status');
  const startBattleBtn = document.getElementById('start-battle-btn');
  const ojtOverlayEl = document.getElementById('ojt-call-overlay');
  const ojtRoomTagEl = document.getElementById('ojt-call-room-tag');
  const ojtCallTitleEl = document.getElementById('ojt-call-title');
  const ojtCallSubEl = document.getElementById('ojt-call-sub');
  const ojtBigCallBtn = document.getElementById('ojt-big-call-btn');
  const overlayCopyBtn = document.getElementById('overlay-copy-btn');
  const overlayCancelBtn = document.getElementById('overlay-cancel-btn');

  const HALF_SEC = 110;
  const ALL_DECK_IDS = ['nalssen', 'cheonha', 'ttolttoli', 'dolsoe', 'twins', 'marble', 'dustlog', 'peanutrage'];

  const state = {
    running: false,
    mode: 'online', // 'online' (4자리 실시간 1:1) | 'classic' (vs AI)
    aiDiff: 'pro',
    trophies: Number(localStorage.getItem('ojt_trophies') || 1250),
    timeSec: 0,
    half: 1,
    firstOffenseTeam: 'blue',
    callPhase: 'idle', // 'idle' | 'waiting' | 'ojingeo' | 'ttangkong' | 'playing'
    ojingeoWinnerTeam: null,
    ojingeoSent: false,
    ttangkongPressedLocally: false,
    matchLeft: HALF_SEC,
    elixirRate: 1,
    feverAnnounced: false,
    clutchAnnounced: false,
    lastTickSec: null,
    blueScore: 0,
    redScore: 0,
    blueLineOuts: 0,
    redLineOuts: 0,
    blueAmhaeng: 0,
    blueElixir: 5,
    blueHand: [],
    blueQueue: [],
    selectedSlot: null,
    redElixir: 5,
    redHand: [],
    redQueue: [],
    aiTimer: 1.2,
    aiEmoteCooldown: 8,
    units: [],
    projectiles: [],
    particles: [],
    confetti: [],
    floatingTexts: [],
    spellZones: [],
    shockwaves: [],
    slashFx: [],
    fireworks: [],
    pointer: { dragging: false, slotIdx: null, nx: 0.5, ny: 0.72, onCourt: false },
    shakeTimer: 0,
    hitstopTimer: 0,
    goalFreezeTimer: 0,
    goalCelebrateTimer: 0,
    goalFxMine: true, // true=내 득점 축하(금빛) / false=실점·패배(비·눈물, 만세통 빛 없음)
    lastGoalTeam: null,
    pendingReset: false,
    flash: 0,
    flashColor: '255,215,64',
    blueCombo: 0,
    comboTimer: 0,
    maxCombo: 0,
    wasElixirFull: false
  };

  const IS_BUDGET_DEVICE =
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 6) ||
    (navigator.deviceMemory && navigator.deviceMemory <= 4) ||
    /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent || '');

  let liteMode = false;
  let maxDprCap = IS_BUDGET_DEVICE ? 1.45 : 1.75;
  let bakedCourt = null;
  let bakedVignette = null;
  let bakedOffenseZone = null;
  let bakedDefenseZone = null;
  let staticDirty = true;
  let resizeRaf = 0;
  let logicalW = 400;
  let logicalH = 600;
  let dpr = 1;
  let netSyncAccum = 0;
  let snapSeq = 0;
  let lastSnapSeq = 0;
  let fireworkTimers = [];

  const G = () => window.COURT_GEO;
  const inside = (x, y) => window.isInsideChalkCourt(x, y);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const other = (team) => (team === 'blue' ? 'red' : 'blue');
  const offenseTeam = () => (state.half === 1 ? state.firstOffenseTeam : other(state.firstOffenseTeam));
  const roleOf = (team) => (team === offenseTeam() ? 'offense' : 'defense');
  const counterOf = (rps) => (rps === 'scissors' ? 'rock' : rps === 'rock' ? 'paper' : 'scissors');
  const alive = (u) => !u.dead;
  const isOnline = () => state.mode === 'online' && window.onlineNet && window.onlineNet.isActive();
  const isGuestOnline = () => isOnline() && window.onlineNet.isGuest();
  const isHostOnline = () => isOnline() && window.onlineNet.isHost();
  const myTeam = () => (isGuestOnline() ? 'red' : 'blue');
  const sendNetEv = (ev) => {
    if (isHostOnline()) window.onlineNet.send(ev);
  };

  function clearFireworkTimers() {
    for (let i = 0; i < fireworkTimers.length; i++) clearTimeout(fireworkTimers[i]);
    fireworkTimers.length = 0;
  }

  function resizeCanvas(force = false) {
    const rect = arenaWrapEl.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const targetDpr = Math.min(window.devicePixelRatio || 1, liteMode ? 1.1 : maxDprCap);
    const nextW = Math.round(rect.width * targetDpr);
    const nextH = Math.round(rect.height * targetDpr);
    if (!force && bakedCourt && canvas.width === nextW && canvas.height === nextH) {
      staticDirty = true;
      return;
    }
    dpr = targetDpr;
    logicalW = rect.width;
    logicalH = rect.height;
    canvas.width = nextW;
    canvas.height = nextH;
    bakedCourt = window.bakeCourtCanvas(canvas.width, canvas.height);
    bakedVignette = null;
    bakedOffenseZone = null;
    bakedDefenseZone = null;
    staticDirty = true;
  }
  window.addEventListener('resize', () => {
    if (resizeRaf) cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0;
      resizeCanvas();
    });
  });

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function initDeckForTeam(isBlue) {
    const starter = ['nalssen', 'cheonha', 'ttolttoli', 'dustlog'];
    if (isBlue) {
      state.blueHand = starter.slice();
      state.blueQueue = shuffle(ALL_DECK_IDS.filter((id) => !starter.includes(id)));
    } else {
      const all = shuffle(ALL_DECK_IDS);
      state.redHand = all.slice(0, 4);
      state.redQueue = all.slice(4);
    }
  }

  // ───────────── 연출 헬퍼 (저사양 상한 캡 + 무할당 풀 관리) ─────────────
  let bannerTimeout = null;
  function showBanner(mainText, subText = '', color = '#ffca28', duration = 1750) {
    bigBannerEl.textContent = mainText;
    bigBannerEl.style.color = color;
    bigBannerEl.classList.remove('show');
    void bigBannerEl.offsetWidth;
    bigBannerEl.classList.add('show');
    if (subText) {
      subBannerEl.textContent = subText;
      subBannerEl.classList.add('show');
    } else {
      subBannerEl.classList.remove('show');
    }
    if (bannerTimeout) clearTimeout(bannerTimeout);
    bannerTimeout = setTimeout(() => {
      bigBannerEl.classList.remove('show');
      subBannerEl.classList.remove('show');
    }, duration);
  }

  function spawnEmoteToast(text, isPlayer = true) {
    const el = document.createElement('div');
    el.className = `emote-toast ${isPlayer ? 'player' : 'enemy'}`;
    el.textContent = text;
    arenaWrapEl.appendChild(el);
    setTimeout(() => el.remove(), 2250);
  }

  function aiTaunt(lines, delay = 500) {
    if (state.mode === 'online' || state.aiEmoteCooldown > 0) return;
    state.aiEmoteCooldown = 7;
    setTimeout(() => spawnEmoteToast(lines[Math.floor(Math.random() * lines.length)], false), delay);
  }

  function addFloatingText(nx, ny, text, color = '#ffd54f', size = 16) {
    if (state.floatingTexts.length >= 16) state.floatingTexts.shift();
    state.floatingTexts.push({ x: nx, y: ny, vy: -0.09, text, color, size, life: 1.15, maxLife: 1.15 });
    staticDirty = true;
  }

  function spawnDustBurst(nx, ny, count = 10, color = 'rgba(216, 185, 140, 0.82)', speed = 0.12) {
    const maxP = liteMode ? 42 : IS_BUDGET_DEVICE ? 72 : 110;
    const scale = liteMode ? 0.45 : IS_BUDGET_DEVICE ? 0.7 : 1;
    const n = Math.max(2, Math.round(count * scale));
    for (let i = 0; i < n; i++) {
      if (state.particles.length >= maxP) break;
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.25 + Math.random() * 0.75) * speed;
      state.particles.push({
        x: nx,
        y: ny,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 4 + Math.random() * 8,
        color,
        life: 0.4 + Math.random() * 0.32,
        maxLife: 0.72
      });
    }
    staticDirty = true;
  }

  function spawnFireworkBurst(nx, ny, hueColor) {
    const palette = [hueColor, '#fff176', '#ffffff', '#69f0ae', '#40c4ff', '#ff80ab'];
    const rays = liteMode ? 12 : IS_BUDGET_DEVICE ? 18 : 26;
    const maxF = liteMode ? 48 : 96;
    for (let i = 0; i < rays; i++) {
      if (state.fireworks.length >= maxF) break;
      const ang = (Math.PI * 2 * i) / rays + (Math.random() - 0.5) * 0.14;
      const spd = 0.16 + Math.random() * 0.24;
      state.fireworks.push({
        x: nx,
        y: ny,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.04,
        r: 2.6 + Math.random() * 2.6,
        color: palette[i % palette.length],
        life: 0.9 + Math.random() * 0.4,
        maxLife: 1.3
      });
    }
    spawnShockwave(nx, ny, hueColor, 0.22, 0.55);
  }

  function spawnGoalConfetti() {
    state.goalFxMine = true;
    const colors = ['#ffca28', '#ff5252', '#40c4ff', '#76ff03', '#e040fb', '#ffffff', '#ff9100'];
    const c = G().circle;
    state.goalCelebrateTimer = 3.2;
    clearFireworkTimers();
    const total = liteMode ? 52 : IS_BUDGET_DEVICE ? 90 : 150;
    state.confetti.length = 0;
    for (let i = 0; i < total; i++) {
      state.confetti.push({
        x: c.x + (Math.random() - 0.5) * 0.85,
        y: c.y + (Math.random() - 0.5) * 0.18,
        vx: (Math.random() - 0.5) * 0.65,
        vy: -0.32 + Math.random() * 0.6,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 13,
        w: 5.5 + Math.random() * 5.5,
        h: 3.5 + Math.random() * 4.5,
        color: colors[i % colors.length],
        life: 2.2 + Math.random() * 1.1
      });
    }
    spawnFireworkBurst(c.x, c.y, '#ffea00');
    fireworkTimers.push(setTimeout(() => spawnFireworkBurst(0.24, 0.22, '#76ff03'), 240));
    fireworkTimers.push(setTimeout(() => spawnFireworkBurst(0.76, 0.22, '#40c4ff'), 480));
    if (!liteMode) {
      fireworkTimers.push(setTimeout(() => spawnFireworkBurst(0.32, 0.38, '#ff4081'), 780));
      fireworkTimers.push(setTimeout(() => spawnFireworkBurst(0.68, 0.38, '#ffca28'), 1050));
    }
    fireworkTimers.push(setTimeout(() => spawnFireworkBurst(c.x, c.y + 0.04, '#ffffff'), 1320));
  }

  // 실점·패배 연출: 만세통 황금빛·컨페티·불꽃놀이 없이 어두운 비와 눈물만 (득점 축하와 한눈에 구분)
  function spawnConcedeFx() {
    state.goalFxMine = false;
    state.goalCelebrateTimer = 3.2;
    clearFireworkTimers();
    state.confetti.length = 0;
    state.fireworks.length = 0;
  }

  function spawnAttackFx(rps, x, y, isCrit) {
    if (state.slashFx.length >= 14) state.slashFx.shift();
    state.slashFx.push({
      rps,
      x,
      y,
      isCrit,
      ang: Math.random() * Math.PI,
      life: isCrit ? 0.34 : 0.24,
      maxLife: isCrit ? 0.34 : 0.24
    });
    const color = rps === 'scissors' ? '#76ff03' : rps === 'rock' ? '#ff9100' : '#40c4ff';
    spawnShockwave(x, y, isCrit ? '#ffea00' : color, isCrit ? 0.14 : 0.08, isCrit ? 0.32 : 0.22);
    spawnDustBurst(x, y, isCrit ? 12 : 5, isCrit ? 'rgba(255, 234, 0, 0.92)' : 'rgba(255, 240, 200, 0.8)', isCrit ? 0.2 : 0.12);
  }

  function vibrate(ms) {
    if (navigator.vibrate) {
      try {
        navigator.vibrate(ms);
      } catch (e) {
        /* ignore */
      }
    }
  }

  // ───────────── 판 위치 보정 (발이 분필선에 닿지 않도록 여백 유지) ─────────────
  const FOOT_MARGIN = 0.014;
  function projectInside(x, y) {
    const ax = 0.5;
    const ay = 0.64;
    if (inside(x, y) && window.distToChalkWalls(x, y) >= 0.022) return { x, y };
    for (let i = 1; i <= 65; i++) {
      const t = i / 65;
      const px = x + (ax - x) * t;
      const py = y + (ay - y) * t;
      if (inside(px, py) && window.distToChalkWalls(px, py) >= 0.022) {
        return { x: px, y: py };
      }
    }
    return { x: ax, y: ay };
  }

  function projectOutside(x, y) {
    if (!inside(x, y) && window.distToChalkWalls(x, y) >= 0.022) return { x, y };
    const dirs = [
      [-1, 0],
      [1, 0],
      [0, 1]
    ];
    if (y < window.getApexY()) dirs.push([0, -1]);
    let best = null;
    let bestD = 9;
    for (const [dx, dy] of dirs) {
      for (let s = 0.004; s < 1; s += 0.004) {
        const px = x + dx * s;
        const py = y + dy * s;
        if (px < 0.03 || px > 0.97 || py < 0.03 || py > 0.97) break;
        if (!inside(px, py) && window.distToChalkWalls(px, py) >= 0.022) {
          if (s < bestD) {
            bestD = s;
            best = { x: clamp(px + dx * 0.012, 0.035, 0.965), y: clamp(py + dy * 0.012, 0.06, 0.97) };
          }
          break;
        }
      }
    }
    return best || { x: 0.08, y: 0.8 };
  }

  function spawnShockwave(nx, ny, color = '#ffea00', maxR = 0.14, dur = 0.42) {
    if (state.shockwaves.length >= 16) state.shockwaves.shift();
    state.shockwaves.push({ x: nx, y: ny, r: 0.015, maxR, color, life: dur, maxLife: dur });
    staticDirty = true;
  }

  // 방어팀이 오징어 몸통 아래 문(입구) 근처에 배치하면 바깥으로 나와 만세통으로 역습(+1점)!
  function isDefenseCounterZone(rawX, rawY) {
    const g = G();
    return rawY >= g.sqBottom - 0.11;
  }

  function buildDefenseCounterRoute(rawX) {
    const g = G();
    const c = g.circle;
    const left = rawX < 0.5;
    const sx = (v) => (left ? v : 1 - v);
    return [
      { x: 0.5, y: g.sqBottom - 0.022 },
      { x: 0.5, y: g.sqBottom + 0.045 }, // 오징어 몸통에서 문(입구)으로만 나감 (발은 선 절대 불가침!)
      { x: sx(0.065), y: g.sqBottom + 0.045 },
      { x: sx(0.065), y: 0.72 },
      { x: sx(0.055), y: 0.49 },
      { x: sx(0.085), y: 0.34 },
      { x: sx(0.22), y: 0.21 },
      { x: sx(0.35), y: 0.135 },
      { x: c.x, y: c.y, goal: true, counterGoal: true }
    ];
  }

  function resolveDeploy(team, card, rawX, rawY) {
    if (card.type === 'spell') {
      return { x: clamp(rawX, 0.05, 0.95), y: clamp(rawY, 0.08, 0.97), counterRunner: false };
    }
    if (roleOf(team) === 'offense') {
      // 공격편 배치는 아래뿐 아니라 위·양옆까지 — 오징어 안쪽만 빼고 바깥 전부 가능
      const p = projectOutside(clamp(rawX, 0.04, 0.96), clamp(rawY, 0.06, 0.975));
      return { x: clamp(p.x, 0.035, 0.965), y: clamp(p.y, 0.06, 0.975), counterRunner: false };
    }
    const g = G();
    if (isDefenseCounterZone(rawX, rawY)) {
      return {
        x: clamp(rawX, g.doorLeft + 0.035, g.doorRight - 0.035),
        y: g.sqBottom - 0.045,
        counterRunner: true
      };
    }
    const raw = { x: clamp(rawX, 0.05, 0.95), y: clamp(rawY, 0.1, 0.94) };
    // 만세통 터치 배치: 제일 중요한 곳이라 수비 유닛을 만세통 안에 그대로 세운다.
    // (예전에는 세모통으로 강제 이동시켜 터치가 안 먹은 것처럼 보였다)
    if (window.isInCircle(raw.x, raw.y, 1.0)) {
      const c = g.circle;
      const dx = raw.x - c.x;
      const dy = (raw.y - c.y) * window.COURT_ASPECT;
      const d = Math.hypot(dx, dy);
      const maxR = c.r * 0.72;
      if (d <= maxR) return { x: raw.x, y: raw.y, counterRunner: false };
      const s = maxR / d;
      return { x: c.x + dx * s, y: c.y + (dy * s) / window.COURT_ASPECT, counterRunner: false };
    }
    const insidePos = projectInside(raw.x, raw.y);
    return { x: insidePos.x, y: insidePos.y, counterRunner: false };
  }

  // 공격편 이동 경로 (정통 동선: 발은 오징어 선을 절대 넘지 못함! 진입은 오직 문(입구), 삼각형 밑 목만 좌↔우 점프 건너기!)
  function buildAttackRoute(x, y) {
    const g = G();
    const c = g.circle;
    const apexY = window.getApexY();
    const pts = [];
    const centerLane = y > g.sqBottom && x >= g.doorLeft - 0.06 && x <= g.doorRight + 0.06;
    if (centerLane) {
      pts.push({ x: 0.5, y: g.sqBottom + 0.04 });
      pts.push({ x: 0.5, y: g.sqBottom - 0.055 });
      pts.push({ x: 0.5, y: 0.72 });
      pts.push({ x: 0.5, y: g.waistY });
      pts.push({ x: 0.5, y: 0.37 });
      pts.push({ x: 0.5, y: apexY + 0.025 });
      pts.push({ x: c.x, y: c.y, goal: true });
      return pts;
    }
    const left = x < 0.5;
    const sx = (v) => (left ? v : 1 - v);
    const opp = (v) => (left ? 1 - v : v);
    const outerX = sx(0.075);
    const oppOuterX = opp(0.075);
    // 위쪽 바깥에 배치한 공격편: 같은 쪽 바깥마당으로 빠져 목 높이까지 내려온 뒤 정통 동선 합류
    // (만세통으로 바로 들어가지는 못함 — 진입은 목 건너기+문(입구)뿐)
    if (y < g.waistY - 0.02) {
      pts.push({ x: outerX, y: clamp(y, 0.07, g.waistY) });
      pts.push({ x: outerX, y: g.waistY });
    } else if ((left && x > g.sqLeft - 0.03) || (!left && x < g.sqRight + 0.03)) {
      pts.push({ x: outerX, y: Math.max(y, g.sqBottom + 0.04) });
    }
    if (y > 0.62) pts.push({ x: outerX, y: 0.62 });
    pts.push({ x: sx(0.115), y: g.waistY });
    const startNeckX = left ? g.riverLeft.x : g.riverRight.x;
    const endNeckX = left ? g.riverRight.x : g.riverLeft.x;
    pts.push({ x: startNeckX, y: g.waistY, river: true, neckJumpTo: endNeckX });
    pts.push({ x: endNeckX, y: g.waistY });
    pts.push({ x: opp(0.115), y: g.waistY });
    pts.push({ x: oppOuterX, y: 0.72 });
    pts.push({ x: oppOuterX, y: g.sqBottom + 0.042 });
    pts.push({ x: 0.5, y: g.sqBottom + 0.042 });
    pts.push({ x: 0.5, y: g.sqBottom - 0.055 });
    pts.push({ x: 0.5, y: 0.72 });
    pts.push({ x: 0.5, y: g.waistY });
    pts.push({ x: 0.5, y: 0.37 });
    pts.push({ x: 0.5, y: apexY + 0.025 });
    pts.push({ x: c.x, y: c.y, goal: true });
    return pts;
  }

  // ───────────── 카드 사용 ─────────────
  let nextUid = 1;
  function playCard(team, slotIdx, rawX, rawY) {
    const isBlue = team === 'blue';
    const hand = isBlue ? state.blueHand : state.redHand;
    const queue = isBlue ? state.blueQueue : state.redQueue;
    const cardId = hand[slotIdx];
    const card = window.CARD_BY_ID[cardId];
    if (!card) return false;
    const elixir = isBlue ? state.blueElixir : state.redElixir;
    if (elixir < card.cost) return false;

    const pos = resolveDeploy(team, card, rawX, rawY);
    if (isBlue) state.blueElixir -= card.cost;
    else state.redElixir -= card.cost;

    hand[slotIdx] = queue.shift();
    queue.push(cardId);

    if (card.type === 'spell') {
      castSpell(team, card, pos.x, pos.y);
    } else {
      const role = roleOf(team);
      const isCounter = role === 'defense' && !!pos.counterRunner;
      const count = card.count || 1;
      for (let i = 0; i < count; i++) {
        const off = count > 1 ? (i === 0 ? -0.042 : 0.042) : 0;
        let sx = clamp(pos.x + off, 0.035, 0.965);
        let sy = pos.y + (count > 1 ? (i === 0 ? 0.01 : -0.01) : 0);
        if (role === 'offense') {
          const fixed = projectOutside(sx, sy);
          sx = fixed.x;
          sy = fixed.y;
        } else if (window.isInCircle(pos.x, pos.y, 1.0)) {
          // 만세통 동그라미 안 수비 배치: projectInside가 꼭짓점 벽 여백에 걸려
          // 세모통으로 밀어내던 문제 수정 — 동그라미 안에 그대로 세운다(쌍둥이 오프셋 포함)
          const c = G().circle;
          const dx = sx - c.x;
          const dy = (sy - c.y) * window.COURT_ASPECT;
          const d = Math.hypot(dx, dy);
          const maxR = c.r * 0.85;
          if (d > maxR) {
            sx = c.x + (dx * maxR) / d;
            sy = c.y + (dy * maxR) / d / window.COURT_ASPECT;
          }
        } else if (!isCounter) {
          const fixed = projectInside(sx, sy);
          sx = fixed.x;
          sy = fixed.y;
        }
        const counterSideX = count > 1 ? (i === 0 ? 0.25 : 0.75) : rawX;
        state.units.push({
          uid: nextUid++,
          team,
          role,
          counterRunner: isCounter,
          exitedViaDoor: false,
          cardId: card.id,
          name: card.name,
          rps: card.rps,
          hp: card.hp,
          maxHp: card.hp,
          dmg: card.dmg,
          speed: card.speed,
          range: card.range,
          atkInterval: card.atkInterval,
          atkCooldown: 0.25,
          atkAnim: 0,
          atkAcrossLine: false,
          atkTargetX: sx,
          atkTargetY: sy,
          mass: card.mass,
          knockPower: card.knockPower,
          radius: card.radius,
          projectile: card.projectile || null,
          splashRadius: card.splashRadius || 0,
          slowDur: card.slowDur || 0,
          targetMode: card.targetMode || 'any',
          twinIdx: i,
          x: sx,
          y: sy,
          homeX: sx,
          homeY: sy,
          vx: 0,
          vy: 0,
          kx: 0,
          ky: 0,
          knockTimer: 0,
          knockByTeam: null,
          slowTimer: 0,
          stunTimer: 0,
          blindTimer: 0,
          rageTimer: 0,
          hopping: role === 'offense',
          isIron: false,
          neckJump: null,
          jumpArc: 0,
          jumpTimer: 0,
          spawnDelay: 0.6,
          routeAlpha: 2.8,
          waypoints: role === 'offense' ? buildAttackRoute(sx, sy) : isCounter ? buildDefenseCounterRoute(counterSideX) : [],
          wpIdx: 0,
          dashCooldown: 0,
          ignoreUid: null,
          ignoreTimer: 0,
          blockedTimer: 0,
          dead: false,
          animSeed: Math.random() * 10
        });
      }
      spawnDustBurst(pos.x, pos.y, 10);
      if (isCounter) {
        addFloatingText(pos.x, pos.y - 0.04, '⚡바깥 우회 만세통 역습!', '#80d8ff', 13.5);
      } else if (card.cry) {
        addFloatingText(pos.x, pos.y - 0.04, `"${card.cry}"`, team === myTeam() ? '#ccff90' : '#ff8a80', 13);
      }
      if (isBlue || state.mode === 'online') {
        window.sfx.deploy();
        if (team === myTeam() || state.mode === 'online') window.sfx.charDeployVoice(card.id);
      }
      sendNetEv({ t: 'ev', kind: 'deploy', x: pos.x, y: pos.y, cardId: card.id });
    }

    if (isBlue && myTeam() === 'blue') {
      state.selectedSlot = null;
      renderHandUI();
    }
    return true;
  }

  function castSpell(team, card, x, y) {
    window.sfx.spell(card.spellKind);
    sendNetEv({ t: 'ev', kind: 'spell', spellKind: card.spellKind, x, y });
    if (card.spellKind === 'knock_wave') {
      state.spellZones.push({ kind: 'knock_wave', team, x, y, r: card.radius, life: 0.55, maxLife: 0.55 });
      spawnDustBurst(x, y, 28, 'rgba(225, 194, 145, 0.9)', 0.24);
      spawnShockwave(x, y, '#ffe082', card.radius, 0.45);
      addFloatingText(x, y - 0.03, '바람! 스턴!', '#ffe082', 15);
      state.shakeTimer = Math.max(state.shakeTimer, 0.12);
      state.units.forEach((u) => {
        if (u.team === team || u.dead || u.spawnDelay > 0 || u.neckJump) return;
        const dx = u.x - x;
        const dy = u.y - y;
        const dist = Math.hypot(dx, dy);
        if (dist <= card.radius + u.radius) {
          u.hp -= card.dmg;
          const nx = dist > 0.001 ? dx / dist : Math.random() < 0.5 ? -1 : 1;
          const ny = dist > 0.001 ? dy / dist : 0;
          const resist = u.isIron ? 0.55 : u.hopping ? 1.15 : 1;
          const impulse = (card.knockPower * resist) / Math.sqrt(u.mass);
          u.kx += nx * impulse;
          u.ky += ny * impulse * 0.85;
          u.knockTimer = 0.5;
          u.knockByTeam = team;
          // 바람에 넘어져 스턴 (이동·공격 정지)
          u.stunTimer = Math.max(u.stunTimer || 0, 0.9);
        }
      });
    } else if (card.spellKind === 'dust_cloud') {
      state.spellZones.push({ kind: 'dust_cloud', team, x, y, r: card.radius, life: card.duration, maxLife: card.duration });
      spawnDustBurst(x, y, 34, 'rgba(200, 169, 122, 0.95)', 0.14);
      addFloatingText(x, y - 0.03, '흙먼지! 눈 가리기!', '#e8d3a8', 15);
      state.units.forEach((u) => {
        if (u.team !== team && !u.dead && Math.hypot(u.x - x, u.y - y) <= card.radius + u.radius) {
          u.slowTimer = Math.max(u.slowTimer, 1.6);
          u.blindTimer = Math.max(u.blindTimer || 0, 1.6);
        }
      });
    }
  }

  function becomeAmhaeng(u, text = '목 건너기 성공! 파워 UP!') {
    if (!u.hopping) return;
    u.hopping = false;
    u.isIron = true;
    u.jumpTimer = 0.36;
    u.maxHp = Math.round(u.maxHp * 1.38);
    u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * 0.48));
    u.dmg = Math.round(u.dmg * 1.3);
    u.knockPower *= 1.3;
    if (u.team === 'blue') {
      state.blueAmhaeng++;
      state.blueElixir = Math.min(10, state.blueElixir + 0.5);
    } else {
      state.redElixir = Math.min(10, state.redElixir + 0.5);
    }
    window.sfx.ironJump();
    spawnShockwave(u.x, u.y, '#ffea00', 0.19, 0.5);
    spawnDustBurst(u.x, u.y, 16, 'rgba(255, 224, 102, 0.94)', 0.18);
    addFloatingText(u.x, u.y - 0.055, `👑암행어사! ${text}`, '#d1c4e9', 13.5);
    sendNetEv({ t: 'ev', kind: 'amhaeng', x: u.x, y: u.y, text });
    if (u.team === 'blue' && state.mode !== 'online') aiTaunt(['앗! 목을 건넜다!! 강해졌어!! 😨', '암행어사 출두다! 문 막아!!']);
  }

  function markOut(u, text, byTeam) {
    if (u.dead) return;
    u.dead = true;
    const scorer = byTeam || other(u.team);
    if (scorer === 'blue') {
      state.blueElixir = Math.min(10, state.blueElixir + 1);
      state.blueLineOuts++;
      state.blueCombo = state.comboTimer > 0 ? state.blueCombo + 1 : 1;
      state.comboTimer = 5.5;
      if (state.blueCombo > state.maxCombo) state.maxCombo = state.blueCombo;
    } else {
      state.redElixir = Math.min(10, state.redElixir + 1);
      state.redLineOuts++;
    }
    window.sfx.lineOut();
    spawnShockwave(u.x, u.y, scorer === 'blue' ? '#69f0ae' : '#ff5252', 0.15, 0.38);
    spawnDustBurst(u.x, u.y, 18, 'rgba(255, 110, 90, 0.9)', 0.2);
    const mine = scorer === 'blue';
    addFloatingText(u.x, u.y - 0.035, `${text} 아웃!${mine ? ' +1💧' : ''}`, mine ? '#69f0ae' : '#ff6e63', 14);
    state.shakeTimer = Math.max(state.shakeTimer, 0.12);
    state.hitstopTimer = Math.max(state.hitstopTimer, 0.05);
    sendNetEv({ t: 'ev', kind: 'out', x: u.x, y: u.y, text, scorer });
    if (mine && state.blueCombo >= 2) {
      window.sfx.combo(state.blueCombo);
      const bonus = state.blueCombo >= 3;
      if (bonus) state.blueElixir = Math.min(10, state.blueElixir + 1);
      const label =
        state.blueCombo >= 4
          ? `👑 ${state.blueCombo}연속 골목 전설!! +1💧`
          : state.blueCombo === 3
          ? '⚡ 3연속 트리플 아웃!! +1💧'
          : '🔥 2연속 더블 아웃!';
      addFloatingText(u.x, u.y - 0.09, label, '#ffd54f', 15);
    }
    if (Math.random() < 0.5) window.sfx.voice('아웃!');
    if (u.team === myTeam()) vibrate(40);
  }

  // 유닛 터치 액티브 스킬 (팀 지정 가능 — 온라인 게스트도 지원)
  function tryTriggerUnitActiveSkill(nx, ny, targetUnit = null, team = 'blue') {
    let best = targetUnit;
    if (!best) {
      // 화면 비율 보정 거리로 판정해 만세통처럼 좁은 곳의 유닛도 확실히 잡히게 한다
      let bestD = 0.095;
      for (const u of state.units) {
        if (u.team !== team || u.dead || u.spawnDelay > 0 || u.dashCooldown > 0 || u.neckJump) continue;
        const d = Math.hypot(u.x - nx, (u.y - ny) * window.COURT_ASPECT);
        if (d < bestD) {
          bestD = d;
          best = u;
        }
      }
    }
    if (!best || best.dashCooldown > 0 || best.dead || best.spawnDelay > 0 || best.neckJump) return false;
    best.dashCooldown = 4.5;
    if (best.rps === 'scissors') {
      let tx;
      let ty;
      if (best.role === 'offense' && best.waypoints[best.wpIdx]) {
        const wp = best.waypoints[best.wpIdx];
        const d = Math.max(0.001, Math.hypot(wp.x - best.x, wp.y - best.y));
        const s = Math.min(0.085, d);
        tx = best.x + ((wp.x - best.x) / d) * s;
        ty = best.y + ((wp.y - best.y) / d) * s;
      } else {
        const foe = nearestEnemy(best, 0.22);
        const ref = foe || { x: best.homeX, y: best.homeY };
        const d = Math.max(0.001, Math.hypot(ref.x - best.x, ref.y - best.y));
        const s = Math.min(0.075, d);
        tx = best.x + ((ref.x - best.x) / d) * s;
        ty = best.y + ((ref.y - best.y) / d) * s;
      }
      if (canMove(best, tx, ty)) {
        best.x = tx;
        best.y = ty;
      }
      best.jumpArc = 0.65;
      best.jumpTimer = 0.28;
      spawnShockwave(best.x, best.y, '#69f0ae', 0.11, 0.3);
      spawnDustBurst(best.x, best.y, 9, 'rgba(255, 235, 130, 0.85)', 0.14);
      addFloatingText(best.x, best.y - 0.04, '제비 스텝!', '#69f0ae', 13);
      window.sfx.skillDash(best.cardId, best.twinIdx);
      sendNetEv({ t: 'ev', kind: 'skill', skill: 'dash', x: best.x, y: best.y, cardId: best.cardId, twinIdx: best.twinIdx });
    } else if (best.rps === 'rock') {
      spawnShockwave(best.x, best.y, '#ffab40', 0.14, 0.36);
      spawnDustBurst(best.x, best.y, 14, 'rgba(240, 200, 145, 0.9)', 0.18);
      addFloatingText(best.x, best.y - 0.04, '어깨빵!', '#ffab40', 14);
      window.sfx.skillSlam(best.cardId, best.twinIdx);
      state.shakeTimer = Math.max(state.shakeTimer, 0.12);
      sendNetEv({ t: 'ev', kind: 'skill', skill: 'slam', x: best.x, y: best.y, cardId: best.cardId, twinIdx: best.twinIdx });
      state.units.forEach((foe) => {
        if (foe.team === best.team || foe.dead || foe.neckJump) return;
        const d = Math.hypot(foe.x - best.x, foe.y - best.y);
        if (d < 0.115) {
          const pull = inside(best.x, best.y) !== inside(foe.x, foe.y);
          const dir = d > 0.001 ? { x: (foe.x - best.x) / d, y: (foe.y - best.y) / d } : { x: 1, y: 0 };
          const s = (pull ? -0.075 : 0.09) / Math.sqrt(foe.mass);
          foe.kx += dir.x * s;
          foe.ky += dir.y * s * 0.8;
          foe.knockTimer = 0.45;
          foe.knockByTeam = best.team;
          foe.hp -= 45;
        }
      });
    } else {
      best.atkCooldown = 0.01;
      best.rageTimer = Math.max(best.rageTimer, 1.8);
      spawnShockwave(best.x, best.y, '#80d8ff', 0.11, 0.3);
      addFloatingText(best.x, best.y - 0.04, '연속 사격!', '#80d8ff', 13);
      window.sfx.skillRapid(best.cardId, best.twinIdx);
      sendNetEv({ t: 'ev', kind: 'skill', skill: 'rapid', x: best.x, y: best.y, cardId: best.cardId, twinIdx: best.twinIdx });
    }
    return true;
  }

  function nearestEnemy(u, maxD) {
    let best = null;
    let bd = maxD;
    for (const f of state.units) {
      if (f.team === u.team || f.dead) continue;
      const d = Math.hypot(f.x - u.x, f.y - u.y);
      if (d < bd) {
        bd = d;
        best = f;
      }
    }
    return best;
  }

  // 이동 규칙: 선수 발은 오징어 분필선을 절대 넘을 수 없다! (손만 넘겨 공격 가능!)
  //  · 공격편: 바깥 → 오직 아래 문(입구)으로만 입장 / 목은 전용 공중 점프
  //  · 수비편(일반): 오징어 안에서만 이동
  //  · 수비편(역습): 오징어 몸통에서 문(입구)으로만 나와 바깥으로 돌아 만세통 들어가면 +1점!
  // 만세통 진입 통로: 삼각형 꼭짓점(apex)은 분필 벽 두 개가 만나는 점이라
  // 발 여백(FOOT_MARGIN)·벽 교차 판정에 걸려 공격편이 만세통에 영영 못 들어갔다.
  // 원 안 + 꼭짓점 바로 아래 중앙 통로에서는 그 두 판정만 면제한다.
  // (바깥→안 진입 규칙은 아래 역할 판정이 그대로 막으므로 문 우회 입장은 안 된다)
  function isManseEntryZone(x, y) {
    const apexY = window.getApexY();
    return (
      window.isInCircle(x, y, 1.05) ||
      (Math.abs(x - 0.5) <= 0.06 && y >= apexY - 0.06 && y <= apexY + 0.05)
    );
  }

  function canMove(u, nx, ny) {
    if (nx < 0.02 || nx > 0.98 || ny < 0.04 || ny > 0.985) return false;
    const manseEntry = isManseEntryZone(nx, ny) && isManseEntryZone(u.x, u.y);
    // 12개 실선 분필 벽은 발로 절대 횡단 불가 + 발 여백(FOOT_MARGIN) 유지!
    if (!manseEntry && window.segmentCrossesChalkWalls(u.x, u.y, nx, ny)) return false;
    const nextWallD = window.distToChalkWalls(nx, ny);
    if (!manseEntry && nextWallD < FOOT_MARGIN && nextWallD < window.distToChalkWalls(u.x, u.y)) {
      return false;
    }
    // 수비 유닛도 만세통 안에 들어가 막을 수 있다 (터치 배치·이동 모두 허용)
    const oldIn = inside(u.x, u.y);
    const newIn = inside(nx, ny);
    if (oldIn === newIn) return true;
    const g = G();
    const inDoor = nx >= g.doorLeft + 0.015 && nx <= g.doorRight - 0.015 && ny >= g.sqBottom - 0.06 && ny <= g.sqBottom + 0.06;
    if (u.role === 'defense') {
      if (!u.counterRunner) return !oldIn && newIn;
      // 방어팀 역습수: 문(입구)으로만 밖으로 나가고, 바깥을 돌아 위쪽 만세통으로만 들어갈 수 있음!
      if (oldIn && !newIn) return inDoor;
      if (!oldIn && newIn) return u.exitedViaDoor && window.isInCircle(nx, ny, 1.08);
      return false;
    }
    if (oldIn && !newIn) return false; // 공격편도 스스로 걸어나가지 않음
    // 공격편은 암행어사여도 선을 절대 넘을 수 없으며, 오직 아래쪽 문(입구)으로만 입장 가능!
    return inDoor;
  }

  // ───────────── AI ─────────────
  function updateOpponentAI(dt) {
    if (state.mode === 'online') return;
    state.aiTimer -= dt;
    state.aiEmoteCooldown -= dt;
    if (state.aiTimer > 0) return;
    const reaction = state.aiDiff === 'champion' ? 0.55 : state.aiDiff === 'pro' ? 0.9 : 1.45;
    state.aiTimer = reaction + Math.random() * 0.45;
    const hand = state.redHand
      .map((id, idx) => ({ card: window.CARD_BY_ID[id], idx }))
      .filter((i) => i.card && i.card.cost <= state.redElixir);
    if (!hand.length) return;
    if (roleOf('red') === 'defense') aiDefend(hand);
    else aiAttack(hand);
  }

  function aiDefend(hand) {
    const c = G().circle;
    const g = G();
    const attackers = state.units.filter((u) => alive(u) && u.team === 'blue');
    const defenders = state.units.filter((u) => alive(u) && u.team === 'red');
    let danger = null;
    let best = 9;
    for (const a of attackers) {
      const d = Math.hypot(a.x - c.x, a.y - c.y) - (a.isIron ? 0.12 : 0);
      if (d < best) {
        best = d;
        danger = a;
      }
    }
    if (danger && (best < 0.6 || inside(danger.x, danger.y))) {
      const dust = hand.find((i) => i.card.id === 'dustlog');
      const cluster = attackers.filter((a) => Math.hypot(a.x - danger.x, a.y - danger.y) < 0.12).length;
      if (dust && inside(danger.x, danger.y) && (best < 0.3 || cluster >= 2)) {
        playCard('red', dust.idx, danger.x, danger.y);
        return;
      }
      const dustCloud = hand.find((i) => i.card.id === 'peanutrage');
      if (dustCloud && cluster >= 2) {
        playCard('red', dustCloud.idx, danger.x, danger.y);
        return;
      }
      const covered = defenders.some(
        (d) => Math.hypot(d.x - danger.x, d.y - danger.y) < 0.15 && window.getRpsAdvantage(d.rps, danger.rps) > 1.5
      );
      if (!covered) {
        const want = counterOf(danger.rps);
        const pick =
          hand.find((i) => i.card.type === 'unit' && i.card.rps === want) ||
          (state.redElixir >= 7 || best < 0.25 ? hand.find((i) => i.card.type === 'unit') : null);
        if (pick) {
          const k = pick.card.range > 0.12 ? 0.45 : 0.28;
          playCard('red', pick.idx, danger.x + (c.x - danger.x) * k, Math.min(g.sqBottom - 0.13, danger.y + (c.y - danger.y) * k));
          return;
        }
      }
    }
    // 여유 엘릭서가 있을 때 가끔 문(입구)으로 나가 바깥 우회 만세통 역습(+1점) 시도!
    const hasCounter = defenders.some((d) => d.counterRunner);
    if (!hasCounter && defenders.length >= 2 && state.redElixir >= 7.5 && best > 0.42 && Math.random() < 0.28) {
      const runner =
        hand.find((i) => i.card.type === 'unit' && (i.card.id === 'nalssen' || i.card.id === 'twins' || i.card.id === 'dolsoe')) ||
        hand.find((i) => i.card.type === 'unit');
      if (runner) {
        const sideX = Math.random() < 0.5 ? 0.44 : 0.56;
        playCard('red', runner.idx, sideX, g.sqBottom - 0.04);
        return;
      }
    }
    const maxGuards = state.aiDiff === 'champion' ? 5 : state.aiDiff === 'pro' ? 4 : 3;
    if (defenders.length < maxGuards && state.redElixir >= 4.5) {
      const apexY = window.getApexY();
      const spots = [
        { x: 0.5, y: apexY + 0.065 },
        { x: 0.5, y: g.waistY },
        { x: 0.34, y: 0.44 },
        { x: 0.66, y: 0.44 },
        { x: 0.5, y: 0.76 },
        { x: 0.29, y: 0.64 },
        { x: 0.71, y: 0.64 }
      ];
      let sp = spots[0];
      let bestScore = -1;
      for (const s of spots) {
        const nearest = defenders.reduce((m, d) => Math.min(m, Math.hypot(d.x - s.x, d.y - s.y)), 1);
        const score = nearest + Math.random() * 0.05;
        if (score > bestScore) {
          bestScore = score;
          sp = s;
        }
      }
      const pick =
        hand.find((i) => i.card.type === 'unit' && i.card.id !== 'dolsoe') || hand.find((i) => i.card.type === 'unit');
      if (pick) playCard('red', pick.idx, sp.x, sp.y);
    }
  }

  function aiAttack(hand) {
    const defenders = state.units.filter((u) => alive(u) && u.team === 'blue');
    const attackers = state.units.filter((u) => alive(u) && u.team === 'red' && u.spawnDelay <= 0 && !u.neckJump);
    const strong = attackers.filter((a) => a.isIron);
    // 흙먼지: 아군이 아니라 상대 수비 무집단에 던져 둔화+눈 가리기
    const dustCloud = hand.find((i) => i.card.id === 'peanutrage');
    if (dustCloud && defenders.length >= 1 && (strong.length >= 1 || attackers.length >= 2)) {
      let bestDef = null;
      let bestCluster = 0;
      for (const d of defenders) {
        const c = defenders.filter((o) => Math.hypot(o.x - d.x, o.y - d.y) < 0.13).length;
        if (c > bestCluster) {
          bestCluster = c;
          bestDef = d;
        }
      }
      if (bestDef && (bestCluster >= 2 || strong.length >= 1)) {
        playCard('red', dustCloud.idx, bestDef.x, bestDef.y);
        return;
      }
    }
    const dust = hand.find((i) => i.card.id === 'dustlog');
    if (dust) {
      for (const a of attackers) {
        const blockers = defenders.filter((d) => Math.hypot(d.x - a.x, d.y - a.y) < 0.13);
        if (blockers.length >= 2 || (blockers.length >= 1 && a.isIron)) {
          playCard('red', dust.idx, blockers[0].x, blockers[0].y);
          return;
        }
      }
    }
    const thr = state.elixirRate >= 2 ? 5 : 6.5;
    if (state.redElixir < thr) return;
    const leftD = defenders.filter((d) => d.x < 0.45).length;
    const rightD = defenders.filter((d) => d.x > 0.55).length;
    const lowD = defenders.filter((d) => d.y > 0.55).length;
    let lane = leftD < rightD ? 'left' : rightD < leftD ? 'right' : Math.random() < 0.5 ? 'left' : 'right';
    if (lowD === 0 && Math.random() < 0.35) lane = 'center';
    const spawn =
      lane === 'left'
        ? { x: 0.08, y: 0.78 + Math.random() * 0.1 }
        : lane === 'right'
        ? { x: 0.92, y: 0.78 + Math.random() * 0.1 }
        : { x: 0.5 + (Math.random() - 0.5) * 0.06, y: 0.94 };
    const tank = hand.find((i) => i.card.type === 'unit' && i.card.rps === 'rock');
    const support = hand.find((i) => i.card.type === 'unit' && i.card.rps !== 'rock');
    const pick = tank && Math.random() < 0.6 ? tank : support || tank;
    if (pick) playCard('red', pick.idx, spawn.x, spawn.y);
  }

  // ───────────── 전투 (발은 선 뒤에 고정, 손만 넘겨서 공격 가능!) ─────────────
  function performAttack(u, target) {
    if (u.stunTimer > 0 || u.blindTimer > 0) return;
    u.atkCooldown = u.atkInterval / (u.rageTimer > 0 ? 1.42 : u.isIron ? 1.15 : 1.0);
    u.atkAnim = 1.0;
    u.atkTargetX = target.x;
    u.atkTargetY = target.y;
    if (u.projectile) {
      u.atkAcrossLine = false;
      window.sfx.charAttack(u.cardId, false, u.twinIdx);
      state.projectiles.push({
        team: u.team,
        cardId: u.cardId,
        kind: u.projectile,
        rps: u.rps,
        x: u.x,
        y: u.y - 0.015,
        tx: target.x,
        ty: target.y,
        targetRef: target,
        speed: 0.45,
        dmg: u.dmg,
        knockPower: u.knockPower,
        slowDur: u.slowDur,
        splashRadius: u.splashRadius
      });
      return;
    }
    const acrossLine = inside(u.x, u.y) !== inside(target.x, target.y);
    u.atkAcrossLine = acrossLine;
    applyUnitDamage(u.team, u.rps, u.dmg, u.knockPower, u.x, u.y, target, 0, acrossLine, u.cardId, u.twinIdx);
  }

  function applyUnitDamage(atkTeam, atkRps, baseDmg, knockPower, srcX, srcY, victim, slowDur, pull, atkCardId = null, atkTwinIdx = 0) {
    if (victim.dead) return;
    const mult = window.getRpsAdvantage(atkRps, victim.rps);
    const isCrit = mult > 1.5;
    victim.hp -= baseDmg * mult;
    if (slowDur > 0) victim.slowTimer = Math.max(victim.slowTimer, slowDur * (isCrit ? 1.4 : 1.0));
    window.sfx.charAttack(atkCardId, isCrit, atkTwinIdx);
    spawnAttackFx(atkRps, victim.x, victim.y, isCrit);

    // 깽깽이(한 발) 중 크리티컬 → 휘청이며 잠깐 멈춤 (예전 즉시 아웃 규칙 제거: 한 방 즉사 방지)
    if (isCrit && victim.hopping) {
      addFloatingText(victim.x, victim.y - 0.06, '💥휘청!', '#ff5722', 16);
      victim.stunTimer = Math.max(victim.stunTimer || 0, 0.45);
      state.shakeTimer = Math.max(state.shakeTimer, 0.12);
    }

    const dx = victim.x - srcX;
    const dy = victim.y - srcY;
    const dist = Math.max(0.001, Math.hypot(dx, dy));
    const critBoost = isCrit ? 1.35 : 1.0;
    const resist = victim.isIron ? 0.65 : victim.hopping ? 1.15 : 1.0;
    // 넉백 축소(×0.22): 일반 공격 한 번에 선 밖으로 날아가지 않고 대전이 이어지게
    let impulse = ((knockPower * critBoost * resist) / Math.sqrt(victim.mass)) * 0.22;
    let dirX;
    let dirY;
    if (pull) {
      // 선 반대편 상대는 손만 넘겨 끌어당긴다 (밖으로 끌어내기 / 안으로 끌어들이기)
      impulse *= isCrit ? 1.0 : 0.55;
      dirX = -dx / dist;
      dirY = -dy / dist;
    } else {
      const bias = inside(victim.x, victim.y) ? (victim.x >= 0.5 ? 0.35 : -0.35) : 0;
      dirX = dx / dist + bias;
      dirY = (dy / dist) * 0.75;
    }
    victim.kx += dirX * impulse;
    victim.ky += dirY * impulse;
    victim.knockTimer = Math.max(victim.knockTimer, isCrit ? 0.48 : 0.22);
    victim.knockByTeam = atkTeam;

    if (isCrit) {
      const cry = (window.CARD_BY_ID[atkCardId] && window.CARD_BY_ID[atkCardId].cry) || 'CRITICAL!';
      addFloatingText(victim.x, victim.y - 0.05, pull ? '✋손 뻗어 끌어당기기!' : `💥${cry}`, '#ffea00', 16);
      state.shakeTimer = Math.max(state.shakeTimer, 0.15);
    }
  }

  function scoreGoal(team, u, customSub = '') {
    if (state.goalFreezeTimer > 0) return;
    if (team === 'blue') state.blueScore++;
    else state.redScore++;
    const playerScoredFx = team === myTeam();
    if (playerScoredFx) spawnGoalConfetti();
    else spawnConcedeFx();
    state.shakeTimer = 0.48;
    state.goalFreezeTimer = 2.9;
    state.lastGoalTeam = team;
    // 실점 팀은 주저앉아 우는 연출 (득점 축하 연출은 기존 그대로)
    for (const lu of state.units) {
      if (!lu.dead && lu.team !== team) lu.cryTimer = 2.9;
    }
    state.pendingReset = true;
    state.flash = 1;
    state.flashColor = playerScoredFx ? '255,215,64' : '38,54,102';
    const playerScored = team === myTeam();
    if (playerScored) window.sfx.goal();
    else window.sfx.concede();
    window.sfx.voice(playerScored ? '만세! 최고야!' : '만세 허용!', { force: true, rate: 1.05, pitch: 1.32 });
    vibrate(playerScored ? [60, 40, 120, 40, 100] : 150);
    const subText = customSub || `${u ? u.name : ''}이(가) 만세통을 밟았다! +1점 🎉👑`;
    if (playerScored) {
      showBanner('🙌 만세!! +1점!', subText, '#ffca28', 2900);
      aiTaunt(['으악! 만세통 뚫렸다!! 😱', '말도 안 돼~!! 다시 해!'], 700);
    } else {
      showBanner('만세 허용!', customSub ? `상대 ${customSub}` : '상대가 만세통을 밟았습니다!', '#ff6e63', 2800);
      aiTaunt(['만세~! 내가 이겼지롱! 😆', '바깥 우회 역습 성공~! 😜'], 700);
    }
    sendNetEv({
      t: 'ev',
      kind: 'goal',
      team,
      unitName: u ? u.name : '',
      customSub,
      blueScore: state.blueScore,
      redScore: state.redScore
    });
    updateScoreHUD();
  }

  function startSecondHalf() {
    state.half = 2;
    state.matchLeft = HALF_SEC;
    state.units = [];
    state.projectiles = [];
    state.spellZones = [];
    state.shockwaves = [];
    state.slashFx = [];
    state.blueElixir = 6;
    state.redElixir = 6;
    state.elixirRate = 1;
    state.feverAnnounced = false;
    state.clutchAnnounced = false;
    state.lastTickSec = null;
    state.selectedSlot = null;
    state.blueCombo = 0;
    state.comboTimer = 0;
    state.wasElixirFull = false;
    window.sfx.halftime();
    window.sfx.setMode('battle');
    window.sfx.voice('공수 교대!', { force: true });
    const mineOff = roleOf(myTeam()) === 'offense';
    const sub = mineOff
      ? `전반 ${state.blueScore}:${state.redScore} → 후반 이제 [공격편]! 목을 건너 만세통 돌파!`
      : `전반 ${state.blueScore}:${state.redScore} → 후반 이제 [수비편]! 오징어 안에서 만세통을 지켜라!`;
    showBanner('공수 교대!', sub, '#80d8ff', 2800);
    sendNetEv({ t: 'ev', kind: 'halftime', blueScore: state.blueScore, redScore: state.redScore });
    updateTopRolePlaque();
    renderHandUI();
  }

  // ───────────── 시뮬레이션 (Zero-Alloc & 60fps 게스트 보간) ─────────────
  const _liveBuf = [];
  let _prevX = new Float64Array(64);
  let _prevY = new Float64Array(64);
  let _prevIn = new Uint8Array(64);
  const _renderUnits = [];

  function fastRemove(arr, idx) {
    const last = arr.length - 1;
    if (idx !== last) arr[idx] = arr[last];
    arr.pop();
  }

  function hasActiveFx() {
    return (
      state.particles.length > 0 ||
      state.fireworks.length > 0 ||
      state.slashFx.length > 0 ||
      state.shockwaves.length > 0 ||
      state.confetti.length > 0 ||
      state.floatingTexts.length > 0 ||
      state.goalCelebrateTimer > 0 ||
      state.flash > 0 ||
      state.shakeTimer > 0
    );
  }

  function updateFx(dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.r += dt * 10;
      pt.life -= dt;
      if (pt.life <= 0) fastRemove(state.particles, i);
    }
    const fwDrag = Math.pow(0.28, dt);
    for (let i = state.fireworks.length - 1; i >= 0; i--) {
      const fw = state.fireworks[i];
      fw.x += fw.vx * dt;
      fw.y += fw.vy * dt;
      fw.vx *= fwDrag;
      fw.vy = fw.vy * fwDrag + 0.14 * dt;
      fw.life -= dt;
      if (fw.life <= 0) fastRemove(state.fireworks, i);
    }
    for (let i = state.slashFx.length - 1; i >= 0; i--) {
      state.slashFx[i].life -= dt;
      if (state.slashFx[i].life <= 0) fastRemove(state.slashFx, i);
    }
    for (let i = state.shockwaves.length - 1; i >= 0; i--) {
      const sw = state.shockwaves[i];
      sw.life -= dt;
      const p = 1 - Math.max(0, sw.life / sw.maxLife);
      const inv = 1 - p;
      sw.r = 0.015 + (sw.maxR - 0.015) * (1 - inv * inv);
      if (sw.life <= 0) fastRemove(state.shockwaves, i);
    }
    for (let i = state.confetti.length - 1; i >= 0; i--) {
      const cf = state.confetti[i];
      cf.x += cf.vx * dt;
      cf.y += cf.vy * dt;
      cf.vy += 0.45 * dt;
      cf.rot += cf.vrot * dt;
      cf.life -= dt;
      if (cf.life <= 0) fastRemove(state.confetti, i);
    }
    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.life -= dt;
      if (ft.life <= 0) fastRemove(state.floatingTexts, i);
    }
    if (state.goalCelebrateTimer > 0) state.goalCelebrateTimer = Math.max(0, state.goalCelebrateTimer - dt);
    if (state.flash > 0) state.flash = Math.max(0, state.flash - dt * 1.6);
    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - dt);
  }

  // 온라인 게스트: 13Hz 호스트 스냅샷 사이를 60fps 데드레커닝으로 부드럽게 보간
  function updateGuestUnits(dt) {
    if (state.goalFreezeTimer > 0) {
      state.goalFreezeTimer = Math.max(0, state.goalFreezeTimer - dt);
    } else {
      state.matchLeft = Math.max(0, state.matchLeft - dt);
      const baseRegen = (1 / 2.45) * state.elixirRate; // 슬로우 템포: 게이지 천천히
      state.blueElixir = Math.min(10, state.blueElixir + baseRegen * (roleOf('blue') === 'offense' ? 1.14 : 1) * dt);
      state.redElixir = Math.min(10, state.redElixir + baseRegen * (roleOf('red') === 'offense' ? 1.14 : 1) * dt);
    }
    const blend = 1 - Math.exp(-18 * dt);
    const frozen = state.goalFreezeTimer > 0;
    for (let i = 0; i < state.units.length; i++) {
      const u = state.units[i];
      u.netAge = (u.netAge || 0) + dt;
      if (u.atkAnim > 0) u.atkAnim = Math.max(0, u.atkAnim - dt * 3.8);
      if (u.spawnDelay > 0) u.spawnDelay = Math.max(0, u.spawnDelay - dt);
      if (u.knockTimer > 0) u.knockTimer = Math.max(0, u.knockTimer - dt);
      if (u.slowTimer > 0) u.slowTimer = Math.max(0, u.slowTimer - dt);
      if (u.stunTimer > 0) u.stunTimer = Math.max(0, u.stunTimer - dt);
      if (u.blindTimer > 0) u.blindTimer = Math.max(0, u.blindTimer - dt);
      if (u.cryTimer > 0) u.cryTimer = Math.max(0, u.cryTimer - dt);
      if (u.rageTimer > 0) u.rageTimer = Math.max(0, u.rageTimer - dt);
      if (u.dashCooldown > 0) u.dashCooldown = Math.max(0, u.dashCooldown - dt);

      const canExtrapolate = !frozen && !(u.stunTimer > 0) && !(u.spawnDelay > 0);
      const lead = canExtrapolate ? Math.min(0.085, u.netAge) : 0;
      const baseX = u.netX !== undefined ? u.netX : u.x;
      const baseY = u.netY !== undefined ? u.netY : u.y;
      const tx = clamp(baseX + (u.vx || 0) * lead, 0.02, 0.98);
      const ty = clamp(baseY + (u.vy || 0) * lead, 0.04, 0.985);
      const dx = tx - u.x;
      const dy = ty - u.y;
      if (dx * dx + dy * dy > 0.0324) {
        u.x = tx;
        u.y = ty;
      } else {
        u.x += dx * blend;
        u.y += dy * blend;
      }
    }
    if (!frozen) {
      for (let i = 0; i < state.projectiles.length; i++) {
        const p = state.projectiles[i];
        if (p.vx || p.vy) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        }
      }
      for (let i = state.spellZones.length - 1; i >= 0; i--) {
        state.spellZones[i].life = Math.max(0, state.spellZones[i].life - dt);
      }
    }
  }

  function updateSimulation(dt) {
    state.timeSec += dt;
    if (!state.running) {
      updateFx(dt);
      return;
    }

    // 온라인 게스트는 호스트 스냅샷 + 로컬 60fps 데드레커닝 보간으로 끊김 없이 갱신
    if (isGuestOnline()) {
      updateGuestUnits(dt);
      updateFx(dt);
      syncLiveHUD();
      return;
    }

    if (state.hitstopTimer > 0) {
      state.hitstopTimer -= dt;
      updateFx(dt * 0.4);
      return;
    }

    if (state.goalFreezeTimer > 0) {
      state.goalFreezeTimer -= dt;
      for (let i = 0; i < state.units.length; i++) {
        const u = state.units[i];
        if (u.atkAnim > 0) u.atkAnim = Math.max(0, u.atkAnim - dt * 3.8);
      }
      if (state.goalFreezeTimer <= 0 && state.pendingReset) {
        state.pendingReset = false;
        state.units.length = 0;
        state.projectiles.length = 0;
        state.spellZones.length = 0;
        state.shockwaves.length = 0;
        window.sfx.whistle(false);
        if (isHostOnline()) sendOnlineSnapshot(true);
      }
      updateFx(dt);
      syncLiveHUD();
      if (isHostOnline()) {
        netSyncAccum += dt;
        if (netSyncAccum >= 0.075) {
          netSyncAccum = 0;
          sendOnlineSnapshot();
        }
      }
      return;
    }

    if (state.comboTimer > 0) {
      state.comboTimer = Math.max(0, state.comboTimer - dt);
      if (state.comboTimer === 0) state.blueCombo = 0;
    }

    // 1. 경기 시계 · 피버 · 막판
    state.matchLeft -= dt;
    if (!state.feverAnnounced && state.matchLeft <= 30) {
      state.feverAnnounced = true;
      state.elixirRate = 2;
      window.sfx.fever();
      window.sfx.setMode('fever');
      showBanner('⚡2x 엘릭서!', '피버 타임! 남은 30초 총공세!', '#f48fb1', 1800);
      sendNetEv({ t: 'ev', kind: 'fever' });
    }
    if (!state.clutchAnnounced && state.matchLeft <= 10) {
      state.clutchAnnounced = true;
      window.sfx.setMode('clutch');
      sendNetEv({ t: 'ev', kind: 'clutch' });
    }
    const secLeft = Math.ceil(state.matchLeft);
    if (secLeft <= 5 && secLeft >= 1 && state.lastTickSec !== secLeft) {
      state.lastTickSec = secLeft;
      window.sfx.tick(secLeft === 1);
    }
    if (state.matchLeft <= 0) {
      if (state.half === 1) {
        startSecondHalf();
        return;
      }
      finishMatch();
      return;
    }

    // 2. 엘릭서 (선수 컨트롤에 집중할 수 있도록 차분한 템포: 약 2.02초당 1코스트)
    const baseRegen = (1 / 2.45) * state.elixirRate; // 슬로우 템포: 게이지 천천히
    const prevBlueElixir = state.blueElixir;
    state.blueElixir = Math.min(10, state.blueElixir + baseRegen * (roleOf('blue') === 'offense' ? 1.14 : 1) * dt);
    state.redElixir = Math.min(10, state.redElixir + baseRegen * (roleOf('red') === 'offense' ? 1.14 : 1) * dt);
    if (state.blueElixir >= 9.99 && prevBlueElixir < 9.99 && !state.wasElixirFull) {
      state.wasElixirFull = true;
      window.sfx.elixirFull();
    } else if (state.blueElixir < 9.2) {
      state.wasElixirFull = false;
    }

    // 3. AI
    updateOpponentAI(dt);

    // 4. 스펠 지속
    for (let i = state.spellZones.length - 1; i >= 0; i--) {
      const sz = state.spellZones[i];
      sz.life -= dt;
      if (sz.kind === 'dust_cloud') {
        const rSq = sz.r * sz.r;
        for (let k = 0; k < state.units.length; k++) {
          const u = state.units[k];
          if (u.team !== sz.team && !u.dead) {
            const dx = u.x - sz.x;
            const dy = u.y - sz.y;
            if (dx * dx + dy * dy <= rSq) {
              u.slowTimer = Math.max(u.slowTimer, 0.5);
              u.blindTimer = Math.max(u.blindTimer || 0, 0.5);
            }
          }
        }
      }
      if (sz.life <= 0) fastRemove(state.spellZones, i);
    }

    // 5. 유닛
    const g = G();
    let anyHoppingMoved = false;
    let enemyNearGoal = false;
    const myT = myTeam();
    for (let ui = 0; ui < state.units.length; ui++) {
      const u = state.units[ui];
      if (u.dead) continue;
      if (u.routeAlpha > 0) u.routeAlpha = Math.max(0, u.routeAlpha - dt);
      if (u.dashCooldown > 0) u.dashCooldown = Math.max(0, u.dashCooldown - dt);
      if (u.slowTimer > 0) u.slowTimer = Math.max(0, u.slowTimer - dt);
      if (u.stunTimer > 0) u.stunTimer = Math.max(0, u.stunTimer - dt);
      if (u.blindTimer > 0) u.blindTimer = Math.max(0, u.blindTimer - dt);
      if (u.cryTimer > 0) u.cryTimer = Math.max(0, u.cryTimer - dt);
      if (u.rageTimer > 0) u.rageTimer = Math.max(0, u.rageTimer - dt);
      if (u.ignoreTimer > 0) u.ignoreTimer = Math.max(0, u.ignoreTimer - dt);
      if (u.atkAnim > 0) u.atkAnim = Math.max(0, u.atkAnim - dt * 3.8);
      if (u.spawnDelay > 0) {
        u.spawnDelay = Math.max(0, u.spawnDelay - dt);
        continue;
      }

      // 삼각형 밑 좁은 목(강)을 좌↔우로 뛰어넘는 공중 점프 처리!
      if (u.neckJump) {
        const nj = u.neckJump;
        nj.t += dt / nj.dur;
        const p = Math.min(1, nj.t);
        u.x = nj.fromX + (nj.toX - nj.fromX) * p;
        u.y = g.waistY;
        u.vx = (nj.toX - nj.fromX) / nj.dur;
        u.vy = 0;
        u.jumpArc = Math.sin(p * Math.PI) * 1.25;
        if (!liteMode && state.particles.length < 70 && Math.random() < dt * 14) {
          state.particles.push({
            x: u.x,
            y: u.y,
            vx: 0,
            vy: 0.02,
            r: 2.5,
            life: 0.25,
            maxLife: 0.25,
            color: 'rgba(130, 225, 255, 0.85)'
          });
        }
        if (p >= 1) {
          u.x = nj.toX;
          u.y = g.waistY;
          u.jumpArc = 0;
          u.neckJump = null;
          if (u.wpIdx < u.waypoints.length - 1) u.wpIdx++;
          becomeAmhaeng(u, '목 건너기 성공! 파워 UP!');
        }
        continue;
      }

      if (u.jumpTimer > 0) {
        u.jumpTimer = Math.max(0, u.jumpTimer - dt);
        u.jumpArc = Math.sin((u.jumpTimer / 0.36) * Math.PI);
      } else {
        u.jumpArc = 0;
      }

      // 넉백 + 선 넘김 아웃 판정
      if (u.knockTimer > 0) {
        const wasIn = inside(u.x, u.y);
        u.knockTimer = Math.max(0, u.knockTimer - dt);
        u.x = clamp(u.x + u.kx * dt * 5.2, 0.02, 0.98);
        u.y = clamp(u.y + u.ky * dt * 5.2, 0.05, 0.985);
        const kDecay = Math.pow(0.08, dt);
        u.kx *= kDecay;
        u.ky *= kDecay;
        if (wasIn !== inside(u.x, u.y)) {
          markOut(u, wasIn ? '선 밖으로 밀려남!' : '선 안으로 끌려감!', u.knockByTeam);
          continue;
        }
        if (u.knockTimer > 0.12) continue;
      }

      if (u.hp <= 0) {
        u.dead = true;
        spawnDustBurst(u.x, u.y, 10);
        addFloatingText(u.x, u.y - 0.03, '탈락!', '#ffccbc', 12);
        continue;
      }

      // 바람 스턴: 넘어진 동안 이동·공격 정지
      if (u.stunTimer > 0) {
        u.vx = 0;
        u.vy = 0;
        continue;
      }

      // 방어팀 역습수가 문(입구)을 통해 바깥마당으로 나간 순간 기록!
      if (u.counterRunner && !u.exitedViaDoor && !inside(u.x, u.y) && u.y > g.sqBottom) {
        u.exitedViaDoor = true;
        addFloatingText(u.x, u.y - 0.04, '⚡바깥 우회 돌격!', '#80d8ff', 13);
      }

      // 만세통 도달 (공격편 OR 문으로 나와 바깥으로 돌아온 방어팀 역습수 모두 +1점 & 화려한 승리 연출!)
      if (u.role === 'offense' && window.isInCircle(u.x, u.y, 0.98)) {
        scoreGoal(u.team, u);
        break;
      }
      if (u.role === 'defense' && u.counterRunner && u.exitedViaDoor && window.isInCircle(u.x, u.y, 0.98)) {
        scoreGoal(u.team, u, `⚡ 방어팀 ${u.name} 바깥 우회 만세통 돌파! +1점 🎉👑`);
        break;
      }
      if (
        (u.role === 'offense' && u.team !== myT && u.y < g.triBaseY - 0.06) ||
        (u.counterRunner && u.exitedViaDoor && u.team !== myT && u.y < 0.34)
      ) {
        enemyNearGoal = true;
      }

      // 타깃 선택
      const offense = u.role === 'offense';
      const isRunner = offense || !!u.counterRunner;
      const finalGoalRush =
        ((offense && inside(u.x, u.y)) || (u.counterRunner && u.exitedViaDoor)) &&
        window.isInCircle(u.x, u.y, 1.45);
      let target = null;
      if (!finalGoalRush && !(isRunner && u.targetMode === 'goal_only')) {
        const aggro = isRunner ? Math.max(0.11, u.range + 0.045) : Math.max(0.17, u.range + 0.055);
        const aggroSq = aggro * aggro;
        let bestScore = 999;
        for (let fi = 0; fi < state.units.length; fi++) {
          const foe = state.units[fi];
          if (foe.team === u.team || foe.dead || foe.spawnDelay > 0 || foe.neckJump) continue;
          if (foe.uid === u.ignoreUid && u.ignoreTimer > 0) continue;
          const dx = foe.x - u.x;
          const dy = foe.y - u.y;
          const dSq = dx * dx + dy * dy;
          if (dSq > aggroSq) continue;
          if (!isRunner) {
            const hdx = foe.x - u.homeX;
            const hdy = foe.y - u.homeY;
            if (hdx * hdx + hdy * hdy > 0.09) continue;
          }
          const d = Math.sqrt(dSq);
          const adv = window.getRpsAdvantage(u.rps, foe.rps);
          const score = d - (adv > 1.5 ? 0.03 : 0) - (!offense && foe.isIron ? 0.03 : 0);
          if (score < bestScore) {
            bestScore = score;
            target = foe;
          }
        }
      }

      if (!(u.blindTimer > 0)) u.atkCooldown = Math.max(0, u.atkCooldown - dt);
      if (target) {
        const d = Math.hypot(target.x - u.x, target.y - u.y);
        // 발은 선 뒤에 고정한 채, 선 반대편 상대에게 손만 뻗어 공격 가능!
        const acrossLine = inside(u.x, u.y) !== inside(target.x, target.y);
        const reach = u.projectile ? u.range : u.range + (acrossLine ? 0.058 : 0);
        if (d <= reach + target.radius * 0.7) {
          u.vx = 0;
          u.vy = 0;
          if (u.atkCooldown <= 0) performAttack(u, target);
          continue;
        }
      }

      // 목적지
      let destX = u.x;
      let destY = u.y;
      if (target) {
        destX = target.x;
        destY = target.y;
      } else if (isRunner && finalGoalRush) {
        destX = g.circle.x;
        destY = g.circle.y;
      } else if (isRunner) {
        const wp = u.waypoints[u.wpIdx];
        if (wp) {
          destX = wp.x;
          destY = wp.y;
          const wdx = destX - u.x;
          const wdy = destY - u.y;
          if (wdx * wdx + wdy * wdy < 0.001156) {
            if (offense && wp.neckJumpTo !== undefined && u.hopping && !u.isIron) {
              u.neckJump = { fromX: u.x, toX: wp.neckJumpTo, t: 0, dur: 0.46 };
              if (u.wpIdx < u.waypoints.length - 1) u.wpIdx++;
              window.sfx.skillDash(u.cardId, u.twinIdx);
              spawnDustBurst(u.x, u.y, 10, 'rgba(130, 225, 255, 0.9)', 0.14);
              addFloatingText(u.x, u.y - 0.04, '목 건너기!', '#80d8ff', 13);
              continue;
            }
            if (u.wpIdx < u.waypoints.length - 1) u.wpIdx++;
          }
        }
      } else {
        destX = u.homeX;
        destY = u.homeY;
      }

      const mdx = destX - u.x;
      const mdy = destY - u.y;
      const mdist = Math.hypot(mdx, mdy);
      if (mdist > 0.006) {
        let spd = u.speed;
        if (offense) spd *= u.isIron ? 1.55 : u.hopping ? 0.72 : 1;
        else if (u.counterRunner) spd *= 1.15;
        if (u.rageTimer > 0) spd *= 1.38;
        if (u.slowTimer > 0) spd *= 0.54;
        const step = Math.min(mdist, spd * dt);
        const nx = u.x + (mdx / mdist) * step;
        const ny = u.y + (mdy / mdist) * step;
        let moved = false;
        if (canMove(u, nx, ny)) {
          u.x = nx;
          u.y = ny;
          moved = true;
        } else if (canMove(u, nx, u.y)) {
          u.x = nx;
          moved = true;
        } else if (canMove(u, u.x, ny)) {
          u.y = ny;
          moved = true;
        }
        u.vx = moved ? (mdx / mdist) * spd : 0;
        u.vy = moved ? (mdy / mdist) * spd : 0;
        if (moved) {
          if (u.hopping) anyHoppingMoved = true;
          if (u.isIron && !liteMode && state.particles.length < 70 && Math.random() < dt * 7) {
            state.particles.push({
              x: u.x + (Math.random() - 0.5) * 0.016,
              y: u.y + 0.015,
              vx: 0,
              vy: 0.015,
              r: 2.4,
              life: 0.3,
              maxLife: 0.3,
              color: 'rgba(179, 136, 255, 0.85)'
            });
          }
          u.blockedTimer = 0;
        } else {
          u.blockedTimer += dt;
          if (target && u.blockedTimer > 0.6) {
            u.ignoreUid = target.uid;
            u.ignoreTimer = 2.5;
            u.blockedTimer = 0;
          }
        }
      } else {
        u.vx = 0;
        u.vy = 0;
      }
    }

    if (anyHoppingMoved) window.sfx.hopStep();
    if (enemyNearGoal) window.sfx.dangerPulse();

    // 6. 충돌 분리 (무할당 버퍼 재사용 · 발은 분필선을 절대 넘거나 밟지 않도록 엄격 보호!)
    _liveBuf.length = 0;
    for (let i = 0; i < state.units.length; i++) {
      const u = state.units[i];
      if (!u.dead && u.spawnDelay <= 0 && !u.neckJump) _liveBuf.push(u);
    }
    const liveLen = _liveBuf.length;
    if (liveLen > _prevX.length) {
      const cap = liveLen + 32;
      _prevX = new Float64Array(cap);
      _prevY = new Float64Array(cap);
      _prevIn = new Uint8Array(cap);
    }
    for (let i = 0; i < liveLen; i++) {
      const u = _liveBuf[i];
      _prevX[i] = u.x;
      _prevY[i] = u.y;
      _prevIn[i] = inside(u.x, u.y) ? 1 : 0;
    }
    for (let i = 0; i < liveLen; i++) {
      const a = _liveBuf[i];
      for (let j = i + 1; j < liveLen; j++) {
        const b = _liveBuf[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minDist = (a.radius + b.radius) * 0.78;
        const dSq = dx * dx + dy * dy;
        if (dSq > 1e-8 && dSq < minDist * minDist) {
          const dist = Math.sqrt(dSq);
          const push = (minDist - dist) * 0.35;
          const nx = dx / dist;
          const ny = dy / dist;
          const tm = a.mass + b.mass;
          a.x -= nx * push * (b.mass / tm);
          a.y -= ny * push * (b.mass / tm);
          b.x += nx * push * (a.mass / tm);
          b.y += ny * push * (a.mass / tm);
        }
      }
    }
    for (let i = 0; i < liveLen; i++) {
      const u = _liveBuf[i];
      if (u.knockTimer > 0) continue;
      const nowIn = inside(u.x, u.y) ? 1 : 0;
      const px = _prevX[i];
      const py = _prevY[i];
      const manseZone = isManseEntryZone(u.x, u.y) && isManseEntryZone(px, py);
      if (
        nowIn !== _prevIn[i] ||
        (!manseZone && window.segmentCrossesChalkWalls(px, py, u.x, u.y)) ||
        (!manseZone && window.distToChalkWalls(u.x, u.y) < FOOT_MARGIN)
      ) {
        u.x = px;
        u.y = py;
      }
    }

    // 7. 투사체
    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const p = state.projectiles[i];
      if (p.targetRef && !p.targetRef.dead) {
        p.tx = p.targetRef.x;
        p.ty = p.targetRef.y;
      }
      const dx = p.tx - p.x;
      const dy = p.ty - p.y;
      const dist = Math.hypot(dx, dy);
      const step = p.speed * dt;
      if (dist <= step + 0.015) {
        if (p.splashRadius > 0) {
          spawnDustBurst(p.tx, p.ty, 12, 'rgba(128, 216, 255, 0.9)', 0.18);
          for (let k = 0; k < state.units.length; k++) {
            const u = state.units[k];
            if (u.team !== p.team && !u.dead && Math.hypot(u.x - p.tx, u.y - p.ty) <= p.splashRadius + u.radius) {
              applyUnitDamage(p.team, p.rps, p.dmg, p.knockPower, p.tx, p.ty, u, p.slowDur, false, p.cardId);
            }
          }
        } else if (p.targetRef && !p.targetRef.dead) {
          applyUnitDamage(p.team, p.rps, p.dmg, p.knockPower, p.x, p.y, p.targetRef, p.slowDur, false, p.cardId);
        }
        fastRemove(state.projectiles, i);
      } else {
        const inv = 1 / dist;
        p.vx = dx * inv * p.speed;
        p.vy = dy * inv * p.speed;
        p.x += dx * inv * step;
        p.y += dy * inv * step;
      }
    }

    // 탈락 유닛 인플레이스 압축 (매 프레임 배열 재생성 제거)
    let writeIdx = 0;
    for (let i = 0; i < state.units.length; i++) {
      const u = state.units[i];
      if (!u.dead) state.units[writeIdx++] = u;
    }
    state.units.length = writeIdx;

    updateFx(dt);
    syncLiveHUD();
    if (isHostOnline()) {
      netSyncAccum += dt;
      if (netSyncAccum >= 0.075) {
        netSyncAccum = 0;
        sendOnlineSnapshot();
      }
    }
  }

  // ───────────── 프리베이킹 오버레이 헬퍼 (클러치 비네트 & 배치 구역) ─────────────
  function getBakedVignette(w, h) {
    if (bakedVignette) return bakedVignette;
    const vw = Math.max(64, Math.round(w * 0.5));
    const vh = Math.max(64, Math.round(h * 0.5));
    const off = document.createElement('canvas');
    off.width = vw;
    off.height = vh;
    const octx = off.getContext('2d');
    const grd = octx.createRadialGradient(vw / 2, vh / 2, vh * 0.3, vw / 2, vh / 2, vh * 0.75);
    grd.addColorStop(0, 'rgba(255,0,0,0)');
    grd.addColorStop(1, 'rgba(200,20,10,1)');
    octx.fillStyle = grd;
    octx.fillRect(0, 0, vw, vh);
    bakedVignette = off;
    return off;
  }

  function getBakedDeployOverlay(w, h, role) {
    if (role === 'offense' && bakedOffenseZone) return bakedOffenseZone;
    if (role !== 'offense' && bakedDefenseZone) return bakedDefenseZone;
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const octx = off.getContext('2d');
    const g = G();
    octx.fillStyle = 'rgba(118, 255, 3, 0.12)';
    octx.strokeStyle = 'rgba(118, 255, 3, 0.65)';
    octx.lineWidth = 2 * dpr;
    if (role === 'offense') {
      octx.save();
      octx.beginPath();
      octx.rect(0, 0, w, h);
      window.traceCourtPath(octx, w, h);
      octx.clip('evenodd');
      octx.fillRect(0.03 * w, 0.03 * h, 0.94 * w, 0.95 * h);
      octx.setLineDash([7 * dpr, 5 * dpr]);
      octx.strokeRect(0.03 * w, 0.03 * h, 0.94 * w, 0.95 * h);
      octx.restore();
      bakedOffenseZone = off;
    } else {
      octx.save();
      octx.beginPath();
      window.traceCourtPath(octx, w, h);
      octx.fill('evenodd');
      octx.setLineDash([7 * dpr, 5 * dpr]);
      octx.stroke();
      // 만세통 동그라미도 수비 배치 가능 구역임을 또렷이 표시
      octx.setLineDash([]);
      octx.strokeStyle = 'rgba(144, 238, 144, 0.95)';
      octx.lineWidth = 3 * dpr;
      octx.beginPath();
      octx.arc(g.circle.x * w, g.circle.y * h, g.circle.r * w, 0, Math.PI * 2);
      octx.stroke();
      octx.font = `900 ${Math.round(10.5 * dpr)}px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif`;
      octx.textAlign = 'center';
      octx.fillStyle = '#eaffea';
      octx.strokeStyle = '#123d12';
      octx.lineWidth = 3 * dpr;
      octx.strokeText('만세통 수비 배치 가능', g.circle.x * w, (g.circle.y - g.circle.r / window.COURT_ASPECT) * h - 6 * dpr);
      octx.fillText('만세통 수비 배치 가능', g.circle.x * w, (g.circle.y - g.circle.r / window.COURT_ASPECT) * h - 6 * dpr);
      const zy = (g.sqBottom - 0.11) * h;
      const zh = 0.11 * h;
      octx.fillStyle = 'rgba(0, 229, 255, 0.18)';
      octx.strokeStyle = '#40e0ff';
      octx.setLineDash([5 * dpr, 4 * dpr]);
      octx.fillRect(g.sqLeft * w, zy, (g.sqRight - g.sqLeft) * w, zh);
      octx.strokeRect(g.sqLeft * w, zy, (g.sqRight - g.sqLeft) * w, zh);
      octx.setLineDash([]);
      octx.font = `900 ${Math.round(11 * dpr)}px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif`;
      octx.textAlign = 'center';
      octx.fillStyle = '#e0f7fa';
      octx.strokeStyle = '#042229';
      octx.lineWidth = 3 * dpr;
      octx.strokeText('⚡ 여기 배치 → 문으로 나와 바깥 우회 만세통 +1점!', w * 0.5, zy + zh * 0.54);
      octx.fillText('⚡ 여기 배치 → 문으로 나와 바깥 우회 만세통 +1점!', w * 0.5, zy + zh * 0.54);
      octx.restore();
      bakedDefenseZone = off;
    }
    return off;
  }

  // ───────────── 렌더링 (Zero-shadowBlur 모바일 하드웨어 가속) ─────────────
  function renderArena() {
    if (!bakedCourt) resizeCanvas();
    const w = canvas.width;
    const h = canvas.height;
    ctx.save();
    if (state.shakeTimer > 0) {
      const mag = state.shakeTimer * 18 * dpr;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }
    if (bakedCourt) ctx.drawImage(bakedCourt, 0, 0, w, h);

    drawManseTarget(w, h);

    for (let i = 0; i < state.spellZones.length; i++) {
      const sz = state.spellZones[i];
      const alpha = Math.min(1, sz.life / 0.4) * 0.36;
      ctx.fillStyle =
        sz.kind === 'dust_cloud'
          ? `rgba(185, 143, 87, ${alpha * 1.5})`
          : sz.kind === 'rage'
            ? `rgba(224, 64, 251, ${alpha})`
            : `rgba(235, 200, 145, ${alpha * 1.4})`;
      ctx.strokeStyle = sz.kind === 'dust_cloud' ? '#c8a97a' : sz.kind === 'rage' ? '#ff80fc' : '#ffe082';
      ctx.lineWidth = 2.5 * dpr;
      ctx.beginPath();
      ctx.arc(sz.x * w, sz.y * h, sz.r * w, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (sz.kind === 'dust_cloud') {
        // 흙먼지 뭉게뭉게: 구름 덩어리가 부풀며 퍼지고 천천히 사라짐 (위치 기반 시드라 온라인 양쪽 동일)
        const age = Math.max(0, (sz.maxLife || 5) - sz.life);
        const fade = Math.min(1, age / 0.5) * Math.min(1, sz.life / 1.1);
        const puffs = liteMode ? 7 : 13;
        const seed = (sz.x * 127.1 + sz.y * 311.7) % 1;
        for (let pi = 0; pi < puffs; pi++) {
          const ph = seed + pi * 0.618;
          const ang = ph * Math.PI * 2 + age * 0.35 * (pi % 2 ? 1 : -1);
          const dist = sz.r * (0.25 + 0.62 * ((ph * 7.3) % 1)) * Math.min(1, 0.35 + age * 0.45);
          const grow = Math.min(1, age / 1.6);
          const pr = sz.r * w * (0.34 + 0.3 * ((ph * 3.7) % 1)) * (0.45 + 0.75 * grow);
          const px = (sz.x + Math.cos(ang) * dist) * w;
          const py = (sz.y + Math.sin(ang) * dist * 0.82 - age * 0.008) * h;
          const pa = fade * (0.34 - 0.16 * ((ph * 5.1) % 1));
          ctx.fillStyle = `rgba(196, 158, 104, ${pa.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, pr, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(222, 190, 138, ${(pa * 0.55).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px - pr * 0.22, py - pr * 0.28, pr * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 배치 가능 구역 미리보기 (호스트/게스트 본인 팀 기준)
    const me = myTeam();
    const myHand = me === 'blue' ? state.blueHand : state.redHand;
    const activeSlot = state.pointer.dragging ? state.pointer.slotIdx : state.selectedSlot;
    if (state.running && activeSlot !== null) {
      const card = window.CARD_BY_ID[myHand[activeSlot]];
      if (card) {
        drawDeployZone(w, h, card, roleOf(me));
        if (state.pointer.onCourt) {
          const p = resolveDeploy(me, card, state.pointer.nx, state.pointer.ny);
          if (card.type === 'spell') {
            ctx.fillStyle = card.spellKind === 'dust_cloud' ? 'rgba(185, 143, 87, 0.3)' : 'rgba(255, 224, 130, 0.25)';
            ctx.strokeStyle = '#ffea00';
            ctx.lineWidth = 2.5 * dpr;
            ctx.beginPath();
            ctx.arc(p.x * w, p.y * h, card.radius * w, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else if (roleOf(me) === 'offense') {
            drawChalkRouteArrow(w, h, p.x, p.y, buildAttackRoute(p.x, p.y), 0.92, true);
          } else if (p.counterRunner) {
            drawChalkRouteArrow(w, h, p.x, p.y, buildDefenseCounterRoute(state.pointer.nx), 0.95, true, '#40e0ff');
          } else {
            ctx.save();
            ctx.strokeStyle = 'rgba(118, 255, 3, 0.78)';
            ctx.setLineDash([5 * dpr, 4 * dpr]);
            ctx.lineWidth = 2 * dpr;
            ctx.beginPath();
            ctx.arc(p.x * w, p.y * h, 0.17 * w, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
          if (card.type !== 'spell') {
            for (let fi = 0; fi < state.units.length; fi++) {
              const foe = state.units[fi];
              if (foe.team === me) continue;
              const fdx = foe.x - p.x;
              const fdy = foe.y - p.y;
              if (fdx * fdx + fdy * fdy < 0.0676) {
                const adv = window.getRpsAdvantage(card.rps, foe.rps);
                ctx.save();
                ctx.strokeStyle = adv > 1.5 ? '#76ff03' : adv < 0.9 ? '#ff5252' : '#ffd54f';
                ctx.lineWidth = 2 * dpr;
                ctx.setLineDash([4 * dpr, 4 * dpr]);
                ctx.beginPath();
                ctx.moveTo(p.x * w, p.y * h);
                ctx.lineTo(foe.x * w, foe.y * h);
                ctx.stroke();
                ctx.font = `900 ${Math.round(11 * dpr)}px sans-serif`;
                ctx.fillStyle = ctx.strokeStyle;
                ctx.textAlign = 'center';
                ctx.fillText(adv > 1.5 ? '★상성 유리!' : adv < 0.9 ? '⚠카운터 주의' : '!', foe.x * w, foe.y * h - 32 * dpr);
                ctx.restore();
              }
            }
          }
        }
      }
    }

    for (let i = 0; i < state.units.length; i++) {
      const u = state.units[i];
      if ((u.role === 'offense' || u.counterRunner) && u.routeAlpha > 0 && u.waypoints && u.waypoints.length) {
        drawChalkRouteArrow(
          w,
          h,
          u.x,
          u.y,
          u.waypoints,
          Math.min(0.62, u.routeAlpha * 0.26),
          u.team === me,
          u.counterRunner ? '#40e0ff' : null,
          u.wpIdx || 0
        );
      }
    }

    // 무할당 Y정렬 (프레임 간 거의 정렬된 배열에 최적인 인플레이스 삽입 정렬)
    _renderUnits.length = 0;
    for (let i = 0; i < state.units.length; i++) _renderUnits.push(state.units[i]);
    for (let i = 1; i < _renderUnits.length; i++) {
      const cur = _renderUnits[i];
      let j = i - 1;
      while (j >= 0 && _renderUnits[j].y > cur.y) {
        _renderUnits[j + 1] = _renderUnits[j];
        j--;
      }
      _renderUnits[j + 1] = cur;
    }
    for (let i = 0; i < _renderUnits.length; i++) {
      const u = _renderUnits[i];
      window.drawUnitSprite(ctx, w, h, u, state.timeSec, u.team === me);
    }

    // 투사체 (shadowBlur 대신 초고속 헤일로 원 + 코어 원)
    for (let i = 0; i < state.projectiles.length; i++) {
      const p = state.projectiles[i];
      const px = p.x * w;
      const py = p.y * h;
      if (p.kind === 'marble') {
        ctx.fillStyle = 'rgba(64, 196, 255, 0.28)';
        ctx.beginPath();
        ctx.arc(px, py, 11.5 * dpr, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#4fc3f7';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.1 * dpr;
        ctx.beginPath();
        ctx.arc(px, py, 6.8 * dpr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = '#8d5524';
        ctx.strokeStyle = '#1e1107';
        ctx.lineWidth = 1.6 * dpr;
        ctx.beginPath();
        ctx.arc(px, py, 4.8 * dpr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // 화려한 캐릭터별 공격 베기 / 강펀치 / 스타버스트 이펙트 (Zero-shadowBlur 2패스 발광!)
    for (let i = 0; i < state.slashFx.length; i++) {
      const fx = state.slashFx[i];
      const prog = 1 - Math.max(0, fx.life / fx.maxLife);
      const alpha = Math.max(0, fx.life / fx.maxLife);
      const sz = (fx.isCrit ? 28 : 18) * (0.65 + prog * 0.65) * dpr;
      ctx.save();
      ctx.translate(fx.x * w, fx.y * h);
      if (fx.rps === 'scissors') {
        ctx.rotate(fx.ang);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-sz, -sz * 0.65);
        ctx.quadraticCurveTo(0, -sz * 0.15, sz, sz * 0.65);
        ctx.moveTo(sz, -sz * 0.65);
        ctx.quadraticCurveTo(0, -sz * 0.15, -sz, sz * 0.65);
        ctx.globalAlpha = alpha * 0.34;
        ctx.strokeStyle = '#76ff03';
        ctx.lineWidth = (fx.isCrit ? 10 : 7) * dpr * alpha;
        ctx.stroke();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = fx.isCrit ? '#ffea00' : '#76ff03';
        ctx.lineWidth = (fx.isCrit ? 4.8 : 3.4) * dpr * alpha;
        ctx.stroke();
      } else if (fx.rps === 'rock') {
        const spikes = fx.isCrit ? 10 : 8;
        ctx.beginPath();
        for (let k = 0; k < spikes * 2; k++) {
          const r = k % 2 === 0 ? sz * 1.15 : sz * 0.48;
          const a = (Math.PI * k) / spikes + fx.ang;
          if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = fx.isCrit ? '#ffea00' : '#ff9100';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2 * dpr;
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = fx.isCrit ? '#ff80fc' : '#40c4ff';
        ctx.lineWidth = 3 * dpr;
        ctx.beginPath();
        ctx.arc(0, 0, sz * 0.9, 0, Math.PI * 2);
        for (let k = 0; k < 6; k++) {
          const a = (Math.PI * 2 * k) / 6 + prog * 2;
          ctx.moveTo(Math.cos(a) * sz * 0.4, Math.sin(a) * sz * 0.4);
          ctx.lineTo(Math.cos(a) * sz * 1.2, Math.sin(a) * sz * 1.2);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    if (state.shockwaves.length > 0) {
      for (let i = 0; i < state.shockwaves.length; i++) {
        const sw = state.shockwaves[i];
        const ratio = Math.max(0, sw.life / sw.maxLife);
        ctx.globalAlpha = ratio * 0.85;
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = (3.5 * ratio + 1) * dpr;
        ctx.beginPath();
        ctx.arc(sw.x * w, sw.y * h, sw.r * w, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // 실점·패배: 만세통 빛 없이 어두운 비·눈물 연출 (화려하지만 득점 축하와 확실히 다르게)
    if (state.goalCelebrateTimer > 0 && !state.goalFxMine) {
      const a = Math.min(1, state.goalCelebrateTimer / 0.8);
      ctx.save();
      ctx.fillStyle = `rgba(16, 22, 46, ${a * 0.42})`;
      ctx.fillRect(0, 0, w, h);
      // 먹구름
      ctx.fillStyle = `rgba(52, 62, 92, ${a * 0.85})`;
      for (let i = 0; i < 5; i++) {
        const cxp = ((i * 0.23 + 0.08) % 1) * w + Math.sin(state.timeSec * 0.7 + i) * 6 * dpr;
        ctx.beginPath();
        ctx.ellipse(cxp, h * 0.045, w * 0.17, h * 0.035, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // 비 줄기
      const drops = liteMode ? 46 : 90;
      ctx.strokeStyle = `rgba(150, 190, 255, ${a * 0.75})`;
      ctx.lineWidth = 1.6 * dpr;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < drops; i++) {
        const seed = i * 0.6180339887;
        const rx = ((seed % 1) + state.timeSec * 0.06) % 1;
        const ry = (seed * 7.13 + state.timeSec * (0.55 + (i % 5) * 0.09)) % 1;
        const x0 = rx * w;
        const y0 = ry * h;
        ctx.moveTo(x0, y0);
        ctx.lineTo(x0 - 5 * dpr, y0 + 17 * dpr);
      }
      ctx.stroke();
      // 큰 눈물방울
      ctx.fillStyle = `rgba(120, 180, 255, ${a * 0.9})`;
      for (let i = 0; i < 9; i++) {
        const seed = i * 0.381966;
        const tx = ((seed % 1) * 0.84 + 0.08) * w;
        const ty = ((seed * 5.7 + state.timeSec * 0.32) % 1) * h;
        const r = (5 + (i % 3) * 2) * dpr;
        ctx.beginPath();
        ctx.moveTo(tx, ty - r * 1.7);
        ctx.quadraticCurveTo(tx + r, ty, tx, ty + r);
        ctx.quadraticCurveTo(tx - r, ty, tx, ty - r * 1.7);
        ctx.fill();
      }
      ctx.restore();
    }

    // 만세통 돌파 시 회전하는 황금빛 축하 광선! (내가 득점했을 때만)
    if (state.goalCelebrateTimer > 0 && state.goalFxMine) {
      const c = G().circle;
      const a = Math.min(1, state.goalCelebrateTimer / 0.8) * 0.34;
      const rayCount = liteMode ? 8 : 12;
      const rotStep = (Math.PI * 2) / rayCount;
      ctx.save();
      ctx.translate(c.x * w, c.y * h);
      ctx.rotate(state.timeSec * 1.6);
      for (let i = 0; i < rayCount; i++) {
        ctx.rotate(rotStep);
        ctx.fillStyle = i % 2 === 0 ? `rgba(255, 234, 0, ${a})` : `rgba(118, 255, 3, ${a * 0.7})`;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-w * 0.08, -h * 0.7);
        ctx.lineTo(w * 0.08, -h * 0.7);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    if (state.particles.length > 0) {
      for (let i = 0; i < state.particles.length; i++) {
        const pt = state.particles[i];
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x * w, pt.y * h, pt.r * dpr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // 만세통 불꽃놀이 스파크 (shadowBlur 제거 → 2단 소프트 헤일로로 10배 고속 렌더링!)
    if (state.fireworks.length > 0) {
      for (let i = 0; i < state.fireworks.length; i++) {
        const fw = state.fireworks[i];
        const alpha = Math.max(0, fw.life / fw.maxLife);
        const fx = fw.x * w;
        const fy = fw.y * h;
        const rad = fw.r * dpr * (0.5 + alpha * 0.7);
        ctx.fillStyle = fw.color;
        ctx.globalAlpha = alpha * 0.26;
        ctx.beginPath();
        ctx.arc(fx, fy, rad * 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(fx, fy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    for (let i = 0; i < state.confetti.length; i++) {
      const cf = state.confetti[i];
      ctx.save();
      ctx.translate(cf.x * w, cf.y * h);
      ctx.rotate(cf.rot);
      ctx.fillStyle = cf.color;
      ctx.fillRect((-cf.w / 2) * dpr, (-cf.h / 2) * dpr, cf.w * dpr, cf.h * dpr);
      ctx.restore();
    }

    for (let i = 0; i < state.floatingTexts.length; i++) {
      const ft = state.floatingTexts[i];
      const alpha = Math.min(1, ft.life / 0.35);
      const pop = ft.life > ft.maxLife - 0.14 ? 1.22 : 1.0;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(ft.x * w, ft.y * h);
      ctx.scale(pop, pop);
      ctx.font = `900 ${Math.round(ft.size * dpr)}px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 3.8 * dpr;
      ctx.strokeStyle = '#1d0f05';
      ctx.strokeText(ft.text, 0, 0);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, 0, 0);
      ctx.restore();
    }

    if (state.flash > 0) {
      ctx.fillStyle = `rgba(${state.flashColor}, ${state.flash * 0.28})`;
      ctx.fillRect(0, 0, w, h);
    }
    // 막판 10초 붉은 비네트 (프리베이킹 텍스처 블리팅)
    if (state.running && state.matchLeft <= 10 && state.goalFreezeTimer <= 0) {
      const pulse = 0.18 + Math.sin(state.timeSec * 7) * 0.08;
      const vig = getBakedVignette(w, h);
      ctx.globalAlpha = Math.max(0.04, pulse);
      ctx.drawImage(vig, 0, 0, w, h);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function drawManseTarget(w, h) {
    const g = G();
    const c = g.circle;
    let nearOff = false;
    for (let i = 0; i < state.units.length; i++) {
      const u = state.units[i];
      if (!u.dead && ((u.role === 'offense' && u.y < g.triBaseY - 0.04) || (u.counterRunner && u.exitedViaDoor && u.y < 0.34))) {
        nearOff = true;
        break;
      }
    }
    const conceding = state.goalCelebrateTimer > 0 && !state.goalFxMine;
    const pulse = 1 + Math.sin(state.timeSec * (nearOff ? 9 : 3.5)) * (nearOff ? 0.1 : 0.05);
    const cx = c.x * w;
    const cy = c.y * h;
    const rad = c.r * w * 0.84 * pulse;
    ctx.save();
    // 소프트 헤일로 링 (shadowBlur 대체)
    ctx.strokeStyle = conceding ? 'rgba(90, 120, 190, 0.20)' : nearOff ? 'rgba(255, 82, 82, 0.24)' : 'rgba(255, 215, 64, 0.16)';
    ctx.lineWidth = (nearOff ? 10 : 7.5) * dpr;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = conceding ? 'rgba(120, 160, 230, 0.75)' : nearOff ? 'rgba(255, 110, 80, 0.88)' : 'rgba(255, 215, 64, 0.65)';
    ctx.lineWidth = (nearOff ? 3.8 : 3) * dpr;
    ctx.setLineDash([8 * dpr, 6 * dpr]);
    ctx.lineDashOffset = -state.timeSec * (nearOff ? 38 : 20) * dpr;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawDeployZone(w, h, card, role) {
    if (card.type === 'spell') {
      ctx.save();
      ctx.fillStyle = 'rgba(118, 255, 3, 0.12)';
      ctx.fillRect(0.05 * w, 0.08 * h, 0.9 * w, 0.89 * h);
      ctx.restore();
      return;
    }
    const baked = getBakedDeployOverlay(w, h, role);
    ctx.drawImage(baked, 0, 0, w, h);
  }

  function drawChalkRouteArrow(w, h, startX, startY, waypoints, alpha, isAlly, overrideColor = null, wpStart = 0) {
    if (!waypoints || wpStart >= waypoints.length) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = overrideColor || (isAlly ? '#dcedc8' : '#ffb8b0');
    ctx.lineWidth = 2.6 * dpr;
    ctx.setLineDash([7 * dpr, 5 * dpr]);
    ctx.lineCap = 'round';
    let pvX = startX * w;
    let pvY = startY * h;
    ctx.beginPath();
    ctx.moveTo(pvX, pvY);
    let prevPrevX = pvX;
    let prevPrevY = pvY;
    for (let i = wpStart; i < waypoints.length; i++) {
      const cuX = waypoints[i].x * w;
      const cuY = waypoints[i].y * h;
      ctx.quadraticCurveTo(pvX, pvY, (pvX + cuX) * 0.5, (pvY + cuY) * 0.5);
      prevPrevX = pvX;
      prevPrevY = pvY;
      pvX = cuX;
      pvY = cuY;
    }
    ctx.lineTo(pvX, pvY);
    ctx.stroke();

    const ang = Math.atan2(pvY - prevPrevY, pvX - prevPrevX);
    const ah = 9 * dpr;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(pvX, pvY);
    ctx.lineTo(pvX - Math.cos(ang - 0.45) * ah, pvY - Math.sin(ang - 0.45) * ah);
    ctx.moveTo(pvX, pvY);
    ctx.lineTo(pvX - Math.cos(ang + 0.45) * ah, pvY - Math.sin(ang + 0.45) * ah);
    ctx.stroke();

    // 삼각형 밑 목 건너기 지점 강조
    for (let i = wpStart; i < waypoints.length; i++) {
      const wp = waypoints[i];
      if (!wp.river) continue;
      ctx.fillStyle = '#ffea00';
      ctx.strokeStyle = '#1b0e05';
      ctx.lineWidth = 2.6 * dpr;
      ctx.font = `900 ${Math.round(10.5 * dpr)}px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif`;
      ctx.textAlign = 'center';
      const mx = wp.neckJumpTo !== undefined ? ((wp.x + wp.neckJumpTo) * 0.5) * w : wp.x * w;
      ctx.strokeText('👑목 점프!', mx, wp.y * h - 12 * dpr);
      ctx.fillText('👑목 점프!', mx, wp.y * h - 12 * dpr);
    }
    ctx.restore();
  }

  // ───────────── 온라인 1:1 동기화 & 오징어!→땅콩! 선공 쟁탈 (Host ↔ Guest) ─────────────
  const r3 = (v) => Math.round(v * 1000) / 1000;
  let lastGuestHandKey = '';
  let lastAppliedSnapSeq = 0;
  const _guestUnitMap = new Map();

  function showWaitingOverlay(code) {
    state.callPhase = 'waiting';
    state.ojingeoWinnerTeam = null;
    state.ojingeoSent = false;
    state.ttangkongPressedLocally = false;
    state.running = false;
    lobbyModal.classList.add('hidden');
    resultModal.classList.add('hidden');
    resizeCanvas();
    staticDirty = true;
    ojtOverlayEl.classList.remove('hidden');
    ojtRoomTagEl.textContent = `방 번호 · ${code}`;
    ojtCallTitleEl.textContent = '⏳ 친구 대기 중...';
    ojtCallSubEl.textContent = `친구도 숫자 [${code}] 치고 [대기 / 접속]을 누르면 바로 "오징어!!" 대결이 시작됩니다!`;
    ojtBigCallBtn.classList.add('hidden');
    ojtBigCallBtn.classList.remove('ttangkong');
    ojtBigCallBtn.disabled = false;
    overlayCopyBtn.style.display = 'inline-block';
    window.sfx.setMode('lobby');
  }

  function enterOjingeoShowdown() {
    state.callPhase = 'ojingeo';
    state.ojingeoWinnerTeam = null;
    state.ojingeoSent = false;
    state.ttangkongPressedLocally = false;
    state.running = false;
    lobbyModal.classList.add('hidden');
    resultModal.classList.add('hidden');
    resizeCanvas();
    staticDirty = true;
    ojtOverlayEl.classList.remove('hidden');
    const code = (window.onlineNet && window.onlineNet.roomCode) || '----';
    ojtRoomTagEl.textContent = `방 번호 · ${code} · 친구 입장!`;
    ojtCallTitleEl.textContent = '⚡ 친구 입장! 선공 쟁탈!';
    ojtCallSubEl.textContent = '먼저 "오징어!!" 버튼을 누르는 사람이 전반 공격권!!';
    ojtBigCallBtn.textContent = '🦑 오징어!!';
    ojtBigCallBtn.classList.remove('hidden', 'ttangkong');
    ojtBigCallBtn.disabled = false;
    overlayCopyBtn.style.display = 'none';
    window.sfx.peerMatched();
    window.sfx.voice('오징어!', { force: true, rate: 1.05, pitch: 1.22 });
    state.flash = 0.85;
    state.flashColor = '255,215,64';
    state.shakeTimer = Math.max(state.shakeTimer, 0.22);
    spawnShockwave(0.5, 0.5, '#ffea00', 0.36, 0.55);
    spawnDustBurst(0.5, 0.5, 22, 'rgba(255, 224, 102, 0.92)', 0.22);
    vibrate([40, 30, 70]);
  }

  function enterTtangkongPhase(winnerTeam) {
    state.callPhase = 'ttangkong';
    state.ojingeoWinnerTeam = winnerTeam;
    state.firstOffenseTeam = winnerTeam;
    state.ttangkongPressedLocally = false;
    ojtOverlayEl.classList.remove('hidden');
    window.sfx.callOjingeo();
    state.flash = 0.9;
    state.flashColor = '255,215,64';
    state.shakeTimer = Math.max(state.shakeTimer, 0.24);
    spawnShockwave(0.5, 0.5, '#ffea00', 0.42, 0.58);
    spawnDustBurst(0.5, 0.5, 24, 'rgba(255, 224, 102, 0.95)', 0.24);
    vibrate([50, 30, 80]);

    const iWon = myTeam() === winnerTeam;
    if (iWon) {
      ojtCallTitleEl.textContent = '👑 오징어!! 공격권 획득!';
      ojtCallSubEl.textContent = '상대방이 "땅콩!!" 을 외치면 바로 전반 공격편으로 시작합니다!';
      ojtBigCallBtn.classList.add('hidden');
      ojtBigCallBtn.disabled = true;
    } else {
      ojtCallTitleEl.textContent = '🦑 상대가 "오징어!!" 선공 획득!';
      ojtCallSubEl.textContent = '아래 "땅콩!!" 버튼을 눌러 외치고 전반 수비편으로 시작!';
      ojtBigCallBtn.textContent = '🥜 땅콩!!';
      ojtBigCallBtn.classList.remove('hidden');
      ojtBigCallBtn.classList.add('ttangkong');
      ojtBigCallBtn.disabled = false;
    }
  }

  function handleBigCallBtnClick() {
    window.sfx.init();
    if (!isOnline()) return;
    if (state.callPhase === 'ojingeo') {
      if (state.ojingeoSent) return;
      state.ojingeoSent = true;
      ojtBigCallBtn.disabled = true;
      if (isHostOnline()) {
        const winnerTeam = 'blue';
        window.onlineNet.send({ t: 'ojingeo_locked', winnerTeam });
        enterTtangkongPhase(winnerTeam);
      } else {
        window.onlineNet.send({ t: 'call_ojingeo', team: 'red' });
      }
      return;
    }
    if (state.callPhase === 'ttangkong' && myTeam() !== state.ojingeoWinnerTeam) {
      ojtBigCallBtn.disabled = true;
      state.ttangkongPressedLocally = true;
      window.sfx.callTtangkong();
      state.flash = 1.0;
      state.flashColor = '128,216,255';
      state.shakeTimer = Math.max(state.shakeTimer, 0.28);
      spawnShockwave(0.5, 0.5, '#80d8ff', 0.48, 0.6);
      vibrate([60, 40, 100]);
      if (isHostOnline()) {
        state.callPhase = 'playing';
        ojtOverlayEl.classList.add('hidden');
        startMatch({ fromTtangkong: true });
      } else {
        window.onlineNet.send({ t: 'call_ttangkong' });
      }
    }
  }

  // 패킷 크기 ~65% 경량화 스냅샷 전송 (정적 필드·0값 생략 + 백프레셔 허용 플래그)
  function sendOnlineSnapshot(forceReliable = false) {
    if (!isHostOnline()) return;
    const compactUnits = [];
    for (let i = 0; i < state.units.length; i++) {
      const u = state.units[i];
      if (u.dead) continue;
      const cu = {
        uid: u.uid,
        team: u.team,
        role: u.role,
        cardId: u.cardId,
        hp: Math.round(u.hp),
        maxHp: Math.round(u.maxHp),
        x: r3(u.x),
        y: r3(u.y),
        vx: r3(u.vx),
        vy: r3(u.vy),
        animSeed: r3(u.animSeed)
      };
      if (u.hopping) cu.hopping = 1;
      if (u.isIron) cu.isIron = 1;
      if (u.counterRunner) cu.counterRunner = 1;
      if (u.twinIdx) cu.twinIdx = u.twinIdx;
      if (u.jumpArc > 0.004) cu.jumpArc = r3(u.jumpArc);
      if (u.spawnDelay > 0.004) cu.spawnDelay = r3(u.spawnDelay);
      if (u.atkAnim > 0.004) {
        cu.atkAnim = r3(u.atkAnim);
        if (u.atkAcrossLine) {
          cu.atkAcrossLine = 1;
          cu.atkTargetX = r3(u.atkTargetX);
          cu.atkTargetY = r3(u.atkTargetY);
        }
      }
      if (u.knockTimer > 0.004) cu.knockTimer = r3(u.knockTimer);
      if (u.slowTimer > 0.004) cu.slowTimer = r3(u.slowTimer);
      if (u.stunTimer > 0.004) cu.stunTimer = r3(u.stunTimer);
      if (u.blindTimer > 0.004) cu.blindTimer = r3(u.blindTimer);
      if (u.cryTimer > 0.004) cu.cryTimer = r3(u.cryTimer);
      if (u.rageTimer > 0.004) cu.rageTimer = r3(u.rageTimer);
      if (u.dashCooldown > 0.01) cu.dashCooldown = r3(u.dashCooldown);
      compactUnits.push(cu);
    }

    const compactProjs = [];
    for (let i = 0; i < state.projectiles.length; i++) {
      const p = state.projectiles[i];
      compactProjs.push({
        x: r3(p.x),
        y: r3(p.y),
        vx: r3(p.vx || 0),
        vy: r3(p.vy || 0),
        kind: p.kind
      });
    }

    const compactZones = [];
    for (let i = 0; i < state.spellZones.length; i++) {
      const sz = state.spellZones[i];
      compactZones.push({
        kind: sz.kind,
        x: r3(sz.x),
        y: r3(sz.y),
        r: sz.r,
        life: r3(sz.life),
        maxLife: sz.maxLife
      });
    }

    window.onlineNet.send({
      t: 'snap',
      _unrel: !forceReliable,
      seq: ++snapSeq,
      running: state.running,
      half: state.half,
      firstOffenseTeam: state.firstOffenseTeam,
      matchLeft: r3(state.matchLeft),
      elixirRate: state.elixirRate,
      blueScore: state.blueScore,
      redScore: state.redScore,
      blueLineOuts: state.blueLineOuts,
      redLineOuts: state.redLineOuts,
      blueAmhaeng: state.blueAmhaeng,
      blueElixir: r3(state.blueElixir),
      redElixir: r3(state.redElixir),
      redHand: state.redHand,
      redQueue: state.redQueue,
      goalFreezeTimer: r3(state.goalFreezeTimer),
      lastGoalTeam: state.lastGoalTeam,
      units: compactUnits,
      projectiles: compactProjs,
      spellZones: compactZones
    });
  }

  function applyOnlineSnapshot(snap) {
    if (snap.seq && snap.seq < lastAppliedSnapSeq && lastAppliedSnapSeq - snap.seq < 10000) {
      return;
    }
    if (snap.seq) lastAppliedSnapSeq = snap.seq;

    const prevHalf = state.half;
    const prevFirst = state.firstOffenseTeam;
    if (snap.firstOffenseTeam) state.firstOffenseTeam = snap.firstOffenseTeam;
    if (snap.running && state.callPhase !== 'playing') {
      state.callPhase = 'playing';
      lobbyModal.classList.add('hidden');
      resultModal.classList.add('hidden');
      ojtOverlayEl.classList.add('hidden');
      resizeCanvas();
      window.sfx.setMode('battle');
    }
    state.running = snap.running;
    state.half = snap.half;
    state.matchLeft = snap.matchLeft;
    state.elixirRate = snap.elixirRate;
    state.blueScore = snap.blueScore;
    state.redScore = snap.redScore;
    state.blueLineOuts = snap.blueLineOuts;
    state.redLineOuts = snap.redLineOuts;
    state.blueAmhaeng = snap.blueAmhaeng;
    state.blueElixir = snap.blueElixir;
    state.redElixir = snap.redElixir;
    state.redHand = snap.redHand || state.redHand;
    state.redQueue = snap.redQueue || state.redQueue;
    state.goalFreezeTimer = snap.goalFreezeTimer || 0;
    state.lastGoalTeam = snap.lastGoalTeam || null;

    // 유닛 객체 재사용 + 부드러운 60fps 보간 좌표(netX/netY) 갱신 + 공격 사운드 트리거
    const incoming = snap.units || [];
    const nextUnits = [];
    const seenIds = new Set();
    for (let i = 0; i < incoming.length; i++) {
      const su = incoming[i];
      if (su.dead) continue;
      seenIds.add(su.uid);
      const cardMeta = window.CARD_BY_ID[su.cardId];
      let u = _guestUnitMap.get(su.uid);
      const prevAtk = u ? u.atkAnim || 0 : 0;
      const nextAtk = su.atkAnim || 0;
      if (!u) {
        u = {
          uid: su.uid,
          x: su.x,
          y: su.y,
          netX: su.x,
          netY: su.y,
          netAge: 0,
          routeAlpha: 0,
          waypoints: [],
          wpIdx: 0,
          dead: false
        };
        _guestUnitMap.set(su.uid, u);
      } else {
        u.netX = su.x;
        u.netY = su.y;
        u.netAge = 0;
      }
      u.team = su.team;
      u.role = su.role;
      u.cardId = su.cardId;
      u.name = su.name || (cardMeta ? cardMeta.name : '');
      u.rps = su.rps || (cardMeta ? cardMeta.rps : 'rock');
      u.radius = su.radius || (cardMeta ? cardMeta.radius : 0.026);
      u.hp = su.hp;
      u.maxHp = su.maxHp;
      u.vx = su.vx || 0;
      u.vy = su.vy || 0;
      u.hopping = !!su.hopping;
      u.isIron = !!su.isIron;
      u.counterRunner = !!su.counterRunner;
      u.jumpArc = su.jumpArc || 0;
      u.spawnDelay = su.spawnDelay || 0;
      if (nextAtk > u.atkAnim || nextAtk > 0.45 || !u.atkAnim) {
        u.atkAnim = nextAtk;
      }
      u.atkAcrossLine = !!su.atkAcrossLine;
      u.atkTargetX = su.atkTargetX || 0;
      u.atkTargetY = su.atkTargetY || 0;
      u.knockTimer = su.knockTimer || 0;
      u.slowTimer = su.slowTimer || 0;
      u.stunTimer = su.stunTimer || 0;
      u.blindTimer = su.blindTimer || 0;
      u.cryTimer = su.cryTimer || 0;
      u.rageTimer = su.rageTimer || 0;
      u.dashCooldown = su.dashCooldown || 0;
      u.twinIdx = su.twinIdx || 0;
      u.animSeed = su.animSeed || 0;
      u.dead = false;

      if (prevAtk < 0.35 && nextAtk > 0.6) {
        window.sfx.charAttack(u.cardId, false, u.twinIdx);
      }
      nextUnits.push(u);
    }
    if (_guestUnitMap.size > seenIds.size) {
      for (const uid of _guestUnitMap.keys()) {
        if (!seenIds.has(uid)) _guestUnitMap.delete(uid);
      }
    }
    state.units = nextUnits;
    state.projectiles = snap.projectiles || [];
    state.spellZones = snap.spellZones || [];
    staticDirty = true;

    const handKey = `${state.redHand.join(',')}|${state.redQueue[0] || ''}`;
    if (handKey !== lastGuestHandKey || prevHalf !== state.half || prevFirst !== state.firstOffenseTeam) {
      lastGuestHandKey = handKey;
      renderHandUI();
      updateTopRolePlaque();
    }
    updateScoreHUD();
    syncLiveHUD();
  }

  function handleOnlineMessage(msg) {
    if (!msg || !msg.t) return;
    if (isHostOnline()) {
      if (msg.t === '_resume') {
        // 상대방 일시 통신 순단 복구 시 현재 경기 상태 즉시 재동기화!
        if (state.running) {
          window.onlineNet.send({
            t: 'start',
            firstOffenseTeam: state.firstOffenseTeam,
            fromTtangkong: true,
            resumeOnly: true
          });
          sendOnlineSnapshot(true);
        } else if (state.callPhase === 'ttangkong') {
          window.onlineNet.send({ t: 'ojingeo_locked', winnerTeam: state.ojingeoWinnerTeam || 'blue' });
        } else if (state.callPhase === 'ojingeo') {
          window.onlineNet.send({ t: 'rematch_showdown' });
        }
        return;
      }
      if (msg.t === 'call_ojingeo' && state.callPhase === 'ojingeo') {
        const winnerTeam = msg.team || 'red';
        window.onlineNet.send({ t: 'ojingeo_locked', winnerTeam });
        enterTtangkongPhase(winnerTeam);
      } else if (msg.t === 'call_ttangkong' && state.callPhase === 'ttangkong') {
        window.sfx.callTtangkong();
        state.flash = 1.0;
        state.flashColor = '128,216,255';
        state.shakeTimer = Math.max(state.shakeTimer, 0.28);
        spawnShockwave(0.5, 0.5, '#80d8ff', 0.48, 0.6);
        state.callPhase = 'playing';
        ojtOverlayEl.classList.add('hidden');
        startMatch({ fromTtangkong: true });
      } else if (msg.t === 'play' && state.running) {
        if (playCard('red', msg.slotIdx, msg.x, msg.y)) {
          sendOnlineSnapshot(true);
        }
      } else if (msg.t === 'skill' && state.running) {
        tryTriggerUnitActiveSkill(msg.x, msg.y, null, 'red');
      } else if (msg.t === 'emote') {
        spawnEmoteToast(msg.msg, false);
        window.sfx.cardSelect();
      } else if (msg.t === 'rematch') {
        window.onlineNet.send({ t: 'rematch_showdown' });
        enterOjingeoShowdown();
      }
      return;
    }
    // Guest 수신 처리
    if (msg.t === '_resume') {
      return;
    }
    if (msg.t === 'ojingeo_locked') {
      if (state.callPhase === 'ojingeo' || state.callPhase === 'waiting') {
        enterTtangkongPhase(msg.winnerTeam || 'blue');
      }
    } else if (msg.t === 'rematch_showdown') {
      enterOjingeoShowdown();
    } else if (msg.t === 'snap') {
      applyOnlineSnapshot(msg);
    } else if (msg.t === 'start') {
      if (msg.resumeOnly && state.running) {
        state.firstOffenseTeam = msg.firstOffenseTeam || state.firstOffenseTeam;
        state.callPhase = 'playing';
        lobbyModal.classList.add('hidden');
        resultModal.classList.add('hidden');
        ojtOverlayEl.classList.add('hidden');
        updateTopRolePlaque();
        renderHandUI();
        return;
      }
      window.sfx.init();
      lastAppliedSnapSeq = 0;
      _guestUnitMap.clear();
      clearFireworkTimers();
      state.firstOffenseTeam = msg.firstOffenseTeam || 'blue';
      state.callPhase = 'playing';
      lobbyModal.classList.add('hidden');
      resultModal.classList.add('hidden');
      ojtOverlayEl.classList.add('hidden');
      state.running = true;
      state.half = 1;
      state.selectedSlot = null;
      state.particles = [];
      state.confetti = [];
      state.floatingTexts = [];
      state.shockwaves = [];
      state.fireworks = [];
      state.slashFx = [];
      resizeCanvas();
      updateTopRolePlaque();
      updateScoreHUD();
      renderHandUI();
      if (msg.fromTtangkong) {
        if (!state.ttangkongPressedLocally) {
          window.sfx.callTtangkong();
          state.flash = 1.0;
          state.flashColor = '128,216,255';
          spawnShockwave(0.5, 0.5, '#80d8ff', 0.48, 0.6);
        }
        state.ttangkongPressedLocally = false;
        window.sfx.setMode('battle');
        setTimeout(() => window.sfx.whistle(true), 420);
      } else {
        window.sfx.matchStart();
        window.sfx.setMode('battle');
        window.sfx.voice('오징어 땅콩, 시작!', { force: true });
      }
      const iAmOffense = roleOf(myTeam()) === 'offense';
      showBanner(
        iAmOffense ? '전반 · 공격편!' : '전반 · 수비편!',
        iAmOffense
          ? '👑 오징어 선공! 목을 건너 강해진 뒤 문(입구)으로 만세통 돌파!'
          : '🥜 땅콩 수비! 오징어 안에서 만세통을 사수하라!',
        iAmOffense ? '#ffca28' : '#80d8ff',
        2600
      );
    } else if (msg.t === 'ev') {
      if (msg.kind === 'deploy') {
        spawnDustBurst(msg.x, msg.y, 10);
        window.sfx.deploy();
        if (msg.cardId) window.sfx.charDeployVoice(msg.cardId);
      } else if (msg.kind === 'spell') {
        window.sfx.spell(msg.spellKind);
        if (msg.spellKind === 'knock_wave') {
          spawnDustBurst(msg.x, msg.y, 24, 'rgba(225, 194, 145, 0.9)', 0.24);
          addFloatingText(msg.x, msg.y - 0.03, '바람! 스턴!', '#ffe082', 15);
          state.shakeTimer = Math.max(state.shakeTimer, 0.12);
        } else if (msg.spellKind === 'dust_cloud') {
          spawnDustBurst(msg.x, msg.y, 22, 'rgba(200, 169, 122, 0.95)', 0.2);
          addFloatingText(msg.x, msg.y - 0.03, '흙먼지! 눈 가리기!', '#e8d3a8', 15);
        } else {
          addFloatingText(msg.x, msg.y - 0.03, '🥜땅콩물약! 광폭 가속!', '#ff80fc', 15);
        }
      } else if (msg.kind === 'amhaeng') {
        window.sfx.ironJump();
        spawnShockwave(msg.x, msg.y, '#ffea00', 0.19, 0.5);
        spawnDustBurst(msg.x, msg.y, 14, 'rgba(255, 224, 102, 0.94)', 0.18);
        addFloatingText(msg.x, msg.y - 0.055, `👑암행어사! ${msg.text || ''}`, '#d1c4e9', 13.5);
      } else if (msg.kind === 'out') {
        window.sfx.lineOut();
        const mine = msg.scorer === 'red';
        spawnShockwave(msg.x, msg.y, mine ? '#69f0ae' : '#ff5252', 0.15, 0.38);
        spawnDustBurst(msg.x, msg.y, 16, 'rgba(255, 110, 90, 0.9)', 0.2);
        addFloatingText(msg.x, msg.y - 0.035, `${msg.text} 아웃!${mine ? ' +1💧' : ''}`, mine ? '#69f0ae' : '#ff6e63', 14);
        state.shakeTimer = Math.max(state.shakeTimer, 0.12);
      } else if (msg.kind === 'skill') {
        if (msg.skill === 'dash') {
          spawnShockwave(msg.x, msg.y, '#69f0ae', 0.11, 0.3);
          addFloatingText(msg.x, msg.y - 0.04, '제비 스텝!', '#69f0ae', 13);
          window.sfx.skillDash(msg.cardId, msg.twinIdx);
        } else if (msg.skill === 'slam') {
          spawnShockwave(msg.x, msg.y, '#ffab40', 0.14, 0.36);
          addFloatingText(msg.x, msg.y - 0.04, '어깨빵!', '#ffab40', 14);
          window.sfx.skillSlam(msg.cardId, msg.twinIdx);
        } else {
          spawnShockwave(msg.x, msg.y, '#80d8ff', 0.11, 0.3);
          addFloatingText(msg.x, msg.y - 0.04, '연속 사격!', '#80d8ff', 13);
          window.sfx.skillRapid(msg.cardId, msg.twinIdx);
        }
      } else if (msg.kind === 'goal') {
        state.blueScore = msg.blueScore;
        state.redScore = msg.redScore;
        if (msg.team === 'red') spawnGoalConfetti();
        else spawnConcedeFx();
        state.shakeTimer = 0.48;
        state.lastGoalTeam = msg.team;
        for (const lu of state.units) {
          if (!lu.dead && lu.team !== msg.team) lu.cryTimer = 2.9;
        }
        state.flash = 1;
        const iScored = msg.team === 'red';
        state.flashColor = iScored ? '255,215,64' : '38,54,102';
        if (iScored) window.sfx.goal();
        else window.sfx.concede();
        window.sfx.voice(iScored ? '만세! 최고야!' : '만세 허용!', { force: true, rate: 1.05, pitch: 1.32 });
        const subText = msg.customSub || `${msg.unitName || ''} 만세통 돌파! +1점 🎉👑`;
        showBanner(
          iScored ? '🙌 만세!! +1점!' : '만세 허용!',
          iScored ? subText : msg.customSub ? `상대 ${msg.customSub}` : '상대가 만세통을 밟았습니다!',
          iScored ? '#ffca28' : '#ff6e63',
          2900
        );
        updateScoreHUD();
      } else if (msg.kind === 'halftime') {
        state.half = 2;
        window.sfx.halftime();
        window.sfx.setMode('battle');
        window.sfx.voice('공수 교대!', { force: true });
        const mineOff = roleOf(myTeam()) === 'offense';
        showBanner(
          '공수 교대!',
          mineOff
            ? `전반 ${msg.blueScore}:${msg.redScore} → 후반 이제 [공격편]! 목을 건너 만세통 돌파!`
            : `전반 ${msg.blueScore}:${msg.redScore} → 후반 이제 [수비편]! 오징어 안에서 만세통을 지켜라!`,
          '#80d8ff',
          2800
        );
        updateTopRolePlaque();
      } else if (msg.kind === 'fever') {
        window.sfx.fever();
        window.sfx.setMode('fever');
        showBanner('⚡2x 엘릭서!', '피버 타임! 남은 30초 총공세!', '#f48fb1', 1800);
      } else if (msg.kind === 'clutch') {
        window.sfx.setMode('clutch');
      } else if (msg.kind === 'emote') {
        spawnEmoteToast(msg.msg, false);
        window.sfx.cardSelect();
      } else if (msg.kind === 'finish') {
        state.blueScore = msg.blueScore;
        state.redScore = msg.redScore;
        state.blueLineOuts = msg.blueLineOuts;
        state.redLineOuts = msg.redLineOuts;
        finishMatch(true);
      }
    }
  }

  // ───────────── UI (고정 4슬롯 DOM 재사용 + Zero-Reflow GPU Transform) ─────────────
  const _handSlots = [];
  let _nextSlot = null;
  let _ghostCardId = '';
  const _hudCache = {
    orb: -1,
    elixirScale: '',
    timerSec: -1,
    timerLabel: '',
    feverClass: null,
    x2Class: null,
    badgeText: ''
  };

  function ensureHandDOM() {
    if (_handSlots.length === 4) return;
    handContainer.innerHTML = '';
    for (let idx = 0; idx < 4; idx++) {
      const cardEl = document.createElement('div');
      cardEl.className = 'hand-card';
      cardEl.dataset.slot = String(idx);
      cardEl.innerHTML = `
        <div class="card-elixir-fill" style="transform:scaleY(0)"></div>
        <div class="card-top-row">
          <div class="card-cost-drop"><span></span></div>
          <span class="card-rps-tag"></span>
        </div>
        <div class="card-art-box"></div>
        <div class="card-bottom-name"></div>
      `;
      const slotRef = {
        root: cardEl,
        fill: cardEl.querySelector('.card-elixir-fill'),
        cost: cardEl.querySelector('.card-cost-drop span'),
        rps: cardEl.querySelector('.card-rps-tag'),
        art: cardEl.querySelector('.card-art-box'),
        name: cardEl.querySelector('.card-bottom-name'),
        cardId: '',
        selected: false,
        locked: null,
        fillScale: ''
      };
      cardEl.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        window.sfx.cardPickup();
        const me = myTeam();
        const hand = me === 'blue' ? state.blueHand : state.redHand;
        const card = window.CARD_BY_ID[hand[idx]];
        if (!card) return;
        state.selectedSlot = state.selectedSlot === idx ? null : idx;
        state.pointer.dragging = true;
        state.pointer.slotIdx = idx;
        state.pointer.onCourt = false;
        if (_ghostCardId !== card.id) {
          _ghostCardId = card.id;
          dragGhostEl.innerHTML = `<div style="width:40px;height:40px">${window.getCardSVG(card.id)}</div><span style="font-size:10px;font-weight:900;color:#231409">${card.name}</span>`;
        }
        renderHandUI();
        staticDirty = true;
      });
      handContainer.appendChild(cardEl);
      _handSlots.push(slotRef);
    }
    nextPreviewEl.innerHTML = `
      <div class="mini-cost"></div>
      <div class="mini-art"></div>
      <div class="mini-name"></div>
    `;
    _nextSlot = {
      cost: nextPreviewEl.querySelector('.mini-cost'),
      art: nextPreviewEl.querySelector('.mini-art'),
      name: nextPreviewEl.querySelector('.mini-name'),
      cardId: ''
    };
  }

  function renderHandUI() {
    ensureHandDOM();
    const me = myTeam();
    const hand = me === 'blue' ? state.blueHand : state.redHand;
    const queue = me === 'blue' ? state.blueQueue : state.redQueue;
    const myElixir = me === 'blue' ? state.blueElixir : state.redElixir;

    for (let idx = 0; idx < 4; idx++) {
      const slot = _handSlots[idx];
      const cardId = hand[idx];
      const card = window.CARD_BY_ID[cardId];
      if (!card) continue;
      if (slot.cardId !== card.id) {
        slot.cardId = card.id;
        slot.cost.textContent = String(card.cost);
        slot.rps.className = `card-rps-tag ${card.rps}`;
        slot.rps.textContent = card.rpsKor;
        slot.art.innerHTML = window.getCardSVG(card.id);
        slot.name.textContent = card.name;
      }
      const sel = state.selectedSlot === idx;
      if (slot.selected !== sel) {
        slot.selected = sel;
        slot.root.classList.toggle('selected', sel);
      }
      const affordable = myElixir >= card.cost;
      const locked = !affordable;
      if (slot.locked !== locked) {
        slot.locked = locked;
        slot.root.classList.toggle('locked', locked);
      }
      const scaleStr = affordable ? '0' : clamp(myElixir / card.cost, 0, 1).toFixed(3);
      if (slot.fillScale !== scaleStr) {
        slot.fillScale = scaleStr;
        slot.fill.style.transform = `scaleY(${scaleStr})`;
      }
    }

    const nextCard = window.CARD_BY_ID[queue[0]];
    if (nextCard && _nextSlot && _nextSlot.cardId !== nextCard.id) {
      _nextSlot.cardId = nextCard.id;
      _nextSlot.cost.textContent = String(nextCard.cost);
      _nextSlot.art.innerHTML = window.getCardSVG(nextCard.id);
      _nextSlot.name.textContent = nextCard.name;
    }
  }

  function updateScoreHUD() {
    blueScoreEl.textContent = state.blueScore;
    redScoreEl.textContent = state.redScore;
    // 본인 점수 연두색, 상대 점수 빨간색 (온라인 게스트는 red가 본인)
    const mineIsBlue = myTeam() === 'blue';
    blueScoreEl.style.color = mineIsBlue ? '#90EE90' : '#ff3b30';
    redScoreEl.style.color = mineIsBlue ? '#ff3b30' : '#90EE90';
    const crownStr = (n) => '👑'.repeat(Math.min(3, n)) + '·'.repeat(Math.max(0, 3 - Math.min(3, n)));
    blueCrownsEl.textContent = crownStr(state.blueScore);
    redCrownsEl.textContent = crownStr(state.redScore);
  }

  function updateTopRolePlaque() {
    const me = myTeam();
    const mine = roleOf(me) === 'offense' ? '공격' : '수비';
    if (state.mode === 'online') {
      topRoleNameEl.textContent = `🌐 나 (${mine}편)`;
    } else {
      topRoleNameEl.textContent = `플레이어 (${mine}편)`;
    }
    trophyValEl.textContent = state.trophies;
  }

  function syncLiveHUD() {
    ensureHandDOM();
    const me = myTeam();
    const myElixir = me === 'blue' ? state.blueElixir : state.redElixir;
    const myHand = me === 'blue' ? state.blueHand : state.redHand;

    const orbVal = Math.floor(myElixir);
    if (_hudCache.orb !== orbVal) {
      _hudCache.orb = orbVal;
      elixirOrbValEl.textContent = String(orbVal);
    }
    const elixirScale = clamp(myElixir / 10, 0, 1).toFixed(3);
    if (_hudCache.elixirScale !== elixirScale) {
      _hudCache.elixirScale = elixirScale;
      elixirFillEl.style.transform = `scaleX(${elixirScale})`;
    }

    for (let idx = 0; idx < 4; idx++) {
      const slot = _handSlots[idx];
      const c = window.CARD_BY_ID[myHand[idx]];
      if (!c) continue;
      const ok = myElixir >= c.cost;
      const locked = !ok;
      if (slot.locked !== locked) {
        slot.locked = locked;
        slot.root.classList.toggle('locked', locked);
      }
      const scaleStr = ok ? '0' : clamp(myElixir / c.cost, 0, 1).toFixed(3);
      if (slot.fillScale !== scaleStr) {
        slot.fillScale = scaleStr;
        slot.fill.style.transform = `scaleY(${scaleStr})`;
      }
    }

    const sec = Math.max(0, Math.ceil(state.matchLeft));
    if (_hudCache.timerSec !== sec) {
      _hudCache.timerSec = sec;
      timerValEl.textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
    }
    const mine = roleOf(me) === 'offense' ? '공격' : '수비';
    const labelStr = `${state.half === 1 ? '전반' : '후반'}(${mine}):`;
    if (_hudCache.timerLabel !== labelStr) {
      _hudCache.timerLabel = labelStr;
      timerLabelEl.textContent = labelStr;
    }
    const isFever = state.elixirRate >= 2;
    const feverGlow = isFever || sec <= 10;
    if (_hudCache.feverClass !== feverGlow) {
      _hudCache.feverClass = feverGlow;
      timerPlaqueEl.classList.toggle('fever', feverGlow);
    }
    if (_hudCache.x2Class !== isFever) {
      _hudCache.x2Class = isFever;
      elixirBadgeEl.classList.toggle('x2', isFever);
    }
    const badgeStr = isFever ? '🧪 2x 피버' : `🧪 ${mine}편`;
    if (_hudCache.badgeText !== badgeStr) {
      _hudCache.badgeText = badgeStr;
      elixirBadgeEl.textContent = badgeStr;
    }
  }

  // ───────────── 입력 ─────────────
  function getCanvasNormCoords(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    const nx = (clientX - r.left) / Math.max(1, r.width);
    const ny = (clientY - r.top) / Math.max(1, r.height);
    return { nx, ny, inside: nx >= 0 && nx <= 1 && ny >= 0 && ny <= 1 };
  }

  function tryPlayerDeploy(slotIdx, nx, ny) {
    if (isGuestOnline()) {
      const card = window.CARD_BY_ID[state.redHand[slotIdx]];
      if (!card || state.redElixir < card.cost) {
        addFloatingText(nx, ny, '엘릭서 부족!', '#ff80fc', 13);
        window.sfx.denied();
        return;
      }
      window.onlineNet.send({ t: 'play', slotIdx, x: r3(nx), y: r3(ny) });
      state.selectedSlot = null;
      renderHandUI();
      return;
    }
    const ok = playCard('blue', slotIdx, nx, ny);
    if (!ok) {
      addFloatingText(nx, ny, '엘릭서 부족!', '#ff80fc', 13);
      window.sfx.denied();
    } else if (isHostOnline()) {
      sendOnlineSnapshot(true);
    }
  }

  window.addEventListener('pointermove', (e) => {
    if (!state.pointer.dragging) return;
    const { nx, ny, inside: onC } = getCanvasNormCoords(e.clientX, e.clientY);
    state.pointer.nx = nx;
    state.pointer.ny = ny;
    state.pointer.onCourt = onC;
    if (onC) {
      if (dragGhostEl.style.display !== 'flex') dragGhostEl.style.display = 'flex';
      dragGhostEl.style.transform = `translate3d(${Math.round(e.clientX)}px, ${Math.round(e.clientY)}px, 0) translate(-50%, -85%)`;
    } else if (dragGhostEl.style.display !== 'none') {
      dragGhostEl.style.display = 'none';
    }
  });

  window.addEventListener('pointerup', (e) => {
    if (!state.pointer.dragging) return;
    const slotIdx = state.pointer.slotIdx;
    state.pointer.dragging = false;
    dragGhostEl.style.display = 'none';
    const { nx, ny, inside: onC } = getCanvasNormCoords(e.clientX, e.clientY);
    if (onC && slotIdx !== null && state.running) tryPlayerDeploy(slotIdx, nx, ny);
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (!state.running) return;
    emotePopover.classList.remove('open');
    const { nx, ny } = getCanvasNormCoords(e.clientX, e.clientY);
    if (state.selectedSlot !== null) {
      tryPlayerDeploy(state.selectedSlot, nx, ny);
      return;
    }
    if (isGuestOnline()) {
      window.onlineNet.send({ t: 'skill', x: r3(nx), y: r3(ny) });
      return;
    }
    tryTriggerUnitActiveSkill(nx, ny, null, 'blue');
  });

  // ───────────── 경기 시작/종료 ─────────────
  function startMatch(opts = {}) {
    const fromTtangkong = !!(opts && opts.fromTtangkong);
    if (state.mode === 'online' && !isOnline()) {
      onlineStatusEl.textContent = '먼저 숫자 4자리를 입력하고 [⏳ 대기 / 접속]을 눌러주세요!';
      window.sfx.denied();
      return;
    }
    if (isGuestOnline()) {
      window.onlineNet.send({ t: 'rematch' });
      return;
    }
    if (state.mode !== 'online') {
      state.firstOffenseTeam = 'blue';
      state.callPhase = 'idle';
    } else {
      state.callPhase = 'playing';
    }
    window.sfx.init();
    clearFireworkTimers();
    snapSeq = 0;
    lastAppliedSnapSeq = 0;
    _guestUnitMap.clear();
    lobbyModal.classList.add('hidden');
    resultModal.classList.add('hidden');
    ojtOverlayEl.classList.add('hidden');
    Object.assign(state, {
      running: true,
      half: 1,
      elixirRate: 1,
      feverAnnounced: false,
      clutchAnnounced: false,
      lastTickSec: null,
      matchLeft: HALF_SEC,
      blueScore: 0,
      redScore: 0,
      blueLineOuts: 0,
      redLineOuts: 0,
      blueAmhaeng: 0,
      blueElixir: 6,
      redElixir: 6,
      selectedSlot: null,
      units: [],
      projectiles: [],
      particles: [],
      confetti: [],
      floatingTexts: [],
      spellZones: [],
      shockwaves: [],
      slashFx: [],
      fireworks: [],
      hitstopTimer: 0,
      goalFreezeTimer: 0,
      goalCelebrateTimer: 0,
      pendingReset: false,
      blueCombo: 0,
      comboTimer: 0,
      maxCombo: 0,
      wasElixirFull: false,
      aiTimer: 1.5
    });
    initDeckForTeam(true);
    initDeckForTeam(false);
    resizeCanvas();
    updateTopRolePlaque();
    updateScoreHUD();
    renderHandUI();
    syncLiveHUD();
    if (fromTtangkong) {
      window.sfx.setMode('battle');
      setTimeout(() => window.sfx.whistle(true), 420);
    } else {
      window.sfx.matchStart();
      window.sfx.setMode('battle');
      window.sfx.voice('오징어 땅콩, 시작!', { force: true });
    }
    const iAmOffense = roleOf(myTeam()) === 'offense';
    if (state.mode === 'online') {
      showBanner(
        iAmOffense ? '전반 · 공격편!' : '전반 · 수비편!',
        iAmOffense
          ? '👑 오징어 선공! 목을 건너 강해진 뒤 문(입구)으로 만세통 돌파!'
          : '🥜 땅콩 수비! 오징어 안에서 만세통을 사수하라!',
        iAmOffense ? '#ffca28' : '#80d8ff',
        2600
      );
    } else {
      showBanner('전반전 시작!', '선은 절대 못 넘어요! 삼각형 밑 목을 건너 강해진 뒤 문(입구)으로 만세통 돌파!', '#ffca28', 2600);
    }
    if (isHostOnline()) {
      window.onlineNet.send({ t: 'start', firstOffenseTeam: state.firstOffenseTeam, fromTtangkong });
      sendOnlineSnapshot(true);
    }
  }

  function finishMatch(fromHost = false) {
    state.running = false;
    staticDirty = true;
    window.sfx.whistle(true);
    const me = myTeam();
    const myScore = me === 'blue' ? state.blueScore : state.redScore;
    const foeScore = me === 'blue' ? state.redScore : state.blueScore;
    const myOuts = me === 'blue' ? state.blueLineOuts : state.redLineOuts;
    const foeOuts = me === 'blue' ? state.redLineOuts : state.blueLineOuts;
    let won = myScore > foeScore;
    let draw = myScore === foeScore;
    let tiebreak = '';
    if (draw && myOuts !== foeOuts) {
      won = myOuts > foeOuts;
      draw = false;
      tiebreak = ' (아웃 수 판정승)';
    }
    if (!fromHost && isHostOnline()) {
      sendNetEv({
        t: 'ev',
        kind: 'finish',
        blueScore: state.blueScore,
        redScore: state.redScore,
        blueLineOuts: state.blueLineOuts,
        redLineOuts: state.redLineOuts
      });
    }
    const trophyDelta = won ? 30 + myScore * 3 : draw ? 0 : -18;
    state.trophies = Math.max(0, state.trophies + trophyDelta);
    try {
      localStorage.setItem('ojt_trophies', String(state.trophies));
    } catch (e) {
      /* ignore */
    }
    trophyValEl.textContent = state.trophies;
    const resTitle = document.getElementById('res-title');
    const resScore = document.getElementById('res-score');
    const resStats = document.getElementById('res-stats');
    resTitle.textContent = draw ? '무승부!' : won ? '🏆 만세! 승리!' : '아쉬운 패배!';
    resTitle.style.color = draw ? '#ffe082' : won ? '#ffd54f' : '#ff8a80';
    if (draw) window.sfx.draw();
    else if (won) {
      window.sfx.victory();
      spawnGoalConfetti();
      state.flash = 1;
      state.flashColor = '255,215,64';
    } else {
      window.sfx.defeat();
      spawnConcedeFx();
      state.flash = 1;
      state.flashColor = '38,54,102';
      for (const lu of state.units) {
        if (!lu.dead && lu.team === me) lu.cryTimer = 2.9;
      }
    }
    if (!draw) window.sfx.voice(won ? '승리! 만세!' : '패배!', { force: true });
    const modeLabel = state.mode === 'online' ? '🌐 온라인 1:1 대전 · ' : '';
    const deltaStr = `${modeLabel}트로피 ${trophyDelta >= 0 ? '+' + trophyDelta : trophyDelta} (현재 🏆 ${state.trophies})`;
    resScore.textContent = `최종 스코어  ${state.blueScore} : ${state.redScore}${tiebreak}`;
    resStats.innerHTML = `
      <div>${deltaStr}</div>
      <div style="margin-top:4px;font-size:12px;color:#f3d6b1">
        아웃시킨 수: <strong>${myOuts}</strong> · 아웃당한 수: ${foeOuts}${
          me === 'blue' ? ` · 암행어사: ${state.blueAmhaeng}회` : ''
        }${state.maxCombo >= 2 ? ` · 최고 ${state.maxCombo}연속 아웃!` : ''}
      </div>
    `;
    setTimeout(() => {
      resultModal.classList.remove('hidden');
      staticDirty = true;
    }, 900);
  }

  function updateLobbyModeUI() {
    const online = state.mode === 'online';
    diffRowEl.style.display = online ? 'none' : 'flex';
    onlinePanelEl.classList.toggle('active', online);
    startBattleBtn.style.display = online ? 'none' : 'block';
  }

  function setupLobbyAndControls() {
    const deckStrip = document.getElementById('lobby-deck-strip');
    const cardInspect = document.getElementById('card-inspect-line');
    deckStrip.innerHTML = '';
    window.CARD_CATALOG.forEach((c) => {
      const item = document.createElement('div');
      item.className = 'deck-mini-item';
      item.innerHTML = `
        <div class="dm-top"><span class="dm-cost">${c.cost}💧</span><span class="dm-type ${c.rps}">${c.rpsKor}</span></div>
        <div class="dm-art">${window.getCardSVG(c.id)}</div>
        <div class="dm-name">${c.name}</div>
        <div class="dm-role">${c.role}</div>
      `;
      item.addEventListener('click', () => {
        window.sfx.cardSelect();
        window.sfx.shoutCardName(c);
        cardInspect.innerHTML = `<strong>[${c.rpsKor} · ${c.cost}코] ${c.name}</strong> — ${c.desc}`;
      });
      deckStrip.appendChild(item);
    });

    document.querySelectorAll('.mode-btn[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.mode-btn[data-mode]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.mode = btn.dataset.mode;
        updateLobbyModeUI();
        window.sfx.cardSelect();
      });
    });
    document.querySelectorAll('.diff-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.diff-pill').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        state.aiDiff = pill.dataset.diff;
        window.sfx.cardSelect();
      });
    });

    // ── 온라인 1:1 4자리 번호 즉시 접속 · 대기 · 오징어!→땅콩! 선공 쟁탈 ──
    const enterOnlineRoom = async (rawCode, preferredBroker = 0) => {
      const digits = String(rawCode || '').replace(/[^0-9]/g, '').slice(0, 4);
      joinCodeInput.value = digits;
      if (digits.length !== 4) {
        onlineStatusEl.textContent = '숫자 4자리를 입력해주세요! (예: 1234 또는 🎲 버튼)';
        window.sfx.denied();
        joinCodeInput.focus();
        return;
      }
      state.mode = 'online';
      document.querySelectorAll('.mode-btn[data-mode]').forEach((b) => b.classList.toggle('active', b.dataset.mode === 'online'));
      updateLobbyModeUI();
      enterRoomBtn.disabled = true;
      enterRoomBtn.textContent = '접속 중...';
      try {
        const code = await window.onlineNet.enterRoom(digits, preferredBroker);
        showWaitingOverlay(code);
      } catch (e) {
        onlineStatusEl.textContent = `연결 실패: ${(e && e.message) || '잠시 후 다시 시도해주세요.'}`;
        window.sfx.denied();
      } finally {
        enterRoomBtn.disabled = false;
        enterRoomBtn.textContent = '⏳ 대기 / 접속';
      }
    };

    if (window.onlineNet) {
      window.onlineNet.onStatus = (msg) => {
        onlineStatusEl.textContent = msg;
      };
      window.onlineNet.onConnected = () => {
        enterOjingeoShowdown();
      };
      window.onlineNet.onMessage = handleOnlineMessage;
      window.onlineNet.onDisconnect = () => {
        const activeNow = state.running || state.callPhase !== 'idle';
        state.running = false;
        state.callPhase = 'idle';
        clearFireworkTimers();
        ojtOverlayEl.classList.add('hidden');
        staticDirty = true;
        if (activeNow) {
          showBanner('연결 종료', '상대방이 방을 나갔습니다.', '#ff6e63', 2200);
          setTimeout(() => {
            lobbyModal.classList.remove('hidden');
            staticDirty = true;
            window.sfx.setMode('lobby');
          }, 1300);
        }
      };
      window.onlineNet.onRoomClosed = () => {
        state.callPhase = 'idle';
        ojtOverlayEl.classList.add('hidden');
        staticDirty = true;
      };

      joinCodeInput.addEventListener('input', () => {
        const cleaned = joinCodeInput.value.replace(/[^0-9]/g, '').slice(0, 4);
        if (joinCodeInput.value !== cleaned) joinCodeInput.value = cleaned;
      });
      joinCodeInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          window.sfx.init();
          window.sfx.cardSelect();
          enterOnlineRoom(joinCodeInput.value);
        }
      });

      randomCodeBtn.addEventListener('click', () => {
        window.sfx.init();
        window.sfx.cardSelect();
        const rand = String(Math.floor(1000 + Math.random() * 9000));
        joinCodeInput.value = rand;
        onlineStatusEl.textContent = `번호 [${rand}] 생성! [⏳ 대기 / 접속]을 누르고 친구에게 [${rand}]를 알려주세요!`;
      });

      enterRoomBtn.addEventListener('click', () => {
        window.sfx.init();
        window.sfx.cardSelect();
        enterOnlineRoom(joinCodeInput.value);
      });

      ojtBigCallBtn.addEventListener('click', handleBigCallBtnClick);

      overlayCopyBtn.addEventListener('click', async () => {
        window.sfx.init();
        window.sfx.cardSelect();
        const url = window.onlineNet.getInviteUrl();
        try {
          await navigator.clipboard.writeText(url);
          ojtCallSubEl.textContent = `📋 초대 링크 복사 완료! 친구에게 보내거나 숫자 [${window.onlineNet.roomCode}]만 알려주세요!`;
        } catch (e) {
          ojtCallSubEl.textContent = `친구에게 사이트 주소와 숫자 [${window.onlineNet.roomCode}]를 알려주세요!`;
        }
      });

      overlayCancelBtn.addEventListener('click', () => {
        window.sfx.init();
        window.sfx.cardSelect();
        window.onlineNet.close();
        state.running = false;
        state.callPhase = 'idle';
        ojtOverlayEl.classList.add('hidden');
        lobbyModal.classList.remove('hidden');
        staticDirty = true;
        onlineStatusEl.textContent = '대기를 취소했습니다. 숫자 4자리를 입력해 다시 시작하세요!';
        window.sfx.setMode('lobby');
      });

      // ?room=XXXX&b=N 초대 링크로 접속 시 자동으로 4자리 방에 바로 진입!
      const params = new URLSearchParams(window.location.search);
      const roomParam = (params.get('room') || '').replace(/[^0-9]/g, '').slice(0, 4);
      const brokerParam = Number(params.get('b') || 0);
      if (roomParam.length === 4) {
        joinCodeInput.value = roomParam;
        enterOnlineRoom(roomParam, Number.isFinite(brokerParam) ? brokerParam : 0);
      }
    }
    updateLobbyModeUI();

    startBattleBtn.addEventListener('click', () => startMatch());
    document.getElementById('rematch-btn').addEventListener('click', () => {
      window.sfx.init();
      window.sfx.cardSelect();
      if (state.mode === 'online' && isOnline()) {
        if (isGuestOnline()) {
          window.onlineNet.send({ t: 'rematch' });
        } else {
          window.onlineNet.send({ t: 'rematch_showdown' });
          enterOjingeoShowdown();
        }
      } else {
        startMatch();
      }
    });
    document.getElementById('back-lobby-btn').addEventListener('click', () => {
      resultModal.classList.add('hidden');
      ojtOverlayEl.classList.add('hidden');
      lobbyModal.classList.remove('hidden');
      staticDirty = true;
      window.sfx.setMode('lobby');
      if (window.ojtUpdater) window.ojtUpdater.applyPendingIfIdle();
    });
    menuBtn.addEventListener('click', () => {
      state.running = false;
      clearFireworkTimers();
      ojtOverlayEl.classList.add('hidden');
      lobbyModal.classList.remove('hidden');
      staticDirty = true;
      window.sfx.setMode('lobby');
      if (window.ojtUpdater) window.ojtUpdater.applyPendingIfIdle();
    });
    muteBtn.addEventListener('click', () => {
      window.sfx.init();
      muteBtn.textContent = window.sfx.toggleMute() ? '🔇' : '🔊';
    });
    if (musicBtn) {
      musicBtn.addEventListener('click', () => {
        window.sfx.init();
        const on = window.sfx.toggleMusic();
        musicBtn.textContent = on ? '🎵' : '🎵̸';
        musicBtn.style.opacity = on ? '1' : '0.45';
      });
    }

    // 첫 터치에 로비 배경음 시작 (브라우저 자동재생 정책)
    const unlock = () => {
      window.sfx.init();
      if (!state.running) window.sfx.setMode('lobby');
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);

    // PC 키보드 단축키: 1~4 카드 선택, Space 선두 유닛 스킬, M 배경음 토글
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if (document.activeElement === joinCodeInput) return;
      if (e.key === 'm' || e.key === 'M') {
        if (musicBtn) musicBtn.click();
        return;
      }
      if (!state.running) return;
      if (e.key >= '1' && e.key <= '4') {
        const idx = Number(e.key) - 1;
        state.selectedSlot = state.selectedSlot === idx ? null : idx;
        window.sfx.cardSelect();
        renderHandUI();
      } else if (e.code === 'Space') {
        e.preventDefault();
        const me = myTeam();
        let bestUnit = null;
        for (let i = 0; i < state.units.length; i++) {
          const u = state.units[i];
          if (u.team === me && !u.dead && u.spawnDelay <= 0 && u.dashCooldown <= 0 && !u.neckJump) {
            if (!bestUnit || u.y < bestUnit.y) bestUnit = u;
          }
        }
        if (bestUnit) {
          if (isGuestOnline()) window.onlineNet.send({ t: 'skill', x: r3(bestUnit.x), y: r3(bestUnit.y) });
          else tryTriggerUnitActiveSkill(bestUnit.x, bestUnit.y, bestUnit, 'blue');
        }
      }
    });

    emoteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      emotePopover.classList.toggle('open');
    });
    document.querySelectorAll('.emote-item').forEach((em) => {
      em.addEventListener('click', () => {
        emotePopover.classList.remove('open');
        spawnEmoteToast(em.dataset.msg, true);
        window.sfx.cardSelect();
        if (isOnline()) {
          if (isGuestOnline()) window.onlineNet.send({ t: 'emote', msg: em.dataset.msg });
          else window.onlineNet.send({ t: 'ev', kind: 'emote', msg: em.dataset.msg });
        } else if (Math.random() < 0.65) {
          const replies = ['흥! 이번엔 내가 막는다! 😤', '깽깽이 조심해~! 😜', '천하장사 출동이다! 💪', '선 밟지 마라~! 👀'];
          setTimeout(() => spawnEmoteToast(replies[Math.floor(Math.random() * replies.length)], false), 700);
        }
      });
    });
  }

  // ───────────── 메인 루프 (자동 프레임 가버너 + 로비 절전 슬립) ─────────────
  let lastTs = performance.now();
  let emaFrameMs = 16.7;
  let slowFrameStreak = 0;
  let renderCount = 0;

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      lastTs = performance.now();
      staticDirty = true;
    }
  });

  // 온라인 호스트가 잠깐 알림창을 내리거나 백그라운드 탭으로 전환돼 rAF가 멈춰도 게스트 경기가 끊기지 않도록 보조 틱 유지!
  setInterval(() => {
    if (!state.running || !isHostOnline()) return;
    const now = performance.now();
    if (document.hidden || now - lastTs > 180) {
      const dt = Math.min(0.05, Math.max(0.016, (now - lastTs) / 1000));
      lastTs = now;
      updateSimulation(dt);
    }
  }, 80);

  function frameLoop(now) {
    const rawMs = now - lastTs;
    const dt = Math.min(0.05, Math.max(0, rawMs / 1000));
    lastTs = now;

    if (document.hidden) {
      requestAnimationFrame(frameLoop);
      return;
    }

    // 구형폰/발열 감지 시 자동으로 초경량 해상도(liteMode) 전환!
    if (state.running && rawMs > 0 && rawMs < 180) {
      emaFrameMs = emaFrameMs * 0.88 + rawMs * 0.12;
      if (!liteMode && emaFrameMs > 24.5) {
        slowFrameStreak++;
        if (slowFrameStreak >= 28) {
          liteMode = true;
          resizeCanvas(true);
        }
      } else {
        slowFrameStreak = Math.max(0, slowFrameStreak - 1);
      }
    }

    // 로비·결과창 오픈 & 이펙트 없음 → 불필요한 매 프레임 캔버스 재렌더링 완전 정지 (발열·배터리 제로!)
    const modalCovering = !lobbyModal.classList.contains('hidden') || !resultModal.classList.contains('hidden');
    if (!state.running && state.callPhase === 'idle' && modalCovering && !hasActiveFx()) {
      if (staticDirty) {
        renderArena();
        renderCount++;
        staticDirty = false;
      }
      requestAnimationFrame(frameLoop);
      return;
    }

    updateSimulation(dt);
    renderArena();
    renderCount++;
    requestAnimationFrame(frameLoop);
  }

  initDeckForTeam(true);
  initDeckForTeam(false);
  setupLobbyAndControls();
  resizeCanvas();
  renderHandUI();
  updateScoreHUD();
  updateTopRolePlaque();
  syncLiveHUD();
  requestAnimationFrame(frameLoop);

  // 디버그/테스트용 훅
  window.__ojt = {
    state,
    inside,
    buildAttackRoute,
    resolveDeploy,
    playCard,
    step: updateSimulation,
    render: renderArena,
    finishMatch,
    startMatch,
    showWaitingOverlay,
    enterOjingeoShowdown,
    enterTtangkongPhase,
    handleBigCallBtnClick,
    handleOnlineMessage,
    sendOnlineSnapshot,
    applyOnlineSnapshot,
    roleOf,
    offenseTeam,
    getPerfStats: () => ({ liteMode, dpr, emaFrameMs, renderCount, canvasW: canvas.width, canvasH: canvas.height })
  };
})();
