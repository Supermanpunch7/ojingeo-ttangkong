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
    desc: '긴 갈색 머리 휘날리며 파란 원피스로 달리는 날쌘! 삼각형 밑 목을 건너 각성, [보] 상대로 2.15배 크리티컬!',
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
    name: '천하장사',
    gender: 'male',
    cry: '비켜라!',
    rps: 'rock',
    rpsKor: '바위',
    cost: 4,
    type: 'unit',
    role: '씨름 탱커',
    desc: '빨간 체육복을 입은 통통한 씨름 탱커 천하장사! 묵직한 손바닥 밀치기로 선 너머 아웃! [가위] 천적!',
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
    name: '똘똘이',
    gender: 'male',
    cry: '받아라!',
    rps: 'paper',
    rpsKor: '보',
    cost: 3,
    type: 'unit',
    role: '새총 저격',
    desc: '큰 동그란 안경·새총·허리 주머니의 똘똘이! 멀리서 도토리 새총으로 적을 둔화·경직, [바위] 탱커 천적!',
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
    name: '멜빵치마',
    gender: 'female',
    cry: '돌격! 만세통이다!',
    rps: 'rock',
    rpsKor: '바위',
    cost: 5,
    type: 'unit',
    role: '직진 돌격수',
    desc: '갈색 포니테일에 데님 멜빵치마를 입은 직진 돌격수 멜빵치마! 싸움은 무시하고 만세통만 직진, 수비 문 출격 역습 최강!',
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
    desc: '초록 모자 소년과 긴 머리 소녀가 손잡은 남녀 쌍둥이 2인조! 가벼운 2코스트로 튀어나가 상대를 교란합니다.',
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
    desc: '파란 머리띠·초록 원피스에 파란 구슬과 주머니를 든 구슬의 유리 왕구슬! 뭉친 적들에게 범위 피해와 밀치기!',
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

