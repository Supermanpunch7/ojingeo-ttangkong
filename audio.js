// 오징어 땅콩: Web Audio Synthesized Sound Engine (Zero external assets)
class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, dur, type = 'sine', vol = 0.16, slideTo = null, delay = 0) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    }
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise(dur, vol = 0.15, filterFreq = 900, delay = 0) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.45));
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filt);
    filt.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(t0);
  }

  cardSelect() {
    this.tone(520, 0.06, 'triangle', 0.12, 680);
  }

  deploy() {
    this.noise(0.09, 0.18, 520);
    this.tone(240, 0.11, 'triangle', 0.18, 420);
  }

  punch(isCrit = false) {
    this.noise(isCrit ? 0.18 : 0.1, isCrit ? 0.28 : 0.16, isCrit ? 380 : 600);
    this.tone(isCrit ? 170 : 210, isCrit ? 0.2 : 0.1, 'sawtooth', isCrit ? 0.24 : 0.13, 55);
    if (isCrit) {
      this.tone(660, 0.12, 'square', 0.12, 980, 0.03);
    }
  }

  slingshot() {
    this.tone(720, 0.09, 'triangle', 0.11, 1340);
  }

  ironJump() {
    this.tone(440, 0.1, 'sine', 0.14, 660);
    this.tone(660, 0.16, 'triangle', 0.15, 990, 0.08);
  }

  whistle(doubleBlast = false) {
    // Referee sports pea-whistle trill
    for (let i = 0; i < (doubleBlast ? 2 : 1); i++) {
      const base = i * 0.22;
      this.tone(2750, 0.16, 'sine', 0.16, 2880, base);
      this.tone(2920, 0.16, 'triangle', 0.09, 2650, base + 0.02);
    }
  }

  lineOut() {
    this.whistle(false);
    this.tone(420, 0.22, 'sawtooth', 0.15, 160, 0.06);
  }

  goal() {
    this.whistle(true);
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, 0.28, 'triangle', 0.18, null, 0.14 + idx * 0.09);
    });
  }

  fever() {
    this.tone(440, 0.14, 'sawtooth', 0.13, 880, 0);
    this.tone(554, 0.18, 'sawtooth', 0.13, 1108, 0.12);
  }

  spell() {
    this.noise(0.24, 0.2, 740);
    this.tone(320, 0.24, 'sine', 0.16, 760);
  }
}

window.sfx = new SoundFX();
