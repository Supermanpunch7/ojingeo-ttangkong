// 오징어 땅콩: 실시간 P2P 온라인 1:1 대전 모듈 (WebRTC DataChannel via PeerJS)
// - 호스트(방장)가 방 코드를 생성하고 시뮬레이션 권위를 유지하며 20Hz 스냅샷 & 이벤트 브로드캐스트
// - 게스트(참가자)는 방 코드 또는 ?room=XXXX 초대 링크로 즉시 입장하여 카드/스킬/감정표현 전송
// - 모바일에서 카톡 등으로 초대 링크 공유 후 복귀 시 자동 재연결(keep-alive) 지원
(function () {
  const PREFIX = 'ojt-squid-room-';
  const PEER_CDNS = [
    'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js',
    'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'
  ];
  const PEER_CONFIG = {
    debug: 0,
    config: {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        { urls: 'stun:stun2.l.google.com:19302' },
        { urls: 'stun:stun3.l.google.com:19302' }
      ]
    }
  };

  let loadPromise = null;
  function ensurePeerJS() {
    if (window.Peer) return Promise.resolve(window.Peer);
    if (loadPromise) return loadPromise;
    loadPromise = new Promise((resolve, reject) => {
      let idx = 0;
      const tryNext = () => {
        if (idx >= PEER_CDNS.length) {
          loadPromise = null;
          reject(new Error('온라인 모듈(PeerJS)을 불러오지 못했습니다.'));
          return;
        }
        const s = document.createElement('script');
        s.src = PEER_CDNS[idx++];
        s.async = true;
        s.onload = () => (window.Peer ? resolve(window.Peer) : tryNext());
        s.onerror = () => tryNext();
        document.head.appendChild(s);
      };
      tryNext();
    });
    return loadPromise;
  }

  function randomCode() {
    return String(Math.floor(1000 + Math.random() * 9000));
  }

  class OnlineNet {
    constructor() {
      this.peer = null;
      this.conn = null;
      this.role = null; // 'host' | 'guest' | null
      this.roomCode = '';
      this.connected = false;
      this.connectTimer = null;
      this.onStatus = () => {};
      this.onConnected = () => {};
      this.onMessage = () => {};
      this.onDisconnect = () => {};
      this.onRoomClosed = () => {};

      // 모바일에서 카톡으로 초대 링크 보내고 복귀했을 때 시그널링 연결 자동 유지
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && this.peer && !this.peer.destroyed && this.peer.disconnected) {
          try {
            this.peer.reconnect();
          } catch (e) {
            /* ignore */
          }
        }
      });
    }

    isActive() {
      return this.connected && !!this.conn && this.conn.open;
    }

    isHost() {
      return this.role === 'host';
    }

    isGuest() {
      return this.role === 'guest';
    }

    isHostingWaiting() {
      return this.role === 'host' && !!this.peer && !this.peer.destroyed && !this.connected;
    }

    myTeam() {
      return this.role === 'guest' ? 'red' : 'blue';
    }

    getInviteUrl() {
      const url = new URL(window.location.href);
      url.searchParams.set('room', this.roomCode);
      return url.toString();
    }

    clearConnectTimer() {
      if (this.connectTimer) {
        clearTimeout(this.connectTimer);
        this.connectTimer = null;
      }
    }

    close() {
      this.clearConnectTimer();
      this.connected = false;
      this.role = null;
      this.roomCode = '';
      try {
        if (this.conn) this.conn.close();
      } catch (e) {
        /* ignore */
      }
      try {
        if (this.peer) this.peer.destroy();
      } catch (e) {
        /* ignore */
      }
      this.conn = null;
      this.peer = null;
      this.onRoomClosed();
    }

    async createRoom(fixedCode = null) {
      this.close();
      this.onStatus('온라인 서버에 방을 만드는 중...');
      const PeerCtor = await ensurePeerJS();
      return new Promise((resolve, reject) => {
        const code = fixedCode || randomCode();
        const peerId = PREFIX + code;
        const peer = new PeerCtor(peerId, PEER_CONFIG);
        this.peer = peer;
        this.role = 'host';
        this.roomCode = code;

        peer.on('open', () => {
          this.onStatus(`⏳ 상대 대기 중! 이 화면을 켜둔 채 친구 폰(또는 새 탭)에서 코드 [${code}]로 입장하세요.`);
          resolve(code);
        });

        peer.on('connection', (conn) => {
          if (this.conn && this.conn.open) {
            conn.close();
            return;
          }
          this.onStatus('상대가 입장했습니다! 연결 수립 중...');
          this.bindConn(conn);
        });

        peer.on('disconnected', () => {
          if (!peer.destroyed && !this.connected) {
            try {
              peer.reconnect();
            } catch (e) {
              /* ignore */
            }
          }
        });

        peer.on('error', (err) => {
          const msg =
            err && err.type === 'unavailable-id'
              ? '코드가 겹쳤습니다. 다시 [방 만들기]를 눌러주세요.'
              : `연결 오류: ${err && err.message ? err.message : '네트워크를 확인해주세요.'}`;
          this.onStatus(msg);
          if (!this.connected) reject(new Error(msg));
        });
      });
    }

    async joinRoom(rawCode) {
      const code = String(rawCode || '').replace(/[^0-9A-Za-z]/g, '').trim();
      if (code.length < 4) {
        this.onStatus('친구가 만든 4자리 방 코드를 입력해주세요.');
        return;
      }
      // 자기 자신이 방장인 화면에서 본인 코드를 입력한 경우 차단 및 친절 안내
      if (this.isHostingWaiting() && this.roomCode === code) {
        this.onStatus(`⚠️ [${code}]는 지금 내가 만든 방입니다! 이 화면은 그대로 두고, 친구 폰이나 새 탭에서 입장하세요!`);
        return;
      }
      this.close();
      this.onStatus(`방 [${code}]에 접속하는 중... (방장 화면이 켜져 있어야 합니다)`);
      const PeerCtor = await ensurePeerJS();
      return new Promise((resolve, reject) => {
        const peer = new PeerCtor(undefined, PEER_CONFIG);
        this.peer = peer;
        this.role = 'guest';
        this.roomCode = code;
        let retried = false;

        const attemptConnect = () => {
          if (peer.destroyed) return;
          const conn = peer.connect(PREFIX + code, { reliable: true });
          this.bindConn(conn);
          this.clearConnectTimer();
          this.connectTimer = setTimeout(() => {
            if (!this.connected && this.role === 'guest') {
              this.onStatus(
                `방 [${code}] 연결 시간 초과. 방장 화면이 켜져 있는지 확인하거나, 같은 와이파이/다른 네트워크로 시도해보세요.`
              );
            }
          }, 12000);
        };

        peer.on('open', () => {
          attemptConnect();
          resolve(code);
        });

        peer.on('error', (err) => {
          if (err && err.type === 'peer-unavailable' && !retried && !peer.destroyed) {
            retried = true;
            this.onStatus(`방 [${code}] 응답 대기 중... 한 번 더 연결 시도 중!`);
            setTimeout(attemptConnect, 1500);
            return;
          }
          const msg =
            err && err.type === 'peer-unavailable'
              ? `방 [${code}]을 찾을 수 없습니다. 방장 화면이 켜져 있는지와 코드를 확인해주세요.`
              : `입장 오류: ${err && err.message ? err.message : '네트워크를 확인해주세요.'}`;
          this.clearConnectTimer();
          this.onStatus(msg);
          if (!this.connected) reject(new Error(msg));
        });
      });
    }

    bindConn(conn) {
      this.conn = conn;
      conn.on('open', () => {
        this.clearConnectTimer();
        this.connected = true;
        this.onStatus('✅ 상대 연결 완료! 온라인 1:1 대전 시작!');
        this.onConnected(this.role);
      });
      conn.on('data', (data) => {
        if (data && typeof data === 'object') this.onMessage(data);
      });
      conn.on('close', () => {
        this.clearConnectTimer();
        const was = this.connected;
        this.connected = false;
        if (was) {
          this.onStatus('상대와의 연결이 끊어졌습니다.');
          this.onDisconnect();
        }
      });
      conn.on('error', () => {
        this.onStatus('통신 오류가 발생했습니다. 네트워크를 확인해주세요.');
      });
    }

    send(payload) {
      if (this.isActive()) {
        try {
          this.conn.send(payload);
        } catch (e) {
          /* ignore */
        }
      }
    }
  }

  window.onlineNet = new OnlineNet();
})();
