// Sons sintetizados com Web Audio (sem arquivos): pancadas, chutes, bloqueios, sino e torcida.

class Sfx {
  ctx: AudioContext | null = null;
  master: GainNode | null = null;
  crowdGain: GainNode | null = null;
  enabled = true;
  private noiseBuf: AudioBuffer | null = null;

  ensure() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.8;
      this.master.connect(this.ctx.destination);
      const len = this.ctx.sampleRate * 2;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return this.ctx;
  }
  setEnabled(on: boolean) {
    this.enabled = on;
    if (!on) this.stopCrowd();
    if (this.master) this.master.gain.value = on ? 0.8 : 0;
  }
  private noise(dur: number, freq: number, q: number, gain: number, type: BiquadFilterType = "bandpass", when = 0) {
    const c = this.ensure();
    if (!c || !this.noiseBuf || !this.master) return;
    const t = c.currentTime + when;
    const src = c.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = c.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.master);
    src.start(t, Math.random());
    src.stop(t + dur + 0.05);
  }
  private tone(f0: number, f1: number, dur: number, gain: number, type: OscillatorType = "sine", when = 0) {
    const c = this.ensure();
    if (!c || !this.master) return;
    const t = c.currentTime + when;
    const o = c.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  punch(power = 0.6) {
    this.noise(0.09, 1300, 0.9, 0.5 + power * 0.4);
    this.tone(140 + power * 40, 50, 0.14, 0.45 + power * 0.5);
  }
  kick(power = 0.8) {
    this.noise(0.12, 800, 0.8, 0.55 + power * 0.4);
    this.tone(110, 40, 0.2, 0.6 + power * 0.4);
  }
  block() {
    this.noise(0.07, 2200, 1.4, 0.35);
    this.tone(220, 120, 0.06, 0.15, "triangle");
  }
  whoosh() {
    this.noise(0.18, 600, 0.6, 0.18, "bandpass");
  }
  thud() {
    this.tone(90, 30, 0.4, 0.9);
    this.noise(0.25, 300, 0.6, 0.5, "lowpass");
  }
  bell(times = 1) {
    for (let k = 0; k < times; k++) {
      const w = k * 0.38;
      for (const [f, g] of [[880, 0.28], [1320, 0.16], [2093, 0.09], [2640, 0.05]] as const) this.tone(f, f * 0.995, 1.6, g, "sine", w);
    }
  }
  tap() {
    this.noise(0.05, 1500, 1, 0.25);
  }
  startCrowd() {
    const c = this.ensure();
    if (!c || !this.noiseBuf || !this.master || this.crowdGain) return;
    const src = c.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const f = c.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = 700;
    f.Q.value = 0.5;
    const g = c.createGain();
    g.gain.value = 0.06;
    src.connect(f).connect(g).connect(this.master);
    src.start();
    this.crowdGain = g;
  }
  cheer(amount = 1) {
    const c = this.ctx;
    if (!c || !this.crowdGain) return;
    const t = c.currentTime;
    const g = this.crowdGain.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(0.06 + 0.22 * amount, t + 0.15);
    g.linearRampToValueAtTime(0.06, t + 1.8 + amount);
  }
  stopCrowd() {
    if (this.crowdGain && this.ctx) {
      this.crowdGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3);
      const g = this.crowdGain;
      setTimeout(() => g.disconnect(), 1500);
    }
    this.crowdGain = null;
  }
}

export const sfx = new Sfx();
