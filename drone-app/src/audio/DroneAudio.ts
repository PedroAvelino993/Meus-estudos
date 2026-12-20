/**
 * Som dos motores e do vento, sintetizado com Web Audio (sem arquivos de áudio).
 * O navegador só libera áudio depois de um toque/clique: chame unlock() num gesto do usuário.
 */
export class DroneAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private motorGain: GainNode | null = null;
  private oscs: OscillatorNode[] = [];
  private motorFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private volume = 0.6;
  private muted = false;

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(ctx.destination);

    // motores: 4 dentes-de-serra levemente desafinados (batimento típico de quadricóptero)
    this.motorFilter = ctx.createBiquadFilter();
    this.motorFilter.type = "lowpass";
    this.motorFilter.frequency.value = 1200;
    this.motorFilter.Q.value = 0.7;
    this.motorGain = ctx.createGain();
    this.motorGain.gain.value = 0;
    this.motorFilter.connect(this.motorGain).connect(this.master);
    [1, 1.013, 0.991, 1.021].forEach((k) => {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = 120 * k;
      const g = ctx.createGain();
      g.gain.value = 0.18;
      o.connect(g).connect(this.motorFilter!);
      o.start();
      this.oscs.push(o);
    });

    // vento: ruído filtrado
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      last = last * 0.97 + (Math.random() * 2 - 1) * 0.03;
      data[i] = last * 6;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;
    this.windFilter = ctx.createBiquadFilter();
    this.windFilter.type = "bandpass";
    this.windFilter.frequency.value = 500;
    this.windFilter.Q.value = 0.6;
    this.windGain = ctx.createGain();
    this.windGain.gain.value = 0;
    noise.connect(this.windFilter).connect(this.windGain).connect(this.master);
    noise.start();
    this.applyVolume();
  }

  setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    this.applyVolume();
  }

  setMuted(m: boolean) {
    this.muted = m;
    this.applyVolume();
  }

  private applyVolume() {
    if (!this.ctx || !this.master) return;
    this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume * 0.5, this.ctx.currentTime, 0.1);
  }

  /** Chamado a cada quadro. */
  update(motorsOn: boolean, thrust: number, speed: number, distanceToCamera: number) {
    const ctx = this.ctx;
    if (!ctx || !this.motorGain || !this.motorFilter || !this.windGain || !this.windFilter) return;
    const now = ctx.currentTime;
    const t = Math.max(0, Math.min(2.2, thrust));
    const base = motorsOn ? 95 + t * 85 : 40;
    this.oscs.forEach((o, i) => o.frequency.setTargetAtTime(base * [1, 1.013, 0.991, 1.021][i], now, 0.06));
    this.motorFilter.frequency.setTargetAtTime(600 + t * 1400, now, 0.08);
    const att = 1 / (1 + Math.max(0, distanceToCamera - 2) * 0.08);
    this.motorGain.gain.setTargetAtTime(motorsOn ? (0.25 + t * 0.15) * att : 0, now, motorsOn ? 0.08 : 0.4);
    const w = Math.min(1, speed / 30);
    this.windGain.gain.setTargetAtTime(w * w * 0.5, now, 0.2);
    this.windFilter.frequency.setTargetAtTime(350 + w * 900, now, 0.2);
  }

  /** Batida de colisão. */
  thump(strength: number) {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(140, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.25);
    g.gain.setValueAtTime(Math.min(1, strength) * 0.8, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    o.connect(g).connect(this.master);
    o.start();
    o.stop(ctx.currentTime + 0.32);
  }

  /** Bipe curto (avisos). */
  beep(freq = 880, dur = 0.12) {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.25, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    o.connect(g).connect(this.master);
    o.start();
    o.stop(ctx.currentTime + dur + 0.02);
  }

  suspend() {
    void this.ctx?.suspend();
  }
  resume() {
    if (this.ctx?.state === "suspended") void this.ctx.resume();
  }
}
