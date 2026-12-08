export type GradeLevel = 1 | 2 | 3 | 4 | 5;

export type SubjectArea = 'portugues' | 'matematica' | 'ortografia_gramatica';

export type CameraMode = 'chase' | 'cinematic' | 'cockpit';

export type ActiveScreen =
  | 'onboarding'
  | 'flight'
  | 'route_map'
  | 'garage'
  | 'avatar'
  | 'dashboard';

export interface AvatarConfig {
  name: string;
  skinTone: string;
  hairStyle: 'curto' | 'cacheado' | 'longo' | 'trancas';
  hairColor: string;
  hatStyle: 'gorro_noel' | 'chapeu_cerrado' | 'tiara_rena' | 'boina_estrela';
  outfitColor: string;
  accessory: 'nenhum' | 'oculos' | 'cachecol' | 'estrela_dourada';
}

export interface SleighConfig {
  hullId: string;
  runnerId: string;
  trailId: string;
  wingId: string;
}

export interface SleighUpgradeItem {
  id: string;
  category: 'hull' | 'runner' | 'trail' | 'wing';
  name: string;
  description: string;
  cost: number;
  primaryColor: string;
  secondaryColor?: string;
  metalness?: number;
  roughness?: number;
}

export interface BNCCQuestion {
  id: string;
  grade: GradeLevel;
  subject: SubjectArea;
  bnccCode: string;
  bnccSkill: string;
  contextCity?: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export interface MissionCity {
  id: string;
  index: number;
  name: string;
  regionTag: string;
  kmFromItauba: number;
  landmarkName: string;
  landmarkType:
    | 'itauba_portal'
    | 'sinop_catedral'
    | 'sorriso_silos'
    | 'nobres_lagoa'
    | 'chapada_veu'
    | 'cuiaba_rosario';
  historicalNote: string;
  landscapeDescription: string;
  obstacleTheme: string;
  skyTopColor: string;
  skyHorizonColor: string;
  fogColor: string;
  groundColor: string;
  accentColor: string;
  requiredDeliveries: number;
  routeLength: number;
  rewardStars: number;
}

export interface AttemptRecord {
  id: string;
  timestamp: number;
  questionId: string;
  grade: GradeLevel;
  subject: SubjectArea;
  bnccCode: string;
  bnccSkill: string;
  cityName: string;
  correct: boolean;
  attemptsUsed: number;
}

export interface PlayerProgress {
  onboarded: boolean;
  grade: GradeLevel;
  avatar: AvatarConfig;
  sleigh: SleighConfig;
  unlockedSleighItems: string[];
  stars: number;
  totalStarsEarned: number;
  unlockedCityIndex: number;
  completedCityIds: string[];
  totalPresentsDelivered: number;
  currentStreak: number;
  bestStreak: number;
  attempts: AttemptRecord[];
  unlockedAchievementIds: string[];
  lastDailyTipClaimDate?: string;
}

export interface NavigationTargetCue {
  kind: 'house' | 'portal';
  label: string;
  isChallenge?: boolean;
  distanceM: number;
  direction: 'left' | 'center' | 'right';
  angleDeg: number;
}

export type WeatherCondition = 'clear' | 'cloudy' | 'light_snow';

export interface FlightHUDState {
  cityIndex: number;
  cityName: string;
  landmarkName: string;
  progressRatio: number;
  speedKmh: number;
  altitudeM: number;
  presentsDelivered: number;
  presentsRequired: number;
  portalsUnlocked: number;
  portalsTotal: number;
  shieldHealth: number;
  canDropGift: boolean;
  nearbyHouseLabel: string | null;
  nearbyLandmarkBanner: string | null;
  comboCount: number;
  paused: boolean;
  sleighEnergy: number;
  isBoosting: boolean;
  nextHouseCue?: NavigationTargetCue | null;
  nextPortalCue?: NavigationTargetCue | null;
  weather?: WeatherCondition;
  weatherLabel?: string;
}

export interface ActiveChallengePayload {
  kind: 'delivery' | 'portal';
  entityId: string;
  question: BNCCQuestion;
  title: string;
  subtitle: string;
}

export interface MissionSummary {
  city: MissionCity;
  presentsDelivered: number;
  portalsUnlocked: number;
  questionsCorrect: number;
  questionsTotal: number;
  starsEarned: number;
  isFinalJourneyComplete: boolean;
}
