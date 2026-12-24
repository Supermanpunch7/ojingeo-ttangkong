// 오징어 땅콩: 클래시 1:1 아레나 - Card Definitions, SVG Portraits & Canvas Court/Character Renderer

window.CARD_CATALOG = [
  {
    id: 'nalssen',
    name: '날쎈',
    rps: 'scissors',
    rpsKor: '가위',
    cost: 3,
    type: 'unit',
    role: '초고속 골 러너',
    desc: '빠른 발로 삼각형 밑 목을 건너 대폭 강해집니다. [보] 상대로 2.2배 크리티컬!',
    hp: 390,
    dmg: 88,
    speed: 0.145,
    range: 0.052,
    atkInterval: 0.72,
    mass: 0.85,
    knockPower: 0.035,
    radius: 0.034,
    targetMode: 'any', // fights blockers in path, rushes goal
    preferFlank: true,
    count: 1
  },
  {
    id: 'cheonha',
    name: '천하장사',
    rps: 'rock',
    rpsKor: '바위',
    cost: 4,
    type: 'unit',
    role: '강펀치 밀치기 탱커',
    desc: '묵직한 어깨로 적을 선 밖으로 밀어내거나 안으로 끌어당겨 아웃! [가위] 카운터!',
    hp: 920,
    dmg: 145,
    speed: 0.078,
    range: 0.062,
    atkInterval: 1.08,
    mass: 1.9,
    knockPower: 0.115,
    radius: 0.045,
    targetMode: 'any',
    preferFlank: false,
    count: 1
  },
  {
    id: 'ttolttoli',
    name: '똘똘이',
    rps: 'paper',
    rpsKor: '보',
    cost: 3,
    type: 'unit',
    role: '원거리 새총 저격',
    desc: '멀리서 도토리 새총을 쏴 적을 둔화·경직시킵니다. [바위] 탱커 천적!',
    hp: 350,
    dmg: 96,
    speed: 0.088,
    range: 0.235,
    atkInterval: 0.95,
    mass: 0.9,
    knockPower: 0.03,
    radius: 0.034,
    projectile: 'acorn',
    slowDur: 1.4,
    targetMode: 'any',
    outerSafe: true,
    count: 1
  },
  {
    id: 'dolsoe',
    name: '멜빵치마',
    rps: 'rock',
    rpsKor: '바위',
    cost: 5,
    type: 'unit',
    role: '만세통 직진 돌격수',
    desc: '싸움은 무시하고 오직 만세통만 보고 직진! 수비 때는 버티는 벽 역할.',
    hp: 1120,
    dmg: 165,
    speed: 0.086,
    range: 0.058,
    atkInterval: 1.18,
    mass: 2.2,
    knockPower: 0.09,
    radius: 0.047,
    targetMode: 'goal_only',
    preferFlank: false,
    count: 1
  },
  {
    id: 'twins',
    name: '고무줄짝',
    rps: 'scissors',
    rpsKor: '가위',
    cost: 2,
    type: 'unit',
    role: '2인 양갈래 속공',
    desc: '가벼운 2코스트 2인조! 동시에 튀어나가 수비 시선을 분산시킵니다.',
    hp: 225,
    dmg: 62,
    speed: 0.152,
    range: 0.048,
    atkInterval: 0.68,
    mass: 0.7,
    knockPower: 0.025,
    radius: 0.029,
    targetMode: 'any',
    preferFlank: true,
    count: 2
  },
  {
    id: 'marble',
    name: '구슬왕',
    rps: 'paper',
    rpsKor: '보',
    cost: 4,
    type: 'unit',
    role: '범위 왕구슬 폭격',
    desc: '터지는 유리 왕구슬을 던져 뭉친 적들에게 범위 피해와 밀치기를 줍니다.',
    hp: 460,
    dmg: 118,
    speed: 0.082,
    range: 0.21,
    atkInterval: 1.22,
    mass: 1.05,
    knockPower: 0.065,
    radius: 0.036,
    projectile: 'marble',
    splashRadius: 0.085,
    targetMode: 'any',
    outerSafe: true,
    count: 1
  },
  {
    id: 'dustlog',
    name: '흙돌풍',
    rps: 'spell',
    rpsKor: '?',
    cost: 2,
    type: 'spell',
    spellKind: 'knock_wave',
    role: '선 넘기기 스펠',
    desc: '흙먼지 회오리로 적을 분필선 너머로 날려 보냅니다. 선을 넘으면 아웃!',
    radius: 0.135,
    dmg: 115,
    knockPower: 0.145
  },
  {
    id: 'peanutrage',
    name: '땅콩물약',
    rps: 'spell',
    rpsKor: '?',
    cost: 2,
    type: 'spell',
    spellKind: 'rage',
    role: '광폭화 가속 물약',
    desc: '범위 내 아군의 이동·공격속도를 +45% 폭발시킵니다! 목 건너기·문 돌파 시 시너지 극대화!',
    radius: 0.155,
    duration: 4.2
  }
];

window.CARD_BY_ID = Object.fromEntries(window.CARD_CATALOG.map((c) => [c.id, c]));

