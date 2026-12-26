// 오징어 땅콩: 80년대 향수 레트로 아케이드 · 시티팝 & 웅장한 브라스 Web Audio 사운드 엔진 (외부 음원 0개)
// - 마스터 버스: 컴프레서 + 합성 리버브(홀 IR) + 음악/효과음 분리 버스 + 덕킹
// - 배경음: 밝고 웅장한 80년대 시티팝/오락실 감성 (C Major, DX7 일렉피아노·신스브라스·옥타브 신스베이스·게이트 스네어·크리스탈 아르페지오)
(function () {
  const midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // 밝은 C Major / 80년대 향수 음계
  const N = {
    C4: 60, D4: 62, E4: 64, F4: 65, G4: 67, A4: 69, B4: 71,
    C5: 72, D5: 74, E5: 76, F5: 77, G5: 79, A5: 81, B5: 83,
    C6: 84, D6: 86, E6: 88
  };

  // 16스텝(4/4박 16분음표) × 8마디 — C - G - Am - Em - F - C - Dm - G (80년대 시티팝/골목 히어로 코드 진행!)
  const ROOTS = { C: 48, G: 43, Am: 45, Em: 40, F: 41, Dm: 50, D: 38, A: 45, Bb: 46 };
  const PROG80 = ['C', 'G', 'Am', 'Em', 'F', 'C', 'Dm', 'G'];
  const CHORD_TONES = {
    C: [0, 4, 7, 11],
    G: [0, 4, 7, 12],
    Am: [0, 3, 7, 10],
    Em: [0, 3, 7, 10],
    F: [0, 4, 7, 11],
    Dm: [0, 3, 7, 10]
  };
  const MINOR80 = { Am: true, Em: true, Dm: true };

  // 80년대 로비 향수 시티팝 멜로디 [step(0..15), midi, len]
  const LOBBY_MEL80 = [
    [[0, N.E5, 3], [3, N.G5, 3], [6, N.C6, 4], [10, N.B5, 2], [12, N.G5, 4]],
    [[0, N.A5, 3], [3, N.G5, 3], [6, N.D5, 6], [12, N.E5, 4]],
    [[0, N.C5, 3], [3, N.E5, 3], [6, N.A5, 4], [10, N.G5, 2], [12, N.E5, 4]],
    [[0, N.G5, 6], [6, N.E5, 4], [10, N.D5, 6]],
    [[0, N.A5, 3], [3, N.G5, 3], [6, N.F5, 4], [10, N.E5, 2], [12, N.F5, 4]],
    [[0, N.G5, 4], [4, N.E5, 4], [8, N.C5, 8]],
    [[0, N.D5, 3], [3, N.F5, 3], [6, N.A5, 4], [10, N.G5, 2], [12, N.F5, 4]],
    [[0, N.G5, 6], [6, N.A5, 4], [10, N.B5, 6]]
  ];

  // 80년대 오락실·88서울 스타일 신나는 히어로 전투 멜로디
  const BATTLE_MEL80 = [
    [[0, N.G5, 2], [2, N.E5, 2], [4, N.G5, 2], [6, N.C6, 4], [10, N.B5, 2], [12, N.G5, 4]],
    [[0, N.A5, 2], [2, N.G5, 2], [4, N.D5, 4], [8, N.G5, 2], [10, N.A5, 2], [12, N.B5, 4]],
    [[0, N.C6, 3], [3, N.A5, 3], [6, N.E5, 4], [10, N.G5, 2], [12, N.A5, 4]],
    [[0, N.G5, 4], [4, N.E5, 2], [6, N.G5, 2], [8, N.B5, 4], [12, N.G5, 4]],
    [[0, N.A5, 2], [2, N.A5, 2], [4, N.C6, 4], [8, N.A5, 2], [10, N.G5, 2], [12, N.F5, 4]],
    [[0, N.E5, 2], [2, N.G5, 2], [4, N.C6, 4], [8, N.G5, 4], [12, N.E5, 4]],
    [[0, N.F5, 2], [2, N.A5, 2], [4, N.D6, 4], [8, N.C6, 2], [10, N.A5, 2], [12, N.F5, 4]],
    [[0, N.G5, 2], [2, N.G5, 2], [4, N.A5, 2], [6, N.B5, 2], [8, N.C6, 4], [12, N.D6, 4]]
  ];

  // 피버 타임 터보 신스 리프
  const FEVER_MEL80 = [
    [[0, N.C6, 2], [2, N.G5, 2], [4, N.A5, 2], [6, N.C6, 2], [8, N.D6, 2], [10, N.C6, 2], [12, N.E6, 4]],
    [[0, N.D6, 2], [2, N.B5, 2], [4, N.G5, 2], [6, N.B5, 2], [8, N.C6, 4], [12, N.G5, 4]]
  ];

  const IS_LOW_END_AUDIO =
    typeof navigator !== 'undefined' &&
    ((navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 6) ||
      (navigator.deviceMemory && navigator.deviceMemory <= 4) ||
      /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent || ''));

  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.musicOn = true;
      this.lowEnd = IS_LOW_END_AUDIO;
      this.mode = 'off';
      this.pendingMode = null;
      this.tempo = 72;
      this.step = 0;
      this.bar = 0;
      this.nextTime = 0;
      this.timer = null;
      this.musicLevel = 0.54;
      this.lastVoice = 0;
      this.koVoice = null;
      this.lastPunch = 0;
      this.lastHop = 0;
      this.lastDanger = 0;
      this.lobbyReturnTimer = null;
      this.activeVoices = 0;
      this.maxVoices = IS_LOW_END_AUDIO ? 22 : 44;
    }

    // ───────────── 그래프 구성 (초경량 80년대 스테레오 에코 버스 — 무거운 FFT 컨볼버 제거) ─────────────
    init() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC({ latencyHint: 'interactive' });
        this.buildGraph();
        this.ensureScheduler();
        document.addEventListener('visibilitychange', () => {
          if (!this.ctx) return;
          if (document.hidden) {
            this.stopScheduler();
            this.ctx.suspend().catch(() => {});
          } else {
            this.ctx.resume().catch(() => {});
            this.ensureScheduler();
          }
        });
        this.pickVoice();
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      this.ensureScheduler();
    }

    ensureScheduler() {
      if (!this.ctx || document.hidden || this.mode === 'off' || this.muted || !this.musicOn) return;
      if (!this.timer) {
        this.nextTime = Math.max(this.nextTime, this.ctx.currentTime + 0.04);
        this.timer = setInterval(() => this.schedule(), 35);
      }
    }

    stopScheduler() {
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
    }

    buildGraph() {
      const c = this.ctx;
      this.master = c.createGain();
      this.master.gain.value = this.muted ? 0 : 0.92;
      this.comp = c.createDynamicsCompressor();
      this.comp.threshold.value = -16;
      this.comp.knee.value = 12;
      this.comp.ratio.value = 4;
      this.comp.attack.value = 0.004;
      this.comp.release.value = 0.22;
      this.master.connect(this.comp);
      this.comp.connect(c.destination);

      // 무거운 2.8초 스테레오 FFT ConvolverNode 대신 CPU 점유율 0.3% 미만의 80년대 아날로그 스테레오 에코 공간계 구성
      this.reverb = c.createGain();
      this.reverb.gain.value = 1.0;
      const dlyL = c.createDelay(0.3);
      const dlyR = c.createDelay(0.3);
      dlyL.delayTime.value = 0.092;
      dlyR.delayTime.value = 0.148;
      const damp = c.createBiquadFilter();
      damp.type = 'lowpass';
      damp.frequency.value = 2300;
      const fb = c.createGain();
      fb.gain.value = 0.24;
      const revOut = c.createGain();
      revOut.gain.value = 0.26;

      this.reverb.connect(damp);
      damp.connect(dlyL);
      damp.connect(dlyR);
      dlyL.connect(revOut);
      dlyR.connect(revOut);
      dlyR.connect(fb);
      fb.connect(damp);
      revOut.connect(this.master);

      // 공용 리버브 센드 버스 (노트마다 새 GainNode를 만들지 않고 재사용!)
      this.revLow = c.createGain();
      this.revLow.gain.value = 0.15;
      this.revLow.connect(this.reverb);

      this.revMid = c.createGain();
      this.revMid.gain.value = 0.32;
      this.revMid.connect(this.reverb);

      this.revHigh = c.createGain();
      this.revHigh.gain.value = 0.48;
      this.revHigh.connect(this.reverb);

      this.musicBus = c.createGain();
      this.musicBus.gain.value = this.musicOn ? this.musicLevel : 0;
      this.musicBus.connect(this.master);

      this.sfxBus = c.createGain();
      this.sfxBus.gain.value = 0.95;
      this.sfxBus.connect(this.master);

      const len = Math.floor(c.sampleRate * 1.2);
      this.noiseBuf = c.createBuffer(1, len, c.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }

    connectDest(node, bus, rev = 0, pan = 0) {
      const targetBus = bus || this.sfxBus;
      let tail = node;
      if (!this.lowEnd && pan && Math.abs(pan) > 0.08 && this.ctx.createStereoPanner) {
        const p = this.ctx.createStereoPanner();
        p.pan.value = pan;
        node.connect(p);
        tail = p;
      }
      tail.connect(targetBus);
      if (rev > 0.04) {
        tail.connect(rev >= 0.4 ? this.revHigh : rev >= 0.22 ? this.revMid : this.revLow);
      }
      return tail;
    }

    // 하위 호환용 출력 노드 헬퍼 (종료 후 자동 해제 지원)
    out(bus, rev = 0, pan = 0) {
      const g = this.ctx.createGain();
      this.connectDest(g, bus, rev, pan);
      return g;
    }

    trackSource(src, nodesToClean) {
      this.activeVoices++;
      src.onended = () => {
        this.activeVoices = Math.max(0, this.activeVoices - 1);
        for (let i = 0; i < nodesToClean.length; i++) {
          try {
            nodesToClean[i].disconnect();
          } catch (e) {
            /* ignore */
          }
        }
      };
    }

    ok() {
      return this.ctx && !this.muted;
    }

    now() {
      return this.ctx ? this.ctx.currentTime : 0;
    }

    // ───────────── 저수준 보이스 (자동 노드 정리 + 보이스 캡) ─────────────
    osc(t, { type = 'sine', freq = 440, slideTo = null, slideDur = 0.1, dur = 0.2, vol = 0.2, attack = 0.005, bus, rev = 0, pan = 0, filter = null, detune = 0 }) {
      if (this.activeVoices >= this.maxVoices && bus === this.musicBus) return null;
      const c = this.ctx;
      const o = c.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      if (detune) o.detune.value = detune;
      if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + slideDur);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      const clean = [o, g];
      if (filter) {
        const f = c.createBiquadFilter();
        f.type = filter.type || 'lowpass';
        f.frequency.value = filter.freq || 1000;
        f.Q.value = filter.q || 0.7;
        o.connect(f);
        f.connect(g);
        clean.push(f);
      } else {
        o.connect(g);
      }
      const tail = this.connectDest(g, bus || this.sfxBus, rev, pan);
      if (tail !== g) clean.push(tail);
      this.trackSource(o, clean);
      o.start(t);
      o.stop(t + dur + 0.04);
      return o;
    }

    noise(t, { dur = 0.2, vol = 0.2, type = 'bandpass', freq = 1000, q = 1, sweepTo = null, attack = 0.003, bus, rev = 0, pan = 0 }) {
      if (this.activeVoices >= this.maxVoices && bus === this.musicBus) return;
      const c = this.ctx;
      const src = c.createBufferSource();
      src.buffer = this.noiseBuf;
      const f = c.createBiquadFilter();
      f.type = type;
      f.frequency.setValueAtTime(freq, t);
      if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
      f.Q.value = q;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f);
      f.connect(g);
      const clean = [src, f, g];
      const tail = this.connectDest(g, bus || this.sfxBus, rev, pan);
      if (tail !== g) clean.push(tail);
      this.trackSource(src, clean);
      src.start(t, Math.random() * 0.8);
      src.stop(t + dur + 0.04);
    }

    // ───────────── 국악 타악기 ─────────────
    buk(t, vel = 1, bus) {
      bus = bus || this.musicBus;
      this.osc(t, { freq: 105, slideTo: 44, slideDur: 0.32, dur: 0.6, vol: 0.85 * vel, bus, rev: 0.22 });
      this.osc(t, { freq: 62, dur: 0.45, vol: 0.35 * vel, bus, rev: 0.1 });
      this.noise(t, { dur: 0.09, vol: 0.32 * vel, type: 'lowpass', freq: 900, bus, rev: 0.15 });
    }

    jangguKung(t, vel = 1) {
      this.osc(t, { freq: 160, slideTo: 82, slideDur: 0.18, dur: 0.3, vol: 0.42 * vel, bus: this.musicBus, rev: 0.18, pan: -0.25 });
      this.noise(t, { dur: 0.05, vol: 0.12 * vel, type: 'lowpass', freq: 700, bus: this.musicBus, pan: -0.25 });
    }

    jangguTta(t, vel = 1) {
      this.noise(t, { dur: 0.06, vol: 0.32 * vel, type: 'bandpass', freq: 3200, q: 2.2, bus: this.musicBus, rev: 0.16, pan: 0.3 });
      this.osc(t, { type: 'triangle', freq: 780, slideTo: 520, slideDur: 0.05, dur: 0.07, vol: 0.12 * vel, bus: this.musicBus, pan: 0.3 });
    }

    kkwaeng(t, vel = 1, open = false, bus) {
      bus = bus || this.musicBus;
      const c = this.ctx;
      const g = c.createGain();
      const dur = open ? 0.5 : 0.095;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.09 * vel, t + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      const hp = c.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 1400;
      hp.connect(g);
      const clean = [hp, g];
      const tail = this.connectDest(g, bus, 0.22, 0.15);
      if (tail !== g) clean.push(tail);
      const freqs = this.lowEnd ? [1180, 1735, 2610] : [1180, 1735, 2610, 3420, 4690];
      let first = null;
      freqs.forEach((f, idx) => {
        const o = c.createOscillator();
        o.type = 'square';
        o.frequency.value = f * (0.995 + Math.random() * 0.01);
        o.connect(hp);
        clean.push(o);
        if (idx === 0) first = o;
        o.start(t);
        o.stop(t + dur + 0.02);
      });
      if (first) this.trackSource(first, clean);
    }

    jing(t, vel = 1, bus) {
      bus = bus || this.musicBus;
      const parts = this.lowEnd
        ? [[66, 1.0], [99.5, 0.55], [132.5, 0.42], [178, 0.28]]
        : [[66, 1.0], [99.5, 0.55], [132.5, 0.42], [178, 0.3], [229, 0.18], [301, 0.1]];
      parts.forEach(([f, a], i) => {
        this.osc(t, {
          freq: f,
          slideTo: f * 0.985,
          slideDur: 2.8,
          dur: 3.4 - i * 0.35,
          vol: 0.22 * a * vel,
          attack: 0.03 + i * 0.01,
          bus,
          rev: 0.45
        });
      });
      this.noise(t, { dur: 0.5, vol: 0.06 * vel, type: 'lowpass', freq: 400, attack: 0.05, bus, rev: 0.35 });
    }

    woodblock(t, freq = 1100, vol = 0.22) {
      this.osc(t, { freq, slideTo: freq * 0.8, slideDur: 0.04, dur: 0.07, vol, rev: 0.12 });
      this.noise(t, { dur: 0.02, vol: vol * 0.5, freq: 4000, q: 1.5 });
    }

    // ───────────── 선율/화성 악기 ─────────────
    taepyeongso(t, midi, dur, vel = 1, bus) {
      bus = bus || this.musicBus;
      const c = this.ctx;
      const f = midiToFreq(midi);
      const o1 = c.createOscillator();
      const o2 = c.createOscillator();
      o1.type = 'sawtooth';
      o2.type = 'square';
      o2.detune.value = 7;
      o1.frequency.setValueAtTime(f * 0.94, t);
      o1.frequency.exponentialRampToValueAtTime(f, t + 0.06);
      o2.frequency.setValueAtTime(f * 0.94, t);
      o2.frequency.exponentialRampToValueAtTime(f, t + 0.06);
      const bp = c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1650;
      bp.Q.value = 0.85;
      const g = c.createGain();
      const v = 0.16 * vel;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v, t + 0.025);
      g.gain.setValueAtTime(v * 0.85, t + Math.max(0.03, dur - 0.06));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.08);
      const mix2 = c.createGain();
      mix2.gain.value = 0.35;
      o1.connect(bp);
      o2.connect(mix2);
      mix2.connect(bp);
      bp.connect(g);
      const clean = [o1, o2, mix2, bp, g];
      if (!this.lowEnd) {
        const lfo = c.createOscillator();
        lfo.frequency.value = 5.8;
        const lfoG = c.createGain();
        lfoG.gain.setValueAtTime(0, t);
        lfoG.gain.linearRampToValueAtTime(f * 0.018, t + Math.min(0.35, dur * 0.6));
        lfo.connect(lfoG);
        lfoG.connect(o1.frequency);
        lfoG.connect(o2.frequency);
        lfo.start(t);
        lfo.stop(t + dur + 0.1);
        clean.push(lfo, lfoG);
      }
      const tail = this.connectDest(g, bus, 0.3, 0.05);
      if (tail !== g) clean.push(tail);
      this.trackSource(o1, clean);
      o1.start(t);
      o2.start(t);
      o1.stop(t + dur + 0.1);
      o2.stop(t + dur + 0.1);
    }

    daegeum(t, midi, dur, vel = 1, bus) {
      bus = bus || this.musicBus;
      const c = this.ctx;
      const f = midiToFreq(midi);
      const o = c.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f * 0.97, t);
      o.frequency.exponentialRampToValueAtTime(f, t + 0.12);
      const g = c.createGain();
      const v = 0.2 * vel;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v, t + 0.09);
      g.gain.setValueAtTime(v * 0.8, t + Math.max(0.1, dur - 0.1));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.22);
      o.connect(g);
      const clean = [o, g];
      const tail = this.connectDest(g, bus, 0.42, -0.1);
      if (tail !== g) clean.push(tail);
      this.trackSource(o, clean);
      o.start(t);
      o.stop(t + dur + 0.25);
      this.noise(t, { dur: dur * 0.85, vol: 0.025 * vel, type: 'bandpass', freq: f * 2.2, q: 3, attack: 0.08, bus, rev: 0.28 });
    }

    pad(t, root, dur, vol = 1, minor = true) {
      const notes = this.lowEnd ? [root + 12, root + 19, root + (minor ? 27 : 28)] : [root + 12, root + 19, root + 24, root + (minor ? 27 : 28)];
      notes.forEach((m, i) => {
        this.osc(t, {
          type: 'sawtooth',
          freq: midiToFreq(m),
          detune: i % 2 === 0 ? -7 : 7,
          dur: dur + 0.35,
          attack: Math.min(0.5, dur * 0.4),
          vol: 0.045 * vol * (i === 3 ? 0.6 : 1),
          bus: this.musicBus,
          rev: 0.45,
          filter: { type: 'lowpass', freq: 1100, q: 0.5 }
        });
      });
    }

    bass(t, midi, dur, vol = 1) {
      this.osc(t, { type: 'sawtooth', freq: midiToFreq(midi), dur, vol: 0.16 * vol, attack: 0.01, bus: this.musicBus, filter: { type: 'lowpass', freq: 380, q: 1.2 } });
      this.osc(t, { type: 'sine', freq: midiToFreq(midi), dur, vol: 0.22 * vol, attack: 0.01, bus: this.musicBus });
    }

    brass(t, root, dur, vol = 1, bus) {
      this.retroBrass(t, root, dur, vol, false, bus || this.musicBus);
    }

    gayageum(t, midi, dur = 0.45, vel = 1, bus, pan = -0.18) {
      bus = bus || this.musicBus;
      const c = this.ctx;
      const f = midiToFreq(midi);
      const o1 = c.createOscillator();
      o1.type = 'triangle';
      o1.frequency.setValueAtTime(f * 1.018, t);
      o1.frequency.exponentialRampToValueAtTime(f, t + 0.045);

      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(Math.min(5200, f * 7), t);
      lp.frequency.exponentialRampToValueAtTime(Math.max(420, f * 1.6), t + Math.min(0.42, dur));
      lp.Q.value = 1.4;

      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.18 * vel, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.07);

      o1.connect(lp);
      const clean = [o1, lp, g];
      if (!this.lowEnd) {
        const o2 = c.createOscillator();
        const g2 = c.createGain();
        o2.type = 'sawtooth';
        o2.frequency.setValueAtTime(f * 2.01, t);
        o2.frequency.exponentialRampToValueAtTime(f * 2, t + 0.045);
        g2.gain.value = 0.22;
        o2.connect(g2);
        g2.connect(lp);
        o2.start(t);
        o2.stop(t + dur + 0.1);
        clean.push(o2, g2);
      }
      lp.connect(g);
      const tail = this.connectDest(g, bus, 0.26, pan);
      if (tail !== g) clean.push(tail);
      this.trackSource(o1, clean);
      o1.start(t);
      o1.stop(t + dur + 0.1);
      this.noise(t, { dur: 0.018, vol: 0.055 * vel, type: 'bandpass', freq: 2900, q: 2, bus, pan });
    }

    choir(t, root, dur, vol = 1, minor = true, bus) {
      bus = bus || this.musicBus;
      const chord = [root + 12, root + 19, root + (minor ? 27 : 28)];
      chord.forEach((m, idx) => {
        this.osc(t, {
          type: 'sawtooth',
          freq: midiToFreq(m),
          detune: idx % 2 === 0 ? -6 : 6,
          dur: dur + 0.35,
          attack: Math.min(0.4, dur * 0.35),
          vol: 0.065 * vol * (idx === 2 ? 0.72 : 1),
          bus,
          rev: 0.48,
          filter: { type: 'bandpass', freq: 920, q: 2.2 }
        });
      });
    }

    warHorn(t, midi, dur = 1.2, vol = 1, bus) {
      bus = bus || this.sfxBus;
      const c = this.ctx;
      const f = midiToFreq(midi);
      const o1 = c.createOscillator();
      const o2 = c.createOscillator();
      o1.type = 'sawtooth';
      o2.type = 'triangle';
      o1.frequency.setValueAtTime(f * 0.96, t);
      o1.frequency.exponentialRampToValueAtTime(f, t + 0.14);
      o2.frequency.setValueAtTime(f * 0.48, t);
      o2.frequency.exponentialRampToValueAtTime(f * 0.5, t + 0.14);

      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(280, t);
      lp.frequency.exponentialRampToValueAtTime(1650, t + 0.22);
      lp.frequency.exponentialRampToValueAtTime(620, t + dur);
      lp.Q.value = 2.4;

      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.22 * vol, t + 0.12);
      g.gain.setValueAtTime(0.19 * vol, t + Math.max(0.15, dur - 0.25));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.32);

      o1.connect(lp);
      o2.connect(lp);
      lp.connect(g);
      const clean = [o1, o2, lp, g];
      const tail = this.connectDest(g, bus, 0.45, 0);
      if (tail !== g) clean.push(tail);
      this.trackSource(o1, clean);
      o1.start(t);
      o2.start(t);
      o1.stop(t + dur + 0.36);
      o2.stop(t + dur + 0.36);
    }

    heartbeat(t, vol = 1) {
      this.osc(t, { freq: 62, slideTo: 40, slideDur: 0.12, dur: 0.22, vol: 0.5 * vol, bus: this.musicBus });
      this.osc(t + 0.17, { freq: 58, slideTo: 38, slideDur: 0.12, dur: 0.2, vol: 0.38 * vol, bus: this.musicBus });
    }

    scheduleLobbyReturn(delayMs) {
      if (this.lobbyReturnTimer) clearTimeout(this.lobbyReturnTimer);
      this.lobbyReturnTimer = setTimeout(() => {
        this.lobbyReturnTimer = null;
        this.setMode('lobby');
      }, delayMs);
    }

    // ───────────── 80년대 레트로 시티팝 · 오락실 신스 악기 (자동 그래프 해제 + 저사양 경량화) ─────────────
    retroKick(t, v = 1, bus = this.musicBus) {
      this.osc(t, { freq: 165, slideTo: 44, slideDur: 0.11, dur: 0.23, vol: 0.46 * v, attack: 0.004, bus, rev: 0.06 });
      if (!this.lowEnd || bus !== this.musicBus) {
        this.noise(t, { dur: 0.022, vol: 0.09 * v, type: 'bandpass', freq: 2400, q: 1.4, bus });
      }
    }

    retroSnare(t, v = 1, bus = this.musicBus) {
      this.osc(t, { type: 'triangle', freq: 235, slideTo: 125, slideDur: 0.09, dur: 0.14, vol: 0.24 * v, attack: 0.003, bus, rev: 0.25 });
      this.noise(t, { dur: 0.2, vol: 0.23 * v, type: 'bandpass', freq: 1950, q: 0.75, bus, rev: 0.45 });
      if (!this.lowEnd) {
        this.noise(t + 0.012, { dur: 0.085, vol: 0.11 * v, type: 'highpass', freq: 3400, q: 0.8, bus, rev: 0.28 });
      }
    }

    retroHat(t, v = 0.7, open = false, bus = this.musicBus) {
      this.noise(t, {
        dur: open ? 0.17 : 0.04,
        vol: (open ? 0.095 : 0.072) * v,
        type: 'highpass',
        freq: open ? 6200 : 7800,
        q: 1.1,
        bus,
        rev: open ? 0.2 : 0,
        pan: 0.22
      });
    }

    // 80년대 야마하 DX7 감성 FM 일렉트릭 피아노
    fmEpiano(t, midi, dur, v = 0.8, bus = this.musicBus, pan = 0) {
      if (this.activeVoices >= this.maxVoices && bus === this.musicBus) return;
      const c = this.ctx;
      const f = midiToFreq(midi);
      const car = c.createOscillator();
      const mod = c.createOscillator();
      const modG = c.createGain();
      const env = c.createGain();
      car.type = 'sine';
      car.frequency.value = f;
      mod.type = 'sine';
      mod.frequency.value = f * 7;
      modG.gain.setValueAtTime(f * 2.3 * v, t);
      modG.gain.exponentialRampToValueAtTime(f * 0.12, t + Math.min(0.22, dur));
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.115 * v, t + 0.008);
      env.gain.exponentialRampToValueAtTime(0.032 * v, t + dur * 0.45);
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.06);
      mod.connect(modG);
      modG.connect(car.frequency);
      car.connect(env);
      const clean = [car, mod, modG, env];
      const tail = this.connectDest(env, bus, 0.32, pan);
      if (tail !== env) clean.push(tail);
      this.trackSource(car, clean);
      car.start(t);
      mod.start(t);
      car.stop(t + dur + 0.08);
      mod.stop(t + dur + 0.08);
    }

    // 80년대 펑키 신스 베이스 (Juno/Moog)
    retroBass(t, midi, dur, v = 0.9, bus = this.musicBus) {
      if (this.activeVoices >= this.maxVoices && bus === this.musicBus) return;
      const c = this.ctx;
      const f = midiToFreq(midi);
      const o1 = c.createOscillator();
      const flt = c.createBiquadFilter();
      const g = c.createGain();
      o1.type = 'sawtooth';
      o1.frequency.value = f;
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(1400, t);
      flt.frequency.exponentialRampToValueAtTime(330, t + Math.min(0.18, dur));
      flt.Q.value = 2.8;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime((this.lowEnd ? 0.2 : 0.16) * v, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.03);
      o1.connect(flt);
      const clean = [o1, flt, g];
      let o2 = null;
      if (!this.lowEnd) {
        o2 = c.createOscillator();
        o2.type = 'square';
        o2.frequency.value = f * 0.5;
        o2.connect(flt);
        clean.push(o2);
      }
      flt.connect(g);
      const tail = this.connectDest(g, bus, 0.05, 0);
      if (tail !== g) clean.push(tail);
      this.trackSource(o1, clean);
      o1.start(t);
      o1.stop(t + dur + 0.05);
      if (o2) {
        o2.start(t);
        o2.stop(t + dur + 0.05);
      }
    }

    // 80년대 웅장한 폴리 신스 브라스
    retroBrass(t, rootMidi, dur, v = 0.9, minor = false, bus = this.musicBus) {
      if (this.activeVoices >= this.maxVoices && bus === this.musicBus) return;
      const c = this.ctx;
      const third = minor ? 3 : 4;
      const notes = this.lowEnd
        ? [rootMidi + 12, rootMidi + 12 + third, rootMidi + 19]
        : [rootMidi + 12, rootMidi + 12 + third, rootMidi + 19, rootMidi + 24];
      const flt = c.createBiquadFilter();
      const g = c.createGain();
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(620, t);
      flt.frequency.linearRampToValueAtTime(3500, t + 0.065);
      flt.frequency.exponentialRampToValueAtTime(1450, t + dur);
      flt.Q.value = 1.5;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime((this.lowEnd ? 0.115 : 0.095) * v, t + 0.03);
      g.gain.setValueAtTime((this.lowEnd ? 0.098 : 0.082) * v, t + Math.max(0.04, dur - 0.08));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.08);
      flt.connect(g);
      const clean = [flt, g];
      const tail = this.connectDest(g, bus, 0.36, 0);
      if (tail !== g) clean.push(tail);
      let leadOsc = null;
      notes.forEach((m, idx) => {
        const o = c.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = midiToFreq(m);
        o.detune.value = idx % 2 === 0 ? -6 : 6;
        o.connect(flt);
        clean.push(o);
        if (idx === 0) leadOsc = o;
        o.start(t);
        o.stop(t + dur + 0.1);
      });
      if (leadOsc) this.trackSource(leadOsc, clean);
    }

    // 80년대 밝고 경쾌한 아케이드 히어로 리드 신스
    retroLead(t, midi, dur, v = 0.9, bus = this.musicBus) {
      if (this.activeVoices >= this.maxVoices && bus === this.musicBus) return;
      const c = this.ctx;
      const f = midiToFreq(midi);
      const o1 = c.createOscillator();
      const o2 = c.createOscillator();
      const flt = c.createBiquadFilter();
      const g = c.createGain();
      o1.type = 'sawtooth';
      o2.type = 'square';
      o1.frequency.value = f;
      o2.frequency.value = f;
      o2.detune.value = 8;
      const clean = [o1, o2, flt, g];
      if (!this.lowEnd) {
        const vib = c.createOscillator();
        const vibG = c.createGain();
        vib.frequency.value = 5.6;
        vibG.gain.value = f * 0.008;
        vib.connect(vibG);
        vibG.connect(o1.frequency);
        vibG.connect(o2.frequency);
        vib.start(t);
        vib.stop(t + dur + 0.07);
        clean.push(vib, vibG);
      }
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(4100, t);
      flt.frequency.exponentialRampToValueAtTime(1850, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.095 * v, t + 0.014);
      g.gain.setValueAtTime(0.078 * v, t + Math.max(0.03, dur - 0.06));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.05);
      o1.connect(flt);
      o2.connect(flt);
      flt.connect(g);
      const tail = this.connectDest(g, bus, 0.32, 0.08);
      if (tail !== g) clean.push(tail);
      this.trackSource(o1, clean);
      o1.start(t);
      o2.start(t);
      o1.stop(t + dur + 0.07);
      o2.stop(t + dur + 0.07);
    }

    // 반짝이는 80년대 크리스탈 벨 아르페지오
    retroBell(t, midi, dur = 0.24, v = 0.7, bus = this.musicBus, pan = 0) {
      this.osc(t, { type: 'triangle', freq: midiToFreq(midi), dur, vol: 0.075 * v, attack: 0.006, bus, rev: 0.42, pan });
    }

    // ───────────── 배경음 시퀀서 (80년대 향수 업비트 16스텝) ─────────────
    setMode(mode) {
      if (this.lobbyReturnTimer) {
        clearTimeout(this.lobbyReturnTimer);
        this.lobbyReturnTimer = null;
      }
      if (mode === this.mode && !this.pendingMode) return;
      if (!this.ctx) {
        this.mode = mode;
        return;
      }
      if (this.mode === 'off' || mode === 'off' || mode === 'lobby' || this.mode === 'lobby') {
        this.applyMode(mode, true);
      } else {
        this.pendingMode = mode;
      }
    }

    applyMode(mode, resetBar) {
      this.mode = mode;
      this.pendingMode = null;
      this.tempo = { lobby: 106, battle: 128, fever: 142, clutch: 152 }[mode] || 128;
      if (resetBar) {
        this.step = 0;
        this.bar = 0;
        if (this.ctx) this.nextTime = this.ctx.currentTime + 0.08;
      }
      if (mode === 'off') this.stopScheduler();
      else this.ensureScheduler();
    }

    schedule() {
      if (!this.ctx || this.mode === 'off' || this.muted || !this.musicOn || this.ctx.state !== 'running') return;
      const ahead = this.ctx.currentTime + 0.14;
      if (this.nextTime < this.ctx.currentTime - 0.25) this.nextTime = this.ctx.currentTime + 0.05;
      while (this.nextTime < ahead) {
        this.playStep(this.step, this.bar, this.nextTime);
        const stepDur = 60 / this.tempo / 4;
        this.nextTime += stepDur;
        this.step++;
        if (this.step >= 16) {
          this.step = 0;
          this.bar++;
          if (this.pendingMode) this.applyMode(this.pendingMode, false);
        }
      }
    }

    playStep(step, bar, t) {
      const stepDur = 60 / this.tempo / 4;
      const chord = PROG80[bar % 8];
      const root = ROOTS[chord];
      const minor = !!MINOR80[chord];
      const tones = CHORD_TONES[chord];
      const chordCount = this.lowEnd ? 3 : tones.length;
      const mode = this.mode;

      if (mode === 'lobby') {
        if (step === 0 || step === 10) this.retroKick(t, 0.72);
        if (step === 4 || step === 12) this.retroSnare(t, 0.58);
        if (step % 2 === 0) this.retroHat(t, step % 4 === 2 ? 0.52 : 0.34, step === 14);
        if (step === 0 || step === 6 || step === 10) {
          for (let idx = 0; idx < chordCount; idx++) {
            this.fmEpiano(t + idx * 0.012, root + 12 + tones[idx], stepDur * 4.5, 0.54, this.musicBus, (idx - 1) * 0.22);
          }
        }
        if (step === 0) this.retroBass(t, root, stepDur * 3.5, 0.72);
        if (step === 6) this.retroBass(t, root + 7, stepDur * 2.5, 0.6);
        if (step === 10) this.retroBass(t, root + 12, stepDur * 2.5, 0.65);
        if (step === 14) this.retroBass(t, root + 7, stepDur * 1.8, 0.55);
        const lmel = LOBBY_MEL80[bar % 8];
        for (let i = 0; i < lmel.length; i++) {
          const [s, m, len] = lmel[i];
          if (s === step) {
            this.fmEpiano(t, m, len * stepDur * 1.15, 0.88, this.musicBus, 0.12);
            if (!this.lowEnd && bar % 16 >= 8) this.retroBell(t, m + 12, len * stepDur * 0.9, 0.45, this.musicBus, -0.18);
          }
        }
        return;
      }

      const fever = mode === 'fever' || mode === 'clutch';
      const section = Math.floor(bar / 8) % 2;

      if (step === 0 || step === 8 || step === 10 || (fever && step === 14)) {
        this.retroKick(t, step === 0 ? 1.05 : 0.88);
      }
      if (step === 4 || step === 12) this.retroSnare(t, fever ? 1.02 : 0.88);
      if (bar % 4 === 3 && (step === 14 || step === 15)) this.retroSnare(t, 0.78);
      if ((fever && !this.lowEnd) || step % 2 === 0) {
        this.retroHat(t, step % 4 === 2 ? 0.78 : 0.46, step === 14 && !fever);
      }

      if (step % 2 === 0) {
        const oct = step % 4 === 2 ? 12 : 0;
        const note = step === 14 ? root + 7 : root + oct;
        this.retroBass(t, note, stepDur * 1.75, fever ? 1.0 : 0.88);
      }

      if (step === 0 || step === 6 || (fever && step === 12)) {
        this.retroBrass(t, root, step === 0 ? stepDur * 5.2 : stepDur * 3.0, section === 1 || fever ? 0.95 : 0.65, minor);
      }
      if (step === 4 || step === 10) {
        for (let idx = 0; idx < chordCount; idx++) {
          this.fmEpiano(t, root + 12 + tones[idx], stepDur * 2.6, 0.46, this.musicBus, (idx - 1) * 0.25);
        }
      }

      if ((fever || section === 1) && (!this.lowEnd || step % 2 === 0)) {
        const arpNote = root + 24 + tones[step % tones.length];
        this.retroBell(t, arpNote, stepDur * 1.4, fever ? 0.62 : 0.4, this.musicBus, step % 2 === 0 ? -0.35 : 0.35);
      }

      const mel = fever && bar % 4 >= 2 ? FEVER_MEL80[bar % 2] : BATTLE_MEL80[bar % 8];
      for (let i = 0; i < mel.length; i++) {
        const [s, m, len] = mel[i];
        if (s === step) {
          this.retroLead(t, m, len * stepDur * 0.94, fever ? 1.05 : 0.94);
          if (!this.lowEnd && (section === 1 || fever)) this.retroBell(t, m + 12, len * stepDur * 0.8, 0.42, this.musicBus, 0.2);
        }
      }

      if (mode === 'clutch' && (step === 0 || step === 8)) this.heartbeat(t, 0.85);
    }

    // ───────────── 공용 제어 ─────────────
    toggleMute() {
      this.muted = !this.muted;
      if (this.master) {
        const t = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(t);
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.92, t, 0.05);
      }
      if (this.muted) {
        this.stopScheduler();
        if (window.speechSynthesis) {
          setTimeout(() => {
            try {
              window.speechSynthesis.cancel();
            } catch (e) {
              /* ignore */
            }
          }, 0);
        }
      } else {
        this.ensureScheduler();
      }
      return this.muted;
    }

    toggleMusic() {
      this.musicOn = !this.musicOn;
      if (this.musicBus) {
        const t = this.ctx.currentTime;
        this.musicBus.gain.cancelScheduledValues(t);
        this.musicBus.gain.setTargetAtTime(this.musicOn ? this.musicLevel : 0, t, 0.1);
      }
      if (this.musicOn) this.ensureScheduler();
      else this.stopScheduler();
      return this.musicOn;
    }

    duck(amount = 0.3, hold = 1.2) {
      if (!this.musicBus || !this.musicOn) return;
      const t = this.ctx.currentTime;
      const g = this.musicBus.gain;
      g.cancelScheduledValues(t);
      g.setTargetAtTime(this.musicLevel * amount, t, 0.04);
      g.setTargetAtTime(this.musicLevel, t + hold, 0.5);
    }

    pickVoice() {
      if (!window.speechSynthesis) return;
      const choose = () => {
        try {
          const vs = window.speechSynthesis.getVoices() || [];
          this.koVoice = vs.find((v) => /ko(-|_)?KR/i.test(v.lang)) || vs.find((v) => /^ko/i.test(v.lang)) || null;
        } catch (e) {
          /* ignore */
        }
      };
      choose();
      window.speechSynthesis.onvoiceschanged = choose;
    }

    // 심판/관중 음성 외침 — Android TTS Binder IPC가 메인 렌더링 스레드를 블로킹하지 않도록 비동기 디퍼링 + 쿨다운 적용
    voice(text, { rate = 1.15, pitch = 1.1, force = false } = {}) {
      if (this.muted || !window.speechSynthesis || !this.koVoice) return;
      const nowMs = performance.now();
      const cooldown = this.lowEnd ? 2400 : 1400;
      if (!force && nowMs - this.lastVoice < cooldown) return;
      if (!force && window.speechSynthesis.speaking) return;
      this.lastVoice = nowMs;
      const voiceObj = this.koVoice;
      setTimeout(() => {
        if (this.muted || !window.speechSynthesis) return;
        try {
          const u = new SpeechSynthesisUtterance(text);
          u.voice = voiceObj;
          u.lang = voiceObj.lang;
          u.rate = rate;
          u.pitch = pitch;
          u.volume = 1;
          if (force && window.speechSynthesis.speaking) window.speechSynthesis.cancel();
          window.speechSynthesis.speak(u);
        } catch (e) {
          /* ignore */
        }
      }, 0);
    }

    // ───────────── 효과음 ─────────────
    cardSelect() {
      this.init();
      if (!this.ok()) return;
      this.woodblock(this.now(), 1250, 0.2);
    }

    denied() {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
      this.osc(t, { type: 'square', freq: 140, dur: 0.16, vol: 0.09, filter: { freq: 900 } });
      this.osc(t + 0.09, { type: 'square', freq: 110, dur: 0.18, vol: 0.09, filter: { freq: 900 } });
    }

    deploy() {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
      this.noise(t, { dur: 0.22, vol: 0.16, freq: 600, sweepTo: 2400, q: 1.2, rev: 0.1 });
      this.osc(t + 0.12, { freq: 150, slideTo: 60, slideDur: 0.15, dur: 0.22, vol: 0.4, rev: 0.15 });
      this.noise(t + 0.12, { dur: 0.12, vol: 0.18, type: 'lowpass', freq: 700 });
    }

    punch(isCrit = false) {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
      if (!isCrit && t - this.lastPunch < 0.06) return;
      this.lastPunch = t;
      const pan = (Math.random() - 0.5) * 0.6;
      this.osc(t, { freq: isCrit ? 140 : 180, slideTo: 48, slideDur: 0.12, dur: isCrit ? 0.3 : 0.16, vol: isCrit ? 0.6 : 0.32, pan, rev: 0.12 });
      this.noise(t, { dur: isCrit ? 0.16 : 0.07, vol: isCrit ? 0.36 : 0.2, freq: isCrit ? 1800 : 1200, q: 0.8, pan });
      if (isCrit) {
        this.noise(t, { dur: 0.05, vol: 0.3, freq: 5200, q: 1.5, pan });
        this.osc(t + 0.01, { type: 'square', freq: 880, slideTo: 1320, slideDur: 0.08, dur: 0.12, vol: 0.07, rev: 0.3 });
        this.buk(t, 0.5, this.sfxBus);
      }
    }

    slingshot() {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
      this.osc(t, { type: 'triangle', freq: 260, slideTo: 980, slideDur: 0.06, dur: 0.1, vol: 0.14 });
      this.noise(t + 0.03, { dur: 0.14, vol: 0.08, freq: 2500, sweepTo: 5000, q: 2 });
    }

    ironJump() {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
      [N.D5, N.F5, N.G5, N.A5].forEach((m, i) => this.taepyeongso(t + i * 0.055, m, 0.1, 0.8, this.sfxBus));
      this.kkwaeng(t + 0.2, 1, true, this.sfxBus);
      this.noise(t, { dur: 0.35, vol: 0.1, freq: 3000, sweepTo: 9000, q: 3, rev: 0.3 });
    }

    whistle(doubleBlast = false) {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
      const blasts = doubleBlast ? 2 : 1;
      for (let i = 0; i < blasts; i++) {
        const b = t + i * 0.24;
        const c = this.ctx;
        const o = c.createOscillator();
        o.type = 'sine';
        o.frequency.value = 2850;
        const lfo = c.createOscillator();
        lfo.frequency.value = 38;
        const lg = c.createGain();
        lg.gain.value = 140;
        lfo.connect(lg);
        lg.connect(o.frequency);
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, b);
        g.gain.linearRampToValueAtTime(0.13, b + 0.01);
        g.gain.setValueAtTime(0.13, b + 0.15);
        g.gain.exponentialRampToValueAtTime(0.0001, b + 0.2);
        o.connect(g);
        const clean = [o, lfo, lg, g];
        const tail = this.connectDest(g, this.sfxBus, 0.2, 0);
        if (tail !== g) clean.push(tail);
        this.trackSource(o, clean);
        o.start(b);
        lfo.start(b);
        o.stop(b + 0.22);
        lfo.stop(b + 0.22);
        this.noise(b, { dur: 0.2, vol: 0.05, freq: 3000, q: 1 });
      }
    }

    crowd(intensity = 1, dur = 1.8) {
      if (!this.ok()) return;
      const t = this.now();
      const freqs = this.lowEnd ? [850, 1500] : [700, 1150, 1700];
      freqs.forEach((f, i) => {
        this.noise(t + i * 0.03, { dur, vol: 0.075 * intensity, freq: f, q: 0.9, attack: 0.25, rev: 0.4, pan: (i - 1) * 0.5 });
      });
    }

    lineOut() {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
      this.whistle(false);
      this.osc(t + 0.05, { type: 'triangle', freq: 720, slideTo: 140, slideDur: 0.35, dur: 0.4, vol: 0.18, rev: 0.25 });
      this.noise(t + 0.05, { dur: 0.3, vol: 0.14, type: 'lowpass', freq: 500 });
      this.crowd(0.55, 1.1);
    }

    goal() {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
      this.duck(0.1, 3.6);
      this.whistle(true);
      this.crowd(1.4, 3.5);
      this.retroBrass(t + 0.04, ROOTS.C, 0.34, 1.25, false, this.sfxBus);
      this.retroBrass(t + 0.42, ROOTS.F, 0.34, 1.25, false, this.sfxBus);
      this.retroBrass(t + 0.80, ROOTS.G, 0.34, 1.28, false, this.sfxBus);
      this.retroBrass(t + 1.18, ROOTS.C + 12, 1.1, 1.35, false, this.sfxBus);
      this.retroBrass(t + 2.38, ROOTS.G, 0.45, 1.2, false, this.sfxBus);
      this.retroBrass(t + 2.86, ROOTS.C + 12, 0.85, 1.38, false, this.sfxBus);

      const song = [
        [0.06, N.C5, 0.14], [0.22, N.E5, 0.14], [0.38, N.G5, 0.16], [0.56, N.C6, 0.24],
        [0.82, N.B5, 0.14], [0.98, N.A5, 0.14], [1.14, N.G5, 0.26],
        [1.44, N.A5, 0.16], [1.62, N.B5, 0.16], [1.80, N.C6, 0.32],
        [2.16, N.G5, 0.16], [2.34, N.A5, 0.16], [2.52, N.B5, 0.18], [2.74, N.C6, 0.22], [2.98, N.E6, 0.65]
      ];
      song.forEach(([dt, m, dur]) => {
        this.retroLead(t + dt, m, dur, 1.12, this.sfxBus);
        if (!this.lowEnd) this.fmEpiano(t + dt, m - 12, dur + 0.15, 0.72, this.sfxBus, 0);
      });

      [N.C5, N.E5, N.G5, N.C6, N.E6, N.G5 + 12, N.C6 + 12].forEach((m, i) => {
        this.retroBell(t + 1.18 + i * 0.055, m, 0.42, 0.95, this.sfxBus, (i - 3) * 0.22);
        if (!this.lowEnd || i % 2 === 0) {
          this.retroBell(t + 2.86 + i * 0.05, m, 0.55, 1.0, this.sfxBus, (3 - i) * 0.22);
        }
      });
      const drumCount = this.lowEnd ? 8 : 12;
      for (let i = 0; i < drumCount; i++) {
        const bt = t + 0.06 + i * 0.28;
        if (i % 2 === 0) this.retroKick(bt, 0.95, this.sfxBus);
        else this.retroSnare(bt, 0.92, this.sfxBus);
      }
      this.jing(t + 1.18, 0.85, this.sfxBus);
    }

    charVoice(cardId, twinIdx = 0) {
      const V = {
        cheonha: { gender: 'male', base: 95, pitch: 0.72, rate: 1.02, formant: 0.82 },
        ttolttoli: { gender: 'male', base: 185, pitch: 1.05, rate: 1.2, formant: 1.0 },
        dolsoe: { gender: 'female', base: 255, pitch: 1.26, rate: 1.16, formant: 1.16 },
        nalssen: { gender: 'female', base: 300, pitch: 1.38, rate: 1.28, formant: 1.25 },
        marble: { gender: 'female', base: 320, pitch: 1.42, rate: 1.2, formant: 1.3 }
      };
      if (cardId === 'twins') {
        return twinIdx === 1
          ? { gender: 'female', base: 285, pitch: 1.45, rate: 1.3, formant: 1.22 }
          : { gender: 'male', base: 205, pitch: 1.15, rate: 1.26, formant: 1.05 };
      }
      return V[cardId] || null;
    }

    grunt(t, v, isCrit = false, delay = 0) {
      if (!v) return;
      const c = this.ctx;
      const dur = isCrit ? 0.17 : 0.09;
      const o = c.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(v.base * 0.92, t + delay);
      o.frequency.exponentialRampToValueAtTime(v.base * (isCrit ? 1.14 : 1.06), t + delay + dur * 0.55);
      o.frequency.exponentialRampToValueAtTime(v.base * 0.88, t + delay + dur);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t + delay);
      g.gain.linearRampToValueAtTime(isCrit ? 0.15 : 0.065, t + delay + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, t + delay + dur);
      const clean = [o, g];
      [730, 1090].forEach((ff, i) => {
        const bp = c.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = ff * v.formant;
        bp.Q.value = 2.6;
        const fg = c.createGain();
        fg.gain.value = i === 0 ? 0.9 : 0.55;
        o.connect(bp);
        bp.connect(fg);
        fg.connect(g);
        clean.push(bp, fg);
      });
      const tail = this.connectDest(g, this.sfxBus, 0.08, 0);
      if (tail !== g) clean.push(tail);
      this.trackSource(o, clean);
      o.start(t + delay);
      o.stop(t + delay + dur + 0.04);
    }

    // 캐릭터별 고유 공격 효과음 + 성별 매칭 기합/대사!
    charAttack(cardId, isCrit = false, twinIdx = 0) {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
      if (t - this.lastPunch < 0.055) return;
      this.lastPunch = t;
      const v = this.charVoice(cardId, twinIdx);
      this.grunt(t, v, isCrit);

      if (cardId === 'nalssen') {
        // 날쌘(소녀): 날카로운 가위 쉭-삭!
        this.noise(t, { dur: 0.08, vol: isCrit ? 0.24 : 0.16, freq: 3200, sweepTo: 7200, q: 2.2 });
        this.osc(t, { type: 'sawtooth', freq: 1150, slideTo: 520, slideDur: 0.07, dur: 0.09, vol: 0.16 });
        if (isCrit) this.voice('쉭! 비켜!', { rate: v.rate, pitch: v.pitch });
      } else if (cardId === 'twins') {
        // 쌍둥이: 경쾌한 2연타 딱딱! (기합은 때린 쪽 성별)
        this.woodblock(t, 1280, 0.22);
        this.woodblock(t + 0.055, 1620, 0.24);
        if (isCrit) this.voice('얍얍!', { rate: v.rate, pitch: v.pitch });
      } else if (cardId === 'cheonha') {
        // 천하장사(성인 남성): 묵직한 강펀치 쾅!
        this.buk(t, isCrit ? 1.15 : 0.85, this.sfxBus);
        this.osc(t, { type: 'triangle', freq: 150, slideTo: 42, slideDur: 0.13, dur: 0.16, vol: 0.34 });
        if (isCrit) {
          this.retroBrass(t + 0.02, ROOTS.C, 0.18, 0.85, false, this.sfxBus);
          this.voice('이야압!', { rate: v.rate, pitch: v.pitch });
        }
      } else if (cardId === 'dolsoe') {
        // 멜빵치마(소녀): 쿵-쾅 돌진 박치기!
        this.retroKick(t, 1.05, this.sfxBus);
        this.osc(t + 0.03, { type: 'sawtooth', freq: 120, slideTo: 48, slideDur: 0.14, dur: 0.18, vol: 0.26 });
        if (isCrit) this.voice('밀어붙여!', { rate: v.rate, pitch: v.pitch });
      } else if (cardId === 'ttolttoli') {
        // 똘똘이(소년): 새총 핑~탁!
        this.osc(t, { type: 'triangle', freq: 420, slideTo: 1320, slideDur: 0.08, dur: 0.11, vol: 0.2 });
        if (isCrit) this.voice('받아라!', { rate: v.rate, pitch: v.pitch });
      } else if (cardId === 'marble') {
        // 구슬(소녀): 영롱한 왕구슬 챙~팡!
        this.retroBell(t, N.E6, 0.16, 0.95, this.sfxBus, 0);
        this.retroBell(t + 0.04, N.C6, 0.2, 0.85, this.sfxBus, 0.2);
        if (isCrit) this.voice('왕구슬!', { rate: v.rate, pitch: v.pitch });
      } else {
        this.punch(isCrit);
      }
      if (isCrit) {
        this.retroBell(t + 0.02, N.C6 + 12, 0.22, 0.85, this.sfxBus, 0);
        this.noise(t, { dur: 0.12, vol: 0.22, freq: 1800, q: 0.9 });
      }
    }

    charDeployVoice(cardId, twinIdx = null) {
      const lines = {
        nalssen: '가자!',
        cheonha: '비켜라!',
        ttolttoli: '조준!',
        dolsoe: '돌격!',
        twins: '같이 가!',
        marble: '구슬 슛!'
      };
      const text = lines[cardId];
      if (!text) return;
      this.init();
      if (this.ok()) {
        const t = this.now();
        if (cardId === 'twins' && twinIdx === null) {
          // 쌍둥이 같이 등장: 소년→소녀 기합 차례로
          this.grunt(t, this.charVoice('twins', 0), true);
          this.grunt(t, this.charVoice('twins', 1), true, 0.09);
        } else {
          this.grunt(t, this.charVoice(cardId, twinIdx || 0), true);
        }
      }
      const v = this.charVoice(cardId, twinIdx === null ? 1 : twinIdx);
      if (v) this.voice(text, { rate: v.rate, pitch: cardId === 'twins' && twinIdx === null ? 1.3 : v.pitch });
    }

    // 대기창 카드 탭: 캐릭터/스킬 이름을 소리로 외치기 (연속 탭 시 이전 외침 취소)
    shoutCardName(card) {
      if (!card || !card.name || this.muted) return;
      this.init();
      if (window.speechSynthesis && !this.koVoice) this.pickVoice();
      const spellVoice = {
        dustlog: { pitch: 0.92, rate: 1.22 },
        peanutrage: { pitch: 1.02, rate: 1.18 }
      };
      const v = this.charVoice(card.id, card.id === 'twins' ? 1 : 0) || spellVoice[card.id] || { pitch: 1.1, rate: 1.2 };
      const pitch = card.id === 'twins' ? 1.32 : v.pitch;
      if (window.speechSynthesis && this.koVoice) {
        this.voice(card.name + '!', { rate: v.rate, pitch, force: true });
        return;
      }
      // TTS 한국어 음성이 없는 환경 폴백: 캐릭터 성별 합성 기합
      if (this.ok()) {
        const t = this.now();
        if (card.id === 'twins') {
          this.grunt(t, this.charVoice('twins', 0), true);
          this.grunt(t, this.charVoice('twins', 1), true, 0.1);
        } else if (this.charVoice(card.id)) {
          this.grunt(t, this.charVoice(card.id), true);
        } else {
          this.woodblock(t, 1180, 0.3);
          this.woodblock(t + 0.09, 1560, 0.3);
        }
      }
    }

    concede() {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
      this.duck(0.2, 2);
      this.whistle(true);
      this.jing(t + 0.05, 0.9, this.sfxBus);
      this.retroBrass(t + 0.1, ROOTS.Am, 0.55, 0.85, true, this.sfxBus);
      [N.E5, N.D5, N.C5, N.A4].forEach((m, i) => this.fmEpiano(t + 0.16 + i * 0.16, m, 0.24, 0.85, this.sfxBus));
      this.crowd(0.7, 1.6);
    }

    fever() {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
      for (let i = 0; i < 8; i++) this.kkwaeng(t + i * 0.06, 0.6 + i * 0.05, i === 7, this.sfxBus);
      this.brass(t + 0.48, ROOTS.D, 0.55, 1.25, this.sfxBus);
      this.warHorn(t + 0.48, ROOTS.D + 12, 0.9, 0.88, this.sfxBus);
      this.noise(t, { dur: 0.6, vol: 0.1, freq: 400, sweepTo: 6000, q: 1.5, rev: 0.3 });
    }

    spell(kind = 'knock_wave') {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
      if (kind === 'dust_cloud') {
        // 흙먼지: 푸석한 흙바람
        this.noise(t, { dur: 0.75, vol: 0.24, freq: 900, sweepTo: 220, q: 0.7, rev: 0.3 });
        this.noise(t + 0.08, { dur: 0.5, vol: 0.12, freq: 2400, sweepTo: 700, q: 1.2, rev: 0.25 });
      } else if (kind === 'rage') {
        [N.D5, N.G5, N.A5, N.D5 + 12].forEach((m, i) =>
          this.osc(t + i * 0.05, { type: 'triangle', freq: midiToFreq(m), dur: 0.3, vol: 0.1, rev: 0.45 })
        );
        this.noise(t, { dur: 0.5, vol: 0.08, freq: 4000, sweepTo: 9000, q: 4, rev: 0.4 });
      } else {
        // 바람: 바람이 확 불어 넘어트리는 소리
        this.noise(t, { dur: 0.65, vol: 0.3, freq: 300, sweepTo: 3400, q: 1.1, rev: 0.35 });
        this.noise(t + 0.18, { dur: 0.4, vol: 0.16, freq: 2600, sweepTo: 500, q: 1.4, rev: 0.3 });
        this.osc(t, { freq: 90, slideTo: 40, slideDur: 0.5, dur: 0.6, vol: 0.4, rev: 0.2 });
      }
    }

    cardPickup() {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
      this.woodblock(t, 920, 0.14);
      this.noise(t, { dur: 0.04, vol: 0.06, freq: 2400, sweepTo: 4200, q: 1.5 });
    }

    elixirFull() {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
      this.gayageum(t, N.A5, 0.25, 0.5, this.sfxBus, 0);
      this.gayageum(t + 0.055, N.D5 + 12, 0.35, 0.55, this.sfxBus, 0.15);
    }

    hopStep() {
      if (!this.ok()) return;
      const t = this.now();
      if (t - this.lastHop < 0.26) return;
      this.lastHop = t;
      const pan = (Math.random() - 0.5) * 0.5;
      this.osc(t, { freq: 115 + Math.random() * 25, slideTo: 58, slideDur: 0.05, dur: 0.07, vol: 0.08, pan });
      this.noise(t, { dur: 0.03, vol: 0.05, type: 'lowpass', freq: 650, pan });
    }

    skillDash(cardId = null, twinIdx = 0) {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
      this.grunt(t, this.charVoice(cardId, twinIdx), true);
      this.noise(t, { dur: 0.2, vol: 0.22, freq: 900, sweepTo: 4800, q: 1.4, rev: 0.2 });
      this.gayageum(t + 0.02, N.G5, 0.2, 0.7, this.sfxBus);
      this.gayageum(t + 0.07, N.A5, 0.24, 0.75, this.sfxBus);
    }

    skillSlam(cardId = null, twinIdx = 0) {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
      this.grunt(t, this.charVoice(cardId, twinIdx), true);
      this.buk(t, 1.0, this.sfxBus);
      this.osc(t, { freq: 145, slideTo: 34, slideDur: 0.22, dur: 0.35, vol: 0.65, rev: 0.25 });
      this.noise(t, { dur: 0.24, vol: 0.35, type: 'lowpass', freq: 1100, sweepTo: 260, rev: 0.2 });
      this.kkwaeng(t + 0.02, 0.65, false, this.sfxBus);
    }

    skillRapid(cardId = null, twinIdx = 0) {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
      this.grunt(t, this.charVoice(cardId, twinIdx), true);
      [0, 0.06, 0.12].forEach((dt, i) => {
        this.osc(t + dt, { type: 'triangle', freq: 340 + i * 140, slideTo: 1180 + i * 180, slideDur: 0.045, dur: 0.07, vol: 0.15 });
      });
    }

    combo(count = 2) {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
      const notes = count >= 3 ? [N.D5, N.F5, N.A5, N.D5 + 12] : [N.A4, N.D5, N.F5];
      notes.forEach((m, i) => this.gayageum(t + i * 0.055, m, 0.35, 0.95, this.sfxBus, (i - 1) * 0.2));
      this.kkwaeng(t + notes.length * 0.05, Math.min(1, 0.65 + count * 0.12), true, this.sfxBus);
      if (count >= 3) this.jing(t + 0.08, 0.75, this.sfxBus);
    }

    dangerPulse() {
      if (!this.ok()) return;
      const t = this.now();
      if (t - this.lastDanger < 2.4) return;
      this.lastDanger = t;
      this.warHorn(t, ROOTS.D + 12, 0.65, 0.55, this.sfxBus);
      this.buk(t, 0.5, this.sfxBus);
    }

    tick(final = false) {
      this.init();
      if (!this.ok()) return;
      this.woodblock(this.now(), final ? 1600 : 1000, final ? 0.32 : 0.22);
      if (final) this.buk(this.now(), 0.55, this.sfxBus);
    }

    halftime() {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
      this.whistle(true);
      this.jing(t + 0.08, 1.05, this.sfxBus);
      this.warHorn(t + 0.35, ROOTS.D + 12, 1.35, 0.95, this.sfxBus);
      this.jing(t + 1.15, 0.85, this.sfxBus);
      this.duck(0.18, 2.4);
    }

    peerMatched() {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
      this.jing(t, 0.95, this.sfxBus);
      [N.D5, N.F5, N.A5, N.D5 + 12].forEach((m, i) => this.gayageum(t + 0.04 + i * 0.06, m, 0.45, 0.95, this.sfxBus, (i - 1.5) * 0.2));
      this.buk(t + 0.05, 0.85, this.sfxBus);
      this.buk(t + 0.28, 1.0, this.sfxBus);
    }

    callOjingeo() {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
      this.buk(t, 1.1, this.sfxBus);
      this.buk(t + 0.14, 0.9, this.sfxBus);
      this.taepyeongso(t + 0.03, N.D5, 0.14, 1.05, this.sfxBus);
      this.taepyeongso(t + 0.16, N.A5, 0.45, 1.15, this.sfxBus);
      this.kkwaeng(t + 0.04, 0.95, false, this.sfxBus);
      this.kkwaeng(t + 0.18, 1.05, true, this.sfxBus);
      this.voice('오징어!', { force: true, rate: 1.02, pitch: 1.25 });
    }

    callTtangkong() {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
      this.jing(t, 1.15, this.sfxBus);
      this.warHorn(t + 0.04, ROOTS.D + 12, 0.95, 0.95, this.sfxBus);
      this.brass(t + 0.05, ROOTS.D + 12, 0.65, 1.25, this.sfxBus);
      for (let i = 0; i < 4; i++) this.kkwaeng(t + 0.08 + i * 0.075, 0.9, i === 3, this.sfxBus);
      this.crowd(1.1, 1.6);
      this.voice('땅콩!', { force: true, rate: 1.05, pitch: 1.35 });
    }

    matchStart() {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
      this.jing(t, 1.0, this.sfxBus);
      this.warHorn(t + 0.06, ROOTS.D + 12, 1.1, 0.9, this.sfxBus);
      for (let i = 0; i < 4; i++) this.buk(t + 0.15 + i * 0.15, 0.65 + i * 0.12, this.sfxBus);
      this.whistle(true);
    }

    victory() {
      this.init();
      this.setMode('off');
      if (!this.ok()) return;
      const t = this.now();
      this.jing(t, 1.15, this.sfxBus);
      this.choir(t + 0.9, ROOTS.D, 3.0, 1.1, false, this.sfxBus);
      for (let i = 0; i < 8; i++) this.buk(t + i * 0.11, 0.52 + i * 0.06, this.sfxBus);
      const fan = [
        [0.9, N.A4, 0.2], [1.1, N.C5, 0.2], [1.3, N.D5, 0.45], [1.8, N.F5, 0.2], [2.0, N.G5, 0.2], [2.2, N.A5, 1.25]
      ];
      fan.forEach(([dt, m, d]) => this.taepyeongso(t + dt, m, d, 1.12, this.sfxBus));
      this.brass(t + 0.9, ROOTS.D, 0.4, 1.2, this.sfxBus);
      this.brass(t + 1.3, ROOTS.F, 0.4, 1.2, this.sfxBus);
      this.brass(t + 2.2, ROOTS.D + 12, 1.6, 1.32, this.sfxBus);
      this.warHorn(t + 2.2, ROOTS.D + 12, 1.6, 0.95, this.sfxBus);
      for (let i = 0; i < 14; i++) this.kkwaeng(t + 2.2 + i * 0.08, 0.82, i === 13, this.sfxBus);
      this.jing(t + 2.2, 1.05, this.sfxBus);
      this.crowd(1.4, 3.2);
      this.scheduleLobbyReturn(5400);
    }

    defeat() {
      this.init();
      this.setMode('off');
      if (!this.ok()) return;
      const t = this.now();
      this.jing(t, 0.85, this.sfxBus);
      this.warHorn(t + 0.15, ROOTS.D, 1.6, 0.75, this.sfxBus);
      [[0.3, N.D5, 0.5], [0.85, N.C5, 0.5], [1.4, N.A4, 0.6], [2.05, N.G4, 0.5], [2.6, N.F4, 0.5], [3.15, N.D4, 1.6]].forEach(([dt, m, d]) =>
        this.daegeum(t + dt, m, d, 1, this.sfxBus)
      );
      this.pad(t + 0.3, ROOTS.D, 4, 0.85, true);
      this.scheduleLobbyReturn(5600);
    }

    draw() {
      this.init();
      this.setMode('off');
      if (!this.ok()) return;
      const t = this.now();
      this.jing(t, 0.95, this.sfxBus);
      [[0.3, N.A4, 0.4], [0.8, N.G4, 0.4], [1.3, N.A4, 1.2]].forEach(([dt, m, d]) => this.daegeum(t + dt, m, d, 1, this.sfxBus));
      this.scheduleLobbyReturn(4200);
    }
  }

  window.sfx = new AudioEngine();
})();
