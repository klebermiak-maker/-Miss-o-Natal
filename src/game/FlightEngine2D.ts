import { getSleighItem } from '../data/customization';
import { pickMissionKnowledgeCollectibles } from '../data/knowledgeCollectibles';
import type {
  AvatarConfig,
  CameraMode,
  FlightHUDState,
  GradeLevel,
  KnowledgeCollectibleFact,
  MissionCity,
  NavigationTargetCue,
  SleighConfig,
  WeatherCondition,
} from '../types/game';
import { festiveAudio } from './audio';
import {
  isInteractiveElementFocused,
  type FlightEngineCallbacks,
  type FlightEngineController,
  type VirtualInputState,
} from './flightEngineTypes';

interface House2D {
  id: string;
  label: string;
  worldX: number;
  isChallengeHouse: boolean;
  delivered: boolean;
  roofColor: string;
  wallColor: string;
  width: number;
  height: number;
}

interface Portal2D {
  id: string;
  label: string;
  worldX: number;
  unlocked: boolean;
}

interface Collectible2D {
  id: string;
  worldX: number;
  altitudeNorm: number; // 0 (bottom sky) to 1 (top sky)
  collected: boolean;
  fact: KnowledgeCollectibleFact;
}

interface Obstacle2D {
  id: string;
  worldX: number;
  altitudeNorm: number;
  radius: number;
  hit: boolean;
}

interface GiftArc2D {
  startX: number;
  startY: number;
  targetWorldX: number;
  progress: number;
  color: string;
}

interface Particle2D {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  kind: 'spark' | 'snow' | 'confetti' | 'firework';
  rot: number;
  vrot: number;
}

interface Star2D {
  xFrac: number;
  yFrac: number;
  radius: number;
  phase: number;
}

const CELEBRATION_COLORS = [
  '#facc15',
  '#10b981',
  '#ef4444',
  '#38bdf8',
  '#fde047',
  '#f472b6',
  '#fffbeb',
];

const HOUSE_NAMES = [
  'Casa da Praça',
  'Chácara das Flores',
  'Sítio Boa Esperança',
  'Vila do Ipê',
  'Casa dos Pioneiros',
  'Recanto do Cerrado',
  'Residência Estrela',
];

const WEATHER_LABEL: Record<WeatherCondition, string> = {
  clear: 'Céu claro',
  cloudy: 'Nublado',
  light_snow: 'Leve neve',
};

const CELEBRATION_MODAL_DELAY_SEC = 1.4;

/**
 * Full-featured HTML5 2D Canvas implementation of Natal no Mato Grosso.
 * Automatically activates when WebGL is unavailable or Three.js fails to initialize,
 * reusing all Mato Grosso missions, BNCC questions, scoring, customization, and final summary screens.
 */
export class FlightEngine2D implements FlightEngineController {
  public readonly renderMode = '2d' as const;

  private container: HTMLElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private callbacks: FlightEngineCallbacks;

  private currentMission: MissionCity;
  private currentSleighConfig: SleighConfig;
  private currentAvatarConfig: AvatarConfig;
  private currentGrade: GradeLevel = 1;

  private mode: 'showcase' | 'flight' = 'showcase';
  private paused = false;
  private cameraMode: CameraMode = 'chase';
  private baseSpeedMultiplier = 1.0;

  // World & flight state
  private routeDistance = 900;
  private worldProgressX = 0; // distance traveled along current mission
  private sleighAltitudeNorm = 0.55; // 0.14..0.88 within flight corridor
  private sleighScreenXOffset = 0; // -0.14..0.18 shift from default 26% screen X
  private sleighVy = 0;
  private sleighTilt = 0;
  private currentSpeed = 30;
  private sleighEnergy = 100;
  private pendingEnergyDrain = 0;
  private isDrainingEnergy = false;
  private isBoosting = false;
  private shieldHealth = 100;
  private invulnTimer = 0;
  private presentsDelivered = 0;
  private portalsUnlocked = 0;
  private knowledgeCollected = 0;
  private comboCount = 0;
  private missionFinishedTriggered = false;

  // Entities
  private houses: House2D[] = [];
  private portals: Portal2D[] = [];
  private collectibles: Collectible2D[] = [];
  private obstacles: Obstacle2D[] = [];
  private flyingGifts: GiftArc2D[] = [];
  private particles: Particle2D[] = [];
  private stars: Star2D[] = [];

  // Celebration
  private celebrationActive = false;
  private celebrationElapsed = 0;
  private celebrationModalNotified = false;
  private fireworkCooldown = 0;
  private fireworkAudioBursts = 0;

  // Input
  private keys = new Set<string>();
  private virtualInput: VirtualInputState = {
    left: false,
    right: false,
    up: false,
    down: false,
    boost: false,
  };

  // Loop
  private frameId = 0;
  private disposed = false;
  private lastTime = performance.now();
  private elapsed = 0;
  private hudEmitAccum = 0;
  private viewWidth = 1280;
  private viewHeight = 720;