// RPS Multiplier check: scissors > paper > rock > scissors
window.getRpsAdvantage = function (atkRps, defRps) {
  if (!atkRps || !defRps || atkRps === 'spell' || defRps === 'spell') return 1.0;
  if (
    (atkRps === 'scissors' && defRps === 'paper') ||
    (atkRps === 'paper' && defRps === 'rock') ||
    (atkRps === 'rock' && defRps === 'scissors')
  ) {
    return 2.15; // CRITICAL counter!
  }
  if (atkRps === defRps) return 1.0;
  return 0.72; // Disadvantaged
};

// SVG Card Portraits matching the nostalgic Korean storybook aesthetic
window.getCardSVG = function (cardId) {
  switch (cardId) {
    case 'nalssen':
      return `<svg viewBox="0 0 64 64">
        <g stroke="#231409" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="12" y1="48" x2="36" y2="22" stroke="#7f8c8d" stroke-width="3"/>
          <line x1="18" y1="20" x2="40" y2="45" stroke="#95a5a6" stroke-width="3"/>
          <circle cx="13" cy="50" r="5.5" fill="none" stroke="#2c3e50" stroke-width="2.6"/>
          <circle cx="17" cy="18" r="5.5" fill="none" stroke="#2c3e50" stroke-width="2.6"/>
          <circle cx="44" cy="34" r="11" fill="#f3c69f"/>
          <path d="M32 31 C33 19, 55 19, 56 31 Z" fill="#1e824c"/>
          <path d="M44 31 L58 33 L55 28 Z" fill="#16663b"/>
          <circle cx="41" cy="35" r="1.5" fill="#1b0f06" stroke="none"/>
          <circle cx="48" cy="35" r="1.5" fill="#1b0f06" stroke="none"/>
          <path d="M42 40 Q45 43 48 40" fill="none" stroke-width="1.8"/>
          <rect x="37" y="45" width="14" height="12" rx="3" fill="#2980b9"/>
          <text x="41" y="27" font-size="8" fill="#fff" stroke="none" font-weight="900">✂</text>
        </g>
      </svg>`;
    case 'cheonha':
      return `<svg viewBox="0 0 64 64">
        <g stroke="#231409" stroke-width="2.2" stroke-linejoin="round">
          <path d="M18 56 C18 39, 48 39, 48 56 Z" fill="#f5f5f0"/>
          <path d="M27 41 L33 51 L39 41" fill="none" stroke="#1f140c" stroke-width="3"/>
          <rect x="24" y="51" width="18" height="4" fill="#c0392b"/>
          <circle cx="33" cy="27" r="12" fill="#e5a97c"/>
          <path d="M21 23 C23 13, 43 13, 45 23 C41 19, 25 19, 21 23 Z" fill="#1e140c"/>
          <path d="M26 24 L31 26 M40 24 L35 26" stroke="#1b0e05" stroke-width="2.4"/>
          <circle cx="29" cy="28" r="1.5" fill="#1b0e05" stroke="none"/>
          <circle cx="37" cy="28" r="1.5" fill="#1b0e05" stroke="none"/>
          <polygon points="8,38 14,28 24,30 25,41 14,45" fill="#8d8b84"/>
          <circle cx="51" cy="41" r="7" fill="#e5a97c"/>
        </g>
      </svg>`;
    case 'ttolttoli':
      return `<svg viewBox="0 0 64 64">
        <g stroke="#231409" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">
          <rect x="22" y="41" width="20" height="16" rx="4" fill="#1f64b0"/>
          <circle cx="32" cy="27" r="12" fill="#f4c9a4"/>
          <path d="M20 25 C20 13, 44 13, 44 25 C38 20, 26 20, 20 25 Z" fill="#3a2312"/>
          <circle cx="27.5" cy="28" r="4.3" fill="rgba(255,255,255,0.55)"/>
          <circle cx="36.5" cy="28" r="4.3" fill="rgba(255,255,255,0.55)"/>
          <line x1="31.8" y1="28" x2="32.2" y2="28"/>
          <circle cx="27.5" cy="28" r="1.3" fill="#111" stroke="none"/>
          <circle cx="36.5" cy="28" r="1.3" fill="#111" stroke="none"/>
          <path d="M48 48 L48 36 M48 36 L43 27 M48 36 L53 27" fill="none" stroke="#8c5425" stroke-width="3.2"/>
          <path d="M43 28 Q56 32 53 28" fill="none" stroke="#d35400" stroke-width="1.5"/>
          <path d="M13 38 L13 28 M10 31 L13 25 L16 31" fill="none" stroke="#f4c9a4" stroke-width="2.5"/>
        </g>
      </svg>`;
    case 'dolsoe':
      return `<svg viewBox="0 0 64 64">
        <g stroke="#231409" stroke-width="2.2" stroke-linejoin="round">
          <path d="M14 57 C15 37, 49 37, 50 57 Z" fill="#d9822b"/>
          <rect x="21" y="42" width="22" height="15" rx="2" fill="#34495e"/>
          <line x1="23" y1="39" x2="23" y2="46" stroke="#f39c12" stroke-width="3"/>
          <line x1="41" y1="39" x2="41" y2="46" stroke="#f39c12" stroke-width="3"/>
          <circle cx="32" cy="25" r="13" fill="#e0a375"/>
          <rect x="19" y="17" width="26" height="5" rx="2" fill="#e74c3c"/>
          <circle cx="27" cy="26" r="1.7" fill="#111" stroke="none"/>
          <circle cx="37" cy="26" r="1.7" fill="#111" stroke="none"/>
          <path d="M27 32 L37 32" stroke-width="2.5"/>
        </g>
      </svg>`;
    case 'twins':
      return `<svg viewBox="0 0 64 64">
        <g stroke="#231409" stroke-width="2" stroke-linejoin="round">
          <path d="M10 46 Q32 8 54 46" fill="none" stroke="#e74c3c" stroke-width="2.5" stroke-dasharray="3 2"/>
          <circle cx="22" cy="31" r="9.5" fill="#f5cba7"/>
          <path d="M13 28 C15 19, 29 19, 31 28 Z" fill="#27ae60"/>
          <rect x="16" y="41" width="12" height="13" rx="3" fill="#2ecc71"/>
          <circle cx="43" cy="33" r="9.5" fill="#f5cba7"/>
          <path d="M34 30 C36 21, 50 21, 52 30 Z" fill="#f39c12"/>
          <rect x="37" y="43" width="12" height="12" rx="3" fill="#e67e22"/>
        </g>
      </svg>`;
    case 'marble':
      return `<svg viewBox="0 0 64 64">
        <g stroke="#231409" stroke-width="2.1" stroke-linejoin="round">
          <rect x="24" y="41" width="19" height="15" rx="4" fill="#16a085"/>
          <circle cx="34" cy="27" r="11" fill="#f3c69f"/>
          <path d="M23 24 C25 14, 45 14, 46 24 Z" fill="#2980b9"/>
          <circle cx="17" cy="35" r="10" fill="#4fc3f7" stroke="#0b3c5d" stroke-width="2.3"/>
          <path d="M13 31 Q18 35 15 41" fill="none" stroke="#fff" stroke-width="2.2"/>
          <circle cx="14" cy="31" r="2.2" fill="#fff" stroke="none"/>
        </g>
      </svg>`;
    case 'dustlog':
      return `<svg viewBox="0 0 64 64">
        <g stroke="#231409" stroke-width="2.2" stroke-linejoin="round">
          <circle cx="22" cy="38" r="10" fill="#d5be97" opacity="0.85"/>
          <circle cx="38" cy="36" r="12" fill="#e4cfa9" opacity="0.9"/>
          <circle cx="30" cy="26" r="10" fill="#efe0c2"/>
          <rect x="14" y="38" width="36" height="13" rx="6" fill="#8d5524"/>
          <circle cx="46" cy="44.5" r="5.5" fill="#c68642"/>
          <path d="M12 20 Q32 10 52 22" fill="none" stroke="#c0392b" stroke-width="3" stroke-linecap="round"/>
        </g>
      </svg>`;
    case 'peanutrage':
    default:
      return `<svg viewBox="0 0 64 64">
        <g stroke="#231409" stroke-width="2.2" stroke-linejoin="round">
          <rect x="27" y="9" width="10" height="7" rx="2" fill="#c69c6d"/>
          <path d="M25 16 L39 16 L47 34 C49 46, 42 55, 32 55 C22 55, 15 46, 17 34 Z" fill="#e040fb"/>
          <path d="M21 37 C23 47, 41 47, 43 37 Z" fill="#ff80fc" stroke="none"/>
          <text x="32" y="42" text-anchor="middle" font-size="18" font-weight="900" fill="#fff" stroke="#31063d" stroke-width="1">⚡</text>
        </g>
      </svg>`;
  }
};

