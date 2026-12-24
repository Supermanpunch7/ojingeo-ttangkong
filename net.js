// 오징어 땅콩: 실시간 P2P 온라인 1:1 대전 모듈 (WebRTC DataChannel via PeerJS)
// - 호스트(방장)가 방 코드를 생성하고 시뮬레이션 권위를 유지하며 20Hz 스냅샷 & 이벤트 브로드캐스트
// - 게스트(참가자)는 방 코드 또는 ?room=XXXX 초대 링크로 즉시 입장하여 카드/스킬/감정표현 전송
(function () {
  const PREFIX = 'ojt-squid-room-';
  const PEER_CDNS = [
    'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js',
    'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'
  ];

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
      this.onStatus = () => {};
      this.onConnected = () => {};
      this.onMessage = () => {};
      this.onDisconnect = () => {};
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

    myTeam() {
      return this.role === 'guest' ? 'red' : 'blue';
    }

    getInviteUrl() {
      const url = new URL(window.location.href);
      url.searchParams.set('room', this.roomCode);
      return url.toString();
    }

    close() {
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
    }

    async createRoom() {
      this.close();
      this.onStatus('온라인 서버에 연결 중...');
      const PeerCtor = await ensurePeerJS();
      return new Promise((resolve, reject) => {
        const code = randomCode();
        const peerId = PREFIX + code;
        const peer = new PeerCtor(peerId, { debug: 0 });
        this.peer = peer;
        this.role = 'host';
        this.roomCode = code;

        peer.on('open', () => {
          this.onStatus(`방 [${code}] 생성 완료! 친구에게 코드나 초대 링크를 보내세요.`);
          resolve(code);
        });

        peer.on('connection', (conn) => {
          if (this.conn && this.conn.open) {
            conn.close();
            return;
          }
          this.bindConn(conn);
        });

        peer.on('error', (err) => {
          const msg =
            err && err.type === 'unavailable-id'
              ? '코드가 겹쳤습니다. 다시 방 만들기를 눌러주세요.'
              : `연결 오류: ${err && err.message ? err.message : '네트워크 확인 필요'}`;
          this.onStatus(msg);
          if (!this.connected) reject(new Error(msg));
        });
      });
    }

    async joinRoom(rawCode) {
      const code = String(rawCode || '').replace(/[^0-9A-Za-z]/g, '').trim();
      if (code.length < 4) {
        this.onStatus('4자리 방 코드를 입력해주세요.');
        return;
      }
      this.close();
      this.onStatus(`방 [${code}]에 입장하는 중...`);
      const PeerCtor = await ensurePeerJS();
      return new Promise((resolve, reject) => {
        const peer = new PeerCtor(undefined, { debug: 0 });
        this.peer = peer;
        this.role = 'guest';
        this.roomCode = code;

        peer.on('open', () => {
          const conn = peer.connect(PREFIX + code, { reliable: true });
          this.bindConn(conn);
          resolve(code);
        });

        peer.on('error', (err) => {
          const msg =
            err && err.type === 'peer-unavailable'
              ? `방 [${code}]을 찾을 수 없습니다. 코드를 확인해주세요.`
              : `입장 오류: ${err && err.message ? err.message : '네트워크 확인 필요'}`;
          this.onStatus(msg);
          if (!this.connected) reject(new Error(msg));
        });
      });
    }

    bindConn(conn) {
      this.conn = conn;
      conn.on('open', () => {
        this.connected = true;
        this.onStatus('✅ 상대 연결 완료! 온라인 1:1 대전 시작!');
        this.onConnected(this.role);
      });
      conn.on('data', (data) => {
        if (data && typeof data === 'object') this.onMessage(data);
      });
      conn.on('close', () => {
        const was = this.connected;
        this.connected = false;
        if (was) {
          this.onStatus('상대와의 연결이 끊어졌습니다.');
          this.onDisconnect();
        }
      });
      conn.on('error', () => {
        this.onStatus('통신 오류가 발생했습니다.');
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