  constructor(
    container: HTMLElement,
    initialMission: MissionCity,
    initialSleigh: SleighConfig,
    initialAvatar: AvatarConfig,
    callbacks: FlightEngineCallbacks,
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.currentMission = initialMission;
    this.currentSleighConfig = initialSleigh;
    this.currentAvatarConfig = initialAvatar;

    this.canvas = document.createElement('canvas');
    this.canvas.setAttribute('aria-label', 'Cenário 2D do jogo Natal no Mato Grosso');
    this.canvas.style.display = 'block';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.container.innerHTML = '';
    this.container.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');

    for (let i = 0; i < 95; i++) {
      this.stars.push({
        xFrac: Math.random(),
        yFrac: Math.random() * 0.62,
        radius: 0.7 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.handleResize();
    this.loadMission(initialMission, 'showcase');

    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);

    this.lastTime = performance.now();
    this.tick();
  }

  public setMode(mode: 'showcase' | 'flight') {
    this.mode = mode;
    if (mode === 'showcase') {
      this.paused = false;
      this.stopCelebration();
      festiveAudio.stopFlightAmbience();
    } else {
      festiveAudio.unlock();
    }
    this.emitHud();
  }

  public setPaused(paused: boolean) {
    this.paused = paused;
    if (paused) {
      festiveAudio.stopFlightAmbience();
    }
    this.emitHud();
  }

  public setCameraMode(mode: CameraMode) {
    this.cameraMode = mode;
  }

  public setVirtualInput(patch: Partial<VirtualInputState>) {
    festiveAudio.unlock();
    Object.assign(this.virtualInput, patch);
  }

  public updateCustomization(sleigh: SleighConfig, avatar: AvatarConfig) {
    this.currentSleighConfig = sleigh;
    this.currentAvatarConfig = avatar;
  }

  public setGrade(grade: GradeLevel) {
    this.currentGrade = grade;
  }

  public setBaseSpeedMultiplier(multiplier: number) {
    this.baseSpeedMultiplier = Math.max(0.5, Math.min(1.2, multiplier));
  }

  public loadMission(
    city: MissionCity,
    mode: 'showcase' | 'flight' = 'flight',
    grade?: GradeLevel,
  ) {
    this.currentMission = city;
    if (grade !== undefined) {
      this.currentGrade = grade;
    }
    this.mode = mode;
    this.paused = false;
    this.stopCelebration();

    // Scale 2D mission corridor so each phase takes ~24-32s of active play plus BNCC questions
    this.routeDistance = Math.max(760, Math.round(city.routeLength * 1.6));
    this.worldProgressX = 0;
    this.sleighAltitudeNorm = 0.56;
    this.sleighScreenXOffset = 0;
    this.sleighVy = 0;
    this.sleighTilt = 0;
    this.sleighEnergy = 100;
    this.pendingEnergyDrain = 0;
    this.isDrainingEnergy = false;
    this.isBoosting = false;
    this.shieldHealth = 100;
    this.invulnTimer = 0;
    this.presentsDelivered = 0;
    this.portalsUnlocked = 0;
    this.knowledgeCollected = 0;
    this.comboCount = 0;
    this.missionFinishedTriggered = false;
    this.flyingGifts = [];
    this.particles = [];

    // Populate Mato Grosso houses along route (mix of BNCC challenge houses & direct deliveries)
    const houseCount = Math.max(5, city.requiredDeliveries + 1);
    const roofPalette = ['#b91c1c', '#0f766e', '#b45309', '#1d4ed8', '#7c2d12'];
    const wallPalette = ['#f8fafc', '#fef3c7', '#e0f2fe', '#fce7f3', '#ecfdf5'];
    this.houses = [];
    const spanStart = 115;
    const spanEnd = this.routeDistance - 115;
    const step = (spanEnd - spanStart) / Math.max(1, houseCount - 1);

    for (let i = 0; i < houseCount; i++) {
      const worldX = Math.round(spanStart + i * step);
      const isChallengeHouse = i % 2 === 0;
      this.houses.push({
        id: `${city.id}_h2d_${i}`,
        label: `${HOUSE_NAMES[i % HOUSE_NAMES.length]} (${city.name})`,
        worldX,
        isChallengeHouse,
        delivered: false,
        roofColor: roofPalette[(city.index + i) % roofPalette.length],
        wallColor: wallPalette[(city.index + i) % wallPalette.length],
        width: 58 + (i % 2) * 10,
        height: 40 + (i % 3) * 6,
      });
    }

    // Two Orthography & Grammar BNCC Portals along the corridor
    this.portals = [
      {
        id: `${city.id}_portal_1`,
        label: `Portal da Ortografia · ${city.name}`,
        worldX: Math.round(this.routeDistance * 0.36),
        unlocked: false,
      },
      {
        id: `${city.id}_portal_2`,
        label: `Portal da Gramática · ${city.name}`,
        worldX: Math.round(this.routeDistance * 0.72),
        unlocked: false,
      },
    ];

    // Knowledge collectibles
    const facts = pickMissionKnowledgeCollectibles(5, this.currentGrade);
    this.collectibles = facts.map((fact, idx) => ({
      id: `${city.id}_col_${idx}_${fact.id}`,
      worldX: Math.round(150 + ((this.routeDistance - 260) * idx) / Math.max(1, facts.length - 1)),
      altitudeNorm: 0.32 + ((idx * 19) % 45) / 100,
      collected: false,
      fact,
    }));

    // Gentle aerial obstacles (spaced away from portals)
    this.obstacles = [];
    for (let i = 0; i < 4; i++) {
      const ox = Math.round(190 + i * ((this.routeDistance - 310) / 3.5));
      if (this.portals.some((p) => Math.abs(p.worldX - ox) < 55)) continue;
      this.obstacles.push({
        id: `${city.id}_obs_${i}`,
        worldX: ox,
        altitudeNorm: i % 2 === 0 ? 0.74 : 0.28,
        radius: 19,
        hit: false,
      });
    }

    if (mode === 'flight') {
      festiveAudio.unlock();
      festiveAudio.setCitySoundtrack(city.id);
    }
    this.emitHud();
  }

  public triggerGiftDrop(): boolean {
    if (this.mode !== 'flight' || this.paused) return false;
    const target = this.findNearestDeliverableHouse();
    if (!target) return false;

    festiveAudio.playGiftDrop();
    target.delivered = true;

    const sleighPos = this.getSleighScreenPos();
    const colors = ['#dc2626', '#059669', '#2563eb', '#d97706'];
    this.flyingGifts.push({
      startX: sleighPos.x,
      startY: sleighPos.y,
      targetWorldX: target.worldX,
      progress: 0,
      color: colors[this.presentsDelivered % colors.length],
    });

    if (target.isChallengeHouse) {
      this.paused = true;
      festiveAudio.stopFlightAmbience();
      this.callbacks.onRequestDeliveryChallenge(target.id, target.label);
    } else {
      this.presentsDelivered += 1;
      this.comboCount += 1;
      this.sleighEnergy = Math.min(100, this.sleighEnergy + 28);
      festiveAudio.playGiftDelivered();
      this.callbacks.onGiftDeliveredDirect(target.id);
    }

    this.emitHud();
    return true;
  }

  public jumpToNextChallenge(): boolean {
    if (this.mode !== 'flight' || this.paused || this.missionFinishedTriggered) return false;

    type Candidate2D =
      | { kind: 'house'; worldX: number; house: House2D }
      | { kind: 'portal'; worldX: number; portal: Portal2D };

    const candidates: Candidate2D[] = [];
    for (const h of this.houses) {
      if (!h.delivered && h.isChallengeHouse) {
        candidates.push({ kind: 'house', worldX: h.worldX, house: h });
      }
    }
    for (const p of this.portals) {
      if (!p.unlocked) {
        candidates.push({ kind: 'portal', worldX: p.worldX, portal: p });
      }
    }
    if (candidates.length === 0) {
      for (const h of this.houses) {
        if (!h.delivered) {
          candidates.push({ kind: 'house', worldX: h.worldX, house: h });
        }
      }
    }

    candidates.sort((a, b) => a.worldX - b.worldX);
    const ahead = candidates.find((c) => c.worldX >= this.worldProgressX - 15);
    const chosen = ahead ?? candidates[0];

    if (!chosen) {
      this.worldProgressX = this.routeDistance;
      this.missionFinishedTriggered = true;
      this.paused = true;
      festiveAudio.stopFlightAmbience();
      festiveAudio.playMissionComplete();
      this.startCelebration();
      this.emitHud();
      return true;
    }

    if (chosen.kind === 'portal') {
      const portal = chosen.portal;
      this.worldProgressX = Math.max(0, portal.worldX - 4);
      this.paused = true;
      festiveAudio.stopFlightAmbience();
      this.callbacks.onRequestPortalChallenge(portal.id, portal.label);
      this.emitHud();
      return true;
    }

    const target = chosen.house;
    this.worldProgressX = target.worldX;
    festiveAudio.playGiftDrop();
    target.delivered = true;

    const sleighPos = this.getSleighScreenPos();
    const colors = ['#dc2626', '#059669', '#2563eb', '#d97706'];
    this.flyingGifts.push({
      startX: sleighPos.x,
      startY: sleighPos.y,
      targetWorldX: target.worldX,
      progress: 0,
      color: colors[this.presentsDelivered % colors.length],
    });

    this.paused = true;
    festiveAudio.stopFlightAmbience();
    this.callbacks.onRequestDeliveryChallenge(target.id, target.label);
    this.emitHud();
    return true;
  }

  public queueEnergyDrain(amount: number) {
    if (amount <= 0) return;
    this.pendingEnergyDrain = Math.min(100, this.pendingEnergyDrain + amount);
    this.isDrainingEnergy = this.pendingEnergyDrain > 0.05 && this.sleighEnergy > 0;
    this.emitHud();
  }

  public completeDeliveryChallenge(houseId: string, wasCorrect: boolean, wrongAttempts = 0) {
    this.presentsDelivered += 1;
    if (wasCorrect && wrongAttempts === 0) {
      this.comboCount += 1;
      this.pendingEnergyDrain = 0;
      this.sleighEnergy = Math.min(100, this.sleighEnergy + 38);
      festiveAudio.playGiftDelivered();
    } else {
      this.comboCount = 0;
      const drainAmount = Math.max(1, wrongAttempts) * 14;
      this.pendingEnergyDrain = Math.min(100, this.pendingEnergyDrain + drainAmount);
      this.isDrainingEnergy = this.sleighEnergy > 0;
    }
    const house = this.houses.find((h) => h.id === houseId);
    if (house) {
      house.delivered = true;
    }
    this.paused = false;
    this.emitHud();
  }

  public unlockPortal(portalId: string, wrongAttempts = 0) {
    const portal = this.portals.find((p) => p.id === portalId);
    if (portal && !portal.unlocked) {
      portal.unlocked = true;
      this.portalsUnlocked += 1;
      if (wrongAttempts === 0) {
        this.pendingEnergyDrain = 0;
        this.sleighEnergy = Math.min(100, this.sleighEnergy + 20);
      } else {
        this.pendingEnergyDrain = Math.min(100, this.pendingEnergyDrain + wrongAttempts * 14);
        this.isDrainingEnergy = this.sleighEnergy > 0;
      }
      festiveAudio.playPortalUnlock();
      // Advance sleigh gently past portal plane
      this.worldProgressX = Math.max(this.worldProgressX, portal.worldX + 18);
    }
    this.paused = false;
    this.emitHud();
  }

  public dispose() {
    this.disposed = true;
    festiveAudio.stopFlightAmbience();
    festiveAudio.stopSoundtrack();
    cancelAnimationFrame(this.frameId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    if (this.canvas.parentElement === this.container) {
      this.container.removeChild(this.canvas);
    }
  }

  /**
   * Advances simulation state by `dt` seconds (exposed via step helper for deterministic testing too).
   */
  public stepSimulation(dt: number) {
    const clampedDt = Math.min(Math.max(dt, 0.001), 0.1);
    this.elapsed += clampedDt;

    if (this.mode === 'flight' && !this.paused && !this.missionFinishedTriggered) {
      const up = this.keys.has('ArrowUp') || this.keys.has('KeyW') || this.virtualInput.up;
      const down = this.keys.has('ArrowDown') || this.keys.has('KeyS') || this.virtualInput.down;
      const left = this.keys.has('ArrowLeft') || this.keys.has('KeyA') || this.virtualInput.left;
      const right = this.keys.has('ArrowRight') || this.keys.has('KeyD') || this.virtualInput.right;
      const wantsBoost =
        this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.virtualInput.boost;

      if (wantsBoost && this.sleighEnergy > 4) {
        this.isBoosting = true;
        this.sleighEnergy = Math.max(0, this.sleighEnergy - clampedDt * 24);
      } else {
        this.isBoosting = false;
        this.sleighEnergy = Math.min(100, this.sleighEnergy + clampedDt * 5.2);
      }

      // Gradual energy drain after wrong answers
      if (this.pendingEnergyDrain > 0.05 && this.sleighEnergy > 0) {
        const stepDrain = Math.min(this.pendingEnergyDrain, clampedDt * 18);
        this.pendingEnergyDrain -= stepDrain;
        this.sleighEnergy = Math.max(0, this.sleighEnergy - stepDrain);
        this.isDrainingEnergy = this.pendingEnergyDrain > 0.05 && this.sleighEnergy > 0;
      } else {
        this.isDrainingEnergy = false;
      }

      const verticalInput = (up ? 1 : 0) - (down ? 1 : 0);
      const horizontalInput = (right ? 1 : 0) - (left ? 1 : 0);

      const targetVy = verticalInput * 0.72;
      this.sleighVy += (targetVy - this.sleighVy) * Math.min(1, clampedDt * 8);
      this.sleighAltitudeNorm = Math.max(
        0.16,
        Math.min(0.86, this.sleighAltitudeNorm + this.sleighVy * clampedDt),
      );
      this.sleighScreenXOffset = Math.max(
        -0.12,
        Math.min(0.16, this.sleighScreenXOffset + horizontalInput * 0.34 * clampedDt),
      );
      this.sleighTilt += (verticalInput * -0.24 - this.sleighTilt) * Math.min(1, clampedDt * 10);

      const baseSpeed = (28 + this.currentMission.index * 1.8) * this.baseSpeedMultiplier;
      const boostFactor = this.isBoosting ? 1.52 : horizontalInput > 0 ? 1.15 : horizontalInput < 0 ? 0.85 : 1.0;
      this.currentSpeed = baseSpeed * boostFactor;
      this.worldProgressX += this.currentSpeed * clampedDt;

      if (this.invulnTimer > 0) {
        this.invulnTimer = Math.max(0, this.invulnTimer - clampedDt);
      }

      // Emit sleigh sparkle trail
      this.emitTrailParticle();

      // Collectibles check
      for (const item of this.collectibles) {
        if (item.collected) continue;
        const dx = Math.abs(item.worldX - this.worldProgressX);
        const dy = Math.abs(item.altitudeNorm - this.sleighAltitudeNorm);
        if (dx < 26 && dy < 0.16) {
          item.collected = true;
          this.knowledgeCollected += 1;
          this.sleighEnergy = Math.min(100, this.sleighEnergy + 6);
          festiveAudio.playKnowledgeCollect();
          this.callbacks.onKnowledgeCollected(item.fact);
        }
      }

      // Obstacles check
      for (const obs of this.obstacles) {
        if (obs.hit || this.invulnTimer > 0) continue;
        const dx = Math.abs(obs.worldX - this.worldProgressX);
        const dy = Math.abs(obs.altitudeNorm - this.sleighAltitudeNorm);
        if (dx < 18 && dy < 0.11) {
          obs.hit = true;
          this.invulnTimer = 1.4;
          this.shieldHealth = Math.max(25, this.shieldHealth - 12);
          festiveAudio.playObstacleBump('wood');
        }
      }

      // Update regional soundtrack proximity to landmark
      const distToLandmark = Math.max(0, this.routeDistance - this.worldProgressX);
      const landmarkProx = Math.max(0, Math.min(1, 1 - distToLandmark / 240));
      festiveAudio.updateFlightAmbience({
        active: true,
        altitudeNorm: this.sleighAltitudeNorm,
        speedRatio: Math.min(1.5, this.currentSpeed / 30),
        isBoosting: this.isBoosting,
        weather: 'clear',
        dt: clampedDt,
        landmarkProximity: landmarkProx,
      });

      // Portals check (triggers Orthography / Grammar BNCC challenge)
      for (const portal of this.portals) {
        if (!portal.unlocked && this.worldProgressX >= portal.worldX - 10) {
          this.paused = true;
          festiveAudio.stopFlightAmbience();
          this.callbacks.onRequestPortalChallenge(portal.id, portal.label);
          this.emitHud();
          return;
        }
      }

      // End of mission landmark arrival
      if (this.worldProgressX >= this.routeDistance) {
        this.worldProgressX = this.routeDistance;
        this.missionFinishedTriggered = true;
        this.paused = true;
        festiveAudio.stopFlightAmbience();
        festiveAudio.playMissionComplete();
        this.startCelebration();
        this.emitHud();
      }
    } else if (this.mode === 'showcase') {
      // Gentle showcase sparkle emission
      if (Math.random() < 0.35) {
        this.emitTrailParticle();
      }
    }

    // Update flying gifts
    for (let i = this.flyingGifts.length - 1; i >= 0; i--) {
      const g = this.flyingGifts[i];
      g.progress += clampedDt * 2.1;
      if (g.progress >= 1) {
        this.flyingGifts.splice(i, 1);
      }
    }

    // Update celebration fireworks & confetti
    if (this.celebrationActive) {
      this.updateCelebration(clampedDt);
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += clampedDt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * clampedDt;
      p.y += p.vy * clampedDt;
      if (p.kind === 'confetti') {
        p.vy += 45 * clampedDt;
        p.x += Math.sin(this.elapsed * 5 + p.rot) * 28 * clampedDt;
        p.rot += p.vrot * clampedDt;
      } else if (p.kind === 'firework') {
        p.vx *= Math.max(0, 1 - 1.6 * clampedDt);
        p.vy = p.vy * Math.max(0, 1 - 1.6 * clampedDt) + 65 * clampedDt;
      }
    }

    this.hudEmitAccum += clampedDt;
    if (this.hudEmitAccum >= 0.1) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }
  }

  private startCelebration() {
    this.celebrationActive = true;
    this.celebrationElapsed = 0;
    this.celebrationModalNotified = false;
    this.fireworkCooldown = 0.45;
    this.fireworkAudioBursts = 0;
    this.spawnFireworkBurst(this.viewWidth * 0.35, this.viewHeight * 0.28);
    this.spawnFireworkBurst(this.viewWidth * 0.68, this.viewHeight * 0.24);
    this.spawnConfettiWave(65);
  }

  private stopCelebration() {
    this.celebrationActive = false;
    this.celebrationElapsed = 0;
    this.celebrationModalNotified = false;
  }

  private spawnFireworkBurst(cx: number, cy: number) {
    const color = CELEBRATION_COLORS[Math.floor(Math.random() * CELEBRATION_COLORS.length)];
    for (let i = 0; i < 34; i++) {
      const angle = (Math.PI * 2 * i) / 34 + (Math.random() - 0.5) * 0.15;
      const speed = 75 + Math.random() * 115;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 1.0 + Math.random() * 0.6,
        size: 2.4 + Math.random() * 2.2,
        color,
        kind: 'firework',
        rot: 0,
        vrot: 0,
      });
    }
    if (this.fireworkAudioBursts < 5) {
      this.fireworkAudioBursts += 1;
      festiveAudio.playFireworkBurst(0.85);
    }
  }