// ─────────────────────────────────────────────────────────────
// 정통 오징어 땅콩 판 기하 (0..1 정규 좌표)
//  머리(만세통 원) → 세모통/오징어 몸통(삼각형) → 목(유일하게 좌↔우로 건널 수 있는 좁은 허리) → 수비 권길(네모) → 문(유일한 입구)
//  공격편은 오징어 분필선을 절대 넘을 수 없으며, 목을 좌↔우로 건너면 암행어사로 대폭 강해진다!
// ─────────────────────────────────────────────────────────────
window.COURT_GEO = {
  circle: { x: 0.5, y: 0.215, r: 0.078 }, // r 은 가로폭 기준 (상단 HUD 아래 완전 노출)
  triBaseY: 0.485,
  triLeft: 0.16,
  triRight: 0.84,
  neckLeft: 0.44,
  neckRight: 0.56,
  neckTop: 0.485,
  neckBottom: 0.555,
  sqLeft: 0.2,
  sqRight: 0.8,
  sqTop: 0.555,
  sqBottom: 0.87,
  doorLeft: 0.41,
  doorRight: 0.59,
  waistY: 0.52, // 삼각형 밑 좁은 목 중앙 Y (좌↔우 점프 건너기 구간)
  riverLeft: { x: 0.37, y: 0.52 },
  riverRight: { x: 0.63, y: 0.52 }
};

// 캔버스 세로/가로 비율 (원 판정을 화면 비율에 맞추기 위함). bakeCourtCanvas 에서 갱신.
window.COURT_ASPECT = 1.4;

window.getApexY = function () {
  const g = window.COURT_GEO;
  return g.circle.y + g.circle.r / window.COURT_ASPECT;
};

window.isInCircle = function (x, y, scale = 1) {
  const c = window.COURT_GEO.circle;
  const dx = x - c.x;
  const dy = (y - c.y) * window.COURT_ASPECT;
  const r = c.r * scale;
  return dx * dx + dy * dy <= r * r;
};

