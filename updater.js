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
      btn.textContent = '📲 홈 화면에 앱 설치 (APK 불필요)';
    }
  });

  window.addEventListener('appinstalled', () => {
    const btn = document.getElementById('pwa-install-btn');
    if (btn) btn.style.display = 'none';
    showUpdateToast('✅ 앱 설치 완료! 이제 GitHub 커밋마다 자동 업그레이드됩니다!');
  });

  document.addEventListener('DOMContentLoaded', () => {
    updateVersionBadges();
    setupInstallBtn();
    document.querySelectorAll('[data-version-check]').forEach((el) => {
      el.addEventListener('click', () => checkNow(true));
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
    applyPendingIfIdle: () => {
      if (pendingRemote && !isMatchActive()) applyUpgrade(pendingRemote);
    }
  };
})();