  private spawnConfettiWave(count: number) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * this.viewWidth,
        y: -12 - Math.random() * 90,
        vx: (Math.random() - 0.5) * 45,
        vy: 55 + Math.random() * 75,
        life: 0,
        maxLife: 3.2 + Math.random() * 1.4,
        size: 6 + Math.random() * 5,
        color: CELEBRATION_COLORS[i % CELEBRATION_COLORS.length],
        kind: 'confetti',
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 7,
      });
    }
  }

  private updateCelebration(dt: number) {
    this.celebrationElapsed += dt;
    this.fireworkCooldown -= dt;
    if (this.fireworkCooldown <= 0) {
      this.fireworkCooldown = 0.85 + Math.random() * 0.45;
      this.spawnFireworkBurst(
        this.viewWidth * (0.2 + Math.random() * 0.6),
        this.viewHeight * (0.16 + Math.random() * 0.28),
      );
      this.spawnConfettiWave(22);
    }

    if (!this.celebrationModalNotified && this.celebrationElapsed >= CELEBRATION_MODAL_DELAY_SEC) {
      this.celebrationModalNotified = true;
      this.callbacks.onMissionReachedEnd({
        presentsDelivered: this.presentsDelivered,
        portalsUnlocked: this.portalsUnlocked,
      });
    }
  }

  private emitTrailParticle() {
    const pos = this.getSleighScreenPos();
    const trailColor = getSleighItem(this.currentSleighConfig.trailId).primaryColor;
    this.particles.push({
      x: pos.x - 42,
      y: pos.y + 8 + (Math.random() - 0.5) * 10,
      vx: -(this.isBoosting ? 180 : 95) - Math.random() * 45,
      vy: (Math.random() - 0.5) * 28,
      life: 0,
      maxLife: this.isBoosting ? 0.65 : 0.48,
      size: this.isBoosting ? 4.2 : 2.8,
      color: this.isBoosting ? '#fde047' : trailColor,
      kind: 'spark',
      rot: 0,
      vrot: 0,
    });
  }

  private findNearestDeliverableHouse(): House2D | null {
    let best: House2D | null = null;
    let bestDist = Infinity;
    for (const h of this.houses) {
      if (h.delivered) continue;
      const dist = Math.abs(h.worldX - this.worldProgressX);
      if (dist <= 64 && dist < bestDist) {
        best = h;
        bestDist = dist;
      }
    }
    return best;
  }

  private getSleighScreenPos() {
    const w = this.viewWidth;
    const h = this.viewHeight;
    if (this.mode === 'showcase') {
      return {
        x: w * 0.5,
        y: h * 0.44 + Math.sin(this.elapsed * 2.2) * 8,
      };
    }
    const skyTop = h * 0.16;
    const skyBottom = h * 0.68;
    return {
      x: w * (0.28 + this.sleighScreenXOffset),
      y: skyBottom - this.sleighAltitudeNorm * (skyBottom - skyTop),
    };
  }

  private worldXToScreenX(worldX: number): number {
    const sleighScreenX = this.viewWidth * (0.28 + this.sleighScreenXOffset);
    const pxPerUnit = Math.max(3.2, this.viewWidth / 290);
    return sleighScreenX + (worldX - this.worldProgressX) * pxPerUnit;
  }

  private emitHud() {
    const progressRatio = Math.max(0, Math.min(1, this.worldProgressX / this.routeDistance));
    const nearbyHouse = this.mode === 'flight' ? this.findNearestDeliverableHouse() : null;

    // Next house cue
    let nextHouseCue: NavigationTargetCue | null = null;
    const nextHouse = this.houses.find((h) => !h.delivered && h.worldX >= this.worldProgressX - 24);
    if (nextHouse) {
      const distM = Math.max(0, Math.round((nextHouse.worldX - this.worldProgressX) * 2.2));
      nextHouseCue = {
        kind: 'house',
        label: nextHouse.label,
        isChallenge: nextHouse.isChallengeHouse,
        distanceM: distM,
        direction: 'center',
        angleDeg: 0,
      };
    }

    // Next portal cue
    let nextPortalCue: NavigationTargetCue | null = null;
    const nextPortal = this.portals.find((p) => !p.unlocked && p.worldX >= this.worldProgressX - 10);
    if (nextPortal) {
      const distM = Math.max(0, Math.round((nextPortal.worldX - this.worldProgressX) * 2.2));
      nextPortalCue = {
        kind: 'portal',
        label: nextPortal.label,
        distanceM: distM,
        direction: 'center',
        angleDeg: 0,
      };
    }

    const distToLandmark = this.routeDistance - this.worldProgressX;
    const nearbyLandmarkBanner =
      this.mode === 'flight' && distToLandmark < 170 ? this.currentMission.landmarkName : null;

    const weather: WeatherCondition = 'clear';

    this.callbacks.onHudUpdate({
      cityIndex: this.currentMission.index,
      cityName: this.currentMission.name,
      landmarkName: this.currentMission.landmarkName,
      progressRatio,
      speedKmh: Math.round(this.currentSpeed * 4.2),
      altitudeM: Math.round(40 + this.sleighAltitudeNorm * 140),
      presentsDelivered: this.presentsDelivered,
      presentsRequired: this.currentMission.requiredDeliveries,
      portalsUnlocked: this.portalsUnlocked,
      portalsTotal: this.portals.length,
      shieldHealth: this.shieldHealth,
      canDropGift: Boolean(nearbyHouse),
      nearbyHouseLabel: nearbyHouse ? nearbyHouse.label : null,
      nearbyLandmarkBanner,
      comboCount: this.comboCount,
      paused: this.paused,
      sleighEnergy: Math.round(this.sleighEnergy),
      isBoosting: this.isBoosting,
      isDrainingEnergy: this.isDrainingEnergy,
      nextHouseCue,
      nextPortalCue,
      weather,
      weatherLabel: WEATHER_LABEL[weather],
      knowledgeCollected: this.knowledgeCollected,
      knowledgeTotal: this.collectibles.length,
      nextQuestionInSec: 0,
    });
  }

  private render() {
    const ctx = this.ctx;
    if (!ctx) return;

    const w = this.viewWidth;
    const h = this.viewHeight;
    const groundY = Math.round(h * 0.78);

    // 1. Mato Grosso Night Sky Gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
    skyGrad.addColorStop(0, this.currentMission.skyTopColor || '#0b132b');
    skyGrad.addColorStop(1, this.currentMission.skyHorizonColor || '#1e3a5f');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Twinkling stars & festive crescent moon
    for (const st of this.stars) {
      const alpha = 0.45 + 0.55 * Math.sin(this.elapsed * 2.1 + st.phase);
      ctx.fillStyle = `rgba(254, 249, 195, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(st.xFrac * w, st.yFrac * h, st.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    const moonX = w * 0.84;
    const moonY = h * 0.16;
    ctx.save();
    ctx.fillStyle = '#fef3c7';
    ctx.shadowColor = '#fde68a';
    ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 3. Parallax Mato Grosso Hills & Cerrado/Amazon silhouettes
    const scrollFar = (this.mode === 'flight' ? this.worldProgressX * 0.45 : this.elapsed * 14) % w;
    ctx.fillStyle = 'rgba(15, 31, 56, 0.72)';
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    for (let x = 0; x <= w + 60; x += 60) {
      const wx = x + scrollFar;
      const hillH = 42 + Math.sin(wx * 0.008) * 22 + Math.cos(wx * 0.017) * 14;
      ctx.lineTo(x, groundY - hillH);
    }
    ctx.lineTo(w, groundY);
    ctx.closePath();
    ctx.fill();

    // 4. Ground & BR-163 glowing highway
    ctx.fillStyle = this.currentMission.groundColor || '#1e3a2f';
    ctx.fillRect(0, groundY, w, h - groundY);

    const roadY = groundY + 14;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, roadY, w, 34);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([22, 18]);
    ctx.lineDashOffset = (this.mode === 'flight' ? this.worldProgressX * 4 : this.elapsed * 85) % 40;
    ctx.beginPath();
    ctx.moveTo(0, roadY + 17);
    ctx.lineTo(w, roadY + 17);
    ctx.stroke();
    ctx.setLineDash([]);

    if (this.mode === 'flight') {
      // 5. Houses along Mato Grosso corridor
      for (const house of this.houses) {
        const sx = this.worldXToScreenX(house.worldX);
        if (sx < -120 || sx > w + 120) continue;
        this.drawHouse(ctx, house, sx, groundY);
      }

      // 6. Orthography & Grammar BNCC Portals
      for (const portal of this.portals) {
        const sx = this.worldXToScreenX(portal.worldX);
        if (sx < -140 || sx > w + 140) continue;
        this.drawPortal(ctx, portal, sx, groundY);
      }

      // 7. Historic City Landmark at end of route
      const landmarkSx = this.worldXToScreenX(this.routeDistance);
      if (landmarkSx > -180 && landmarkSx < w + 260) {
        this.drawLandmark(ctx, landmarkSx, groundY);
      }

      // 8. Knowledge Collectibles
      const skyTop = h * 0.16;
      const skyBottom = h * 0.68;
      for (const col of this.collectibles) {
        if (col.collected) continue;
        const sx = this.worldXToScreenX(col.worldX);
        if (sx < -60 || sx > w + 60) continue;
        const sy =
          skyBottom -
          col.altitudeNorm * (skyBottom - skyTop) +
          Math.sin(this.elapsed * 3.5 + col.worldX) * 6;
        const isLetter = col.fact.kind === 'letter';
        ctx.save();
        ctx.fillStyle = isLetter ? 'rgba(245, 158, 11, 0.25)' : 'rgba(56, 189, 248, 0.25)';
        ctx.strokeStyle = isLetter ? '#fbbf24' : '#38bdf8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sx, sy, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.formatCanvasText(col.fact.symbol), sx, sy + 1);
        ctx.restore();
      }

      // 9. Obstacles (festive storm puffs)
      for (const obs of this.obstacles) {
        if (obs.hit) continue;
        const sx = this.worldXToScreenX(obs.worldX);
        if (sx < -60 || sx > w + 60) continue;
        const sy = skyBottom - obs.altitudeNorm * (skyBottom - skyTop);
        ctx.save();
        ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
        ctx.beginPath();
        ctx.arc(sx, sy, obs.radius, 0, Math.PI * 2);
        ctx.arc(sx - 14, sy + 5, obs.radius * 0.72, 0, Math.PI * 2);
        ctx.arc(sx + 15, sy + 4, obs.radius * 0.76, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 10. Flying gift parcels
      for (const gift of this.flyingGifts) {
        const tx = this.worldXToScreenX(gift.targetWorldX);
        const ty = groundY - 36;
        const t = Math.min(1, gift.progress);
        const gx = gift.startX + (tx - gift.startX) * t;
        const gy = gift.startY + (ty - gift.startY) * t - Math.sin(t * Math.PI) * 52;
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(t * Math.PI * 2);
        ctx.fillStyle = gift.color;
        ctx.fillRect(-8, -8, 16, 16);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-2, -8, 4, 16);
        ctx.fillRect(-8, -2, 16, 4);
        ctx.restore();
      }
    }

    // 11. Particles (trails, fireworks, confetti)
    for (const p of this.particles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      if (p.kind === 'confetti') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillRect(-p.size * 0.5, -p.size * 0.25, p.size, p.size * 0.5);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 12. Santa Sleigh + Reindeer + Copilot Avatar
    const sleighPos = this.getSleighScreenPos();
    this.drawSleigh(ctx, sleighPos.x, sleighPos.y);
  }

  private formatCanvasText(text: string): string {
    return this.currentGrade <= 2 ? text.toLocaleUpperCase('pt-BR') : text;
  }

  private drawHouse(ctx: CanvasRenderingContext2D, house: House2D, sx: number, groundY: number) {
    const hw = house.width;
    const hh = house.height;
    const baseY = groundY + 4;

    // Beacon beam if undelivered
    if (!house.delivered) {
      const beamColor = house.isChallengeHouse
        ? 'rgba(251, 191, 36, 0.22)'
        : 'rgba(56, 189, 248, 0.18)';
      const beamGrad = ctx.createLinearGradient(sx, baseY - hh - 160, sx, baseY - hh);
      beamGrad.addColorStop(0, 'rgba(255,255,255,0)');
      beamGrad.addColorStop(1, beamColor);
      ctx.fillStyle = beamGrad;
      ctx.fillRect(sx - 18, baseY - hh - 160, 36, 160);

      // Label above beacon
      ctx.save();
      ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = house.isChallengeHouse ? '#fde047' : '#7dd3fc';
      ctx.fillText(
        this.formatCanvasText(house.isChallengeHouse ? '★ Casa BNCC' : 'Presente'),
        sx,
        baseY - hh - 32,
      );
      ctx.restore();
    }

    // Walls
    ctx.fillStyle = house.wallColor;
    ctx.fillRect(sx - hw / 2, baseY - hh, hw, hh);

    // Warm lit windows
    ctx.fillStyle = house.delivered ? '#34d399' : '#fbbf24';
    ctx.fillRect(sx - hw / 2 + 10, baseY - hh + 12, 12, 12);
    ctx.fillRect(sx + hw / 2 - 22, baseY - hh + 12, 12, 12);

    // Roof
    ctx.fillStyle = house.roofColor;
    ctx.beginPath();
    ctx.moveTo(sx - hw / 2 - 7, baseY - hh);
    ctx.lineTo(sx, baseY - hh - 22);
    ctx.lineTo(sx + hw / 2 + 7, baseY - hh);
    ctx.closePath();
    ctx.fill();

    // Chimney
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(sx + hw * 0.16, baseY - hh - 24, 10, 16);

    if (house.delivered) {
      ctx.save();
      ctx.fillStyle = '#10b981';
      ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.formatCanvasText('✓ Entregue'), sx, baseY - hh - 30);
      ctx.restore();
    }
  }

  private drawPortal(ctx: CanvasRenderingContext2D, portal: Portal2D, sx: number, groundY: number) {
    const topY = this.viewHeight * 0.14;
    ctx.save();
    // Pillars
    ctx.fillStyle = portal.unlocked ? '#10b981' : '#f59e0b';
    ctx.fillRect(sx - 20, topY, 8, groundY - topY);
    ctx.fillRect(sx + 12, topY, 8, groundY - topY);

    // Arch top
    ctx.strokeStyle = portal.unlocked ? '#34d399' : '#fbbf24';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(sx, topY, 16, Math.PI, 0);
    ctx.stroke();

    // Energy barrier
    if (!portal.unlocked) {
      const grad = ctx.createLinearGradient(sx, topY, sx, groundY);
      grad.addColorStop(0, 'rgba(251, 191, 36, 0.35)');
      grad.addColorStop(0.5, 'rgba(244, 63, 94, 0.25)');
      grad.addColorStop(1, 'rgba(251, 191, 36, 0.35)');
      ctx.fillStyle = grad;
      ctx.fillRect(sx - 12, topY, 24, groundY - topY);
    }

    ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = portal.unlocked ? '#6ee7b7' : '#fde047';
    ctx.fillText(
      this.formatCanvasText(portal.unlocked ? '✓ Portal Aberto' : 'Portal BNCC'),
      sx,
      topY - 22,
    );
    ctx.restore();
  }

  private drawLandmark(ctx: CanvasRenderingContext2D, sx: number, groundY: number) {
    ctx.save();
    // Stylized celebratory landmark arch / monument
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(sx - 44, groundY - 96, 88, 96);
    ctx.fillStyle = this.currentMission.accentColor || '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(sx - 54, groundY - 96);
    ctx.lineTo(sx, groundY - 142);
    ctx.lineTo(sx + 54, groundY - 96);
    ctx.closePath();
    ctx.fill();

    // Glowing star crest
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(sx, groundY - 152, 9, 0, Math.PI * 2);
    ctx.fill();

    // Banner text
    ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fef08a';
    ctx.fillText(this.formatCanvasText(this.currentMission.landmarkName), sx, groundY - 170);
    ctx.restore();
  }

  private drawSleigh(ctx: CanvasRenderingContext2D, x: number, y: number) {
    const hullColor = getSleighItem(this.currentSleighConfig.hullId).primaryColor;
    const runnerColor = getSleighItem(this.currentSleighConfig.runnerId).primaryColor;
    const wingColor = getSleighItem(this.currentSleighConfig.wingId).primaryColor;
    const scale = this.mode === 'showcase' ? 1.55 : this.cameraMode === 'cockpit' ? 1.2 : 1.05;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.rotate(this.sleighTilt);

    // Reins to reindeer
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.75)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(22, -4);
    ctx.lineTo(64, -8 + Math.sin(this.elapsed * 9) * 3);
    ctx.stroke();

    // Lead Reindeer
    const deerY = -5 + Math.sin(this.elapsed * 9) * 3.5;
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.ellipse(72, deerY, 15, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(85, deerY - 7, 6.5, 0, Math.PI * 2);
    ctx.fill();
    // Red glowing nose
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(92, deerY - 7, 2.5, 0, Math.PI * 2);
    ctx.fill();
    // Antlers
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(84, deerY - 13);
    ctx.lineTo(80, deerY - 22);
    ctx.moveTo(86, deerY - 13);
    ctx.lineTo(90, deerY - 21);
    ctx.stroke();

    // Sleigh Runners
    ctx.strokeStyle = runnerColor;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-34, 16);
    ctx.lineTo(26, 16);
    ctx.quadraticCurveTo(38, 16, 40, 4);
    ctx.stroke();

    // Wing / Special Accent
    ctx.fillStyle = wingColor;
    ctx.beginPath();
    ctx.moveTo(-18, -2);
    ctx.lineTo(-42, -16);
    ctx.lineTo(-28, 4);
    ctx.closePath();
    ctx.fill();

    // Sleigh Hull
    ctx.fillStyle = hullColor;
    ctx.beginPath();
    ctx.moveTo(-34, 12);
    ctx.lineTo(-30, -10);
    ctx.quadraticCurveTo(-8, -2, 20, -6);
    ctx.quadraticCurveTo(34, -8, 30, 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Gift Sack
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.arc(-20, -10, 11, 0, Math.PI * 2);
    ctx.fill();

    // Copilot Avatar (uses student's skin tone & outfit color)
    ctx.fillStyle = this.currentAvatarConfig.outfitColor || '#0284c7';
    ctx.fillRect(-8, -16, 12, 12);
    ctx.fillStyle = this.currentAvatarConfig.skinTone || '#f1c27d';
    ctx.beginPath();
    ctx.arc(-2, -21, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(-8, -24);
    ctx.lineTo(-2, -33);
    ctx.lineTo(5, -24);
    ctx.closePath();
    ctx.fill();

    // Santa Claus
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(6, -18, 13, 14);
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(13, -23, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(15, -20, 4.5, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(7, -27);
    ctx.lineTo(13, -37);
    ctx.lineTo(19, -27);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  private tick = () => {
    if (this.disposed) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;

    this.stepSimulation(dt);
    this.render();

    this.frameId = requestAnimationFrame(this.tick);
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    const interactiveFocused = isInteractiveElementFocused();
    if (interactiveFocused) {
      const activeTag = document.activeElement?.tagName;
      if (
        activeTag === 'INPUT' ||
        activeTag === 'TEXTAREA' ||
        activeTag === 'SELECT' ||
        e.code === 'Space' ||
        e.code === 'Enter'
      ) {
        return;
      }
    }
    festiveAudio.unlock();
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      if (this.mode === 'flight' && !this.paused) {
        e.preventDefault();
      }
    }
    this.keys.add(e.code);
    if (e.code === 'Space' && this.mode === 'flight' && !this.paused && !interactiveFocused) {
      this.triggerGiftDrop();
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private handleResize = () => {
    if (this.disposed) return;
    const width = this.container.clientWidth || window.innerWidth || 1280;
    const height = this.container.clientHeight || window.innerHeight || 720;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.viewWidth = width;
    this.viewHeight = height;
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    if (this.ctx) {
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  };
}