// 분필선 안(오징어 안)인지 판정
window.isInsideChalkCourt = function (x, y) {
  const g = window.COURT_GEO;
  if (window.isInCircle(x, y)) return true;
  const apexY = window.getApexY();
  if (y >= apexY && y <= g.triBaseY) {
    const t = (y - apexY) / (g.triBaseY - apexY);
    const halfW = t * (0.5 - g.triLeft);
    if (Math.abs(x - 0.5) <= halfW) return true;
  }
  if (y >= g.neckTop && y <= g.neckBottom && x >= g.neckLeft && x <= g.neckRight) return true;
  if (y >= g.sqTop && y <= g.sqBottom && x >= g.sqLeft && x <= g.sqRight) return true;
  return false;
};

// 오징어 도형 경로 (겹치지 않는 하위 경로들 → evenodd 클립 가능)
window.traceCourtPath = function (ctx, w, h) {
  const g = window.COURT_GEO;
  const apexY = window.getApexY();
  ctx.moveTo(g.circle.x * w + g.circle.r * w, g.circle.y * h);
  ctx.arc(g.circle.x * w, g.circle.y * h, g.circle.r * w, 0, Math.PI * 2);
  ctx.moveTo(0.5 * w, apexY * h);
  ctx.lineTo(g.triRight * w, g.triBaseY * h);
  ctx.lineTo(g.triLeft * w, g.triBaseY * h);
  ctx.closePath();
  ctx.rect(g.neckLeft * w, g.neckTop * h, (g.neckRight - g.neckLeft) * w, (g.neckBottom - g.neckTop) * h);
  ctx.rect(g.sqLeft * w, g.sqTop * h, (g.sqRight - g.sqLeft) * w, (g.sqBottom - g.sqTop) * h);
};

