/**
 * Synthesized cozy Web Audio API sound effects (no external audio files required).
 */

class SoundEngine {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
  }

  ensureContext() {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  tone(freq, duration = 0.08, type = 'sine', gainVal = 0.12, endFreq = null, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  noise(duration = 0.12, gainVal = 0.08, filterFreq = 1800) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const gain = ctx.createGain();
    gain.gain.value = gainVal;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  }

  pickup() {
    this.tone(360, 0.06, 'triangle', 0.1, 520);
  }

  place() {
    this.tone(240, 0.08, 'triangle', 0.15, 160);
    this.tone(480, 0.06, 'sine', 0.08, 620, 0.02);
  }

  invalid() {
    this.tone(180, 0.12, 'sawtooth', 0.08, 120);
  }

  rotate() {
    this.tone(520, 0.05, 'sine', 0.09, 680);
  }

  bubblePop() {
    this.tone(680, 0.04, 'sine', 0.12, 1200);
    this.tone(820, 0.04, 'sine', 0.09, 1400, 0.045);
  }

  filler() {
    this.noise(0.18, 0.1, 2400);
    this.tone(320, 0.07, 'sine', 0.05, 420, 0.04);
  }

  tape() {
    this.noise(0.22, 0.12, 1400);
    this.tone(260, 0.12, 'triangle', 0.07, 420);
  }

  stamp() {
    this.tone(150, 0.09, 'square', 0.08, 70);
  }

  fold() {
    this.noise(0.1, 0.07, 1100);
    this.tone(420, 0.06, 'triangle', 0.07, 560);
  }

  boxSelect() {
    this.tone(200, 0.09, 'triangle', 0.12, 290);
  }

  success(stars = 3) {
    const notes = stars === 3 ? [523, 659, 784, 1046] : stars === 2 ? [440, 554, 659] : [392, 440];
    notes.forEach((n, idx) => this.tone(n, 0.16, 'triangle', 0.12, n * 1.02, idx * 0.085));
  }

  legendary() {
    [523, 659, 784, 987, 1318].forEach((n, idx) => this.tone(n, 0.22, 'sine', 0.11, null, idx * 0.09));
  }
}

export const sound = new SoundEngine();
