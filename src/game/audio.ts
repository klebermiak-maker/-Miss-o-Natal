class FestiveAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.14,
    delay = 0,
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playGiftDrop() {
    this.playTone(587.33, 0.14, 'sine', 0.12, 0); // D5
    this.playTone(880.0, 0.22, 'triangle', 0.12, 0.08); // A5
  }

  public playGiftDelivered() {
    // Bright Christmas bell arpeggio
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.28, 'triangle', 0.13, i * 0.065);
    });
  }

  public playPortalUnlock() {
    const notes = [392.0, 523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.35, 'sine', 0.14, i * 0.06);
    });
  }

  public playCorrectAnswer() {
    this.playTone(523.25, 0.18, 'triangle', 0.14, 0);
    this.playTone(659.25, 0.18, 'triangle', 0.14, 0.09);
    this.playTone(783.99, 0.32, 'triangle', 0.15, 0.18);
  }

  public playWrongAnswer() {
    this.playTone(260, 0.18, 'sawtooth', 0.07, 0);
    this.playTone(215, 0.26, 'sawtooth', 0.07, 0.12);
  }

  public playObstacleBump() {
    this.playTone(150, 0.22, 'sawtooth', 0.12, 0);
    this.playTone(110, 0.26, 'triangle', 0.1, 0.08);
  }

  public playMissionComplete() {
    // Joyful Jingle-inspired cadence
    const melody = [
      { f: 659.25, d: 0.16, t: 0.0 },
      { f: 659.25, d: 0.16, t: 0.16 },
      { f: 659.25, d: 0.28, t: 0.32 },
      { f: 659.25, d: 0.16, t: 0.62 },
      { f: 783.99, d: 0.16, t: 0.78 },
      { f: 523.25, d: 0.18, t: 0.94 },
      { f: 587.33, d: 0.16, t: 1.12 },
      { f: 659.25, d: 0.45, t: 1.28 },
    ];
    melody.forEach((note) => {
      this.playTone(note.f, note.d, 'triangle', 0.13, note.t);
    });
  }

  public playPurchase() {
    this.playTone(783.99, 0.14, 'sine', 0.12, 0);
    this.playTone(1046.5, 0.24, 'triangle', 0.13, 0.09);
  }
}

export const festiveAudio = new FestiveAudioEngine();
