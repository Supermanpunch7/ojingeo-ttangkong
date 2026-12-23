// 오징어 땅콩: 클래시 1:1 스포츠 아레나 - Core Real-Time Engine, Clash Deck Cycling & Smart AI

(function () {
  const canvas = document.getElementById('arena-canvas');
  const ctx = canvas.getContext('2d');

  // UI Elements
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
  const menuBtn = document.getElementById('menu-btn');
  const p2BarEl = document.getElementById('p2-bar');
  const p2CardsEl = document.getElementById('p2-cards');
  const p2ElixirEl = document.getElementById('p2-elixir');

  const ALL_DECK_IDS = [
    'nalssen',
    'cheonha',
    'ttolttoli',
    'dolsoe',
    'twins',
    'marble',
    'dustlog',
    'peanutrage'
  ];

  const state = {
    running: false,
    paused: false,
    mode: 'clash', // 'clash' | 'inning' | 'local2p'
    aiDiff: 'pro', // 'normal' | 'pro' | 'champion'
    trophies: 1250,
    timeSec: 0,
    matchLeft: 120,
    overtime: false,
    inningHalf: 1, // 1: player offense, 2: player defense (for 'inning' mode)
    playerRole: 'both', // 'both' | 'offense' | 'defense'
    elixirRate: 1,
    blueScore: 0,
    redScore: 0,
    blueLineOuts: 0,
    redLineOuts: 0,

    // Player (Blue / Gold) Clash Royale 8-Card Cycling State
    blueElixir: 5,
    blueHand: [],
    blueQueue: [],
    selectedSlot: null,

    // Opponent (Red) State
    redElixir: 5,
    redHand: [],
    redQueue: [],
    p2SelectedSlot: 0,
    aiTimer: 1.2,
    aiEmoteCooldown: 8,

    // Entities
    units: [],
    projectiles: [],
    particles: [],
    confetti: [],
    floatingTexts: [],
    spellZones: [],
    goals: {
      red: { team: 'red', x: 0.50, y: 0.175, hp: 1100, maxHp: 1100, hitTimer: 0 },
      blue: { team: 'blue', x: 0.50, y: 0.895, hp: 1100, maxHp: 1100, hitTimer: 0 }
    },

    // Drag / Pointer Placement Preview
    pointer: {
      dragging: false,
      slotIdx: null,
      nx: 0.5,
      ny: 0.72,
      onCourt: false
    },

    shakeTimer: 0,
    goalFreezeTimer: 0,
    feverAnnounced: false
  };

  let bakedCourt = null;
  let logicalW = 400;
  let logicalH = 600;
  let dpr = 1;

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

  // Ensure initial hand always showcases 가위(날쎈), 바위(천하장사), 보(똘똘이), ?전술 just like screenshots!
  function initDeckForTeam(isBlue) {
    const starter = ['nalssen', 'cheonha', 'ttolttoli', 'dustlog'];
    const rest = shuffle(ALL_DECK_IDS.filter((id) => !starter.includes(id)));
    if (isBlue) {
      state.blueHand = starter.slice();
      state.blueQueue = rest;
    } else {
      const all = shuffle(ALL_DECK_IDS);
      state.redHand = all.slice(0, 4);
      state.redQueue = all.slice(4);
    }
  }

  let bannerTimeout = null;
  function showBanner(mainText, subText = '', color = '#ffca28', duration = 1750) {
    bigBannerEl.textContent = mainText;
    bigBannerEl.style.color = color;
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

  function addFloatingText(nx, ny, text, color = '#ffd54f', size = 16) {
    state.floatingTexts.push({
      x: nx,
      y: ny,
      vy: -0.09,
      text,
      color,
      size,
      life: 1.05,
      maxLife: 1.05
    });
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
    for (let i = 0; i < 85; i++) {
      state.confetti.push({
        x: 0.5 + (Math.random() - 0.5) * 0.55,
        y: 0.14 + (Math.random() - 0.5) * 0.12,
        vx: (Math.random() - 0.5) * 0.52,
        vy: -0.15 + Math.random() * 0.55,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 11,
        w: 5 + Math.random() * 5,
        h: 3 + Math.random() * 4,
        color: colors[i % colors.length],
        life: 1.8 + Math.random() * 0.9
      });
    }
  }

  // Allowed Deployment Bounds (Clash Royale Pocket Expansion!)
  function getDeployBounds(team, card) {
    if (card && card.type === 'spell') {
      return { minX: 0.08, maxX: 0.92, minY: 0.10, maxY: 0.93 };
    }
    if (state.mode === 'inning') {
      const blueAttacking = state.inningHalf === 1;
      if (team === 'blue') {
        return blueAttacking
          ? { minX: 0.13, maxX: 0.87, minY: 0.54, maxY: 0.92 }
          : { minX: 0.15, maxX: 0.85, minY: 0.18, maxY: 0.62 };
      } else {
        return blueAttacking
          ? { minX: 0.15, maxX: 0.85, minY: 0.18, maxY: 0.58 }
          : { minX: 0.13, maxX: 0.87, minY: 0.56, maxY: 0.91 };
      }
    }
    // Simultaneous Clash Royale 1:1 Bounds (expands past waist after scoring 1st Goal!)
    if (team === 'blue') {
      const pocketTop = state.blueScore >= 1 ? 0.42 : 0.53;
      return { minX: 0.13, maxX: 0.87, minY: pocketTop, maxY: 0.91 };
    } else {
      const pocketBottom = state.redScore >= 1 ? 0.58 : 0.47;
      return { minX: 0.13, maxX: 0.87, minY: 0.14, maxY: pocketBottom };
    }
  }

  function clampToDeployBounds(nx, ny, team, card) {
    const b = getDeployBounds(team, card);
    return {
      x: Math.max(b.minX, Math.min(b.maxX, nx)),
      y: Math.max(b.minY, Math.min(b.maxY, ny))
    };
  }

  // Compute Squid Court Waypoints for a unit based on spawn lane (Left River △, Center Bridge, Right River △)
  function buildLaneWaypoints(x, y, headingUp, card) {
    const g = window.COURT_GEO;
    if (state.mode === 'inning') {
      const isDefendingTeam =
        (state.inningHalf === 1 && !headingUp) || (state.inningHalf === 2 && headingUp);
      if (isDefendingTeam) {
        // Defenders patrol around their placed tactical spot!
        return [{ x, y, patrol: true }];
      }
    }

    let lane = 'center';
    if (x < 0.35 || (card.preferFlank && x < 0.43)) lane = 'left';
    else if (x > 0.65 || (card.preferFlank && x > 0.57)) lane = 'right';

    const pts = [];
    if (headingUp) {
      if (lane === 'left') {
        if (y > 0.52) pts.push({ x: 0.18, y: 0.55 });
        if (y > 0.45) pts.push({ x: g.leftRiverJump.x, y: 0.43, riverJump: true });
        if (y > 0.29) pts.push({ x: 0.34, y: 0.29 });
      } else if (lane === 'right') {
        if (y > 0.52) pts.push({ x: 0.82, y: 0.55 });
        if (y > 0.45) pts.push({ x: g.rightRiverJump.x, y: 0.43, riverJump: true });
        if (y > 0.29) pts.push({ x: 0.66, y: 0.29 });
      } else {
        if (y > 0.53) pts.push({ x: 0.50, y: 0.52 });
        if (y > 0.43) pts.push({ x: 0.50, y: 0.42 });
        if (y > 0.26) pts.push({ x: 0.50, y: 0.25 });
      }
      pts.push({ x: g.topCircle.x, y: g.topCircle.y + 0.03 });
    } else {
      // Heading Down toward 문 (Bottom Goal)
      if (lane === 'left') {
        if (y < 0.45) pts.push({ x: g.leftRiverJump.x, y: 0.44 });
        if (y < 0.53) pts.push({ x: 0.19, y: 0.55, riverJump: true });
        if (y < 0.74) pts.push({ x: 0.33, y: 0.74 });
      } else if (lane === 'right') {
        if (y < 0.45) pts.push({ x: g.rightRiverJump.x, y: 0.44 });
        if (y < 0.53) pts.push({ x: 0.81, y: 0.55, riverJump: true });
        if (y < 0.74) pts.push({ x: 0.67, y: 0.74 });
      } else {
        if (y < 0.44) pts.push({ x: 0.50, y: 0.44 });
        if (y < 0.54) pts.push({ x: 0.50, y: 0.55 });
        if (y < 0.76) pts.push({ x: 0.50, y: 0.76 });
      }
      pts.push({ x: g.bottomGoal.x, y: g.bottomGoal.y - 0.03 });
    }
    return pts;
  }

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

    const pos = clampToDeployBounds(rawX, rawY, team, card);

    if (isBlue) state.blueElixir -= card.cost;
    else state.redElixir -= card.cost;

    // Cycle Clash Royale Hand: Next queue card enters played slot, played card goes to back of queue
    const nextCardId = queue.shift();
    hand[slotIdx] = nextCardId;
    queue.push(cardId);

    if (card.type === 'spell') {
      castSpell(team, card, pos.x, pos.y);
    } else {
      const count = card.count || 1;
      for (let i = 0; i < count; i++) {
        const offsetX = count > 1 ? (i === 0 ? -0.055 : 0.055) : 0;
        const sx = Math.max(0.12, Math.min(0.88, pos.x + offsetX));
        const sy = pos.y;
        const headingUp =
          state.mode === 'inning'
            ? true // in inning mode, attackers always head UP to 상통!
            : isBlue;
        const waypoints = buildLaneWaypoints(sx, sy, headingUp, card);

        state.units.push({
          uid: nextUid++,
          team,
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
          outerSafe: !!card.outerSafe,
          twinIdx: i,
          x: sx,
          y: sy,
          vx: 0,
          vy: 0,
          kx: 0,
          ky: 0,
          knockTimer: 0,
          knockByTeam: null,
          slowTimer: 0,
          rageTimer: 0,
          isIron: false,
          jumpArc: 0,
          jumpTimer: 0,
          spawnDelay: 0.6, // Clash Royale summon clock
          routeAlpha: 2.6,
          waypoints,
          wpIdx: 0,
          dashCooldown: 0,
          animSeed: Math.random() * 10
        });
      }
      spawnDustBurst(pos.x, pos.y, 10);
      if (isBlue) window.sfx.deploy();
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
    window.sfx.spell();
    if (card.spellKind === 'knock_wave') {
      state.spellZones.push({
        kind: 'knock_wave',
        team,
        x,
        y,
        r: card.radius,
        life: 0.55,
        maxLife: 0.55
      });
      spawnDustBurst(x, y, 22, 'rgba(225, 194, 145, 0.9)', 0.22);
      addFloatingText(x, y - 0.03, '흙먼지 돌풍!', '#ffe082', 15);

      state.units.forEach((u) => {
        if (u.team === team) return;
        const dx = u.x - x;
        const dy = u.y - y;
        const dist = Math.hypot(dx, dy);
        if (dist <= card.radius + u.radius) {
          u.hp -= card.dmg;
          // Push outward horizontally toward nearest chalk line for LINE OUT plays!
          const outDirX = u.x >= 0.5 ? 1 : -1;
          const nx = dist > 0.001 ? dx / dist : outDirX;
          const ny = dist > 0.001 ? dy / dist : 0;
          const impulse = card.knockPower / Math.sqrt(u.mass);
          u.kx += (nx * 0.65 + outDirX * 0.55) * impulse;
          u.ky += ny * 0.45 * impulse;
          u.knockTimer = 0.52;
          u.knockByTeam = team;
        }
      });
    } else if (card.spellKind === 'rage') {
      state.spellZones.push({
        kind: 'rage',
        team,
        x,
        y,
        r: card.radius,
        life: card.duration,
        maxLife: card.duration
      });
      addFloatingText(x, y - 0.03, '⚡땅콩 각성!', '#ff80fc', 15);
      state.units.forEach((u) => {
        if (u.team === team && Math.hypot(u.x - x, u.y - y) <= card.radius + 0.03) {
          u.rageTimer = card.duration;
          u.isIron = true;
        }
      });
    }
  }

  // Active Sports Tap Skill when player taps one of their live units on the court!
  function tryTriggerUnitActiveSkill(nx, ny) {
    let best = null;
    let bestD = 0.068;
    for (const u of state.units) {
      if (u.team !== 'blue' || u.spawnDelay > 0 || u.dashCooldown > 0) continue;
      const d = Math.hypot(u.x - nx, u.y - ny);
      if (d < bestD) {
        bestD = d;
        best = u;
      }
    }
    if (!best) return false;

    best.dashCooldown = 4.5;
    if (best.rps === 'scissors') {
      // Juke Forward Step!
      const dirY = state.mode === 'inning' && state.inningHalf === 2 ? 0.06 : -0.075;
      best.y = Math.max(0.12, Math.min(0.91, best.y + dirY));
      best.jumpArc = 0.6;
      best.jumpTimer = 0.28;
      spawnDustBurst(best.x, best.y, 9, 'rgba(255, 235, 130, 0.85)', 0.14);
      addFloatingText(best.x, best.y - 0.04, '제비 스텝!', '#69f0ae', 13);
      window.sfx.ironJump();
    } else if (best.rps === 'rock') {
      // Shoulder Tackle Shockwave!
      spawnDustBurst(best.x, best.y, 14, 'rgba(240, 200, 145, 0.9)', 0.18);
      addFloatingText(best.x, best.y - 0.04, '어깨빵!', '#ffab40', 14);
      window.sfx.punch(true);
      state.units.forEach((foe) => {
        if (foe.team !== best.team && Math.hypot(foe.x - best.x, foe.y - best.y) < 0.105) {
          const outX = foe.x >= 0.5 ? 1 : -1;
          foe.kx += outX * (0.11 / Math.sqrt(foe.mass));
          foe.knockTimer = 0.45;
          foe.knockByTeam = best.team;
          foe.hp -= 45;
        }
      });
    } else {
      // Rapid Acorn Volley
      best.atkCooldown = 0.01;
      best.rageTimer = Math.max(best.rageTimer, 1.8);
      addFloatingText(best.x, best.y - 0.04, '연속 사격!', '#80d8ff', 13);
      window.sfx.slingshot();
    }
    return true;
  }

  // Smart Clash Royale x Squid Game Opponent AI
  function updateOpponentAI(dt) {
    if (state.mode === 'local2p') return;
    state.aiTimer -= dt;
    state.aiEmoteCooldown -= dt;
    if (state.aiTimer > 0) return;

    const reaction =
      state.aiDiff === 'champion' ? 0.55 : state.aiDiff === 'pro' ? 0.88 : 1.35;
    state.aiTimer = reaction + Math.random() * 0.45;

    // Evaluate threats & elixir
    const blueUnits = state.units.filter((u) => u.team === 'blue');
    const redUnits = state.units.filter((u) => u.team === 'red');

    // Find most dangerous incoming Blue unit
    let topThreat = null;
    let minThreatY = 999;
    for (const u of blueUnits) {
      if (u.y < minThreatY) {
        minThreatY = u.y;
        topThreat = u;
      }
    }

    const handCards = state.redHand.map((id, idx) => ({ card: window.CARD_BY_ID[id], idx }));
    const affordable = handCards.filter((item) => item.card && item.card.cost <= state.redElixir);
    if (affordable.length === 0) return;

    // 1. Urgent Defense or RPS Counter Play!
    if (topThreat && topThreat.y < 0.56) {
      // Look for RPS counter card in hand
      const desiredRps =
        topThreat.rps === 'scissors'
          ? 'rock'
          : topThreat.rps === 'rock'
          ? 'paper'
          : 'scissors';

      // Maybe use dustlog spell if threat is near left/right chalk edge!
      const dustItem = affordable.find((i) => i.card.id === 'dustlog');
      if (dustItem && (topThreat.x < 0.27 || topThreat.x > 0.73 || topThreat.y < 0.28)) {
        playCard('red', dustItem.idx, topThreat.x, topThreat.y);
        return;
      }

      const counterItem =
        affordable.find((i) => i.card.type === 'unit' && i.card.rps === desiredRps) ||
        affordable.find((i) => i.card.type === 'unit');

      if (counterItem) {
        const dropY = Math.max(0.18, topThreat.y - (counterItem.card.range > 0.12 ? 0.14 : 0.06));
        const dropX = Math.max(0.18, Math.min(0.82, topThreat.x + (Math.random() - 0.5) * 0.06));
        playCard('red', counterItem.idx, dropX, dropY);
        return;
      }
    }

    // 2. Inning Mode Defense Hold vs Offense Push
    if (state.mode === 'inning' && state.inningHalf === 1) {
      // AI is pure defender: keep 2-3 guards around 세모통 and 중앙 목 unless elixir >= 7.5
      if (state.redElixir < 7.2 && redUnits.length >= 2) return;
      const unitChoice = affordable.find((i) => i.card.type === 'unit');
      if (unitChoice) {
        const spots = [
          { x: 0.50, y: 0.26 },
          { x: 0.50, y: 0.42 },
          { x: 0.34, y: 0.35 },
          { x: 0.66, y: 0.35 }
        ];
        const sp = spots[Math.floor(Math.random() * spots.length)];
        playCard('red', unitChoice.idx, sp.x, sp.y);
      }
      return;
    }

    // 3. Proactive Clash Royale Push Building (Wait for 6.5+ Elixir to build combo or sneaky flank!)
    const elixirThreshold = state.elixirRate >= 2 ? 5.2 : 6.8;
    if (state.redElixir >= elixirThreshold) {
      // Check if we already have a tank advancing to support with ranged or rage
      const activeTank = redUnits.find((u) => u.rps === 'rock' && u.hp > 250);
      if (activeTank) {
        const rageItem = affordable.find((i) => i.card.id === 'peanutrage');
        if (rageItem && activeTank.y > 0.45) {
          playCard('red', rageItem.idx, activeTank.x, activeTank.y);
          return;
        }
        const support = affordable.find((i) => i.card.rps === 'paper' || i.card.rps === 'scissors');
        if (support) {
          const sy = state.mode === 'inning' ? activeTank.y + 0.06 : activeTank.y - 0.06;
          playCard('red', support.idx, activeTank.x, sy);
          return;
        }
      }

      // Launch either heavy center push or speedy flank river-jump runner!
      const flanker = affordable.find((i) => i.card.preferFlank);
      const heavy = affordable.find((i) => i.card.rps === 'rock');

      if (flanker && Math.random() < 0.52) {
        const sideX = Math.random() < 0.5 ? 0.19 : 0.81;
        const startY = state.mode === 'inning' ? 0.82 : 0.36;
        playCard('red', flanker.idx, sideX, startY);
      } else if (heavy) {
        const startY = state.mode === 'inning' ? 0.78 : 0.28;
        playCard('red', heavy.idx, 0.50 + (Math.random() - 0.5) * 0.1, startY);
      } else {
        const anyUnit = affordable.find((i) => i.card.type === 'unit');
        if (anyUnit) {
          const startY = state.mode === 'inning' ? 0.8 : 0.32;
          playCard('red', anyUnit.idx, 0.25 + Math.random() * 0.5, startY);
        }
      }
    }
  }

  // Trigger Attack Hit between attacker and target (Unit or GoalPost)
  function performAttack(u, target, isGoalTarget) {
    u.atkCooldown = u.atkInterval / (u.rageTimer > 0 ? 1.42 : u.isIron ? 1.18 : 1.0);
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
        targetRef: isGoalTarget ? null : target,
        isGoalTarget,
        goalTeam: isGoalTarget ? target.team : null,
        speed: 0.58,
        dmg: u.dmg,
        knockPower: u.knockPower,
        slowDur: u.slowDur,
        splashRadius: u.splashRadius
      });
      return;
    }

    if (isGoalTarget) {
      // Touchdown / Goalie Strike! Runners get 1.65x Goal Strike bonus inside 2m circle!
      const goalBonus = u.rps === 'scissors' || u.targetMode === 'goal_only' ? 1.65 : 1.15;
      const dealt = u.dmg * goalBonus;
      target.hp -= dealt;
      target.hitTimer = 0.25;
      window.sfx.punch(false);
      spawnDustBurst(target.x, target.y, 7, 'rgba(255, 215, 64, 0.8)', 0.12);
      addFloatingText(target.x, target.y - 0.04, `-${Math.round(dealt)}`, '#ffd54f', 13);
      checkGoalScored(target);
    } else {
      applyUnitDamage(u.team, u.rps, u.dmg, u.knockPower, u.x, u.y, target, 0);
    }
  }

  function applyUnitDamage(atkTeam, atkRps, baseDmg, knockPower, srcX, srcY, victim, slowDur) {
    const mult = window.getRpsAdvantage(atkRps, victim.rps);
    const isCrit = mult > 1.5;
    const finalDmg = baseDmg * mult;
    victim.hp -= finalDmg;

    if (slowDur > 0) {
      victim.slowTimer = Math.max(victim.slowTimer, slowDur * (isCrit ? 1.4 : 1.0));
    }

    // Knockback Physics (Rock CRITICAL punches send enemies flying sideways toward chalk lines!)
    const dx = victim.x - srcX;
    const dy = victim.y - srcY;
    const dist = Math.max(0.001, Math.hypot(dx, dy));
    const critKnockBoost = isCrit ? 2.1 : 1.0;
    const ironResist = victim.isIron ? 0.65 : 1.0;
    const impulse = (knockPower * critKnockBoost * ironResist) / Math.sqrt(victim.mass);

    // Bias horizontal knockback outward so smart positioning causes Squid Game LINE OUT!
    const lateralBias = victim.x >= 0.5 ? 0.35 : -0.35;
    victim.kx += (dx / dist + lateralBias) * impulse;
    victim.ky += (dy / dist) * impulse * 0.75;
    victim.knockTimer = Math.max(victim.knockTimer, isCrit ? 0.48 : 0.22);
    victim.knockByTeam = atkTeam;

    window.sfx.punch(isCrit);

    if (isCrit) {
      spawnDustBurst(victim.x, victim.y, 14, 'rgba(232, 204, 162, 0.92)', 0.17);
      addFloatingText(victim.x, victim.y - 0.045, 'CRITICAL!', '#ff5722', 17);
      state.shakeTimer = Math.max(state.shakeTimer, 0.14);
    } else {
      spawnDustBurst(victim.x, victim.y, 5);
    }
  }

  function checkGoalScored(goalObj) {
    if (goalObj.hp > 0 || state.goalFreezeTimer > 0) return;

    const scorerIsBlue =
      state.mode === 'inning'
        ? state.inningHalf === 1
        : goalObj.team === 'red';

    if (scorerIsBlue) state.blueScore++;
    else state.redScore++;

    window.sfx.goal();
    spawnGoalConfetti();
    state.shakeTimer = 0.38;
    state.goalFreezeTimer = 1.35;

    if (scorerIsBlue) {
      showBanner('GOAL!', '만세통 돌파 성공! +1골 👑', '#ffca28', 2100);
      if (state.aiEmoteCooldown <= 0 && state.mode !== 'local2p') {
        state.aiEmoteCooldown = 7;
        setTimeout(() => spawnEmoteToast('으악! 만세통 뚫렸다!! 😱', false), 550);
      }
    } else {
      showBanner('실점! GOAL', '상대가 문지기를 돌파했습니다!', '#ff6e63', 2100);
      if (state.aiEmoteCooldown <= 0 && state.mode !== 'local2p') {
        state.aiEmoteCooldown = 7;
        setTimeout(() => spawnEmoteToast('만세~! 땅콩 골이다! 😆', false), 550);
      }
    }

    updateScoreHUD();

    // Instant Victory Check: 3-Crown / 3-Goal KO OR Overtime Golden Goal!
    if (state.overtime || (state.mode !== 'inning' && (state.blueScore >= 3 || state.redScore >= 3))) {
      setTimeout(() => finishMatch(), 1150);
      return;
    }

    // Reset Goalie for Next Kickoff Round & Push back nearby units
    goalObj.maxHp = Math.round(goalObj.maxHp * 1.12);
    goalObj.hp = goalObj.maxHp;
    state.units = state.units.filter((u) => Math.hypot(u.x - goalObj.x, u.y - goalObj.y) > 0.22);
  }

  // Main 60 FPS Simulation Step
  function updateSimulation(dt) {
    if (!state.running || state.paused) return;
    state.timeSec += dt;

    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - dt);
    if (state.goalFreezeTimer > 0) {
      state.goalFreezeTimer = Math.max(0, state.goalFreezeTimer - dt);
    }

    // 1. Match Clock & Clash Royale Elixir Escalation (1x -> 2x Fever -> 3x Overtime)
    state.matchLeft -= dt;
    if (!state.overtime && !state.feverAnnounced && state.matchLeft <= 40 && state.mode !== 'inning') {
      state.feverAnnounced = true;
      state.elixirRate = 2;
      window.sfx.fever();
      showBanner('⚡2x ELIXIR!', '피버 타임! 엘릭서 충전 속도 2배!', '#f48fb1', 1800);
    }

    if (state.matchLeft <= 0) {
      if (state.mode === 'inning' && state.inningHalf === 1) {
        // Halftime Role Swap: Offense -> Defense!
        state.inningHalf = 2;
        state.matchLeft = 60;
        state.units = [];
        state.projectiles = [];
        state.blueElixir = 6;
        state.redElixir = 6;
        state.goals.red.hp = 1100;
        window.sfx.whistle(true);
        showBanner('공수 교대!', '후반전: 이제 [수비편]으로 상통을 지키세요!', '#80d8ff', 2400);
        updateTopRolePlaque();
        return;
      }

      if (!state.overtime && state.blueScore === state.redScore) {
        // Clash Royale Sudden Death Overtime!
        state.overtime = true;
        state.matchLeft = 60;
        state.elixirRate = 3;
        window.sfx.fever();
        showBanner('SUDDEN DEATH!', '서든데스 연장전 (3x 엘릭서 · 먼저 골 넣으면 승리!)', '#ff80ab', 2400);
      } else {
        finishMatch();
        return;
      }
    }

    // 2. Real-time Elixir Regeneration (Base: 1 elixir per 1.55s * elixirRate)
    const baseRegen = (1 / 1.55) * state.elixirRate;
    const blueBoost = state.mode === 'inning' && state.inningHalf === 1 ? 1.2 : 1.0;
    const redBoost = state.mode === 'inning' && state.inningHalf === 2 ? 1.2 : 1.0;
    state.blueElixir = Math.min(10, state.blueElixir + baseRegen * blueBoost * dt);
    state.redElixir = Math.min(10, state.redElixir + baseRegen * redBoost * dt);

    // 3. Opponent AI Tick
    updateOpponentAI(dt);

    // 4. Spell Zones Update
    for (let i = state.spellZones.length - 1; i >= 0; i--) {
      const sz = state.spellZones[i];
      sz.life -= dt;
      if (sz.kind === 'rage') {
        state.units.forEach((u) => {
          if (u.team === sz.team && Math.hypot(u.x - sz.x, u.y - sz.y) <= sz.r) {
            u.rageTimer = Math.max(u.rageTimer, 0.5);
          }
        });
      }
      if (sz.life <= 0) state.spellZones.splice(i, 1);
    }

    // 5. Units Movement, River Jump (강 건너기 -> 철인), Combat & Squid Game LINE OUT!
    if (state.goals.red.hitTimer > 0) state.goals.red.hitTimer -= dt;
    if (state.goals.blue.hitTimer > 0) state.goals.blue.hitTimer -= dt;

    for (let i = state.units.length - 1; i >= 0; i--) {
      const u = state.units[i];

      if (u.routeAlpha > 0) u.routeAlpha = Math.max(0, u.routeAlpha - dt);
      if (u.dashCooldown > 0) u.dashCooldown = Math.max(0, u.dashCooldown - dt);
      if (u.slowTimer > 0) u.slowTimer = Math.max(0, u.slowTimer - dt);
      if (u.rageTimer > 0) u.rageTimer = Math.max(0, u.rageTimer - dt);
      if (u.atkAnim > 0) u.atkAnim = Math.max(0, u.atkAnim - dt * 3.8);

      if (u.jumpTimer > 0) {
        u.jumpTimer = Math.max(0, u.jumpTimer - dt);
        u.jumpArc = Math.sin((u.jumpTimer / 0.34) * Math.PI);
      } else {
        u.jumpArc = 0;
      }

      if (u.spawnDelay > 0) {
        u.spawnDelay = Math.max(0, u.spawnDelay - dt);
        continue;
      }

      // Apply Knockback velocity & damping
      if (u.knockTimer > 0) {
        u.knockTimer = Math.max(0, u.knockTimer - dt);
        u.x += u.kx * dt * 5.2;
        u.y += u.ky * dt * 5.2;
        u.kx *= Math.pow(0.08, dt);
        u.ky *= Math.pow(0.08, dt);

        // Check Authentic Squid Game LINE OUT (선 밖 아웃!) while knocked!
        const margin = u.outerSafe ? 0.055 : 0.016;
        if (!window.isInsideChalkCourt(u.x, u.y, margin)) {
          window.sfx.lineOut();
          spawnDustBurst(u.x, u.y, 16, 'rgba(255, 110, 90, 0.9)', 0.19);
          const scorerTeam = u.knockByTeam || (u.team === 'blue' ? 'red' : 'blue');
          if (scorerTeam === 'blue') {
            state.blueElixir = Math.min(10, state.blueElixir + 1.0);
            state.blueLineOuts++;
            addFloatingText(u.x, u.y - 0.03, '선 밖 아웃! +1💧', '#69f0ae', 15);
            // In Inning Defense half, every 3 LINE OUTs scores +1 Defense Counter Point!
            if (state.mode === 'inning' && state.inningHalf === 2 && state.blueLineOuts % 3 === 0) {
              state.blueScore++;
              updateScoreHUD();
              showBanner('수비 역습 +1점!', '3연속 라인 아웃 수비 보너스!', '#69f0ae', 1650);
            }
          } else {
            state.redElixir = Math.min(10, state.redElixir + 1.0);
            state.redLineOuts++;
            addFloatingText(u.x, u.y - 0.03, '선 밖 아웃!', '#ff5252', 15);
          }
          state.units.splice(i, 1);
          continue;
        }
      }

      if (u.hp <= 0) {
        spawnDustBurst(u.x, u.y, 12);
        state.units.splice(i, 1);
        continue;
      }

      // Target Acquisition (Enemy Unit within sight vs Enemy GoalPost)
      const targetGoal =
        state.mode === 'inning'
          ? state.goals.red
          : u.team === 'blue'
          ? state.goals.red
          : state.goals.blue;

      let chosenTarget = null;
      let isGoalTarget = false;

      if (u.targetMode !== 'goal_only') {
        const aggroRadius = Math.max(0.18, u.range + 0.06);
        let bestScore = 999;
        for (const foe of state.units) {
          if (foe.team === u.team || foe.hp <= 0) continue;
          const d = Math.hypot(foe.x - u.x, foe.y - u.y);
          if (d <= aggroRadius) {
            // Slight preference for RPS-advantaged targets!
            const adv = window.getRpsAdvantage(u.rps, foe.rps);
            const score = d - (adv > 1.5 ? 0.035 : 0);
            if (score < bestScore) {
              bestScore = score;
              chosenTarget = foe;
            }
          }
        }
      }

      // Check if enemy Goal is within range or if no unit blocks
      const isDefenderInInning =
        state.mode === 'inning' &&
        ((state.inningHalf === 1 && u.team === 'red') ||
          (state.inningHalf === 2 && u.team === 'blue'));

      const goalDist = Math.hypot(targetGoal.x - u.x, targetGoal.y - u.y);
      if (!isDefenderInInning && (!chosenTarget || goalDist <= u.range + 0.045)) {
        if (!chosenTarget || u.targetMode === 'goal_only' || goalDist < 0.085) {
          chosenTarget = targetGoal;
          isGoalTarget = true;
        }
      }

      u.atkCooldown = Math.max(0, u.atkCooldown - dt);

      // Attack if in range!
      if (chosenTarget) {
        const dToTarget = Math.hypot(chosenTarget.x - u.x, chosenTarget.y - u.y);
        const hitReach = u.range + (isGoalTarget ? 0.048 : chosenTarget.radius * 0.7);
        if (dToTarget <= hitReach) {
          u.vx = 0;
          u.vy = 0;
          if (u.atkCooldown <= 0 && state.goalFreezeTimer <= 0) {
            performAttack(u, chosenTarget, isGoalTarget);
          }
          continue;
        }
      }

      // Move toward engaged enemy OR along Squid Court lane waypoints!
      let destX = u.x;
      let destY = u.y;
      if (chosenTarget && !isGoalTarget) {
        destX = chosenTarget.x;
        destY = chosenTarget.y;
      } else if (u.waypoints && u.wpIdx < u.waypoints.length) {
        const wp = u.waypoints[u.wpIdx];
        destX = wp.x;
        destY = wp.y;
        const wpDist = Math.hypot(destX - u.x, destY - u.y);
        if (wpDist < 0.036) {
          if (wp.riverJump && !u.isIron) {
            // Authentic 오징어 땅콩 강 건너기 -> 철인 변신!
            u.isIron = true;
            u.jumpTimer = 0.34;
            window.sfx.ironJump();
            spawnDustBurst(u.x, u.y, 11, 'rgba(255, 224, 102, 0.9)', 0.15);
            addFloatingText(u.x, u.y - 0.045, '강 건너기! ⚡철인!', '#ffea00', 14);
          }
          if (!wp.patrol && u.wpIdx < u.waypoints.length - 1) {
            u.wpIdx++;
          }
        }
      }

      const mdx = destX - u.x;
      const mdy = destY - u.y;
      const mdist = Math.hypot(mdx, mdy);
      if (mdist > 0.006) {
        let spd = u.speed;
        if (u.isIron) spd *= 1.35;
        if (u.rageTimer > 0) spd *= 1.35;
        if (u.slowTimer > 0) spd *= 0.54;
        u.vx = (mdx / mdist) * spd;
        u.vy = (mdy / mdist) * spd;
        u.x += u.vx * dt;
        u.y += u.vy * dt;
      } else {
        u.vx = 0;
        u.vy = 0;
      }
    }

    // Soft Unit-to-Unit Collision Separation (keeps formations crisp, prevents stacking)
    for (let i = 0; i < state.units.length; i++) {
      for (let j = i + 1; j < state.units.length; j++) {
        const a = state.units[i];
        const b = state.units[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const minDist = (a.radius + b.radius) * 0.78;
        if (dist > 0.0001 && dist < minDist) {
          const push = (minDist - dist) * 0.35;
          const nx = dx / dist;
          const ny = dy / dist;
          const totalMass = a.mass + b.mass;
          a.x -= nx * push * (b.mass / totalMass);
          a.y -= ny * push * (b.mass / totalMass);
          b.x += nx * push * (a.mass / totalMass);
          b.y += ny * push * (a.mass / totalMass);
        }
      }
    }

    // 6. Projectiles Update (Acorn Slingshot & Splash King-Marble)
    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const p = state.projectiles[i];
      if (p.targetRef && p.targetRef.hp > 0) {
        p.tx = p.targetRef.x;
        p.ty = p.targetRef.y;
      }
      const dx = p.tx - p.x;
      const dy = p.ty - p.y;
      const dist = Math.hypot(dx, dy);
      const step = p.speed * dt;
      if (dist <= step + 0.015) {
        if (p.isGoalTarget) {
          const gObj = state.goals[p.goalTeam];
          if (gObj) {
            gObj.hp -= p.dmg * 0.9;
            gObj.hitTimer = 0.2;
            spawnDustBurst(p.tx, p.ty, 5);
            checkGoalScored(gObj);
          }
        } else if (p.splashRadius > 0) {
          // King-Marble Splash Hit!
          spawnDustBurst(p.tx, p.ty, 12, 'rgba(128, 216, 255, 0.85)', 0.16);
          state.units.forEach((u) => {
            if (u.team !== p.team && Math.hypot(u.x - p.tx, u.y - p.ty) <= p.splashRadius + u.radius) {
              applyUnitDamage(p.team, p.rps, p.dmg, p.knockPower, p.tx, p.ty, u, p.slowDur);
            }
          });
        } else if (p.targetRef && p.targetRef.hp > 0) {
          applyUnitDamage(p.team, p.rps, p.dmg, p.knockPower, p.x, p.y, p.targetRef, p.slowDur);
        }
        state.projectiles.splice(i, 1);
      } else {
        p.x += (dx / dist) * step;
        p.y += (dy / dist) * step;
      }
    }

    // 7. Particles, Confetti & Floating Texts Update
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.r += dt * 10;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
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

    syncLiveHUD();
  }

  // Render Frame onto Arena Canvas
  function renderArena() {
    if (!bakedCourt) resizeCanvas();
    const w = canvas.width;
    const h = canvas.height;
    ctx.save();

    // Screen Shake on CRITICAL / GOAL!
    if (state.shakeTimer > 0) {
      const mag = state.shakeTimer * 18 * dpr;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    // 1. Baked Korean Dirt Court + White Chalk Lines + Glowing Red Triangles
    if (bakedCourt) {
      ctx.drawImage(bakedCourt, 0, 0, w, h);
    }

    // 2. Active Spell Zones (Rage Aura / Dust Wave)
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

    // 3. Deployment Zone Preview & Curved Tactical Chalk Route Arrow (like Reference Images 1 & 2!)
    const activeSlot = state.pointer.dragging ? state.pointer.slotIdx : state.selectedSlot;
    if (state.running && activeSlot !== null) {
      const cardId = state.blueHand[activeSlot];
      const card = window.CARD_BY_ID[cardId];
      if (card) {
        const bounds = getDeployBounds('blue', card);
        ctx.save();
        // Clash Royale translucent valid deployment zone highlight
        ctx.fillStyle = 'rgba(255, 224, 102, 0.09)';
        ctx.strokeStyle = 'rgba(255, 215, 64, 0.55)';
        ctx.lineWidth = 2 * dpr;
        ctx.setLineDash([7 * dpr, 5 * dpr]);
        ctx.fillRect(
          bounds.minX * w,
          bounds.minY * h,
          (bounds.maxX - bounds.minX) * w,
          (bounds.maxY - bounds.minY) * h
        );
        ctx.strokeRect(
          bounds.minX * w,
          bounds.minY * h,
          (bounds.maxX - bounds.minX) * w,
          (bounds.maxY - bounds.minY) * h
        );
        ctx.restore();

        if (state.pointer.onCourt) {
          const p = clampToDeployBounds(state.pointer.nx, state.pointer.ny, 'blue', card);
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
          } else {
            const wps = buildLaneWaypoints(p.x, p.y, true, card);
            drawChalkRouteArrow(ctx, w, h, p.x, p.y, wps, 0.92, true);

            // Clash Royale Aggro & RPS Matchup Sight Lines!
            for (const foe of state.units) {
              if (foe.team === 'blue') continue;
              const d = Math.hypot(foe.x - p.x, foe.y - p.y);
              if (d < 0.26) {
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
                const tag = adv > 1.5 ? '★상성 유리!' : adv < 0.9 ? '⚠카운터 주의' : '!';
                ctx.fillText(tag, foe.x * w, foe.y * h - 28 * dpr);
                ctx.restore();
              }
            }
          }
        }
      }
    }

    // 4. Subtle Chalk Tactical Route Arrows for freshly deployed units (Exact visual from Image 1 & 2!)
    for (const u of state.units) {
      if (u.routeAlpha > 0 && u.waypoints && u.waypoints.length > 0 && !u.waypoints[0].patrol) {
        drawChalkRouteArrow(
          ctx,
          w,
          h,
          u.x,
          u.y,
          u.waypoints.slice(u.wpIdx),
          Math.min(0.55, u.routeAlpha * 0.25),
          u.team === 'blue'
        );
      }
    }

    // 5. Goalie Guardians (상통 & 문)
    window.drawGoalPost(ctx, w, h, state.goals.red, state.timeSec);
    if (state.mode !== 'inning') {
      window.drawGoalPost(ctx, w, h, state.goals.blue, state.timeSec);
    }

    // 6. Depth-sorted Units (Y-sorted for natural 2.5D perspective)
    const sortedUnits = state.units.slice().sort((a, b) => a.y - b.y);
    for (const u of sortedUnits) {
      window.drawUnitSprite(ctx, w, h, u, state.timeSec);
    }

    // 7. Projectiles (Slingshot Acorns & Glowing King-Marbles)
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

    // 8. Dirt Dust Clouds (Billowing comic smoke puffs like Image 2!)
    for (const pt of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x * w, pt.y * h, pt.r * dpr, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 9. GOAL Confetti Ribbons
    for (const cf of state.confetti) {
      ctx.save();
      ctx.translate(cf.x * w, cf.y * h);
      ctx.rotate(cf.rot);
      ctx.fillStyle = cf.color;
      ctx.fillRect((-cf.w / 2) * dpr, (-cf.h / 2) * dpr, cf.w * dpr, cf.h * dpr);
      ctx.restore();
    }

    // 10. Comic Pop Floating Texts (CRITICAL!, 선 밖 아웃!, 강 건너기! 철인!)
    for (const ft of state.floatingTexts) {
      const alpha = Math.min(1, ft.life / 0.35);
      const popScale = ft.life > ft.maxLife - 0.14 ? 1.22 : 1.0;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(ft.x * w, ft.y * h);
      ctx.scale(popScale, popScale);
      ctx.font = `900 ${Math.round(ft.size * dpr)}px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 3.8 * dpr;
      ctx.strokeStyle = '#1d0f05';
      ctx.strokeText(ft.text, 0, 0);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, 0, 0);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawChalkRouteArrow(ctx, w, h, startX, startY, waypoints, alpha, isBlue) {
    if (!waypoints || waypoints.length === 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = isBlue ? '#fff7d6' : '#ffb8b0';
    ctx.lineWidth = 2.6 * dpr;
    ctx.setLineDash([7 * dpr, 5 * dpr]);
    ctx.lineCap = 'round';

    const pts = [{ x: startX * w, y: startY * h }].concat(
      waypoints.map((wp) => ({ x: wp.x * w, y: wp.y * h }))
    );

    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      const midX = (prev.x + curr.x) / 2;
      const midY = (prev.y + curr.y) / 2;
      ctx.quadraticCurveTo(prev.x, prev.y, midX, midY);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last.x, last.y);
    ctx.stroke();

    // Arrowhead at destination
    if (pts.length >= 2) {
      const prev = pts[pts.length - 2];
      const ang = Math.atan2(last.y - prev.y, last.x - prev.x);
      const ah = 9 * dpr;
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(last.x - Math.cos(ang - 0.45) * ah, last.y - Math.sin(ang - 0.45) * ah);
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(last.x - Math.cos(ang + 0.45) * ah, last.y - Math.sin(ang + 0.45) * ah);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Sync Bottom Hand Cards & Next Card UI
  function renderHandUI() {
    handContainer.innerHTML = '';
    state.blueHand.forEach((cardId, idx) => {
      const card = window.CARD_BY_ID[cardId];
      if (!card) return;
      const affordable = state.blueElixir >= card.cost;
      const cardEl = document.createElement('div');
      cardEl.className = `hand-card ${state.selectedSlot === idx ? 'selected' : ''} ${
        !affordable ? 'locked' : ''
      }`;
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

      // Pointer Down supports BOTH tap-to-select AND smooth Clash Royale drag-onto-arena!
      cardEl.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        window.sfx.cardSelect();
        state.selectedSlot = state.selectedSlot === idx ? null : idx;
        state.pointer.dragging = true;
        state.pointer.slotIdx = idx;
        state.pointer.onCourt = false;

        dragGhostEl.innerHTML = `<div style="width:44px;height:44px">${window.getCardSVG(
          card.id
        )}</div><span style="font-size:10px;font-weight:900;color:#231409">${card.name}</span>`;
        renderHandUI();
      });

      handContainer.appendChild(cardEl);
    });

    // Next Card Preview (bottom-left just like Clash Royale & Reference Image 2!)
    const nextId = state.blueQueue[0];
    const nextCard = window.CARD_BY_ID[nextId];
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
      const ok = state.redElixir >= c.cost;
      const btn = document.createElement('button');
      btn.className = `p2-btn ${state.p2SelectedSlot === idx ? 'selected' : ''} ${!ok ? 'locked' : ''}`;
      btn.textContent = `${c.cost}💧 ${c.name}(${c.rpsKor})`;
      btn.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        state.p2SelectedSlot = idx;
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
    if (state.mode === 'inning') {
      topRoleNameEl.textContent =
        state.inningHalf === 1 ? '플레이어 (공격편)' : '플레이어 (수비편)';
    } else if (state.mode === 'local2p') {
      topRoleNameEl.textContent = '1P 황금팀 vs 2P 홍팀';
    } else {
      topRoleNameEl.textContent = '플레이어 (1:1 클래시)';
    }
    trophyValEl.textContent = state.trophies;
  }

  function syncLiveHUD() {
    // Elixir Bar & Card Lock states
    const whole = Math.floor(state.blueElixir);
    elixirOrbValEl.textContent = whole;
    elixirFillEl.style.width = `${(state.blueElixir / 10) * 100}%`;

    const cardNodes = handContainer.querySelectorAll('.hand-card');
    cardNodes.forEach((node, idx) => {
      const cid = state.blueHand[idx];
      const c = window.CARD_BY_ID[cid];
      if (!c) return;
      const ok = state.blueElixir >= c.cost;
      node.classList.toggle('locked', !ok);
      const fillBar = node.querySelector('.card-elixir-fill');
      if (fillBar) {
        fillBar.style.height = ok ? '0%' : `${Math.min(100, (state.blueElixir / c.cost) * 100)}%`;
      }
    });

    if (state.mode === 'local2p') {
      p2ElixirEl.textContent = `2P 💧${Math.floor(state.redElixir)}`;
      const p2Btns = p2CardsEl.querySelectorAll('.p2-btn');
      p2Btns.forEach((b, idx) => {
        const c = window.CARD_BY_ID[state.redHand[idx]];
        if (c) b.classList.toggle('locked', state.redElixir < c.cost);
      });
    }

    // Timer & Fever Badge
    const sec = Math.max(0, Math.ceil(state.matchLeft));
    const m = Math.floor(sec / 60);
    const s = String(sec % 60).padStart(2, '0');
    timerValEl.textContent = `${m}:${s}`;
    timerLabelEl.textContent = state.overtime
      ? '서든데스:'
      : state.mode === 'inning'
      ? state.inningHalf === 1
        ? '전반(공격):'
        : '후반(수비):'
      : '남은 시간:';

    const isFever = state.elixirRate >= 2;
    timerPlaqueEl.classList.toggle('fever', isFever);
    elixirBadgeEl.classList.toggle('x2', isFever);
    elixirBadgeEl.textContent =
      state.elixirRate === 3
        ? '🧪 3x 서든데스'
        : state.elixirRate === 2
        ? '🧪 2x 피버타임'
        : state.mode === 'inning'
        ? state.inningHalf === 1
          ? '🧪 공격편'
          : '🧪 수비편'
        : '🧪 1x 엘릭서';
  }

  // Global Pointer Handlers for Drag-and-Drop & Tap-to-Deploy on Arena Canvas
  function getCanvasNormCoords(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    const nx = (clientX - r.left) / Math.max(1, r.width);
    const ny = (clientY - r.top) / Math.max(1, r.height);
    const inside = nx >= 0 && nx <= 1 && ny >= 0 && ny <= 1;
    return { nx, ny, inside };
  }

  window.addEventListener('pointermove', (e) => {
    if (!state.pointer.dragging) return;
    const { nx, ny, inside } = getCanvasNormCoords(e.clientX, e.clientY);
    state.pointer.nx = nx;
    state.pointer.ny = ny;
    state.pointer.onCourt = inside;

    if (inside) {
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

    const { nx, ny, inside } = getCanvasNormCoords(e.clientX, e.clientY);
    if (inside && slotIdx !== null) {
      const ok = playCard('blue', slotIdx, nx, ny);
      if (!ok) {
        addFloatingText(nx, ny, '엘릭서 부족!', '#ff80fc', 13);
      }
    }
  });

  // Direct Tap on Arena Canvas (either deploy selected card, P2 upper-half deploy, or trigger Active Sports Skill!)
  canvas.addEventListener('pointerdown', (e) => {
    if (!state.running) return;
    emotePopover.classList.remove('open');
    const { nx, ny } = getCanvasNormCoords(e.clientX, e.clientY);

    // Local 2P Top Half Touch -> Deploy Red Team!
    if (state.mode === 'local2p' && ny < 0.49 && state.selectedSlot === null) {
      playCard('red', state.p2SelectedSlot, nx, ny);
      return;
    }

    if (state.selectedSlot !== null) {
      const ok = playCard('blue', state.selectedSlot, nx, ny);
      if (!ok) {
        addFloatingText(nx, ny, '엘릭서 부족!', '#ff80fc', 13);
      }
      return;
    }

    // Otherwise check if tapping an active Blue unit for Sports Dash/Shove Skill!
    tryTriggerUnitActiveSkill(nx, ny);
  });

  // Start / Restart Match
  function startMatch() {
    window.sfx.init();
    lobbyModal.classList.add('hidden');
    resultModal.classList.add('hidden');

    state.running = true;
    state.paused = false;
    state.overtime = false;
    state.feverAnnounced = false;
    state.inningHalf = 1;
    state.elixirRate = 1;
    state.matchLeft = state.mode === 'inning' ? 60 : 120;
    state.blueScore = 0;
    state.redScore = 0;
    state.blueLineOuts = 0;
    state.redLineOuts = 0;
    state.blueElixir = 5.5;
    state.redElixir = 5.5;
    state.selectedSlot = null;
    state.units = [];
    state.projectiles = [];
    state.particles = [];
    state.confetti = [];
    state.floatingTexts = [];
    state.spellZones = [];
    state.goals.red = { team: 'red', x: 0.50, y: 0.175, hp: 1100, maxHp: 1100, hitTimer: 0 };
    state.goals.blue = { team: 'blue', x: 0.50, y: 0.895, hp: 1100, maxHp: 1100, hitTimer: 0 };

    initDeckForTeam(true);
    initDeckForTeam(false);
    resizeCanvas();
    updateTopRolePlaque();
    updateScoreHUD();
    renderHandUI();
    renderP2Bar();

    window.sfx.whistle(true);
    if (state.mode === 'inning') {
      showBanner('전반전 시작!', '공격편: 상통(2m)을 돌파해 골을 넣으세요!', '#ffca28', 2000);
    } else {
      showBanner('대전 시작!', '가위·바위·보 상성과 강 건너기로 상통을 점령하세요!', '#ffca28', 2000);
    }
  }

  function finishMatch() {
    state.running = false;
    window.sfx.whistle(true);

    const won = state.blueScore > state.redScore;
    const draw = state.blueScore === state.redScore;
    let trophyDelta = 0;
    if (state.mode !== 'local2p') {
      trophyDelta = won ? 30 + state.blueScore * 2 : draw ? 0 : -18;
      state.trophies = Math.max(0, state.trophies + trophyDelta);
    }
    trophyValEl.textContent = state.trophies;

    const resTitle = document.getElementById('res-title');
    const resScore = document.getElementById('res-score');
    const resStats = document.getElementById('res-stats');

    if (state.mode === 'local2p') {
      resTitle.textContent = draw ? '무승부!' : won ? '👑 1P 황금팀 승리!' : '👑 2P 홍팀 승리!';
      resTitle.style.color = won ? '#ffd54f' : '#ff8a80';
    } else {
      resTitle.textContent = draw ? '무승부!' : won ? '🏆 만세! 승리!' : '아쉬운 패배!';
      resTitle.style.color = draw ? '#ffe082' : won ? '#ffd54f' : '#ff8a80';
    }

    const deltaStr =
      state.mode === 'local2p'
        ? '로컬 1:1 친선전'
        : `트로피 ${trophyDelta >= 0 ? '+' + trophyDelta : trophyDelta} (현재 🏆 ${state.trophies})`;

    resScore.textContent = `최종 스코어  ${state.blueScore} : ${state.redScore}`;
    resStats.innerHTML = `
      <div>${deltaStr}</div>
      <div style="margin-top:4px;font-size:12px;color:#f3d6b1">
        선 밖 아웃(LINE OUT) 성공: <strong>${state.blueLineOuts}회</strong> · 상대 아웃 유도: ${state.redLineOuts}회
      </div>
    `;
    resultModal.classList.remove('hidden');
  }

  // Wire Lobby & HUD Interactive Controls
  function setupLobbyAndControls() {
    // Populate 8-card Deck Preview inside Lobby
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
        cardInspect.innerHTML = `<strong>[${c.rpsKor} · ${c.cost}코] ${c.name}</strong> — ${c.desc}`;
      });
      deckStrip.appendChild(item);
    });

    // Mode Buttons
    document.querySelectorAll('.mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.mode-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.mode = btn.dataset.mode;
      });
    });

    // AI Difficulty Pills
    document.querySelectorAll('.diff-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.diff-pill').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        state.aiDiff = pill.dataset.diff;
      });
    });

    document.getElementById('start-battle-btn').addEventListener('click', startMatch);
    document.getElementById('rematch-btn').addEventListener('click', startMatch);
    document.getElementById('back-lobby-btn').addEventListener('click', () => {
      resultModal.classList.add('hidden');
      lobbyModal.classList.remove('hidden');
    });

    menuBtn.addEventListener('click', () => {
      state.running = false;
      lobbyModal.classList.remove('hidden');
    });

    muteBtn.addEventListener('click', () => {
      const m = window.sfx.toggleMute();
      muteBtn.textContent = m ? '🔇' : '🔊';
    });

    // Playground Emotes (Clash Royale Taunt Bubble)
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
          const replies = [
            '흥! 이번엔 내가 막는다! 😤',
            '한발 뛰기 조심해~! 😜',
            '천하장사 출동이다! 💪',
            '선 밟지 마라~! 👀'
          ];
          setTimeout(
            () => spawnEmoteToast(replies[Math.floor(Math.random() * replies.length)], false),
            700
          );
        }
      });
    });
  }

  // Main Animation Loop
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
  requestAnimationFrame(frameLoop);
})();