// SVG Card Portraits (이미지 로딩 실패 시 폴백)
const getCardSVGFallback = function (cardId) {
  switch (cardId) {
    case 'cheonha':
      // 천하장사: 검은 짧은 머리 + 빨간 체육복 상하(흰 줄무늬) + 빨간 신발, 통통한 몸
      return `<svg viewBox="0 0 64 64">
        <g stroke="#17100b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M15 38 L7 47 M49 38 L57 47" stroke="#e62117" stroke-width="8"/>
          <circle cx="7" cy="48" r="4.6" fill="#f6c39a"/>
          <circle cx="57" cy="48" r="4.6" fill="#f6c39a"/>
          <path d="M20 50 h10 v8 h-10 Z M34 50 h10 v8 h-10 Z" fill="#e62117"/>
          <path d="M23 51 v6 M41 51 v6" stroke="#fff" stroke-width="1.8"/>
          <ellipse cx="24" cy="60" rx="6" ry="3" fill="#e62117"/>
          <ellipse cx="41" cy="60" rx="6" ry="3" fill="#e62117"/>
          <rect x="14" y="33" width="36" height="20" rx="7" fill="#e62117"/>
          <path d="M15 43 h34 M15 47 h34" stroke="#fff" stroke-width="2"/>
          <path d="M32 34 v18" stroke="#17100b" stroke-width="1.8"/>
          <path d="M17 37 l7 4 M47 37 l-7 4" stroke="#fff" stroke-width="2"/>
          <circle cx="18" cy="22" r="3.6" fill="#f6c39a"/>
          <circle cx="46" cy="22" r="3.6" fill="#f6c39a"/>
          <rect x="18" y="7" width="28" height="27" rx="12" fill="#f6c39a"/>
          <path d="M18 20 C18 8 25 5 32 5 C40 5 46 9 46 20 C42 15 22 15 18 20 Z" fill="#17100b"/>
          <circle cx="27" cy="23" r="1.7" fill="#17100b" stroke="none"/>
          <circle cx="37" cy="23" r="1.7" fill="#17100b" stroke="none"/>
          <ellipse cx="23" cy="27" rx="2.7" ry="1.8" fill="#f49b8a" stroke="none"/>
          <ellipse cx="41" cy="27" rx="2.7" ry="1.8" fill="#f49b8a" stroke="none"/>
          <path d="M28.5 28 Q32 31 35.5 28" fill="none" stroke-width="2"/>
        </g>
      </svg>`;
    case 'dolsoe':
      // 멜빵치마: 갈색 포니테일(흰 머리끈) + 데님 멜빵치마(금 단추) + 빨간 신발
      return `<svg viewBox="0 0 64 64">
        <g stroke="#17100b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M38 9 C45 2 55 5 56 12 C57 18 51 20 47 18 C52 15 49 10 43 11 C40 12 38 12 38 9 Z" fill="#4a2a16"/>
          <path d="M19 39 L11 48 M45 39 L53 48" stroke="#f6c39a" stroke-width="6"/>
          <circle cx="10" cy="49" r="4.5" fill="#f6c39a"/>
          <circle cx="54" cy="49" r="4.5" fill="#f6c39a"/>
          <path d="M25 53 v5 M39 53 v5" stroke="#f6c39a" stroke-width="5"/>
          <ellipse cx="24" cy="60" rx="5.5" ry="2.8" fill="#ef3b36"/>
          <ellipse cx="40" cy="60" rx="5.5" ry="2.8" fill="#ef3b36"/>
          <path d="M22 35 h20 l7 19 H15 Z" fill="#245b86"/>
          <path d="M25 39 L20 52 M32 39 v14 M39 39 l5 13" stroke="#7db3d9" stroke-width="1.7" fill="none"/>
          <path d="M23 31 v7 M41 31 v7" stroke="#245b86" stroke-width="5"/>
          <rect x="21" y="36" width="22" height="5" fill="#1d4a70"/>
          <circle cx="25" cy="38.5" r="2" fill="#f2b705" stroke="none"/>
          <circle cx="39" cy="38.5" r="2" fill="#f2b705" stroke="none"/>
          <circle cx="18" cy="22" r="3.5" fill="#f6c39a"/>
          <circle cx="46" cy="22" r="3.5" fill="#f6c39a"/>
          <rect x="18" y="8" width="28" height="26" rx="12" fill="#f6c39a"/>
          <path d="M18 20 C19 9 27 6 34 7 C42 8 46 12 46 20 C41 15 23 15 18 20 Z" fill="#4a2a16"/>
          <path d="M36 8 q4 -3 7 0" stroke="#fff" stroke-width="3" fill="none"/>
          <circle cx="27" cy="23" r="1.8" fill="#17100b" stroke="none"/>
          <circle cx="37" cy="23" r="1.8" fill="#17100b" stroke="none"/>
          <ellipse cx="23" cy="27" rx="2.5" ry="1.7" fill="#f49b8a" stroke="none"/>
          <ellipse cx="41" cy="27" rx="2.5" ry="1.7" fill="#f49b8a" stroke="none"/>
          <path d="M28.5 28 Q32 31 35.5 28" fill="none" stroke-width="2"/>
        </g>
      </svg>`;
    case 'nalssen':
      // 날쌘: 긴 갈색 머리 휘날림 + 파란 원피스 + 달리는 자세·바람/먼지
      return `<svg viewBox="0 0 64 64">
        <g stroke="#17100b" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 39 q8 -5 13 0 M6 49 q7 -6 13 -2 M51 51 q5 2 8 -2" fill="none" stroke-width="1.8"/>
          <path d="M36 15 C25 8 12 13 7 22 L15 24 L8 31 L18 31 C14 38 20 42 27 40 L34 34 Z" fill="#4a2a16"/>
          <path d="M38 52 L29 58 M47 52 L55 57" stroke="#f6c39a" stroke-width="5.5"/>
          <ellipse cx="27" cy="59" rx="5" ry="2.7" fill="#7a4a21" transform="rotate(-18 27 59)"/>
          <ellipse cx="57" cy="58" rx="5" ry="2.7" fill="#7a4a21" transform="rotate(18 57 58)"/>
          <path d="M34 34 h17 l4 20 H31 Z" fill="#2f6df6"/>
          <path d="M35 39 L27 45 M50 38 L58 34" stroke="#f6c39a" stroke-width="5.5"/>
          <circle cx="26" cy="46" r="3.8" fill="#f6c39a"/>
          <circle cx="59" cy="33" r="3.8" fill="#f6c39a"/>
          <rect x="31" y="12" width="25" height="24" rx="11" fill="#f6c39a"/>
          <path d="M31 23 C32 12 40 9 47 11 C53 13 56 17 56 24 C50 18 36 18 31 23 Z" fill="#4a2a16"/>
          <circle cx="40" cy="24" r="1.7" fill="#17100b" stroke="none"/>
          <circle cx="49" cy="24" r="1.7" fill="#17100b" stroke="none"/>
          <ellipse cx="36" cy="28" rx="2.4" ry="1.6" fill="#f49b8a" stroke="none"/>
          <ellipse cx="52" cy="28" rx="2.4" ry="1.6" fill="#f49b8a" stroke="none"/>
          <path d="M40 29 Q44.5 33 49 29" fill="none" stroke-width="2"/>
        </g>
      </svg>`;
    case 'twins':
      // 쌍둥이: 초록 모자 소년 + 긴 머리 소녀, 초록 티, 손잡고 나란히
      return `<svg viewBox="0 0 64 64">
        <g stroke="#17100b" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
          <path d="M37 20 C34 31 34 43 37 51 h15 c3 -8 3 -20 0 -31 Z" fill="#4a2a16"/>
          <path d="M14 43 L7 50 M50 43 L57 50" stroke="#f6c39a" stroke-width="5"/>
          <circle cx="6" cy="51" r="3.8" fill="#f6c39a"/>
          <circle cx="58" cy="51" r="3.8" fill="#f6c39a"/>
          <circle cx="32" cy="48" r="3.8" fill="#f6c39a"/>
          <path d="M17 53 l-3 6 M25 53 l3 6 M40 53 l-3 6 M48 53 l3 6" stroke="#f6c39a" stroke-width="4.5"/>
          <ellipse cx="13" cy="60" rx="4.5" ry="2.5" fill="#ef3b36"/>
          <ellipse cx="29" cy="60" rx="4.5" ry="2.5" fill="#ef3b36"/>
          <ellipse cx="36" cy="60" rx="4.5" ry="2.5" fill="#7a4a21"/>
          <ellipse cx="52" cy="60" rx="4.5" ry="2.5" fill="#7a4a21"/>
          <rect x="12" y="38" width="18" height="16" rx="3" fill="#19c37d"/>
          <rect x="35" y="38" width="18" height="16" rx="3" fill="#19c37d"/>
          <rect x="10" y="15" width="22" height="23" rx="10" fill="#f6c39a"/>
          <path d="M10 25 C11 15 17 12 21 12 C26 12 31 16 32 25 Z" fill="#19c37d"/>
          <rect x="34" y="15" width="22" height="23" rx="10" fill="#f6c39a"/>
          <path d="M34 25 C35 15 41 12 45 12 C50 12 55 16 56 25 C51 20 39 20 34 25 Z" fill="#4a2a16"/>
          <circle cx="17" cy="27" r="1.5" fill="#17100b" stroke="none"/>
          <circle cx="25" cy="27" r="1.5" fill="#17100b" stroke="none"/>
          <circle cx="41" cy="27" r="1.5" fill="#17100b" stroke="none"/>
          <circle cx="49" cy="27" r="1.5" fill="#17100b" stroke="none"/>
          <ellipse cx="14" cy="31" rx="2" ry="1.4" fill="#f49b8a" stroke="none"/>
          <ellipse cx="52" cy="31" rx="2" ry="1.4" fill="#f49b8a" stroke="none"/>
          <path d="M18 32 Q21 35 24 32 M42 32 Q45 35 48 32" fill="none" stroke-width="1.8"/>
        </g>
      </svg>`;
    case 'ttolttoli':
      // 똘똘이: 큰 동그란 안경 + 파란 옷 + 새총 + 허리 주머니 + 빨간 신발
      return `<svg viewBox="0 0 64 64">
        <g stroke="#17100b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M51 50 V34 M51 36 L44 25 M51 36 L58 25" fill="none" stroke="#8a5425" stroke-width="4"/>
          <path d="M24 53 v5 M39 53 v5" stroke="#245b86" stroke-width="6"/>
          <ellipse cx="23" cy="60" rx="5.5" ry="2.8" fill="#ef3b36"/>
          <ellipse cx="40" cy="60" rx="5.5" ry="2.8" fill="#ef3b36"/>
          <rect x="19" y="35" width="26" height="19" rx="5" fill="#1769c2"/>
          <path d="M19 47 L45 42" stroke="#7a4a21" stroke-width="3.5"/>
          <path d="M15 48 q-4 9 3 11 q8 1 8 -6 q0 -6 -5 -7 q-4 -1 -6 2 Z" fill="#d9bd8f"/>
          <path d="M18 46 q3 -3 6 0" fill="none" stroke-width="2"/>
          <path d="M20 40 L13 47 M44 40 L51 46" stroke="#f6c39a" stroke-width="5.5"/>
          <circle cx="12" cy="48" r="4" fill="#f6c39a"/>
          <circle cx="51" cy="47" r="4.2" fill="#f6c39a"/>
          <rect x="18" y="8" width="28" height="27" rx="12" fill="#f6c39a"/>
          <path d="M18 20 C19 9 27 6 32 6 C38 6 45 10 46 20 C41 15 23 15 18 20 Z" fill="#4a2a16"/>
          <circle cx="26.5" cy="24" r="6" fill="#fff" stroke-width="2.8"/>
          <circle cx="38.5" cy="24" r="6" fill="#fff" stroke-width="2.8"/>
          <circle cx="26.5" cy="24" r="2" fill="#17100b" stroke="none"/>
          <circle cx="38.5" cy="24" r="2" fill="#17100b" stroke="none"/>
          <ellipse cx="21" cy="30" rx="2.2" ry="1.5" fill="#f49b8a" stroke="none"/>
          <ellipse cx="43" cy="30" rx="2.2" ry="1.5" fill="#f49b8a" stroke="none"/>
          <path d="M29 31 Q32.5 34 36 31" fill="none" stroke-width="2"/>
        </g>
      </svg>`;
    case 'marble':
      // 구슬: 파란 머리띠 + 긴 검은 머리 + 초록 원피스 + 파란 구슬·주머니 + 웅크린 자세
      return `<svg viewBox="0 0 64 64">
        <g stroke="#17100b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M23 18 C19 31 19 45 23 55 h18 c4 -10 4 -24 0 -37 Z" fill="#2b1a12"/>
          <path d="M28 52 L19 58 M40 52 L48 58" stroke="#f6c39a" stroke-width="6"/>
          <ellipse cx="17" cy="60" rx="6" ry="2.8" fill="#7a4a21"/>
          <ellipse cx="51" cy="60" rx="5" ry="2.8" fill="#7a4a21"/>
          <path d="M24 35 h17 l6 19 H20 Z" fill="#0aa37e"/>
          <path d="M24 37 L45 51" stroke="#067a5e" stroke-width="4"/>
          <path d="M25 40 L16 45 M42 40 L50 47" stroke="#f6c39a" stroke-width="5.5"/>
          <circle cx="13" cy="43" r="7" fill="#35b6f2"/>
          <path d="M10 39 q4 3 2 8" stroke="#fff" stroke-width="2" fill="none"/>
          <path d="M48 48 q-3 8 4 10 q8 1 8 -5 q0 -6 -5 -7 q-5 -1 -7 2 Z" fill="#efe3cf"/>
          <circle cx="51" cy="48" r="4" fill="#f6c39a"/>
          <rect x="20" y="9" width="25" height="25" rx="11" fill="#f6c39a"/>
          <path d="M20 20 C21 10 27 7 32.5 7 C38 7 44 11 45 20 Z" fill="#1597d6"/>
          <circle cx="27.5" cy="23" r="1.7" fill="#17100b" stroke="none"/>
          <circle cx="37.5" cy="23" r="1.7" fill="#17100b" stroke="none"/>
          <ellipse cx="24" cy="27" rx="2.4" ry="1.6" fill="#f49b8a" stroke="none"/>
          <ellipse cx="41" cy="27" rx="2.4" ry="1.6" fill="#f49b8a" stroke="none"/>
          <path d="M29 28 Q32.5 31 36 28" fill="none" stroke-width="2"/>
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

// 캐릭터 원본 이미지(캐릭터 시트에서 그대로 크롭한 PNG) — 카드·인게임 공통 사용
// 이미지 데이터는 char-art-data.js의 base64 data URI에서 가져옴 (index.html에서 먼저 로드)
const CHAR_ART_DATA = window.CHAR_ART_DATA || {};
window.CHAR_ART = {
  cheonha: CHAR_ART_DATA.cheonha,
  dolsoe: CHAR_ART_DATA.dolsoe,
  nalssen: CHAR_ART_DATA.nalssen,
  twins: CHAR_ART_DATA.twins,
  ttolttoli: CHAR_ART_DATA.ttolttoli,
  marble: CHAR_ART_DATA.marble
};
const CHAR_IMG_SRC = {
  ...window.CHAR_ART,
  'twins-boy': CHAR_ART_DATA['twins-boy'],
  'twins-girl': CHAR_ART_DATA['twins-girl']
};
const CHAR_IMG = {};
for (const [key, src] of Object.entries(CHAR_IMG_SRC)) {
  if (!src) continue;
  const img = new Image();
  img.src = src;
  CHAR_IMG[key] = img;
}
// 로딩 완료된 캐릭터 이미지만 반환 (실패/미로딩이면 null → 기존 그리기 폴백)
window.getCharImg = function (cardId, twinIdx) {
  const key = cardId === 'twins' ? (twinIdx === 1 ? 'twins-girl' : 'twins-boy') : cardId;
  const img = CHAR_IMG[key];
  return img && img.complete && img.naturalWidth > 0 ? img : null;
};

// 카드 그림: 캐릭터는 원본 크롭 PNG 그대로, 로딩 실패 시 SVG 폴백이 드러남
window.getCardSVG = function (cardId) {
  const src = window.CHAR_ART[cardId];
  if (!src) return getCardSVGFallback(cardId);
  const name = (window.CARD_BY_ID[cardId] || {}).name || '';
  return `<span class="char-art-wrap"><img class="char-art-img" src="${src}" alt="${name}" draggable="false" onload="this.nextElementSibling.style.display='none'" onerror="this.remove()">${getCardSVGFallback(cardId)}</span>`;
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

  // 원본 크롭 PNG가 로딩됐으면 그대로 그린다 (통통 튐·기울임은 위 변환, 깽깽이는 폴짝+기울임)
  const charImg = window.getCharImg(u.cardId, u.twinIdx);
  if (charImg) {
    const ih = 43;
    const iw = (ih * charImg.naturalWidth) / charImg.naturalHeight;
    const lunge = atkSwing * 3;
    ctx.drawImage(charImg, -iw / 2 + lunge * 0.4, 14 - ih - lunge * 0.2, iw, ih);
    // 팀 구분은 발밑 링·이름표 색으로 유지 (이미지 머리 위 머리띠는 생략)
  } else {
  // Character-specific illustrated body (이미지 폴백)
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

  // 이미지 캐릭터 공통 얼굴: 동글 얼굴·볼터치·미소 (공격 시 입 벌림)
  const drawFace = (cy, r, skin = '#f6c39a') => {
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(0, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(244, 155, 138, 0.75)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.58, cy + r * 0.28, r * 0.2, r * 0.14, 0, 0, Math.PI * 2);
    ctx.ellipse(r * 0.58, cy + r * 0.28, r * 0.2, r * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#17100b';
    ctx.beginPath();
    ctx.arc(-r * 0.34, cy + r * 0.05, Math.max(1.25, r * 0.14), 0, Math.PI * 2);
    ctx.arc(r * 0.34, cy + r * 0.05, Math.max(1.25, r * 0.14), 0, Math.PI * 2);
    ctx.fill();
    if (atkSwing > 0.15) {
      ctx.fillStyle = '#9b1c1c';
      ctx.beginPath();
      ctx.ellipse(0, cy + r * 0.48, r * 0.24, r * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#17100b';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.arc(0, cy + r * 0.34, r * 0.34, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      ctx.lineWidth = 2.2;
    }
  };
  const drawHands = (lx, ly, rx, ry, r = 3.8) => {
    ctx.fillStyle = '#f6c39a';
    ctx.strokeStyle = '#17100b';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(lx, ly, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rx, ry, r + atkSwing * 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };

  if (u.cardId === 'cheonha') {
    // 천하장사: 빨간 체육복 상하·흰 줄무늬·빨간 신발, 통통한 몸
    headY = -12;
    headR = 10.2;
    drawFeet('#e62117', 5, 3, 6.5, 12, 0.35);
    ctx.fillStyle = '#e62117';
    ctx.beginPath();
    ctx.roundRect(-10, 5, 8, 8, 2.5);
    ctx.roundRect(2, 5, 8, 8, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-6, 6); ctx.lineTo(-6, 12);
    ctx.moveTo(6, 6); ctx.lineTo(6, 12);
    ctx.stroke();
    ctx.strokeStyle = '#17100b';
    ctx.lineWidth = 2.2;
    ctx.fillStyle = '#e62117';
    ctx.beginPath();
    ctx.roundRect(-14, -5, 28, 15, 6);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-13, 3); ctx.lineTo(13, 3);
    ctx.moveTo(-13, 6.5); ctx.lineTo(13, 6.5);
    ctx.moveTo(-12, -3); ctx.lineTo(-6, 1);
    ctx.moveTo(12, -3); ctx.lineTo(6, 1);
    ctx.stroke();
    ctx.strokeStyle = '#17100b';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(0, -4); ctx.lineTo(0, 9);
    ctx.stroke();
    ctx.lineWidth = 2.2;
    drawHands(-15, 4 - legSwing * 0.3, 15 + atkSwing * 7, 4 + legSwing * 0.3 - atkSwing * 5, 4.6);
    drawFace(-12, 10.2);
    ctx.fillStyle = '#17100b';
    ctx.beginPath();
    ctx.arc(0, -14.5, 10.2, Math.PI, 0);
    ctx.quadraticCurveTo(0, -17.5, -10.2, -14.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (u.cardId === 'dolsoe') {
    // 멜빵치마: 갈색 포니테일·흰 머리끈 + 데님 멜빵치마·금 단추 + 빨간 신발
    headY = -12;
    headR = 9.8;
    if (speedMag > 0.005) {
      ctx.fillStyle = 'rgba(213, 190, 151, 0.75)';
      ctx.beginPath();
      ctx.arc(-14, 11.5, 4, 0, Math.PI * 2);
      ctx.arc(14, 12, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    drawFeet('#ef3b36', 4.6, 2.8, 5.5, 12, 0.4);
    const ponyWave = Math.sin(timeSec * 12 + u.animSeed) * 1.8;
    ctx.fillStyle = '#4a2a16';
    ctx.beginPath();
    ctx.moveTo(5, -20);
    ctx.quadraticCurveTo(14, -25 + ponyWave, 17, -17 + ponyWave);
    ctx.quadraticCurveTo(12, -14, 8, -16);
    ctx.quadraticCurveTo(12, -19, 7, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#245b86';
    ctx.beginPath();
    ctx.moveTo(-8, -1);
    ctx.lineTo(8, -1);
    ctx.lineTo(13, 11.5);
    ctx.lineTo(-13, 11.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#7db3d9';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-4, 1); ctx.lineTo(-7, 10.5);
    ctx.moveTo(0, 1); ctx.lineTo(0, 11);
    ctx.moveTo(4, 1); ctx.lineTo(7, 10.5);
    ctx.stroke();
    ctx.fillStyle = '#1d4a70';
    ctx.fillRect(-8.5, -1.5, 17, 3);
    ctx.strokeStyle = '#245b86';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(-5.5, -5); ctx.lineTo(-5.5, 0);
    ctx.moveTo(5.5, -5); ctx.lineTo(5.5, 0);
    ctx.stroke();
    ctx.fillStyle = '#f2b705';
    ctx.beginPath();
    ctx.arc(-5.5, 0.2, 1.6, 0, Math.PI * 2);
    ctx.arc(5.5, 0.2, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#17100b';
    ctx.lineWidth = 2.2;
    drawHands(-12, 4 - legSwing * 0.35, 12 + atkSwing * 7, 4 + legSwing * 0.35 - atkSwing * 5, 4.2);
    drawFace(-12, 9.8);
    ctx.fillStyle = '#4a2a16';
    ctx.beginPath();
    ctx.arc(0, -14.5, 9.8, Math.PI, 0);
    ctx.quadraticCurveTo(0, -17.2, -9.8, -14.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(3.5, -20.5);
    ctx.quadraticCurveTo(6, -22, 8.5, -20.5);
    ctx.stroke();
    ctx.strokeStyle = '#17100b';
    ctx.lineWidth = 2.2;
  } else if (u.cardId === 'nalssen') {
    // 날쌘: 긴 갈색 머리 휘날림 + 파란 원피스 + 달리는 자세·바람
    headY = -12;
    headR = 9.4;
    const hairWave = Math.sin(timeSec * 13 + u.animSeed) * 1.8;
    ctx.fillStyle = '#4a2a16';
    ctx.beginPath();
    ctx.moveTo(2, -20);
    ctx.quadraticCurveTo(-12, -23 + hairWave, -17, -14 + hairWave);
    ctx.lineTo(-11, -12);
    ctx.lineTo(-16, -6 + hairWave);
    ctx.lineTo(-8, -7);
    ctx.quadraticCurveTo(-11, -1, -5, 0);
    ctx.lineTo(3, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (speedMag > 0.005) {
      ctx.strokeStyle = 'rgba(23,16,11,0.65)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-19, 4); ctx.quadraticCurveTo(-13, 1, -8, 4);
      ctx.moveTo(-18, 9); ctx.quadraticCurveTo(-13, 6, -9, 9);
      ctx.stroke();
      ctx.strokeStyle = '#17100b';
      ctx.lineWidth = 2.2;
    }
    drawFeet('#7a4a21', 4.4, 2.7, 5.5, 11.5, 0.65);
    ctx.fillStyle = '#2f6df6';
    ctx.beginPath();
    ctx.moveTo(-7.5, -4);
    ctx.lineTo(8.5, -4);
    ctx.lineTo(11, 11);
    ctx.lineTo(-9, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawHands(-11, 3 + legSwing * 0.5, 12 + atkSwing * 7, 1 - legSwing * 0.5 - atkSwing * 5, 3.8);
    drawFace(-12, 9.4);
    ctx.fillStyle = '#4a2a16';
    ctx.beginPath();
    ctx.arc(0, -14.2, 9.4, Math.PI, 0);
    ctx.quadraticCurveTo(0, -16.8, -9.4, -14.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (u.cardId === 'twins') {
    // 쌍둥이: 소년 초록 모자 / 소녀 긴 갈색 머리, 둘 다 초록 티
    const isGirl = u.twinIdx === 1;
    headY = -11.5;
    headR = 9.2;
    if (isGirl) {
      const hairWave = Math.sin(timeSec * 11 + u.animSeed) * 1.3;
      ctx.fillStyle = '#4a2a16';
      ctx.beginPath();
      ctx.ellipse(-8.5, -3 + hairWave * 0.4, 3.4, 8, 0.1, 0, Math.PI * 2);
      ctx.ellipse(8.5, -3 - hairWave * 0.4, 3.4, 8, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    drawFeet(isGirl ? '#7a4a21' : '#ef3b36', 4.2, 2.6, 5, 11.5, 0.55);
    ctx.fillStyle = '#19c37d';
    ctx.beginPath();
    ctx.roundRect(-9, -4, 18, 14, 3.5);
    ctx.fill();
    ctx.stroke();
    drawHands(-11, 4 - legSwing * 0.45, 11 + atkSwing * 7, 4 + legSwing * 0.45 - atkSwing * 5, 3.7);
    drawFace(-11.5, 9.2);
    ctx.fillStyle = isGirl ? '#4a2a16' : '#19c37d';
    ctx.beginPath();
    ctx.arc(0, -13.8, 9.2, Math.PI, 0);
    ctx.quadraticCurveTo(0, -16.2, -9.2, -13.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (u.cardId === 'ttolttoli') {
    // 똘똘이: 큰 동그란 안경 + 파란 옷 + 새총 + 허리 주머니 + 빨간 신발
    headY = -12;
    headR = 9.8;
    drawFeet('#ef3b36', 4.5, 2.7, 5.5, 12, 0.4);
    ctx.fillStyle = '#1769c2';
    ctx.beginPath();
    ctx.roundRect(-9.5, -4, 19, 15, 4);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#7a4a21';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-9, 7); ctx.lineTo(9, 4);
    ctx.stroke();
    ctx.strokeStyle = '#17100b';
    ctx.lineWidth = 2.2;
    // 허리 주머니
    ctx.fillStyle = '#d9bd8f';
    ctx.beginPath();
    ctx.moveTo(-13, 6);
    ctx.quadraticCurveTo(-15, 13, -9, 13.5);
    ctx.quadraticCurveTo(-4, 13, -5, 7);
    ctx.quadraticCurveTo(-9, 4.5, -13, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // 새총
    ctx.strokeStyle = '#8a5425';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(12, 8);
    ctx.lineTo(12, 0 - atkSwing * 2);
    ctx.lineTo(8.5, -6 - atkSwing * 2);
    ctx.moveTo(12, 0 - atkSwing * 2);
    ctx.lineTo(15.5, -6 - atkSwing * 2);
    ctx.stroke();
    ctx.strokeStyle = '#17100b';
    ctx.lineWidth = 2.2;
    drawHands(-11, 3, 12, 6 - atkSwing * 2, 3.8);
    drawFace(-12, 9.8);
    ctx.fillStyle = '#4a2a16';
    ctx.beginPath();
    ctx.arc(0, -14.5, 9.8, Math.PI, 0);
    ctx.quadraticCurveTo(0, -17.2, -9.8, -14.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // 큰 동그란 안경 (흰 눈동자 + 검은 눈)
    ctx.fillStyle = '#fff';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(-4.2, -11.5, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(4.2, -11.5, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#17100b';
    ctx.beginPath();
    ctx.arc(-4.2, -11.5, 1.6, 0, Math.PI * 2);
    ctx.arc(4.2, -11.5, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.2;
  } else {
    // 구슬: 파란 머리띠 + 긴 검은 머리 + 초록 원피스 + 파란 구슬·주머니 + 웅크린 자세
    headY = -12;
    headR = 9.4;
    const hairWave = Math.sin(timeSec * 11 + u.animSeed) * 1.2;
    ctx.fillStyle = '#2b1a12';
    ctx.beginPath();
    ctx.ellipse(-9, -2 + hairWave * 0.4, 3.6, 9, 0.08, 0, Math.PI * 2);
    ctx.ellipse(9, -2 - hairWave * 0.4, 3.6, 9, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawFeet('#7a4a21', 4.8, 2.7, 6.5, 12, 0.3);
    ctx.fillStyle = '#0aa37e';
    ctx.beginPath();
    ctx.moveTo(-8, -3);
    ctx.lineTo(8, -3);
    ctx.lineTo(12, 11);
    ctx.lineTo(-11, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#067a5e';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-7, -1); ctx.lineTo(9, 9);
    ctx.stroke();
    ctx.strokeStyle = '#17100b';
    ctx.lineWidth = 2.2;
    // 주머니 (오른손)
    ctx.fillStyle = '#efe3cf';
    ctx.beginPath();
    ctx.moveTo(9, 7);
    ctx.quadraticCurveTo(7, 13.5, 12.5, 13.5);
    ctx.quadraticCurveTo(17, 13, 15.5, 7.5);
    ctx.quadraticCurveTo(12, 5.5, 9, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawHands(-11, 4, 12, 7, 3.7);
    // 파란 구슬 (왼손)
    ctx.fillStyle = '#35b6f2';
    ctx.beginPath();
    ctx.arc(-12.5, 1 - atkSwing * 5, 5 + atkSwing * 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-14.5, -1.5 - atkSwing * 5);
    ctx.quadraticCurveTo(-11, 1 - atkSwing * 5, -13, 4 - atkSwing * 5);
    ctx.stroke();
    ctx.strokeStyle = '#17100b';
    ctx.lineWidth = 2.2;
    drawFace(-12, 9.4);
    ctx.fillStyle = '#1597d6';
    ctx.beginPath();
    ctx.arc(0, -14.2, 9.4, Math.PI, 0);
    ctx.quadraticCurveTo(0, -16.8, -9.4, -14.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 모든 선수에게 아군(연두색) / 적군(빨간색) 머리띠 착용!
  drawTeamHeadband(ctx, headY, headR, ally, timeSec, u.animSeed);
  } // end image fallback body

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
    const rpsBg = u.rps === 'scissors' ? '#f51d2d' : u.rps === 'rock' ? '#1267f2' : '#ffc400'; // 계열 아이콘: 바위 파랑·가위 빨강·보 노랑
    const dprScale = Math.max(1, w / 390);
    const pillH = 17 * dprScale;
    const iconR = 9 * dprScale;
    // 왕관 없이 캐릭터 이름만, 조금 작게
    const labelText = u.name;

    ctx.save();
    ctx.font = `900 ${Math.round(10.5 * dprScale)}px "Apple SD Gothic Neo", "Malgun Gothic", sans-serif`;
    const textW = ctx.measureText(labelText).width;
    const pillW = Math.max(48 * dprScale, iconR * 2 + textW + 11 * dprScale);
    const badgeY = (window.getCharImg(u.cardId, u.twinIdx) ? -rPx * 2.18 : -rPx * 1.72) - pillH * 0.65; // 원본 이미지 키만큼 이름표 위로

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

    ctx.fillStyle = u.rps === 'paper' ? '#3a2a00' : '#ffffff';
    ctx.font = `900 ${Math.round(10.5 * dprScale)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(rpsIcon, iconX, badgeY + 0.6 * dprScale);

    // 짧은 특성 이름만 (예: 날쌘, 천하장사, 똘똘이, 멜빵치마, 쌍둥이, 구슬)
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
