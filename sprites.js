// 오징어 땅콩: 클래시 1:1 아레나 - Card Definitions, SVG Portraits & Canvas Court/Character Renderer

window.CARD_CATALOG = [
  {
    id: 'nalssen',
    name: '날쌘',
    gender: 'female',
    cry: '쉭! 비켜!',
    rps: 'scissors',
    rpsKor: '가위',
    cost: 3,
    type: 'unit',
    role: '초고속 러너',
    desc: '양갈래 머리·파랑 멜빵치마 휘날리는 빠른 발 날쌘! 삼각형 밑 목을 건너 각성, [보] 상대로 2.15배 크리티컬!',
    hp: 580,
    dmg: 86,
    speed: 0.145,
    range: 0.052,
    atkInterval: 0.72,
    mass: 0.85,
    knockPower: 0.035,
    radius: 0.034,
    targetMode: 'any',
    preferFlank: true,
    count: 1
  },
  {
    id: 'cheonha',
    name: '장사',
    gender: 'male',
    cry: '비켜라!',
    rps: 'rock',
    rpsKor: '바위',
    cost: 4,
    type: 'unit',
    role: '씨름 탱커',
    desc: '넓은 어깨·상투·수염의 씨름꾼 장사! 묵직한 손바닥 밀치기로 선 너머 아웃! [가위] 천적!',
    hp: 1380,
    dmg: 142,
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
    name: '똘똘',
    gender: 'male',
    cry: '받아라!',
    rps: 'paper',
    rpsKor: '보',
    cost: 3,
    type: 'unit',
    role: '새총 저격',
    desc: '안경 쓴 명석한 새총 소년 똘똘! 멀리서 도토리 새총으로 적을 둔화·경직, [바위] 탱커 천적!',
    hp: 520,
    dmg: 92,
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
    name: '멜빵바지',
    gender: 'female',
    cry: '돌격! 만세통이다!',
    rps: 'rock',
    rpsKor: '바위',
    cost: 5,
    type: 'unit',
    role: '직진 돌격수',
    desc: '댕기머리·멜빵치마 휘날리며 숙이고 돌격하는 소녀 멜빵바지! 싸움은 무시하고 만세통만 직진, 수비 문 출격 역습 최강!',
    hp: 1650,
    dmg: 160,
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
    name: '쌍둥이',
    gender: 'mixed',
    cry: '얍얍!',
    rps: 'scissors',
    rpsKor: '가위',
    cost: 2,
    type: 'unit',
    role: '2인 속공',
    desc: '가벼운 2코스트 남녀 쌍둥이 2인조! 소녀는 양갈래 머리·청록 멜빵치마로 튀어나가 상대를 교란합니다.',
    hp: 340,
    dmg: 60,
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
    name: '구슬',
    gender: 'female',
    cry: '왕구슬!',
    rps: 'paper',
    rpsKor: '보',
    cost: 4,
    type: 'unit',
    role: '범위 구슬포',
    desc: '양갈래 댕기 소녀 구슬의 유리 왕구슬! 뭉친 적들에게 범위 피해와 밀치기!',
    hp: 690,
    dmg: 112,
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
    name: '돌풍',
    cry: '돌풍! 넘어져라!',
    rps: 'spell',
    rpsKor: '?',
    cost: 2,
    type: 'spell',
    spellKind: 'knock_wave',
    role: '스턴 돌풍',
    desc: '바람 돌풍으로 적을 날려 스턴+넘어트리기! 분필선 너머로 날리면 즉시 아웃!',
    radius: 0.135,
    dmg: 115,
    knockPower: 0.145
  },
  {
    id: 'peanutrage',
    name: '흙먼지',
    cry: '흙먼지다!',
    rps: 'spell',
    rpsKor: '?',
    cost: 2,
    type: 'spell',
    spellKind: 'dust_cloud',
    role: '둔화·시야 차단',
    desc: '흙먼지 구름으로 범위 내 적을 둔화시키고 눈을 가려 공격을 멈춥니다!',
    radius: 0.155,
    duration: 3.2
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
          <path d="M34 28 C31 36, 31 44, 34 49 L37 49 C35 42, 35 35, 36 29 Z" fill="#2b1a0e"/>
          <path d="M54 28 C57 36, 57 44, 54 49 L51 49 C53 42, 53 35, 52 29 Z" fill="#2b1a0e"/>
          <circle cx="44" cy="34" r="11" fill="#f3c69f"/>
          <path d="M33 31 C34 20, 54 20, 55 31 C50 25, 38 25, 33 31 Z" fill="#2b1a0e"/>
          <path d="M35 25 l-6 -4 l1 7 Z M53 25 l6 -4 l-1 7 Z" fill="#e74c3c"/>
          <circle cx="41" cy="35" r="1.5" fill="#1b0f06" stroke="none"/>
          <circle cx="48" cy="35" r="1.5" fill="#1b0f06" stroke="none"/>
          <ellipse cx="37" cy="38" rx="2" ry="1.2" fill="rgba(255,110,110,0.5)" stroke="none"/>
          <ellipse cx="51" cy="38" rx="2" ry="1.2" fill="rgba(255,110,110,0.5)" stroke="none"/>
          <path d="M42 40 Q45 43 48 40" fill="none" stroke-width="1.8"/>
          <path d="M37 45 L51 45 L51 49 L37 49 Z" fill="#ffd54f"/>
          <path d="M37 48 L51 48 L56 60 L32 60 Z" fill="#3f51b5"/>
          <path d="M41 49 L39 59 M44 49 L44 60 M47 49 L49 59" fill="none" stroke="#7986cb" stroke-width="1.4"/>
          <rect x="36" y="47" width="16" height="3" rx="1.2" fill="#283593"/>
          <line x1="39" y1="44" x2="39" y2="49" stroke="#3f51b5" stroke-width="3.4"/>
          <line x1="49" y1="44" x2="49" y2="49" stroke="#3f51b5" stroke-width="3.4"/>
          <circle cx="39" cy="48.5" r="1.5" fill="#f39c12" stroke="none"/>
          <circle cx="49" cy="48.5" r="1.5" fill="#f39c12" stroke="none"/>
          <text x="41" y="27" font-size="8" fill="#fff" stroke="none" font-weight="900">✂</text>
        </g>
      </svg>`;
    case 'cheonha':
      return `<svg viewBox="0 0 64 64">
        <g stroke="#231409" stroke-width="2.2" stroke-linejoin="round">
          <path d="M13 56 C13 38, 53 38, 53 56 Z" fill="#f5f5f0"/>
          <path d="M27 41 L33 51 L39 41" fill="none" stroke="#1f140c" stroke-width="3"/>
          <rect x="24" y="51" width="18" height="4" fill="#c0392b"/>
          <circle cx="33" cy="27" r="12" fill="#e5a97c"/>
          <path d="M21 23 C23 13, 43 13, 45 23 C41 19, 25 19, 21 23 Z" fill="#1e140c"/>
          <circle cx="33" cy="13" r="4.6" fill="#1e140c"/>
          <path d="M24 33 C26 42, 40 42, 42 33 C38 37, 28 37, 24 33 Z" fill="#2b1a0e"/>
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
      // 멜빵치마: 머리는 뒤로, 넓게 퍼지는 치마 + 밑단 아래 다리·신발이 보여 바지로 오해되지 않게
      return `<svg viewBox="0 0 64 64">
        <g stroke="#231409" stroke-width="2.2" stroke-linejoin="round">
          <circle cx="9" cy="57" r="4" fill="#d5be97" opacity="0.8"/>
          <circle cx="56" cy="57" r="4.6" fill="#e4cfa9" opacity="0.85"/>
          <path d="M20 18 C14 26, 13 36, 16 44 L22 42 C20 34, 20 26, 23 20 Z" fill="#2b1a0e"/>
          <path d="M44 18 C50 26, 51 36, 48 44 L42 42 C44 34, 44 26, 41 20 Z" fill="#2b1a0e"/>
          <rect x="25.5" y="52" width="4.6" height="7" rx="2" fill="#f0bc8c"/>
          <rect x="34" y="52" width="4.6" height="7" rx="2" fill="#f0bc8c"/>
          <ellipse cx="27" cy="60" rx="4.4" ry="2.6" fill="#e74c3c"/>
          <ellipse cx="37.5" cy="60" rx="4.4" ry="2.6" fill="#e74c3c"/>
          <path d="M22 34 L42 34 L44 44 L20 44 Z" fill="#c94f7c"/>
          <path d="M21 41 L43 41 L56 54 Q50 58 44 54.5 Q38 58 32 54.5 Q26 58 20 54.5 Q14 58 8 54 Z" fill="#34495e"/>
          <path d="M26 44 L18 53 M32 44 L32 54 M38 44 L46 53" fill="none" stroke="#7fa3c4" stroke-width="1.7"/>
          <rect x="20" y="40" width="24" height="4" rx="1.5" fill="#2c3e50"/>
          <path d="M25 34 L28 34 L28 42 L25 42 Z M36 34 L39 34 L39 42 L36 42 Z" fill="#34495e"/>
          <circle cx="26.5" cy="42" r="2" fill="#f39c12" stroke="none"/>
          <circle cx="37.5" cy="42" r="2" fill="#f39c12" stroke="none"/>
          <circle cx="15" cy="46" r="4.4" fill="#f0bc8c"/>
          <circle cx="49" cy="46" r="4.4" fill="#f0bc8c"/>
          <circle cx="32" cy="24" r="13" fill="#f0bc8c"/>
          <path d="M19 21 C21 11, 43 11, 45 21 C40 16, 24 16, 19 21 Z" fill="#2b1a0e"/>
          <path d="M44 13 l7 -4 l-1 8 Z M44 13 l-7 -4 l1 8 Z" fill="#e74c3c"/>
          <path d="M19 18 L6 25 L10 30 L19 23 Z" fill="#e74c3c"/>
          <path d="M47 18 L59 13 L57 21 L47 23 Z" fill="#c0392b"/>
          <rect x="19" y="16" width="26" height="5" rx="2" fill="#e74c3c"/>
          <circle cx="27" cy="25" r="1.7" fill="#111" stroke="none"/>
          <circle cx="37" cy="25" r="1.7" fill="#111" stroke="none"/>
          <path d="M24 22 l-2 -2 M40 22 l2 -2" stroke-width="1.6"/>
          <ellipse cx="22" cy="29" rx="2.6" ry="1.6" fill="rgba(255,110,110,0.5)" stroke="none"/>
          <ellipse cx="42" cy="29" rx="2.6" ry="1.6" fill="rgba(255,110,110,0.5)" stroke="none"/>
          <path d="M28 31 Q32 34 36 31" fill="none" stroke-width="2.2"/>
        </g>
      </svg>`;
    case 'twins':
      return `<svg viewBox="0 0 64 64">
        <g stroke="#231409" stroke-width="2" stroke-linejoin="round">
          <path d="M10 46 Q32 8 54 46" fill="none" stroke="#e74c3c" stroke-width="2.5" stroke-dasharray="3 2"/>
          <circle cx="22" cy="31" r="9.5" fill="#f5cba7"/>
          <path d="M13 28 C15 19, 29 19, 31 28 Z" fill="#27ae60"/>
          <circle cx="19" cy="32" r="1.3" fill="#111" stroke="none"/>
          <circle cx="25" cy="32" r="1.3" fill="#111" stroke="none"/>
          <rect x="16" y="41" width="12" height="13" rx="3" fill="#2ecc71"/>
          <path d="M34 30 C31 38, 31 45, 34 50 L37 50 C35 43, 35 36, 36 31 Z" fill="#2b1a0e"/>
          <path d="M52 30 C55 38, 55 45, 52 50 L49 50 C51 43, 51 36, 50 31 Z" fill="#2b1a0e"/>
          <circle cx="43" cy="33" r="9.5" fill="#f5cba7"/>
          <path d="M34 30 C36 21, 50 21, 52 30 C48 25, 38 25, 34 30 Z" fill="#2b1a0e"/>
          <path d="M35 25 l-5 -3 l1 6 Z M51 25 l5 -3 l-1 6 Z" fill="#e74c3c"/>
          <circle cx="40" cy="34" r="1.3" fill="#111" stroke="none"/>
          <circle cx="46" cy="34" r="1.3" fill="#111" stroke="none"/>
          <ellipse cx="37" cy="37" rx="2" ry="1.2" fill="rgba(255,110,110,0.5)" stroke="none"/>
          <ellipse cx="49" cy="37" rx="2" ry="1.2" fill="rgba(255,110,110,0.5)" stroke="none"/>
          <path d="M37 42 L49 42 L49 46 L37 46 Z" fill="#e67e22"/>
          <path d="M37 45 L49 45 L53 56 L33 56 Z" fill="#00897b"/>
          <path d="M40 46 L38.5 55 M43 46 L43 56 M46 46 L47.5 55" fill="none" stroke="#4db6ac" stroke-width="1.3"/>
          <rect x="36" y="44" width="14" height="3" rx="1.2" fill="#00695c"/>
          <line x1="39" y1="41" x2="39" y2="46" stroke="#00897b" stroke-width="3"/>
          <line x1="47" y1="41" x2="47" y2="46" stroke="#00897b" stroke-width="3"/>
          <circle cx="39" cy="45.5" r="1.4" fill="#f39c12" stroke="none"/>
          <circle cx="47" cy="45.5" r="1.4" fill="#f39c12" stroke="none"/>
        </g>
      </svg>`;
    case 'marble':
      return `<svg viewBox="0 0 64 64">
        <g stroke="#231409" stroke-width="2.1" stroke-linejoin="round">
          <rect x="24" y="41" width="19" height="15" rx="4" fill="#16a085"/>
          <path d="M23 24 C20 33, 20 41, 23 47 L27 47 C25 39, 25 31, 26 25 Z" fill="#2b1a0e"/>
          <path d="M45 24 C48 33, 48 41, 45 47 L41 47 C43 39, 43 31, 42 25 Z" fill="#2b1a0e"/>
          <circle cx="34" cy="27" r="11" fill="#f3c69f"/>
          <path d="M23 24 C25 14, 45 14, 46 24 Z" fill="#2980b9"/>
          <path d="M24 19 l-6 -3 l1 7 Z M44 19 l6 -3 l-1 7 Z" fill="#e74c3c"/>
          <circle cx="30" cy="28" r="1.4" fill="#111" stroke="none"/>
          <circle cx="38" cy="28" r="1.4" fill="#111" stroke="none"/>
          <ellipse cx="26" cy="31" rx="2.2" ry="1.3" fill="rgba(255,110,110,0.5)" stroke="none"/>
          <ellipse cx="42" cy="31" rx="2.2" ry="1.3" fill="rgba(255,110,110,0.5)" stroke="none"/>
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
        <g stroke="#231409" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">
          <circle cx="20" cy="40" r="11" fill="#c8a97a" opacity="0.9"/>
          <circle cx="44" cy="40" r="12" fill="#d9bd8f" opacity="0.92"/>
          <circle cx="32" cy="30" r="13" fill="#e8d3a8"/>
          <circle cx="32" cy="45" r="11" fill="#b98f57" opacity="0.9"/>
          <path d="M14 30 Q26 20 38 27 M26 50 Q38 56 50 47" fill="none" stroke="#8d6a3b" stroke-width="2.6"/>
          <path d="M24 34 l5 5 M29 34 l-5 5 M36 34 l5 5 M41 34 l-5 5" stroke="#4a2f14" stroke-width="2.4"/>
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
  circle: { x: 0.5, y: 0.165, r: 0.086 }, // 상단 슬림 HUD 바로 아래부터 최대화
  triBaseY: 0.465,
  triLeft: 0.11,
  triRight: 0.89,
  neckLeft: 0.43,
  neckRight: 0.57,
  neckTop: 0.465,
  neckBottom: 0.54,
  sqLeft: 0.16,
  sqRight: 0.84,
  sqTop: 0.54,
  sqBottom: 0.905,
  doorLeft: 0.4,
  doorRight: 0.6,
  waistY: 0.502, // 삼각형 밑 좁은 목 중앙 Y (좌↔우 점프 건너기 구간)
  riverLeft: { x: 0.35, y: 0.502 },
  riverRight: { x: 0.65, y: 0.502 }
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

// 오징어 판에 실제로 그려진 12개의 분필 벽 선분 (문(입구) 틈은 제외 — 발은 이 선분들을 절대 넘을 수 없다!)
window.getChalkWalls = function () {
  const g = window.COURT_GEO;
  const apexY = window.getApexY();
  return [
    [0.5, apexY, g.triLeft, g.triBaseY],
    [0.5, apexY, g.triRight, g.triBaseY],
    [g.triLeft, g.triBaseY, g.neckLeft, g.triBaseY],
    [g.neckRight, g.triBaseY, g.triRight, g.triBaseY],
    [g.neckLeft, g.neckTop, g.neckLeft, g.neckBottom],
    [g.neckRight, g.neckTop, g.neckRight, g.neckBottom],
    [g.sqLeft, g.sqTop, g.neckLeft, g.sqTop],
    [g.neckRight, g.sqTop, g.sqRight, g.sqTop],
    [g.sqLeft, g.sqTop, g.sqLeft, g.sqBottom],
    [g.sqRight, g.sqTop, g.sqRight, g.sqBottom],
    [g.sqLeft, g.sqBottom, g.doorLeft, g.sqBottom],
    [g.doorRight, g.sqBottom, g.sqRight, g.sqBottom]
  ];
};

function pointToSegDist(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 < 1e-9) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function segsIntersect(ax, ay, bx, by, cx, cy, dx, dy) {
  const ccw = (p1x, p1y, p2x, p2y, p3x, p3y) => (p3y - p1y) * (p2x - p1x) > (p2y - p1y) * (p3x - p1x);
  return (
    ccw(ax, ay, cx, cy, dx, dy) !== ccw(bx, by, cx, cy, dx, dy) &&
    ccw(ax, ay, bx, by, cx, cy) !== ccw(ax, ay, bx, by, dx, dy)
  );
}

window.distToChalkWalls = function (x, y) {
  const walls = window.getChalkWalls();
  let minD = 9;
  for (let i = 0; i < walls.length; i++) {
    const w = walls[i];
    const d = pointToSegDist(x, y, w[0], w[1], w[2], w[3]);
    if (d < minD) minD = d;
  }
  return minD;
};

window.segmentCrossesChalkWalls = function (x1, y1, x2, y2) {
  const walls = window.getChalkWalls();
  for (let i = 0; i < walls.length; i++) {
    const w = walls[i];
    if (segsIntersect(x1, y1, x2, y2, w[0], w[1], w[2], w[3])) return true;
  }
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
  drawRedTriangle(X(g.riverLeft.x - 0.055), Y(g.riverLeft.y), w * 0.032);
  drawRedTriangle(X(g.riverRight.x + 0.055), Y(g.riverRight.y), w * 0.032);
  drawRedTriangle(X(0.5), Y(g.sqBottom + 0.036), w * 0.036);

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
  drawDirtLabel('만세통', 0.5, g.circle.y, fs * 0.98, 0.88);
  drawDirtLabel('세모통', 0.5, apexY + 0.058, fs * 0.9, 0.8);
  drawDirtLabel('오징어 몸통', 0.5, 0.405, fs * 0.92, 0.78);
  drawDirtLabel('목 건너기', 0.5, g.neckBottom + 0.024, fs * 0.72, 0.78);
  drawDirtLabel('강', g.riverLeft.x - 0.055, g.riverLeft.y + 0.03, fs * 0.72, 0.75);
  drawDirtLabel('강', g.riverRight.x + 0.055, g.riverRight.y + 0.03, fs * 0.72, 0.75);
  drawDirtLabel('수비 권길', 0.5, 0.73, fs * 1.05, 0.8);
  drawDirtLabel('문(입구)', 0.5, g.sqBottom + 0.072, fs * 0.86, 0.85);
  drawDirtLabel('바깥', 0.075, 0.3, fs * 0.7, 0.72);
  drawDirtLabel('바깥마당', 0.078, 0.73, fs * 0.66, 0.7);
  drawDirtLabel('바깥마당', 0.922, 0.73, fs * 0.66, 0.7);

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

// 아군(연두색) · 적군(빨간색) 팀 머리띠 + 바람에 펄럭이는 매듭 꼬리
function drawTeamHeadband(ctx, headY, headR, isAlly, timeSec, animSeed) {
  const fill = isAlly ? '#76ff03' : '#ff1744';
  const hi = isAlly ? '#d9ff8f' : '#ff8a80';
  const stroke = isAlly ? '#184208' : '#4a040c';
  const flutter = Math.sin(timeSec * 11 + (animSeed || 0)) * 2.4;

  ctx.save();
  // 펄럭이는 뒤쪽 머리띠 꼬리 2가닥
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 4.8;
  ctx.beginPath();
  ctx.moveTo(-headR + 1, headY - 2.2);
  ctx.quadraticCurveTo(-headR - 5.5, headY - 3 + flutter * 0.6, -headR - 9.5, headY - 0.5 + flutter);
  ctx.moveTo(-headR + 1, headY - 0.5);
  ctx.quadraticCurveTo(-headR - 4.5, headY + 2 + flutter * 0.5, -headR - 8.5, headY + 4.2 + flutter * 0.8);
  ctx.stroke();

  ctx.strokeStyle = fill;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-headR + 1, headY - 2.2);
  ctx.quadraticCurveTo(-headR - 5.5, headY - 3 + flutter * 0.6, -headR - 9.5, headY - 0.5 + flutter);
  ctx.moveTo(-headR + 1, headY - 0.5);
  ctx.quadraticCurveTo(-headR - 4.5, headY + 2 + flutter * 0.5, -headR - 8.5, headY + 4.2 + flutter * 0.8);
  ctx.stroke();

  // 이마를 감싸는 선명한 머리띠 본체
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-headR - 0.8, headY - 4.8, (headR + 0.8) * 2, 4.6, 2.2);
  ctx.fill();
  ctx.stroke();

  // 상단 하이라이트 띠
  ctx.fillStyle = hi;
  ctx.fillRect(-headR + 2, headY - 4.0, (headR - 2) * 2, 1.3);
  ctx.restore();
}

// Draw Expressive Animated Unit on Dirt Court
window.drawUnitSprite = function (ctx, w, h, u, timeSec, isAlly) {
  const px = u.x * w;
  const py = u.y * h;
  const rPx = u.radius * w;
  const ally = isAlly !== undefined ? !!isAlly : u.team === 'blue';

  ctx.save();
  ctx.translate(px, py);

  // 1. Summon 1.0s Clash Royale Clock State
  if (u.spawnDelay > 0) {
    const prog = 1 - u.spawnDelay / 0.85;
    ctx.globalAlpha = 0.55 + prog * 0.45;
  }

  // 2. Late-afternoon angled ground shadow
  ctx.save();
  ctx.fillStyle = 'rgba(22, 12, 5, 0.38)';
  ctx.beginPath();
  ctx.ellipse(-rPx * 0.45, rPx * 0.55, rPx * 1.05, rPx * 0.48, -0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3. Glowing Square Base Ring (아군: 연두색, 적군: 빨간색, 암행어사: 보라색 아우라 강조)
  ctx.save();
  const baseHalf = rPx * 0.88;
  ctx.shadowColor = u.isIron ? '#b388ff' : ally ? '#76ff03' : '#ff1744';
  ctx.shadowBlur = u.isIron ? 18 : 11;
  ctx.strokeStyle = u.isIron ? '#b388ff' : ally ? '#76ff03' : '#ff4d4d';
  ctx.lineWidth = u.isIron ? 3.2 : 2.6;
  ctx.strokeRect(-baseHalf, -baseHalf * 0.65 + rPx * 0.32, baseHalf * 2, baseHalf * 1.3);
  ctx.restore();

  // Active-skill ready shimmer for ally units
  if (ally && u.spawnDelay <= 0 && u.dashCooldown <= 0) {
    ctx.save();
    const pulse = 0.5 + 0.5 * Math.sin(timeSec * 6 + u.animSeed);
    ctx.strokeStyle = `rgba(118, 255, 3, ${0.35 + pulse * 0.45})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, rPx * 0.25, rPx * (1.06 + pulse * 0.1), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Iron Runner (암행어사) / Counter-Runner (역습) / Rage Aura Ring
  if (u.isIron || u.rageTimer > 0 || u.counterRunner) {
    ctx.save();
    const grd = ctx.createRadialGradient(0, rPx * 0.1, rPx * 0.2, 0, rPx * 0.1, rPx * 1.45);
    if (u.rageTimer > 0) {
      grd.addColorStop(0, 'rgba(224, 64, 251, 0.32)');
      grd.addColorStop(1, 'rgba(224, 64, 251, 0)');
    } else if (u.isIron) {
      // 암행어사 강함 = 보라색 아우라 (발밑 글씨 없이 한눈에 구분)
      grd.addColorStop(0, 'rgba(179, 136, 255, 0.45)');
      grd.addColorStop(0.55, 'rgba(124, 77, 255, 0.28)');
      grd.addColorStop(1, 'rgba(124, 77, 255, 0)');
    } else {
      grd.addColorStop(0, 'rgba(0, 229, 255, 0.28)');
      grd.addColorStop(1, 'rgba(0, 229, 255, 0)');
    }
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.arc(0, rPx * 0.1, rPx * 1.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = u.rageTimer > 0 ? 'rgba(224, 64, 251, 0.85)' : u.isIron ? 'rgba(179, 136, 255, 0.95)' : 'rgba(64, 224, 255, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.arc(0, rPx * 0.2, rPx * 1.28, timeSec * 5.5, timeSec * 5.5 + Math.PI * 1.75);
    ctx.stroke();
    ctx.restore();
  }

  // 발은 선 뒤에 고정하고 손만 선 너머로 뻗어 공격하는 연출!
  const atkSwing = u.atkAnim > 0 ? Math.sin(u.atkAnim * Math.PI) : 0;
  if (atkSwing > 0.05 && u.atkAcrossLine && Number.isFinite(u.atkTargetX) && Number.isFinite(u.atkTargetY)) {
    const dx = (u.atkTargetX - u.x) * w;
    const dy = (u.atkTargetY - u.y) * h;
    const reach = Math.min(1, atkSwing * 1.15);
    const hx = dx * reach;
    const hy = dy * reach - rPx * 0.12;
    ctx.save();
    // 뻗어 나가는 팔
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1d1108';
    ctx.lineWidth = Math.max(7, rPx * 0.44);
    ctx.beginPath();
    ctx.moveTo(0, -rPx * 0.15);
    ctx.lineTo(hx, hy);
    ctx.stroke();

    ctx.strokeStyle = '#f0bc8c';
    ctx.lineWidth = Math.max(4.4, rPx * 0.28);
    ctx.beginPath();
    ctx.moveTo(0, -rPx * 0.15);
    ctx.lineTo(hx, hy);
    ctx.stroke();

    // 팀 손목 아대 (연두 / 빨강)
    ctx.strokeStyle = ally ? '#76ff03' : '#ff1744';
    ctx.lineWidth = Math.max(5.5, rPx * 0.34);
    ctx.beginPath();
    ctx.moveTo(hx * 0.68, -rPx * 0.15 + (hy + rPx * 0.15) * 0.68);
    ctx.lineTo(hx * 0.82, -rPx * 0.15 + (hy + rPx * 0.15) * 0.82);
    ctx.stroke();

    // 선 너머 적을 가격/잡는 주먹
    ctx.fillStyle = '#f0bc8c';
    ctx.strokeStyle = '#1d1108';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(hx, hy, Math.max(5.5, rPx * 0.34), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 타격 충격 링
    ctx.strokeStyle = ally ? 'rgba(118, 255, 3, 0.85)' : 'rgba(255, 82, 82, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(hx, hy, Math.max(8, rPx * 0.55) * reach, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Animation offsets: 깽깽이 한발 뛰기 / 두 발 질주 / 스쿼시&스트레치 / 넉백
  const speedMag = Math.hypot(u.vx || 0, u.vy || 0);
  const walkPhase = timeSec * (u.isIron ? 17 : u.hopping ? 9.5 : 12.5) + u.animSeed;
  const bounce = speedMag > 0.005 ? Math.abs(Math.sin(walkPhase)) : 0;
  const bobY =
    speedMag > 0.005
      ? u.hopping
        ? bounce * -10.5
        : bounce * -5.2
      : Math.sin(timeSec * 4.2 + u.animSeed) * -1.4;
  const hopTilt = u.hopping && speedMag > 0.005 ? Math.sin(walkPhase) * 0.16 : 0;
  const runLean = Math.max(-0.15, Math.min(0.15, (u.vx || 0) * 1.1));
  const knockTilt = u.knockTimer > 0 ? Math.sin(u.knockTimer * 28) * 0.55 : 0;
  // 돌풍 스턴: 넘어진 자세로 기울었다가 서서히 일어남
  const stunTilt = u.stunTimer > 0 ? (u.animSeed % 2 < 1 ? 1 : -1) * 0.82 * Math.min(1, u.stunTimer * 2.2) : 0;
  const stretchY = 1 + bounce * 0.08 + atkSwing * 0.12 + (u.jumpArc || 0) * 0.14;
  const squashX = 1 / Math.sqrt(stretchY) + atkSwing * 0.08;

  ctx.save();
  ctx.translate(0, bobY - (u.jumpArc || 0) * h * 0.085);
  ctx.rotate(knockTilt + stunTilt + hopTilt + runLean);

  const scale = (rPx / 17.5) * (u.isIron ? 1.15 : 1.0);
  ctx.scale(scale * squashX, scale * stretchY);

  // 암행어사 각성 시 펄럭이는 보라 망토!
  if (u.isIron) {
    const capeWave = Math.sin(timeSec * 14 + u.animSeed) * 3.5;
    ctx.save();
    ctx.fillStyle = '#7e57c2';
    ctx.strokeStyle = '#311b92';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, -4);
    ctx.quadraticCurveTo(-17, 5 + capeWave * 0.5, -15, 16 + capeWave);
    ctx.lineTo(15, 16 - capeWave * 0.7);
    ctx.quadraticCurveTo(17, 5 - capeWave * 0.5, 8, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Character-specific illustrated body
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = '#1d1108';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const legSwing = speedMag > 0.005 ? Math.sin(walkPhase) * 5.4 : 0;
  // 깽깽이(한 발): 한 발로 폴짝 뛰고 다른 다리는 접어 올린다. 암행어사는 두 발 질주.
  const drawFeet = (fill, rx, ry, spread, baseY, swingK) => {
    ctx.fillStyle = fill;
    if (u.hopping) {
      const foldLift = speedMag > 0.005 ? Math.abs(Math.sin(walkPhase)) * 2.2 : 0;
      // 접어 올린 다리 (허벅지+정강이 접힘)
      ctx.strokeStyle = '#1d1108';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(2.5, baseY - 5.5);
      ctx.lineTo(7.5, baseY - 4.5 - foldLift);
      ctx.lineTo(6.5, baseY - 0.5 - foldLift);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(7, baseY - 0.5 - foldLift, rx * 0.85, ry * 0.85, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 땅을 딛는 한 발
      ctx.beginPath();
      ctx.ellipse(-1, baseY + 0.5, rx * 1.05, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(-spread, baseY + legSwing * swingK, rx, ry, 0, 0, Math.PI * 2);
      ctx.ellipse(spread, baseY - legSwing * swingK, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.lineWidth = 2.2;
  };
  let headY = -11;
  let headR = 9.5;

  if (u.cardId === 'nalssen' || u.cardId === 'twins') {
    // 가위 계열: 날쌘·쌍둥이 소녀는 양갈래 머리+멜빵치마, 쌍둥이 소년은 초록모자
    const isGirl = u.cardId === 'nalssen' || u.twinIdx === 1;
    if (isGirl) {
      const hairWave = Math.sin(timeSec * 11 + u.animSeed) * 1.6;
      ctx.fillStyle = '#2b1a0e';
      ctx.beginPath();
      // 양갈래 댕기머리 (날쌘·쌍둥이 소녀 공통)
      ctx.ellipse(-10, -4 + hairWave * 0.5, 3.2, 7.5, 0.18, 0, Math.PI * 2);
      ctx.ellipse(10, -4 - hairWave * 0.5, 3.2, 7.5, -0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 빨간 댕기 리본 양쪽
      ctx.fillStyle = '#e74c3c';
      ctx.beginPath();
      ctx.moveTo(-9, -12);
      ctx.lineTo(-14, -15);
      ctx.lineTo(-13, -9);
      ctx.closePath();
      ctx.moveTo(9, -12);
      ctx.lineTo(14, -15);
      ctx.lineTo(13, -9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // Sneakers & Legs (깽깽이는 한 발)
    drawFeet('#ffffff', 4.2, 2.7, 5, 11, 0.5);

    if (isGirl) {
      // 멜빵치마: 날쌘 노랑 상의+파랑 치마 / 쌍둥이 소녀 주황 상의+청록 치마 (멜빵바지 팀색 치마와 구분)
      const topColor = u.cardId === 'nalssen' ? '#ffd54f' : '#ffb74d';
      const skirtColor = u.cardId === 'nalssen' ? '#3f51b5' : '#00897b';
      const skirtDark = u.cardId === 'nalssen' ? '#283593' : '#00695c';
      ctx.fillStyle = topColor;
      ctx.beginPath();
      ctx.roundRect(-9.5, -4.5, 19, 8, 4.5);
      ctx.fill();
      ctx.stroke();
      // 아래로 퍼지는 치마
      ctx.fillStyle = skirtColor;
      ctx.beginPath();
      ctx.moveTo(-8, 1);
      ctx.lineTo(8, 1);
      ctx.lineTo(12.5, 11.5);
      ctx.lineTo(-12.5, 11.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 치마 주름 + 허리띠
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-4, 2.5);
      ctx.lineTo(-6, 10.5);
      ctx.moveTo(0, 2.5);
      ctx.lineTo(0, 11);
      ctx.moveTo(4, 2.5);
      ctx.lineTo(6, 10.5);
      ctx.stroke();
      ctx.fillStyle = skirtDark;
      ctx.fillRect(-8, 1, 16, 2.4);
      // 멜빵 어깨끈 + 단추
      ctx.strokeStyle = skirtColor;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-5.5, -4);
      ctx.lineTo(-5.5, 1.5);
      ctx.moveTo(5.5, -4);
      ctx.lineTo(5.5, 1.5);
      ctx.stroke();
      ctx.fillStyle = '#f39c12';
      ctx.beginPath();
      ctx.arc(-5.5, 1.8, 1.6, 0, Math.PI * 2);
      ctx.arc(5.5, 1.8, 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1d1108';
      ctx.lineWidth = 2.2;
    } else {
      // 쌍둥이 소년: 노랑 재킷 + 팀색 멜빵바지
      ctx.fillStyle = '#ffd54f';
      ctx.beginPath();
      ctx.roundRect(-9.5, -4.5, 19, 12.5, 4.5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = ally ? '#2e7d32' : '#c0392b';
      ctx.beginPath();
      ctx.roundRect(-7.2, 0, 14.4, 10, 3);
      ctx.fill();
      ctx.stroke();
    }

    // Swinging arms
    ctx.fillStyle = '#f5cba7';
    ctx.beginPath();
    ctx.arc(-10.5, 2 - legSwing * 0.45, 3.4, 0, Math.PI * 2);
    ctx.arc(10.5 + atkSwing * 7, 2 + legSwing * 0.45 - atkSwing * 5, 3.8 + atkSwing * 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = '#f5cba7';
    ctx.beginPath();
    ctx.arc(0, -11, 9.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (isGirl) {
      // 양갈래 머리 윗부분 (모자 없이 댕기가 보이게)
      ctx.fillStyle = '#2b1a0e';
      ctx.beginPath();
      ctx.arc(0, -13, 9.9, Math.PI, 0);
      ctx.quadraticCurveTo(0, -16.5, -9.9, -13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      // 쌍둥이 소년 초록 모자
      ctx.fillStyle = '#1e824c';
      ctx.beginPath();
      ctx.arc(0, -13, 9.9, Math.PI, 0);
      ctx.lineTo(13.5, -11);
      ctx.lineTo(-10, -13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Rosy cheeks, eyes & shouting mouth
    ctx.fillStyle = 'rgba(255, 110, 110, 0.42)';
    ctx.beginPath();
    ctx.ellipse(-5.5, -8.5, 2, 1.2, 0, 0, Math.PI * 2);
    ctx.ellipse(5.5, -8.5, 2, 1.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a0f07';
    ctx.beginPath();
    ctx.arc(-3.2, -10, 1.5, 0, Math.PI * 2);
    ctx.arc(3.5, -10, 1.5, 0, Math.PI * 2);
    ctx.fill();
    if (atkSwing > 0.15) {
      ctx.fillStyle = '#b71c1c';
      ctx.beginPath();
      ctx.arc(0.2, -6.5, 2.3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0.2, -7.2, 2.2, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  } else if (u.cardId === 'cheonha' || u.cardId === 'dolsoe') {
    const isDolsoe = u.cardId === 'dolsoe';
    headY = -13;
    headR = 10.4;
    // Bare muscular feet (깽깽이는 한 발)
    drawFeet('#e5a97c', 4.9, 3.1, 7, 12, 0.35);

    // 장사(남): 넓은 어깨 도복 / 멜빵바지(여): 앞으로 숙인 멜빵 돌격 자세 + 먼지 꼬리
    if (isDolsoe && speedMag > 0.005) {
      ctx.fillStyle = 'rgba(213, 190, 151, 0.75)';
      ctx.beginPath();
      ctx.arc(-15, 11, 4.6, 0, Math.PI * 2);
      ctx.arc(-20, 12.5, 3.4, 0, Math.PI * 2);
      ctx.arc(15, 12, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = isDolsoe ? '#c94f7c' : '#fbfaf5'; // 멜빵바지 분홍 저고리풍 상의
    ctx.beginPath();
    if (isDolsoe) {
      ctx.moveTo(-12.5, 11.5);
      ctx.lineTo(-9, -5);
      ctx.lineTo(13, -7.5);
      ctx.lineTo(14.5, 11.5);
      ctx.closePath();
    } else {
      ctx.roundRect(-16.5, -6, 33, 17.5, 7);
    }
    ctx.fill();
    ctx.stroke();

    if (!isDolsoe) {
      // 장사 씨름 도복: 도복 깃 + 굵은 허리띠
      ctx.beginPath();
      ctx.moveTo(-7, -6);
      ctx.lineTo(0, 3.5);
      ctx.lineTo(7, -6);
      ctx.strokeStyle = '#1c1209';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = ally ? '#388e3c' : '#c0392b';
      ctx.fillRect(-15.5, 5, 31, 4.6);
      ctx.strokeRect(-15.5, 5, 31, 4.6);
    } else {
      // 멜빵바지: 멜빵치마 (어깨끈 + 넓게 퍼지는 치마, 물결 밑단이라 바지로 안 보임)
      ctx.fillStyle = ally ? '#2e7d32' : '#7f1d1d';
      ctx.beginPath();
      ctx.moveTo(-10.5, 0);
      ctx.lineTo(11.5, 0);
      ctx.lineTo(17.5, 11);
      ctx.quadraticCurveTo(13, 14.5, 8.5, 11.8);
      ctx.quadraticCurveTo(4.5, 14.5, 0.5, 11.8);
      ctx.quadraticCurveTo(-3.5, 14.5, -7.5, 11.8);
      ctx.quadraticCurveTo(-12, 14.5, -16.5, 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 치마 주름(부채꼴) + 밑단 흰 테두리 + 허리띠
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-5, 1.5);
      ctx.lineTo(-10, 10.5);
      ctx.moveTo(0.5, 1.5);
      ctx.lineTo(0.5, 11);
      ctx.moveTo(6, 1.5);
      ctx.lineTo(11, 10.5);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-16, 10.6);
      ctx.quadraticCurveTo(-12, 13.8, -7.5, 11.2);
      ctx.quadraticCurveTo(-3.5, 13.8, 0.5, 11.2);
      ctx.quadraticCurveTo(4.5, 13.8, 8.5, 11.2);
      ctx.quadraticCurveTo(13, 13.8, 17, 10.6);
      ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(-10.5, 0, 22, 2.6);
      // 멜빵 어깨끈 + 단추
      ctx.strokeStyle = ally ? '#2e7d32' : '#7f1d1d';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(-8, -5.5);
      ctx.lineTo(-8, 1);
      ctx.moveTo(9.5, -7);
      ctx.lineTo(9.5, 1);
      ctx.stroke();
      ctx.fillStyle = '#f39c12';
      ctx.beginPath();
      ctx.arc(-8, 1.3, 1.7, 0, Math.PI * 2);
      ctx.arc(9.5, 1.3, 1.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1d1108';
      ctx.lineWidth = 2.2;
    }

    // Giant Punching Fist!
    const punchExtend = atkSwing * 12;
    ctx.fillStyle = '#e5a97c';
    ctx.strokeStyle = '#1d1108';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-14.5, 2, 4.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    // 장사는 더 큰 손바닥, 멜빵바지는 앞으로 뻗는 주먹
    ctx.arc(14.5 + punchExtend * 0.45, 1 - punchExtend * 0.72, (isDolsoe ? 5.4 : 7) + atkSwing * 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 멜빵바지 긴 머리 (얼굴 양옆으로 흘러내림)
    if (isDolsoe) {
      const hairWave2 = Math.sin(timeSec * 12 + u.animSeed) * 1.5;
      ctx.fillStyle = '#2b1a0e';
      ctx.beginPath();
      ctx.ellipse(-10.5, -5 + hairWave2 * 0.4, 3.6, 9, 0.14, 0, Math.PI * 2);
      ctx.ellipse(10.5, -5 - hairWave2 * 0.4, 3.6, 9, -0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Head
    ctx.fillStyle = isDolsoe ? '#f0bc8c' : '#e5a97c';
    ctx.beginPath();
    ctx.arc(0, -13, 10.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hair: 장사 상투+수염 / 멜빵바지 댕기+머리띠 꼬리
    ctx.fillStyle = '#1e140b';
    ctx.beginPath();
    ctx.arc(0, -15, 10.4, Math.PI * 1.05, -0.05);
    ctx.fill();
    if (!isDolsoe) {
      ctx.beginPath();
      ctx.arc(0, -25.5, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2b1a0e';
      ctx.beginPath();
      ctx.arc(0, -6.5, 7.6, 0.12 * Math.PI, 0.88 * Math.PI);
      ctx.quadraticCurveTo(0, -0.5, -7.2, -8.5);
      ctx.closePath();
      ctx.fill();
    } else {
      const tailWave = Math.sin(timeSec * 13 + u.animSeed) * 2.2;
      ctx.fillStyle = ally ? '#76ff03' : '#ff1744';
      ctx.beginPath();
      ctx.moveTo(-9.5, -16);
      ctx.quadraticCurveTo(-17, -13 + tailWave, -19, -6 + tailWave);
      ctx.lineTo(-13.5, -7.5);
      ctx.quadraticCurveTo(-12, -12, -8.5, -12.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(9.5, -16);
      ctx.quadraticCurveTo(16, -18 - tailWave, 19, -13 - tailWave);
      ctx.lineTo(13.5, -11);
      ctx.quadraticCurveTo(11.5, -14, 8.5, -12.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 빨간 댕기 리본 + 볼터치
      ctx.fillStyle = '#e74c3c';
      ctx.beginPath();
      ctx.moveTo(8, -20);
      ctx.lineTo(14.5, -23.5);
      ctx.lineTo(13.5, -16.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 110, 110, 0.45)';
      ctx.beginPath();
      ctx.ellipse(-6.8, -9, 2.2, 1.3, 0, 0, Math.PI * 2);
      ctx.ellipse(6.8, -9, 2.2, 1.3, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fierce eyebrows, eyes & battle shout mouth
    ctx.strokeStyle = '#140b04';
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(-6.2, -15);
    ctx.lineTo(-2, -13.3);
    ctx.moveTo(6.2, -15);
    ctx.lineTo(2, -13.3);
    ctx.stroke();
    ctx.fillStyle = '#140b04';
    ctx.beginPath();
    ctx.arc(-3.5, -11.8, 1.6, 0, Math.PI * 2);
    ctx.arc(3.5, -11.8, 1.6, 0, Math.PI * 2);
    ctx.fill();
    if (atkSwing > 0.12) {
      ctx.fillStyle = '#9b1c1c';
      ctx.beginPath();
      ctx.ellipse(0, -7.8, 3.2, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else {
    // 보 계열: 똘똘(안경 소년) & 구슬(양갈래 댕기 소녀)
    const isMarble = u.cardId === 'marble';
    if (isMarble) {
      const hairWave3 = Math.sin(timeSec * 11 + u.animSeed) * 1.5;
      ctx.fillStyle = '#2b1a0e';
      ctx.beginPath();
      ctx.ellipse(-10, -4 + hairWave3 * 0.5, 3.2, 7.5, 0.18, 0, Math.PI * 2);
      ctx.ellipse(10, -4 - hairWave3 * 0.5, 3.2, 7.5, -0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e74c3c';
      ctx.beginPath();
      ctx.moveTo(-9, -12);
      ctx.lineTo(-14, -15);
      ctx.lineTo(-13, -9);
      ctx.closePath();
      ctx.moveTo(9, -12);
      ctx.lineTo(14, -15);
      ctx.lineTo(13, -9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    drawFeet('#34495e', 3.9, 2.6, 4.5, 11, 0.4);

    // Sweater / Vest
    ctx.fillStyle = isMarble ? '#16a085' : ally ? '#2e7d32' : '#b33939';
    ctx.beginPath();
    ctx.roundRect(-9.5, -4, 19, 13, 4);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = '#f5cba7';
    ctx.beginPath();
    ctx.arc(0, -11, 9.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hair / Cap
    ctx.fillStyle = isMarble ? '#2980b9' : '#3b2313';
    ctx.beginPath();
    ctx.arc(0, -13.5, 9.8, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    if (!isMarble) {
      // Round Glasses + bright eyes!
      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(-3.6, -10.4, 3.4, 0, Math.PI * 2);
      ctx.arc(3.6, -10.4, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#140b04';
      ctx.beginPath();
      ctx.arc(-3.6, -10.4, 1.2, 0, Math.PI * 2);
      ctx.arc(3.6, -10.4, 1.2, 0, Math.PI * 2);
      ctx.fill();

      // Wooden Y-Slingshot
      ctx.strokeStyle = '#8c5425';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(11, 5);
      ctx.lineTo(11, -1 - atkSwing * 2);
      ctx.lineTo(8, -6 - atkSwing * 2);
      ctx.moveTo(11, -1 - atkSwing * 2);
      ctx.lineTo(14, -6 - atkSwing * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#140b04';
      ctx.beginPath();
      ctx.arc(-3.2, -10, 1.5, 0, Math.PI * 2);
      ctx.arc(3.2, -10, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 110, 110, 0.45)';
      ctx.beginPath();
      ctx.ellipse(-6, -7.5, 2, 1.2, 0, 0, Math.PI * 2);
      ctx.ellipse(6, -7.5, 2, 1.2, 0, 0, Math.PI * 2);
      ctx.fill();
      // Glowing Glass Marble in hand
      ctx.fillStyle = '#4fc3f7';
      ctx.beginPath();
      ctx.arc(12, -1 - atkSwing * 6, 4.8 + atkSwing * 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // 모든 선수에게 아군(연두색) / 적군(빨간색) 머리띠 착용!
  drawTeamHeadband(ctx, headY, headR, ally, timeSec, u.animSeed);

  ctx.restore(); // end body transform

  // 4. Summon Radial Clock Overlay
  if (u.spawnDelay > 0) {
    const ratio = u.spawnDelay / 0.6;
    const cyClock = -rPx * 1.9;
    ctx.save();
    ctx.fillStyle = 'rgba(20, 12, 6, 0.82)';
    ctx.beginPath();
    ctx.arc(0, cyClock, 10.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = ally ? '#76ff03' : '#ff5252';
    ctx.beginPath();
    ctx.moveTo(0, cyClock);
    ctx.arc(0, cyClock, 8.2, -Math.PI / 2, -Math.PI / 2 + (1 - ratio) * Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    // 5. 머리 위 크게 보이는 [묵찌빠 아이콘 + 짧은 이름] 배지 + 체력바!
    const hpPct = Math.max(0, Math.min(1, u.hp / u.maxHp));
    const rpsIcon = u.rps === 'scissors' ? '✂' : u.rps === 'rock' ? '✊' : '🖐';
    const rpsBg = u.rps === 'scissors' ? '#1e824c' : u.rps === 'rock' ? '#d35400' : '#1976d2';
    const dprScale = Math.max(1, w / 390);
    const pillH = 17 * dprScale;
    const iconR = 9 * dprScale;
    // 왕관 없이 캐릭터 이름만, 조금 작게
    const labelText = u.name;

    ctx.save();
    ctx.font = `900 ${Math.round(10.5 * dprScale)}px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif`;
    const textW = ctx.measureText(labelText).width;
    const pillW = Math.max(48 * dprScale, iconR * 2 + textW + 11 * dprScale);
    const badgeY = -rPx * 1.72 - pillH * 0.65;

    // 이름표: 두꺼운 테두리 없이 반투명 배경만 최소로
    ctx.fillStyle = 'rgba(18, 10, 4, 0.55)';
    ctx.beginPath();
    ctx.roundRect(-pillW / 2, badgeY - pillH / 2, pillW, pillH, pillH / 2);
    ctx.fill();

    // 머리 위 묵찌빠 원형 아이콘 (왼쪽, 유지)
    const iconX = -pillW / 2 + iconR * 0.92;
    ctx.fillStyle = rpsBg;
    ctx.beginPath();
    ctx.arc(iconX, badgeY, iconR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = `900 ${Math.round(10.5 * dprScale)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(rpsIcon, iconX, badgeY + 0.6 * dprScale);

    // 짧은 특성 이름만 (예: 날쌘, 장사, 똘똘, 멜빵바지, 쌍둥이, 구슬)
    ctx.font = `900 ${Math.round(10.5 * dprScale)}px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif`;
    ctx.fillStyle = u.isIron ? '#e1bee7' : ally ? '#e8ffbe' : '#ffd0d0';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, iconX + iconR + 4.5 * dprScale, badgeY + 0.5 * dprScale);

    // 바로 아래 깔끔한 체력바
    const barW = Math.max(36 * dprScale, rPx * 1.9);
    const barH = 5.5 * dprScale;
    const barY = badgeY + pillH / 2 + 3 * dprScale;
    ctx.fillStyle = 'rgba(18, 10, 5, 0.85)';
    ctx.beginPath();
    ctx.roundRect(-barW / 2 - 1.5, barY - 1.5, barW + 3, barH + 3, 3.5);
    ctx.fill();

    ctx.fillStyle = ally ? '#76ff03' : '#ff1744';
    ctx.beginPath();
    ctx.roundRect(-barW / 2, barY, barW * hpPct, barH, 2.5);
    ctx.fill();

    // 발밑 글씨 태그 없음 — 깽깽이는 한 발 애니, 암행어사는 보라색 아우라로 구분
    ctx.restore();
  }

  // Slow / Stun / Blind visual indicator
  if (u.stunTimer > 0) {
    ctx.fillStyle = '#ffea00';
    ctx.strokeStyle = 'rgba(40, 24, 4, 0.9)';
    ctx.lineWidth = 3;
    ctx.font = '900 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeText('💫스턴', 0, -rPx * 2.55);
    ctx.fillText('💫스턴', 0, -rPx * 2.55);
  } else if (u.blindTimer > 0) {
    ctx.fillStyle = '#e8d3a8';
    ctx.font = '900 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🌫눈 가림', 0, -rPx * 2.55);
  } else if (u.slowTimer > 0) {
    ctx.fillStyle = '#81d4fa';
    ctx.font = '900 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('💫둔화', 0, -rPx * 2.55);
  }

  ctx.restore();
};
