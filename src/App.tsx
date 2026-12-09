import { useCallback, useEffect, useRef, useState } from 'react';
import { AchievementToast } from './components/AchievementToast';
import { ChallengeModal } from './components/ChallengeModal';
import { EducationalDashboard } from './components/EducationalDashboard';
import { FlightHUD } from './components/FlightHUD';
import { MissionSummaryModal, type PostcardFocusTarget } from './components/MissionSummaryModal';
import { OnboardingModal } from './components/OnboardingModal';
import { QuickLessonModal } from './components/QuickLessonModal';
import { RouteMapModal } from './components/RouteMapModal';
import { SleighGarageModal } from './components/SleighGarageModal';
import { StartScreen } from './components/StartScreen';
import { TreasureMapModal } from './components/TreasureMapModal';
import {
  findNewlyUnlockedAchievements,
  type AchievementDefinition,
} from './data/achievements';
import {
  pickPortalQuestionForCity,
  pickQuestionForGrade,
  shuffleArray,
} from './data/bnccQuestions';
import { DEFAULT_PROGRESS } from './data/customization';
import { getTodayDateKey } from './data/dailyTips';
import { buildBR163DistanceQuestion } from './data/distanceQuestions';
import { MATO_GROSSO_MISSIONS } from './data/missions';
import { festiveAudio } from './game/audio';
import { createResilientFlightEngine } from './game/createFlightEngine';
import {
  isTextEntryFocused,
  type FlightEngineCallbacks,
  type FlightEngineController,
} from './game/flightEngineTypes';
import {
  getLiveLegDistanceInfo,
  MatoGrossoMapsProvider,
  useMatoGrossoMaps,
  type ResolvedMatoGrossoRoute,
} from './game/matoGrossoRouteContext';
import { getCitySoundtrackTheme } from './game/soundtrackThemes';
import type {
  ActiveChallengePayload,
  ActiveScreen,
  AttemptRecord,
  AvatarConfig,
  BNCCQuestion,
  CameraMode,
  EngineRenderMode,
  FlightHUDState,
  GamePlayMode,
  GradeLevel,
  KnowledgeCollectibleFact,
  MissionCity,
  MissionStarRecord,
  MissionSummary,
  PlayerProgress,
  SleighUpgradeItem,
} from './types/game';

const STORAGE_KEY = 'natal_mato_grosso_3d_progress_v1';

function loadSavedProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      avatar: { ...DEFAULT_PROGRESS.avatar, ...(parsed.avatar || {}) },
      sleigh: { ...DEFAULT_PROGRESS.sleigh, ...(parsed.sleigh || {}) },
      unlockedSleighItems: Array.isArray(parsed.unlockedSleighItems)
        ? parsed.unlockedSleighItems
        : DEFAULT_PROGRESS.unlockedSleighItems,
      completedCityIds: Array.isArray(parsed.completedCityIds) ? parsed.completedCityIds : [],
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      unlockedAchievementIds: Array.isArray(parsed.unlockedAchievementIds)
        ? parsed.unlockedAchievementIds
        : [],
      visitedCityIds: Array.isArray(parsed.visitedCityIds)
        ? Array.from(new Set(['itauba', ...parsed.visitedCityIds]))
        : Array.from(
            new Set([
              'itauba',
              ...(Array.isArray(parsed.completedCityIds) ? parsed.completedCityIds : []),
            ]),
          ),
      readTreasureIds: Array.isArray(parsed.readTreasureIds) ? parsed.readTreasureIds : [],
      missionHistory: Array.isArray(parsed.missionHistory) ? parsed.missionHistory : [],
      sleighSpeedMultiplier:
        typeof parsed.sleighSpeedMultiplier === 'number' &&
        Number.isFinite(parsed.sleighSpeedMultiplier)
          ? Math.max(0.5, Math.min(1.2, parsed.sleighSpeedMultiplier))
          : 1.0,
    };
  } catch {
    return {
      ...DEFAULT_PROGRESS,
      visitedCityIds: ['itauba'],
      readTreasureIds: [],
      missionHistory: [],
      sleighSpeedMultiplier: 1.0,
    };
  }
}

