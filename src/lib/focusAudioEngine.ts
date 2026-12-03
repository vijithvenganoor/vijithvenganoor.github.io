import type { FocusSceneId, SoundVolumes } from './focusScenes';

const PENTATONIC_FREQS = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33];
const STUDY_CHORDS = [
  [220.0, 261.63, 329.63, 392.0, 493.88], // Am9
  [174.61, 220.0, 261.63, 329.63, 392.0], // Fmaj9
  [196.0, 246.94, 293.66, 349.23, 440.0], // G9sus
  [164.81, 196.0, 246.94, 293.66, 392.0], // Em7
];

function createPinkNoiseBuffer(ctx: AudioContext, seconds = 3): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const output = buffer.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.055;
    b6 = white * 0.115926;
  }
  return buffer;
}

function createBrownNoiseBuffer(ctx: AudioContext, seconds = 3): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const output = buffer.getChannelData(0);
  let lastOut = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    lastOut = (lastOut + 0.02 * white) / 1.02;
    output[i] = lastOut * 2.2;
  }
  return buffer;
}

export class FocusAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private layerGains: Partial<Record<FocusSceneId, GainNode>> = {};
  private stopCallbacks: (() => void)[] = [];
  private isStarted = false;
  private isPlaying = false;
  private isMuted = false;
  private volumes: SoundVolumes = {
    calm: 0.7,
    rain: 0,
    fireplace: 0,
    cosmos: 0,
    stream: 0,
    study: 0,
  };

  private ensureInitialized() {
    if (this.isStarted && this.ctx) return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    this.masterGain = master;

    const pinkBuf = createPinkNoiseBuffer(ctx, 4);
    const brownBuf = createBrownNoiseBuffer(ctx, 4);

    // Helper to create layer gain
    const makeLayerGain = (id: FocusSceneId) => {
      const g = ctx.createGain();
      g.gain.value = this.volumes[id];
      g.connect(master);
      this.layerGains[id] = g;
      return g;
    };

    // 1. CALM: Generative Pentatonic Pad
    {
      const g = makeLayerGain('calm');
      const padFilter = ctx.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.frequency.value = 900;
      padFilter.connect(g);

      const triggerCalmNote = () => {
        if (!this.isPlaying || this.volumes.calm <= 0.01) return;
        const now = ctx.currentTime;
        const freq = PENTATONIC_FREQS[Math.floor(Math.random() * PENTATONIC_FREQS.length)];
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = Math.random() > 0.4 ? 'sine' : 'triangle';
        osc.frequency.value = freq;
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.085, now + 1.4);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 5.2);
        osc.connect(env);
        env.connect(padFilter);
        osc.start(now);
        osc.stop(now + 5.4);
      };

      const calmTimer = window.setInterval(triggerCalmNote, 2400);
      this.stopCallbacks.push(() => clearInterval(calmTimer));
    }

    // 2. RAIN: Filtered pink/brown noise + occasional distant thunder
    {
      const g = makeLayerGain('rain');
      const src = ctx.createBufferSource();
      src.buffer = pinkBuf;
      src.loop = true;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1400;

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.08;
      lfoGain.gain.value = 350;
      lfo.connect(lfoGain);
      lfoGain.connect(lp.frequency);

      src.connect(lp);
      lp.connect(g);
      src.start();
      lfo.start();

      // Occasional distant thunder rumble
      const thunderTimer = window.setInterval(() => {
        if (!this.isPlaying || this.volumes.rain <= 0.05 || Math.random() > 0.35) return;
        const now = ctx.currentTime;
        const tSrc = ctx.createBufferSource();
        tSrc.buffer = brownBuf;
        const tFilter = ctx.createBiquadFilter();
        tFilter.type = 'lowpass';
        tFilter.frequency.value = 95;
        const tEnv = ctx.createGain();
        tEnv.gain.setValueAtTime(0.001, now);
        tEnv.gain.linearRampToValueAtTime(0.45, now + 0.6);
        tEnv.gain.exponentialRampToValueAtTime(0.001, now + 3.6);
        tSrc.connect(tFilter);
        tFilter.connect(tEnv);
        tEnv.connect(g);
        tSrc.start(now);
        tSrc.stop(now + 3.8);
      }, 6500);

      this.stopCallbacks.push(() => {
        clearInterval(thunderTimer);
        try {
          src.stop();
          lfo.stop();
        } catch {
          // ignore
        }
      });
    }

    // 3. FIREPLACE: Hearth rumble + randomized procedural crackles
    {
      const g = makeLayerGain('fireplace');
      const rumble = ctx.createBufferSource();
      rumble.buffer = brownBuf;
      rumble.loop = true;
      const rumbleLp = ctx.createBiquadFilter();
      rumbleLp.type = 'lowpass';
      rumbleLp.frequency.value = 135;
      const rumbleGain = ctx.createGain();
      rumbleGain.gain.value = 0.7;
      rumble.connect(rumbleLp);
      rumbleLp.connect(rumbleGain);
      rumbleGain.connect(g);
      rumble.start();

      const crackleTimer = window.setInterval(() => {
        if (!this.isPlaying || this.volumes.fireplace <= 0.02) return;
        if (Math.random() > 0.65) return;
        const now = ctx.currentTime;
        const burstLen = Math.floor(ctx.sampleRate * (0.015 + Math.random() * 0.03));
        const burstBuf = ctx.createBuffer(1, burstLen, ctx.sampleRate);
        const data = burstBuf.getChannelData(0);
        for (let i = 0; i < burstLen; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (burstLen * 0.35));
        }
        const bSrc = ctx.createBufferSource();
        bSrc.buffer = burstBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1800 + Math.random() * 2800;
        bp.Q.value = 2.5;
        const bGain = ctx.createGain();
        bGain.gain.value = 0.16 + Math.random() * 0.22;
        bSrc.connect(bp);
        bp.connect(bGain);
        bGain.connect(g);
        bSrc.start(now);
      }, 170);

      this.stopCallbacks.push(() => {
        clearInterval(crackleTimer);
        try {
          rumble.stop();
        } catch {
          // ignore
        }
      });
    }

    // 4. COSMOS: Ethereal ultra-low harmonic drone pad
    {
      const g = makeLayerGain('cosmos');
      const droneLp = ctx.createBiquadFilter();
      droneLp.type = 'lowpass';
      droneLp.frequency.value = 420;
      droneLp.connect(g);

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.05;
      lfoGain.gain.value = 180;
      lfo.connect(lfoGain);
      lfoGain.connect(droneLp.frequency);
      lfo.start();

      const freqs = [55, 82.41, 110, 164.81];
      const oscs = freqs.map((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = f + (idx - 1.5) * 0.15;
        const og = ctx.createGain();
        og.gain.value = 0.08 / (idx * 0.5 + 1);
        osc.connect(og);
        og.connect(droneLp);
        osc.start();
        return osc;
      });

      this.stopCallbacks.push(() => {
        try {
          lfo.stop();
          oscs.forEach((o) => o.stop());
        } catch {
          // ignore
        }
      });
    }

    // 5. STREAM: Bandpass-modulated flowing water acoustics
    {
      const g = makeLayerGain('stream');
      const src = ctx.createBufferSource();
      src.buffer = pinkBuf;
      src.loop = true;

      const bp1 = ctx.createBiquadFilter();
      bp1.type = 'bandpass';
      bp1.frequency.value = 650;
      bp1.Q.value = 1.4;

      const bp2 = ctx.createBiquadFilter();
      bp2.type = 'bandpass';
      bp2.frequency.value = 1350;
      bp2.Q.value = 1.8;

      const lfo1 = ctx.createOscillator();
      const lg1 = ctx.createGain();
      lfo1.frequency.value = 0.22;
      lg1.gain.value = 260;
      lfo1.connect(lg1);
      lg1.connect(bp1.frequency);

      const lfo2 = ctx.createOscillator();
      const lg2 = ctx.createGain();
      lfo2.frequency.value = 0.37;
      lg2.gain.value = 380;
      lfo2.connect(lg2);
      lg2.connect(bp2.frequency);

      const mix1 = ctx.createGain();
      mix1.gain.value = 0.55;
      const mix2 = ctx.createGain();
      mix2.gain.value = 0.35;

      src.connect(bp1);
      src.connect(bp2);
      bp1.connect(mix1);
      bp2.connect(mix2);
      mix1.connect(g);
      mix2.connect(g);
      src.start();
      lfo1.start();
      lfo2.start();

      this.stopCallbacks.push(() => {
        try {
          src.stop();
          lfo1.stop();
          lfo2.stop();
        } catch {
          // ignore
        }
      });
    }

    // 6. STUDY: Warm electric-piano ambient chords + subtle tape warmth
    {
      const g = makeLayerGain('study');
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1150;
      lp.connect(g);

      let chordIdx = 0;
      const playChord = () => {
        if (!this.isPlaying || this.volumes.study <= 0.01) return;
        const now = ctx.currentTime;
        const chord = STUDY_CHORDS[chordIdx % STUDY_CHORDS.length];
        chordIdx++;

        chord.forEach((f, i) => {
          const osc = ctx.createOscillator();
          const env = ctx.createGain();
          osc.type = i === 0 ? 'triangle' : 'sine';
          osc.frequency.value = f;
          const startAt = now + i * 0.04;
          env.gain.setValueAtTime(0.0001, startAt);
          env.gain.linearRampToValueAtTime(0.045, startAt + 0.15);
          env.gain.exponentialRampToValueAtTime(0.0001, startAt + 4.4);
          osc.connect(env);
          env.connect(lp);
          osc.start(startAt);
          osc.stop(startAt + 4.6);
        });
      };

      const studyTimer = window.setInterval(playChord, 4200);
      this.stopCallbacks.push(() => clearInterval(studyTimer));
    }

    this.isStarted = true;
  }

  public async start(): Promise<void> {
    this.ensureInitialized();
    if (!this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    this.isPlaying = true;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.85, now, 0.25);
  }

  public pause(): void {
    this.isPlaying = false;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15);
    }
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (this.ctx && this.masterGain) {
      const target = this.isPlaying && !muted ? 0.85 : 0;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.12);
    }
  }

  public setVolumes(next: SoundVolumes): void {
    this.volumes = { ...next };
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    (Object.keys(next) as FocusSceneId[]).forEach((id) => {
      const node = this.layerGains[id];
      if (node) {
        node.gain.setTargetAtTime(next[id], now, 0.12);
      }
    });
  }

  public async playBowlChime(): Promise<void> {
    this.ensureInitialized();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    const now = this.ctx.currentTime;
    const harmonics = [432, 864, 1298];
    harmonics.forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.18 / (idx + 1), now + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 3.4 - idx * 0.5);
      osc.connect(env);
      env.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 3.6);
    });
  }

  public dispose(): void {
    this.isPlaying = false;
    this.stopCallbacks.forEach((fn) => fn());
    this.stopCallbacks = [];
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.masterGain = null;
    this.layerGains = {};
    this.isStarted = false;
  }
}
