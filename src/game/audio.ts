import type { WeatherCondition } from '../types/game';
import type { ObstacleCollisionMaterial } from './models';
import { getCitySoundtrackTheme, midiToHz, type CitySoundtrackTheme } from './soundtrackThemes';

export interface FlightAmbienceParams {
  active: boolean;
  altitudeNorm: number; // 0 (low) .. 1 (high)
  speedRatio: number; // 0 .. 1
  isBoosting: boolean;
  weather: WeatherCondition;
  dt: number;
}

export type SoundtrackMode = 'flight' | 'ducked' | 'off';

class FestiveAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicMuted = false;

  // Continuous procedural wind graph nodes
  private noiseBuffer: AudioBuffer | null = null;
  private windSource: AudioBufferSourceNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;
  private highWindFilter: BiquadFilterNode | null = null;
  private highWindGain: GainNode | null = null;

  // Regional Mato Grosso + Christmas Soundtrack Sequencer
  private musicMasterGain: GainNode | null = null;
  private soundtrackMode: SoundtrackMode = 'off';
  private activeTheme: CitySoundtrackTheme = getCitySoundtrackTheme('itauba');
  private schedulerTimer: number | null = null;
  private nextStepTime = 0;
  private stepIndex = 0;

  // Contextual festive sleigh bell rhythm accumulator
  private jingleAccum = 0;

  private ensureContext(allowCreate = true): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      if (!allowCreate) return null;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    const ctx = this.ensureContext(true);
    if (!ctx) return;
    const activateIfNeeded = () => {
      if (this.soundtrackMode !== 'off' && !this.muted && !this.musicMuted) {
        this.startSoundtrackLoop(ctx);
        this.applyMusicMasterGain(ctx);
      }
    };
    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(activateIfNeeded)
        .catch(() => {});
    } else {
      activateIfNeeded();
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.fadeWindOut();
      this.fadeMusicOut();
    } else if (this.ctx && this.soundtrackMode !== 'off' && !this.musicMuted) {
      this.startSoundtrackLoop(this.ctx);
      this.applyMusicMasterGain(this.ctx);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMusicMuted(muted: boolean) {
    this.musicMuted = muted;
    if (muted) {
      this.fadeMusicOut();
    } else if (this.ctx && !this.muted && this.soundtrackMode !== 'off') {
      this.startSoundtrackLoop(this.ctx);
      this.applyMusicMasterGain(this.ctx);
    }
  }

  public isMusicMuted(): boolean {
    return this.musicMuted;
  }

  public setCitySoundtrack(cityId: string) {
    const nextTheme = getCitySoundtrackTheme(cityId);
    if (nextTheme.cityId !== this.activeTheme.cityId) {
      this.activeTheme = nextTheme;
      this.stepIndex = 0;
    }
    if (this.ctx && this.ctx.state === 'running' && this.soundtrackMode !== 'off' && !this.muted && !this.musicMuted) {
      this.startSoundtrackLoop(this.ctx);
      this.applyMusicMasterGain(this.ctx);
    }
  }

  public setSoundtrackMode(mode: SoundtrackMode) {
    this.soundtrackMode = mode;
    if (mode === 'off') {
      this.fadeMusicOut();
      this.stopSoundtrackScheduler();
      return;
    }
    if (this.muted || this.musicMuted) {
      this.fadeMusicOut();
      return;
    }
    if (this.ctx && this.ctx.state === 'running') {
      this.startSoundtrackLoop(this.ctx);
      this.applyMusicMasterGain(this.ctx);
    }
  }

  public stopSoundtrack() {
    this.soundtrackMode = 'off';
    this.fadeMusicOut();
    this.stopSoundtrackScheduler();
  }

  private ensureMusicBus(ctx: AudioContext): GainNode {
    if (!this.musicMasterGain) {
      this.musicMasterGain = ctx.createGain();
      this.musicMasterGain.gain.value = 0.0001;
      this.musicMasterGain.connect(ctx.destination);
    }
    return this.musicMasterGain;
  }

  private applyMusicMasterGain(ctx: AudioContext) {
    const bus = this.ensureMusicBus(ctx);
    const target =
      this.muted || this.musicMuted || this.soundtrackMode === 'off'
        ? 0.0001
        : this.soundtrackMode === 'ducked'
          ? 0.2
          : 0.56;
    bus.gain.setTargetAtTime(target, ctx.currentTime, 0.18);
  }

  private fadeMusicOut() {
    if (!this.ctx || !this.musicMasterGain) return;
    this.musicMasterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.14);
  }

  private stopSoundtrackScheduler() {
    if (this.schedulerTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  private startSoundtrackLoop(ctx: AudioContext) {
    this.ensureMusicBus(ctx);
    if (this.schedulerTimer !== null) return;
    this.nextStepTime = ctx.currentTime + 0.08;
    this.schedulerTimer = window.setInterval(() => {
      this.scheduleSoundtrackSteps();
    }, 60);
  }

  private scheduleSoundtrackSteps() {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running' || this.muted || this.musicMuted || this.soundtrackMode === 'off') {
      return;
    }
    const lookaheadSec = 0.18;
    while (this.nextStepTime < ctx.currentTime + lookaheadSec) {
      this.triggerThemeStep(ctx, this.activeTheme, this.stepIndex, this.nextStepTime);
      const stepDur = 60 / this.activeTheme.bpm / this.activeTheme.stepSubdivision;
      this.nextStepTime += stepDur;
      this.stepIndex = (this.stepIndex + 1) % this.activeTheme.violaPattern.length;
    }
  }

  private triggerThemeStep(
    ctx: AudioContext,
    theme: CitySoundtrackTheme,
    idx: number,
    time: number,
  ) {
    const bus = this.ensureMusicBus(ctx);
    const stepDur = 60 / theme.bpm / theme.stepSubdivision;

    const violaMidi = theme.violaPattern[idx % theme.violaPattern.length];
    if (violaMidi !== null) {
      this.synthViolaDeCocho(ctx, bus, midiToHz(violaMidi), time, stepDur * 1.45);
    }

    const bellMidi = theme.bellMelody[idx % theme.bellMelody.length];
    if (bellMidi !== null) {
      this.synthChristmasBell(ctx, bus, midiToHz(bellMidi), time, stepDur * 2.1);
    }

    const bassMidi = theme.bassPattern[idx % theme.bassPattern.length];
    if (bassMidi !== null) {
      this.synthWarmBass(ctx, bus, midiToHz(bassMidi), time, stepDur * 2.4);
    }

    const drumHit = theme.drumPattern[idx % theme.drumPattern.length];
    if (drumHit > 0) {
      this.synthMochoDrum(ctx, bus, time, drumHit === 2);
    }

    const shakerHit = theme.shakerPattern[idx % theme.shakerPattern.length];
    if (shakerHit > 0) {
      this.synthGanzaSleigh(ctx, bus, time, shakerHit === 2);
    }
  }

  /** Warm woody plucked Viola de Cocho voice */
  private synthViolaDeCocho(
    ctx: AudioContext,
    bus: GainNode,
    freq: number,
    time: number,
    dur: number,
  ) {
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, time);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.22, time);
    overtoneGain.gain.exponentialRampToValueAtTime(0.01, time + dur * 0.65);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1950, time);
    filter.frequency.exponentialRampToValueAtTime(520, time + dur);
    filter.Q.value = 1.4;

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(0.11, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc.connect(filter);
    overtone.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(gain);
    gain.connect(bus);

    osc.start(time);
    overtone.start(time);
    osc.stop(time + dur + 0.03);
    overtone.stop(time + dur + 0.03);
  }

  /** Sparkling Christmas Celesta / Bell chime voice */
  private synthChristmasBell(
    ctx: AudioContext,
    bus: GainNode,
    freq: number,
    time: number,
    dur: number,
  ) {
    const fundamental = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();
    const harmGain = ctx.createGain();

    fundamental.type = 'sine';
    fundamental.frequency.setValueAtTime(freq, time);
    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(freq * 2, time);

    harmGain.gain.setValueAtTime(0.24, time);
    harmGain.gain.exponentialRampToValueAtTime(0.001, time + dur * 0.45);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(0.068, time + 0.007);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    fundamental.connect(gain);
    harmonic.connect(harmGain);
    harmGain.connect(gain);
    gain.connect(bus);

    fundamental.start(time);
    harmonic.start(time);
    fundamental.stop(time + dur + 0.04);
    harmonic.stop(time + dur + 0.04);
  }

  /** Soft grounding bass note */
  private synthWarmBass(
    ctx: AudioContext,
    bus: GainNode,
    freq: number,
    time: number,
    dur: number,
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(0.095, time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(time);
    osc.stop(time + dur + 0.03);
  }

  /** Regional Mato Grosso Mocho hand-drum pulse */
  private synthMochoDrum(ctx: AudioContext, bus: GainNode, time: number, accent: boolean) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(accent ? 136 : 114, time);
    osc.frequency.exponentialRampToValueAtTime(64, time + 0.11);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(accent ? 0.1 : 0.06, time + 0.007);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.12);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(time);
    osc.stop(time + 0.14);
  }

  /** Ganzá regional shaker blended with bright Christmas sleigh bell ticks */
  private synthGanzaSleigh(ctx: AudioContext, bus: GainNode, time: number, withBell: boolean) {
    const src = ctx.createBufferSource();
    src.buffer = this.getOrCreateNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(withBell ? 5400 : 4200, time);
    filter.Q.value = withBell ? 2.6 : 1.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(withBell ? 0.042 : 0.024, time + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.055);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    src.start(time, Math.random() * 0.8, 0.07);

    if (withBell) {
      const bell = ctx.createOscillator();
      const bGain = ctx.createGain();
      bell.type = 'sine';
      bell.frequency.setValueAtTime(3520 + (Math.random() - 0.5) * 140, time);
      bGain.gain.setValueAtTime(0.0001, time);
      bGain.gain.exponentialRampToValueAtTime(0.015, time + 0.005);
      bGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.075);
      bell.connect(bGain);
      bGain.connect(bus);
      bell.start(time);
      bell.stop(time + 0.085);
    }
  }

  private getOrCreateNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 2.2);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Soft pink-tinted noise for natural wind & wood/metal impact transients
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.14) * 1.4;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private ensureWindGraph(ctx: AudioContext) {
    if (this.windSource && this.windGain && this.windFilter && this.highWindGain && this.highWindFilter) {
      return;
    }

    const buffer = this.getOrCreateNoiseBuffer(ctx);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    // Main broadband wind body
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 320;
    windFilter.Q.value = 1.4;

    const windGain = ctx.createGain();
    windGain.gain.value = 0.0001;

    // High-altitude crisp winter air whistle layer
    const highFilter = ctx.createBiquadFilter();
    highFilter.type = 'bandpass';
    highFilter.frequency.value = 1550;
    highFilter.Q.value = 5.2;

    const highGain = ctx.createGain();
    highGain.gain.value = 0.0001;

    source.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(ctx.destination);

    source.connect(highFilter);
    highFilter.connect(highGain);
    highGain.connect(ctx.destination);

    source.start();

    this.windSource = source;
    this.windFilter = windFilter;
    this.windGain = windGain;
    this.highWindFilter = highFilter;
    this.highWindGain = highGain;
  }

  private fadeWindOut() {
    if (!this.ctx || !this.windGain || !this.highWindGain) return;
    const now = this.ctx.currentTime;
    this.windGain.gain.setTargetAtTime(0.0001, now, 0.09);
    this.highWindGain.gain.setTargetAtTime(0.0001, now, 0.09);
  }

  public stopFlightAmbience() {
    this.fadeWindOut();
  }

  /**
   * Updates contextual Christmas flight ambience:
   * - Continuous wind timbre & intensity shaped by altitude, speed/boost, and weather
   * - Soft rhythmic sleigh-bell shimmer synchronized with sleigh speed
   */
  public updateFlightAmbience(params: FlightAmbienceParams) {
    if (this.muted || !params.active) {
      this.fadeWindOut();
      return;
    }
    // Only run continuous wind once AudioContext is created & unlocked by user gesture
    if (!this.ctx || this.ctx.state !== 'running') return;

    this.ensureWindGraph(this.ctx);
    if (!this.windFilter || !this.windGain || !this.highWindFilter || !this.highWindGain) return;

    const now = this.ctx.currentTime;
    const alt = Math.max(0, Math.min(1, params.altitudeNorm));
    const spd = Math.max(0, Math.min(1, params.speedRatio));
    const boostBonus = params.isBoosting ? 1 : 0;
    const snowBonus = params.weather === 'light_snow' ? 1 : 0;
    const cloudBonus = params.weather === 'cloudy' ? 1 : 0;

    // Lower altitude = deeper warm valley breeze; higher altitude = brighter thin mountain wind
    const targetFreq = 215 + alt * 680 + spd * 140 + boostBonus * 260 + snowBonus * 170;
    const targetQ = 1.2 + alt * 1.15 - cloudBonus * 0.25 + snowBonus * 0.45;
    const targetGain = 0.022 + alt * 0.032 + spd * 0.012 + boostBonus * 0.026 + snowBonus * 0.014;

    // High-altitude icy whistle becomes audible above mid-altitude or during snow/boost
    const highFreq = 1280 + alt * 980 + boostBonus * 340 + snowBonus * 220;
    const highPresence = Math.max(0, alt - 0.32) * 0.016 + boostBonus * 0.011 + snowBonus * 0.009;

    this.windFilter.frequency.setTargetAtTime(targetFreq, now, 0.09);
    this.windFilter.Q.setTargetAtTime(Math.max(0.7, targetQ), now, 0.12);
    this.windGain.gain.setTargetAtTime(targetGain, now, 0.09);

    this.highWindFilter.frequency.setTargetAtTime(highFreq, now, 0.1);
    this.highWindGain.gain.setTargetAtTime(Math.max(0.0001, highPresence), now, 0.1);

    // Subtle festive sleigh-bell shimmer synced to flight rhythm
    const jingleInterval = params.isBoosting ? 0.34 : 0.62 - spd * 0.14;
    this.jingleAccum += params.dt;
    if (this.jingleAccum >= jingleInterval) {
      this.jingleAccum = 0;
      this.playSleighBellShimmer(params.isBoosting ? 0.017 : 0.01);
    }
  }

  private playSleighBellShimmer(peakGain: number) {
    const ctx = this.ctx;
    if (!ctx || this.muted || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    // Tiny metallic bell cluster partials
    const partials = [2940, 3720, 4690];
    partials.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq + (Math.random() - 0.5) * 90, now + idx * 0.012);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.012);
      gain.gain.exponentialRampToValueAtTime(peakGain / (idx + 1), now + idx * 0.012 + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.012 + 0.085);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.012);
      osc.stop(now + idx * 0.012 + 0.095);
    });
  }

  private playNoiseBurst(
    filterType: BiquadFilterType,
    freq: number,
    q: number,
    duration: number,
    peakGain: number,
    delay = 0,
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const source = ctx.createBufferSource();
    source.buffer = this.getOrCreateNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freq, now);
    filter.Q.setValueAtTime(q, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(now, Math.random() * 0.8, duration + 0.02);
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.14,
    delay = 0,
    endFreq?: number,
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playGiftDrop() {
    this.playTone(587.33, 0.14, 'sine', 0.12, 0); // D5
    this.playTone(880.0, 0.22, 'triangle', 0.12, 0.08); // A5
    this.playSleighBellShimmer(0.032);
  }

  public playGiftDelivered() {
    // Bright Christmas bell arpeggio
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.28, 'triangle', 0.13, i * 0.065);
    });
    this.playSleighBellShimmer(0.045);
  }

  public playPortalUnlock() {
    const notes = [392.0, 523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.35, 'sine', 0.14, i * 0.06);
    });
    this.playSleighBellShimmer(0.05);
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

  /**
   * Contextual light obstacle collision sound:
   * - 'metal': crisp metallic clang + inharmonic sleigh-runner ring (e.g., drones)
   * - 'wood': resonant wooden hull knock + hollow thud (e.g., balloons / rock spires)
   * - 'soft': gusty cloud puff + subtle static spark (e.g., storm clouds)
   */
  public playObstacleBump(material: ObstacleCollisionMaterial = 'wood') {
    if (material === 'metal') {
      // Sharp metallic clang with ringing inharmonic partials
      this.playNoiseBurst('highpass', 2400, 1.8, 0.08, 0.16, 0);
      this.playTone(540, 0.22, 'triangle', 0.12, 0, 495);
      this.playTone(1245, 0.29, 'sine', 0.095, 0.004, 1185);
      this.playTone(2060, 0.34, 'sine', 0.065, 0.008, 1990);
      this.playTone(3180, 0.26, 'sine', 0.04, 0.012);
    } else if (material === 'wood') {
      // Hollow wooden sleigh knock + warm damped hull thump
      this.playNoiseBurst('bandpass', 780, 2.4, 0.065, 0.2, 0);
      this.playTone(295, 0.11, 'triangle', 0.16, 0, 145);
      this.playTone(560, 0.085, 'sine', 0.11, 0.005, 310);
      this.playTone(125, 0.16, 'sine', 0.14, 0.01, 78);
    } else {
      // Soft storm cloud puff + light electric crackle
      this.playNoiseBurst('bandpass', 420, 1.1, 0.22, 0.16, 0);
      this.playNoiseBurst('highpass', 3200, 3.0, 0.045, 0.07, 0.04);
      this.playTone(170, 0.18, 'sine', 0.09, 0, 95);
    }

    // Reactive jingle shake of Santa's sleigh bells on any light bump
    this.playSleighBellShimmer(0.036);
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

  /**
   * Sparkling ascending celesta chime + gentle sleigh-bell shimmer
   * played when the sleigh touches a floating Knowledge Collectible.
   */
  public playKnowledgeCollect() {
    const notes = [659.25, 880.0, 1174.66, 1567.98]; // E5 -> A5 -> D6 -> G6
    notes.forEach((freq, idx) => {
      this.playTone(freq, 0.24, 'sine', 0.11, idx * 0.048);
    });
    this.playSleighBellShimmer(0.032);
  }
}

export const festiveAudio = new FestiveAudioEngine();
