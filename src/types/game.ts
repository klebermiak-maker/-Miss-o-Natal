export type GradeLevel = 1 | 2 | 3 | 4 | 5;

export type SubjectArea = 'portugues' | 'matematica' | 'ortografia_gramatica';

export type CameraMode = 'chase' | 'cinematic' | 'cockpit';

export type EngineRenderMode = '3d' | '2d';

export type GamePlayMode = 'aventura_completa' | 'aula_rapida';

export type DashboardGradeFilter = GradeLevel | 'all' | 'undefined_grade';

export type ActiveScreen =
  | 'start'
  | 'onboarding'
  | 'flight'
  | 'quick_lesson'
  | 'route_map'
  | 'treasure_map'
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

export type QuestionFormat =
  | 'multiple_choice'
  | 'true_false'
  | 'matching'
  | 'ordering'
  | 'fill_blank'
  | 'classification'
  | 'image_choice';

export interface QuestionVisualSpec {
  id: string;
  altText: string;
  caption?: string;
}

export interface MatchingPair {
  id: string;
  left: string;
  right: string;
}

export interface OrderingItem {
  id: string;
  label: string;
}

export interface ClassificationItem {
  id: string;
  label: string;
  categoryIndex: number;
}

export interface ImageChoiceOption {
  id: string;
  visualId: string;
  altText: string;
  caption?: string;
  isCorrect: boolean;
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
  /** Interactive closed-ended format (defaults to 'multiple_choice') */
  format?: QuestionFormat;
  /** Optional visual illustration that helps understand the prompt */
  promptVisual?: QuestionVisualSpec;
  /** Format 2: True / False */
  trueFalse?: {
    statement: string;
    isTrue: boolean;
  };
  /** Format 3: Matching pairs */
  matching?: {
    instruction?: string;
    pairs: MatchingPair[];
  };
  /** Format 4: Ordering sequence (items listed in correct target order; shuffled at runtime) */
  ordering?: {
    instruction?: string;
    correctOrder: OrderingItem[];
  };
  /** Format 5: Fill-in-the-blank(s) with selectable bank (segments.length === answers.length + 1) */
  fillBlank?: {
    segments: string[];
    answers: string[];
    bank: string[];
  };
  /** Format 6: Classification into categories */
  classification?: {
    categories: string[];
    items: ClassificationItem[];
  };
  /** Format 7: Image choice */
  imageChoice?: {
    options: ImageChoiceOption[];
  };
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
  grade?: GradeLevel;
  subject: SubjectArea;
  bnccCode: string;
  bnccSkill: string;
  cityName: string;
  correct: boolean;
  attemptsUsed: number;
  gameMode?: GamePlayMode | 'quiz_rapido';
}

export interface MissionStarRecord {
  id: string;
  cityId: string;
  cityName: string;
  cityIndex: number;
  timestamp: number;
  starsEarnedInMission: number;
  cumulativeStars: number;
  presentsDelivered: number;
  questionsCorrect: number;
  questionsTotal: number;
  grade?: GradeLevel;
  gameMode?: GamePlayMode;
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
  visitedCityIds?: string[];
  readTreasureIds?: string[];
  missionHistory?: MissionStarRecord[];
  sleighSpeedMultiplier?: number;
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

export type KnowledgeCollectibleKind = 'letter' | 'number';

export interface KnowledgeCollectibleFact {
  id: string;
  symbol: string;
  kind: KnowledgeCollectibleKind;
  title: string;
  curiosity: string;
  bonusStars: number;
  minGrade: GradeLevel;
  maxGrade: GradeLevel;
}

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
  isDrainingEnergy?: boolean;
  nextHouseCue?: NavigationTargetCue | null;
  nextPortalCue?: NavigationTargetCue | null;
  weather?: WeatherCondition;
  weatherLabel?: string;
  knowledgeCollected?: number;
  knowledgeTotal?: number;
  nextQuestionInSec?: number;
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
