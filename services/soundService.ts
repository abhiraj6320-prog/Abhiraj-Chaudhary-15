
class SoundService {
  private ctx: AudioContext | null = null;
  private activeSources: (OscillatorNode | GainNode)[] = [];
  private masterGain: GainNode | null = null;
  private currentTheme: 'none' | 'menu' | 'game' | 'reward' | 'leaderboard' = 'none';

  init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.masterGain = this.ctx.createGain();
    this.masterGain.connect(this.ctx.destination);
  }

  private getCtx() {
    if (!this.ctx) this.init();
    if (this.ctx?.state === 'suspended') this.ctx.resume();
    return this.ctx!;
  }

  private clearActive() {
    this.activeSources.forEach(s => {
      try {
        if (s instanceof OscillatorNode) s.stop();
        s.disconnect();
      } catch (e) {}
    });
    this.activeSources = [];
  }

  playClick() {
    const ctx = this.getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  }

  playCorrect() {
    const ctx = this.getCtx();
    const notes = [523.25, 659.25, 783.99, 1046.50]; 
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.1);
      gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.1);
      gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + i * 0.1 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.1 + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.1);
      osc.stop(ctx.currentTime + i * 0.1 + 0.4);
    });
  }

  playIncorrect() {
    const ctx = this.getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(110, ctx.currentTime + 0.4);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.4);
  }

  playTwinkle() {
    const ctx = this.getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2000, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(4000, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.03, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.2);
  }

  playHeal() {
    const ctx = this.getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.5);
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  }

  playBoost() {
    const ctx = this.getCtx();
    const bufferSize = ctx.sampleRate * 0.5;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) { data[i] = Math.random() * 2 - 1; }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(100, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(2000, ctx.currentTime + 0.1);
    filter.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.5);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.05);
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.5);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  }

  startTheme(theme: 'menu' | 'game' | 'reward' | 'leaderboard') {
    if (this.currentTheme === theme) return;
    this.stopAmbience();
    this.currentTheme = theme;
    const ctx = this.getCtx();

    const g = ctx.createGain();
    g.gain.setValueAtTime(0, ctx.currentTime);
    g.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 2);
    g.connect(this.masterGain!);
    this.activeSources.push(g);

    if (theme === 'menu') {
      this.createDrone(ctx, [110, 165, 220], 'sine', g, 0.4);
    } else if (theme === 'game') {
      this.createDrone(ctx, [55, 110, 165], 'sine', g, 0.6);
      this.createDrone(ctx, [220], 'triangle', g, 0.1);
    } else if (theme === 'reward') {
      this.createDrone(ctx, [330, 440, 550], 'sine', g, 0.3);
      this.scheduleArpeggio(ctx, [440, 554.37, 659.25, 880], g); // uplifting major chord
    } else if (theme === 'leaderboard') {
      this.createDrone(ctx, [220, 277, 330], 'sine', g, 0.4);
      this.createDrone(ctx, [440], 'triangle', g, 0.05);
    }
  }

  private createDrone(ctx: AudioContext, freqs: number[], type: OscillatorType, output: AudioNode, volume: number) {
    freqs.forEach(f => {
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(f, ctx.currentTime);
      
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.1 + Math.random() * 0.1, ctx.currentTime);
      lfoGain.gain.setValueAtTime(2, ctx.currentTime);
      
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      
      const layerGain = ctx.createGain();
      layerGain.gain.setValueAtTime(volume / freqs.length, ctx.currentTime);
      
      osc.connect(layerGain);
      layerGain.connect(output);
      
      osc.start();
      lfo.start();
      this.activeSources.push(osc, lfo);
    });
  }

  private scheduleArpeggio(ctx: AudioContext, notes: number[], output: AudioNode) {
    let count = 0;
    const playNext = () => {
      if (this.currentTheme !== 'reward') return;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(notes[count % notes.length], ctx.currentTime);
      g.gain.setValueAtTime(0, ctx.currentTime);
      g.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 0.1);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1);
      osc.connect(g);
      g.connect(output);
      osc.start();
      osc.stop(ctx.currentTime + 1.2);
      count++;
      setTimeout(playNext, 1500);
    };
    playNext();
  }

  startAmbience() {
    this.startTheme('game');
  }

  stopAmbience() {
    const ctx = this.getCtx();
    this.activeSources.forEach(s => {
      if (s instanceof GainNode) {
        s.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.5);
      }
    });
    setTimeout(() => {
      this.clearActive();
      this.currentTheme = 'none';
    }, 1600);
  }
}

export const sounds = new SoundService();