// 흙마당 + 분필 오징어 판 + 붉은 △ 표식을 오프스크린 캔버스에 굽기
window.bakeCourtCanvas = function (w, h) {
  window.COURT_ASPECT = h / Math.max(1, w);
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const ctx = off.getContext('2d');

  const bg = ctx.createRadialGradient(w * 0.5, h * 0.46, w * 0.08, w * 0.5, h * 0.5, h * 0.72);
  bg.addColorStop(0, '#9c6f44');
  bg.addColorStop(0.55, '#825934');
  bg.addColorStop(1, '#593a1e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 240; i++) {
    const px = rand() * w;
    const py = rand() * h;
    const rx = 8 + rand() * 34;
    const ry = 5 + rand() * 18;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(rand() * Math.PI);
    ctx.fillStyle = rand() > 0.5 ? 'rgba(62, 37, 17, 0.14)' : 'rgba(186, 140, 92, 0.11)';
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  for (let i = 0; i < 150; i++) {
    const px = rand() * w;
    const py = rand() * h;
    const pr = 1.2 + rand() * 3.2;
    ctx.fillStyle = 'rgba(32, 18, 8, 0.42)';
    ctx.beginPath();
    ctx.arc(px + 1, py + 1.4, pr, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = rand() > 0.4 ? '#6d5038' : '#8f7256';
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }

  const g = window.COURT_GEO;
  const X = (nx) => nx * w;
  const Y = (ny) => ny * h;
  const apexY = window.getApexY();
  const lw = Math.max(3.2, w * 0.011);

  const chalkLine = (x1, y1, x2, y2, width = lw) => {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255, 250, 238, 0.24)';
    ctx.lineWidth = width + 5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(248, 243, 230, 0.92)';
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  };

  // 오징어 안쪽 은은한 톤
  ctx.save();
  ctx.fillStyle = 'rgba(255, 236, 205, 0.07)';
  ctx.beginPath();
  window.traceCourtPath(ctx, w, h);
  ctx.fill('evenodd');
  ctx.restore();

  // 머리 원 (만세통)
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 250, 238, 0.22)';
  ctx.lineWidth = lw + 5;
  ctx.beginPath();
  ctx.arc(X(g.circle.x), Y(g.circle.y), X(g.circle.r), 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(248, 243, 230, 0.93)';
  ctx.lineWidth = lw;
  ctx.stroke();
  ctx.restore();

  // 삼각형 몸통
  chalkLine(X(0.5), Y(apexY), X(g.triLeft), Y(g.triBaseY));
  chalkLine(X(0.5), Y(apexY), X(g.triRight), Y(g.triBaseY));
  chalkLine(X(g.triLeft), Y(g.triBaseY), X(g.neckLeft), Y(g.triBaseY));
  chalkLine(X(g.neckRight), Y(g.triBaseY), X(g.triRight), Y(g.triBaseY));
  // 허리(목)
  chalkLine(X(g.neckLeft), Y(g.neckTop), X(g.neckLeft), Y(g.neckBottom));
  chalkLine(X(g.neckRight), Y(g.neckTop), X(g.neckRight), Y(g.neckBottom));
  // 네모 몸통 (수비 권길)
  chalkLine(X(g.sqLeft), Y(g.sqTop), X(g.neckLeft), Y(g.sqTop));
  chalkLine(X(g.neckRight), Y(g.sqTop), X(g.sqRight), Y(g.sqTop));
  chalkLine(X(g.sqLeft), Y(g.sqTop), X(g.sqLeft), Y(g.sqBottom));
  chalkLine(X(g.sqRight), Y(g.sqTop), X(g.sqRight), Y(g.sqBottom));
  // 아랫변 + 문(입구) 틈
  chalkLine(X(g.sqLeft), Y(g.sqBottom), X(g.doorLeft), Y(g.sqBottom));
  chalkLine(X(g.doorRight), Y(g.sqBottom), X(g.sqRight), Y(g.sqBottom));

  // 삼각형 밑 목(강) 좌↔우 건너기 전용 점프 표시
  ctx.save();
  ctx.fillStyle = 'rgba(100, 210, 255, 0.14)';
  ctx.fillRect(X(g.neckLeft), Y(g.neckTop), X(g.neckRight - g.neckLeft), Y(g.neckBottom - g.neckTop));
  ctx.strokeStyle = 'rgba(120, 220, 255, 0.78)';
  ctx.lineWidth = 2.6;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(X(g.riverLeft.x + 0.02), Y(g.waistY));
  ctx.lineTo(X(g.riverRight.x - 0.02), Y(g.waistY));
  ctx.stroke();
  // 좌·우 양방향 화살촉 (목을 건널 수 있음 표시)
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(150, 235, 255, 0.92)';
  const arr = w * 0.018;
  // 왼쪽 화살촉
  ctx.beginPath();
  ctx.moveTo(X(g.riverLeft.x + 0.01), Y(g.waistY));
  ctx.lineTo(X(g.riverLeft.x + 0.01) + arr, Y(g.waistY) - arr * 0.7);
  ctx.lineTo(X(g.riverLeft.x + 0.01) + arr, Y(g.waistY) + arr * 0.7);
  ctx.closePath();
  ctx.fill();
  // 오른쪽 화살촉
  ctx.beginPath();
  ctx.moveTo(X(g.riverRight.x - 0.01), Y(g.waistY));
  ctx.lineTo(X(g.riverRight.x - 0.01) - arr, Y(g.waistY) - arr * 0.7);
  ctx.lineTo(X(g.riverRight.x - 0.01) - arr, Y(g.waistY) + arr * 0.7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const drawRedTriangle = (cx, cy, size) => {
    ctx.save();
    ctx.shadowColor = '#ff2a1a';
    ctx.shadowBlur = 13;
    ctx.strokeStyle = '#ff4d3d';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - size * 0.9);
    ctx.lineTo(cx - size * 0.86, cy + size * 0.72);
    ctx.lineTo(cx + size * 0.86, cy + size * 0.72);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  };
  drawRedTriangle(X(g.riverLeft.x - 0.045), Y(g.riverLeft.y), w * 0.032);
  drawRedTriangle(X(g.riverRight.x + 0.045), Y(g.riverRight.y), w * 0.032);
  drawRedTriangle(X(0.5), Y(g.sqBottom + 0.045), w * 0.038);

  const drawDirtLabel = (txt, nx, ny, sizePx = 14, alpha = 0.78) => {
    ctx.save();
    ctx.font = `900 ${Math.round(sizePx)}px 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = `rgba(24, 13, 5, ${alpha})`;
    ctx.fillText(txt, X(nx), Y(ny) + 1);
    ctx.fillStyle = `rgba(42, 24, 10, ${alpha})`;
    ctx.fillText(txt, X(nx), Y(ny));
    ctx.restore();
  };
  const fs = Math.max(12, w * 0.034);
  drawDirtLabel('만세통', 0.5, g.circle.y, fs * 0.95, 0.88);
  drawDirtLabel('세모통', 0.5, apexY + 0.055, fs * 0.88, 0.8);
  drawDirtLabel('오징어 몸통', 0.5, 0.425, fs * 0.9, 0.78);
  drawDirtLabel('목 건너기', 0.5, g.neckBottom + 0.024, fs * 0.72, 0.78);
  drawDirtLabel('강', g.riverLeft.x - 0.045, g.riverLeft.y + 0.032, fs * 0.72, 0.75);
  drawDirtLabel('강', g.riverRight.x + 0.045, g.riverRight.y + 0.032, fs * 0.72, 0.75);
  drawDirtLabel('수비 권길', 0.5, 0.71, fs * 1.0, 0.8);
  drawDirtLabel('문(입구)', 0.5, g.sqBottom + 0.088, fs * 0.88, 0.85);
  drawDirtLabel('바깥마당', 0.1, 0.34, fs * 0.76, 0.72);
  drawDirtLabel('바깥마당', 0.1, 0.72, fs * 0.72, 0.7);
  drawDirtLabel('바깥마당', 0.9, 0.72, fs * 0.72, 0.7);

  return off;
};

// Draw Goalie / Tower Guardian at 상통 (Red) & 문 (Blue)
window.drawGoalPost = function (ctx, w, h, goal, timeSec) {
  const cx = goal.x * w;
  const cy = goal.y * h;
  const isEnemy = goal.team === 'red';
  const pulse = 1 + Math.sin(timeSec * 4) * 0.04;

  ctx.save();
  ctx.translate(cx, cy);

  // Glowing Square Guardian Pedestal (Just like Image 1!)
  const boxR = w * 0.056 * pulse;
  ctx.shadowColor = isEnemy ? '#ff3322' : '#ffd54f';
  ctx.shadowBlur = 14;
  ctx.strokeStyle = isEnemy ? '#ff5242' : '#ffe066';
  ctx.lineWidth = 3.2;
  ctx.strokeRect(-boxR, -boxR * 0.72, boxR * 2, boxR * 1.44);
  ctx.shadowBlur = 0;

  // Peanut / Goal Totem Flag or Guardian Kid
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.ellipse(-4, boxR * 0.52, boxR * 0.85, boxR * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();

  // Draw Peanut Champion Flag Totem
  const hitShake = goal.hitTimer > 0 ? Math.sin(goal.hitTimer * 55) * 4 : 0;
  ctx.translate(hitShake, 0);

  // Mini Boss Goalie Figure
  const s = w * 0.00115;
  ctx.save();
  ctx.scale(s, s);

  // Dobok / Guardian vest
  ctx.fillStyle = isEnemy ? '#fff3eb' : '#eef7ff';
  ctx.strokeStyle = '#1e1208';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-22, -8, 44, 28, 8);
  ctx.fill();
  ctx.stroke();

  // Belt
  ctx.fillStyle = isEnemy ? '#d63031' : '#f39c12';
  ctx.fillRect(-21, 10, 42, 6);

  // Head
  ctx.fillStyle = '#e8ac7e';
  ctx.beginPath();
  ctx.arc(0, -20, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Headband
  ctx.fillStyle = isEnemy ? '#e74c3c' : '#f1c40f';
  ctx.fillRect(-15, -30, 30, 6);

  // Fierce eyes
  ctx.fillStyle = '#1a0e06';
  ctx.beginPath();
  ctx.arc(-5, -20, 2.1, 0, Math.PI * 2);
  ctx.arc(5, -20, 2.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Clash Royale Crown Goal HP Bar (positioned cleanly below pedestal for top goal so it never hits HUD)
  const barW = w * 0.16;
  const barH = 8;
  const barY = boxR + 11;
  const hpRatio = Math.max(0, goal.hp / goal.maxHp);

  ctx.fillStyle = 'rgba(18, 10, 5, 0.85)';
  ctx.beginPath();
  ctx.roundRect(-barW / 2 - 2, barY - 2, barW + 4, barH + 4, 5);
  ctx.fill();

  ctx.fillStyle = isEnemy ? '#ff5252' : '#ffd740';
  ctx.beginPath();
  ctx.roundRect(-barW / 2, barY, barW * hpRatio, barH, 3.5);
  ctx.fill();

  ctx.font = '900 10px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = '#1b0e05';
  ctx.lineWidth = 2.5;
  const labelTxt = `${isEnemy ? '상통 수문장' : '우리 문지기'} ${Math.ceil(goal.hp)}`;
  ctx.strokeText(labelTxt, 0, barY - 4);
  ctx.fillText(labelTxt, 0, barY - 4);

  ctx.restore();
};

// Draw Expressive Animated Unit on Dirt Court
window.drawUnitSprite = function (ctx, w, h, u, timeSec) {
  const px = u.x * w;
  const py = u.y * h;
  const rPx = u.radius * w;
  const isBlue = u.team === 'blue';

  ctx.save();
  ctx.translate(px, py);

  // 1. Summon 1.0s Clash Royale Clock State
  if (u.spawnDelay > 0) {
    const prog = 1 - u.spawnDelay / 0.85;
    ctx.globalAlpha = 0.55 + prog * 0.45;
  }

  // 2. Late-afternoon angled ground shadow (like Reference Image 1!)
  ctx.save();
  ctx.fillStyle = 'rgba(22, 12, 5, 0.38)';
  ctx.beginPath();
  ctx.ellipse(-rPx * 0.45, rPx * 0.55, rPx * 1.05, rPx * 0.48, -0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3. Glowing Square Base Ring (Yellow for Player, Red for Opponent - exact match to Image 1!)
  ctx.save();
  const baseHalf = rPx * 0.88;
  ctx.shadowColor = u.isIron ? '#ffea00' : isBlue ? '#ffd600' : '#ff2a1a';
  ctx.shadowBlur = u.isIron ? 16 : 10;
  ctx.strokeStyle = u.isIron ? '#fff176' : isBlue ? '#ffea00' : '#ff4d3d';
  ctx.lineWidth = u.isIron ? 3.2 : 2.5;
  ctx.strokeRect(-baseHalf, -baseHalf * 0.65 + rPx * 0.32, baseHalf * 2, baseHalf * 1.3);
  ctx.restore();

  // Active-skill ready shimmer for player units
  if (isBlue && u.spawnDelay <= 0 && u.dashCooldown <= 0) {
    ctx.save();
    const pulse = 0.5 + 0.5 * Math.sin(timeSec * 6 + u.animSeed);
    ctx.strokeStyle = `rgba(105, 240, 174, ${0.35 + pulse * 0.45})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, rPx * 0.25, rPx * (1.06 + pulse * 0.1), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Iron Runner (암행어사) / Rage Golden Aura Ring
  if (u.isIron || u.rageTimer > 0) {
    ctx.save();
    const grd = ctx.createRadialGradient(0, rPx * 0.1, rPx * 0.2, 0, rPx * 0.1, rPx * 1.45);
    if (u.rageTimer > 0) {
      grd.addColorStop(0, 'rgba(224, 64, 251, 0.32)');
      grd.addColorStop(1, 'rgba(224, 64, 251, 0)');
    } else {
      grd.addColorStop(0, 'rgba(255, 234, 0, 0.36)');
      grd.addColorStop(1, 'rgba(255, 215, 64, 0)');
    }
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.arc(0, rPx * 0.1, rPx * 1.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = u.rageTimer > 0 ? 'rgba(224, 64, 251, 0.85)' : 'rgba(255, 215, 64, 0.92)';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.arc(0, rPx * 0.2, rPx * 1.28, timeSec * 5.5, timeSec * 5.5 + Math.PI * 1.75);
    ctx.stroke();
    ctx.restore();
  }

  // Animation offsets: 깽깽이 한발 뛰기 바운스 / 두 발 달리기 / 넉백
  const speedMag = Math.hypot(u.vx || 0, u.vy || 0);
  const walkPhase = timeSec * (u.isIron ? 17 : u.hopping ? 9.5 : 12) + u.animSeed;
  const bobY =
    speedMag > 0.005
      ? u.hopping
        ? Math.abs(Math.sin(walkPhase)) * -9.5
        : Math.abs(Math.sin(walkPhase)) * -4.5
      : Math.sin(timeSec * 4 + u.animSeed) * -1.2;
  const hopTilt = u.hopping && speedMag > 0.005 ? Math.sin(walkPhase) * 0.16 : 0;
  const knockTilt = u.knockTimer > 0 ? Math.sin(u.knockTimer * 28) * 0.55 : 0;
  const atkSwing = u.atkAnim > 0 ? Math.sin(u.atkAnim * Math.PI) : 0;

  ctx.save();
  ctx.translate(0, bobY - (u.jumpArc || 0) * h * 0.085);
  ctx.rotate(knockTilt + hopTilt);

  const scale = (rPx / 17.5) * (u.isIron ? 1.14 : 1.0);
  ctx.scale(scale, scale);

  // Character-specific illustrated body
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = '#1d1108';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const legSwing = speedMag > 0.005 ? Math.sin(walkPhase) * 5 : 0;

  if (u.cardId === 'nalssen' || u.cardId === 'twins') {
    // Sneakers & Legs
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-5, 11 + legSwing * 0.5, 4, 2.6, 0, 0, Math.PI * 2);
    ctx.ellipse(5, 11 - legSwing * 0.5, 4, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Yellow Shirt & Blue Overalls
    ctx.fillStyle = '#f1c40f';
    ctx.beginPath();
    ctx.roundRect(-9, -4, 18, 12, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isBlue ? '#2980b9' : '#c0392b';
    ctx.beginPath();
    ctx.roundRect(-7, 0, 14, 10, 3);
    ctx.fill();
    ctx.stroke();

    // Swinging arms
    ctx.fillStyle = '#f3c69f';
    ctx.beginPath();
    ctx.arc(-10, 2 - legSwing * 0.4, 3.2, 0, Math.PI * 2);
    ctx.arc(10 + atkSwing * 6, 2 + legSwing * 0.4 - atkSwing * 4, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = '#f3c69f';
    ctx.beginPath();
    ctx.arc(0, -11, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Green Scissors Cap (or Orange for twin #2)
    ctx.fillStyle = u.cardId === 'twins' && u.twinIdx === 1 ? '#e67e22' : '#1e824c';
    ctx.beginPath();
    ctx.arc(0, -13, 9.8, Math.PI, 0);
    ctx.lineTo(13, -11);
    ctx.lineTo(-10, -13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Eyes
    ctx.fillStyle = '#1a0f07';
    ctx.beginPath();
    ctx.arc(-3.2, -10, 1.4, 0, Math.PI * 2);
    ctx.arc(3.5, -10, 1.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (u.cardId === 'cheonha' || u.cardId === 'dolsoe') {
    const isDolsoe = u.cardId === 'dolsoe';
    // Bare muscular feet
    ctx.fillStyle = '#e5a97c';
    ctx.beginPath();
    ctx.ellipse(-7, 12 + legSwing * 0.35, 4.8, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(7, 12 - legSwing * 0.35, 4.8, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Wide Taekwondo Dobok OR Overalls Torso
    ctx.fillStyle = isDolsoe ? '#d9822b' : '#f7f6f0';
    ctx.beginPath();
    ctx.roundRect(-14, -6, 28, 17, 6);
    ctx.fill();
    ctx.stroke();

    if (!isDolsoe) {
      // Black V-collar & Red/Black Belt
      ctx.beginPath();
      ctx.moveTo(-6, -6);
      ctx.lineTo(0, 3);
      ctx.lineTo(6, -6);
      ctx.strokeStyle = '#1c1209';
      ctx.lineWidth = 2.8;
      ctx.stroke();
      ctx.fillStyle = isBlue ? '#d35400' : '#c0392b';
      ctx.fillRect(-13, 5, 26, 3.8);
    } else {
      ctx.fillStyle = isBlue ? '#2c3e50' : '#7f1d1d';
      ctx.fillRect(-11, -1, 22, 12);
      ctx.strokeRect(-11, -1, 22, 12);
    }

    // Giant Punching Fist!
    const punchExtend = atkSwing * 11;
    ctx.fillStyle = '#e5a97c';
    ctx.strokeStyle = '#1d1108';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-14, 2, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(14 + punchExtend * 0.4, 1 - punchExtend * 0.7, 5.5 + atkSwing * 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = '#e5a97c';
    ctx.beginPath();
    ctx.arc(0, -13, 10.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hair / Headband
    ctx.fillStyle = '#1e140b';
    ctx.beginPath();
    ctx.arc(0, -15, 10.2, Math.PI * 1.05, -0.05);
    ctx.fill();
    if (isDolsoe) {
      ctx.fillStyle = isBlue ? '#f1c40f' : '#e74c3c';
      ctx.fillRect(-10, -18, 20, 3.8);
    }

    // Fierce eyebrows & eyes
    ctx.strokeStyle = '#140b04';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-6, -15);
    ctx.lineTo(-2, -13.5);
    ctx.moveTo(6, -15);
    ctx.lineTo(2, -13.5);
    ctx.stroke();
    ctx.fillStyle = '#140b04';
    ctx.beginPath();
    ctx.arc(-3.5, -12, 1.5, 0, Math.PI * 2);
    ctx.arc(3.5, -12, 1.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Ttolttoli (새총) & Marble King (구슬왕)
    const isMarble = u.cardId === 'marble';
    ctx.fillStyle = '#34495e';
    ctx.beginPath();
    ctx.ellipse(-4.5, 11 + legSwing * 0.4, 3.8, 2.5, 0, 0, Math.PI * 2);
    ctx.ellipse(4.5, 11 - legSwing * 0.4, 3.8, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Blue Sweater / Teal Vest
    ctx.fillStyle = isMarble ? '#16a085' : isBlue ? '#1f64b0' : '#b33939';
    ctx.beginPath();
    ctx.roundRect(-9, -4, 18, 13, 4);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = '#f4c9a4';
    ctx.beginPath();
    ctx.arc(0, -11, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hair / Cap
    ctx.fillStyle = isMarble ? '#2980b9' : '#3b2313';
    ctx.beginPath();
    ctx.arc(0, -13.5, 9.6, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    if (!isMarble) {
      // Round Glasses!
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(-3.6, -10.5, 3.3, 0, Math.PI * 2);
      ctx.arc(3.6, -10.5, 3.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Wooden Y-Slingshot
      ctx.strokeStyle = '#8c5425';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(11, 5);
      ctx.lineTo(11, -1);
      ctx.lineTo(8, -6);
      ctx.moveTo(11, -1);
      ctx.lineTo(14, -6);
      ctx.stroke();
    } else {
      // Glowing Glass Marble in hand
      ctx.fillStyle = '#4fc3f7';
      ctx.beginPath();
      ctx.arc(12, -1 - atkSwing * 5, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  ctx.restore(); // end body transform

  // 4. Summon Radial Clock Overlay (Clash Royale deploy clock positioned above head)
  if (u.spawnDelay > 0) {
    const ratio = u.spawnDelay / 0.6;
    const cyClock = -rPx * 1.75;
    ctx.save();
    ctx.fillStyle = 'rgba(20, 12, 6, 0.78)';
    ctx.beginPath();
    ctx.arc(0, cyClock, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath();
    ctx.moveTo(0, cyClock);
    ctx.arc(0, cyClock, 7.5, -Math.PI / 2, -Math.PI / 2 + (1 - ratio) * Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    // 5. Overhead HP Bar + RPS Type Pill + Name/Iron Badge
    const barW = Math.max(28, rPx * 1.85);
    const barH = 5.5;
    const topY = -rPx * 1.65 - 6;
    const hpPct = Math.max(0, Math.min(1, u.hp / u.maxHp));

    ctx.fillStyle = 'rgba(18, 10, 5, 0.82)';
    ctx.beginPath();
    ctx.roundRect(-barW / 2 - 1.5, topY - 1.5, barW + 3, barH + 3, 3.5);
    ctx.fill();

    ctx.fillStyle = isBlue ? '#ffd740' : '#ff5252';
    ctx.beginPath();
    ctx.roundRect(-barW / 2, topY, barW * hpPct, barH, 2.5);
    ctx.fill();

    // RPS Mini Emblem next to HP bar
    const rpsIcon = u.rps === 'scissors' ? '✂' : u.rps === 'rock' ? '✊' : '🖐';
    const rpsBg = u.rps === 'scissors' ? '#1e824c' : u.rps === 'rock' ? '#d35400' : '#2471a3';
    ctx.fillStyle = rpsBg;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(-barW / 2 - 6, topY + 2.5, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fff';
    ctx.font = '900 8.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(rpsIcon, -barW / 2 - 6, topY + 3);

    // Character Name + [암행어사/깽깽이] tag below feet
    ctx.font = '900 10.5px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const tag = u.isIron ? `👑${u.name}(암행어사)` : u.hopping ? `🦶${u.name}(깽깽이)` : u.name;
    ctx.strokeStyle = 'rgba(255, 245, 224, 0.82)';
    ctx.lineWidth = 3;
    ctx.strokeText(tag, 0, rPx * 1.15);
    ctx.fillStyle = u.isIron ? '#4a2500' : '#180d05';
    ctx.fillText(tag, 0, rPx * 1.15);
  }

  // Slow / Stun visual indicator
  if (u.slowTimer > 0) {
    ctx.fillStyle = '#81d4fa';
    ctx.font = '900 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('💫둔화', 0, -rPx * 2.1);
  }

  ctx.restore();
};
