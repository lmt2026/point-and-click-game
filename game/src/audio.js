// All sound is synthesized with WebAudio: no audio files, no network. A tiny synth
// engine with one named cue per game moment, plus a looping sea ambience. Everything
// is guarded so the game still runs where audio is unavailable (headless screenshots).
export class SoundEngine {
  constructor() {
    this.context = null;
    this.master = null;
    this.muted = false;
    this.ambience = null;
  }

  /** Create the context on the first user gesture; safe to call any time. */
  ensure() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume().catch(() => {});
      return;
    }
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      this.context = new Ctor();
      this.master = this.context.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.context.destination);
      this.startSea();
    } catch {
      this.context = null;
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.5;
  }

  /** A short tone with an envelope: the building block of every cue. */
  tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
    if (!this.context || !this.master) return;
    try {
      const t0 = this.context.currentTime + delay;
      const osc = this.context.createOscillator();
      const gain = this.context.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
      gain.gain.setValueAtTime(0, t0);
      gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch {
      /* audio is decoration, never fatal */
    }
  }

  /** Filtered noise burst: the building block of creaks, splashes and wind. */
  noise(dur, filterFreq, vol = 0.2, type = 'bandpass', delay = 0) {
    if (!this.context || !this.master) return;
    try {
      const t0 = this.context.currentTime + delay;
      const len = Math.max(1, Math.floor(this.context.sampleRate * dur));
      const buffer = this.context.createBuffer(1, len, this.context.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
      const src = this.context.createBufferSource();
      src.buffer = buffer;
      const filter = this.context.createBiquadFilter();
      filter.type = type;
      filter.frequency.value = filterFreq;
      const gain = this.context.createGain();
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      src.start(t0);
    } catch {
      /* audio is decoration, never fatal */
    }
  }

  // ---- named cues, one per game moment ----
  click() { this.tone(660, 0.06, 'triangle', 0.12); }
  step() { this.noise(0.05, 300, 0.05, 'lowpass'); }
  pickup() { this.tone(523, 0.09, 'sine', 0.18); this.tone(784, 0.14, 'sine', 0.18, null, 0.07); }
  unlock() { this.tone(220, 0.08, 'square', 0.1); this.tone(330, 0.12, 'square', 0.1, null, 0.09); this.noise(0.25, 900, 0.08, 'bandpass', 0.05); }
  creak() { this.tone(140, 0.5, 'sawtooth', 0.06, 70); this.noise(0.4, 500, 0.06, 'bandpass'); }
  clink() { this.tone(1240, 0.1, 'triangle', 0.15); this.tone(930, 0.16, 'triangle', 0.1, null, 0.04); }
  spark() { this.noise(0.12, 4000, 0.16, 'highpass'); this.tone(1800, 0.08, 'square', 0.06, 900); }
  wrong() { this.tone(196, 0.18, 'triangle', 0.12, 150); }
  gull() { this.tone(1150, 0.16, 'sine', 0.07, 1500); this.tone(1350, 0.12, 'sine', 0.05, 900, 0.14); }
  success() {
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.28, 'sine', 0.18, null, i * 0.11));
    this.noise(0.8, 2400, 0.05, 'highpass', 0.1);
  }

  /** Looping sea: brown-ish noise through a slow lowpass wobble. */
  startSea() {
    if (!this.context || this.ambience) return;
    try {
      const len = this.context.sampleRate * 3;
      const buffer = this.context.createBuffer(1, len, this.context.sampleRate);
      const data = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i += 1) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3;
      }
      const src = this.context.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      const filter = this.context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 320;
      const gain = this.context.createGain();
      gain.gain.value = 0.05;
      const lfo = this.context.createOscillator();
      lfo.frequency.value = 0.12;
      const lfoGain = this.context.createGain();
      lfoGain.gain.value = 0.025;
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      src.start();
      lfo.start();
      this.ambience = src;
    } catch {
      this.ambience = null;
    }
  }
}