function RouteDataRefSync({
  routeDataRef,
}: {
  routeDataRef: { current: ResolvedMatoGrossoRoute | null };
}) {
  const { routeData } = useMatoGrossoMaps();
  useEffect(() => {
    routeDataRef.current = routeData;
  }, [routeData, routeDataRef]);
  return null;
}

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(loadSavedProgress);
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('start');
  const [activeCityIndex, setActiveCityIndex] = useState<number>(() =>
    Math.min(loadSavedProgress().unlockedCityIndex, MATO_GROSSO_MISSIONS.length - 1),
  );
  const [renderMode, setRenderMode] = useState<EngineRenderMode>('3d');
  const [fallbackReason, setFallbackReason] = useState<string | null>(null);
  const [cameraMode, setCameraMode] = useState<CameraMode>('chase');
  const [muted, setMuted] = useState(false);
  const [musicMuted, setMusicMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);
  const [gmpQuotaDismissed, setGmpQuotaDismissed] = useState(false);
  const appContainerRef = useRef<HTMLDivElement | null>(null);

  // Tier 1 & Tier 2 Demo Key Quota Defense listener
  useEffect(() => {
    const onQuotaExceeded = () => {
      setGmpQuotaExceeded(true);
    };
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const [hud, setHud] = useState<FlightHUDState>(() => ({
    cityIndex: 0,
    cityName: MATO_GROSSO_MISSIONS[0].name,
    landmarkName: MATO_GROSSO_MISSIONS[0].landmarkName,
    progressRatio: 0,
    speedKmh: 115,
    altitudeM: 95,
    presentsDelivered: 0,
    presentsRequired: MATO_GROSSO_MISSIONS[0].requiredDeliveries,
    portalsUnlocked: 0,
    portalsTotal: 2,
    shieldHealth: 100,
    canDropGift: false,
    nearbyHouseLabel: null,
    nearbyLandmarkBanner: null,
    comboCount: 0,
    paused: false,
    sleighEnergy: 100,
    isBoosting: false,
  }));

  const [activeChallenge, setActiveChallenge] = useState<ActiveChallengePayload | null>(null);
  const [missionSummary, setMissionSummary] = useState<MissionSummary | null>(null);
  const [postcardFocusTarget, setPostcardFocusTarget] = useState<PostcardFocusTarget>('primary');
  const [overlayOriginScreen, setOverlayOriginScreen] = useState<ActiveScreen>('start');
  const [achievementQueue, setAchievementQueue] = useState<AchievementDefinition[]>([]);
  const [activeKnowledgeFact, setActiveKnowledgeFact] = useState<KnowledgeCollectibleFact | null>(
    null,
  );
  const knowledgeTimerRef = useRef<number | null>(null);

  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<FlightEngineController | null>(null);
  const progressRef = useRef<PlayerProgress>(progress);
  const activeScreenRef = useRef<ActiveScreen>(activeScreen);
  const activeCityRef = useRef<MissionCity>(MATO_GROSSO_MISSIONS[activeCityIndex]);
  const routeDataRef = useRef<ResolvedMatoGrossoRoute | null>(null);
  const hudProgressRef = useRef<number>(0);
  const deliveryChallengeCountRef = useRef<number>(0);
  const usedQuestionsRef = useRef<Set<string>>(new Set());
  const deliverySubjectBagRef = useRef<Array<'portugues' | 'matematica' | 'ortografia_gramatica'>>([]);
  const missionStatsRef = useRef<{
    questionsCorrect: number;
    questionsTotal: number;
    starsEarnedDuringFlight: number;
  }>({
    questionsCorrect: 0,
    questionsTotal: 0,
    starsEarnedDuringFlight: 0,
  });

  useEffect(() => {
    progressRef.current = progress;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }

    // Automatically unlock any newly achieved medals & award bonus stars
    const newlyUnlocked = findNewlyUnlockedAchievements(progress);
    if (newlyUnlocked.length > 0) {
      const bonusStars = newlyUnlocked.reduce((sum, item) => sum + item.rewardStars, 0);
      const newIds = newlyUnlocked.map((item) => item.id);
      festiveAudio.playPortalUnlock();
      setProgress((prev) => ({
        ...prev,
        stars: prev.stars + bonusStars,
        totalStarsEarned: prev.totalStarsEarned + bonusStars,
        unlockedAchievementIds: Array.from(new Set([...prev.unlockedAchievementIds, ...newIds])),
      }));
      setAchievementQueue((prev) => [...prev, ...newlyUnlocked]);
    }
  }, [progress]);

  // Auto-dismiss current achievement toast after 5 seconds
  useEffect(() => {
    if (achievementQueue.length === 0) return;
    const timer = window.setTimeout(() => {
      setAchievementQueue((prev) => prev.slice(1));
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [achievementQueue]);

  useEffect(() => {
    activeCityRef.current = MATO_GROSSO_MISSIONS[activeCityIndex] || MATO_GROSSO_MISSIONS[0];
  }, [activeCityIndex]);

  useEffect(() => {
    activeScreenRef.current = activeScreen;
  }, [activeScreen]);

  // Mount resilient 3D/2D FlightEngine ONCE in an isolated container so UI & Start screen work independently of WebGL
  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const initialCity = MATO_GROSSO_MISSIONS[activeCityIndex] || MATO_GROSSO_MISSIONS[0];

    const buildEngineCallbacks = (): FlightEngineCallbacks => ({
        onHudUpdate: (nextHud) => {
          hudProgressRef.current = nextHud.progressRatio;
          setHud(nextHud);
        },
        onGiftDeliveredDirect: () => {
          missionStatsRef.current.starsEarnedDuringFlight += 15;
          setProgress((prev) => ({
            ...prev,
            stars: prev.stars + 15,
            totalStarsEarned: prev.totalStarsEarned + 15,
            totalPresentsDelivered: prev.totalPresentsDelivered + 1,
          }));
        },
        onKnowledgeCollected: (fact) => {
          missionStatsRef.current.starsEarnedDuringFlight += fact.bonusStars;
          setProgress((prev) => ({
            ...prev,
            stars: prev.stars + fact.bonusStars,
            totalStarsEarned: prev.totalStarsEarned + fact.bonusStars,
          }));
          setActiveKnowledgeFact(fact);
          if (knowledgeTimerRef.current !== null) {
            window.clearTimeout(knowledgeTimerRef.current);
          }
          knowledgeTimerRef.current = window.setTimeout(() => {
            setActiveKnowledgeFact(null);
            knowledgeTimerRef.current = null;
          }, 6500);
        },
        onRequestDeliveryChallenge: (houseId, houseLabel) => {
          setActiveKnowledgeFact(null);
          const currentGrade = progressRef.current.grade;
          const challengeIdx = deliveryChallengeCountRef.current;
          deliveryChallengeCountRef.current += 1;

          // For 3º, 4º, and 5º ano students, alternate real BR-163 distance & travel-time
          // challenges grounded in the live Google Maps Routes API data before releasing the gift
          let distanceQuestion: BNCCQuestion | null = null;
          if (currentGrade >= 3 && challengeIdx % 2 === 0) {
            const legInfo = getLiveLegDistanceInfo(
              routeDataRef.current,
              activeCityRef.current.index,
              hudProgressRef.current,
            );
            distanceQuestion = buildBR163DistanceQuestion(
              currentGrade,
              legInfo,
              routeDataRef.current,
              usedQuestionsRef.current,
            );
          }

          if (distanceQuestion) {
            usedQuestionsRef.current.add(distanceQuestion.id);
            setActiveChallenge({
              kind: 'delivery',
              entityId: houseId,
              question: distanceQuestion,
              title: `Cálculo de Rota BR-163 · ${houseLabel}`,
              subtitle:
                'Resolva o desafio de distância ou tempo de viagem do Painel de Bordo para liberar a entrega!',
            });
            return;
          }

          if (deliverySubjectBagRef.current.length === 0) {
            deliverySubjectBagRef.current = shuffleArray([
              'portugues',
              'matematica',
              'portugues',
              'matematica',
              'ortografia_gramatica',
            ]);
          }
          const subject = deliverySubjectBagRef.current.pop() || 'portugues';
          const question = pickQuestionForGrade(
            currentGrade,
            subject,
            usedQuestionsRef.current,
          );
          usedQuestionsRef.current.add(question.id);
          setActiveChallenge({
            kind: 'delivery',
            entityId: houseId,
            question,
            title: `Entrega Especial · ${houseLabel}`,
            subtitle: 'Resolva o desafio da BNCC para concluir a entrega e ganhar estrelas natalinas!',
          });
        },
        onRequestPortalChallenge: (portalId, portalLabel) => {
          setActiveKnowledgeFact(null);
          const question = pickPortalQuestionForCity(
            progressRef.current.grade,
            activeCityRef.current.id,
            usedQuestionsRef.current,
          );
          usedQuestionsRef.current.add(question.id);
          setActiveChallenge({
            kind: 'portal',
            entityId: portalId,
            question,
            title: portalLabel,
            subtitle: 'Vença o desafio de Ortografia e Gramática para desbloquear a passagem!',
          });
        },
        onMissionReachedEnd: ({ presentsDelivered, portalsUnlocked }) => {
          const city = activeCityRef.current;
          const bonusForDeliveries = presentsDelivered * 15;
          const starsEarned = city.rewardStars + bonusForDeliveries;
          const nextUnlocked = Math.min(
            MATO_GROSSO_MISSIONS.length - 1,
            Math.max(progressRef.current.unlockedCityIndex, city.index + 1),
          );

          const missionTotalStarsEarned =
            missionStatsRef.current.starsEarnedDuringFlight + starsEarned;
          const qCorrect = missionStatsRef.current.questionsCorrect;
          const qTotal = missionStatsRef.current.questionsTotal;

          setProgress((prev) => {
            const completed = prev.completedCityIds.includes(city.id)
              ? prev.completedCityIds
              : [...prev.completedCityIds, city.id];
            const visited = Array.from(new Set([...(prev.visitedCityIds || ['itauba']), city.id]));
            const nextTotalStars = prev.totalStarsEarned + starsEarned;
            const historyEntry: MissionStarRecord = {
              id: `mh_${Date.now()}_${city.id}`,
              cityId: city.id,
              cityName: city.name,
              cityIndex: city.index,
              timestamp: Date.now(),
              starsEarnedInMission: missionTotalStarsEarned,
              cumulativeStars: nextTotalStars,
              presentsDelivered,
              questionsCorrect: qCorrect,
              questionsTotal: qTotal,
              grade: prev.grade,
              gameMode: 'aventura_completa',
            };
            const nextHistory = [...(prev.missionHistory || []), historyEntry].slice(-30);
            return {
              ...prev,
              stars: prev.stars + starsEarned,
              totalStarsEarned: nextTotalStars,
              unlockedCityIndex: nextUnlocked,
              completedCityIds: completed,
              visitedCityIds: visited,
              missionHistory: nextHistory,
            };
          });

          setPostcardFocusTarget('primary');
          setMissionSummary({
            city,
            presentsDelivered,
            portalsUnlocked,
            questionsCorrect: missionStatsRef.current.questionsCorrect,
            questionsTotal: missionStatsRef.current.questionsTotal,
            starsEarned,
            isFinalJourneyComplete: city.index === MATO_GROSSO_MISSIONS.length - 1,
          });
        },
        onWebGLContextLost: () => {
          if (engineRef.current?.renderMode === '2d') return;
          engineRef.current?.dispose();
          const currentCity = activeCityRef.current || MATO_GROSSO_MISSIONS[0];
          const fallback = createResilientFlightEngine(
            mountEl,
            currentCity,
            progressRef.current.sleigh,
            progressRef.current.avatar,
            buildEngineCallbacks(),
            { force2D: true },
          );
          fallback.engine.setGrade(progressRef.current.grade);
          fallback.engine.setBaseSpeedMultiplier(progressRef.current.sleighSpeedMultiplier ?? 1.0);
          if (activeScreenRef.current === 'flight') {
            fallback.engine.loadMission(currentCity, 'flight', progressRef.current.grade);
          }
          engineRef.current = fallback.engine;
          setRenderMode('2d');
          setFallbackReason('Contexto WebGL perdido durante a execução');
        },
      });

    const created = createResilientFlightEngine(
      mountEl,
      initialCity,
      progressRef.current.sleigh,
      progressRef.current.avatar,
      buildEngineCallbacks(),
    );

    created.engine.setGrade(progressRef.current.grade);
    created.engine.setBaseSpeedMultiplier(progressRef.current.sleighSpeedMultiplier ?? 1.0);
    engineRef.current = created.engine;
    setRenderMode(created.renderMode);
    setFallbackReason(created.fallbackReason);

    return () => {
      if (knowledgeTimerRef.current !== null) {
        window.clearTimeout(knowledgeTimerRef.current);
      }
      engineRef.current?.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep 3D sleigh, avatar, grade & default flight speed synchronized
  useEffect(() => {
    engineRef.current?.updateCustomization(progress.sleigh, progress.avatar);
  }, [progress.sleigh, progress.avatar]);

  useEffect(() => {
    engineRef.current?.setGrade(progress.grade);
  }, [progress.grade]);

  useEffect(() => {
    engineRef.current?.setBaseSpeedMultiplier(progress.sleighSpeedMultiplier ?? 1.0);
  }, [progress.sleighSpeedMultiplier]);

  // Switch engine between turntable showcase mode and active flight based on current screen
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (activeScreen === 'flight') {
      engine.setMode('flight');
      engine.setPaused(Boolean(activeChallenge || missionSummary));
    } else if (
      activeScreen === 'start' ||
      activeScreen === 'garage' ||
      activeScreen === 'onboarding' ||
      activeScreen === 'avatar'
    ) {
      engine.setMode('showcase');
    } else {
      engine.setPaused(true);
    }
  }, [activeScreen, activeChallenge, missionSummary]);

  // Sync regional Mato Grosso + Christmas soundtrack volume/ducking with screen & pause state
  useEffect(() => {
    const city = MATO_GROSSO_MISSIONS[activeCityIndex] || MATO_GROSSO_MISSIONS[0];
    festiveAudio.setCitySoundtrack(city.id);
    if (activeScreen === 'flight' && !activeChallenge && !missionSummary && !hud.paused) {
      festiveAudio.setSoundtrackMode('flight');
    } else {
      festiveAudio.setSoundtrackMode('ducked');
    }
  }, [activeCityIndex, activeScreen, activeChallenge, missionSummary, hud.paused]);

  const enterFullscreen = useCallback(() => {
    if (typeof document === 'undefined') return;
    if (document.fullscreenElement) return;
    const target = (appContainerRef.current || document.documentElement) as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };
    try {
      if (typeof target.requestFullscreen === 'function') {
        void target.requestFullscreen().catch(() => {});
      } else if (typeof target.webkitRequestFullscreen === 'function') {
        target.webkitRequestFullscreen();
      }
    } catch {
      // Ignore fullscreen restrictions in embedded contexts
    }
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    if (typeof document === 'undefined') return;
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    try {
      if (doc.fullscreenElement || doc.webkitFullscreenElement) {
        if (typeof doc.exitFullscreen === 'function') {
          void doc.exitFullscreen().catch(() => {});
        } else if (typeof doc.webkitExitFullscreen === 'function') {
          doc.webkitExitFullscreen();
        }
      } else {
        enterFullscreen();
      }
    } catch {
      // Ignore fullscreen restrictions
    }
  }, [enterFullscreen]);

  useEffect(() => {
    const syncFullscreen = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null };
      setIsFullscreen(Boolean(doc.fullscreenElement || doc.webkitFullscreenElement));
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyF' && !isTextEntryFocused()) {
        handleToggleFullscreen();
      }
    };
    document.addEventListener('fullscreenchange', syncFullscreen);
    document.addEventListener('webkitfullscreenchange', syncFullscreen);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen);
      document.removeEventListener('webkitfullscreenchange', syncFullscreen);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [handleToggleFullscreen]);

  const startMission = useCallback(
    (city: MissionCity) => {
      enterFullscreen();
      setActiveCityIndex(city.index);
      activeCityRef.current = city;
      deliveryChallengeCountRef.current = 0;
      hudProgressRef.current = 0;
      missionStatsRef.current = {
        questionsCorrect: 0,
        questionsTotal: 0,
        starsEarnedDuringFlight: 0,
      };
      setMissionSummary(null);
      setPostcardFocusTarget('primary');
      setActiveChallenge(null);
      setActiveKnowledgeFact(null);
      setProgress((prev) => {
        const currentVisited = prev.visitedCityIds || ['itauba'];
        if (currentVisited.includes(city.id)) return prev;
        return {
          ...prev,
          visitedCityIds: [...currentVisited, city.id],
        };
      });
      setActiveScreen('flight');
      engineRef.current?.loadMission(city, 'flight', progressRef.current.grade);
    },
    [enterFullscreen],
  );

  const openOverlayScreen = useCallback(
    (target: 'dashboard' | 'garage', postcardTarget?: PostcardFocusTarget) => {
      if (activeScreenRef.current !== 'dashboard' && activeScreenRef.current !== 'garage') {
        setOverlayOriginScreen(activeScreenRef.current);
      }
      if (postcardTarget) {
        setPostcardFocusTarget(postcardTarget);
      }
      setActiveScreen(target);
    },
    [],
  );

  const closeOverlayScreen = useCallback(() => {
    setActiveScreen(overlayOriginScreen);
  }, [overlayOriginScreen]);

  const handleStartFromTitle = useCallback(
    (grade: GradeLevel, studentName: string, mode: GamePlayMode = 'aventura_completa') => {
      const nextCity =
        MATO_GROSSO_MISSIONS[
          Math.min(progressRef.current.unlockedCityIndex, MATO_GROSSO_MISSIONS.length - 1)
        ] || MATO_GROSSO_MISSIONS[0];
      setProgress((prev) => ({
        ...prev,
        onboarded: true,
        grade,
        avatar: {
          ...prev.avatar,
          name: studentName.trim() || prev.avatar.name || 'Ajudante',
        },
      }));
      progressRef.current = {
        ...progressRef.current,
        onboarded: true,
        grade,
        avatar: {
          ...progressRef.current.avatar,
          name: studentName.trim() || progressRef.current.avatar.name || 'Ajudante',
        },
      };
      if (mode === 'aula_rapida') {
        setMissionSummary(null);
        setActiveChallenge(null);
        setActiveScreen('quick_lesson');
      } else {
        startMission(nextCity);
      }
    },
    [startMission],
  );

  const handleOnboardingComplete = useCallback(
    (grade: GradeLevel, avatar: AvatarConfig) => {
      const wasOnboarded = progressRef.current.onboarded;
      setProgress((prev) => ({
        ...prev,
        onboarded: true,
        grade,
        avatar,
      }));
      if (!wasOnboarded) {
        startMission(MATO_GROSSO_MISSIONS[0]);
      } else {
        setActiveScreen('flight');
      }
    },
    [startMission],
  );

  const handleChallengeResolve = useCallback(
    ({ correctOnFirstTry, attemptsUsed }: { correctOnFirstTry: boolean; attemptsUsed: number }) => {
      if (!activeChallenge) return;
      const { question, kind, entityId } = activeChallenge;
      const reward = correctOnFirstTry ? 45 : 25;

      missionStatsRef.current.questionsTotal += 1;
      missionStatsRef.current.starsEarnedDuringFlight += reward;
      if (correctOnFirstTry) {
        missionStatsRef.current.questionsCorrect += 1;
      }

      const record: AttemptRecord = {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        timestamp: Date.now(),
        questionId: question.id,
        grade: question.grade,
        subject: question.subject,
        bnccCode: question.bnccCode,
        bnccSkill: question.bnccSkill,
        cityName: activeCityRef.current.name,
        correct: correctOnFirstTry,
        attemptsUsed,
        gameMode: 'aventura_completa',
      };

      setProgress((prev) => {
        const nextStreak = correctOnFirstTry ? prev.currentStreak + 1 : 0;
        return {
          ...prev,
          stars: prev.stars + reward,
          totalStarsEarned: prev.totalStarsEarned + reward,
          totalPresentsDelivered:
            kind === 'delivery' ? prev.totalPresentsDelivered + 1 : prev.totalPresentsDelivered,
          currentStreak: nextStreak,
          bestStreak: Math.max(prev.bestStreak, nextStreak),
          attempts: [record, ...prev.attempts].slice(0, 120),
        };
      });

      setActiveChallenge(null);

      const wrongAttempts = Math.max(0, attemptsUsed - 1);
      if (kind === 'delivery') {
        engineRef.current?.completeDeliveryChallenge(entityId, correctOnFirstTry, wrongAttempts);
      } else {
        engineRef.current?.unlockPortal(entityId, wrongAttempts);
      }
    },
    [activeChallenge],
  );

  const handleUnlockOrEquipSleigh = useCallback((item: SleighUpgradeItem) => {
    setProgress((prev) => {
      const alreadyUnlocked = prev.unlockedSleighItems.includes(item.id);
      if (!alreadyUnlocked && prev.stars < item.cost) {
        return prev;
      }
      if (!alreadyUnlocked) {
        festiveAudio.playPurchase();
      }
      const nextSleigh = { ...prev.sleigh };
      if (item.category === 'hull') nextSleigh.hullId = item.id;
      else if (item.category === 'runner') nextSleigh.runnerId = item.id;
      else if (item.category === 'trail') nextSleigh.trailId = item.id;
      else nextSleigh.wingId = item.id;

      return {
        ...prev,
        stars: alreadyUnlocked ? prev.stars : prev.stars - item.cost,
        unlockedSleighItems: alreadyUnlocked
          ? prev.unlockedSleighItems
          : [...prev.unlockedSleighItems, item.id],
        sleigh: nextSleigh,
      };
    });
  }, []);

  const handleCycleCamera = useCallback(() => {
    setCameraMode((prev) => {
      const order: CameraMode[] = ['chase', 'cinematic', 'cockpit'];
      const next = order[(order.indexOf(prev) + 1) % order.length];
      engineRef.current?.setCameraMode(next);
      return next;
    });
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      festiveAudio.setMuted(next);
      return next;
    });
  }, []);

  const handleToggleMusic = useCallback(() => {
    festiveAudio.unlock();
    setMusicMuted((prev) => {
      const next = !prev;
      festiveAudio.setMusicMuted(next);
      return next;
    });
  }, []);

  useEffect(() => {
    const onMusicKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyM' && !isTextEntryFocused()) {
        handleToggleMusic();
      }
    };
    window.addEventListener('keydown', onMusicKey);
    return () => window.removeEventListener('keydown', onMusicKey);
  }, [handleToggleMusic]);

  const handleTogglePause = useCallback(() => {
    const nextPaused = !hud.paused;
    engineRef.current?.setPaused(nextPaused);
  }, [hud.paused]);

  const handleChangeGrade = useCallback((grade: GradeLevel) => {
    setProgress((prev) => ({ ...prev, grade }));
  }, []);

  const handleChangeSleighSpeed = useCallback((multiplier: number) => {
    const clamped = Math.round(Math.max(0.5, Math.min(1.2, multiplier)) * 100) / 100;
    setProgress((prev) => ({ ...prev, sleighSpeedMultiplier: clamped }));
  }, []);

  const todayDateKey = getTodayDateKey();
  const claimedDailyTipToday = progress.lastDailyTipClaimDate === todayDateKey;

  const handleClaimDailyTipBonus = useCallback(() => {
    const today = getTodayDateKey();
    setProgress((prev) => {
      if (prev.lastDailyTipClaimDate === today) return prev;
      festiveAudio.playCorrectAnswer();
      return {
        ...prev,
        stars: prev.stars + 15,
        totalStarsEarned: prev.totalStarsEarned + 15,
        lastDailyTipClaimDate: today,
      };
    });
  }, []);

  const handleQuickQuizAnswer = useCallback(
    ({
      question,
      correct,
      starsAwarded,
    }: {
      question: BNCCQuestion;
      correct: boolean;
      starsAwarded: number;
    }) => {
      const record: AttemptRecord = {
        id: `quiz_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        timestamp: Date.now(),
        questionId: question.id,
        grade: question.grade,
        subject: question.subject,
        bnccCode: question.bnccCode,
        bnccSkill: question.bnccSkill,
        cityName: 'Quiz Rápido',
        correct,
        attemptsUsed: 1,
        gameMode: 'quiz_rapido',
      };

      setProgress((prev) => {
        const nextStreak = correct ? prev.currentStreak + 1 : 0;
        return {
          ...prev,
          stars: prev.stars + starsAwarded,
          totalStarsEarned: prev.totalStarsEarned + starsAwarded,
          currentStreak: nextStreak,
          bestStreak: Math.max(prev.bestStreak, nextStreak),
          attempts: [record, ...prev.attempts].slice(0, 120),
        };
      });
    },
    [],
  );

  const handleQuickLessonStopAttempt = useCallback(
    ({
      city,
      question,
      correct,
      starsEarned,
      isFinalStop,
      totalHits,
      totalStops,
      totalStarsEarned,
    }: {
      city: MissionCity;
      question: BNCCQuestion;
      correct: boolean;
      starsEarned: number;
      isFinalStop: boolean;
      totalHits: number;
      totalStops: number;
      totalStarsEarned: number;
    }) => {
      const record: AttemptRecord = {
        id: `ql_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        timestamp: Date.now(),
        questionId: question.id,
        grade: question.grade,
        subject: question.subject,
        bnccCode: question.bnccCode,
        bnccSkill: question.bnccSkill,
        cityName: city.name,
        correct,
        attemptsUsed: 1,
        gameMode: 'aula_rapida',
      };

      setProgress((prev) => {
        const nextStreak = correct ? prev.currentStreak + 1 : 0;
        const nextTotalStars = prev.totalStarsEarned + starsEarned;
        const visited = Array.from(new Set([...(prev.visitedCityIds || ['itauba']), city.id]));
        let nextHistory = prev.missionHistory || [];
        if (isFinalStop) {
          const historyEntry: MissionStarRecord = {
            id: `ql_run_${Date.now()}`,
            cityId: city.id,
            cityName: 'Rota Itaúba–Cuiabá (Aula rápida)',
            cityIndex: city.index,
            timestamp: Date.now(),
            starsEarnedInMission: totalStarsEarned,
            cumulativeStars: nextTotalStars,
            presentsDelivered: totalHits,
            questionsCorrect: totalHits,
            questionsTotal: totalStops,
            grade: prev.grade,
            gameMode: 'aula_rapida',
          };
          nextHistory = [...nextHistory, historyEntry].slice(-30);
        }
        return {
          ...prev,
          stars: prev.stars + starsEarned,
          totalStarsEarned: nextTotalStars,
          currentStreak: nextStreak,
          bestStreak: Math.max(prev.bestStreak, nextStreak),
          visitedCityIds: visited,
          attempts: [record, ...prev.attempts].slice(0, 120),
          missionHistory: nextHistory,
        };
      });
    },
    [],
  );

  const handleQuickQuizRoundBonus = useCallback((bonusStars: number) => {
    if (bonusStars <= 0) return;
    setProgress((prev) => ({
      ...prev,
      stars: prev.stars + bonusStars,
      totalStarsEarned: prev.totalStarsEarned + bonusStars,
    }));
  }, []);

  const handleClaimTreasureRead = useCallback((cityId: string) => {
    setProgress((prev) => {
      const readList = prev.readTreasureIds || [];
      if (readList.includes(cityId)) return prev;
      festiveAudio.playKnowledgeCollect();
      return {
        ...prev,
        stars: prev.stars + 10,
        totalStarsEarned: prev.totalStarsEarned + 10,
        readTreasureIds: [...readList, cityId],
      };
    });
  }, []);

  const isEarlyLiteracyGrade = progress.grade === 1 || progress.grade === 2;

  return (
    <MatoGrossoMapsProvider quotaExceeded={gmpQuotaExceeded}>
      <RouteDataRefSync routeDataRef={routeDataRef} />
      <div
        ref={appContainerRef}
        data-uppercase-mode={isEarlyLiteracyGrade ? 'true' : 'false'}
        className={`relative w-screen h-screen overflow-hidden bg-[#0c1322] ${
          isEarlyLiteracyGrade ? 'early-literacy-uppercase' : ''
        }`}
      >
        {/* Mandatory Case A Demo Key Quota Defense Warning Banner */}
        {gmpQuotaExceeded && !gmpQuotaDismissed && (
          <div
            role="alert"
            className="fixed top-0 inset-x-0 z-50 bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-3 shadow-md"
          >
            <span>
              Limite diário da chave de demonstração do Google Maps atingido. O Atlas Ilustrado continua disponível normalmente.{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                Saiba como configurar sua própria chave
              </a>
            </span>
            <button
              type="button"
              onClick={() => setGmpQuotaDismissed(true)}
              className="px-2 py-0.5 rounded border border-amber-300 bg-amber-100 hover:bg-amber-200 text-amber-950 font-medium"
            >
              Fechar
            </button>
          </div>
        )}

        {/* Dedicated isolated 3D WebGL or 2D Canvas container (100vw x 100vh) */}
        <div
          ref={canvasMountRef}
          data-render-mode={renderMode}
          className="fixed inset-0 z-0 w-full h-full bg-gradient-to-b from-[#0a1228] via-[#112142] to-[#0b1322]"
        />

      {/* Independent Start Screen with Iniciar button (works regardless of WebGL / 3D status) */}
      {activeScreen === 'start' && (
        <StartScreen
          initialGrade={progress.grade}
          initialAvatar={progress.avatar}
          nextCity={
            MATO_GROSSO_MISSIONS[
              Math.min(progress.unlockedCityIndex, MATO_GROSSO_MISSIONS.length - 1)
            ] || MATO_GROSSO_MISSIONS[0]
          }
          completedCount={progress.completedCityIds.length}
          stars={progress.stars}
          renderMode={renderMode}
          fallbackReason={fallbackReason}
          claimedDailyTipToday={claimedDailyTipToday}
          onClaimDailyTipBonus={handleClaimDailyTipBonus}
          onChangeGrade={handleChangeGrade}
          onStart={handleStartFromTitle}
          onOpenAvatar={() => setActiveScreen('avatar')}
          onOpenRouteMap={() => setActiveScreen('route_map')}
          onOpenDashboard={() => openOverlayScreen('dashboard')}
        />
      )}

      {/* Modo Aula Rápida (6 paradas: Itaúba a Cuiabá) */}
      {activeScreen === 'quick_lesson' && (
        <QuickLessonModal
          grade={progress.grade}
          studentName={progress.avatar.name}
          progress={progress}
          onRecordStopAttempt={handleQuickLessonStopAttempt}
          onOpenDashboard={() => openOverlayScreen('dashboard')}
          onRestartQuickLesson={() => {}}
          onBackToStart={() => setActiveScreen('start')}
        />
      )}

      {/* Active Flight HUD */}
      {activeScreen === 'flight' && !activeChallenge && !missionSummary && (
        <FlightHUD
          hud={hud}
          renderMode={renderMode}
          stars={progress.stars}
          grade={progress.grade}
          avatar={progress.avatar}
          cameraMode={cameraMode}
          muted={muted}
          musicMuted={musicMuted}
          soundtrackTitle={
            getCitySoundtrackTheme((MATO_GROSSO_MISSIONS[activeCityIndex] || MATO_GROSSO_MISSIONS[0]).id).title
          }
          isFullscreen={isFullscreen}
          sleighSpeedMultiplier={progress.sleighSpeedMultiplier ?? 1.0}
          activeKnowledgeFact={activeKnowledgeFact}
          onDismissKnowledgeFact={() => {
            if (knowledgeTimerRef.current !== null) {
              window.clearTimeout(knowledgeTimerRef.current);
              knowledgeTimerRef.current = null;
            }
            setActiveKnowledgeFact(null);
          }}
          onChangeSleighSpeed={handleChangeSleighSpeed}
          onDropGift={() => engineRef.current?.triggerGiftDrop()}
          onJumpToNextChallenge={() => {
            engineRef.current?.jumpToNextChallenge();
          }}
          onTogglePause={handleTogglePause}
          onCycleCamera={handleCycleCamera}
          onToggleMute={handleToggleMute}
          onToggleMusic={handleToggleMusic}
          onToggleFullscreen={handleToggleFullscreen}
          onOpenMap={() => setActiveScreen('route_map')}
          onOpenTreasureMap={() => setActiveScreen('treasure_map')}
          onOpenGarage={() => openOverlayScreen('garage')}
          onOpenAvatar={() => setActiveScreen('avatar')}
          onOpenDashboard={() => openOverlayScreen('dashboard')}
          onVirtualInput={(patch) => engineRef.current?.setVirtualInput(patch)}
        />
      )}

      {/* Initial Grade Selection & Avatar Customization Onboarding */}
      {activeScreen === 'onboarding' && (
        <OnboardingModal
          mode="onboarding"
          initialGrade={progress.grade}
          initialAvatar={progress.avatar}
          claimedDailyTipToday={claimedDailyTipToday}
          onClaimDailyTipBonus={handleClaimDailyTipBonus}
          onComplete={handleOnboardingComplete}
        />
      )}

      {/* Standalone Avatar Editor */}
      {activeScreen === 'avatar' && (
        <OnboardingModal
          mode="edit_avatar"
          initialGrade={progress.grade}
          initialAvatar={progress.avatar}
          onComplete={handleOnboardingComplete}
          onCancel={() => setActiveScreen(progress.onboarded ? 'flight' : 'start')}
        />
      )}

      {/* Mato Grosso Route Map (Itaúba -> Cuiabá) */}
      {activeScreen === 'route_map' && (
        <RouteMapModal
          unlockedCityIndex={progress.unlockedCityIndex}
          completedCityIds={progress.completedCityIds}
          activeCityIndex={activeCityIndex}
          claimedDailyTipToday={claimedDailyTipToday}
          onClaimDailyTipBonus={handleClaimDailyTipBonus}
          onSelectMission={startMission}
          onOpenTreasureMap={() => setActiveScreen('treasure_map')}
          onClose={() => setActiveScreen(progress.onboarded ? 'flight' : 'start')}
        />
      )}

      {/* Interactive Mato Grosso Historical Treasure Map & Mini-Articles */}
      {activeScreen === 'treasure_map' && (
        <TreasureMapModal
          unlockedCityIndex={progress.unlockedCityIndex}
          completedCityIds={progress.completedCityIds}
          visitedCityIds={progress.visitedCityIds || ['itauba']}
          readTreasureIds={progress.readTreasureIds || []}
          activeCityIndex={activeCityIndex}
          onSelectMission={startMission}
          onClaimTreasureRead={handleClaimTreasureRead}
          onOpenRouteMap={() => setActiveScreen('route_map')}
          onClose={() => setActiveScreen(progress.onboarded ? 'flight' : 'start')}
        />
      )}

      {/* Sleigh Customization Workshop (Live 3D/2D Showcase) */}
      {activeScreen === 'garage' && (
        <SleighGarageModal
          renderMode={renderMode}
          stars={progress.stars}
          sleigh={progress.sleigh}
          unlockedIds={progress.unlockedSleighItems}
          onUnlockOrEquip={handleUnlockOrEquipSleigh}
          onClose={closeOverlayScreen}
        />
      )}

      {/* BNCC Educational Performance Dashboard */}
      {activeScreen === 'dashboard' && (
        <EducationalDashboard
          progress={progress}
          onChangeGrade={handleChangeGrade}
          onQuickQuizAnswer={handleQuickQuizAnswer}
          onQuickQuizRoundBonus={handleQuickQuizRoundBonus}
          onClose={closeOverlayScreen}
        />
      )}

      {/* BNCC Delivery & Spelling/Grammar Portal Challenge Modal */}
      {activeChallenge && (
        <ChallengeModal
          key={activeChallenge.entityId + activeChallenge.question.id}
          challenge={activeChallenge}
          currentEnergy={hud.sleighEnergy}
          onResolve={handleChallengeResolve}
        />
      )}

      {/* Mission Complete & Journey Complete Celebration Modal (preserved while viewing Dashboard/Oficina) */}
      {missionSummary && activeScreen === 'flight' && (
        <MissionSummaryModal
          summary={missionSummary}
          hasNextCity={missionSummary.city.index < MATO_GROSSO_MISSIONS.length - 1}
          initialFocusTarget={postcardFocusTarget}
          onNextCity={() => {
            const nextCity = MATO_GROSSO_MISSIONS[missionSummary.city.index + 1];
            if (nextCity) startMission(nextCity);
          }}
          onReplayCity={() => startMission(missionSummary.city)}
          onOpenGarage={() => {
            openOverlayScreen('garage', 'garage');
          }}
          onOpenDashboard={() => {
            openOverlayScreen('dashboard', 'dashboard');
          }}
        />
      )}
      {/* Newly Unlocked Achievement Notification */}
      {achievementQueue.length > 0 && (
        <AchievementToast
          achievement={achievementQueue[0]}
          onViewDashboard={() => {
            setAchievementQueue((prev) => prev.slice(1));
            openOverlayScreen('dashboard');
          }}
          onDismiss={() => setAchievementQueue((prev) => prev.slice(1))}
        />
      )}
      </div>
    </MatoGrossoMapsProvider>
  );
}
