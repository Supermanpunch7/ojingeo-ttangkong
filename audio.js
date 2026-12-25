// 오징어 땅콩: Web Audio 합성 사운드 엔진 (외부 음원 0개)
// - 마스터 버스: 컴프레서 + 합성 리버브(콘서트홀 IR) + 음악/효과음 분리 버스 + 덕킹
// - 배경음: 국악 타악(북·장구·꽹과리·징) + 태평소/대금 선율 + 금관 스탭 + 현악 패드
//   자진모리(12/8) 장단 기반, 경기 상황(로비 → 전투 → 피버 → 막판 클러치)에 따라 실시간 전환
(function () {
  const midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // 계면조(D) 선율: [스텝, 미디, 길이(스텝)]  — 12스텝 = 1마디(자진모리 4박 × 3)
  const N = { D4: 62, F4: 65, G4: 67, A4: 69, C5: 72, D5: 74, F5: 77, G5: 79, A5: 81 };
  const MELODY = [
    [[0, N.A4, 3], [3, N.C5, 3], [6, N.D5, 5]],
    [[0, N.C5, 2], [2, N.A4, 1], [3, N.G4, 3], [6, N.A4, 6]],
    [[0, N.F4, 3], [3, N.G4, 3], [6, N.A4, 2], [8, N.C5, 1], [9, N.A4, 3]],
    [[0, N.G4, 6], [6, N.D4, 6]],
    [[0, N.D5, 3], [3, N.F5, 3], [6, N.G5, 4], [10, N.F5, 2]],
    [[0, N.D5, 3], [3, N.C5, 3], [6, N.D5, 6]],
    [[0, N.A4, 2], [2, N.C5, 1], [3, N.D5, 3], [6, N.C5, 2], [8, N.A4, 1], [9, N.G4, 3]],
    [[0, N.A4, 6], [6, N.D5, 6]]
  ];
  // 피버용 빠른 대선율 (16분 느낌의 꾸밈)
  const FEVER_RIFF = [
    [[0, N.D5, 1], [1, N.F5, 1], [2, N.G5, 1], [3, N.A5, 3], [6, N.G5, 1], [7, N.F5, 1], [8, N.D5, 1], [9, N.F5, 3]],
    [[0, N.G5, 2], [2, N.F5, 1], [3, N.D5, 2], [5, N.C5, 1], [6, N.D5, 6]]
  ];
  const ROOTS = { D: 38, A: 45, F: 41, G: 43, Bb: 46, C: 48 };
  const PROG = ['D', 'A', 'F', 'G', 'D', 'Bb', 'C', 'D'];
  const MINOR = { D: true, A: true, G: true };

  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.musicOn = true;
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
    }

    // ───────────── 그래프 구성 ─────────────
    init() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this.buildGraph();
        this.timer = setInterval(() => this.schedule(), 25);
        document.addEventListener('visibilitychange', () => {
          if (!this.ctx) return;
          if (document.hidden) this.ctx.suspend().catch(() => {});
          else this.ctx.resume().catch(() => {});
        });
        this.pickVoice();
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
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

      this.reverb = c.createConvolver();
      this.reverb.buffer = this.makeIR(2.8, 2.4);
      const revOut = c.createGain();
      revOut.gain.value = 0.38;
      this.reverb.connect(revOut);
      revOut.connect(this.master);

      this.musicBus = c.createGain();
      this.musicBus.gain.value = this.musicOn ? this.musicLevel : 0;
      this.musicBus.connect(this.master);

      this.sfxBus = c.createGain();
      this.sfxBus.gain.value = 0.95;
      this.sfxBus.connect(this.master);

      const len = c.sampleRate * 2;
      this.noiseBuf = c.createBuffer(1, len, c.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }

    makeIR(dur, decay) {
      const c = this.ctx;
      const len = Math.floor(c.sampleRate * dur);
      const ir = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = ir.getChannelData(ch);
        for (let i = 0; i < len; i++) {
          const t = i / len;
          // 초기 반사 + 확산 꼬리
          const early = i < c.sampleRate * 0.08 && Math.random() < 0.004 ? 1.6 : 0;
          data[i] = ((Math.random() * 2 - 1) + early) * Math.pow(1 - t, decay);
        }
      }
      return ir;
    }

    // 출력 노드: 지정 버스 + 리버브 센드
    out(bus, rev = 0, pan = 0) {
      const c = this.ctx;
      const g = c.createGain();
      let node = g;
      if (pan && c.createStereoPanner) {
        const p = c.createStereoPanner();
        p.pan.value = pan;
        g.connect(p);
        node = p;
      }
      node.connect(bus);
      if (rev > 0) {
        const s = c.createGain();
        s.gain.value = rev;
        node.connect(s);
        s.connect(this.reverb);
      }
      return g;
    }

    ok() {
      return this.ctx && !this.muted;
    }

    now() {
      return this.ctx ? this.ctx.currentTime : 0;
    }

    // ───────────── 저수준 보이스 ─────────────
    osc(t, { type = 'sine', freq = 440, slideTo = null, slideDur = 0.1, dur = 0.2, vol = 0.2, attack = 0.005, bus, rev = 0, pan = 0, filter = null, detune = 0 }) {
      const c = this.ctx;
      const o = c.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      o.detune.value = detune;
      if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + slideDur);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      let head = o;
      if (filter) {
        const f = c.createBiquadFilter();
        f.type = filter.type || 'lowpass';
        f.frequency.value = filter.freq || 1000;
        f.Q.value = filter.q || 0.7;
        o.connect(f);
        head = f;
      }
      head.connect(g);
      g.connect(this.out(bus || this.sfxBus, rev, pan));
      o.start(t);
      o.stop(t + dur + 0.05);
      return o;
    }

    noise(t, { dur = 0.2, vol = 0.2, type = 'bandpass', freq = 1000, q = 1, sweepTo = null, attack = 0.003, bus, rev = 0, pan = 0 }) {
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
      g.connect(this.out(bus || this.sfxBus, rev, pan));
      src.start(t, Math.random() * 1.5);
      src.stop(t + dur + 0.05);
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
      const dur = open ? 0.55 : 0.1;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.09 * vel, t + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      const hp = c.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 1400;
      hp.connect(g);
      g.connect(this.out(bus, 0.25, 0.15));
      [1180, 1735, 2610, 3420, 4690].forEach((f) => {
        const o = c.createOscillator();
        o.type = 'square';
        o.frequency.value = f * (0.995 + Math.random() * 0.01);
        o.connect(hp);
        o.start(t);
        o.stop(t + dur + 0.02);
      });
    }

    jing(t, vel = 1, bus) {
      bus = bus || this.musicBus;
      const parts = [
        [66, 1.0],
        [99.5, 0.55],
        [132.5, 0.42],
        [178, 0.3],
        [229, 0.18],
        [301, 0.1]
      ];
      parts.forEach(([f, a], i) => {
        this.osc(t, {
          freq: f,
          slideTo: f * 0.985,
          slideDur: 3.5,
          dur: 4.2 - i * 0.35,
          vol: 0.22 * a * vel,
          attack: 0.03 + i * 0.01,
          bus,
          rev: 0.5
        });
      });
      this.noise(t, { dur: 0.6, vol: 0.06 * vel, type: 'lowpass', freq: 400, attack: 0.05, bus, rev: 0.4 });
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
      // 태평소 특유의 아래에서 밀어 올리는 시김새
      o1.frequency.setValueAtTime(f * 0.94, t);
      o1.frequency.exponentialRampToValueAtTime(f, t + 0.06);
      o2.frequency.setValueAtTime(f * 0.94, t);
      o2.frequency.exponentialRampToValueAtTime(f, t + 0.06);
      const lfo = c.createOscillator();
      lfo.frequency.value = 5.8;
      const lfoG = c.createGain();
      lfoG.gain.setValueAtTime(0, t);
      lfoG.gain.linearRampToValueAtTime(f * 0.018, t + Math.min(0.35, dur * 0.6));
      lfo.connect(lfoG);
      lfoG.connect(o1.frequency);
      lfoG.connect(o2.frequency);
      const bp = c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1500;
      bp.Q.value = 0.8;
      const pk = c.createBiquadFilter();
      pk.type = 'peaking';
      pk.frequency.value = 2600;
      pk.gain.value = 6;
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
      bp.connect(pk);
      pk.connect(g);
      g.connect(this.out(bus, 0.32, 0.05));
      [o1, o2, lfo].forEach((o) => {
        o.start(t);
        o.stop(t + dur + 0.12);
      });
    }

    daegeum(t, midi, dur, vel = 1, bus) {
      bus = bus || this.musicBus;
      const c = this.ctx;
      const f = midiToFreq(midi);
      const o = c.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f * 0.97, t);
      o.frequency.exponentialRampToValueAtTime(f, t + 0.12);
      const o2 = c.createOscillator();
      o2.type = 'sine';
      o2.frequency.value = f * 2;
      const lfo = c.createOscillator();
      lfo.frequency.value = 4.6;
      const lfoG = c.createGain();
      lfoG.gain.setValueAtTime(0, t);
      lfoG.gain.linearRampToValueAtTime(f * 0.012, t + Math.min(0.6, dur * 0.7));
      lfo.connect(lfoG);
      lfoG.connect(o.frequency);
      const g = c.createGain();
      const v = 0.2 * vel;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v, t + 0.09);
      g.gain.setValueAtTime(v * 0.8, t + Math.max(0.1, dur - 0.1));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.25);
      const g2 = c.createGain();
      g2.gain.value = 0.18;
      o.connect(g);
      o2.connect(g2);
      g2.connect(g);
      g.connect(this.out(bus, 0.45, -0.1));
      [o, o2, lfo].forEach((x) => {
        x.start(t);
        x.stop(t + dur + 0.3);
      });
      // 대금 청 울림(숨소리)
      this.noise(t, { dur: dur * 0.9, vol: 0.025 * vel, type: 'bandpass', freq: f * 2.2, q: 3, attack: 0.08, bus, rev: 0.3 });
    }

    pad(t, root, dur, vol = 1, minor = true) {
      const notes = [root + 12, root + 19, root + 24, root + (minor ? 27 : 28)];
      notes.forEach((m, i) => {
        [-9, 9].forEach((det) => {
          this.osc(t, {
            type: 'sawtooth',
            freq: midiToFreq(m),
            detune: det,
            dur: dur + 0.4,
            attack: Math.min(0.5, dur * 0.4),
            vol: 0.028 * vol * (i === 3 ? 0.6 : 1),
            bus: this.musicBus,
            rev: 0.5,
            pan: det < 0 ? -0.35 : 0.35,
            filter: { type: 'lowpass', freq: 1100, q: 0.5 }
          });
        });
      });
    }

    bass(t, midi, dur, vol = 1) {
      this.osc(t, { type: 'sawtooth', freq: midiToFreq(midi), dur, vol: 0.16 * vol, attack: 0.01, bus: this.musicBus, filter: { type: 'lowpass', freq: 380, q: 1.2 } });
      this.osc(t, { type: 'sine', freq: midiToFreq(midi), dur, vol: 0.22 * vol, attack: 0.01, bus: this.musicBus });
    }

    brass(t, root, dur, vol = 1, bus) {
      bus = bus || this.musicBus;
      const c = this.ctx;
      [root + 12, root + 19, root + 24].forEach((m) => {
        const o = c.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = midiToFreq(m);
        const o2 = c.createOscillator();
        o2.type = 'sawtooth';
        o2.frequency.value = midiToFreq(m);
        o2.detune.value = 12;
        const f = c.createBiquadFilter();
        f.type = 'lowpass';
        f.Q.value = 2;
        f.frequency.setValueAtTime(350, t);
        f.frequency.exponentialRampToValueAtTime(2600, t + 0.06);
        f.frequency.exponentialRampToValueAtTime(900, t + Math.max(0.1, dur));
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.07 * vol, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.15);
        o.connect(f);
        o2.connect(f);
        f.connect(g);
        g.connect(this.out(bus, 0.35));
        [o, o2].forEach((x) => {
          x.start(t);
          x.stop(t + dur + 0.2);
        });
      });
    }

    gayageum(t, midi, dur = 0.45, vel = 1, bus, pan = -0.18) {
      bus = bus || this.musicBus;
      const c = this.ctx;
      const f = midiToFreq(midi);
      // 명주실 튕김 + 배음 공명 + 미세한 농현(피치 안착)
      const o1 = c.createOscillator();
      const o2 = c.createOscillator();
      o1.type = 'triangle';
      o2.type = 'sawtooth';
      o1.frequency.setValueAtTime(f * 1.018, t);
      o1.frequency.exponentialRampToValueAtTime(f, t + 0.045);
      o2.frequency.setValueAtTime(f * 2.01, t);
      o2.frequency.exponentialRampToValueAtTime(f * 2, t + 0.045);

      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(Math.min(5200, f * 7), t);
      lp.frequency.exponentialRampToValueAtTime(Math.max(420, f * 1.6), t + Math.min(0.42, dur));
      lp.Q.value = 1.4;

      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.17 * vel, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.08);

      const g2 = c.createGain();
      g2.gain.value = 0.24;
      o1.connect(lp);
      o2.connect(g2);
      g2.connect(lp);
      lp.connect(g);
      g.connect(this.out(bus, 0.28, pan));
      [o1, o2].forEach((x) => {
        x.start(t);
        x.stop(t + dur + 0.12);
      });
      // 손톱 튕기는 어택 질감
      this.noise(t, { dur: 0.018, vol: 0.06 * vel, type: 'bandpass', freq: 2900, q: 2, bus, pan });
    }

    choir(t, root, dur, vol = 1, minor = true, bus) {
      bus = bus || this.musicBus;
      const c = this.ctx;
      const chord = [root + 12, root + 19, root + (minor ? 27 : 28)];
      const formants = [
        [680, 3.2, 0.55],
        [1180, 4.0, 0.4],
        [2550, 5.0, 0.2]
      ];
      chord.forEach((m, idx) => {
        const f = midiToFreq(m);
        const o1 = c.createOscillator();
        const o2 = c.createOscillator();
        o1.type = 'sawtooth';
        o2.type = 'sawtooth';
        o1.frequency.value = f;
        o2.frequency.value = f;
        o1.detune.value = -7;
        o2.detune.value = 7;

        const g = c.createGain();
        const atk = Math.min(0.45, dur * 0.35);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.045 * vol * (idx === 2 ? 0.72 : 1), t + atk);
        g.gain.setValueAtTime(0.04 * vol * (idx === 2 ? 0.72 : 1), t + Math.max(atk + 0.02, dur - 0.2));
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.45);

        const mix = c.createGain();
        o1.connect(mix);
        o2.connect(mix);
        formants.forEach(([ff, fq, fg]) => {
          const bp = c.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = ff;
          bp.Q.value = fq;
          const fgain = c.createGain();
          fgain.gain.value = fg;
          mix.connect(bp);
          bp.connect(fgain);
          fgain.connect(g);
        });
        g.connect(this.out(bus, 0.58, idx === 0 ? -0.3 : idx === 1 ? 0.3 : 0));
        [o1, o2].forEach((x) => {
          x.start(t);
          x.stop(t + dur + 0.5);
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
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.35);

      o1.connect(lp);
      o2.connect(lp);
      lp.connect(g);
      g.connect(this.out(bus, 0.52, 0));
      [o1, o2].forEach((x) => {
        x.start(t);
        x.stop(t + dur + 0.4);
      });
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

    // ───────────── 배경음 시퀀서 ─────────────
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
      // 로비/정지/엔딩은 즉시, 전투 단계 전환은 다음 마디에서 자연스럽게
      if (this.mode === 'off' || mode === 'off' || mode === 'lobby' || this.mode === 'lobby') {
        this.applyMode(mode, true);
      } else {
        this.pendingMode = mode;
      }
    }

    applyMode(mode, resetBar) {
      this.mode = mode;
      this.pendingMode = null;
      this.tempo = { lobby: 70, battle: 98, fever: 118, clutch: 126 }[mode] || 98;
      if (resetBar) {
        this.step = 0;
        this.bar = 0;
        if (this.ctx) this.nextTime = this.ctx.currentTime + 0.08;
      }
    }

    schedule() {
      if (!this.ctx || this.mode === 'off' || this.ctx.state !== 'running') return;
      const ahead = this.ctx.currentTime + 0.14;
      if (this.nextTime < this.ctx.currentTime - 0.25) this.nextTime = this.ctx.currentTime + 0.05;
      while (this.nextTime < ahead) {
        if (!this.muted && this.musicOn) this.playStep(this.step, this.bar, this.nextTime);
        const stepDur = 60 / this.tempo / 3;
        this.nextTime += stepDur;
        this.step++;
        if (this.step >= 12) {
          this.step = 0;
          this.bar++;
          if (this.pendingMode) this.applyMode(this.pendingMode, false);
        }
      }
    }

    playStep(step, bar, t) {
      const stepDur = 60 / this.tempo / 3;
      const barDur = stepDur * 12;
      const chord = PROG[bar % 8];
      const root = ROOTS[chord];
      const minor = !!MINOR[chord];
      const mode = this.mode;

      if (mode === 'lobby') {
        // 고요하고 웅장한 산조풍: 패드 + 가야금 아르페지오 + 대금 + 느린 북 + 8마디마다 징·합창
        if (step === 0) {
          this.pad(t, root, barDur, 0.85, minor);
          this.bass(t, root, barDur * 0.9, 0.62);
          if (bar % 2 === 0) this.buk(t, 0.55);
          if (bar % 4 === 0) this.choir(t, root, barDur * 1.6, 0.55, minor);
          if (bar % 8 === 0) this.jing(t, 0.6);
        }
        // 가야금 산조 아르페지오
        const lobbyArp = { 0: 12, 3: 19, 6: minor ? 27 : 28, 9: 24, 11: 19 };
        if (lobbyArp[step] !== undefined) {
          this.gayageum(t, root + lobbyArp[step], stepDur * 3.2, step === 0 ? 0.72 : 0.48, this.musicBus, step % 2 === 0 ? -0.25 : 0.25);
        }
        if (step === 6 && bar % 2 === 1) this.jangguKung(t, 0.5);
        if (bar % 16 >= 4) {
          MELODY[bar % 8].forEach(([s, m, len]) => {
            if (s === step) this.daegeum(t, m - 12, len * stepDur, 0.92);
          });
        }
        return;
      }

      const fever = mode === 'fever' || mode === 'clutch';
      const section = Math.floor(bar / 8) % 4; // 0 장단+가야금, 1 선율, 2 웅장한 금관·합창, 3 클라이맥스 선율

      // ── 타악 (자진모리) ──
      if (step === 0) {
        this.buk(t, 1);
        this.jangguKung(t, 0.92);
        this.jangguTta(t, 0.72);
      }
      if (step === 6) this.buk(t, 0.76);
      if (step === 3 || step === 9) this.jangguKung(t, 0.78);
      if (step === 2 || step === 5 || step === 8 || step === 11) this.jangguTta(t, step === 8 ? 0.78 : 0.52);
      if (bar % 4 === 3 && step >= 9) this.buk(t, 0.6 + (step - 9) * 0.16); // 마디 끝 몰아치기
      if (step === 0 && bar % (fever ? 4 : 8) === 0) this.jing(t, fever ? 0.85 : 0.68);

      if (fever) {
        if ([0, 1, 3, 4, 6, 7, 9, 10].includes(step)) this.kkwaeng(t, step % 3 === 0 ? 1 : 0.62, false);
        if (step === 0 && bar % 2 === 0) this.kkwaeng(t, 0.92, true);
      } else if (section === 2 && (step === 0 || step === 6)) {
        this.kkwaeng(t, 0.65, step === 0);
      }

      // ── 가야금 12/8 리듬 오스티나토 ──
      const ost = [12, null, 19, 24, null, 19, minor ? 27 : 28, null, 24, 19, null, 12];
      if (ost[step] !== null) {
        this.gayageum(
          t,
          root + ost[step],
          stepDur * 2.1,
          (step % 3 === 0 ? 0.72 : 0.45) * (fever ? 1.15 : 0.9),
          this.musicBus,
          step % 6 < 3 ? -0.28 : 0.28
        );
      }

      // ── 베이스 & 웅장한 화성 · 합창 ──
      if (step === 0) this.bass(t, root, stepDur * 5, 1);
      if (step === 6) this.bass(t, root, stepDur * 3, 0.85);
      if (step === 9) this.bass(t, root + 7, stepDur * 3, 0.72);
      if (step === 0) this.pad(t, root, barDur, section === 1 || section === 3 ? 0.62 : 0.92, minor);
      if (step === 0 && (section >= 2 || fever)) {
        this.choir(t, root, barDur * 0.95, fever ? 1.05 : 0.78, minor);
      }

      if ((section === 2 || fever) && (step === 0 || (step === 9 && bar % 2 === 1))) {
        this.brass(t, root, step === 0 ? stepDur * 4 : stepDur * 2, fever ? 1.05 : 0.88);
      }

      // ── 선율: 태평소 & 대금 ──
      const playMelody = section === 1 || section === 3 || fever;
      if (playMelody) {
        const table = fever && section % 2 === 0 ? FEVER_RIFF[bar % 2] : MELODY[bar % 8];
        table.forEach(([s, m, len]) => {
          if (s === step) {
            this.taepyeongso(t, m, len * stepDur * 0.95, fever ? 1.08 : 0.96);
            if (section === 3 && !fever) this.daegeum(t, m - 12, len * stepDur, 0.58);
          }
        });
      }

      if (mode === 'clutch' && (step === 0 || step === 6)) this.heartbeat(t, 0.95);
    }

    // ───────────── 공용 제어 ─────────────
    toggleMute() {
      this.muted = !this.muted;
      if (this.master) {
        const t = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(t);
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.92, t, 0.05);
      }
      if (this.muted && window.speechSynthesis) window.speechSynthesis.cancel();
      return this.muted;
    }

    toggleMusic() {
      this.musicOn = !this.musicOn;
      if (this.musicBus) {
        const t = this.ctx.currentTime;
        this.musicBus.gain.cancelScheduledValues(t);
        this.musicBus.gain.setTargetAtTime(this.musicOn ? this.musicLevel : 0, t, 0.1);
      }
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
        const vs = window.speechSynthesis.getVoices() || [];
        this.koVoice = vs.find((v) => /ko(-|_)?KR/i.test(v.lang)) || vs.find((v) => /^ko/i.test(v.lang)) || null;
      };
      choose();
      window.speechSynthesis.onvoiceschanged = choose;
    }

    // 심판/관중 음성 외침 (한국어 음성이 있는 기기에서만)
    voice(text, { rate = 1.15, pitch = 1.1, force = false } = {}) {
      if (this.muted || !window.speechSynthesis || !this.koVoice) return;
      const nowMs = performance.now();
      if (!force && nowMs - this.lastVoice < 1400) return;
      this.lastVoice = nowMs;
      try {
        const u = new SpeechSynthesisUtterance(text);
        u.voice = this.koVoice;
        u.lang = this.koVoice.lang;
        u.rate = rate;
        u.pitch = pitch;
        u.volume = 1;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
      } catch (e) {
        /* ignore */
      }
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
      if (!isCrit && t - this.lastPunch < 0.06) return; // 과밀 방지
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

    // 강 건너기 → 암행어사 각성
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
        lfo.frequency.value = 38; // 휘슬 속 구슬 떨림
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
        g.connect(this.out(this.sfxBus, 0.2));
        [o, lfo].forEach((x) => {
          x.start(b);
          x.stop(b + 0.22);
        });
        this.noise(b, { dur: 0.2, vol: 0.05, freq: 3000, q: 1 });
      }
    }

    crowd(intensity = 1, dur = 1.8) {
      if (!this.ok()) return;
      const t = this.now();
      [700, 1150, 1700].forEach((f, i) => {
        this.noise(t + i * 0.03, { dur, vol: 0.07 * intensity, freq: f, q: 0.9, attack: 0.25, rev: 0.45, pan: (i - 1) * 0.5 });
      });
    }

    lineOut() {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
      this.whistle(false);
      // '뿅~' 하고 밀려나는 소리
      this.osc(t + 0.05, { type: 'triangle', freq: 720, slideTo: 140, slideDur: 0.35, dur: 0.4, vol: 0.18, rev: 0.25 });
      this.noise(t + 0.05, { dur: 0.3, vol: 0.14, type: 'lowpass', freq: 500 });
      this.crowd(0.55, 1.1);
    }

    goal() {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
      this.duck(0.15, 2.6);
      this.whistle(true);
      this.jing(t + 0.05, 1.15, this.sfxBus);
      this.choir(t + 0.12, ROOTS.D, 1.9, 1.05, false, this.sfxBus);
      this.crowd(1.35, 2.7);
      // 금관 팡파르 + 뿔나팔 + 태평소
      this.brass(t + 0.1, ROOTS.D, 0.22, 1.2, this.sfxBus);
      this.brass(t + 0.38, ROOTS.F, 0.22, 1.2, this.sfxBus);
      this.brass(t + 0.66, ROOTS.D + 12, 0.95, 1.32, this.sfxBus);
      this.warHorn(t + 0.66, ROOTS.D + 12, 1.1, 0.85, this.sfxBus);
      [N.A4, N.C5, N.D5, N.F5, N.G5, N.A5].forEach((m, i) => this.taepyeongso(t + 0.1 + i * 0.09, m, i === 5 ? 0.85 : 0.1, 1.05, this.sfxBus));
      for (let i = 0; i < 10; i++) this.kkwaeng(t + 0.7 + i * 0.075, 0.9, i === 9, this.sfxBus);
      for (let i = 0; i < 6; i++) this.buk(t + 0.66 + i * 0.12, 0.62 + i * 0.07, this.sfxBus);
    }

    concede() {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
      this.duck(0.2, 2);
      this.whistle(true);
      this.jing(t + 0.05, 0.9, this.sfxBus);
      this.warHorn(t + 0.1, ROOTS.D, 1.0, 0.75, this.sfxBus);
      [N.D5, N.C5, N.A4, N.G4].forEach((m, i) => this.daegeum(t + 0.2 + i * 0.2, m, 0.22, 0.9, this.sfxBus));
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
      if (kind === 'rage') {
        [N.D5, N.G5, N.A5, N.D5 + 12].forEach((m, i) =>
          this.osc(t + i * 0.05, { type: 'triangle', freq: midiToFreq(m), dur: 0.3, vol: 0.1, rev: 0.45 })
        );
        this.noise(t, { dur: 0.5, vol: 0.08, freq: 4000, sweepTo: 9000, q: 4, rev: 0.4 });
      } else {
        this.noise(t, { dur: 0.6, vol: 0.28, freq: 300, sweepTo: 2200, q: 0.8, rev: 0.35 });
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

    skillDash() {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
      this.noise(t, { dur: 0.2, vol: 0.22, freq: 900, sweepTo: 4800, q: 1.4, rev: 0.2 });
      this.gayageum(t + 0.02, N.G5, 0.2, 0.7, this.sfxBus);
      this.gayageum(t + 0.07, N.A5, 0.24, 0.75, this.sfxBus);
    }

    skillSlam() {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
      this.buk(t, 1.0, this.sfxBus);
      this.osc(t, { freq: 145, slideTo: 34, slideDur: 0.22, dur: 0.35, vol: 0.65, rev: 0.25 });
      this.noise(t, { dur: 0.24, vol: 0.35, type: 'lowpass', freq: 1100, sweepTo: 260, rev: 0.2 });
      this.kkwaeng(t + 0.02, 0.65, false, this.sfxBus);
    }

    skillRapid() {
      this.init();
      if (!this.ok()) return;
      const t = this.now();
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
