// 오징어 땅콩: 초안정 모바일 4자리 방 번호 실시간 온라인 1:1 모듈 (Dual-Broker MQTT 3.1.1 over WSS)
// - WebRTC NAT 차단 없이 SKT/KT/LGU+ 5G·LTE, 와이파이 전환, 카톡 인앱 브라우저, 구형폰 어디서나 즉시 연결
// - 듀얼 브로커 병렬 메시 + 패킷 중복 제거(_mid) + 스냅샷 백프레셔 제어 + 무한 지수 백오프 자동 복구(_resume)
(function () {
  const BROKERS = [
    'wss://broker.emqx.io:8084/mqtt',
    'wss://broker.hivemq.com:8884/mqtt',
    'wss://mqtt.eclipseprojects.io:443/mqtt'
  ];

  const CRITICAL_TYPES = new Set([
    'call_ojingeo',
    'ojingeo_locked',
    'call_ttangkong',
    'start',
    'play',
    'skill',
    'ev',
    'rematch',
    'rematch_showdown',
    '_resume'
  ]);

  const EMPTY_BYTES = new Uint8Array(0);
  const PINGREQ_PKT = new Uint8Array([0xc0, 0x00]);
  const MAX_SNAP_BUFFERED_BYTES = 16384;

  const enc = new TextEncoder();
  const dec = new TextDecoder();

  function encodeRemLen(n) {
    const out = [];
    do {
      let d = n % 128;
      n = Math.floor(n / 128);
      if (n > 0) d |= 0x80;
      out.push(d);
    } while (n > 0);
    return out;
  }

  function encodeStr(s) {
    const b = enc.encode(s);
    const out = new Uint8Array(2 + b.length);
    out[0] = (b.length >> 8) & 0xff;
    out[1] = b.length & 0xff;
    out.set(b, 2);
    return out;
  }

  function concatBytes(...arrays) {
    let total = 0;
    for (let i = 0; i < arrays.length; i++) total += arrays[i].length;
    const out = new Uint8Array(total);
    let off = 0;
    for (let i = 0; i < arrays.length; i++) {
      out.set(arrays[i], off);
      off += arrays[i].length;
    }
    return out;
  }

  function buildPacket(headerByte, body) {
    const rem = new Uint8Array(encodeRemLen(body.length));
    return concatBytes(new Uint8Array([headerByte]), rem, body);
  }

  function buildConnect(clientId) {
    // MQTT 3.1.1 Clean Session, KeepAlive 30s
    const vh = new Uint8Array([0x00, 0x04, 0x4d, 0x51, 0x54, 0x54, 0x04, 0x02, 0x00, 0x1e]);
    return buildPacket(0x10, concatBytes(vh, encodeStr(clientId)));
  }

  function buildSubscribe(packetId, topic) {
    const pid = new Uint8Array([(packetId >> 8) & 0xff, packetId & 0xff]);
    return buildPacket(0x82, concatBytes(pid, encodeStr(topic), new Uint8Array([0x00])));
  }

  function buildPublish(topic, text) {
    return buildPacket(0x30, concatBytes(encodeStr(topic), enc.encode(text)));
  }

  class MiniMqtt {
    constructor(url, brokerIdx = 0) {
      this.url = url;
      this.brokerIdx = brokerIdx;
      this.ws = null;
      this.rx = EMPTY_BYTES;
      this.packetId = 1;
      this.pingTimer = null;
      this.closed = false;
      this.ready = false;
      this.lastRxAt = 0;
      this.onPacket = () => {};
      this.onClose = () => {};
    }

    isOpen() {
      return !this.closed && this.ready && !!this.ws && this.ws.readyState === WebSocket.OPEN;
    }

    connect(timeoutMs = 4600) {
      return new Promise((resolve, reject) => {
        let settled = false;
        const done = (ok, err) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          if (ok) {
            this.ready = true;
            resolve(this);
          } else {
            this.close();
            reject(err || new Error('연결 시간 초과'));
          }
        };
        const timer = setTimeout(() => done(false, new Error('서버 응답 시간 초과')), timeoutMs);

        try {
          this.ws = new WebSocket(this.url, 'mqtt');
        } catch (e) {
          done(false, e);
          return;
        }
        this.ws.binaryType = 'arraybuffer';

        this.ws.onopen = () => {
          if (this.closed || !this.ws) return;
          this.lastRxAt = Date.now();
          const cid = 'ojt_' + Math.random().toString(36).slice(2, 10) + '_' + (Date.now() % 100000);
          try {
            this.ws.send(buildConnect(cid));
          } catch (e) {
            done(false, e);
          }
        };

        this.ws.onmessage = (ev) => {
          if (this.closed) return;
          this.lastRxAt = Date.now();
          const chunk = new Uint8Array(ev.data);
          this.rx = this.rx.length === 0 ? chunk : concatBytes(this.rx, chunk);
          this.drain((type, topic, payload) => {
            if (type === 2) {
              if (payload === 0) {
                this.pingTimer = setInterval(() => {
                  if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
                  // 22초 이상 PINGRESP 포함 아무 패킷도 없으면 좀비 소켓으로 판단해 즉시 재연결
                  if (Date.now() - this.lastRxAt > 22000) {
                    const cb = this.onClose;
                    this.close();
                    cb();
                    return;
                  }
                  try {
                    this.ws.send(PINGREQ_PKT);
                  } catch (e) {
                    /* ignore */
                  }
                }, 11000);
                done(true);
              } else {
                done(false, new Error('CONNACK 거부: ' + payload));
              }
            } else if (type === 3) {
              this.onPacket(topic, payload);
            }
          });
        };

        this.ws.onerror = () => done(false, new Error('WebSocket 연결 실패'));
        this.ws.onclose = () => {
          this.ready = false;
          clearInterval(this.pingTimer);
          this.pingTimer = null;
          if (!settled) done(false, new Error('연결 종료됨'));
          else if (!this.closed) {
            this.closed = true;
            this.onClose();
          }
        };
      });
    }

    drain(cb) {
      while (this.rx.length >= 2) {
        const header = this.rx[0];
        const type = header >> 4;
        let mult = 1;
        let remLen = 0;
        let pos = 1;
        let complete = false;
        while (pos < this.rx.length) {
          const byte = this.rx[pos++];
          remLen += (byte & 0x7f) * mult;
          if ((byte & 0x80) === 0) {
            complete = true;
            break;
          }
          mult *= 128;
          if (mult > 128 * 128 * 128) {
            this.rx = EMPTY_BYTES;
            return;
          }
        }
        const end = pos + remLen;
        if (!complete || this.rx.length < end) return;
        const body = this.rx.subarray(pos, end);
        // 메모리 누수 방지: 남은 바이트만 새 버퍼로 슬라이스하고 비었으면 EMPTY_BYTES 재사용
        this.rx = this.rx.length === end ? EMPTY_BYTES : this.rx.slice(end);

        if (type === 2 && body.length >= 2) {
          cb(2, '', body[1]);
        } else if (type === 3 && body.length >= 2) {
          const qos = (header >> 1) & 3;
          const tLen = (body[0] << 8) | body[1];
          if (2 + tLen > body.length) continue;
          const topic = dec.decode(body.subarray(2, 2 + tLen));
          const pStart = 2 + tLen + (qos > 0 ? 2 : 0);
          if (pStart > body.length) continue;
          const payload = dec.decode(body.subarray(pStart));
          cb(3, topic, payload);
        } else if (type === 13 || type === 9) {
          // PINGRESP (13) / SUBACK (9): lastRxAt 은 onmessage 에서 이미 갱신됨
        }
      }
    }

    subscribe(topic) {
      if (!this.isOpen()) return;
      try {
        this.ws.send(buildSubscribe(this.packetId++, topic));
      } catch (e) {
        /* ignore */
      }
    }

    publishBytes(pktBytes, dropIfBackpressured = false) {
      if (!this.isOpen()) return false;
      if (dropIfBackpressured && this.ws.bufferedAmount > MAX_SNAP_BUFFERED_BYTES) {
        return false;
      }
      try {
        this.ws.send(pktBytes);
        return true;
      } catch (e) {
        return false;
      }
    }

    publish(topic, obj) {
      return this.publishBytes(buildPublish(topic, JSON.stringify(obj)), false);
    }

    close() {
      this.closed = true;
      this.ready = false;
      this.rx = EMPTY_BYTES;
      clearInterval(this.pingTimer);
      this.pingTimer = null;
      if (this.ws) {
        try {
          this.ws.onopen = null;
          this.ws.onclose = null;
          this.ws.onerror = null;
          this.ws.onmessage = null;
          this.ws.close();
        } catch (e) {
          /* ignore */
        }
        this.ws = null;
      }
    }
  }

  class OnlineNet {
    constructor() {
      this.clients = new Map(); // brokerIdx -> MiniMqtt
      this.connectingBrokers = new Set();
      this.brokerIdx = 0;
      this.peerBrokerIdx = -1;
      this.role = null; // 'host' | 'guest' | null (자동 결정)
      this.roomCode = '';
      this.myId = Math.random().toString(36).slice(2, 10);
      this.joinedAt = 0;
      this.peerId = '';
      this.connected = false;
      this.waiting = false;
      this.recoveringWarned = false;
      this.helloTimer = null;
      this.hbTimer = null;
      this.reconnectTimer = null;
      this.retryTimers = [];
      this.reconnectAttempt = 0;
      this.sessionGen = 0;
      this.lastPeerSeen = 0;
      this.msgSeq = 0;
      this.seenMidRing = new Array(256);
      this.seenMidPtr = 0;
      this.seenMids = new Set();

      this.onStatus = () => {};
      this.onConnected = () => {};
      this.onMessage = () => {};
      this.onDisconnect = () => {};
      this.onRoomClosed = () => {};

      const triggerQuickRecover = () => {
        if (!document.hidden && this.roomCode && (this.waiting || this.connected)) {
          this.lastPeerSeen = Math.max(this.lastPeerSeen, Date.now() - 12000);
          if (this.openCount() < 2) {
            this.reconnectAttempt = 0;
            this.scheduleReconnect(40);
          } else if (this.connected) {
            this.sendRaw({ t: '_hb' }, false);
            this.sendRaw({ t: '_resume' }, false);
          }
        }
      };

      document.addEventListener('visibilitychange', triggerQuickRecover);
      window.addEventListener('online', triggerQuickRecover);
    }

    // 하위 호환용 기본 활성 클라이언트 getter
    get client() {
      if (this.peerBrokerIdx >= 0) {
        const c = this.clients.get(this.peerBrokerIdx);
        if (c && c.isOpen()) return c;
      }
      for (const c of this.clients.values()) {
        if (c.isOpen()) return c;
      }
      return null;
    }

    openCount() {
      let n = 0;
      for (const c of this.clients.values()) {
        if (c.isOpen()) n++;
      }
      return n;
    }

    isActive() {
      // 일시 재연결 중이어도 connected 세션이 살아 있으면 true 유지 (순단 시 경기 강제 종료 방지!)
      return this.connected && !!this.roomCode;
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

    roomTopic() {
      return `ojt/v3/${this.roomCode}`;
    }

    getInviteUrl() {
      const url = new URL(window.location.href);
      url.searchParams.set('room', this.roomCode);
      const bestIdx = this.peerBrokerIdx >= 0 ? this.peerBrokerIdx : this.brokerIdx;
      url.searchParams.set('b', String(bestIdx));
      return url.toString();
    }

    clearRetryTimers() {
      for (let i = 0; i < this.retryTimers.length; i++) clearTimeout(this.retryTimers[i]);
      this.retryTimers.length = 0;
    }

    clearTimers() {
      clearInterval(this.helloTimer);
      clearInterval(this.hbTimer);
      clearTimeout(this.reconnectTimer);
      this.helloTimer = null;
      this.hbTimer = null;
      this.reconnectTimer = null;
      this.clearRetryTimers();
    }

    closeAllClients() {
      for (const c of this.clients.values()) {
        c.close();
      }
      this.clients.clear();
      this.connectingBrokers.clear();
    }

    close(silent = false) {
      this.sessionGen++;
      if (this.connected && this.openCount() > 0) {
        this.sendRaw({ t: '_bye' }, false);
      }
      this.clearTimers();
      this.connected = false;
      this.waiting = false;
      this.recoveringWarned = false;
      this.role = null;
      this.roomCode = '';
      this.peerId = '';
      this.peerBrokerIdx = -1;
      this.reconnectAttempt = 0;
      this.seenMids.clear();
      this.closeAllClients();
      if (!silent) this.onRoomClosed();
    }

    recordMid(key) {
      if (this.seenMids.has(key)) return false;
      const old = this.seenMidRing[this.seenMidPtr];
      if (old !== undefined) this.seenMids.delete(old);
      this.seenMidRing[this.seenMidPtr] = key;
      this.seenMidPtr = (this.seenMidPtr + 1) & 255;
      this.seenMids.add(key);
      return true;
    }

    targetBrokerOrder(preferredIdx = 0) {
      const p = Number.isFinite(preferredIdx) && preferredIdx >= 0 && preferredIdx < BROKERS.length ? preferredIdx : 0;
      const order = [p];
      for (let i = 0; i < BROKERS.length; i++) {
        if (i !== p) order.push(i);
      }
      return order;
    }

    async connectSingleBroker(idx, gen, timeoutMs = 4600) {
      if (gen !== this.sessionGen || !this.roomCode) throw new Error('세션 종료');
      const existing = this.clients.get(idx);
      if (existing && existing.isOpen()) return existing;
      if (this.connectingBrokers.has(idx)) throw new Error('이미 연결 중');

      this.connectingBrokers.add(idx);
      const mq = new MiniMqtt(BROKERS[idx], idx);
      try {
        await mq.connect(timeoutMs);
        this.connectingBrokers.delete(idx);
        if (gen !== this.sessionGen || !this.roomCode) {
          mq.close();
          throw new Error('세션 변경됨');
        }
        const prev = this.clients.get(idx);
        if (prev && prev !== mq) prev.close();
        this.clients.set(idx, mq);
        this.attachClient(mq, idx, gen);
        mq.subscribe(this.roomTopic());
        this.reconnectAttempt = 0;

        if (this.connected) {
          this.sendRaw({ t: '_hb' }, false);
          this.sendRaw({ t: '_resume' }, false);
        } else if (this.waiting) {
          this.sendRaw({ t: '_hello', at: this.joinedAt }, false);
        }
        return mq;
      } catch (e) {
        this.connectingBrokers.delete(idx);
        mq.close();
        throw e;
      }
    }

    scheduleReconnect(delayMs = null) {
      if (this.reconnectTimer || !this.roomCode || (!this.waiting && !this.connected)) return;
      const backoff =
        delayMs !== null
          ? delayMs
          : Math.min(3800, 600 * Math.pow(1.65, Math.min(4, this.reconnectAttempt)));
      this.reconnectTimer = setTimeout(() => {
        this.reconnectTimer = null;
        this.ensureMeshConnected();
      }, backoff);
    }

    async ensureMeshConnected() {
      const gen = this.sessionGen;
      if (!this.roomCode || (!this.waiting && !this.connected)) return;
      const order = this.targetBrokerOrder(this.peerBrokerIdx >= 0 ? this.peerBrokerIdx : this.brokerIdx);
      // 상위 2개 브로커를 항상 병렬 유지하고, 하나라도 실패하면 3번째 백업 브로커까지 자동 연결
      const desired = order.slice(0, 2);
      const tasks = [];
      for (const idx of desired) {
        const c = this.clients.get(idx);
        if (!c || !c.isOpen()) {
          tasks.push(this.connectSingleBroker(idx, gen, 4400).catch(() => null));
        }
      }
      if (tasks.length > 0) {
        await Promise.all(tasks);
      }
      if (gen !== this.sessionGen || !this.roomCode) return;

      if (this.openCount() === 0 && order[2] !== undefined) {
        await this.connectSingleBroker(order[2], gen, 4600).catch(() => null);
      }
      if (gen !== this.sessionGen || !this.roomCode) return;

      if (this.openCount() === 0) {
        this.reconnectAttempt++;
        this.scheduleReconnect();
      }
    }

    attachClient(client, brokerIdx, gen) {
      client.onPacket = (topic, raw) => {
        if (gen !== this.sessionGen || topic !== this.roomTopic()) return;
        let msg;
        try {
          msg = JSON.parse(raw);
        } catch (e) {
          return;
        }
        if (!msg || typeof msg !== 'object') return;
        if (msg._from === this.myId) return;

        // 메시지 ID 중복 필터링 (듀얼 브로커 동시 수신 & 130ms 마이크로 재전송 중복 완벽 제거)
        if (msg._mid !== undefined) {
          const midKey = `${msg._from}:${msg._mid}`;
          if (!this.recordMid(midKey)) return;
        }

        if (!this.peerId || msg._from === this.peerId) {
          this.lastPeerSeen = Date.now();
          this.peerBrokerIdx = brokerIdx;
          this.brokerIdx = brokerIdx;
          if (this.recoveringWarned && this.connected) {
            this.recoveringWarned = false;
            this.onStatus('✅ 네트워크 연결 복구 완료!');
          }
        }

        if (msg.t === '_hb') return;
        if (msg.t === '_bye') {
          if (this.connected && msg._from === this.peerId) {
            this.connected = false;
            this.waiting = false;
            this.clearTimers();
            this.onStatus('상대방이 나갔습니다.');
            this.onDisconnect();
          }
          return;
        }

        // 같은 4자리 번호로 들어온 상대 발견 → 먼저 대기하던 사람이 자동 Host, 친구가 자동 Guest!
        if (msg.t === '_hello') {
          if (this.connected) {
            if (msg._from === this.peerId) {
              this.sendRaw({ t: '_hello_ack', at: this.joinedAt, to: msg._from }, false);
            }
            return;
          }
          this.peerId = msg._from;
          const peerAt = Number(msg.at || 0);
          this.role = this.joinedAt < peerAt || (this.joinedAt === peerAt && this.myId < msg._from) ? 'host' : 'guest';
          this.connected = true;
          this.waiting = false;
          clearInterval(this.helloTimer);
          this.helloTimer = null;
          this.sendRaw({ t: '_hello_ack', at: this.joinedAt, to: msg._from }, false);
          this.startHeartbeat();
          this.onStatus('✅ 친구 입장 완료! 오징어! 땅콩! 준비!');
          this.onConnected(this.role);
          return;
        }

        if (msg.t === '_hello_ack' && (!msg.to || msg.to === this.myId)) {
          if (!this.connected) {
            this.peerId = msg._from;
            const peerAt = Number(msg.at || 0);
            this.role = this.joinedAt < peerAt || (this.joinedAt === peerAt && this.myId < msg._from) ? 'host' : 'guest';
            this.connected = true;
            this.waiting = false;
            clearInterval(this.helloTimer);
            this.helloTimer = null;
            this.startHeartbeat();
            this.onStatus('✅ 친구 연결 완료! 오징어! 땅콩! 준비!');
            this.onConnected(this.role);
          }
          return;
        }

        if (this.connected && msg._from === this.peerId) {
          this.onMessage(msg);
        }
      };

      client.onClose = () => {
        if (this.clients.get(brokerIdx) === client) {
          this.clients.delete(brokerIdx);
        }
        if (gen === this.sessionGen && this.roomCode && (this.waiting || this.connected)) {
          this.scheduleReconnect(this.openCount() === 0 ? 350 : 1200);
        }
      };
    }

    startHeartbeat() {
      clearInterval(this.hbTimer);
      this.lastPeerSeen = Date.now();
      this.recoveringWarned = false;
      this.hbTimer = setInterval(() => {
        if (!this.connected) return;
        if (this.openCount() < 2) {
          this.scheduleReconnect(100);
        }
        const silence = Date.now() - this.lastPeerSeen;
        // 평상시에는 최적 소켓 1개로 가볍게 _hb, 응답 지연 시 모든 브로커로 팬아웃 + _resume 요청
        this.sendRaw({ t: '_hb' }, silence < 5000);
        if (silence > 8500 && silence <= 28000) {
          if (!this.recoveringWarned) {
            this.recoveringWarned = true;
            this.onStatus('📡 네트워크 신호 복구 중...');
          }
          this.sendRaw({ t: '_resume' }, false);
        } else if (silence > 28000 && !document.hidden) {
          this.connected = false;
          this.clearTimers();
          this.onStatus('상대방 응답이 끊어졌습니다.');
          this.onDisconnect();
        }
      }, 2200);
    }

    publishEncoded(pktBytes, singleBestOnly = false, dropIfBackpressured = false) {
      if (singleBestOnly) {
        const best = this.client;
        return best ? best.publishBytes(pktBytes, dropIfBackpressured) : false;
      }
      let sent = false;
      for (const c of this.clients.values()) {
        if (c.publishBytes(pktBytes, dropIfBackpressured)) sent = true;
      }
      return sent;
    }

    sendRaw(obj, singleBestOnly = false) {
      if (!this.roomCode) return false;
      const isUnrel = !!obj._unrel;
      const wireObj = Object.assign({ _from: this.myId }, obj);
      if (isUnrel) {
        delete wireObj._unrel;
      } else if (obj.t !== '_hb') {
        wireObj._mid = (++this.msgSeq).toString(36);
      }
      const pktBytes = buildPublish(this.roomTopic(), JSON.stringify(wireObj));

      if (isUnrel) {
        // 13Hz 스냅샷은 가장 빠른 단일 브로커로만 보내고 버퍼 지연 시 드롭해 구형폰 렉 원천 차단!
        return this.publishEncoded(pktBytes, true, true);
      }

      const ok = this.publishEncoded(pktBytes, singleBestOnly, false);
      if (!ok && this.openCount() === 0) {
        this.scheduleReconnect(80);
      }

      // 카드 배치·오징어/땅콩 콜·골 이벤트 등 핵심 패킷은 130ms 뒤 동일 _mid로 1회 마이크로 보강 전송
      if (CRITICAL_TYPES.has(obj.t)) {
        const gen = this.sessionGen;
        const tid = setTimeout(() => {
          if (gen !== this.sessionGen || !this.roomCode) return;
          this.publishEncoded(pktBytes, false, false);
        }, 130);
        if (this.retryTimers.length > 24) this.retryTimers.shift();
        this.retryTimers.push(tid);
      }
      return ok;
    }

    send(payload) {
      if (!this.connected || !payload) return;
      this.sendRaw(payload, false);
    }

    // 4자리 번호로 즉시 접속 (듀얼 브로커 병렬 연결 → 가장 빠른 서버 즉시 응답 + 보조 서버 백그라운드 합류!)
    async enterRoom(rawCode, preferredBroker = 0) {
      const code = String(rawCode || '').replace(/[^0-9]/g, '').slice(0, 4);
      if (code.length !== 4) {
        this.onStatus('숫자 4자리를 입력해주세요! (예: 1234)');
        throw new Error('숫자 4자리를 입력해주세요.');
      }
      this.close(true);
      const gen = this.sessionGen;
      this.roomCode = code;
      this.brokerIdx = Number.isFinite(preferredBroker) ? preferredBroker : 0;
      this.joinedAt = Date.now();
      this.peerId = '';
      this.role = null;
      this.connected = false;
      this.waiting = true;
      this.onStatus(`방 [${code}] 서버 접속 중...`);

      const order = this.targetBrokerOrder(this.brokerIdx);
      const primaryPair = order.slice(0, 2);

      let connectedFirst = null;
      try {
        // 상위 2개 브로커 동시 연결 시작: 먼저 열린 쪽에서 즉시 대기 진입하고 나머지 하나도 백그라운드로 합류!
        const attempts = primaryPair.map((idx) => this.connectSingleBroker(idx, gen, 4600));
        connectedFirst = await Promise.any(attempts);
      } catch (e) {
        // 상위 2개 모두 실패 시 3번째 백업 브로커 시도
        if (order[2] !== undefined) {
          connectedFirst = await this.connectSingleBroker(order[2], gen, 5000).catch(() => null);
        }
      }

      if (!connectedFirst) {
        this.close(true);
        throw new Error('온라인 서버에 연결할 수 없습니다. 네트워크를 확인해주세요.');
      }

      this.brokerIdx = connectedFirst.brokerIdx;
      const pulseHello = () => {
        if (!this.waiting || this.connected) return;
        if (this.openCount() === 0) {
          this.scheduleReconnect(100);
          return;
        }
        this.sendRaw({ t: '_hello', at: this.joinedAt }, false);
      };
      setTimeout(pulseHello, 120);
      this.helloTimer = setInterval(pulseHello, 750);
      this.onStatus(`⏳ 방 [${code}] 대기 중! 친구도 숫자 [${code}] 치고 들어오면 바로 시작!`);
      return code;
    }
  }

  window.onlineNet = new OnlineNet();
  window.__ojtNetProto = { encodeRemLen, encodeStr, buildConnect, buildSubscribe, buildPublish, MiniMqtt };
})();
