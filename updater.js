// 오징어 땅콩 자동 업그레이드 & PWA 앱 설치 매니저
// - GitHub main 커밋 시 version.json 이 자동 갱신되고, 폰에서 APK 재설치 없이 자동으로 최신 버전으로 업그레이드됩니다.
(function () {
  const CURRENT_VERSION = window.APP_VERSION || 'v1.4.7';
  const CURRENT_BUILD = window.APP_BUILD || CURRENT_VERSION;
  let pendingRemote = null;
  let upgrading = false;
  let deferredInstallPrompt = null;

  function updateVersionBadges() {
    document.querySelectorAll('[data-app-version]').forEach((el) => {
      el.textContent = CURRENT_VERSION;
    });
  }

  function showUpdateToast(text, clickable = false, onClick = null) {
    let el = document.getElementById('ojt-update-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'ojt-update-toast';
      el.className = 'ojt-update-toast';
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.classList.toggle('clickable', clickable);
    el.classList.add('show');
    el.onclick = clickable && onClick ? onClick : null;
    if (!clickable) {
      clearTimeout(el._hideTimer);
      el._hideTimer = setTimeout(() => el.classList.remove('show'), 3200);
    }
  }

  async function applyUpgrade(remote) {
    if (upgrading) return;
    const targetBuild = (remote && remote.build) || '';
    const targetVer = (remote && remote.version) || '최신 버전';
    // 동일 빌드에 대한 무한 새로고침 방지
    try {
      if (targetBuild && sessionStorage.getItem('ojt_upgraded_build') === targetBuild) return;
      if (targetBuild) sessionStorage.setItem('ojt_upgraded_build', targetBuild);
    } catch (e) {
      /* ignore */
    }
    upgrading = true;
    showUpdateToast(`🚀 새 버전 (${targetVer}) 자동 업그레이드 중...`);
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update().catch(() => {})));
      }
    } catch (e) {
      /* ignore */
    }
    setTimeout(() => {
      const url = new URL(window.location.href);
      url.searchParams.set('_v', targetBuild || String(Date.now()));
      window.location.replace(url.toString());
    }, 650);
  }

  function isMatchActive() {
    return !!(window.__ojt && window.__ojt.state && window.__ojt.state.running);
  }

  async function checkNow(manual = false) {
    if (upgrading) return null;
    try {
      const res = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return null;
      const remote = await res.json();
      if (!remote || !remote.build) return null;
      if (remote.build !== CURRENT_BUILD) {
        pendingRemote = remote;
        if (isMatchActive()) {
          showUpdateToast(`✨ 새 버전 ${remote.version} 도착! (눌러서 바로 업그레이드)`, true, () => applyUpgrade(remote));
        } else {
          applyUpgrade(remote);
        }
        return remote;
      }
      if (manual) {
        showUpdateToast(`✅ 현재 최신 버전 (${CURRENT_VERSION}) 사용 중!`);
      }
      return remote;
    } catch (e) {
      if (manual) showUpdateToast(`ℹ️ 버전 ${CURRENT_VERSION} (오프라인 확인 불가)`);
      return null;
    }
  }

  // Service Worker 등록
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register(`./sw.js?v=${encodeURIComponent(CURRENT_BUILD)}`, { updateViaCache: 'none' })
        .then((reg) => {
          reg.update().catch(() => {});
        })
        .catch(() => {});
    });
  }

  // URL의 임시 캐시버스터(_v) 정리
  try {
    const cleanUrl = new URL(window.location.href);
    if (cleanUrl.searchParams.has('_v')) {
      cleanUrl.searchParams.delete('_v');
      window.history.replaceState({}, '', cleanUrl.toString());
    }
  } catch (e) {
    /* ignore */
  }

  // PWA 홈 화면 설치 버튼 연동 (Android Chrome 등)
  const isStandalone = () =>
    window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

  function setupInstallBtn() {
    const btn = document.getElementById('pwa-install-btn');
    if (!btn) return;
    if (isStandalone()) {
      btn.style.display = 'none';
      return;
    }
    btn.addEventListener('click', async () => {
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        try {
          await deferredInstallPrompt.userChoice;
        } catch (e) {
          /* ignore */
        }
        deferredInstallPrompt = null;
        btn.style.display = 'none';
      } else {
        showUpdateToast('📲 브라우저 메뉴(⋮) → [홈 화면에 추가 / 앱 설치]를 누르면 APK 없이 자동 업그레이드 앱으로 설치돼요!');
      }
    });
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    const btn = document.getElementById('pwa-install-btn');
    if (btn) {
      btn.style.display = 'inline-flex';
      btn.textContent = '📲 앱 설치';
    }
  });

  window.addEventListener('appinstalled', () => {
    const btn = document.getElementById('pwa-install-btn');
    if (btn) btn.style.display = 'none';
    showUpdateToast('✅ 앱 설치 완료! 이제 GitHub 커밋마다 자동 업그레이드됩니다!');
  });


  // ── 버전 누르면 업데이트 내용 보기 ──
  const CHANGELOG_FALLBACK = [
    { date: '최신', text: '갤럭시 A17·구형폰 60fps 초경량 최적화(캔버스 shadowBlur·리버브 컨볼버·레이아웃 리플로우 완전 제거, 프리베이킹 배지·밉맵 스프라이트, 로비 절전 슬립, 자동 프레임 가버너) · 듀얼 브로커 병렬 서버 메시 & 순단 자동 복구(_resume) + 게스트 60fps 부드러운 이동 보간' },
    { date: 'v1.4.23', text: '대기창 카드 누르면 캐릭터·스킬 이름 소리로 외치기(성별 음높이) · 돌풍→바람 이름 변경 · 흙먼지 3.2초→5초, 뭉게뭉게 피어오르는 먼지 구름 연출' },
    { date: 'v1.4.22', text: '실점·패배 연출 구분(만세통 황금빛 제거, 어두운 비·눈물+주저앉아 울기) · 수비수 만세통 동그라미 안 배치 수정(오징어 라인 안에서만 수비) · 밸런스: 깽깽이 크리티컬 한 방 아웃 제거(휘청 스턴), 구슬→천하장사 5타, 상성 1.8배·역상성 0.9배, 넉백 축소로 대전 지속' },
    { date: 'v1.4.20', text: '실점 팀 주저앉아 우는 연출(눈물 분수·ㅠㅠ), 득점 축하는 그대로 · 상단 점수 본인 연두·상대 빨강 · 인게임 전체 슬로우(체력↑공격↓ 한 방 즉사 방지, 게이지·이동·공격 속도 완화)' },
    { date: 'v1.4.19', text: '설치 앱 아이콘 주황 오징어로 실제 교체 · 캐릭터 6종 원본 이미지(천하장사·멜빵치마·날쌘·쌍둥이·똘똘이·구슬), 계열 아이콘 바위 파랑·가위 빨강·보 노랑 · 로비 UI 갈색 나무 패널 · 공격편 배치 오징어 안쪽만 빼고 전부 가능 · 만세통 득점 및 깽깽이/암행어사 아우라' },
    { date: 'v1.4.9', text: 'UI 퀄리티 업 · 물약 대신 흙먼지 스킬 · 돌풍 스턴+넘어트리기 · 쌍둥이 이름 · 게이지 충전 조금 천천히 · 버전 누르면 업데이트 내용 보기' },
    { date: 'v1.4.8', text: '80년대 향수 BGM·만세 축하 노래, 연두/빨강 머리띠, 발 선 불가침·손만 공격, 방어팀 문 출격 바깥 우회 +1점' },
    { date: 'v1.4.7', text: '4자리 WSS 즉시 매칭, 오징어→땅콩 선공 쟁탈, PWA 자동 업그레이드 및 버전 자동 배포' }
  ];
  let changelogLoading = false;

  function ensureChangelogModal() {
    let backdrop = document.getElementById('ojt-changelog-modal');
    if (backdrop) return backdrop;
    backdrop = document.createElement('div');
    backdrop.id = 'ojt-changelog-modal';
    backdrop.className = 'ojt-changelog-backdrop hidden';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-label', '업데이트 내용');

    const card = document.createElement('div');
    card.className = 'ojt-changelog-card';

    const head = document.createElement('div');
    head.className = 'ojt-changelog-head';
    const title = document.createElement('div');
    title.className = 'ojt-changelog-title';
    title.textContent = '업데이트 내용';
    const ver = document.createElement('span');
    ver.className = 'ojt-changelog-ver';
    ver.textContent = CURRENT_VERSION;
    title.appendChild(ver);
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'ojt-changelog-close';
    closeBtn.textContent = '닫기';
    closeBtn.addEventListener('click', closeChangelog);
    head.appendChild(title);
    head.appendChild(closeBtn);

    const list = document.createElement('div');
    list.className = 'ojt-changelog-list';
    list.id = 'ojt-changelog-list';

    const foot = document.createElement('div');
    foot.className = 'ojt-changelog-foot';
    const note = document.createElement('span');
    note.textContent = '새 버전은 자동 업그레이드돼요.';
    const checkBtn = document.createElement('button');
    checkBtn.type = 'button';
    checkBtn.className = 'ojt-changelog-check';
    checkBtn.textContent = '최신 확인';
    checkBtn.addEventListener('click', () => checkNow(true));
    foot.appendChild(note);
    foot.appendChild(checkBtn);

    card.appendChild(head);
    card.appendChild(list);
    card.appendChild(foot);
    backdrop.appendChild(card);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeChangelog();
    });
    document.body.appendChild(backdrop);
    return backdrop;
  }

  function renderChangelog(items) {
    const list = document.getElementById('ojt-changelog-list');
    if (!list) return;
    list.textContent = '';
    items.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'ojt-changelog-row';
      const date = document.createElement('span');
      date.className = 'ojt-changelog-date';
      date.textContent = item.date;
      const text = document.createElement('span');
      text.className = 'ojt-changelog-text';
      text.textContent = item.text;
      row.appendChild(date);
      row.appendChild(text);
      list.appendChild(row);
    });
  }

  function closeChangelog() {
    const backdrop = document.getElementById('ojt-changelog-modal');
    if (backdrop) backdrop.classList.add('hidden');
  }

  async function openChangelog() {
    const backdrop = ensureChangelogModal();
    backdrop.classList.remove('hidden');
    if (changelogLoading) return;
    changelogLoading = true;
    renderChangelog([{ date: '…', text: '업데이트 내용을 불러오는 중…' }]);
    try {
      const res = await fetch(
        'https://api.github.com/repos/Supermanpunch7/ojingeo-ttangkong/commits?per_page=12',
        { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store' }
      );
      if (!res.ok) throw new Error('github ' + res.status);
      const commits = await res.json();
      if (!Array.isArray(commits) || !commits.length) throw new Error('empty');
      renderChangelog(
        commits.map((c) => {
          const rawDate = c && c.commit && c.commit.author && c.commit.author.date;
          const d = rawDate ? new Date(rawDate) : null;
          const date = d && !Number.isNaN(d.getTime()) ? `${d.getMonth() + 1}/${d.getDate()}` : '';
          const msg = ((c && c.commit && c.commit.message) || '').split('\n')[0].trim();
          return { date, text: msg || '업데이트' };
        })
      );
    } catch (e) {
      // 오프라인/실패 시 내장 최신 릴리즈 문구
      renderChangelog(CHANGELOG_FALLBACK);
    } finally {
      changelogLoading = false;
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeChangelog();
  });

  document.addEventListener('DOMContentLoaded', () => {
    updateVersionBadges();
    setupInstallBtn();
    // 버전 배지/알약 누르면 업데이트 내용 모달
    document.querySelectorAll('[data-version-check]').forEach((el) => {
      el.addEventListener('click', openChangelog);
    });
    setTimeout(() => checkNow(false), 1200);
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      if (pendingRemote && !isMatchActive()) applyUpgrade(pendingRemote);
      else checkNow(false);
    }
  });

  window.addEventListener('online', () => checkNow(false));
  setInterval(() => {
    if (!document.hidden) {
      if (pendingRemote && !isMatchActive()) applyUpgrade(pendingRemote);
      else checkNow(false);
    }
  }, 45000);

  window.ojtUpdater = {
    version: CURRENT_VERSION,
    build: CURRENT_BUILD,
    checkNow,
    openChangelog,
    applyPendingIfIdle: () => {
      if (pendingRemote && !isMatchActive()) applyUpgrade(pendingRemote);
    }
  };
})();
