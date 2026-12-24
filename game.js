// 오징어 땅콩: 정통 룰 1:1 — 비대칭 공수전 엔진
//  · 공격편: 바깥마당에서 깽깽이(한 발)로 출발 → 허리(강)를 건너면 암행어사(두 발)
//  · 수비편: 오징어 안에서만 움직임
//  · 선을 넘어가면(밀려나거나 끌려가면) 즉시 아웃 / 깽깽이 중 크리티컬을 맞으면 넘어져서 아웃
//  · 공격편이 머리 원(만세통)을 밟으면 "만세!" 득점
//  · 전반: 내가 공격 / 후반: 공수 교대

(function () {
  const canvas = document.getElementById('arena-canvas');
  const ctx = canvas.getContext('2d');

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
  const p2BarEl = document.getElementById('p2-bar');
  const p2CardsEl = document.getElementById('p2-cards');
  const p2ElixirEl = document.getElementById('p2-elixir');

  const HALF_SEC = 90;
  const ALL_DECK_IDS = ['nalssen', 'cheonha', 'ttolttoli', 'dolsoe', 'twins', 'marble', 'dustlog', 'peanutrage'];

  const state = {
    running: false,
    mode: 'classic', // 'classic' (vs AI) | 'local2p'
    aiDiff: 'pro',
    trophies: Number(localStorage.getItem('ojt_trophies') || 1250),
    timeSec: 0,
    half: 1,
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
    p2SelectedSlot: 0,
    aiTimer: 1.2,
    aiEmoteCooldown: 8,
    units: [],
    projectiles: [],
    particles: [],
    confetti: [],
    floatingTexts: [],
    spellZones: [],
    shockwaves: [],
    pointer: { dragging: false, slotIdx: null, nx: 0.5, ny: 0.72, onCourt: false },
    shakeTimer: 0,
    hitstopTimer: 0,
    goalFreezeTimer: 0,
    pendingReset: false,
    flash: 0,
    flashColor: '255,215,64',
    blueCombo: 0,
    comboTimer: 0,
    maxCombo: 0,
    wasElixirFull: false
  };

  let bakedCourt = null;
  let logicalW = 400;
  let logicalH = 600;
  let dpr = 1;

  const G = () => window.COURT_GEO;
  const inside = (x, y) => window.isInsideChalkCourt(x, y);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const other = (team) => (team === 'blue' ? 'red' : 'blue');
  const offenseTeam = () => (state.half === 1 ? 'blue' : 'red');
  const roleOf = (team) => (team === offenseTeam() ? 'offense' : 'defense');
  const counterOf = (rps) => (rps === 'scissors' ? 'rock' : rps === 'rock' ? 'paper' : 'scissors');
  const alive = (u) => !u.dead;

  function resizeCanvas() {
    const rect = arenaWrapEl.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    logicalW = rect.width;
    logicalH = rect.height;
    canvas.width = Math.round(logicalW * dpr);
    canvas.height = Math.round(logicalH * dpr);
    bakedCourt = window.bakeCourtCanvas(canvas.width, canvas.height);
  }
  window.addEventListener('resize', resizeCanvas);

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

  // ───────────── 연출 헬퍼 ─────────────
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
    if (state.mode === 'local2p' || state.aiEmoteCooldown > 0) return;
    state.aiEmoteCooldown = 7;
    setTimeout(() => spawnEmoteToast(lines[Math.floor(Math.random() * lines.length)], false), delay);
  }

  function addFloatingText(nx, ny, text, color = '#ffd54f', size = 16) {
    state.floatingTexts.push({ x: nx, y: ny, vy: -0.09, text, color, size, life: 1.15, maxLife: 1.15 });
  }

  function spawnDustBurst(nx, ny, count = 10, color = 'rgba(216, 185, 140, 0.82)', speed = 0.12) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.25 + Math.random() * 0.75) * speed;
      state.particles.push({
        x: nx,
        y: ny,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 4 + Math.random() * 9,
        color,
        life: 0.42 + Math.random() * 0.35,
        maxLife: 0.77
      });
    }
  }

  function spawnGoalConfetti() {
    const colors = ['#ffca28', '#ff5252', '#40c4ff', '#69f0ae', '#e040fb', '#ffffff'];
    const c = G().circle;
    for (let i = 0; i < 110; i++) {
      state.confetti.push({
        x: c.x + (Math.random() - 0.5) * 0.6,
        y: c.y + (Math.random() - 0.5) * 0.1,
        vx: (Math.random() - 0.5) * 0.55,
        vy: -0.2 + Math.random() * 0.55,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 11,
        w: 5 + Math.random() * 5,
        h: 3 + Math.random() * 4,
        color: colors[i % colors.length],
        life: 1.8 + Math.random() * 1.0
      });
    }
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

  // ───────────── 판 위치 보정 ─────────────
  function projectInside(x, y) {
    if (inside(x, y)) return { x, y };
    const ax = 0.5;
    const ay = 0.64;
    for (let i = 1; i <= 60; i++) {
      const t = i / 60;
      const px = x + (ax - x) * t;
      const py = y + (ay - y) * t;
      if (inside(px, py)) {
        // 선에서 살짝 안쪽으로
        const t2 = Math.min(1, t + 0.04);
        return { x: x + (ax - x) * t2, y: y + (ay - y) * t2 };
      }
    }
    return { x: ax, y: ay };
  }

  function projectOutside(x, y) {
    if (!inside(x, y)) return { x, y };
    const dirs = [
      [-1, 0],
      [1, 0],
      [0, 1]
    ];
    let best = null;
    let bestD = 9;
    for (const [dx, dy] of dirs) {
      for (let s = 0.004; s < 1; s += 0.004) {
        const px = x + dx * s;
        const py = y + dy * s;
        if (px < 0.03 || px > 0.97 || py > 0.97) break;
        if (!inside(px, py)) {
          if (s < bestD) {
            bestD = s;
            best = { x: px + dx * 0.025, y: py + dy * 0.025 };
          }
          break;
        }
      }
    }
    return best || { x: 0.08, y: 0.8 };
  }

  function spawnShockwave(nx, ny, color = '#ffea00', maxR = 0.14, dur = 0.42) {
    state.shockwaves.push({ x: nx, y: ny, r: 0.015, maxR, color, life: dur, maxLife: dur });
  }

  function resolveDeploy(team, card, rawX, rawY) {
    if (card.type === 'spell') {
      return { x: clamp(rawX, 0.05, 0.95), y: clamp(rawY, 0.12, 0.96) };
    }
    if (roleOf(team) === 'offense') {
      const p = projectOutside(clamp(rawX, 0.05, 0.95), clamp(rawY, 0.58, 0.965));
      return { x: clamp(p.x, 0.04, 0.96), y: clamp(p.y, 0.58, 0.97) };
    }
    const insidePos = projectInside(clamp(rawX, 0.05, 0.95), clamp(rawY, 0.25, 0.94));
    if (window.isInCircle(insidePos.x, insidePos.y, 0.9)) {
      return { x: 0.5, y: window.getApexY() + 0.055 };
    }
    return insidePos;
  }

  // 공격편 이동 경로 (정통 동선: 오징어 선은 절대 넘지 못함! 진입은 오직 문(입구), 삼각형 밑 목만 좌↔우 점프 건너기!)
  function buildAttackRoute(x, y) {
    const g = G();
    const c = g.circle;
    const apexY = window.getApexY();
    const pts = [];
    const centerLane = y > g.sqBottom && x >= g.doorLeft - 0.06 && x <= g.doorRight + 0.06;
    if (centerLane) {
      // 정면 기습: 문(입구)으로 바로 진입 (목을 안 건너 깽깽이 상태지만 거리가 짧다)
      pts.push({ x: 0.5, y: g.sqBottom + 0.04 });
      pts.push({ x: 0.5, y: g.sqBottom - 0.06 });
      pts.push({ x: 0.5, y: 0.67 });
      pts.push({ x: 0.5, y: g.waistY });
      pts.push({ x: 0.5, y: 0.39 });
      pts.push({ x: 0.5, y: apexY + 0.025 });
      pts.push({ x: c.x, y: c.y, goal: true });
      return pts;
    }
    const left = x < 0.5;
    const sx = (v) => (left ? v : 1 - v);
    const opp = (v) => (left ? 1 - v : v);
    const outerX = sx(0.11);
    const oppOuterX = opp(0.11);
    // 1. 바깥마당을 따라 삼각형 밑 좁은 목(허리) 입구까지 이동
    if ((left && x > g.sqLeft - 0.04) || (!left && x < g.sqRight + 0.04)) {
      pts.push({ x: outerX, y: Math.max(y, g.sqBottom + 0.045) });
    }
    if (y > 0.62) pts.push({ x: outerX, y: 0.62 });
    pts.push({ x: sx(0.15), y: g.waistY });
    // 2. 삼각형 밑 목을 좌↔우로 점프해서 건넘 (선 밟지 않고 건너면 암행어사 대폭 강화!)
    const startNeckX = left ? g.riverLeft.x : g.riverRight.x;
    const endNeckX = left ? g.riverRight.x : g.riverLeft.x;
    pts.push({ x: startNeckX, y: g.waistY, river: true, neckJumpTo: endNeckX });
    pts.push({ x: endNeckX, y: g.waistY });
    // 3. 강해진 암행어사로 반대편 바깥마당을 달려 내려가 유일한 입구인 문(입구)으로 진입!
    pts.push({ x: opp(0.14), y: g.waistY });
    pts.push({ x: oppOuterX, y: 0.72 });
    pts.push({ x: oppOuterX, y: g.sqBottom + 0.05 });
    pts.push({ x: 0.5, y: g.sqBottom + 0.045 });
    pts.push({ x: 0.5, y: g.sqBottom - 0.06 });
    pts.push({ x: 0.5, y: 0.67 });
    pts.push({ x: 0.5, y: g.waistY });
    pts.push({ x: 0.5, y: 0.39 });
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
      const count = card.count || 1;
      for (let i = 0; i < count; i++) {
        const off = count > 1 ? (i === 0 ? -0.045 : 0.045) : 0;
        let sx = clamp(pos.x + off, 0.04, 0.96);
        let sy = pos.y + (count > 1 ? (i === 0 ? 0.01 : -0.01) : 0);
        const fixed = role === 'offense' ? projectOutside(sx, sy) : projectInside(sx, sy);
        sx = fixed.x;
        sy = fixed.y;
        state.units.push({
          uid: nextUid++,
          team,
          role,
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
          rageTimer: 0,
          hopping: role === 'offense',
          isIron: false,
          neckJump: null,
          jumpArc: 0,
          jumpTimer: 0,
          spawnDelay: 0.6,
          routeAlpha: 2.6,
          waypoints: role === 'offense' ? buildAttackRoute(sx, sy) : [],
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
      if (isBlue || state.mode === 'local2p') window.sfx.deploy();
    }

    if (isBlue) {
      state.selectedSlot = null;
      renderHandUI();
    } else if (state.mode === 'local2p') {
      renderP2Bar();
    }
    return true;
  }

  function castSpell(team, card, x, y) {
    window.sfx.spell(card.spellKind);
    if (card.spellKind === 'knock_wave') {
      state.spellZones.push({ kind: 'knock_wave', team, x, y, r: card.radius, life: 0.55, maxLife: 0.55 });
      spawnDustBurst(x, y, 24, 'rgba(225, 194, 145, 0.9)', 0.22);
      addFloatingText(x, y - 0.03, '흙먼지 돌풍!', '#ffe082', 15);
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
          const resist = u.isIron ? 0.55 : u.hopping ? 1.35 : 1;
          const impulse = (card.knockPower * resist) / Math.sqrt(u.mass);
          u.kx += nx * impulse;
          u.ky += ny * impulse * 0.85;
          u.knockTimer = 0.5;
          u.knockByTeam = team;
        }
      });
    } else if (card.spellKind === 'rage') {
      state.spellZones.push({ kind: 'rage', team, x, y, r: card.radius, life: card.duration, maxLife: card.duration });
      addFloatingText(x, y - 0.03, '🥜땅콩물약! 광폭 가속!', '#ff80fc', 15);
      state.units.forEach((u) => {
        if (u.team === team && !u.dead && Math.hypot(u.x - x, u.y - y) <= card.radius + 0.03) {
          u.rageTimer = card.duration;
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
    u.dmg = Math.round(u.dmg * 1.45);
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
    addFloatingText(u.x, u.y - 0.055, `👑암행어사! ${text}`, '#ffea00', 13.5);
    if (u.team === 'blue' && state.mode !== 'local2p') aiTaunt(['앗! 목을 건넜다!! 강해졌어!! 😨', '암행어사 출두다! 문 막아!!']);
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
    if (u.team === 'blue') vibrate(40);
  }

  // 유닛 터치 액티브 스킬
  function tryTriggerUnitActiveSkill(nx, ny, targetUnit = null) {
    let best = targetUnit;
    if (!best) {
      let bestD = 0.075;
      for (const u of state.units) {
        if (u.team !== 'blue' || u.dead || u.spawnDelay > 0 || u.dashCooldown > 0) continue;
        const d = Math.hypot(u.x - nx, u.y - ny);
        if (d < bestD) {
          bestD = d;
          best = u;
        }
      }
    }
    if (!best || best.dashCooldown > 0 || best.dead || best.spawnDelay > 0) return false;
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
      window.sfx.skillDash();
    } else if (best.rps === 'rock') {
      spawnShockwave(best.x, best.y, '#ffab40', 0.14, 0.36);
      spawnDustBurst(best.x, best.y, 14, 'rgba(240, 200, 145, 0.9)', 0.18);
      addFloatingText(best.x, best.y - 0.04, '어깨빵!', '#ffab40', 14);
      window.sfx.skillSlam();
      state.shakeTimer = Math.max(state.shakeTimer, 0.12);
      state.units.forEach((foe) => {
        if (foe.team === best.team || foe.dead) return;
        const d = Math.hypot(foe.x - best.x, foe.y - best.y);
        if (d < 0.115) {
          const pull = inside(best.x, best.y) !== inside(foe.x, foe.y);
          const dir = d > 0.001 ? { x: (foe.x - best.x) / d, y: (foe.y - best.y) / d } : { x: 1, y: 0 };
          const s = (pull ? -0.095 : 0.115) / Math.sqrt(foe.mass);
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
      window.sfx.skillRapid();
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

  // 이동 규칙: 공격수든 수비수든 오징어 분필선은 절대 넘을 수 없다! (진입은 오직 문(입구), 목은 전용 점프로만 건넘)
  function canMove(u, nx, ny) {
    if (nx < 0.02 || nx > 0.98 || ny < 0.04 || ny > 0.985) return false;
    if (u.role === 'defense' && window.isInCircle(nx, ny, 0.72) && !window.isInCircle(u.x, u.y, 0.72)) {
      return false; // 수비는 만세통 한가운데를 막고 서 있을 수 없음
    }
    const oldIn = inside(u.x, u.y);
    const newIn = inside(nx, ny);
    if (oldIn === newIn) return true;
    if (u.role === 'defense') return !oldIn && newIn; // 수비는 오징어 밖으로 못 나감
    if (oldIn && !newIn) return false; // 공격편도 스스로 걸어나가지 않음
    const g = G();
    // 공격편은 암행어사여도 선을 절대 넘을 수 없으며, 오직 아래쪽 문(입구)으로만 입장 가능!
    return nx >= g.doorLeft + 0.008 && nx <= g.doorRight - 0.008 && ny >= g.sqBottom - 0.06;
  }

  // ───────────── AI ─────────────
  function updateOpponentAI(dt) {
    if (state.mode === 'local2p') return;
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
          playCard('red', pick.idx, danger.x + (c.x - danger.x) * k, danger.y + (c.y - danger.y) * k);
          return;
        }
      }
    }
    const maxGuards = state.aiDiff === 'champion' ? 5 : state.aiDiff === 'pro' ? 4 : 3;
    if (defenders.length < maxGuards && state.redElixir >= 4.5) {
      const apexY = window.getApexY();
      const g = G();
      const spots = [
        { x: 0.5, y: apexY + 0.065 },
        { x: 0.5, y: g.waistY },
        { x: 0.34, y: 0.44 },
        { x: 0.66, y: 0.44 },
        { x: 0.5, y: 0.81 },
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
    const rage = hand.find((i) => i.card.id === 'peanutrage');
    const rageGroup = strong.length >= 1 ? strong : attackers;
    if (rage && (strong.length >= 1 || attackers.length >= 2)) {
      const cx = rageGroup.reduce((s, a) => s + a.x, 0) / rageGroup.length;
      const cy = rageGroup.reduce((s, a) => s + a.y, 0) / rageGroup.length;
      playCard('red', rage.idx, cx, cy);
      return;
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

  // ───────────── 전투 ─────────────
  function performAttack(u, target) {
    u.atkCooldown = u.atkInterval / (u.rageTimer > 0 ? 1.42 : u.isIron ? 1.15 : 1.0);
    u.atkAnim = 1.0;
    if (u.projectile) {
      window.sfx.slingshot();
      state.projectiles.push({
        team: u.team,
        kind: u.projectile,
        rps: u.rps,
        x: u.x,
        y: u.y - 0.015,
        tx: target.x,
        ty: target.y,
        targetRef: target,
        speed: 0.6,
        dmg: u.dmg,
        knockPower: u.knockPower,
        slowDur: u.slowDur,
        splashRadius: u.splashRadius
      });
      return;
    }
    const pull = inside(u.x, u.y) !== inside(target.x, target.y);
    applyUnitDamage(u.team, u.rps, u.dmg, u.knockPower, u.x, u.y, target, 0, pull);
  }

  function applyUnitDamage(atkTeam, atkRps, baseDmg, knockPower, srcX, srcY, victim, slowDur, pull) {
    if (victim.dead) return;
    const mult = window.getRpsAdvantage(atkRps, victim.rps);
    const isCrit = mult > 1.5;
    victim.hp -= baseDmg * mult;
    if (slowDur > 0) victim.slowTimer = Math.max(victim.slowTimer, slowDur * (isCrit ? 1.4 : 1.0));
    window.sfx.punch(isCrit);

    // 깽깽이(한 발) 중 크리티컬 → 균형을 잃고 두 발이 닿아 아웃
    if (isCrit && victim.hopping) {
      addFloatingText(victim.x, victim.y - 0.06, 'CRITICAL!', '#ff5722', 16);
      markOut(victim, '깽깽이 넘어짐!', atkTeam);
      state.shakeTimer = Math.max(state.shakeTimer, 0.16);
      return;
    }

    const dx = victim.x - srcX;
    const dy = victim.y - srcY;
    const dist = Math.max(0.001, Math.hypot(dx, dy));
    const critBoost = isCrit ? 2.1 : 1.0;
    const resist = victim.isIron ? 0.65 : victim.hopping ? 1.45 : 1.0;
    let impulse = (knockPower * critBoost * resist) / Math.sqrt(victim.mass);
    let dirX;
    let dirY;
    if (pull) {
      // 선 반대편 상대는 끌어당긴다 (밖으로 끌어내기 / 안으로 끌어들이기)
      impulse *= isCrit ? 1.0 : 0.5;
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
      spawnDustBurst(victim.x, victim.y, 14, 'rgba(232, 204, 162, 0.92)', 0.17);
      addFloatingText(victim.x, victim.y - 0.045, pull ? 'CRITICAL! 끌어당기기!' : 'CRITICAL!', '#ff5722', 16);
      state.shakeTimer = Math.max(state.shakeTimer, 0.14);
    } else {
      spawnDustBurst(victim.x, victim.y, 5);
    }
  }

  function scoreGoal(team, u) {
    if (state.goalFreezeTimer > 0) return;
    if (team === 'blue') state.blueScore++;
    else state.redScore++;
    spawnGoalConfetti();
    state.shakeTimer = 0.4;
    state.goalFreezeTimer = 2.2;
    state.pendingReset = true;
    state.flash = 1;
    state.flashColor = team === 'blue' ? '255,215,64' : '255,82,82';
    const playerScored = team === 'blue';
    if (playerScored || state.mode === 'local2p') window.sfx.goal();
    else window.sfx.concede();
    window.sfx.voice('만세!', { force: true, rate: 1.05, pitch: 1.3 });
    vibrate(playerScored ? [60, 40, 120] : 150);
    if (state.mode === 'local2p') {
      showBanner('만세!!', `${team === 'blue' ? '1P' : '2P'} ${u ? u.name : ''} 만세통 밟기 성공! +1점`, '#ffca28', 2300);
    } else if (playerScored) {
      showBanner('만세!!', `${u ? u.name : ''}이(가) 만세통을 밟았다! +1점 👑`, '#ffca28', 2300);
      aiTaunt(['으악! 만세통 뚫렸다!! 😱', '말도 안 돼~!! 다시 해!'], 700);
    } else {
      showBanner('만세 허용!', '상대가 만세통을 밟았습니다!', '#ff6e63', 2300);
      aiTaunt(['만세~! 내가 이겼지롱! 😆', '수비가 구멍이네~ 😜'], 700);
    }
    updateScoreHUD();
  }

  function startSecondHalf() {
    state.half = 2;
    state.matchLeft = HALF_SEC;
    state.units = [];
    state.projectiles = [];
    state.spellZones = [];
    state.shockwaves = [];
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
    const sub =
      state.mode === 'local2p'
        ? `전반 ${state.blueScore}:${state.redScore} → 후반전 1P 수비 · 2P 공격!`
        : `전반 ${state.blueScore}:${state.redScore} → 이제 [수비편]! 오징어 안에서 만세통을 지켜라!`;
    showBanner('공수 교대!', sub, '#80d8ff', 2800);
    updateTopRolePlaque();
    renderHandUI();
    renderP2Bar();
  }

  // ───────────── 시뮬레이션 ─────────────
  function updateFx(dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.r += dt * 10;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.shockwaves.length - 1; i >= 0; i--) {
      const sw = state.shockwaves[i];
      sw.life -= dt;
      const p = 1 - Math.max(0, sw.life / sw.maxLife);
      sw.r = 0.015 + (sw.maxR - 0.015) * (1 - Math.pow(1 - p, 2));
      if (sw.life <= 0) state.shockwaves.splice(i, 1);
    }
    for (let i = state.confetti.length - 1; i >= 0; i--) {
      const cf = state.confetti[i];
      cf.x += cf.vx * dt;
      cf.y += cf.vy * dt;
      cf.vy += 0.45 * dt;
      cf.rot += cf.vrot * dt;
      cf.life -= dt;
      if (cf.life <= 0) state.confetti.splice(i, 1);
    }
    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.life -= dt;
      if (ft.life <= 0) state.floatingTexts.splice(i, 1);
    }
    if (state.flash > 0) state.flash = Math.max(0, state.flash - dt * 1.6);
    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - dt);
  }

  function updateSimulation(dt) {
    if (!state.running) return;
    state.timeSec += dt;

    if (state.hitstopTimer > 0) {
      state.hitstopTimer -= dt;
      updateFx(dt * 0.4);
      return;
    }

    if (state.goalFreezeTimer > 0) {
      state.goalFreezeTimer -= dt;
      for (const u of state.units) if (u.atkAnim > 0) u.atkAnim = Math.max(0, u.atkAnim - dt * 3.8);
      if (state.goalFreezeTimer <= 0 && state.pendingReset) {
        state.pendingReset = false;
        state.units = [];
        state.projectiles = [];
        state.spellZones = [];
        state.shockwaves = [];
        window.sfx.whistle(false);
      }
      updateFx(dt);
      syncLiveHUD();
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
    }
    if (!state.clutchAnnounced && state.matchLeft <= 10) {
      state.clutchAnnounced = true;
      window.sfx.setMode('clutch');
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

    // 2. 엘릭서
    const baseRegen = (1 / 1.55) * state.elixirRate;
    const prevBlueElixir = state.blueElixir;
    state.blueElixir = Math.min(10, state.blueElixir + baseRegen * (roleOf('blue') === 'offense' ? 1.2 : 1) * dt);
    state.redElixir = Math.min(10, state.redElixir + baseRegen * (roleOf('red') === 'offense' ? 1.2 : 1) * dt);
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
      if (sz.kind === 'rage') {
        state.units.forEach((u) => {
          if (u.team === sz.team && !u.dead && Math.hypot(u.x - sz.x, u.y - sz.y) <= sz.r) {
            u.rageTimer = Math.max(u.rageTimer, 0.5);
          }
        });
      }
      if (sz.life <= 0) state.spellZones.splice(i, 1);
    }

    // 5. 유닛
    const g = G();
    let anyHoppingMoved = false;
    let enemyNearGoal = false;
    for (const u of state.units) {
      if (u.dead) continue;
      if (u.routeAlpha > 0) u.routeAlpha = Math.max(0, u.routeAlpha - dt);
      if (u.dashCooldown > 0) u.dashCooldown = Math.max(0, u.dashCooldown - dt);
      if (u.slowTimer > 0) u.slowTimer = Math.max(0, u.slowTimer - dt);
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
        if (Math.random() < dt * 18) {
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
        u.kx *= Math.pow(0.08, dt);
        u.ky *= Math.pow(0.08, dt);
        if (wasIn !== inside(u.x, u.y)) {
          markOut(u, wasIn ? '선 밖으로 밀려남!' : '선 안으로 끌려감!', u.knockByTeam);
          continue;
        }
        if (u.knockTimer > 0.12) continue;
      }

      if (u.hp <= 0) {
        u.dead = true;
        spawnDustBurst(u.x, u.y, 12);
        addFloatingText(u.x, u.y - 0.03, '탈락!', '#ffccbc', 12);
        continue;
      }

      // 만세통 도달 (원 안쪽 84% 밟으면 만세!)
      if (u.role === 'offense' && window.isInCircle(u.x, u.y, 0.84)) {
        scoreGoal(u.team, u);
        break;
      }
      if (u.role === 'offense' && u.team === 'red' && u.y < g.triBaseY - 0.06) {
        enemyNearGoal = true;
      }

      // 타깃 선택
      const offense = u.role === 'offense';
      let target = null;
      if (!(offense && u.targetMode === 'goal_only')) {
        const aggro = offense ? Math.max(0.11, u.range + 0.04) : Math.max(0.17, u.range + 0.05);
        let bestScore = 999;
        for (const foe of state.units) {
          if (foe.team === u.team || foe.dead || foe.spawnDelay > 0 || foe.neckJump) continue;
          if (foe.uid === u.ignoreUid && u.ignoreTimer > 0) continue;
          const d = Math.hypot(foe.x - u.x, foe.y - u.y);
          if (d > aggro) continue;
          if (!offense && Math.hypot(foe.x - u.homeX, foe.y - u.homeY) > 0.3) continue;
          const adv = window.getRpsAdvantage(u.rps, foe.rps);
          const score = d - (adv > 1.5 ? 0.03 : 0) - (!offense && foe.isIron ? 0.03 : 0);
          if (score < bestScore) {
            bestScore = score;
            target = foe;
          }
        }
      }

      u.atkCooldown = Math.max(0, u.atkCooldown - dt);
      if (target) {
        const d = Math.hypot(target.x - u.x, target.y - u.y);
        if (d <= u.range + target.radius * 0.7) {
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
      } else if (offense) {
        const wp = u.waypoints[u.wpIdx];
        if (wp) {
          destX = wp.x;
          destY = wp.y;
          if (Math.hypot(destX - u.x, destY - u.y) < 0.034) {
            // 삼각형 밑 좁은 목 도약 지점 도달 → 목 위로 폴짝 건너기!
            if (wp.neckJumpTo !== undefined && u.hopping && !u.isIron) {
              u.neckJump = { fromX: u.x, toX: wp.neckJumpTo, t: 0, dur: 0.46 };
              if (u.wpIdx < u.waypoints.length - 1) u.wpIdx++;
              window.sfx.skillDash();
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
          if (u.isIron && Math.random() < dt * 9) {
            state.particles.push({
              x: u.x + (Math.random() - 0.5) * 0.016,
              y: u.y + 0.015,
              vx: 0,
              vy: 0.015,
              r: 2.4,
              life: 0.3,
              maxLife: 0.3,
              color: 'rgba(255, 234, 0, 0.78)'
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

    // 6. 충돌 분리 (선 규칙 유지, 공중 목 점프 중인 유닛 제외)
    const live = state.units.filter((u) => !u.dead && u.spawnDelay <= 0 && !u.neckJump);
    const prev = live.map((u) => ({ x: u.x, y: u.y, in: inside(u.x, u.y) }));
    for (let i = 0; i < live.length; i++) {
      for (let j = i + 1; j < live.length; j++) {
        const a = live[i];
        const b = live[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const minDist = (a.radius + b.radius) * 0.78;
        if (dist > 0.0001 && dist < minDist) {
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
    live.forEach((u, i) => {
      if (u.knockTimer > 0) return;
      const nowIn = inside(u.x, u.y);
      if (nowIn !== prev[i].in) {
        u.x = prev[i].x;
        u.y = prev[i].y;
      }
    });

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
          spawnDustBurst(p.tx, p.ty, 12, 'rgba(128, 216, 255, 0.85)', 0.16);
          state.units.forEach((u) => {
            if (u.team !== p.team && !u.dead && Math.hypot(u.x - p.tx, u.y - p.ty) <= p.splashRadius + u.radius) {
              applyUnitDamage(p.team, p.rps, p.dmg, p.knockPower, p.tx, p.ty, u, p.slowDur, false);
            }
          });
        } else if (p.targetRef && !p.targetRef.dead) {
          applyUnitDamage(p.team, p.rps, p.dmg, p.knockPower, p.x, p.y, p.targetRef, p.slowDur, false);
        }
        state.projectiles.splice(i, 1);
      } else {
        p.x += (dx / dist) * step;
        p.y += (dy / dist) * step;
      }
    }

    state.units = state.units.filter((u) => !u.dead);
    updateFx(dt);
    syncLiveHUD();
  }

  // ───────────── 렌더링 ─────────────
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

    for (const sz of state.spellZones) {
      ctx.save();
      const alpha = Math.min(1, sz.life / 0.4) * 0.36;
      ctx.fillStyle = sz.kind === 'rage' ? `rgba(224, 64, 251, ${alpha})` : `rgba(235, 200, 145, ${alpha * 1.4})`;
      ctx.strokeStyle = sz.kind === 'rage' ? '#ff80fc' : '#ffe082';
      ctx.lineWidth = 2.5 * dpr;
      ctx.beginPath();
      ctx.arc(sz.x * w, sz.y * h, sz.r * w, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 배치 가능 구역 미리보기
    const activeSlot = state.pointer.dragging ? state.pointer.slotIdx : state.selectedSlot;
    if (state.running && activeSlot !== null) {
      const card = window.CARD_BY_ID[state.blueHand[activeSlot]];
      if (card) {
        drawDeployZone(w, h, card, roleOf('blue'));
        if (state.pointer.onCourt) {
          const p = resolveDeploy('blue', card, state.pointer.nx, state.pointer.ny);
          if (card.type === 'spell') {
            ctx.save();
            ctx.fillStyle = 'rgba(224, 64, 251, 0.22)';
            ctx.strokeStyle = '#ffea00';
            ctx.lineWidth = 2.5 * dpr;
            ctx.beginPath();
            ctx.arc(p.x * w, p.y * h, card.radius * w, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          } else if (roleOf('blue') === 'offense') {
            drawChalkRouteArrow(w, h, p.x, p.y, buildAttackRoute(p.x, p.y), 0.92, true);
          } else {
            ctx.save();
            ctx.strokeStyle = 'rgba(255, 234, 0, 0.75)';
            ctx.setLineDash([5 * dpr, 4 * dpr]);
            ctx.lineWidth = 2 * dpr;
            ctx.beginPath();
            ctx.arc(p.x * w, p.y * h, 0.17 * w, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
          if (card.type !== 'spell') {
            for (const foe of state.units) {
              if (foe.team === 'blue') continue;
              if (Math.hypot(foe.x - p.x, foe.y - p.y) < 0.26) {
                const adv = window.getRpsAdvantage(card.rps, foe.rps);
                ctx.save();
                ctx.strokeStyle = adv > 1.5 ? '#69f0ae' : adv < 0.9 ? '#ff5252' : '#ffd54f';
                ctx.lineWidth = 2 * dpr;
                ctx.setLineDash([4 * dpr, 4 * dpr]);
                ctx.beginPath();
                ctx.moveTo(p.x * w, p.y * h);
                ctx.lineTo(foe.x * w, foe.y * h);
                ctx.stroke();
                ctx.font = `900 ${Math.round(11 * dpr)}px sans-serif`;
                ctx.fillStyle = ctx.strokeStyle;
                ctx.textAlign = 'center';
                ctx.fillText(adv > 1.5 ? '★상성 유리!' : adv < 0.9 ? '⚠카운터 주의' : '!', foe.x * w, foe.y * h - 28 * dpr);
                ctx.restore();
              }
            }
          }
        }
      }
    }

    for (const u of state.units) {
      if (u.role === 'offense' && u.routeAlpha > 0 && u.waypoints.length) {
        drawChalkRouteArrow(w, h, u.x, u.y, u.waypoints.slice(u.wpIdx), Math.min(0.55, u.routeAlpha * 0.25), u.team === 'blue');
      }
    }

    const sorted = state.units.slice().sort((a, b) => a.y - b.y);
    for (const u of sorted) window.drawUnitSprite(ctx, w, h, u, state.timeSec);

    for (const p of state.projectiles) {
      ctx.save();
      ctx.translate(p.x * w, p.y * h);
      if (p.kind === 'marble') {
        ctx.fillStyle = '#4fc3f7';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2 * dpr;
        ctx.beginPath();
        ctx.arc(0, 0, 6.5 * dpr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = '#8d5524';
        ctx.strokeStyle = '#1e1107';
        ctx.lineWidth = 1.6 * dpr;
        ctx.beginPath();
        ctx.arc(0, 0, 4.5 * dpr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    for (const sw of state.shockwaves) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, sw.life / sw.maxLife) * 0.85;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = (3.5 * (sw.life / sw.maxLife) + 1) * dpr;
      ctx.beginPath();
      ctx.arc(sw.x * w, sw.y * h, sw.r * w, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const pt of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x * w, pt.y * h, pt.r * dpr, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const cf of state.confetti) {
      ctx.save();
      ctx.translate(cf.x * w, cf.y * h);
      ctx.rotate(cf.rot);
      ctx.fillStyle = cf.color;
      ctx.fillRect((-cf.w / 2) * dpr, (-cf.h / 2) * dpr, cf.w * dpr, cf.h * dpr);
      ctx.restore();
    }

    for (const ft of state.floatingTexts) {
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
    // 막판 10초 붉은 비네트
    if (state.running && state.matchLeft <= 10 && state.goalFreezeTimer <= 0) {
      const pulse = 0.18 + Math.sin(state.timeSec * 7) * 0.08;
      const grd = ctx.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.75);
      grd.addColorStop(0, 'rgba(255,0,0,0)');
      grd.addColorStop(1, `rgba(200,20,10,${pulse})`);
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  function drawManseTarget(w, h) {
    const g = G();
    const c = g.circle;
    const nearOff = state.units.some((u) => !u.dead && u.role === 'offense' && u.y < g.triBaseY - 0.04);
    const pulse = 1 + Math.sin(state.timeSec * (nearOff ? 9 : 3.5)) * (nearOff ? 0.1 : 0.05);
    ctx.save();
    ctx.shadowColor = nearOff ? '#ff5252' : '#ffd54f';
    ctx.shadowBlur = (nearOff ? 24 : 16) * dpr;
    ctx.strokeStyle = nearOff ? 'rgba(255, 110, 80, 0.85)' : 'rgba(255, 215, 64, 0.6)';
    ctx.lineWidth = (nearOff ? 3.8 : 3) * dpr;
    ctx.setLineDash([8 * dpr, 6 * dpr]);
    ctx.lineDashOffset = -state.timeSec * (nearOff ? 38 : 20) * dpr;
    ctx.beginPath();
    ctx.arc(c.x * w, c.y * h, c.r * w * 0.84 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawDeployZone(w, h, card, role) {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 224, 102, 0.13)';
    ctx.strokeStyle = 'rgba(255, 215, 64, 0.6)';
    ctx.lineWidth = 2 * dpr;
    if (card.type === 'spell') {
      ctx.fillRect(0.05 * w, 0.12 * h, 0.9 * w, 0.84 * h);
    } else if (role === 'offense') {
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      window.traceCourtPath(ctx, w, h);
      ctx.clip('evenodd');
      ctx.fillRect(0.04 * w, 0.58 * h, 0.92 * w, 0.39 * h);
      ctx.setLineDash([7 * dpr, 5 * dpr]);
      ctx.strokeRect(0.04 * w, 0.58 * h, 0.92 * w, 0.39 * h);
    } else {
      ctx.beginPath();
      window.traceCourtPath(ctx, w, h);
      ctx.fill('evenodd');
      ctx.setLineDash([7 * dpr, 5 * dpr]);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawChalkRouteArrow(w, h, startX, startY, waypoints, alpha, isBlue) {
    if (!waypoints || !waypoints.length) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = isBlue ? '#fff7d6' : '#ffb8b0';
    ctx.lineWidth = 2.6 * dpr;
    ctx.setLineDash([7 * dpr, 5 * dpr]);
    ctx.lineCap = 'round';
    const pts = [{ x: startX * w, y: startY * h }].concat(waypoints.map((wp) => ({ x: wp.x * w, y: wp.y * h })));
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      const pv = pts[i - 1];
      const cu = pts[i];
      ctx.quadraticCurveTo(pv.x, pv.y, (pv.x + cu.x) / 2, (pv.y + cu.y) / 2);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last.x, last.y);
    ctx.stroke();
    if (pts.length >= 2) {
      const pv = pts[pts.length - 2];
      const ang = Math.atan2(last.y - pv.y, last.x - pv.x);
      const ah = 9 * dpr;
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(last.x - Math.cos(ang - 0.45) * ah, last.y - Math.sin(ang - 0.45) * ah);
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(last.x - Math.cos(ang + 0.45) * ah, last.y - Math.sin(ang + 0.45) * ah);
      ctx.stroke();
    }
    // 삼각형 밑 목 건너기 지점 강조
    waypoints.forEach((wp) => {
      if (!wp.river) return;
      ctx.setLineDash([]);
      ctx.fillStyle = '#ffea00';
      ctx.strokeStyle = '#1b0e05';
      ctx.lineWidth = 2.6 * dpr;
      ctx.font = `900 ${Math.round(10.5 * dpr)}px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif`;
      ctx.textAlign = 'center';
      const mx = wp.neckJumpTo !== undefined ? ((wp.x + wp.neckJumpTo) / 2) * w : wp.x * w;
      ctx.strokeText('👑목 점프!', mx, wp.y * h - 12 * dpr);
      ctx.fillText('👑목 점프!', mx, wp.y * h - 12 * dpr);
    });
    ctx.restore();
  }

  // ───────────── UI ─────────────
  function renderHandUI() {
    handContainer.innerHTML = '';
    state.blueHand.forEach((cardId, idx) => {
      const card = window.CARD_BY_ID[cardId];
      if (!card) return;
      const affordable = state.blueElixir >= card.cost;
      const cardEl = document.createElement('div');
      cardEl.className = `hand-card ${state.selectedSlot === idx ? 'selected' : ''} ${!affordable ? 'locked' : ''}`;
      cardEl.dataset.slot = idx;
      const fillPct = Math.min(100, (state.blueElixir / card.cost) * 100);
      cardEl.innerHTML = `
        <div class="card-elixir-fill" style="height:${affordable ? 0 : fillPct}%"></div>
        <div class="card-top-row">
          <div class="card-cost-drop"><span>${card.cost}</span></div>
          <span class="card-rps-tag ${card.rps}">${card.rpsKor}</span>
        </div>
        <div class="card-art-box">${window.getCardSVG(card.id)}</div>
        <div class="card-bottom-name">${card.name}</div>
      `;
      cardEl.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        window.sfx.cardPickup();
        state.selectedSlot = state.selectedSlot === idx ? null : idx;
        state.pointer.dragging = true;
        state.pointer.slotIdx = idx;
        state.pointer.onCourt = false;
        dragGhostEl.innerHTML = `<div style="width:44px;height:44px">${window.getCardSVG(card.id)}</div><span style="font-size:10px;font-weight:900;color:#231409">${card.name}</span>`;
        renderHandUI();
      });
      handContainer.appendChild(cardEl);
    });
    const nextCard = window.CARD_BY_ID[state.blueQueue[0]];
    if (nextCard) {
      nextPreviewEl.innerHTML = `
        <div class="mini-cost">${nextCard.cost}</div>
        <div class="mini-art">${window.getCardSVG(nextCard.id)}</div>
        <div class="mini-name">${nextCard.name}</div>
      `;
    }
  }

  function renderP2Bar() {
    if (state.mode !== 'local2p') {
      p2BarEl.classList.remove('active');
      return;
    }
    p2BarEl.classList.add('active');
    p2CardsEl.innerHTML = '';
    state.redHand.forEach((cid, idx) => {
      const c = window.CARD_BY_ID[cid];
      const btn = document.createElement('button');
      btn.className = `p2-btn ${state.p2SelectedSlot === idx ? 'selected' : ''} ${state.redElixir < c.cost ? 'locked' : ''}`;
      btn.textContent = `${c.cost}💧${c.name}`;
      btn.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        state.p2SelectedSlot = idx;
        window.sfx.cardSelect();
        renderP2Bar();
      });
      p2CardsEl.appendChild(btn);
    });
  }

  function updateScoreHUD() {
    blueScoreEl.textContent = state.blueScore;
    redScoreEl.textContent = state.redScore;
    const crownStr = (n) => '👑'.repeat(Math.min(3, n)) + '·'.repeat(Math.max(0, 3 - Math.min(3, n)));
    blueCrownsEl.textContent = crownStr(state.blueScore);
    redCrownsEl.textContent = crownStr(state.redScore);
  }

  function updateTopRolePlaque() {
    const mine = roleOf('blue') === 'offense' ? '공격' : '수비';
    if (state.mode === 'local2p') {
      topRoleNameEl.textContent = `1P ${mine} · 2P ${mine === '공격' ? '수비' : '공격'}`;
    } else {
      topRoleNameEl.textContent = `플레이어 (${mine}편)`;
    }
    trophyValEl.textContent = state.trophies;
  }

  function syncLiveHUD() {
    elixirOrbValEl.textContent = Math.floor(state.blueElixir);
    elixirFillEl.style.width = `${(state.blueElixir / 10) * 100}%`;
    handContainer.querySelectorAll('.hand-card').forEach((node, idx) => {
      const c = window.CARD_BY_ID[state.blueHand[idx]];
      if (!c) return;
      const ok = state.blueElixir >= c.cost;
      node.classList.toggle('locked', !ok);
      const fillBar = node.querySelector('.card-elixir-fill');
      if (fillBar) fillBar.style.height = ok ? '0%' : `${Math.min(100, (state.blueElixir / c.cost) * 100)}%`;
    });
    if (state.mode === 'local2p') {
      p2ElixirEl.textContent = `2P 💧${Math.floor(state.redElixir)}`;
      p2CardsEl.querySelectorAll('.p2-btn').forEach((b, idx) => {
        const c = window.CARD_BY_ID[state.redHand[idx]];
        if (c) b.classList.toggle('locked', state.redElixir < c.cost);
      });
    }
    const sec = Math.max(0, Math.ceil(state.matchLeft));
    timerValEl.textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
    const mine = roleOf('blue') === 'offense' ? '공격' : '수비';
    timerLabelEl.textContent = `${state.half === 1 ? '전반' : '후반'}(${mine}):`;
    const isFever = state.elixirRate >= 2;
    timerPlaqueEl.classList.toggle('fever', isFever || sec <= 10);
    elixirBadgeEl.classList.toggle('x2', isFever);
    elixirBadgeEl.textContent = isFever ? '🧪 2x 피버' : `🧪 ${mine}편`;
  }

  // ───────────── 입력 ─────────────
  function getCanvasNormCoords(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    const nx = (clientX - r.left) / Math.max(1, r.width);
    const ny = (clientY - r.top) / Math.max(1, r.height);
    return { nx, ny, inside: nx >= 0 && nx <= 1 && ny >= 0 && ny <= 1 };
  }

  function tryPlayerDeploy(slotIdx, nx, ny) {
    const ok = playCard('blue', slotIdx, nx, ny);
    if (!ok) {
      addFloatingText(nx, ny, '엘릭서 부족!', '#ff80fc', 13);
      window.sfx.denied();
    }
  }

  window.addEventListener('pointermove', (e) => {
    if (!state.pointer.dragging) return;
    const { nx, ny, inside: onC } = getCanvasNormCoords(e.clientX, e.clientY);
    state.pointer.nx = nx;
    state.pointer.ny = ny;
    state.pointer.onCourt = onC;
    if (onC) {
      dragGhostEl.style.display = 'flex';
      dragGhostEl.style.left = `${e.clientX}px`;
      dragGhostEl.style.top = `${e.clientY}px`;
    } else {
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
    if (tryTriggerUnitActiveSkill(nx, ny)) return;
    // 같은 폰 2P: 2P 의 구역(공격=바깥 / 수비=안)을 터치하면 2P 카드 배치
    if (state.mode === 'local2p') {
      const card = window.CARD_BY_ID[state.redHand[state.p2SelectedSlot]];
      if (!card) return;
      const inZone = card.type === 'spell' || (roleOf('red') === 'defense' ? inside(nx, ny) : !inside(nx, ny) && ny >= 0.5);
      if (inZone && !playCard('red', state.p2SelectedSlot, nx, ny)) {
        addFloatingText(nx, ny, '2P 엘릭서 부족!', '#ff80fc', 13);
        window.sfx.denied();
      }
    }
  });

  // ───────────── 경기 시작/종료 ─────────────
  function startMatch() {
    window.sfx.init();
    lobbyModal.classList.add('hidden');
    resultModal.classList.add('hidden');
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
      hitstopTimer: 0,
      goalFreezeTimer: 0,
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
    renderP2Bar();
    window.sfx.matchStart();
    window.sfx.setMode('battle');
    window.sfx.voice('오징어 땅콩, 시작!', { force: true });
    const sub =
      state.mode === 'local2p'
        ? '전반전: 1P 공격편 · 2P 수비편!'
        : '선은 절대 못 넘어요! 삼각형 밑 목을 건너 강해진 뒤 문(입구)으로 만세통 돌파!';
    showBanner('전반전 시작!', sub, '#ffca28', 2600);
  }

  function finishMatch() {
    state.running = false;
    window.sfx.whistle(true);
    let won = state.blueScore > state.redScore;
    let draw = state.blueScore === state.redScore;
    let tiebreak = '';
    if (draw && state.blueLineOuts !== state.redLineOuts) {
      won = state.blueLineOuts > state.redLineOuts;
      draw = false;
      tiebreak = ' (아웃 수 판정승)';
    }
    let trophyDelta = 0;
    if (state.mode !== 'local2p') {
      trophyDelta = won ? 30 + state.blueScore * 3 : draw ? 0 : -18;
      state.trophies = Math.max(0, state.trophies + trophyDelta);
      try {
        localStorage.setItem('ojt_trophies', String(state.trophies));
      } catch (e) {
        /* ignore */
      }
    }
    trophyValEl.textContent = state.trophies;
    const resTitle = document.getElementById('res-title');
    const resScore = document.getElementById('res-score');
    const resStats = document.getElementById('res-stats');
    if (state.mode === 'local2p') {
      resTitle.textContent = draw ? '무승부!' : won ? '👑 1P 승리!' : '👑 2P 승리!';
      resTitle.style.color = won ? '#ffd54f' : '#ff8a80';
    } else {
      resTitle.textContent = draw ? '무승부!' : won ? '🏆 만세! 승리!' : '아쉬운 패배!';
      resTitle.style.color = draw ? '#ffe082' : won ? '#ffd54f' : '#ff8a80';
    }
    if (draw) window.sfx.draw();
    else if (won || state.mode === 'local2p') window.sfx.victory();
    else window.sfx.defeat();
    if (!draw) window.sfx.voice(won ? '승리! 만세!' : '패배!', { force: true });
    const deltaStr =
      state.mode === 'local2p' ? '로컬 1:1 친선전' : `트로피 ${trophyDelta >= 0 ? '+' + trophyDelta : trophyDelta} (현재 🏆 ${state.trophies})`;
    resScore.textContent = `최종 스코어  ${state.blueScore} : ${state.redScore}${tiebreak}`;
    resStats.innerHTML = `
      <div>${deltaStr}</div>
      <div style="margin-top:4px;font-size:12px;color:#f3d6b1">
        아웃시킨 수: <strong>${state.blueLineOuts}</strong> · 아웃당한 수: ${state.redLineOuts} · 암행어사: ${state.blueAmhaeng}회${
          state.maxCombo >= 2 ? ` · 최고 ${state.maxCombo}연속 아웃!` : ''
        }
      </div>
    `;
    setTimeout(() => resultModal.classList.remove('hidden'), 900);
  }

  function setupLobbyAndControls() {
    const deckStrip = document.getElementById('lobby-deck-strip');
    const cardInspect = document.getElementById('card-inspect-line');
    deckStrip.innerHTML = '';
    window.CARD_CATALOG.forEach((c) => {
      const item = document.createElement('div');
      item.className = 'deck-mini-item';
      item.innerHTML = `
        <div class="dm-top"><span style="color:#9c14b8">${c.cost}💧</span><span>${c.rpsKor}</span></div>
        <div style="width:32px;height:30px">${window.getCardSVG(c.id)}</div>
        <div class="dm-name">${c.name}</div>
        <div class="dm-role">${c.role.slice(0, 6)}</div>
      `;
      item.addEventListener('click', () => {
        window.sfx.cardSelect();
        cardInspect.innerHTML = `<strong>[${c.rpsKor} · ${c.cost}코] ${c.name}</strong> — ${c.desc}`;
      });
      deckStrip.appendChild(item);
    });

    document.querySelectorAll('.mode-btn[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.mode-btn[data-mode]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.mode = btn.dataset.mode;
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

    document.getElementById('start-battle-btn').addEventListener('click', startMatch);
    document.getElementById('rematch-btn').addEventListener('click', startMatch);
    document.getElementById('back-lobby-btn').addEventListener('click', () => {
      resultModal.classList.add('hidden');
      lobbyModal.classList.remove('hidden');
      window.sfx.setMode('lobby');
    });
    menuBtn.addEventListener('click', () => {
      state.running = false;
      lobbyModal.classList.remove('hidden');
      window.sfx.setMode('lobby');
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
        const ready = state.units
          .filter((u) => u.team === 'blue' && !u.dead && u.spawnDelay <= 0 && u.dashCooldown <= 0)
          .sort((a, b) => a.y - b.y);
        if (ready.length) tryTriggerUnitActiveSkill(ready[0].x, ready[0].y, ready[0]);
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
        if (state.mode !== 'local2p' && Math.random() < 0.65) {
          const replies = ['흥! 이번엔 내가 막는다! 😤', '깽깽이 조심해~! 😜', '천하장사 출동이다! 💪', '선 밟지 마라~! 👀'];
          setTimeout(() => spawnEmoteToast(replies[Math.floor(Math.random() * replies.length)], false), 700);
        }
      });
    });
  }

  let lastTs = performance.now();
  function frameLoop(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    updateSimulation(dt);
    renderArena();
    requestAnimationFrame(frameLoop);
  }

  initDeckForTeam(true);
  initDeckForTeam(false);
  setupLobbyAndControls();
  resizeCanvas();
  renderHandUI();
  updateScoreHUD();
  updateTopRolePlaque();
  requestAnimationFrame(frameLoop);

  // 디버그/테스트용 훅
  window.__ojt = { state, inside, buildAttackRoute, resolveDeploy, playCard, step: updateSimulation, render: renderArena, finishMatch };
})();
