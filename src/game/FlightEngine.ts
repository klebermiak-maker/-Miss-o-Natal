import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { getSleighItem } from '../data/customization';
import { pickMissionKnowledgeCollectibles } from '../data/knowledgeCollectibles';
import type {
  AvatarConfig,
  CameraMode,
  FlightHUDState,
  GradeLevel,
  KnowledgeCollectibleFact,
  MissionCity,
  SleighConfig,
  WeatherCondition,
} from '../types/game';
import { festiveAudio } from './audio';
import {
  createGiftParcel,
  createKnowledgeCollectible,
  createLandmarkModel,
  createMatoGrossoHouse,
  createObstacleModel,
  createPortalGate,
  createSleighRig,
  type HouseEntity,
  type KnowledgeCollectibleEntity,
  type ObstacleEntity,
  type PortalEntity,
  type SleighRig,
} from './models';
import {
  createCollectibleGlyphTexture,
  createContactShadowTexture,
  createDustMoteTexture,
  createGroundNormalTexture,
  createGroundTexture,
  createRoadNormalTexture,
  createRoadTexture,
  createSkyGradientTexture,
  createSmokePuffTexture,
  createSnowCrystalTexture,
  createSparkleTexture,
  createWoodNormalTexture,
  createWoodTexture,
} from './textures';

import {
  isInteractiveElementFocused,
  type FlightEngineCallbacks,
  type FlightEngineController,
  type VirtualInputState,
} from './flightEngineTypes';

export type { FlightEngineCallbacks, FlightEngineController, VirtualInputState };

interface FlyingGift {
  mesh: THREE.Group;
  start: THREE.Vector3;
  target: THREE.Vector3;
  progress: number;
  house: HouseEntity;
}

// Pre-allocated scratch math helpers for zero-GC per-frame updates
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _vecC = new THREE.Vector3();
const _camTargetPos = new THREE.Vector3();
const _camLookAt = new THREE.Vector3();
const _camUp = new THREE.Vector3(0, 1, 0);
const _runnerLocalL = new THREE.Vector3(-0.92, 0.08, 1.45);
const _runnerLocalR = new THREE.Vector3(0.92, 0.08, 1.45);
const _runnerWorldL = new THREE.Vector3();
const _runnerWorldR = new THREE.Vector3();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');
const _quat = new THREE.Quaternion();
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();
const _colorA = new THREE.Color();
const _dustBiomeColor = new THREE.Color(0xc89a74);
const _dustTurboColor = new THREE.Color(0xfbbf24);
const _snowTurnColor = new THREE.Color(0xf8fafc);
const _snowTurboColor = new THREE.Color(0xbae6fd);
const _targetFogColor = new THREE.Color();
const _cloudyFogTint = new THREE.Color(0x475569);
const _snowFogTint = new THREE.Color(0x6b87a8);
const _clearParticleColor = new THREE.Color(0xfff4c2);
const _cloudyParticleColor = new THREE.Color(0xcbd5e1);
const _snowParticleColor = new THREE.Color(0xf8fafc);
const _skyClearTint = new THREE.Color(0xffffff);
const _skyCloudyTint = new THREE.Color(0x8899ad);
const _skySnowTint = new THREE.Color(0xb8cde0);

const TRAIL_COUNT = 140;
const TURN_SNOW_COUNT = 220;
const DUST_COUNT = 180;
const SNOW_COUNT = 460;
const WEATHER_CLOUD_COUNT = 26;
const CONFETTI_COUNT = 260;
const FIREWORK_PARTICLE_COUNT = 540;
const FIREWORK_ROCKET_COUNT = 6;
const CELEBRATION_MODAL_DELAY_SEC = 2.3;
const QUESTION_INTERVAL_MS = 4 * 60 * 1000; // 4-minute interval between questions

const CELEBRATION_PALETTE = [
  new THREE.Color(0xfacc15), // Gold
  new THREE.Color(0x10b981), // Pantanal Emerald
  new THREE.Color(0xef4444), // Christmas Crimson
  new THREE.Color(0x38bdf8), // Sky Blue
  new THREE.Color(0xfde047), // Ipê Yellow
  new THREE.Color(0xf472b6), // Orchid Magenta
  new THREE.Color(0xfffbeb), // Starlight Warm White
];

interface WeatherCloudSpec {
  ox: number;
  oy: number;
  oz: number;
  sx: number;
  sy: number;
  sz: number;
  speed: number;
}

const WEATHER_LABEL: Record<WeatherCondition, string> = {
  clear: 'Céu claro',
  cloudy: 'Nublado',
  light_snow: 'Leve neve',
};

const WEATHER_BY_CITY: Record<string, [WeatherCondition, WeatherCondition, WeatherCondition]> = {
  itauba: ['clear', 'cloudy', 'light_snow'],
  sinop: ['clear', 'light_snow', 'cloudy'],
  sorriso: ['cloudy', 'light_snow', 'clear'],
  nobres: ['cloudy', 'clear', 'light_snow'],
  chapada: ['clear', 'cloudy', 'light_snow'],
  cuiaba: ['cloudy', 'light_snow', 'clear'],
};

export class FlightEngine implements FlightEngineController {
  public readonly renderMode = '3d' as const;
  private container: HTMLElement;
  private callbacks: FlightEngineCallbacks;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private envRT: THREE.WebGLRenderTarget;

  private keyLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private rimLight: THREE.DirectionalLight;
  private skyDome: THREE.Mesh;

  private woodTex: THREE.CanvasTexture;
  private woodNormalTex: THREE.CanvasTexture;
  private roadTex: THREE.CanvasTexture;
  private roadNormalTex: THREE.CanvasTexture;
  private groundNormalTex: THREE.CanvasTexture;
  private contactShadowTex: THREE.CanvasTexture;
  private sparkleTex: THREE.CanvasTexture;
  private smokePuffTex: THREE.CanvasTexture;
  private snowCrystalTex: THREE.CanvasTexture;
  private dustMoteTex: THREE.CanvasTexture;
  private groundTex: THREE.CanvasTexture | null = null;
  private skyTex: THREE.CanvasTexture | null = null;

  private worldGroup = new THREE.Group();
  private sleighRig: SleighRig | null = null;
  private currentSleighConfig: SleighConfig;
  private currentAvatarConfig: AvatarConfig;
  private currentMission: MissionCity;

  private houses: HouseEntity[] = [];
  private obstacles: ObstacleEntity[] = [];
  private portals: PortalEntity[] = [];
  private collectibles: KnowledgeCollectibleEntity[] = [];
  private collectibleTextures: THREE.CanvasTexture[] = [];
  private flyingGifts: FlyingGift[] = [];
  private riverMaterial: THREE.MeshPhysicalMaterial | null = null;
  private landmarkZ = -480;
  private currentGrade: GradeLevel = 1;
  private knowledgeCollected = 0;

  // Particle systems (dual-runner trail + banking snow spray + Cerrado dust/turbo wake + ambient snow + chimney smoke + clouds)
  private trailPoints: THREE.Points;
  private trailPositions: Float32Array;
  private trailVelocities: Float32Array;
  private trailCursor = 0;
  private turnSnowPoints: THREE.Points;
  private turnSnowPositions: Float32Array;
  private turnSnowVelocities: Float32Array;
  private turnSnowColors: Float32Array;
  private turnSnowAges: Float32Array;
  private turnSnowLives: Float32Array;
  private turnSnowMix: Float32Array;
  private turnSnowCursor = 0;
  private dustPoints: THREE.Points;
  private dustPositions: Float32Array;
  private dustVelocities: Float32Array;
  private dustColors: Float32Array;
  private dustAges: Float32Array;
  private dustLives: Float32Array;
  private dustMix: Float32Array;
  private dustCursor = 0;
  private snowPoints: THREE.Points;
  private snowPositions: Float32Array;
  private smokePoints: THREE.Points;
  private smokePositions: Float32Array;
  private smokeAges: Float32Array;
  private weatherClouds: THREE.InstancedMesh;
  private weatherCloudMat: THREE.MeshStandardMaterial;
  private weatherCloudSpecs: WeatherCloudSpec[] = [];

  // Mission-complete 3D celebration effects (instanced tumbling confetti + 3D spherical fireworks)
  private confettiMesh: THREE.InstancedMesh;
  private confettiPos: Float32Array;
  private confettiVel: Float32Array;
  private confettiRot: Float32Array;
  private confettiSpin: Float32Array;
  private confettiPhase: Float32Array;
  private confettiScale: Float32Array;
  private fireworkPoints: THREE.Points;
  private fireworkPos: Float32Array;
  private fireworkVel: Float32Array;
  private fireworkColors: Float32Array;
  private fireworkBaseR: Float32Array;
  private fireworkBaseG: Float32Array;
  private fireworkBaseB: Float32Array;
  private fireworkAges: Float32Array;
  private fireworkLives: Float32Array;
  private fireworkCursor = 0;
  private rocketPos: Float32Array;
  private rocketVel: Float32Array;
  private rocketTargetY: Float32Array;
  private rocketColorIdx: Uint8Array;
  private rocketActive: Uint8Array;
  private celebrationActive = false;
  private celebrationElapsed = 0;
  private celebrationModalNotified = false;
  private fireworkLaunchCooldown = 0;
  private fireworkAudioBurstCount = 0;

  private baseFogColor = new THREE.Color(0x1b2b4a);
  private currentWeather: WeatherCondition = 'clear';
  private weatherFallSpeed = 1.6;
  private weatherWindX = 0.3;

  // Flight kinematics
  private mode: 'showcase' | 'flight' = 'showcase';
  private paused = false;
  private cameraMode: CameraMode = 'chase';
  private sleighPos = new THREE.Vector3(0, 11, 0);
  private targetX = 0;
  private targetY = 11;
  private baseSpeedMultiplier = 1.0;
  private currentSpeed = 24;
  private rollAngle = 0;
  private pitchAngle = 0;
  private yawAngle = 0;
  private cameraBankAngle = 0;
  private turnIntensity = 0;
  private boostBlend = 0;
  private lateralVelocity = 0;
  private invulnTimer = 0;
  private wobbleTimer = 0;
  private shieldHealth = 100;
  private sleighEnergy = 100;
  private pendingEnergyDrain = 0;
  private isDrainingEnergy = false;
  private isBoosting = false;
  private presentsDelivered = 0;
  private portalsUnlocked = 0;
  private comboCount = 0;
  private missionFinishedTriggered = false;
  private showcaseAngle = 0.55;
  private nextQuestionAllowedAt = 0;

  // Input state
  private keys = new Set<string>();
  private virtualInput = { left: false, right: false, up: false, down: false, boost: false };

  // Loop & timing
  private frameId = 0;
  private disposed = false;
  private lastTime = performance.now();
  private elapsed = 0;
  private hudEmitAccum = 0;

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

