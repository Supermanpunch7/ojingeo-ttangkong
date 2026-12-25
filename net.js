// 오징어 땅콩: 100% 모바일 호환 4자리 방 번호 실시간 온라인 1:1 모듈 (MQTT 3.1.1 over WSS)
// - WebRTC NAT 차단 없이 SKT/KT/LGU+ 5G, 와이파이, 카톡 인앱 브라우저 어디서나 즉시 연결
// - 방 만들기/입장 구분 없이 같은 4자리 번호만 입력하면 먼저 온 사람이 대기, 친구가 들어오면 자동 매칭!
(function () {
  const BROKERS = [
    'wss://broker.emqx.io:8084/mqtt',
    'wss://broker.hivemq.com:8884/mqtt',
    'wss://mqtt.eclipseprojects.io:443/mqtt'
  ];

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
    for (const a of arrays) total += a.length;
    const out = new Uint8Array(total);
    let off = 0;
    for (const a of arrays) {
      out.set(a, off);
      off += a.length;
    }
    return out;
  }

  function buildPacket(headerByte, body) {
    const rem = new Uint8Array(encodeRemLen(body.length));
    return concatBytes(new Uint8Array([headerByte]), rem, body);
  }

  function buildConnect(clientId) {
    const vh = new Uint8Array([0x00, 0x04, 0x4d, 0x51, 0x54, 0x54, 0x04, 0x02, 0x00, 0x3c]);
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
    constructor(url) {
      this.url = url;
      this.ws = null;
      this.rx = new Uint8Array(0);
      this.packetId = 1;
      this.pingTimer = null;
      this.closed = false;
      this.onPacket = () => {};
      this.onClose = () => {};
    }

    connect(timeoutMs = 5500) {
      return new Promise((resolve, reject) => {
        let settled = false;
        const done = (ok, err) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          if (ok) resolve(this);
          else {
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
          const cid = 'ojt_' + Math.random().toString(36).slice(2, 10) + '_' + (Date.now() % 10000);
          this.ws.send(buildConnect(cid));
        };

        this.ws.onmessage = (ev) => {
          const chunk = new Uint8Array(ev.data);
          this.rx = concatBytes(this.rx, chunk);
          this.drain((type, topic, payload) => {
            if (type === 2) {
              if (payload === 0) {
                this.pingTimer = setInterval(() => {
                  if (this.ws && this.ws.readyState === WebSocket.OPEN) {
                    this.ws.send(new Uint8Array([0xc0, 0x00]));
                  }
                }, 22000);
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
          clearInterval(this.pingTimer);
          this.pingTimer = null;
          if (!settled) done(false, new Error('연결 종료됨'));
          else if (!this.closed) this.onClose();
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
            this.rx = new Uint8Array(0);
            return;
          }
        }
        if (!complete || this.rx.length < pos + remLen) return;
        const body = this.rx.subarray(pos, pos + remLen);
        this.rx = this.rx.subarray(pos + remLen);

        if (type === 2 && body.length >= 2) {
          cb(2, '', body[1]);
        } else if (type === 3 && body.length >= 2) {
          const qos = (header >> 1) & 3;
          const tLen = (body[0] << 8) | body[1];
          const topic = dec.decode(body.subarray(2, 2 + tLen));
          const pStart = 2 + tLen + (qos > 0 ? 2 : 0);
          const payload = dec.decode(body.subarray(pStart));
          cb(3, topic, payload);
        }
      }
    }

    subscribe(topic) {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
      this.ws.send(buildSubscribe(this.packetId++, topic));
    }

    publish(topic, obj) {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return false;
      try {
        this.ws.send(buildPublish(topic, JSON.stringify(obj)));
        return true;
      } catch (e) {
        return false;
      }
    }

    close() {
      this.closed = true;
      clearInterval(this.pingTimer);
      this.pingTimer = null;
      if (this.ws) {
        try {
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

  async function connectBroker(preferredIdx = 0) {
    const order = [preferredIdx];
    for (let i = 0; i < BROKERS.length; i++) if (i !== preferredIdx) order.push(i);
    let lastErr = null;
    for (const idx of order) {
      try {
        const client = new MiniMqtt(BROKERS[idx]);
        await client.connect(5000);
        return { client, brokerIdx: idx };
      } catch (e) {
        lastErr = e;
      }
    }
    throw lastErr || new Error('온라인 서버에 연결할 수 없습니다.');
  }

  class OnlineNet {
    constructor() {
      this.client = null;
      this.brokerIdx = 0;
      this.role = null; // 'host' | 'guest' | null (자동 결정)
      this.roomCode = '';
      this.myId = Math.random().toString(36).slice(2, 10);
      this.joinedAt = 0;
      this.peerId = '';
      this.connected = false;
      this.waiting = false;
      this.helloTimer = null;
      this.hbTimer = null;
      this.lastPeerSeen = 0;
      this.onStatus = () => {};
      this.onConnected = () => {};
      this.onMessage = () => {};
      this.onDisconnect = () => {};
      this.onRoomClosed = () => {};

      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && this.roomCode && (this.waiting || this.connected)) {
          const alive = this.client && this.client.ws && this.client.ws.readyState === WebSocket.OPEN;
          if (!alive) this.reconnectCurrent();
        }
      });
    }

    isActive() {
      return this.connected && !!this.client && !!this.client.ws && this.client.ws.readyState === WebSocket.OPEN;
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
      url.searchParams.set('b', String(this.brokerIdx));
      return url.toString();
    }

    clearTimers() {
      clearInterval(this.helloTimer);
      clearInterval(this.hbTimer);
      this.helloTimer = null;
      this.hbTimer = null;
    }

    close(silent = false) {
      if (this.connected && this.client) {
        this.sendRaw({ t: '_bye' });
      }
      this.clearTimers();
      this.connected = false;
      this.waiting = false;
      this.role = null;
      this.roomCode = '';
      this.peerId = '';
      if (this.client) {
        this.client.close();
        this.client = null;
      }
      if (!silent) this.onRoomClosed();
    }

    async reconnectCurrent() {
      const code = this.roomCode;
      const bIdx = this.brokerIdx;
      const wasConnected = this.connected;
      if (!code) return;
      try {
        if (this.client) this.client.close();
        const { client, brokerIdx } = await connectBroker(bIdx);
        this.client = client;
        this.brokerIdx = brokerIdx;
        this.attachClient(client);
        client.subscribe(this.roomTopic());
        if (wasConnected) {
          this.lastPeerSeen = Date.now();
          this.sendRaw({ t: '_hb' });
        } else if (this.waiting) {
          this.sendRaw({ t: '_hello', at: this.joinedAt });
        }
      } catch (e) {
        /* 다음 재시도 */
      }
    }

    attachClient(client) {
      client.onPacket = (topic, raw) => {
        if (topic !== this.roomTopic()) return;
        let msg;
        try {
          msg = JSON.parse(raw);
        } catch (e) {
          return;
        }
        if (!msg || typeof msg !== 'object') return;
        if (msg._from === this.myId) return;
        this.lastPeerSeen = Date.now();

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
              // 상대가 아직 _hello 를 보냈으면 응답
              this.sendRaw({ t: '_hello_ack', at: this.joinedAt, to: msg._from });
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
          this.sendRaw({ t: '_hello_ack', at: this.joinedAt, to: msg._from });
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
        if (this.roomCode && (this.waiting || this.connected)) {
          setTimeout(() => this.reconnectCurrent(), 900);
        }
      };
    }

    startHeartbeat() {
      clearInterval(this.hbTimer);
      this.lastPeerSeen = Date.now();
      this.hbTimer = setInterval(() => {
        if (!this.connected) return;
        this.sendRaw({ t: '_hb' });
        if (Date.now() - this.lastPeerSeen > 18000) {
          this.connected = false;
          this.clearTimers();
          this.onStatus('상대방 응답이 끊어졌습니다.');
          this.onDisconnect();
        }
      }, 2500);
    }

    sendRaw(obj) {
      if (!this.client) return false;
      return this.client.publish(this.roomTopic(), Object.assign({ _from: this.myId }, obj));
    }

    send(payload) {
      if (!this.connected) return;
      this.sendRaw(payload);
    }

    // 4자리 번호로 즉시 접속 (먼저 들어온 사람은 대기, 친구가 같은 번호로 오면 자동 매칭!)
    async enterRoom(rawCode, preferredBroker = 0) {
      const code = String(rawCode || '').replace(/[^0-9]/g, '').slice(0, 4);
      if (code.length !== 4) {
        this.onStatus('숫자 4자리를 입력해주세요! (예: 1234)');
        throw new Error('숫자 4자리를 입력해주세요.');
      }
      this.close(true);
      this.onStatus(`방 [${code}] 서버 접속 중...`);
      const { client, brokerIdx } = await connectBroker(Number.isFinite(preferredBroker) ? preferredBroker : 0);
      this.client = client;
      this.brokerIdx = brokerIdx;
      this.roomCode = code;
      this.joinedAt = Date.now();
      this.peerId = '';
      this.role = null;
      this.connected = false;
      this.waiting = true;
      this.attachClient(client);
      client.subscribe(this.roomTopic());

      const pulseHello = () => {
        if (!this.waiting || this.connected) return;
        this.sendRaw({ t: '_hello', at: this.joinedAt });
      };
      setTimeout(pulseHello, 150);
      this.helloTimer = setInterval(pulseHello, 750);
      this.onStatus(`⏳ 방 [${code}] 대기 중! 친구도 숫자 [${code}] 치고 들어오면 바로 시작!`);
      return code;
    }
  }

  window.onlineNet = new OnlineNet();
  window.__ojtNetProto = { encodeRemLen, encodeStr, buildConnect, buildSubscribe, buildPublish, MiniMqtt };
})();
