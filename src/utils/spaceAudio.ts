type AudioContextCtor = typeof AudioContext;

/**
 * Lightweight procedural deep-space audio engine.
 * Builds a soft filtered drone plus short telemetry clicks with the Web Audio API.
 * No external audio files are used.
 */
class SpaceAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private enabled = false;

  private createContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (this.ctx) return this.ctx;
    const w = window as unknown as { AudioContext?: AudioContextCtor; webkitAudioContext?: AudioContextCtor };
    const Ctor = w.AudioContext ?? w.webkitAudioContext;
    if (!Ctor) return null;
    try {
      this.ctx = new Ctor();
    } catch {
      this.ctx = null;
    }
    return this.ctx;
  }

  private buildGraph(ctx: AudioContext): GainNode {
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    filter.Q.value = 0.7;
    filter.connect(master);

    // Low drone voices
    const voices: Array<{ freq: number; type: OscillatorType; gain: number; detune: number }> = [
      { freq: 55, type: 'sine', gain: 0.5, detune: -4 },
      { freq: 82.41, type: 'sine', gain: 0.28, detune: 5 },
      { freq: 110, type: 'triangle', gain: 0.12, detune: 3 },
      { freq: 164.81, type: 'sine', gain: 0.06, detune: -6 },
    ];

    for (const voice of voices) {
      const osc = ctx.createOscillator();
      osc.type = voice.type;
      osc.frequency.value = voice.freq;
      osc.detune.value = voice.detune;
      const g = ctx.createGain();
      g.gain.value = voice.gain;
      osc.connect(g);
      g.connect(filter);
      osc.start();
    }

    // Slow filter sweep for movement
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.05;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 110;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    // Very quiet filtered noise bed for depth
    const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * 0.35;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.value = 180;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.05;
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(master);
    noise.start();

    const targetLevel = 0.28;
    return master;
  }

  enable(): void {
    const ctx = this.createContext();
    if (!ctx) return;
    if (!this.master) {
      this.master = this.buildGraph(ctx);
    }
    void ctx.resume();
    this.enabled = true;
    const now = ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(Math.max(this.master.gain.value, 0.0001), now);
    this.master.gain.exponentialRampToValueAtTime(0.28, now + 1.4);
  }

  disable(): void {
    this.enabled = false;
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    const now = ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(Math.max(this.master.gain.value, 0.0001), now);
    this.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
  }

  /** Short quiet telemetry click for UI selection. */
  click(): void {
    const ctx = this.ctx;
    if (!ctx || !this.enabled || !this.master || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1320, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.06, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.14);
  }
}

export const spaceAudio = new SpaceAudio();