    this.isSoftwareGl = FlightEngine.detectSoftwareGl();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    const aspect = (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(58, aspect, 0.25, 650);

    // Mandatory studio environment reflections (RoomEnvironment)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    pmrem.dispose();

    // Warm key light + cool sky/ground HemisphereLight + rim light
    this.hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x3b2f2f, 0.85);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xffe4b5, 2.1);
    this.keyLight.position.set(28, 48, 22);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 4;
    this.keyLight.shadow.camera.far = 140;
    const d = 36;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);
    this.scene.add(this.keyLight.target);

    this.rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.75);
    this.rimLight.position.set(-22, 18, -32);
    this.scene.add(this.rimLight);

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.woodTex = createWoodTexture(maxAniso);
    this.woodNormalTex = createWoodNormalTexture(maxAniso);
    this.roadTex = createRoadTexture(maxAniso);
    this.roadNormalTex = createRoadNormalTexture(maxAniso);
    this.groundNormalTex = createGroundNormalTexture(maxAniso);
    this.contactShadowTex = createContactShadowTexture();
    this.sparkleTex = createSparkleTexture();
    this.smokePuffTex = createSmokePuffTexture();
    this.snowCrystalTex = createSnowCrystalTexture();
    this.dustMoteTex = createDustMoteTexture();

    // Sky Dome
    this.skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(480, 32, 20),
      new THREE.MeshBasicMaterial({ side: THREE.BackSide, depthWrite: false, fog: false }),
    );
    this.scene.add(this.skyDome);

    this.scene.add(this.worldGroup);

    // Dual-runner magical sparkle trail particle system
    this.trailPositions = new Float32Array(TRAIL_COUNT * 3);
    this.trailVelocities = new Float32Array(TRAIL_COUNT * 3);
    for (let i = 0; i < TRAIL_COUNT; i++) {
      this.trailPositions[i * 3 + 1] = -200;
    }
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(this.trailPositions, 3));
    const trailMat = new THREE.PointsMaterial({
      size: 1.15,
      map: this.sparkleTex,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      color: new THREE.Color(getSleighItem(initialSleigh.trailId).primaryColor),
    });
    this.trailPoints = new THREE.Points(trailGeo, trailMat);
    this.trailPoints.frustumCulled = false;
    this.scene.add(this.trailPoints);

    // Sharp-turn snow spray & turbo frost vortex particles (per-vertex fade colors)
    this.turnSnowPositions = new Float32Array(TURN_SNOW_COUNT * 3);
    this.turnSnowVelocities = new Float32Array(TURN_SNOW_COUNT * 3);
    this.turnSnowColors = new Float32Array(TURN_SNOW_COUNT * 3);
    this.turnSnowAges = new Float32Array(TURN_SNOW_COUNT);
    this.turnSnowLives = new Float32Array(TURN_SNOW_COUNT);
    this.turnSnowMix = new Float32Array(TURN_SNOW_COUNT);
    for (let i = 0; i < TURN_SNOW_COUNT; i++) {
      this.turnSnowPositions[i * 3 + 1] = -200;
      this.turnSnowAges[i] = 1;
      this.turnSnowLives[i] = 1;
    }
    const turnSnowGeo = new THREE.BufferGeometry();
    turnSnowGeo.setAttribute('position', new THREE.BufferAttribute(this.turnSnowPositions, 3));
    turnSnowGeo.setAttribute('color', new THREE.BufferAttribute(this.turnSnowColors, 3));
    const turnSnowMat = new THREE.PointsMaterial({
      size: 1.35,
      map: this.snowCrystalTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.turnSnowPoints = new THREE.Points(turnSnowGeo, turnSnowMat);
    this.turnSnowPoints.frustumCulled = false;
    this.scene.add(this.turnSnowPoints);

    // Sharp-turn Cerrado dust swirls & turbo slipstream plumes
    this.dustPositions = new Float32Array(DUST_COUNT * 3);
    this.dustVelocities = new Float32Array(DUST_COUNT * 3);
    this.dustColors = new Float32Array(DUST_COUNT * 3);
    this.dustAges = new Float32Array(DUST_COUNT);
    this.dustLives = new Float32Array(DUST_COUNT);
    this.dustMix = new Float32Array(DUST_COUNT);
    for (let i = 0; i < DUST_COUNT; i++) {
      this.dustPositions[i * 3 + 1] = -200;
      this.dustAges[i] = 1;
      this.dustLives[i] = 1;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(this.dustPositions, 3));
    dustGeo.setAttribute('color', new THREE.BufferAttribute(this.dustColors, 3));
    const dustMat = new THREE.PointsMaterial({
      size: 2.35,
      map: this.dustMoteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    });
    this.dustPoints = new THREE.Points(dustGeo, dustMat);
    this.dustPoints.frustumCulled = false;
    this.scene.add(this.dustPoints);

    // Ambient night fireflies / dynamic festive snowfall
    this.snowPositions = new Float32Array(SNOW_COUNT * 3);
    for (let i = 0; i < SNOW_COUNT; i++) {
      this.snowPositions[i * 3] = (Math.random() - 0.5) * 96;
      this.snowPositions[i * 3 + 1] = 1.5 + Math.random() * 34;
      this.snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 120;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(this.snowPositions, 3));
    const snowMat = new THREE.PointsMaterial({
      size: 0.55,
      map: this.sparkleTex,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      color: 0xfff4c2,
    });
    this.snowPoints = new THREE.Points(snowGeo, snowMat);
    this.snowPoints.frustumCulled = false;
    this.scene.add(this.snowPoints);

    // Subtle rising warm chimney smoke wisps from Mato Grosso Christmas houses
    const smokeCount = 60;
    this.smokePositions = new Float32Array(smokeCount * 3);
    this.smokeAges = new Float32Array(smokeCount);
    for (let i = 0; i < smokeCount; i++) {
      this.smokeAges[i] = Math.random();
      this.smokePositions[i * 3 + 1] = -100;
    }
    const smokeGeo = new THREE.BufferGeometry();
    smokeGeo.setAttribute('position', new THREE.BufferAttribute(this.smokePositions, 3));
    const smokeMat = new THREE.PointsMaterial({
      size: 2.6,
      map: this.smokePuffTex,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      color: 0xe2e8f0,
    });
    this.smokePoints = new THREE.Points(smokeGeo, smokeMat);
    this.smokePoints.frustumCulled = false;
    this.scene.add(this.smokePoints);

    // Overhead dynamic weather cloud canopy (single InstancedMesh draw call)
    const cloudGeo = new THREE.IcosahedronGeometry(1, 1);
    this.weatherCloudMat = new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      roughness: 0.96,
      metalness: 0.0,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.weatherClouds = new THREE.InstancedMesh(cloudGeo, this.weatherCloudMat, WEATHER_CLOUD_COUNT);
    this.weatherClouds.frustumCulled = false;
    for (let i = 0; i < WEATHER_CLOUD_COUNT; i++) {
      const spec: WeatherCloudSpec = {
        ox: (Math.random() - 0.5) * 110,
        oy: 19 + Math.random() * 14,
        oz: -115 + (i / WEATHER_CLOUD_COUNT) * 140 + (Math.random() - 0.5) * 10,
        sx: 7 + Math.random() * 9,
        sy: 2.2 + Math.random() * 2.2,
        sz: 6 + Math.random() * 8,
        speed: 0.9 + Math.random() * 1.4,
      };
      this.weatherCloudSpecs.push(spec);
      _dummy.position.set(spec.ox, spec.oy, spec.oz);
      _dummy.scale.set(spec.sx, spec.sy, spec.sz);
      _dummy.rotation.set(0, (i * 0.7) % Math.PI, 0);
      _dummy.updateMatrix();
      this.weatherClouds.setMatrixAt(i, _dummy.matrix);
    }
    this.weatherClouds.instanceMatrix.needsUpdate = true;
    this.scene.add(this.weatherClouds);

    // 3D Instanced Tumbling Confetti Ribbons (single draw call, catches studio/key lighting)
    const confettiGeo = new THREE.PlaneGeometry(0.38, 0.18);
    const confettiMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.26,
      metalness: 0.36,
      side: THREE.DoubleSide,
    });
    this.confettiMesh = new THREE.InstancedMesh(confettiGeo, confettiMat, CONFETTI_COUNT);
    this.confettiMesh.frustumCulled = false;
    this.confettiMesh.visible = false;
    this.confettiPos = new Float32Array(CONFETTI_COUNT * 3);
    this.confettiVel = new Float32Array(CONFETTI_COUNT * 3);
    this.confettiRot = new Float32Array(CONFETTI_COUNT * 3);
    this.confettiSpin = new Float32Array(CONFETTI_COUNT * 3);
    this.confettiPhase = new Float32Array(CONFETTI_COUNT);
    this.confettiScale = new Float32Array(CONFETTI_COUNT);
    for (let i = 0; i < CONFETTI_COUNT; i++) {
      this.confettiMesh.setColorAt(i, CELEBRATION_PALETTE[i % CELEBRATION_PALETTE.length]);
      this.confettiScale[i] = 0.78 + Math.random() * 0.58;
      this.confettiPhase[i] = Math.random() * Math.PI * 2;
      _dummy.position.set(0, -200, 0);
      _dummy.scale.setScalar(0.001);
      _dummy.updateMatrix();
      this.confettiMesh.setMatrixAt(i, _dummy.matrix);
    }
    if (this.confettiMesh.instanceColor) this.confettiMesh.instanceColor.needsUpdate = true;
    this.confettiMesh.instanceMatrix.needsUpdate = true;
    this.scene.add(this.confettiMesh);

    // 3D Multi-Burst Fireworks Particle System (ascending rockets + spherical star shells)
    this.fireworkPos = new Float32Array(FIREWORK_PARTICLE_COUNT * 3);
    this.fireworkVel = new Float32Array(FIREWORK_PARTICLE_COUNT * 3);
    this.fireworkColors = new Float32Array(FIREWORK_PARTICLE_COUNT * 3);
    this.fireworkBaseR = new Float32Array(FIREWORK_PARTICLE_COUNT);
    this.fireworkBaseG = new Float32Array(FIREWORK_PARTICLE_COUNT);
    this.fireworkBaseB = new Float32Array(FIREWORK_PARTICLE_COUNT);
    this.fireworkAges = new Float32Array(FIREWORK_PARTICLE_COUNT);
    this.fireworkLives = new Float32Array(FIREWORK_PARTICLE_COUNT);
    for (let i = 0; i < FIREWORK_PARTICLE_COUNT; i++) {
      this.fireworkPos[i * 3 + 1] = -200;
      this.fireworkAges[i] = 1;
      this.fireworkLives[i] = 1;
    }
    const fireworkGeo = new THREE.BufferGeometry();
    fireworkGeo.setAttribute('position', new THREE.BufferAttribute(this.fireworkPos, 3));
    fireworkGeo.setAttribute('color', new THREE.BufferAttribute(this.fireworkColors, 3));
    const fireworkMat = new THREE.PointsMaterial({
      size: 1.7,
      map: this.sparkleTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.fireworkPoints = new THREE.Points(fireworkGeo, fireworkMat);
    this.fireworkPoints.frustumCulled = false;
    this.fireworkPoints.visible = false;
    this.scene.add(this.fireworkPoints);

    this.rocketPos = new Float32Array(FIREWORK_ROCKET_COUNT * 3);
    this.rocketVel = new Float32Array(FIREWORK_ROCKET_COUNT * 3);
    this.rocketTargetY = new Float32Array(FIREWORK_ROCKET_COUNT);
    this.rocketColorIdx = new Uint8Array(FIREWORK_ROCKET_COUNT);
    this.rocketActive = new Uint8Array(FIREWORK_ROCKET_COUNT);

    this.rebuildSleigh();
    this.loadMission(initialMission, 'showcase');

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);

    this.lastTime = performance.now();
    this.tick();
  }

  private static detectSoftwareGl(): boolean {
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return true;
    }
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

  public setVirtualInput(patch: Partial<typeof this.virtualInput>) {
    festiveAudio.unlock();
    Object.assign(this.virtualInput, patch);
  }

  public updateCustomization(sleigh: SleighConfig, avatar: AvatarConfig) {
    this.currentSleighConfig = sleigh;
    this.currentAvatarConfig = avatar;
    this.rebuildSleigh();
    const trailItem = getSleighItem(sleigh.trailId);
    (this.trailPoints.material as THREE.PointsMaterial).color.set(trailItem.primaryColor);
  }

  private rebuildSleigh() {
    if (this.sleighRig) {
      this.scene.remove(this.sleighRig.group);
      this.sleighRig.dispose();
    }
    this.sleighRig = createSleighRig(
      this.currentSleighConfig,
      this.currentAvatarConfig,
      this.woodTex,
      this.woodNormalTex,
    );
    this.sleighRig.group.position.copy(this.sleighPos);
    this.scene.add(this.sleighRig.group);
  }

  public setGrade(grade: GradeLevel) {
    this.currentGrade = grade;
  }

  public setBaseSpeedMultiplier(multiplier: number) {
    this.baseSpeedMultiplier = THREE.MathUtils.clamp(multiplier, 0.5, 1.2);
    this.emitHud();
  }

  public loadMission(
    mission: MissionCity,
    targetMode: 'showcase' | 'flight' = 'flight',
    grade?: GradeLevel,
  ) {
    if (grade !== undefined) {
      this.currentGrade = grade;
    }
    this.currentMission = mission;
    this.mode = targetMode;
    this.paused = false;
    festiveAudio.setCitySoundtrack(mission.id);
    if (targetMode === 'flight') {
      festiveAudio.unlock();
    } else {
      festiveAudio.stopFlightAmbience();
    }
    this.missionFinishedTriggered = false;
    this.presentsDelivered = 0;
    this.portalsUnlocked = 0;
    this.knowledgeCollected = 0;
    this.comboCount = 0;
    this.shieldHealth = 100;
    this.sleighEnergy = 100;
    this.pendingEnergyDrain = 0;
    this.isDrainingEnergy = false;
    this.isBoosting = false;
    this.invulnTimer = 0;
    this.wobbleTimer = 0;
    this.sleighPos.set(0, 11.5, 0);
    this.targetX = 0;
    this.targetY = 11.5;
    this.currentSpeed = (24 + mission.index * 1.4) * this.baseSpeedMultiplier;
    this.rollAngle = 0;
    this.pitchAngle = 0;
    this.yawAngle = 0;
    this.cameraBankAngle = 0;
    this.turnIntensity = 0;
    this.boostBlend = 0;
    this.lateralVelocity = 0;
    this.camera.up.set(0, 1, 0);
    this.stopCelebration();
    this.resetFlightParticles();

    // Adapt regional Cerrado / Amazonia dust tint smoothly from city ground palette
    _dustBiomeColor.set(mission.groundColor).lerp(_color.setHex(0xd6a77a), 0.62);

    // Clear previous world objects
    this.clearWorld();

    // Update sky & horizon-matched fog (base color preserved for dynamic weather blending)
    this.baseFogColor.set(mission.fogColor);
    const segments = WEATHER_BY_CITY[mission.id] || ['clear', 'cloudy', 'light_snow'];
    this.currentWeather = targetMode === 'flight' ? segments[0] : 'clear';
    this.scene.background = this.baseFogColor.clone();
    this.scene.fog = new THREE.FogExp2(mission.fogColor, 0.0042);

    if (this.skyTex) this.skyTex.dispose();
    this.skyTex = createSkyGradientTexture(mission.skyTopColor, mission.skyHorizonColor);
    const skyMat = this.skyDome.material as THREE.MeshBasicMaterial;
    skyMat.map = this.skyTex;
    skyMat.color.copy(_skyClearTint);
    skyMat.needsUpdate = true;

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    if (this.groundTex) this.groundTex.dispose();
    this.groundTex = createGroundTexture(mission.groundColor, maxAniso);

    const routeLen = mission.routeLength;
    this.landmarkZ = -routeLen + 45;

    // Sculpted 3D Mato Grosso ground terrain (flat highway corridor + undulating Cerrado / Chapada flanks)
    const groundWidth = 520;
    const groundLength = routeLen + 460;
    const groundCenterZ = -routeLen / 2 - 40;
    const groundGeo = new THREE.PlaneGeometry(groundWidth, groundLength, 44, 96);
    groundGeo.rotateX(-Math.PI / 2);
    const gPos = groundGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < gPos.count; i++) {
      const vx = gPos.getX(i);
      const vz = gPos.getZ(i) + groundCenterZ;
      const h = this.sampleTerrainHeight(vx, vz, mission);
      gPos.setY(i, h);
    }
    groundGeo.computeVertexNormals();

    const groundMat = new THREE.MeshStandardMaterial({
      map: this.groundTex,
      normalMap: this.groundNormalTex,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.92,
      metalness: 0.03,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.position.set(0, 0, groundCenterZ);
    groundMesh.receiveShadow = true;
    this.worldGroup.add(groundMesh);

    // BR-163 illuminated Mato Grosso highway ribbon offset by +0.05 on Y with asphalt normal map
    const roadMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(14, routeLen + 360),
      new THREE.MeshStandardMaterial({
        map: this.roadTex,
        normalMap: this.roadNormalTex,
        normalScale: new THREE.Vector2(0.55, 0.55),
        roughness: 0.72,
        metalness: 0.08,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    );
    roadMesh.rotation.x = -Math.PI / 2;
    roadMesh.position.set(0, 0.05, -routeLen / 2 - 20);
    roadMesh.receiveShadow = true;
    this.worldGroup.add(roadMesh);

    // Illuminated BR-163 highway lampposts lining both shoulders
    this.populateHighwayLampposts(routeLen);

    // Shimmering regional river / lagoon crossing beneath BR-163 bridge span
    this.populateRiverCrossing(mission, routeLen);

    // Regional InstancedMesh Flora (Cerrado trees, Ipês-Amarelos, Castanheiras) grounded on sculpted terrain
    this.populateRegionalFlora(mission, routeLen);

    // Distant horizon hills/mesas for natural outdoor perimeter
    this.populateHorizonHills(mission, routeLen);

    // Build Mato Grosso Christmas Houses along the corridor (higher challenge density, shuffled placement)
    const houseCount = mission.requiredDeliveries + 4;
    const spacing = (routeLen - 110) / houseCount;
    const challengeFlags: boolean[] = Array.from({ length: houseCount }, (_, idx) => idx < Math.ceil(houseCount * 0.75));
    // Fisher-Yates shuffle so challenge houses appear in varied order each mission
    for (let i = challengeFlags.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = challengeFlags[i];
      challengeFlags[i] = challengeFlags[j];
      challengeFlags[j] = tmp;
    }

    for (let i = 0; i < houseCount; i++) {
      const z = -56 - i * spacing;
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (11.2 + ((i + Math.floor(Math.random() * 2)) % 3) * 2.1);
      const isChallengeHouse = challengeFlags[i];
      const label = `Casa ${i + 1} · ${mission.name}`;
      const house = createMatoGrossoHouse(`house_${mission.id}_${i}`, label, isChallengeHouse, this.contactShadowTex);
      house.position.set(x, 0, z);
      house.group.position.copy(house.position);
      house.group.rotation.y = side > 0 ? -Math.PI * 0.45 : Math.PI * 0.45;
      this.worldGroup.add(house.group);
      this.houses.push(house);
    }

    // Build 3 Ortografia & Gramática Unlock Portals along the mission
    const portalPositions = [
      -Math.round(routeLen * 0.26),
      -Math.round(routeLen * 0.54),
      -Math.round(routeLen * 0.8),
    ];
    const portalTitles = [
      `Portal de Ortografia · ${mission.name}`,
      `Portal de Gramática · Rota BR-163`,
      `Portal Mágico · Rumo ao Marco Histórico`,
    ];
    portalPositions.forEach((pz, idx) => {
      const portal = createPortalGate(
        `portal_${mission.id}_${idx}`,
        portalTitles[idx] || `Portal Mágico · ${mission.name}`,
        pz,
      );
      this.worldGroup.add(portal.group);
      this.portals.push(portal);
    });

    // Build Obstacles tailored to the city's biome
    const variantMap: Record<MissionCity['id'], Array<'balloon' | 'cloud' | 'drone' | 'rock'>> = {
      itauba: ['balloon', 'cloud'],
      sinop: ['drone', 'balloon'],
      sorriso: ['drone', 'cloud'],
      nobres: ['rock', 'cloud'],
      chapada: ['rock', 'cloud'],
      cuiaba: ['balloon', 'drone'],
    };
    const variants = variantMap[mission.id] || ['balloon', 'cloud'];
    const obstacleCount = 7 + mission.index * 2;
    for (let i = 0; i < obstacleCount; i++) {
      const z = -48 - (i / obstacleCount) * (routeLen - 110);
      // Avoid spawning right inside a portal gate
      if (portalPositions.some((pz) => Math.abs(z - pz) < 22)) continue;
      const obs = createObstacleModel(`obs_${mission.id}_${i}`, variants[i % variants.length]);
      obs.baseX = ((i % 5) - 2) * 6.5;
      obs.baseY = 8.5 + (i % 3) * 3.8;
      obs.position.set(obs.baseX, obs.baseY, z);
      obs.group.position.copy(obs.position);
      this.worldGroup.add(obs.group);
      this.obstacles.push(obs);
    }

    // Build floating Knowledge Collectibles (golden letters & magical numbers) along the flight corridor
    const collectibleFacts = pickMissionKnowledgeCollectibles(10, this.currentGrade);
    const laneX = [0, -7.2, 6.4, -4.6, 8.2, -8.4, 4.2, -6.2, 7.2, 0];
    const laneY = [11.2, 13.4, 9.6, 14.4, 10.6, 12.8, 9.4, 13.8, 11.4, 12.2];
    const spanZ = Math.max(120, routeLen - 135);

    collectibleFacts.forEach((fact, idx) => {
      let z = -38 - (idx / Math.max(1, collectibleFacts.length - 1)) * spanZ;
      if (portalPositions.some((pz) => Math.abs(z - pz) < 12)) {
        z -= 15;
      }
      const x = laneX[idx % laneX.length];
      const baseY = laneY[idx % laneY.length];
      const glyphTex = createCollectibleGlyphTexture(fact.symbol, fact.kind, maxAniso);
      this.collectibleTextures.push(glyphTex);

      const entity = createKnowledgeCollectible(`kc_${mission.id}_${idx}`, fact, glyphTex);
      entity.baseY = baseY;
      entity.position.set(x, baseY, z);
      entity.group.position.copy(entity.position);
      this.worldGroup.add(entity.group);
      this.collectibles.push(entity);
    });

    // Place the Iconic Mato Grosso Historical Landmark at the end of the route
    const landmark = createLandmarkModel(mission.landmarkType);
    landmark.position.set(0, 0, this.landmarkZ);
    this.worldGroup.add(landmark);

    // Reset sparkle trail behind sleigh
    for (let i = 0; i < TRAIL_COUNT; i++) {
      this.trailPositions[i * 3] = 0;
      this.trailPositions[i * 3 + 1] = this.sleighPos.y;
      this.trailPositions[i * 3 + 2] = i * 0.25;
    }
    this.trailPoints.geometry.attributes.position.needsUpdate = true;

    this.emitHud();
  }

  /**
   * Computes smooth sculpted Mato Grosso terrain elevation outside the flat BR-163 corridor.
   */
  private sampleTerrainHeight(x: number, z: number, mission: MissionCity): number {
    const absX = Math.abs(x);
    if (absX <= 18) return 0;

    // Smooth cubic ramp from corridor edge (18m) into flanking topography
    const blend = Math.min(1, (absX - 18) / 34);
    const smoothBlend = blend * blend * (3 - 2 * blend);

    // Gentle valley depression near the river crossing at ~42% of route
    const riverZ = -mission.routeLength * 0.42;
    const riverDist = Math.abs(z - riverZ);
    const riverCut = riverDist < 28 ? Math.cos((riverDist / 28) * (Math.PI / 2)) * 2.2 : 0;

    const waveA = Math.sin(x * 0.032 + z * 0.018) * 3.8;
    const waveB = Math.cos(x * 0.065 - z * 0.031) * 2.1;
    const isChapada = mission.id === 'chapada';
    const isNobres = mission.id === 'nobres';

    const ridgeAmp = isChapada ? 2.4 : isNobres ? 1.55 : 1.05;
    let rawHeight = (3.4 + waveA + waveB) * ridgeAmp;

    // Flat-topped red sandstone mesa terraces in Chapada dos Guimarães
    if (isChapada && rawHeight > 9.5) {
      rawHeight = 9.5 + (rawHeight - 9.5) * 0.22;
    }

    return Math.max(-0.4, (rawHeight - riverCut) * smoothBlend);
  }

  private populateHighwayLampposts(routeLen: number) {
    const step = 36;
    const pairs = Math.floor((routeLen + 40) / step);
    const total = pairs * 2;
    if (total <= 0) return;

    const poleGeo = new THREE.CylinderGeometry(0.11, 0.16, 6.8, 6);
    const poleMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.45,
      metalness: 0.78,
    });
    const armGeo = new THREE.BoxGeometry(1.7, 0.12, 0.12);
    const bulbGeo = new THREE.SphereGeometry(0.24, 8, 8);
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xf59e0b,
      emissiveIntensity: 2.8,
      roughness: 0.15,
    });
    const glowPoolGeo = new THREE.CircleGeometry(3.8, 12);
    glowPoolGeo.rotateX(-Math.PI / 2);
    const glowPoolMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.11,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const poles = new THREE.InstancedMesh(poleGeo, poleMat, total);
    const arms = new THREE.InstancedMesh(armGeo, poleMat, total);
    const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, total);
    const pools = new THREE.InstancedMesh(glowPoolGeo, glowPoolMat, total);

    let idx = 0;
    for (let i = 0; i < pairs; i++) {
      const z = -18 - i * step;
      for (const side of [-1, 1]) {
        const px = side * 8.1;
        _dummy.position.set(px, 3.4, z);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        poles.setMatrixAt(idx, _dummy.matrix);

        _dummy.position.set(px - side * 0.75, 6.72, z);
        _dummy.updateMatrix();
        arms.setMatrixAt(idx, _dummy.matrix);

        _dummy.position.set(px - side * 1.48, 6.52, z);
        _dummy.updateMatrix();
        bulbs.setMatrixAt(idx, _dummy.matrix);

        _dummy.position.set(px - side * 1.6, 0.08, z);
        _dummy.updateMatrix();
        pools.setMatrixAt(idx, _dummy.matrix);
        idx++;
      }
    }

    poles.instanceMatrix.needsUpdate = true;
    arms.instanceMatrix.needsUpdate = true;
    bulbs.instanceMatrix.needsUpdate = true;
    pools.instanceMatrix.needsUpdate = true;
    poles.frustumCulled = false;
    arms.frustumCulled = false;
    bulbs.frustumCulled = false;
    pools.frustumCulled = false;

    this.worldGroup.add(poles, arms, bulbs, pools);
  }

  private populateRiverCrossing(mission: MissionCity, routeLen: number) {
    const riverZ = -routeLen * 0.42;
    const isNobres = mission.id === 'nobres';
    const waterColor = isNobres ? 0x0ea5e9 : mission.id === 'cuiaba' ? 0x0f766e : 0x1d4ed8;

    const waterMat = new THREE.MeshPhysicalMaterial({
      color: waterColor,
      roughness: 0.12,
      metalness: 0.32,
      clearcoat: 0.92,
      clearcoatRoughness: 0.08,
      emissive: waterColor,
      emissiveIntensity: 0.14,
      transparent: true,
      opacity: 0.92,
    });
    this.riverMaterial = waterMat;

    const riverMesh = new THREE.Mesh(new THREE.PlaneGeometry(360, 26), waterMat);
    riverMesh.rotation.x = -Math.PI / 2;
    riverMesh.position.set(0, 0.025, riverZ);
    this.worldGroup.add(riverMesh);

    // Low concrete bridge guardrails along BR-163 over the river span
    const railMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.72,
      metalness: 0.15,
    });
    const railGeo = new THREE.BoxGeometry(0.45, 0.95, 29);
    [-7.3, 7.3].forEach((rx) => {
      const rail = new THREE.Mesh(railGeo, railMat);
      rail.position.set(rx, 0.52, riverZ);
      this.worldGroup.add(rail);
    });
  }

  private populateRegionalFlora(mission: MissionCity, routeLen: number) {
    const count = 190;
    const trunkGeo = new THREE.CylinderGeometry(0.32, 0.55, 4.2, 6);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
    const crownGeo = new THREE.IcosahedronGeometry(2.8, 1);
    const crownMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82 });

    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
    const crowns = new THREE.InstancedMesh(crownGeo, crownMat, count);

    const isChapada = mission.id === 'chapada';
    const isSinop = mission.id === 'sinop';
    const riverZ = -routeLen * 0.42;

    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (22 + Math.random() * 115);
      let z = 25 - Math.random() * (routeLen + 140);
      if (Math.abs(z - riverZ) < 16) z -= 22;
      const scale = 0.85 + Math.random() * 0.65;
      const groundY = this.sampleTerrainHeight(x, z, mission);

      _dummy.position.set(x, groundY + 2.1 * scale, z);
      _dummy.rotation.set(0, Math.random() * Math.PI * 2, 0);
      _dummy.scale.set(scale, scale * (0.9 + Math.random() * 0.35), scale);
      _dummy.updateMatrix();
      trunks.setMatrixAt(i, _dummy.matrix);

      _dummy.position.set(x, groundY + 5.2 * scale, z);
      _dummy.scale.set(scale * 1.05, scale * 0.9, scale * 1.05);
      _dummy.updateMatrix();
      crowns.setMatrixAt(i, _dummy.matrix);

      // Regional foliage color tint variation (Ipê amarelo, cerrado green, castanheira deep emerald)
      if ((isSinop && i % 4 === 0) || i % 11 === 0) {
        _color.setHex(0xfacc15); // Ipê-amarelo florido!
      } else if (i % 15 === 0) {
        _color.setHex(0xec4899); // Ipê-rosa!
      } else if (isChapada) {
        _color.setHex(i % 2 === 0 ? 0x3f6212 : 0x4d7c0f);
      } else {
        _color.setHex(i % 2 === 0 ? 0x166534 : 0x14532d);
      }
      crowns.setColorAt(i, _color);
    }

    trunks.instanceMatrix.needsUpdate = true;
    crowns.instanceMatrix.needsUpdate = true;
    if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
    trunks.frustumCulled = false;
    crowns.frustumCulled = false;

    this.worldGroup.add(trunks);
    this.worldGroup.add(crowns);
  }

  private populateHorizonHills(mission: MissionCity, routeLen: number) {
    const hillCount = 36;
    const hillGeo = new THREE.ConeGeometry(28, 26, 6);
    const hillMat = new THREE.MeshStandardMaterial({
      color: mission.id === 'chapada' ? 0x7c2d12 : 0x1e293b,
      roughness: 0.95,
    });
    const hills = new THREE.InstancedMesh(hillGeo, hillMat, hillCount);
    for (let i = 0; i < hillCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (135 + Math.random() * 70);
      const z = 30 - (i / hillCount) * (routeLen + 180);
      const sx = 1.2 + Math.random() * 1.4;
      const sy = mission.id === 'chapada' ? 1.4 + Math.random() * 1.1 : 0.7 + Math.random() * 0.9;
      _dummy.position.set(x, 11 * sy, z);
      _dummy.rotation.set(0, Math.random() * Math.PI, 0);
      _dummy.scale.set(sx, sy, sx);
      _dummy.updateMatrix();
      hills.setMatrixAt(i, _dummy.matrix);
    }
    hills.instanceMatrix.needsUpdate = true;
    hills.frustumCulled = false;
    this.worldGroup.add(hills);
  }

  private clearWorld() {
    this.houses = [];
    this.obstacles = [];
    this.portals = [];
    this.collectibles = [];
    this.riverMaterial = null;
    this.collectibleTextures.forEach((tex) => tex.dispose());
    this.collectibleTextures = [];
    this.flyingGifts.forEach((g) => this.scene.remove(g.mesh));
    this.flyingGifts = [];

    while (this.worldGroup.children.length > 0) {
      const child = this.worldGroup.children[0];
      this.worldGroup.remove(child);
      child.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material.dispose();
        }
      });
    }
  }

  /**
   * Launches a present toward the nearest undelivered Mato Grosso house in range.
   */
  public triggerGiftDrop(): boolean {
    if (this.mode !== 'flight' || this.paused) return false;
    const targetHouse = this.findNearestDeliverableHouse();
    if (!targetHouse) return false;

    festiveAudio.playGiftDrop();

    // Launch visual gift parcel from sleigh to chimney
    const colors = [0xdc2626, 0x059669, 0x2563eb, 0xd97706];
    const parcel = createGiftParcel(colors[this.presentsDelivered % colors.length], 0xfacc15, 0.95);
    parcel.position.copy(this.sleighPos);
    this.scene.add(parcel);

    this.flyingGifts.push({
      mesh: parcel,
      start: this.sleighPos.clone(),
      target: new THREE.Vector3(targetHouse.position.x, 5.8, targetHouse.position.z),
      progress: 0,
      house: targetHouse,
    });

    // Mark delivered right away so player doesn't double-drop
    this.markHouseDeliveredVisual(targetHouse);

    if (targetHouse.isChallengeHouse && this.canTriggerQuestion()) {
      this.paused = true;
      this.callbacks.onRequestDeliveryChallenge(targetHouse.id, targetHouse.label);
    } else {
      this.presentsDelivered += 1;
      this.comboCount += 1;
      this.sleighEnergy = Math.min(100, this.sleighEnergy + 28);
      festiveAudio.playGiftDelivered();
      this.callbacks.onGiftDeliveredDirect(targetHouse.id);
    }

    this.emitHud();
    return true;
  }

  /**
   * Advances the sleigh directly to the next available challenge/activity in the mission
   * (undelivered challenge house or locked portal) with the exact same question, grading, and reward.
   */
  public jumpToNextChallenge(): boolean {
    if (this.mode !== 'flight' || this.paused || this.missionFinishedTriggered) return false;

    // Bypass the 4-minute passive timer when the student explicitly requests the next challenge
    this.nextQuestionAllowedAt = 0;

    type CandidateActivity =
      | { kind: 'house'; routeZ: number; house: HouseEntity }
      | { kind: 'portal'; routeZ: number; portal: PortalEntity };

    const candidates: CandidateActivity[] = [];

    for (const h of this.houses) {
      if (!h.delivered && h.isChallengeHouse) {
        candidates.push({ kind: 'house', routeZ: h.position.z, house: h });
      }
    }
    for (const p of this.portals) {
      if (!p.unlocked) {
        candidates.push({ kind: 'portal', routeZ: p.zPosition, portal: p });
      }
    }

    // If all challenge-flagged houses and portals were already completed, allow jumping to any remaining undelivered house
    if (candidates.length === 0) {
      for (const h of this.houses) {
        if (!h.delivered) {
          candidates.push({ kind: 'house', routeZ: h.position.z, house: h });
        }
      }
    }

    // Sort along route direction (from Z=0 toward negative landmarkZ, so descending Z)
    candidates.sort((a, b) => b.routeZ - a.routeZ);

    // Prefer next activity ahead of current Z (or first remaining if any were passed)
    const ahead = candidates.find((c) => c.routeZ <= this.sleighPos.z + 6);
    const chosen = ahead ?? candidates[0];

    if (!chosen) {
      // All activities in this mission are complete — advance to landmark arrival
      this.sleighPos.set(0, 11.5, this.landmarkZ + 12);
      this.targetX = 0;
      this.targetY = 11.5;
      this.sleighRig?.group.position.copy(this.sleighPos);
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
      this.sleighPos.set(0, 11.5, portal.zPosition + 1.5);
      this.targetX = 0;
      this.targetY = 11.5;
      this.sleighRig?.group.position.copy(this.sleighPos);
      this.paused = true;
      festiveAudio.stopFlightAmbience();
      this.callbacks.onRequestPortalChallenge(portal.id, portal.label);
      this.emitHud();
      return true;
    }

    const targetHouse = chosen.house;
    this.sleighPos.set(targetHouse.position.x, 10.5, targetHouse.position.z + 4);
    this.targetX = targetHouse.position.x;
    this.targetY = 10.5;
    this.sleighRig?.group.position.copy(this.sleighPos);

    festiveAudio.playGiftDrop();
    const colors = [0xdc2626, 0x059669, 0x2563eb, 0xd97706];
    const parcel = createGiftParcel(colors[this.presentsDelivered % colors.length], 0xfacc15, 0.95);
    parcel.position.copy(this.sleighPos);
    this.scene.add(parcel);

    this.flyingGifts.push({
      mesh: parcel,
      start: this.sleighPos.clone(),
      target: new THREE.Vector3(targetHouse.position.x, 5.8, targetHouse.position.z),
      progress: 0,
      house: targetHouse,
    });

    this.markHouseDeliveredVisual(targetHouse);
    this.paused = true;
    festiveAudio.stopFlightAmbience();
    this.callbacks.onRequestDeliveryChallenge(targetHouse.id, targetHouse.label);
    this.emitHud();
    return true;
  }

  private getQuestionCooldownSec(): number {
    return Math.max(0, Math.ceil((this.nextQuestionAllowedAt - Date.now()) / 1000));
  }

  private canTriggerQuestion(): boolean {
    return Date.now() >= this.nextQuestionAllowedAt;
  }

  private startQuestionCooldown() {
    this.nextQuestionAllowedAt = Date.now() + QUESTION_INTERVAL_MS;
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
      // Gradual energy loss proportional to mistakes made on the challenge
      const drainAmount = Math.max(1, wrongAttempts) * 14;
      this.pendingEnergyDrain = Math.min(100, this.pendingEnergyDrain + drainAmount);
      this.isDrainingEnergy = this.sleighEnergy > 0;
    }
    const house = this.houses.find((h) => h.id === houseId);
    if (house) {
      this.markHouseDeliveredVisual(house);
    }
    this.startQuestionCooldown();
    this.paused = false;
    this.emitHud();
  }

  public unlockPortal(portalId: string, wrongAttempts = 0) {
    const portal = this.portals.find((p) => p.id === portalId);
    if (portal && !portal.unlocked) {
      portal.unlocked = true;
      portal.barrierMesh.visible = false;
      this.portalsUnlocked += 1;
      if (wrongAttempts === 0) {
        this.pendingEnergyDrain = 0;
        this.sleighEnergy = Math.min(100, this.sleighEnergy + 20);
      } else {
        this.pendingEnergyDrain = Math.min(100, this.pendingEnergyDrain + wrongAttempts * 14);
        this.isDrainingEnergy = this.sleighEnergy > 0;
      }
      festiveAudio.playPortalUnlock();
    }
    // Gently push sleigh past the portal plane so it doesn't re-trigger
    this.sleighPos.z -= 4.5;
    this.startQuestionCooldown();
    this.paused = false;
    this.emitHud();
  }

  private markHouseDeliveredVisual(house: HouseEntity) {
    house.delivered = true;
    house.beaconBeam.visible = false;
    const ringMat = house.beaconRing.material as THREE.MeshStandardMaterial;
    ringMat.color.setHex(0x10b981);
    ringMat.emissive.setHex(0x10b981);
    ringMat.emissiveIntensity = 1.4;
  }

  private findNearestDeliverableHouse(): HouseEntity | null {
    let best: HouseEntity | null = null;
    let bestDist = 34;
    for (const h of this.houses) {
      if (h.delivered) continue;
      const dz = Math.abs(h.position.z - this.sleighPos.z);
      const dx = Math.abs(h.position.x - this.sleighPos.x);
      if (dz < 24 && dx < 24) {
        const d = Math.hypot(dx, dz);
        if (d < bestDist) {
          bestDist = d;
          best = h;
        }
      }
    }
    return best;
  }

  private tick = () => {
    if (this.disposed) return;

    const now = performance.now();
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(rawDt, 0.05);
    this.elapsed += dt;

    this.updateScene(dt);
    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private resetFlightParticles() {
    for (let i = 0; i < TRAIL_COUNT; i++) {
      this.trailPositions[i * 3 + 1] = -200;
      this.trailVelocities[i * 3] = 0;
      this.trailVelocities[i * 3 + 1] = 0;
      this.trailVelocities[i * 3 + 2] = 0;
    }
    this.trailPoints.geometry.attributes.position.needsUpdate = true;

    for (let i = 0; i < TURN_SNOW_COUNT; i++) {
      this.turnSnowPositions[i * 3 + 1] = -200;
      this.turnSnowAges[i] = 1;
      this.turnSnowLives[i] = 1;
      this.turnSnowColors[i * 3] = 0;
      this.turnSnowColors[i * 3 + 1] = 0;
      this.turnSnowColors[i * 3 + 2] = 0;
    }
    this.turnSnowPoints.geometry.attributes.position.needsUpdate = true;
    this.turnSnowPoints.geometry.attributes.color.needsUpdate = true;

    for (let i = 0; i < DUST_COUNT; i++) {
      this.dustPositions[i * 3 + 1] = -200;
      this.dustAges[i] = 1;
      this.dustLives[i] = 1;
      this.dustColors[i * 3] = 0;
      this.dustColors[i * 3 + 1] = 0;
      this.dustColors[i * 3 + 2] = 0;
    }
    this.dustPoints.geometry.attributes.position.needsUpdate = true;
    this.dustPoints.geometry.attributes.color.needsUpdate = true;
  }

  private emitTurnSnowParticle(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    life: number,
    turboMix: number,
  ) {
    const idx = this.turnSnowCursor;
    this.turnSnowCursor = (this.turnSnowCursor + 1) % TURN_SNOW_COUNT;
    const i3 = idx * 3;
    this.turnSnowPositions[i3] = x;
    this.turnSnowPositions[i3 + 1] = y;
    this.turnSnowPositions[i3 + 2] = z;
    this.turnSnowVelocities[i3] = vx;
    this.turnSnowVelocities[i3 + 1] = vy;
    this.turnSnowVelocities[i3 + 2] = vz;
    this.turnSnowAges[idx] = 0;
    this.turnSnowLives[idx] = life;
    this.turnSnowMix[idx] = turboMix;

    _colorA.copy(_snowTurnColor).lerp(_snowTurboColor, turboMix);
    this.turnSnowColors[i3] = _colorA.r;
    this.turnSnowColors[i3 + 1] = _colorA.g;
    this.turnSnowColors[i3 + 2] = _colorA.b;
  }

  private emitDustParticle(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    life: number,
    turboMix: number,
  ) {
    const idx = this.dustCursor;
    this.dustCursor = (this.dustCursor + 1) % DUST_COUNT;
    const i3 = idx * 3;
    this.dustPositions[i3] = x;
    this.dustPositions[i3 + 1] = y;
    this.dustPositions[i3 + 2] = z;
    this.dustVelocities[i3] = vx;
    this.dustVelocities[i3 + 1] = vy;
    this.dustVelocities[i3 + 2] = vz;
    this.dustAges[idx] = 0;
    this.dustLives[idx] = life;
    this.dustMix[idx] = turboMix;

    // Blend regional Cerrado dust with cool mist during snowfall or warm amber during turbo
    _colorA.copy(_dustBiomeColor);
    if (this.currentWeather === 'light_snow') {
      _colorA.lerp(_snowTurnColor, 0.45);
    }
    _colorA.lerp(_dustTurboColor, turboMix * 0.55);
    this.dustColors[i3] = _colorA.r;
    this.dustColors[i3 + 1] = _colorA.g;
    this.dustColors[i3 + 2] = _colorA.b;
  }

  private updateTurnSnowParticles(dt: number) {
    const drag = Math.exp(-2.1 * dt);
    const mat = this.turnSnowPoints.material as THREE.PointsMaterial;
    mat.size = THREE.MathUtils.damp(
      mat.size,
      1.25 + this.boostBlend * 0.65 + this.turnIntensity * 0.45,
      6.0,
      dt,
    );

    for (let i = 0; i < TURN_SNOW_COUNT; i++) {
      const life = this.turnSnowLives[i];
      if (this.turnSnowAges[i] >= life) continue;

      const nextAge = this.turnSnowAges[i] + dt;
      this.turnSnowAges[i] = nextAge;
      const i3 = i * 3;

      if (nextAge >= life) {
        this.turnSnowPositions[i3 + 1] = -200;
        this.turnSnowColors[i3] = 0;
        this.turnSnowColors[i3 + 1] = 0;
        this.turnSnowColors[i3 + 2] = 0;
        continue;
      }

      const swirl = Math.sin(this.elapsed * 9.0 + i * 1.1) * 1.45;
      this.turnSnowVelocities[i3] = this.turnSnowVelocities[i3] * drag + swirl * dt;
      this.turnSnowVelocities[i3 + 1] = (this.turnSnowVelocities[i3 + 1] - 2.6 * dt) * drag;
      this.turnSnowVelocities[i3 + 2] *= drag;

      this.turnSnowPositions[i3] += this.turnSnowVelocities[i3] * dt;
      this.turnSnowPositions[i3 + 1] += this.turnSnowVelocities[i3 + 1] * dt;
      this.turnSnowPositions[i3 + 2] += this.turnSnowVelocities[i3 + 2] * dt;

      const t = nextAge / life;
      const fade = Math.min(1, t * 6.0) * (1 - t) * (1 - t);
      _colorA.copy(_snowTurnColor).lerp(_snowTurboColor, this.turnSnowMix[i]);
      this.turnSnowColors[i3] = _colorA.r * fade;
      this.turnSnowColors[i3 + 1] = _colorA.g * fade;
      this.turnSnowColors[i3 + 2] = _colorA.b * fade;
    }
    this.turnSnowPoints.geometry.attributes.position.needsUpdate = true;
    this.turnSnowPoints.geometry.attributes.color.needsUpdate = true;
  }

  private updateDustParticles(dt: number) {
    const drag = Math.exp(-2.8 * dt);
    const mat = this.dustPoints.material as THREE.PointsMaterial;
    mat.size = THREE.MathUtils.damp(
      mat.size,
      2.1 + this.boostBlend * 1.35 + this.turnIntensity * 0.9,
      5.5,
      dt,
    );
    mat.opacity = THREE.MathUtils.damp(
      mat.opacity,
      0.34 + this.boostBlend * 0.28 + this.turnIntensity * 0.22,
      5.0,
      dt,
    );

    for (let i = 0; i < DUST_COUNT; i++) {
      const life = this.dustLives[i];
      if (this.dustAges[i] >= life) continue;

      const nextAge = this.dustAges[i] + dt;
      this.dustAges[i] = nextAge;
      const i3 = i * 3;

      if (nextAge >= life) {
        this.dustPositions[i3 + 1] = -200;
        this.dustColors[i3] = 0;
        this.dustColors[i3 + 1] = 0;
        this.dustColors[i3 + 2] = 0;
        continue;
      }

      const curlX = Math.cos(this.elapsed * 5.2 + i * 0.9) * 1.8;
      const curlY = 0.65 + Math.sin(this.elapsed * 4.5 + i * 1.3) * 0.7;
      this.dustVelocities[i3] = this.dustVelocities[i3] * drag + curlX * dt;
      this.dustVelocities[i3 + 1] = this.dustVelocities[i3 + 1] * drag + curlY * dt;
      this.dustVelocities[i3 + 2] *= drag;

      this.dustPositions[i3] += this.dustVelocities[i3] * dt;
      this.dustPositions[i3 + 1] = Math.max(0.6, this.dustPositions[i3 + 1] + this.dustVelocities[i3 + 1] * dt);
      this.dustPositions[i3 + 2] += this.dustVelocities[i3 + 2] * dt;

      const t = nextAge / life;
      const fade = Math.min(1, t * 5.0) * (1 - t) * (1 - t);
      _colorA.copy(_dustBiomeColor);
      if (this.currentWeather === 'light_snow') {
        _colorA.lerp(_snowTurnColor, 0.45);
      }
      _colorA.lerp(_dustTurboColor, this.dustMix[i] * 0.55);
      this.dustColors[i3] = _colorA.r * fade;
      this.dustColors[i3 + 1] = _colorA.g * fade;
      this.dustColors[i3 + 2] = _colorA.b * fade;
    }
    this.dustPoints.geometry.attributes.position.needsUpdate = true;
    this.dustPoints.geometry.attributes.color.needsUpdate = true;
  }

  private startCelebration() {
    this.celebrationActive = true;
    this.celebrationElapsed = 0;
    this.celebrationModalNotified = false;
    this.fireworkLaunchCooldown = 0.25;
    this.fireworkAudioBurstCount = 0;
    this.confettiMesh.visible = true;
    this.fireworkPoints.visible = true;

    // Reset firework buffers cleanly before launching opening salvo
    for (let i = 0; i < FIREWORK_PARTICLE_COUNT; i++) {
      this.fireworkPos[i * 3 + 1] = -200;
      this.fireworkAges[i] = 1;
      this.fireworkLives[i] = 1;
      this.fireworkColors[i * 3] = 0;
      this.fireworkColors[i * 3 + 1] = 0;
      this.fireworkColors[i * 3 + 2] = 0;
    }
    for (let r = 0; r < FIREWORK_ROCKET_COUNT; r++) {
      this.rocketActive[r] = 0;
    }

    // Explosive 3D confetti fountain bursting around the sleigh & landmark
    for (let i = 0; i < CONFETTI_COUNT; i++) {
      const i3 = i * 3;
      const angle = Math.random() * Math.PI * 2;
      const spread = 2.5 + Math.random() * 14.5;
      this.confettiPos[i3] = this.sleighPos.x + Math.cos(angle) * (1.2 + Math.random() * 7.5);
      this.confettiPos[i3 + 1] = this.sleighPos.y + 1.5 + Math.random() * 11.5;
      this.confettiPos[i3 + 2] = this.sleighPos.z - 2.0 + Math.sin(angle) * (2.0 + Math.random() * 12.0);

      this.confettiVel[i3] = Math.cos(angle) * spread * 0.42;
      this.confettiVel[i3 + 1] = 3.2 + Math.random() * 7.8;
      this.confettiVel[i3 + 2] = Math.sin(angle) * spread * 0.42;

      this.confettiRot[i3] = Math.random() * Math.PI * 2;
      this.confettiRot[i3 + 1] = Math.random() * Math.PI * 2;
      this.confettiRot[i3 + 2] = Math.random() * Math.PI * 2;

      this.confettiSpin[i3] = (Math.random() - 0.5) * 9.5;
      this.confettiSpin[i3 + 1] = (Math.random() - 0.5) * 9.5;
      this.confettiSpin[i3 + 2] = (Math.random() - 0.5) * 9.5;
    }

    // Immediate opening pair of 3D aerial fireworks above the Mato Grosso landmark
    this.detonateFireworkBurst(
      this.sleighPos.x - 11,
      this.sleighPos.y + 12,
      this.landmarkZ - 16,
      0,
    );
    this.detonateFireworkBurst(
      this.sleighPos.x + 12,
      this.sleighPos.y + 14.5,
      this.landmarkZ - 22,
      1,
    );
    this.launchFireworkRocket();
  }

  private stopCelebration() {
    this.celebrationActive = false;
    this.celebrationElapsed = 0;
    this.celebrationModalNotified = false;
    this.confettiMesh.visible = false;
    this.fireworkPoints.visible = false;
    for (let r = 0; r < FIREWORK_ROCKET_COUNT; r++) {
      this.rocketActive[r] = 0;
    }
  }

  private emitFireworkSpark(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    life: number,
    r: number,
    g: number,
    b: number,
  ) {
    const idx = this.fireworkCursor;
    this.fireworkCursor = (this.fireworkCursor + 1) % FIREWORK_PARTICLE_COUNT;
    const i3 = idx * 3;
    this.fireworkPos[i3] = x;
    this.fireworkPos[i3 + 1] = y;
    this.fireworkPos[i3 + 2] = z;
    this.fireworkVel[i3] = vx;
    this.fireworkVel[i3 + 1] = vy;
    this.fireworkVel[i3 + 2] = vz;
    this.fireworkBaseR[idx] = r;
    this.fireworkBaseG[idx] = g;
    this.fireworkBaseB[idx] = b;
    this.fireworkColors[i3] = r;
    this.fireworkColors[i3 + 1] = g;
    this.fireworkColors[i3 + 2] = b;
    this.fireworkAges[idx] = 0;
    this.fireworkLives[idx] = life;
  }

  private launchFireworkRocket() {
    for (let r = 0; r < FIREWORK_ROCKET_COUNT; r++) {
      if (this.rocketActive[r] === 0) {
        this.rocketActive[r] = 1;
        const r3 = r * 3;
        const side = (Math.random() - 0.5) * 34;
        this.rocketPos[r3] = this.sleighPos.x + side;
        this.rocketPos[r3 + 1] = 2.0;
        this.rocketPos[r3 + 2] = this.landmarkZ - 10 - Math.random() * 24;
        this.rocketVel[r3] = (Math.random() - 0.5) * 3.5;
        this.rocketVel[r3 + 1] = 24 + Math.random() * 7.5;
        this.rocketVel[r3 + 2] = (Math.random() - 0.5) * 3.0;
        this.rocketTargetY[r] = this.sleighPos.y + 8.5 + Math.random() * 11.5;
        this.rocketColorIdx[r] = Math.floor(Math.random() * CELEBRATION_PALETTE.length);
        return;
      }
    }
  }

  private detonateFireworkBurst(x: number, y: number, z: number, colorIdx: number) {
    const primary = CELEBRATION_PALETTE[colorIdx % CELEBRATION_PALETTE.length];
    const secondary = CELEBRATION_PALETTE[(colorIdx + 2) % CELEBRATION_PALETTE.length];
    const shellCount = 64;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    // Outer 3D Fibonacci spherical chrysanthemum shell
    for (let i = 0; i < shellCount; i++) {
      const ny = 1 - (i / (shellCount - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - ny * ny));
      const theta = goldenAngle * i + (Math.random() - 0.5) * 0.25;
      const speed = 10.5 + Math.random() * 5.2;
      const vx = Math.cos(theta) * radiusAtY * speed;
      const vy = ny * speed + 1.8;
      const vz = Math.sin(theta) * radiusAtY * speed;
      const c = i % 5 === 0 ? secondary : primary;
      this.emitFireworkSpark(
        x,
        y,
        z,
        vx,
        vy,
        vz,
        1.15 + Math.random() * 0.65,
        c.r,
        c.g,
        c.b,
      );
    }

    // Inner bright golden star-core ring
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const speed = 5.2 + Math.random() * 2.2;
      this.emitFireworkSpark(
        x,
        y,
        z,
        Math.cos(a) * speed,
        (Math.random() - 0.5) * 3.5 + 1.0,
        Math.sin(a) * speed,
        0.75 + Math.random() * 0.35,
        1.0,
        0.95,
        0.72,
      );
    }

    // Play festive aerial pop/crackle for opening volleys (avoid fatiguing endless loops while reading postcard)
    if (this.fireworkAudioBurstCount < 6) {
      this.fireworkAudioBurstCount += 1;
      festiveAudio.playFireworkBurst(this.celebrationModalNotified ? 0.55 : 0.95);
    }
  }

  private updateCelebration(dt: number) {
    if (!this.celebrationActive || !this.sleighRig) return;

    this.celebrationElapsed += dt;

    // Smoothly level the sleigh & bob triumphantly in front of the historic landmark
    this.rollAngle = THREE.MathUtils.damp(this.rollAngle, Math.sin(this.celebrationElapsed * 1.4) * 0.08, 4.5, dt);
    this.yawAngle = THREE.MathUtils.damp(this.yawAngle, 0, 4.5, dt);
    this.pitchAngle = THREE.MathUtils.damp(this.pitchAngle, 0.05, 4.5, dt);
    this.boostBlend = THREE.MathUtils.damp(this.boostBlend, 0, 4.0, dt);
    this.turnIntensity = THREE.MathUtils.damp(this.turnIntensity, 0, 4.0, dt);

    const triumphBob = Math.sin(this.celebrationElapsed * 2.6) * 0.35;
    this.sleighRig.group.position.set(
      this.sleighPos.x,
      this.sleighPos.y + triumphBob,
      this.sleighPos.z,
    );
    this.sleighRig.group.rotation.order = 'YXZ';
    this.sleighRig.group.rotation.set(this.pitchAngle, this.yawAngle, this.rollAngle);
    this.sleighRig.reindeerGroups.forEach((deer, idx) => {
      deer.rotation.set(Math.sin(this.celebrationElapsed * 4.5 + idx * Math.PI) * 0.08, 0, this.rollAngle * 0.4);
    });

    // Periodically launch new 3D firework rockets across the Mato Grosso sky
    this.fireworkLaunchCooldown -= dt;
    if (this.fireworkLaunchCooldown <= 0) {
      this.launchFireworkRocket();
      this.fireworkLaunchCooldown = 0.62 + Math.random() * 0.45;
    }

    // Advance ascending rockets & detonate at peak altitude
    for (let r = 0; r < FIREWORK_ROCKET_COUNT; r++) {
      if (this.rocketActive[r] === 0) continue;
      const r3 = r * 3;
      this.rocketVel[r3 + 1] -= 9.5 * dt;
      this.rocketPos[r3] += this.rocketVel[r3] * dt;
      this.rocketPos[r3 + 1] += this.rocketVel[r3 + 1] * dt;
      this.rocketPos[r3 + 2] += this.rocketVel[r3 + 2] * dt;

      // Glowing gold comet tail sparks behind ascending rocket
      this.emitFireworkSpark(
        this.rocketPos[r3] + (Math.random() - 0.5) * 0.3,
        this.rocketPos[r3 + 1],
        this.rocketPos[r3 + 2] + (Math.random() - 0.5) * 0.3,
        (Math.random() - 0.5) * 1.4,
        -3.5 - Math.random() * 2.5,
        (Math.random() - 0.5) * 1.4,
        0.28 + Math.random() * 0.14,
        1.0,
        0.86,
        0.48,
      );

      if (this.rocketPos[r3 + 1] >= this.rocketTargetY[r] || this.rocketVel[r3 + 1] <= 1.5) {
        this.rocketActive[r] = 0;
        this.detonateFireworkBurst(
          this.rocketPos[r3],
          this.rocketPos[r3 + 1],
          this.rocketPos[r3 + 2],
          this.rocketColorIdx[r],
        );
      }
    }

    // Step 3D firework burst sparks with drag, gravity droop, and twinkling shimmer
    const fwDrag = Math.exp(-1.75 * dt);
    for (let i = 0; i < FIREWORK_PARTICLE_COUNT; i++) {
      const life = this.fireworkLives[i];
      if (this.fireworkAges[i] >= life) continue;

      const nextAge = this.fireworkAges[i] + dt;
      this.fireworkAges[i] = nextAge;
      const i3 = i * 3;

      if (nextAge >= life) {
        this.fireworkPos[i3 + 1] = -200;
        this.fireworkColors[i3] = 0;
        this.fireworkColors[i3 + 1] = 0;
        this.fireworkColors[i3 + 2] = 0;
        continue;
      }

      this.fireworkVel[i3] *= fwDrag;
      this.fireworkVel[i3 + 1] = this.fireworkVel[i3 + 1] * fwDrag - 5.4 * dt;
      this.fireworkVel[i3 + 2] *= fwDrag;

      this.fireworkPos[i3] += this.fireworkVel[i3] * dt;
      this.fireworkPos[i3 + 1] += this.fireworkVel[i3 + 1] * dt;
      this.fireworkPos[i3 + 2] += this.fireworkVel[i3 + 2] * dt;

      const t = nextAge / life;
      const twinkle = 0.72 + 0.28 * Math.sin(this.elapsed * 24 + i * 2.3);
      const fade = (1 - t) * (1 - t * 0.45) * twinkle;
      this.fireworkColors[i3] = this.fireworkBaseR[i] * fade;
      this.fireworkColors[i3 + 1] = this.fireworkBaseG[i] * fade;
      this.fireworkColors[i3 + 2] = this.fireworkBaseB[i] * fade;
    }
    this.fireworkPoints.geometry.attributes.position.needsUpdate = true;
    this.fireworkPoints.geometry.attributes.color.needsUpdate = true;

    // Step 3D instanced tumbling confetti ribbons with aerodynamic flutter & spin
    const confDrag = Math.exp(-1.25 * dt);
    for (let i = 0; i < CONFETTI_COUNT; i++) {
      const i3 = i * 3;
      const phase = this.confettiPhase[i];
      const flutterX = Math.sin(this.elapsed * 3.6 + phase) * 2.2;
      const flutterZ = Math.cos(this.elapsed * 3.1 + phase * 1.3) * 1.9;

      this.confettiVel[i3] *= confDrag;
      this.confettiVel[i3 + 1] = Math.max(-3.8, this.confettiVel[i3 + 1] - 4.8 * dt);
      this.confettiVel[i3 + 2] *= confDrag;

      this.confettiPos[i3] += (this.confettiVel[i3] + flutterX) * dt;
      this.confettiPos[i3 + 1] += this.confettiVel[i3 + 1] * dt;
      this.confettiPos[i3 + 2] += (this.confettiVel[i3 + 2] + flutterZ) * dt;

      // Recycle fallen confetti continuously above the celebratory sleigh & landmark
      if (this.confettiPos[i3 + 1] < 1.2) {
        const a = Math.random() * Math.PI * 2;
        const r = 1.5 + Math.random() * 14.5;
        this.confettiPos[i3] = this.sleighPos.x + Math.cos(a) * r;
        this.confettiPos[i3 + 1] = this.sleighPos.y + 11.5 + Math.random() * 8.5;
        this.confettiPos[i3 + 2] = this.sleighPos.z - 4.0 + Math.sin(a) * r;
        this.confettiVel[i3] = (Math.random() - 0.5) * 2.2;
        this.confettiVel[i3 + 1] = -0.8 - Math.random() * 1.5;
        this.confettiVel[i3 + 2] = (Math.random() - 0.5) * 2.2;
      }

      this.confettiRot[i3] += this.confettiSpin[i3] * dt;
      this.confettiRot[i3 + 1] += this.confettiSpin[i3 + 1] * dt;
      this.confettiRot[i3 + 2] += this.confettiSpin[i3 + 2] * dt;

      _dummy.position.set(this.confettiPos[i3], this.confettiPos[i3 + 1], this.confettiPos[i3 + 2]);
      _dummy.rotation.set(this.confettiRot[i3], this.confettiRot[i3 + 1], this.confettiRot[i3 + 2]);
      _dummy.scale.setScalar(this.confettiScale[i]);
      _dummy.updateMatrix();
      this.confettiMesh.setMatrixAt(i, _dummy.matrix);
    }
    this.confettiMesh.instanceMatrix.needsUpdate = true;

    // Trigger Mission Summary / City Postcard modal after unobstructed 3D fireworks showcase
    if (!this.celebrationModalNotified && this.celebrationElapsed >= CELEBRATION_MODAL_DELAY_SEC) {
      this.celebrationModalNotified = true;
      this.callbacks.onMissionReachedEnd({
        presentsDelivered: this.presentsDelivered,
        portalsUnlocked: this.portalsUnlocked,
      });
    }
  }

  private updateScene(dt: number) {
    if (!this.sleighRig) return;

    // Animate reindeer gallop legs smoothly (faster stride during turbo)
    const gallopFreq =
      this.mode === 'flight' && !this.paused ? 10 + this.boostBlend * 5.5 : 4.5;
    const gallopAmp = 0.48 + this.boostBlend * 0.16;
    this.sleighRig.reindeerLegs.forEach((leg, idx) => {
      leg.rotation.x = Math.sin(this.elapsed * gallopFreq + idx * 1.45) * gallopAmp;
    });

    // Keep sky dome centered on sleigh
    this.skyDome.position.copy(this.sleighPos);

    // Compute progress ratio & smoothly update dynamic 3D weather (clear / cloudy / light_snow)
    const progressRatio = THREE.MathUtils.clamp(
      Math.abs(this.sleighPos.z) / Math.max(1, Math.abs(this.landmarkZ + 14)),
      0,
      1,
    );
    this.updateWeather(dt, progressRatio);

    // Update weather-reactive sky snow / firefly particles wrapped around sleigh corridor
    const activeFlight = this.mode === 'flight' && !this.paused;
    const airSlipZ = activeFlight ? this.boostBlend * 18 : 0;
    const airCrossX = activeFlight ? -this.lateralVelocity * 0.28 : 0;
    for (let i = 0; i < SNOW_COUNT; i++) {
      const ix = i * 3;
      const sway = Math.sin(this.elapsed * 1.4 + i * 0.7) * 0.45;
      let sx = this.snowPositions[ix] + (this.weatherWindX + sway + airCrossX) * dt;
      let sy = this.snowPositions[ix + 1] - this.weatherFallSpeed * dt;
      let sz = this.snowPositions[ix + 2] + airSlipZ * dt;

      if (sy < 1.5) {
        sy = 33 + (i % 5);
        sx = this.sleighPos.x + (Math.random() - 0.5) * 96;
      }
      if (sx < this.sleighPos.x - 48) sx += 96;
      else if (sx > this.sleighPos.x + 48) sx -= 96;

      if (sz > this.sleighPos.z + 28) {
        sz = this.sleighPos.z - 92 - (i % 12);
      } else if (sz < this.sleighPos.z - 108) {
        sz = this.sleighPos.z + 20;
      }

      this.snowPositions[ix] = sx;
      this.snowPositions[ix + 1] = sy;
      this.snowPositions[ix + 2] = sz;
    }
    this.snowPoints.geometry.attributes.position.needsUpdate = true;

    // Gentle moonlit specular shimmer on regional Mato Grosso river crossing
    if (this.riverMaterial) {
      this.riverMaterial.emissiveIntensity = 0.14 + Math.sin(this.elapsed * 2.1) * 0.045;
    }

    // Animate rising warm chimney smoke wisps above Mato Grosso houses (zero allocations)
    if (this.houses.length > 0) {
      const smokeCount = this.smokeAges.length;
      const houseLen = this.houses.length;
      for (let i = 0; i < smokeCount; i++) {
        let age = this.smokeAges[i] + dt * 0.28;
        if (age >= 1) age -= 1;
        this.smokeAges[i] = age;
        const house = this.houses[i % houseLen];
        const driftX = Math.sin(this.elapsed * 0.9 + i * 1.3) * 0.65 * age + this.weatherWindX * 0.18 * age;
        this.smokePositions[i * 3] = house.position.x + driftX;
        this.smokePositions[i * 3 + 1] = 5.9 + age * 6.8;
        this.smokePositions[i * 3 + 2] = house.position.z + Math.cos(this.elapsed * 0.7 + i) * 0.35 * age;
      }
      this.smokePoints.geometry.attributes.position.needsUpdate = true;
    }

    if (this.mode === 'showcase') {
      festiveAudio.stopFlightAmbience();
      // Turntable showcase around the sleigh hovering majestically above Mato Grosso
      this.showcaseAngle += dt * 0.32;
      const hoverY = 11.5 + Math.sin(this.elapsed * 2.1) * 0.45;
      this.sleighRig.group.position.set(0, hoverY, 0);
      this.sleighRig.group.rotation.order = 'YXZ';
      this.sleighRig.group.rotation.set(0, 0, Math.sin(this.elapsed * 1.3) * 0.05);
      this.sleighRig.reindeerGroups.forEach((deer) => {
        deer.rotation.set(0, 0, 0);
      });

      const radius = 11.8;
      _camTargetPos.set(
        Math.sin(this.showcaseAngle) * radius,
        hoverY + 3.4,
        Math.cos(this.showcaseAngle) * radius - 1.2,
      );
      this.camera.up.set(0, 1, 0);
      this.camera.position.lerp(_camTargetPos, 1 - Math.exp(-5 * dt));
      _camLookAt.set(0, hoverY + 0.8, -1.2);
      this.camera.lookAt(_camLookAt);

      this.keyLight.position.set(24, 42, 24);
      this.keyLight.target.position.set(0, hoverY, 0);
      return;
    }

    // Active flight updates (skip physics when paused for modal/challenge)
    if (!this.paused) {
      const moveLeft = this.keys.has('ArrowLeft') || this.keys.has('KeyA') || this.virtualInput.left;
      const moveRight = this.keys.has('ArrowRight') || this.keys.has('KeyD') || this.virtualInput.right;
      const moveUp = this.keys.has('ArrowUp') || this.keys.has('KeyW') || this.virtualInput.up;
      const moveDown = this.keys.has('ArrowDown') || this.keys.has('KeyS') || this.virtualInput.down;
      const wantsBoost =
        this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.virtualInput.boost;

      const canBoost = this.isBoosting ? this.sleighEnergy > 0.2 : this.sleighEnergy >= 6;
      const boostActive = wantsBoost && canBoost;
      this.isBoosting = boostActive;

      if (boostActive) {
        this.sleighEnergy = Math.max(0, this.sleighEnergy - dt * 26);
      }

      // Smooth gradual energy loss after mistakes or obstacle bumps
      if (this.pendingEnergyDrain > 0.05 && this.sleighEnergy > 0) {
        const drainStep = Math.min(this.pendingEnergyDrain, dt * 9.5);
        this.sleighEnergy = Math.max(0, this.sleighEnergy - drainStep);
        this.pendingEnergyDrain = Math.max(0, this.pendingEnergyDrain - drainStep);
        this.isDrainingEnergy = this.pendingEnergyDrain > 0.05 && this.sleighEnergy > 0;
      } else {
        this.pendingEnergyDrain = 0;
        this.isDrainingEnergy = false;
      }

      const lateralSpeed = 20;
      const verticalSpeed = 12;
      if (moveLeft) this.targetX -= lateralSpeed * dt;
      if (moveRight) this.targetX += lateralSpeed * dt;
      if (moveUp) this.targetY += verticalSpeed * dt;
      if (moveDown) this.targetY -= verticalSpeed * dt;

      this.targetX = THREE.MathUtils.clamp(this.targetX, -19, 19);
      this.targetY = THREE.MathUtils.clamp(this.targetY, 6.2, 21);

      const lowEnergyFactor = this.sleighEnergy <= 15 ? 0.84 : 1.0;
      const baseCruiseSpeed =
        (24 + this.currentMission.index * 1.4) * this.baseSpeedMultiplier * lowEnergyFactor;
      const boostBonus = 16 * Math.max(0.7, this.baseSpeedMultiplier);
      const targetSpeed = boostActive ? baseCruiseSpeed + boostBonus : baseCruiseSpeed;
      this.currentSpeed = THREE.MathUtils.damp(this.currentSpeed, targetSpeed, 4.5, dt);

      // Subtle visual trail intensification while boosting & dimming when draining/low energy
      const trailMat = this.trailPoints.material as THREE.PointsMaterial;
      const targetTrailSize = boostActive ? 1.75 : this.isDrainingEnergy ? 0.78 : 1.15;
      trailMat.size = THREE.MathUtils.damp(trailMat.size, targetTrailSize, 6.0, dt);
      trailMat.opacity = THREE.MathUtils.damp(
        trailMat.opacity,
        this.sleighEnergy <= 15 ? 0.42 : this.isDrainingEnergy ? 0.58 : 0.9,
        5.0,
        dt,
      );

      const prevX = this.sleighPos.x;
      const prevY = this.sleighPos.y;
      this.sleighPos.x = THREE.MathUtils.damp(this.sleighPos.x, this.targetX, 6.5, dt);
      this.sleighPos.y = THREE.MathUtils.damp(this.sleighPos.y, this.targetY, 6.0, dt);
      this.sleighPos.z -= this.currentSpeed * dt;

      const dx = (this.sleighPos.x - prevX) / Math.max(dt, 0.001);
      const dy = (this.sleighPos.y - prevY) / Math.max(dt, 0.001);
      this.lateralVelocity = dx;

      // Smooth turbo blend & aerodynamic banking (coordinated roll, yaw & pitch)
      this.boostBlend = THREE.MathUtils.damp(this.boostBlend, boostActive ? 1 : 0, 5.5, dt);
      const steerDir = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);

      // Deep responsive banking on sharp turns + nose-into-turn yaw + turbo lift pitch
      const desiredRoll = THREE.MathUtils.clamp(-dx * 0.036 - steerDir * 0.16, -0.68, 0.68);
      const desiredYaw = THREE.MathUtils.clamp(-dx * 0.015 - steerDir * 0.06, -0.26, 0.26);
      const desiredPitch = THREE.MathUtils.clamp(
        dy * 0.026 + this.boostBlend * 0.065 - Math.abs(this.rollAngle) * 0.085,
        -0.28,
        0.3,
      );

      this.rollAngle = THREE.MathUtils.damp(this.rollAngle, desiredRoll, 7.2, dt);
      this.yawAngle = THREE.MathUtils.damp(this.yawAngle, desiredYaw, 6.8, dt);
      this.pitchAngle = THREE.MathUtils.damp(this.pitchAngle, desiredPitch, 7.2, dt);

      const rawTurnIntensity = THREE.MathUtils.clamp(
        Math.max(Math.abs(this.rollAngle) / 0.58, Math.abs(dx) / 16.5),
        0,
        1,
      );
      this.turnIntensity = THREE.MathUtils.damp(this.turnIntensity, rawTurnIntensity, 8.0, dt);

      if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      if (this.wobbleTimer > 0) this.wobbleTimer = Math.max(0, this.wobbleTimer - dt);

      const wobble = this.wobbleTimer > 0 ? Math.sin(this.elapsed * 32) * 0.22 * this.wobbleTimer : 0;
      const turboRumble = Math.sin(this.elapsed * 46) * 0.042 * this.boostBlend;
      const bankDip = -Math.abs(this.rollAngle) * 0.28;
      const bob = Math.sin(this.elapsed * (3.1 + this.boostBlend * 2.2)) * 0.16;

      this.sleighRig.group.position.set(
        this.sleighPos.x,
        this.sleighPos.y + bob + bankDip + turboRumble,
        this.sleighPos.z,
      );
      this.sleighRig.group.rotation.order = 'YXZ';
      this.sleighRig.group.rotation.set(this.pitchAngle, this.yawAngle, this.rollAngle + wobble);

      // Articulate twin reindeer so they lean ahead into banked curves & surge during turbo
      this.sleighRig.reindeerGroups.forEach((deer, idx) => {
        deer.rotation.order = 'YXZ';
        deer.rotation.z = this.rollAngle * 0.34;
        deer.rotation.y = this.yawAngle * 0.65;
        deer.rotation.x =
          this.boostBlend * 0.09 + Math.sin(this.elapsed * 9.5 + idx * Math.PI) * 0.04;
      });

      // Dynamic lantern & headlamp intensity boost during turbo
      this.sleighRig.lanternLight.intensity = 2.4 + this.boostBlend * 1.8;
      this.sleighRig.headlight.intensity = 5.2 + this.boostBlend * 2.6;

      // Compute exact world-space banked tail positions of left & right runners (zero allocations)
      _euler.set(this.pitchAngle, this.yawAngle, this.rollAngle + wobble, 'YXZ');
      _quat.setFromEuler(_euler);
      _runnerWorldL.copy(_runnerLocalL).applyQuaternion(_quat).add(this.sleighRig.group.position);
      _runnerWorldR.copy(_runnerLocalR).applyQuaternion(_quat).add(this.sleighRig.group.position);

      // Update dual-runner sparkle trail ribbons with subtle slipstream drift
      const emitTrailAt = (origin: THREE.Vector3) => {
        const idx = this.trailCursor;
        this.trailCursor = (this.trailCursor + 1) % TRAIL_COUNT;
        const i3 = idx * 3;
        this.trailPositions[i3] = origin.x + (Math.random() - 0.5) * 0.32;
        this.trailPositions[i3 + 1] = origin.y + (Math.random() - 0.5) * 0.22;
        this.trailPositions[i3 + 2] = origin.z + (Math.random() - 0.5) * 0.35;
        this.trailVelocities[i3] = -dx * 0.14 + (Math.random() - 0.5) * 1.1;
        this.trailVelocities[i3 + 1] = (Math.random() - 0.4) * 0.9;
        this.trailVelocities[i3 + 2] = 3.5 + this.boostBlend * 10.5;
      };
      emitTrailAt(_runnerWorldL);
      emitTrailAt(_runnerWorldR);

      for (let i = 0; i < TRAIL_COUNT; i++) {
        const i3 = i * 3;
        if (this.trailPositions[i3 + 1] < -100) continue;
        this.trailPositions[i3] += this.trailVelocities[i3] * dt;
        this.trailPositions[i3 + 1] += this.trailVelocities[i3 + 1] * dt;
        this.trailPositions[i3 + 2] += this.trailVelocities[i3 + 2] * dt;
      }
      this.trailPoints.geometry.attributes.position.needsUpdate = true;

      // Emit realistic centrifugal snow spray during sharp turns & twin frost vortices during turbo
      const bankSign = this.rollAngle >= 0 ? 1 : -1;
      if (this.turnIntensity > 0.18) {
        // Carving rooster-tail bursts from the dipped/outside runner
        const carveOrigin = this.rollAngle > 0 ? _runnerWorldL : _runnerWorldR;
        const sprayCount = this.turnIntensity > 0.58 ? 4 : 2;
        for (let s = 0; s < sprayCount; s++) {
          const outward = bankSign * (3.5 + this.turnIntensity * 7.5 + Math.random() * 3.5);
          this.emitTurnSnowParticle(
            carveOrigin.x + (Math.random() - 0.5) * 0.55,
            carveOrigin.y + (Math.random() - 0.5) * 0.35,
            carveOrigin.z + (Math.random() - 0.5) * 0.65,
            outward,
            1.6 + Math.random() * 2.8,
            4.5 + this.currentSpeed * 0.25 + Math.random() * 3.0,
            0.48 + Math.random() * 0.36,
            this.boostBlend * 0.45,
          );
        }
      }

      if (this.boostBlend > 0.12) {
        // Twin high-speed frost vortex plumes off both runners during turbo
        const turboSnowCount = this.boostBlend > 0.6 ? 3 : 1;
        for (let s = 0; s < turboSnowCount; s++) {
          const leftSide = s % 2 === 0;
          const origin = leftSide ? _runnerWorldL : _runnerWorldR;
          const sideSign = leftSide ? -1 : 1;
          this.emitTurnSnowParticle(
            origin.x + (Math.random() - 0.5) * 0.45,
            origin.y + 0.15 + (Math.random() - 0.5) * 0.35,
            origin.z + 0.35,
            sideSign * (1.8 + Math.random() * 2.8) - dx * 0.18,
            (Math.random() - 0.35) * 2.6,
            12.0 + this.boostBlend * 14.0 + Math.random() * 4.5,
            0.38 + Math.random() * 0.32,
            0.85,
          );
        }
      }

      // Emit Cerrado dust swirls on sharp turns, low-altitude ground wash, and turbo slipstream wake
      if (this.turnIntensity > 0.22) {
        const dustOrigin = this.rollAngle > 0 ? _runnerWorldL : _runnerWorldR;
        const turnDustCount = this.turnIntensity > 0.6 ? 3 : 1;
        for (let d = 0; d < turnDustCount; d++) {
          this.emitDustParticle(
            dustOrigin.x + (Math.random() - 0.5) * 0.9,
            dustOrigin.y - 0.2 + (Math.random() - 0.5) * 0.45,
            dustOrigin.z + 0.4 + Math.random() * 0.6,
            bankSign * (2.6 + this.turnIntensity * 5.2) + (Math.random() - 0.5) * 1.8,
            0.8 + Math.random() * 1.9,
            5.0 + this.currentSpeed * 0.22,
            0.65 + Math.random() * 0.45,
            this.boostBlend * 0.4,
          );
        }

        // Low-altitude ground-wash dust plume kicked up off Mato Grosso soil/BR-163 during sharp carves
        if (this.sleighPos.y < 12.5) {
          const groundProximity = THREE.MathUtils.clamp((12.5 - this.sleighPos.y) / 6.3, 0, 1);
          if (Math.random() < 0.45 + groundProximity * 0.55) {
            this.emitDustParticle(
              this.sleighPos.x + (Math.random() - 0.5) * 2.6,
              1.1 + Math.random() * 1.2,
              this.sleighPos.z + 1.5 + Math.random() * 1.5,
              bankSign * (3.5 + groundProximity * 4.0) + (Math.random() - 0.5) * 2.0,
              2.2 + groundProximity * 2.8,
              4.0 + this.currentSpeed * 0.15,
              0.75 + Math.random() * 0.5,
              0.1,
            );
          }
        }
      }

      if (this.boostBlend > 0.1) {
        // Billowing turbo slipstream dust & golden-warm propulsion wake behind the sleigh
        const turboDustCount = this.boostBlend > 0.55 ? 3 : 1;
        for (let d = 0; d < turboDustCount; d++) {
          _vecC.lerpVectors(_runnerWorldL, _runnerWorldR, Math.random());
          this.emitDustParticle(
            _vecC.x + (Math.random() - 0.5) * 1.0,
            _vecC.y + 0.15 + (Math.random() - 0.5) * 0.5,
            _vecC.z + 0.65,
            (Math.random() - 0.5) * 3.8 - dx * 0.15,
            (Math.random() - 0.4) * 2.2,
            10.5 + this.boostBlend * 12.5,
            0.52 + Math.random() * 0.38,
            0.9,
          );
        }
      }

      this.updateTurnSnowParticles(dt);
      this.updateDustParticles(dt);

      // Update flying gift ballistic arcs
      for (let i = this.flyingGifts.length - 1; i >= 0; i--) {
        const g = this.flyingGifts[i];
        g.progress += dt * 1.85;
        if (g.progress >= 1) {
          this.scene.remove(g.mesh);
          this.flyingGifts.splice(i, 1);
        } else {
          const t = g.progress;
          g.mesh.position.lerpVectors(g.start, g.target, t);
          g.mesh.position.y += Math.sin(t * Math.PI) * 4.5;
          g.mesh.rotation.y += dt * 7;
          g.mesh.rotation.x += dt * 5;
        }
      }

      // Animate obstacles & check collisions
      for (const obs of this.obstacles) {
        obs.position.x = obs.baseX + Math.sin(this.elapsed * obs.swaySpeed + obs.phase) * obs.swayRange;
        obs.position.y = obs.baseY + Math.cos(this.elapsed * obs.swaySpeed * 0.7 + obs.phase) * 1.1;
        obs.group.position.copy(obs.position);
        obs.group.rotation.y += dt * 0.65;

        if (obs.hitCooldown > 0) obs.hitCooldown -= dt;

        if (this.invulnTimer <= 0 && obs.hitCooldown <= 0) {
          _vecA.copy(this.sleighPos);
          _vecB.copy(obs.position);
          if (_vecA.distanceTo(_vecB) < obs.radius + 1.35) {
            obs.hitCooldown = 2.0;
            this.invulnTimer = 1.6;
            this.wobbleTimer = 0.8;
            this.comboCount = 0;
            this.shieldHealth = Math.max(25, this.shieldHealth - 15);
            this.pendingEnergyDrain = Math.min(100, this.pendingEnergyDrain + 12);
            this.isDrainingEnergy = this.sleighEnergy > 0;
            festiveAudio.playObstacleBump(obs.collisionMaterial);
          }
        }
      }

      // Animate floating Knowledge Collectibles & detect sleigh pickup
      for (const item of this.collectibles) {
        if (!item.collected) {
          const cy = item.baseY + Math.sin(this.elapsed * 2.4 + item.phase) * 0.72;
          item.position.y = cy;
          item.group.position.set(item.position.x, cy, item.position.z);
          item.group.rotation.y += dt * 1.45;
          item.haloRing.rotation.z += dt * 1.9;
          item.sparkleOrbit.rotation.y -= dt * 2.4;

          _vecA.copy(this.sleighPos);
          _vecB.copy(item.position);
          if (_vecA.distanceTo(_vecB) < 3.65) {
            item.collected = true;
            item.collectAnim = 0.001;
            this.knowledgeCollected += 1;
            this.sleighEnergy = Math.min(100, this.sleighEnergy + 6);
            festiveAudio.playKnowledgeCollect();
            this.callbacks.onKnowledgeCollected(item.fact);
            this.emitHud();
          }
        } else if (item.collectAnim > 0 && item.collectAnim < 1) {
          item.collectAnim = Math.min(1, item.collectAnim + dt * 2.8);
          item.group.position.y += dt * 7.5;
          item.group.rotation.y += dt * 14;
          const popScale =
            item.collectAnim < 0.28
              ? 1 + item.collectAnim * 1.35
              : Math.max(0.001, (1 - item.collectAnim) * 1.9);
          item.group.scale.setScalar(popScale);
          if (item.collectAnim >= 1) {
            item.group.visible = false;
          }
        }
      }

      // Update contextual altitude/speed/weather flight wind, sleigh bells & landmark regional instruments
      const altitudeNorm = THREE.MathUtils.clamp((this.sleighPos.y - 6.2) / (21 - 6.2), 0, 1);
      const speedRatio = THREE.MathUtils.clamp((this.currentSpeed - 12) / 36, 0, 1);
      const distToLandmark = Math.max(0, this.sleighPos.z - (this.landmarkZ + 14));
      const landmarkProximity = THREE.MathUtils.clamp(1 - distToLandmark / 230, 0, 1);
      festiveAudio.updateFlightAmbience({
        active: true,
        altitudeNorm,
        speedRatio,
        isBoosting: this.isBoosting,
        weather: this.currentWeather,
        dt,
        landmarkProximity,
      });

      // Rotate house beacons
      for (const h of this.houses) {
        h.beaconRing.rotation.z += dt * 1.4;
      }

      // Check Ortografia & Gramática Portals (respecting 4-minute question interval)
      for (const portal of this.portals) {
        if (!portal.unlocked && Math.abs(this.sleighPos.z - portal.zPosition) < 4.2) {
          if (this.canTriggerQuestion()) {
            this.paused = true;
            festiveAudio.stopFlightAmbience();
            this.callbacks.onRequestPortalChallenge(portal.id, portal.label);
            this.emitHud();
          } else {
            portal.unlocked = true;
            portal.barrierMesh.visible = false;
            this.portalsUnlocked += 1;
            this.sleighEnergy = Math.min(100, this.sleighEnergy + 12);
            festiveAudio.playPortalUnlock();
            this.emitHud();
          }
          break;
        }
      }

      // Check End of Route (crossing historic Mato Grosso Landmark) -> launch 3D fireworks & confetti finale!
      if (!this.missionFinishedTriggered && this.sleighPos.z <= this.landmarkZ + 14) {
        this.missionFinishedTriggered = true;
        this.paused = true;
        festiveAudio.stopFlightAmbience();
        festiveAudio.playMissionComplete();
        this.startCelebration();
        this.emitHud();
      }
    } else {
      festiveAudio.stopFlightAmbience();
    }

    // Keep 3D mission-complete fireworks & confetti celebrating live even while summary postcard is shown
    if (this.celebrationActive) {
      this.updateCelebration(dt);
    }

    // Damped third-person / cinematic / cockpit camera tracking with dynamic horizon banking
    if (this.celebrationActive) {
      // Wide festive celebration camera framing the sleigh, Mato Grosso landmark, confetti & sky fireworks
      this.cameraBankAngle = THREE.MathUtils.damp(this.cameraBankAngle, 0, 4.5, dt);
      this.camera.up.set(0, 1, 0);
      const orbitPan = Math.sin(this.celebrationElapsed * 0.42) * 8.5;
      _camTargetPos.set(
        this.sleighPos.x + orbitPan,
        this.sleighPos.y + 3.6,
        this.sleighPos.z + 15.8,
      );
      _camLookAt.set(
        this.sleighPos.x,
        this.sleighPos.y + 5.8,
        this.landmarkZ - 14,
      );
    } else {
      const desiredCamBank =
        this.cameraMode === 'cockpit'
          ? this.rollAngle * 0.42
          : this.cameraMode === 'chase'
            ? this.rollAngle * 0.22
            : this.rollAngle * 0.08;
      this.cameraBankAngle = THREE.MathUtils.damp(this.cameraBankAngle, desiredCamBank, 5.5, dt);
      _camUp.set(-Math.sin(this.cameraBankAngle), Math.cos(this.cameraBankAngle), 0);
      this.camera.up.copy(_camUp);

      const turboShakeX = Math.sin(this.elapsed * 52) * 0.045 * this.boostBlend;
      const turboShakeY = Math.cos(this.elapsed * 44) * 0.035 * this.boostBlend;
      const bankLagX = -this.rollAngle * 1.55;

      if (this.cameraMode === 'chase') {
        _camTargetPos.set(
          this.sleighPos.x * 0.72 + bankLagX + turboShakeX,
          this.sleighPos.y + 4.8 - this.boostBlend * 0.25 + turboShakeY,
          this.sleighPos.z + 11.8 + this.boostBlend * 1.45,
        );
        _camLookAt.set(
          this.sleighPos.x * 0.85 - this.yawAngle * 3.5,
          this.sleighPos.y + 0.6 + this.pitchAngle * 2.2,
          this.sleighPos.z - 14,
        );
      } else if (this.cameraMode === 'cinematic') {
        _camTargetPos.set(
          this.sleighPos.x * 0.55 + 7.5 + bankLagX * 0.6,
          this.sleighPos.y + 6.4 + turboShakeY,
          this.sleighPos.z + 14.5 + this.boostBlend * 1.8,
        );
        _camLookAt.set(this.sleighPos.x, this.sleighPos.y + 0.4, this.sleighPos.z - 12);
      } else {
        // Cockpit view right behind Santa & Avatar looking over reindeer
        _camTargetPos.set(
          this.sleighPos.x + turboShakeX * 0.6,
          this.sleighPos.y + 2.45 + turboShakeY * 0.6,
          this.sleighPos.z + 1.9 + this.boostBlend * 0.35,
        );
        _camLookAt.set(
          this.sleighPos.x - this.yawAngle * 6.5,
          this.sleighPos.y + 0.9 + this.pitchAngle * 3.5,
          this.sleighPos.z - 22,
        );
      }
    }

    const camFactor = 1 - Math.exp(-(this.celebrationActive ? 3.2 : 6.5) * dt);
    this.camera.position.lerp(_camTargetPos, camFactor);
    this.camera.lookAt(_camLookAt);

    // Dynamic speed & sharp-turn reactive FOV widening
    const targetFov = this.celebrationActive
      ? 64
      : 58 + this.boostBlend * 10.5 + this.turnIntensity * 2.8 + (this.currentSpeed > 32 ? 2.5 : 0);
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 4.5, dt);
      this.camera.updateProjectionMatrix();
    }

    // Follow directional shadow light with sleigh for crisp tight shadows
    this.keyLight.position.set(this.sleighPos.x + 26, 44, this.sleighPos.z + 18);
    this.keyLight.target.position.set(this.sleighPos.x, 4, this.sleighPos.z - 10);

    // Throttled HUD updates (~10Hz) so React stays silky smooth
    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.1) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }
  }

  private updateWeather(dt: number, progressRatio: number) {
    const segments = WEATHER_BY_CITY[this.currentMission.id] || ['clear', 'cloudy', 'light_snow'];
    let targetWeather: WeatherCondition = 'clear';
    if (this.mode === 'flight') {
      const segIdx = progressRatio < 0.32 ? 0 : progressRatio < 0.66 ? 1 : 2;
      targetWeather = segments[segIdx];
    }
    this.currentWeather = targetWeather;

    const blend = 1 - Math.exp(-1.7 * dt);

    // Target atmosphere parameters per weather regime
    let targetFogDensity = 0.0038;
    let targetKeyIntensity = 2.15;
    let targetHemiIntensity = 0.85;
    let targetLanternIntensity = 2.2;
    let targetCloudOpacity = 0.0;
    let targetSnowOpacity = 0.42;
    let targetSnowSize = 0.52;
    let targetFallSpeed = 1.5;
    let targetWindX = 0.3;
    let targetSkyTint = _skyClearTint;
    let targetParticleColor = _clearParticleColor;

    _targetFogColor.copy(this.baseFogColor);

    if (targetWeather === 'cloudy') {
      targetFogDensity = 0.0092;
      targetKeyIntensity = 1.32;
      targetHemiIntensity = 0.62;
      targetLanternIntensity = 3.2;
      targetCloudOpacity = 0.52;
      targetSnowOpacity = 0.28;
      targetSnowSize = 0.66;
      targetFallSpeed = 2.1;
      targetWindX = -1.4;
      targetSkyTint = _skyCloudyTint;
      targetParticleColor = _cloudyParticleColor;
      _targetFogColor.lerp(_cloudyFogTint, 0.56);
    } else if (targetWeather === 'light_snow') {
      targetFogDensity = 0.0114;
      targetKeyIntensity = 1.55;
      targetHemiIntensity = 0.78;
      targetLanternIntensity = 3.8;
      targetCloudOpacity = 0.36;
      targetSnowOpacity = 0.94;
      targetSnowSize = 0.96;
      targetFallSpeed = 7.6;
      targetWindX = -4.6;
      targetSkyTint = _skySnowTint;
      targetParticleColor = _snowParticleColor;
      _targetFogColor.lerp(_snowFogTint, 0.58);
    }

    // Smooth fog & background transitions (horizon-matched)
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.density = THREE.MathUtils.damp(this.scene.fog.density, targetFogDensity, 1.8, dt);
      this.scene.fog.color.lerp(_targetFogColor, blend);
    }
    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.lerp(_targetFogColor, blend);
    }

    // Smooth sky dome tint
    const skyMat = this.skyDome.material as THREE.MeshBasicMaterial;
    skyMat.color.lerp(targetSkyTint, blend);

    // Smooth lighting & sleigh lantern boost for low-visibility stretches
    this.keyLight.intensity = THREE.MathUtils.damp(this.keyLight.intensity, targetKeyIntensity, 2.0, dt);
    this.hemiLight.intensity = THREE.MathUtils.damp(this.hemiLight.intensity, targetHemiIntensity, 2.0, dt);
    if (this.sleighRig) {
      this.sleighRig.lanternLight.intensity = THREE.MathUtils.damp(
        this.sleighRig.lanternLight.intensity,
        targetLanternIntensity,
        2.2,
        dt,
      );
      const targetHeadlight = targetWeather === 'clear' ? 4.8 : targetWeather === 'cloudy' ? 6.8 : 8.2;
      this.sleighRig.headlight.intensity = THREE.MathUtils.damp(
        this.sleighRig.headlight.intensity,
        targetHeadlight,
        2.2,
        dt,
      );
    }

    // Smooth particle appearance & drift physics
    const snowMat = this.snowPoints.material as THREE.PointsMaterial;
    snowMat.opacity = THREE.MathUtils.damp(snowMat.opacity, targetSnowOpacity, 2.2, dt);
    snowMat.size = THREE.MathUtils.damp(snowMat.size, targetSnowSize, 2.2, dt);
    snowMat.color.lerp(targetParticleColor, blend);
    this.weatherFallSpeed = THREE.MathUtils.damp(this.weatherFallSpeed, targetFallSpeed, 2.0, dt);
    this.weatherWindX = THREE.MathUtils.damp(this.weatherWindX, targetWindX, 2.0, dt);

    // Smooth overhead cloud canopy opacity & continuous corridor wrapping
    this.weatherCloudMat.opacity = THREE.MathUtils.damp(
      this.weatherCloudMat.opacity,
      targetCloudOpacity,
      1.8,
      dt,
    );
    this.weatherClouds.visible = this.weatherCloudMat.opacity > 0.015;
    if (this.weatherClouds.visible) {
      for (let i = 0; i < WEATHER_CLOUD_COUNT; i++) {
        const spec = this.weatherCloudSpecs[i];
        spec.ox += -spec.speed * (targetWeather === 'light_snow' ? 2.1 : 1.0) * dt;
        if (spec.ox < -58) spec.ox += 116;
        const wx = this.sleighPos.x + spec.ox;
        const wz = this.sleighPos.z + spec.oz;
        _dummy.position.set(wx, spec.oy + Math.sin(this.elapsed * 0.4 + i) * 0.6, wz);
        _dummy.scale.set(spec.sx, spec.sy, spec.sz);
        _dummy.rotation.set(0, (i * 0.7) % Math.PI, 0);
        _dummy.updateMatrix();
        this.weatherClouds.setMatrixAt(i, _dummy.matrix);
      }
      this.weatherClouds.instanceMatrix.needsUpdate = true;
    }
  }

  private emitHud() {
    const progressRatio = THREE.MathUtils.clamp(
      Math.abs(this.sleighPos.z) / Math.abs(this.landmarkZ + 14),
      0,
      1,
    );
    const nearbyHouse = this.findNearestDeliverableHouse();
    const nearLandmark = Math.abs(this.sleighPos.z - this.landmarkZ) < 95;

    // Closest upcoming undelivered house ahead of sleigh (flight moves toward -Z)
    let closestHouse: HouseEntity | null = null;
    let closestHouseDz = Infinity;
    for (const h of this.houses) {
      if (h.delivered) continue;
      const forwardDist = this.sleighPos.z - h.position.z;
      if (forwardDist >= -6 && forwardDist < closestHouseDz) {
        closestHouseDz = forwardDist;
        closestHouse = h;
      }
    }

    const nextQuestionInSec = this.getQuestionCooldownSec();
    const questionReady = nextQuestionInSec === 0;

    let nextHouseCue: FlightHUDState['nextHouseCue'] = null;
    if (closestHouse) {
      const dx = closestHouse.position.x - this.sleighPos.x;
      const dz = Math.max(1, this.sleighPos.z - closestHouse.position.z);
      const distanceM = Math.max(1, Math.round(Math.hypot(dx, dz)));
      const direction: 'left' | 'center' | 'right' =
        dx < -4.5 ? 'left' : dx > 4.5 ? 'right' : 'center';
      const angleDeg = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(Math.atan2(dx, dz)), -58, 58);
      nextHouseCue = {
        kind: 'house',
        label: closestHouse.label,
        isChallenge: closestHouse.isChallengeHouse && questionReady,
        distanceM,
        direction,
        angleDeg,
      };
    }

    // Closest upcoming locked Ortografia/Gramática portal ahead of sleigh
    let closestPortal: PortalEntity | null = null;
    let closestPortalDz = Infinity;
    for (const p of this.portals) {
      if (p.unlocked) continue;
      const forwardDist = this.sleighPos.z - p.zPosition;
      if (forwardDist >= -2 && forwardDist < closestPortalDz) {
        closestPortalDz = forwardDist;
        closestPortal = p;
      }
    }

    let nextPortalCue: FlightHUDState['nextPortalCue'] = null;
    if (closestPortal) {
      const dx = -this.sleighPos.x; // portal gate centers on x = 0
      const dz = Math.max(1, this.sleighPos.z - closestPortal.zPosition);
      const distanceM = Math.max(1, Math.round(Math.hypot(dx, dz)));
      const direction: 'left' | 'center' | 'right' =
        dx < -7 ? 'left' : dx > 7 ? 'right' : 'center';
      const angleDeg = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(Math.atan2(dx, dz)), -45, 45);
      nextPortalCue = {
        kind: 'portal',
        label: closestPortal.label,
        distanceM,
        direction,
        angleDeg,
      };
    }

    this.callbacks.onHudUpdate({
      cityIndex: this.currentMission.index,
      cityName: this.currentMission.name,
      landmarkName: this.currentMission.landmarkName,
      progressRatio,
      speedKmh: Math.round(this.currentSpeed * 4.8),
      altitudeM: Math.round(this.sleighPos.y * 8.5),
      presentsDelivered: this.presentsDelivered,
      presentsRequired: this.currentMission.requiredDeliveries,
      portalsUnlocked: this.portalsUnlocked,
      portalsTotal: this.portals.length,
      shieldHealth: this.shieldHealth,
      canDropGift: Boolean(nearbyHouse),
      nearbyHouseLabel: nearbyHouse
        ? nearbyHouse.isChallengeHouse && questionReady
          ? `${nearbyHouse.label} (Desafio BNCC)`
          : nearbyHouse.label
        : null,
      nearbyLandmarkBanner: nearLandmark ? this.currentMission.landmarkName : null,
      comboCount: this.comboCount,
      paused: this.paused,
      sleighEnergy: Math.round(this.sleighEnergy),
      isBoosting: this.isBoosting,
      isDrainingEnergy: this.isDrainingEnergy,
      nextHouseCue,
      nextPortalCue,
      weather: this.currentWeather,
      weatherLabel: WEATHER_LABEL[this.currentWeather],
      knowledgeCollected: this.knowledgeCollected,
      knowledgeTotal: this.collectibles.length,
      nextQuestionInSec,
    });
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    const interactiveFocused = isInteractiveElementFocused();
    if (interactiveFocused) {
      // Allow Tab + Enter/Space and text typing on focused UI buttons/inputs without hijacking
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
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    if (!this.disposed) {
      this.callbacks.onWebGLContextLost?.();
    }
  };

  public dispose() {
    this.disposed = true;
    festiveAudio.stopFlightAmbience();
    festiveAudio.stopSoundtrack();
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);

    this.clearWorld();
    if (this.sleighRig) this.sleighRig.dispose();

    this.woodTex.dispose();
    this.woodNormalTex.dispose();
    this.roadTex.dispose();
    this.roadNormalTex.dispose();
    this.groundNormalTex.dispose();
    this.contactShadowTex.dispose();
    this.sparkleTex.dispose();
    this.smokePuffTex.dispose();
    this.snowCrystalTex.dispose();
    this.dustMoteTex.dispose();
    if (this.groundTex) this.groundTex.dispose();
    if (this.skyTex) this.skyTex.dispose();
    this.envRT.dispose();

    this.trailPoints.geometry.dispose();
    (this.trailPoints.material as THREE.Material).dispose();
    this.turnSnowPoints.geometry.dispose();
    (this.turnSnowPoints.material as THREE.Material).dispose();
    this.dustPoints.geometry.dispose();
    (this.dustPoints.material as THREE.Material).dispose();
    this.snowPoints.geometry.dispose();
    (this.snowPoints.material as THREE.Material).dispose();
    this.smokePoints.geometry.dispose();
    (this.smokePoints.material as THREE.Material).dispose();
    this.weatherClouds.geometry.dispose();
    this.weatherCloudMat.dispose();
    this.confettiMesh.geometry.dispose();
    (this.confettiMesh.material as THREE.Material).dispose();
    this.fireworkPoints.geometry.dispose();
    (this.fireworkPoints.material as THREE.Material).dispose();

    this.skyDome.geometry.dispose();
    (this.skyDome.material as THREE.Material).dispose();

    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
