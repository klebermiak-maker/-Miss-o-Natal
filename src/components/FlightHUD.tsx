import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BarChart3,
  BookOpen,
  Calculator,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Cloud,
  Compass,
  Gauge,
  Gift,
  Globe2,
  KeyRound,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  MoonStar,
  Music,
  Navigation2,
  Paintbrush,
  Pause,
  Play,
  Route,
  SlidersHorizontal,
  Snowflake,
  Sparkles,
  Star,
  User,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  getLiveLegDistanceInfo,
  useMatoGrossoMaps,
} from '../game/matoGrossoRouteContext';
import { isTextEntryFocused } from '../game/flightEngineTypes';
import type {
  AvatarConfig,
  CameraMode,
  EngineRenderMode,
  FlightHUDState,
  GradeLevel,
  KnowledgeCollectibleFact,
} from '../types/game';
import { AvatarPreview } from './AvatarPreview';
import { MatoGrossoGoogleMap } from './MatoGrossoGoogleMap';

interface FlightHUDProps {
  hud: FlightHUDState;
  renderMode?: EngineRenderMode;
  stars: number;
  grade: GradeLevel;
  avatar: AvatarConfig;
  cameraMode: CameraMode;
  muted: boolean;
  musicMuted: boolean;
  soundtrackTitle: string;
  isFullscreen: boolean;
  sleighSpeedMultiplier: number;
  activeKnowledgeFact: KnowledgeCollectibleFact | null;
  onDismissKnowledgeFact: () => void;
  onChangeSleighSpeed: (multiplier: number) => void;
  onDropGift: () => void;
  onJumpToNextChallenge: () => void;
  onTogglePause: () => void;
  onCycleCamera: () => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onToggleFullscreen: () => void;
  onOpenMap: () => void;
  onOpenTreasureMap: () => void;
  onOpenGarage: () => void;
  onOpenAvatar: () => void;
  onOpenDashboard: () => void;
  onVirtualInput: (patch: {
    left?: boolean;
    right?: boolean;
    up?: boolean;
    down?: boolean;
    boost?: boolean;
  }) => void;
}

export function formatPresentsProgressLabel(delivered: number, required: number): string {
  if (delivered > required) {
    return `${delivered} entregues · meta de ${required}`;
  }
  return `${delivered} entregues · meta de ${required}`;
}

export function formatRoundedEnergyDelta(delta: number): string {
  const rounded = Math.round(delta);
  const sign = rounded >= 0 ? '+' : '';
  return `${sign}${rounded}% de energia`;
}

const CAMERA_LABEL: Record<CameraMode, string> = {
  chase: 'Perseguição',
  cinematic: 'Cinemática',
  cockpit: 'Cabine',
};

export function FlightHUD({
  hud,
  renderMode = '3d',
  stars,
  grade,
  avatar,
  cameraMode,
  muted,
  musicMuted,
  soundtrackTitle,
  isFullscreen,
  sleighSpeedMultiplier,
  activeKnowledgeFact,
  onDismissKnowledgeFact,
  onChangeSleighSpeed,
  onDropGift,
  onJumpToNextChallenge,
  onTogglePause,
  onCycleCamera,
  onToggleMute,
  onToggleMusic,
  onToggleFullscreen,
  onOpenMap,
  onOpenTreasureMap,
  onOpenGarage,
  onOpenAvatar,
  onOpenDashboard,
  onVirtualInput,
}: FlightHUDProps) {
  const { hasApiKey, quotaExceeded, routeData, routeError } = useMatoGrossoMaps();
  const canShowSatelliteRadar = hasApiKey && !quotaExceeded && !routeError;
  const legDistanceInfo = getLiveLegDistanceInfo(routeData, hud.cityIndex, hud.progressRatio);
  const formatEta = (mins: number) => {
    if (mins <= 1) return 'Chegando';
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m} min`;
    return m === 0 ? `${h}h` : `${h}h ${m}min`;
  };
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [satelliteRadarOpen, setSatelliteRadarOpen] = useState(false);
  const [flightSettingsOpen, setFlightSettingsOpen] = useState(false);
  const [energyGainFlash, setEnergyGainFlash] = useState<number | null>(null);
  const prevEnergyRef = useRef<number>(hud.sleighEnergy);

  // Brief feedback indicator when delivering a present recharges sleigh energy
  useEffect(() => {
    const delta = hud.sleighEnergy - prevEnergyRef.current;
    prevEnergyRef.current = hud.sleighEnergy;
    if (delta >= 8) {
      setEnergyGainFlash(Math.round(delta));
      const timer = window.setTimeout(() => setEnergyGainFlash(null), 1500);
      return () => window.clearTimeout(timer);
    }
  }, [hud.sleighEnergy]);

  // Keyboard shortcut 'H' to toggle bottom control dock (Zen mode) & Escape to close flight settings
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape' && flightSettingsOpen) {
        setFlightSettingsOpen(false);
        return;
      }
      if (e.code === 'KeyH' && !isTextEntryFocused()) {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flightSettingsOpen]);

  // Helper for D-pad & boost buttons so Tab + Enter / Space works reliably alongside pointer hold
  const makeHoldControlHandlers = (key: 'left' | 'right' | 'up' | 'down' | 'boost') => ({
    onPointerDown: () => onVirtualInput({ [key]: true }),
    onPointerUp: () => onVirtualInput({ [key]: false }),
    onPointerLeave: () => onVirtualInput({ [key]: false }),
    onPointerCancel: () => onVirtualInput({ [key]: false }),
    onBlur: () => onVirtualInput({ [key]: false }),
    onKeyDown: (e: ReactKeyboardEvent<HTMLButtonElement>) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onVirtualInput({ [key]: true });
      }
    },
    onKeyUp: (e: ReactKeyboardEvent<HTMLButtonElement>) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onVirtualInput({ [key]: false });
      }
    },
  });

  const speedPct = Math.round(Math.max(0.5, Math.min(1.2, sleighSpeedMultiplier)) * 100);
  const estimatedCruiseKmh = Math.round((24 + hud.cityIndex * 1.4) * (speedPct / 100) * 4.8);
  const speedModeLabel =
    speedPct <= 65
      ? 'Suave · mais jovens'
      : speedPct <= 85
        ? 'Calmo'
        : speedPct <= 105
          ? 'Padrão'
          : 'Ágil';
  const speedPresets = [
    { label: 'Suave', value: 0.6 },
    { label: 'Calmo', value: 0.8 },
    { label: 'Padrão', value: 1.0 },
    { label: 'Ágil', value: 1.2 },
  ];

  const progressPct = Math.round(hud.progressRatio * 100);
  const energyPct = Math.max(0, Math.min(100, Math.round(hud.sleighEnergy)));
  const isDraining = Boolean(hud.isDrainingEnergy);
  const isLowEnergy = energyPct <= 25;
  const energyBarColor = isDraining
    ? 'bg-rose-500'
    : hud.isBoosting
      ? 'bg-amber-400'
      : isLowEnergy
        ? 'bg-rose-500'
        : 'bg-sky-400';
  const nextHouse = hud.nextHouseCue;
  const nextPortal = hud.nextPortalCue;

  const dirLabel = (dir: 'left' | 'center' | 'right') =>
    dir === 'left' ? 'Esquerda' : dir === 'right' ? 'Direita' : 'À frente';

  const showSideHouseGuide =
    Boolean(nextHouse) &&
    !hud.canDropGift &&
    !hud.paused &&
    nextHouse!.distanceM <= 120 &&
    nextHouse!.direction !== 'center';

  return (
    <div className="fixed inset-0 z-20 pointer-events-none select-none">
      {/* Minimal Top Bar: Left Route/Mission Info + Center Waypoint Compass + Right Score & Presents */}
      <div className="flex items-start justify-between gap-3 p-4">
        {/* Top-Left Compact Mission Strip */}
        <div className="pointer-events-auto flex items-center gap-3 rounded-xl bg-[#0c1322]/90 border border-slate-700/70 px-3.5 py-2.5 max-w-xs sm:max-w-sm">
          <AvatarPreview avatar={avatar} size={36} className="rounded-lg shrink-0" />
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-300 truncate">
              <span className="font-semibold text-slate-50 truncate">{hud.cityName}</span>
              <span aria-hidden="true">·</span>
              <span className="text-amber-300 whitespace-nowrap">{grade}º Ano</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-slate-400 whitespace-nowrap">
                {progressPct}%
              </span>
              {renderMode === '2d' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-sky-300 font-semibold whitespace-nowrap">2D</span>
                </>
              )}
            </div>
            <div className="mt-1.5 h-1.5 w-36 sm:w-48 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-amber-400 rounded-full transition-all duration-200"
                style={{ width: `${Math.max(progressPct, 4)}%` }}
              />
            </div>
            {hud.weather && (
              <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-300 whitespace-nowrap">
                {hud.weather === 'light_snow' ? (
                  <Snowflake className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                ) : hud.weather === 'cloudy' ? (
                  <Cloud className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                ) : (
                  <MoonStar className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                )}
                <span className="font-medium text-slate-200">
                  {hud.weatherLabel ?? 'Céu claro'}
                </span>
                {hud.weather !== 'clear' && (
                  <>
                    <span className="text-slate-500" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-sky-200/85">Visibilidade reduzida</span>
                  </>
                )}
              </div>
            )}
            {!muted && !musicMuted && (
              <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-400 truncate">
                <Music className="w-3 h-3 text-amber-400 shrink-0" />
                <span className="truncate">{soundtrackTitle}</span>
              </div>
            )}
          </div>
        </div>

        {/* Top-Center: Painel de Bordo BR-163 (Real Google Routes Distance) + Next House/Portal Cues */}
        <div className="hidden lg:flex flex-col items-center gap-2">
          {/* Painel de Bordo — Real Distance via BR-163 to Next City */}
          <div className="pointer-events-auto flex items-center gap-3.5 rounded-xl bg-[#0c1322]/92 border border-amber-400/40 px-4 py-2 text-xs shadow-lg">
            <div className="flex items-center gap-2 whitespace-nowrap">
              <div className="w-7 h-7 rounded-lg bg-amber-500/15 border border-amber-400/50 flex items-center justify-center shrink-0">
                <Route className="w-4 h-4 text-amber-400" />
              </div>
              <div className="leading-tight">
                <div className="text-[10px] font-medium text-slate-400">
                  Painel de Bordo · BR-163
                </div>
                <div className="font-semibold text-slate-100">
                  {legDistanceInfo.isFinalCity
                    ? 'Rumo ao Centro de Cuiabá'
                    : `Próxima: ${legDistanceInfo.toCityName}`}
                </div>
              </div>
            </div>

            <div className="h-7 w-px bg-slate-700/80" aria-hidden="true" />

            <div className="leading-tight whitespace-nowrap">
              <div className="text-[10px] text-slate-400">Distância real</div>
              <div className="font-mono font-bold text-amber-300 tabular-nums text-sm">
                {legDistanceInfo.remainingKm} km
                <span className="text-[11px] font-normal text-slate-400 ml-1">
                  / {legDistanceInfo.totalLegKm} km
                </span>
              </div>
            </div>

            <div className="h-7 w-px bg-slate-700/80" aria-hidden="true" />

            <div className="leading-tight whitespace-nowrap">
              <div className="text-[10px] text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3 text-sky-400" />
                <span>Tempo est.</span>
              </div>
              <div className="font-mono font-semibold text-sky-300 tabular-nums text-xs mt-0.5">
                {formatEta(legDistanceInfo.remainingMinutes)}
              </div>
            </div>
          </div>

          {/* Compact Directional Navigation Guide (Next House & Next Portal) */}
          {(nextHouse || nextPortal) && (
            <div className="flex items-center gap-4 rounded-xl bg-[#0c1322]/88 border border-slate-700/70 px-3.5 py-1.5 text-xs">
              {nextHouse && (
                <div className="flex items-center gap-2 whitespace-nowrap">
                  <div
                    className={`w-6 h-6 rounded-md flex items-center justify-center border shrink-0 ${
                      nextHouse.isChallenge
                        ? 'bg-amber-500/15 border-amber-400/60 text-amber-300'
                        : 'bg-sky-500/15 border-sky-400/60 text-sky-300'
                    }`}
                  >
                    <Navigation2
                      className="w-3.5 h-3.5 transition-transform duration-150"
                      style={{ transform: `rotate(${nextHouse.angleDeg}deg)` }}
                    />
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-100">
                    <Gift
                      className={`w-3.5 h-3.5 shrink-0 ${
                        nextHouse.isChallenge ? 'text-amber-400' : 'text-sky-400'
                      }`}
                    />
                    <span>{nextHouse.isChallenge ? 'Casa BNCC' : 'Entrega'}</span>
                    <span className="text-slate-500" aria-hidden="true">·</span>
                    <span className="font-mono text-amber-300 tabular-nums">
                      {nextHouse.distanceM} m
                    </span>
                    <span className="text-slate-400">({dirLabel(nextHouse.direction)})</span>
                  </div>
                </div>
              )}

              {nextHouse && nextPortal && (
                <div className="h-4 w-px bg-slate-700/80" aria-hidden="true" />
              )}

              {nextPortal && (
                <div className="flex items-center gap-2 whitespace-nowrap">
                  <KeyRound className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                  <span className="text-[11px] font-medium text-slate-100">Portal BNCC</span>
                  <span className="font-mono text-[11px] text-rose-300 tabular-nums">
                    {nextPortal.distanceM} m
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Top-Right Compact Counters + Sleigh Boost Energy Gauge */}
        <div className="pointer-events-auto flex flex-col gap-2 rounded-xl bg-[#0c1322]/90 border border-slate-700/70 px-4 py-2.5 text-xs font-medium text-slate-200">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-1.5 tabular-nums whitespace-nowrap">
              <Gift className="w-4 h-4 text-rose-400" />
              <span className="font-mono font-semibold text-white">
                {formatPresentsProgressLabel(hud.presentsDelivered, hud.presentsRequired)}
              </span>
            </div>
            <span className="text-slate-600" aria-hidden="true">
              /
            </span>
            <div className="flex items-center gap-1.5 tabular-nums whitespace-nowrap">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span className="font-mono font-semibold text-amber-300">{stars}</span>
            </div>
            {(hud.knowledgeTotal ?? 0) > 0 && (
              <>
                <span className="text-slate-600" aria-hidden="true">
                  /
                </span>
                <div
                  className="flex items-center gap-1 tabular-nums whitespace-nowrap"
                  title="Coletáveis de Conhecimento recolhidos nesta cidade"
                >
                  <Sparkles className="w-3.5 h-3.5 text-sky-300" />
                  <span className="font-mono font-semibold text-sky-200">
                    {hud.knowledgeCollected ?? 0}/{hud.knowledgeTotal}
                  </span>
                </div>
              </>
            )}
          </div>

          <div className="pt-1.5 border-t border-slate-800/90">
            <div className="flex items-center justify-between gap-3 text-[11px]">
              <div className="flex items-center gap-1.5 whitespace-nowrap">
                <Zap
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isDraining
                      ? 'text-rose-400'
                      : hud.isBoosting
                        ? 'text-amber-400 fill-amber-400'
                        : isLowEnergy
                          ? 'text-rose-400'
                          : 'text-sky-400'
                  }`}
                />
                <span className={`font-medium ${isDraining ? 'text-rose-300' : 'text-slate-300'}`}>
                  {isDraining
                    ? 'Perdendo energia...'
                    : hud.isBoosting
                      ? 'Impulso ativo'
                      : 'Energia do trenó'}
                </span>
                {energyGainFlash !== null && !isDraining && (
                  <span className="font-mono font-semibold text-emerald-400 tabular-nums">
                    {formatRoundedEnergyDelta(energyGainFlash)}
                  </span>
                )}
              </div>
              <span
                className={`font-mono font-semibold tabular-nums whitespace-nowrap ${
                  isDraining || isLowEnergy
                    ? 'text-rose-400'
                    : hud.isBoosting
                      ? 'text-amber-300'
                      : 'text-sky-300'
                }`}
              >
                {energyPct}%
              </span>
            </div>
            <div className="mt-1 h-1.5 w-full min-w-[148px] rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-150 ${energyBarColor}`}
                style={{ width: `${energyPct}%` }}
              />
            </div>
            {energyPct <= 15 && !isDraining && (
              <div className="mt-1 text-[10px] text-rose-300/90 whitespace-nowrap">
                Energia baixa · Entregue presentes para recarregar
              </div>
            )}
            {(hud.nextQuestionInSec ?? 0) > 0 && (
              <div className="mt-1.5 pt-1.5 border-t border-slate-800/80 flex items-center justify-between gap-2 text-[10px] text-slate-400 whitespace-nowrap">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3 text-amber-400 shrink-0" />
                  <span>Próxima pergunta</span>
                </span>
                <span className="font-mono font-semibold text-amber-300 tabular-nums">
                  {Math.floor((hud.nextQuestionInSec ?? 0) / 60)}:
                  {String((hud.nextQuestionInSec ?? 0) % 60).padStart(2, '0')}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Compact Mobile/Tablet BR-163 Distance Strip + Directional Cue */}
      {!hud.nearbyLandmarkBanner && (
        <div className="lg:hidden flex justify-center px-4">
          <div className="inline-flex flex-wrap items-center justify-center gap-2.5 rounded-xl bg-[#0c1322]/92 border border-amber-400/40 px-3.5 py-1.5 text-xs">
            <span className="inline-flex items-center gap-1.5 text-slate-100 whitespace-nowrap">
              <Route className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="text-slate-300">
                {legDistanceInfo.isFinalCity ? 'Cuiabá' : legDistanceInfo.toCityName}:
              </span>
              <span className="font-mono font-bold text-amber-300 tabular-nums">
                {legDistanceInfo.remainingKm} km
              </span>
              <span className="text-slate-500 font-mono text-[11px] tabular-nums">
                ({formatEta(legDistanceInfo.remainingMinutes)})
              </span>
            </span>
            {nextHouse && (
              <>
                <span className="text-slate-600" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-slate-100 whitespace-nowrap">
                  <Navigation2
                    className={`w-3.5 h-3.5 ${nextHouse.isChallenge ? 'text-amber-400' : 'text-sky-400'}`}
                    style={{ transform: `rotate(${nextHouse.angleDeg}deg)` }}
                  />
                  <span className="font-mono text-amber-300 tabular-nums">{nextHouse.distanceM} m</span>
                </span>
              </>
            )}
            {nextPortal && (
              <>
                <span className="text-slate-600" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-slate-200 whitespace-nowrap">
                  <KeyRound className="w-3.5 h-3.5 text-rose-300" />
                  <span className="font-mono text-rose-300 tabular-nums">{nextPortal.distanceM} m</span>
                </span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Peripheral Left/Right Edge Arrow Indicator when approaching an off-center Delivery House */}
      {showSideHouseGuide && nextHouse && nextHouse.direction === 'left' && (
        <div
          className={`fixed left-4 top-1/2 -translate-y-1/2 flex items-center gap-2 rounded-xl bg-[#0c1322]/90 px-3 py-2 border ${
            nextHouse.isChallenge ? 'border-amber-400/70' : 'border-sky-400/70'
          }`}
        >
          <ChevronLeft
            className={`w-5 h-5 shrink-0 ${
              nextHouse.isChallenge ? 'text-amber-400' : 'text-sky-400'
            }`}
          />
          <div className="leading-tight">
            <div className="text-xs font-bold text-slate-50 whitespace-nowrap">
              {nextHouse.isChallenge ? 'Casa BNCC' : 'Entrega'}
            </div>
            <div className="text-[11px] font-mono text-amber-300 tabular-nums whitespace-nowrap">
              {nextHouse.distanceM} m
            </div>
          </div>
        </div>
      )}

      {showSideHouseGuide && nextHouse && nextHouse.direction === 'right' && (
        <div
          className={`fixed right-4 top-1/2 -translate-y-1/2 flex items-center gap-2 rounded-xl bg-[#0c1322]/90 px-3 py-2 border ${
            nextHouse.isChallenge ? 'border-amber-400/70' : 'border-sky-400/70'
          }`}
        >
          <div className="leading-tight text-right">
            <div className="text-xs font-bold text-slate-50 whitespace-nowrap">
              {nextHouse.isChallenge ? 'Casa BNCC' : 'Entrega'}
            </div>
            <div className="text-[11px] font-mono text-amber-300 tabular-nums whitespace-nowrap">
              {nextHouse.distanceM} m
            </div>
          </div>
          <ChevronRight
            className={`w-5 h-5 shrink-0 ${
              nextHouse.isChallenge ? 'text-amber-400' : 'text-sky-400'
            }`}
          />
        </div>
      )}

      {/* Contextual Landmark Arrival Banner (subtle, non-obstructive top center) */}
      {hud.nearbyLandmarkBanner && (
        <div className="fixed top-28 lg:top-32 left-1/2 -translate-x-1/2 rounded-xl bg-[#0c1322]/92 border border-amber-400/50 px-4 py-2 text-center">
          <div className="text-[11px] font-medium text-amber-400">Marco Histórico de Mato Grosso</div>
          <div className="text-sm font-bold text-slate-50 whitespace-nowrap">
            {hud.nearbyLandmarkBanner}
          </div>
        </div>
      )}

      {/* Floating Knowledge Collectible Curiosity Banner (top-center, non-blocking) */}
      {activeKnowledgeFact && !hud.paused && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed left-1/2 -translate-x-1/2 z-30 w-[min(470px,92vw)] pointer-events-auto rounded-xl bg-[#0c1322]/95 border px-3.5 py-3 shadow-2xl transition-all duration-200 ${
            hud.nearbyLandmarkBanner ? 'top-44 lg:top-48' : 'top-28 lg:top-32'
          } ${
            activeKnowledgeFact.kind === 'letter'
              ? 'border-amber-400/55'
              : 'border-sky-400/55'
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`w-11 h-11 rounded-xl border shrink-0 flex items-center justify-center font-black tracking-tight ${
                activeKnowledgeFact.symbol.length > 2 ? 'text-sm' : 'text-lg'
              } ${
                activeKnowledgeFact.kind === 'letter'
                  ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                  : 'bg-sky-500/20 border-sky-400/60 text-sky-200'
              }`}
              aria-hidden="true"
            >
              {activeKnowledgeFact.symbol}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[11px] font-medium flex-wrap">
                {activeKnowledgeFact.kind === 'letter' ? (
                  <BookOpen className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                ) : (
                  <Calculator className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                )}
                <span
                  className={
                    activeKnowledgeFact.kind === 'letter' ? 'text-amber-300' : 'text-sky-300'
                  }
                >
                  {activeKnowledgeFact.kind === 'letter'
                    ? 'Curiosidade Gramatical'
                    : 'Curiosidade Matemática'}
                </span>
                <span className="text-slate-500" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono font-semibold text-amber-300 tabular-nums">
                  +{activeKnowledgeFact.bonusStars} ★
                </span>
                <span className="text-slate-500" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono text-emerald-400 tabular-nums">+6% de energia</span>
              </div>
              <div className="mt-0.5 text-sm font-bold text-slate-50 leading-snug">
                {activeKnowledgeFact.title}
              </div>
              <p className="mt-1 text-xs text-slate-200 leading-relaxed">
                {activeKnowledgeFact.curiosity}
              </p>
            </div>
            <button
              type="button"
              onClick={onDismissKnowledgeFact}
              aria-label="Fechar curiosidade"
              className="shrink-0 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Contextual Gift Drop Prompt right above bottom dock */}
      {hud.canDropGift && !hud.paused && (
        <div className="fixed bottom-28 left-1/2 -translate-x-1/2 pointer-events-auto">
          <button
            type="button"
            onClick={onDropGift}
            className="inline-flex items-center gap-2.5 px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-xl transition-transform active:scale-95 whitespace-nowrap"
          >
            <Gift className="w-4 h-4" />
            Entregar Presente ({hud.nearbyHouseLabel}) · Espaço
          </button>
        </div>
      )}

      {/* Optional Live Google Maps Satellite Radar (bottom-right, compact & non-obstructive) */}
      {satelliteRadarOpen && canShowSatelliteRadar && (
        <div className="fixed right-4 bottom-24 z-20 w-[264px] rounded-xl bg-[#0c1322]/94 border border-slate-700/80 shadow-2xl overflow-hidden pointer-events-auto">
          <div className="flex items-center justify-between gap-2 px-3 py-1.5 border-b border-slate-800 text-[11px]">
            <div className="flex items-center gap-1.5 text-amber-300 font-semibold truncate">
              <Globe2 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Satélite · {hud.cityName}</span>
            </div>
            <button
              type="button"
              onClick={() => setSatelliteRadarOpen(false)}
              className="p-0.5 rounded text-slate-400 hover:text-white transition-colors"
              aria-label="Fechar radar satélite"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="w-full h-[168px]">
            <MatoGrossoGoogleMap
              mode="flight_radar"
              mapType="hybrid"
              activeCityIndex={hud.cityIndex}
              progressRatio={hud.progressRatio}
            />
          </div>
          <div className="flex items-center justify-between px-3 py-1.5 border-t border-slate-800 text-[10px] font-mono tabular-nums text-slate-300">
            <span>{hud.speedKmh} km/h · Alt {hud.altitudeM} m</span>
            <span className="text-amber-300">{progressPct}%</span>
          </div>
        </div>
      )}

      {/* Flight Settings Popover (Sleigh Speed Slider for Younger Players + Flight Preferences) */}
      {flightSettingsOpen && (
        <div
          role="dialog"
          aria-label="Configurações de voo"
          className="fixed right-4 bottom-24 z-30 w-[min(340px,92vw)] rounded-2xl bg-[#0c1322]/96 border border-slate-700/85 shadow-2xl p-4 pointer-events-auto"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-100">
              <SlidersHorizontal className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Configurações de Voo</span>
            </div>
            <button
              type="button"
              onClick={() => setFlightSettingsOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
              aria-label="Fechar configurações de voo"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <label
                htmlFor="sleigh-speed-slider"
                className="inline-flex items-center gap-1.5 font-semibold text-slate-100"
              >
                <Gauge className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>Velocidade padrão do trenó</span>
              </label>
              <span className="font-mono font-bold text-amber-300 tabular-nums whitespace-nowrap">
                {speedPct}%
              </span>
            </div>

            <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
              <span>{speedModeLabel}</span>
              <span className="font-mono tabular-nums text-slate-300">
                ~{estimatedCruiseKmh} km/h
              </span>
            </div>

            <input
              id="sleigh-speed-slider"
              type="range"
              min={50}
              max={120}
              step={5}
              value={speedPct}
              onChange={(e) => onChangeSleighSpeed(Number(e.target.value) / 100)}
              aria-label="Velocidade padrão do trenó"
              aria-valuetext={`${speedPct} por cento, ${speedModeLabel}`}
              className="mt-2.5 w-full h-2 rounded-lg bg-slate-800 accent-amber-400 cursor-pointer"
            />

            <div className="mt-1 flex items-center justify-between text-[10px] text-slate-400 font-mono tabular-nums">
              <span>50% Suave</span>
              <span>100% Padrão</span>
              <span>120% Ágil</span>
            </div>

            <div className="mt-3 grid grid-cols-4 gap-1.5">
              {speedPresets.map((preset) => {
                const isSelected = Math.abs(speedPct - Math.round(preset.value * 100)) <= 2;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => onChangeSleighSpeed(preset.value)}
                    className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'bg-amber-500 border-amber-400 text-slate-950'
                        : 'bg-[#152038] hover:bg-[#1e2d4f] border-slate-700/80 text-slate-200'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <p className="mt-2.5 text-[11px] leading-relaxed text-slate-400">
              Reduza a velocidade para dar mais tempo de reação nos desvios e entregas para jogadores mais jovens.
            </p>
          </div>

          <div className="mt-3.5 pt-3 border-t border-slate-800 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onCycleCamera}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-[#152038] hover:bg-[#1e2d4f] border border-slate-700/80 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap"
            >
              <Camera className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span>{CAMERA_LABEL[cameraMode]}</span>
            </button>
            <button
              type="button"
              onClick={onToggleMusic}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-[#152038] hover:bg-[#1e2d4f] border border-slate-700/80 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap"
            >
              <Music
                className={`w-3.5 h-3.5 shrink-0 ${musicMuted || muted ? 'text-slate-500' : 'text-amber-400'}`}
              />
              <span>{musicMuted || muted ? 'Trilha off' : 'Trilha on'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Unified Collapsible Bottom Control Dock */}
      <div
        className={`fixed bottom-4 left-1/2 -translate-x-1/2 w-[min(940px,95vw)] transition-transform duration-200 pointer-events-none ${
          dockCollapsed ? 'translate-y-[calc(100%-28px)]' : 'translate-y-0'
        }`}
      >
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setDockCollapsed((prev) => !prev)}
            className="pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-1 rounded-t-lg bg-[#0c1322]/92 border border-b-0 border-slate-700/80 text-[11px] font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                Mostrar controles (H)
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                Ocultar controles (H)
              </>
            )}
          </button>
        </div>

        <div className="pointer-events-auto rounded-2xl bg-[#0c1322]/94 border border-slate-700/80 px-3.5 py-2.5 shadow-2xl flex flex-wrap items-center justify-between gap-2.5">
          {/* Flight D-Pad & Drop Gift */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              {...makeHoldControlHandlers('left')}
              className="p-2 rounded-lg bg-[#152038] hover:bg-[#1e2d4f] border border-slate-700 text-slate-200 active:bg-amber-500 active:text-slate-950"
              aria-label="Mover para esquerda"
              title="Esquerda (A ou Seta Esquerda)"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              {...makeHoldControlHandlers('up')}
              className="p-2 rounded-lg bg-[#152038] hover:bg-[#1e2d4f] border border-slate-700 text-slate-200 active:bg-amber-500 active:text-slate-950"
              aria-label="Subir"
              title="Subir (W ou Seta Cima)"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <button
              type="button"
              {...makeHoldControlHandlers('down')}
              className="p-2 rounded-lg bg-[#152038] hover:bg-[#1e2d4f] border border-slate-700 text-slate-200 active:bg-amber-500 active:text-slate-950"
              aria-label="Descer"
              title="Descer (S ou Seta Baixo)"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
            <button
              type="button"
              {...makeHoldControlHandlers('right')}
              className="p-2 rounded-lg bg-[#152038] hover:bg-[#1e2d4f] border border-slate-700 text-slate-200 active:bg-amber-500 active:text-slate-950"
              aria-label="Mover para direita"
              title="Direita (D ou Seta Direita)"
            >
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onDropGift}
              className={`ml-1 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                hud.canDropGift
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                  : 'bg-[#152038] hover:bg-[#1e2d4f] border border-slate-700 text-slate-200'
              }`}
              title="Lançar presente (Espaço)"
            >
              <Gift className="w-3.5 h-3.5" />
              Entregar
            </button>

            <button
              type="button"
              onClick={onJumpToNextChallenge}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/75 text-amber-200 text-xs font-semibold transition-colors whitespace-nowrap"
              title="Avançar diretamente à próxima atividade disponível na missão"
            >
              <Navigation2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              Ir ao próximo desafio
            </button>

            <button
              type="button"
              {...makeHoldControlHandlers('boost')}
              disabled={energyPct < 6 && !hud.isBoosting}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                hud.isBoosting
                  ? 'bg-sky-400 text-slate-950'
                  : energyPct < 6
                    ? 'bg-[#11192c] border border-slate-800 text-slate-500 cursor-not-allowed'
                    : 'bg-[#152038] hover:bg-[#1e2d4f] border border-slate-700 text-sky-300'
              }`}
              title="Impulso do trenó (Shift)"
            >
              <Zap className={`w-3.5 h-3.5 ${hud.isBoosting ? 'fill-slate-950' : ''}`} />
              Impulso
            </button>
          </div>

          {/* Primary Navigation Actions */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenMap}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#152038] hover:bg-[#1e2d4f] border border-slate-700/80 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap"
            >
              <MapIcon className="w-3.5 h-3.5 text-sky-400" />
              Mapa MT
            </button>
            <button
              type="button"
              onClick={onOpenTreasureMap}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#152038] hover:bg-[#1e2d4f] border border-slate-700/80 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap"
              title="Abrir Mapa de Tesouros Históricos de Mato Grosso"
            >
              <Compass className="w-3.5 h-3.5 text-amber-400" />
              Tesouros MT
            </button>
            {canShowSatelliteRadar && (
              <button
                type="button"
                onClick={() => {
                  setFlightSettingsOpen(false);
                  setSatelliteRadarOpen((prev) => !prev);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                  satelliteRadarOpen
                    ? 'bg-amber-500 border-amber-400 text-slate-950 font-semibold'
                    : 'bg-[#152038] hover:bg-[#1e2d4f] border-slate-700/80 text-slate-200'
                }`}
                title="Alternar radar de satélite real de Mato Grosso"
              >
                <Globe2
                  className={`w-3.5 h-3.5 ${satelliteRadarOpen ? 'text-slate-950' : 'text-emerald-400'}`}
                />
                Satélite
              </button>
            )}
            <button
              type="button"
              onClick={onOpenGarage}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#152038] hover:bg-[#1e2d4f] border border-slate-700/80 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap"
            >
              <Paintbrush className="w-3.5 h-3.5 text-amber-400" />
              Trenó
            </button>
            <button
              type="button"
              onClick={onOpenAvatar}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#152038] hover:bg-[#1e2d4f] border border-slate-700/80 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap"
            >
              <User className="w-3.5 h-3.5 text-rose-400" />
              Avatar
            </button>
            <button
              type="button"
              onClick={onOpenDashboard}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#152038] hover:bg-[#1e2d4f] border border-slate-700/80 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap"
            >
              <BarChart3 className="w-3.5 h-3.5 text-emerald-400" />
              Desempenho BNCC
            </button>
          </div>

          {/* Flight Settings, Camera, Audio, Pause */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSatelliteRadarOpen(false);
                setFlightSettingsOpen((prev) => !prev);
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                flightSettingsOpen
                  ? 'bg-amber-500 border-amber-400 text-slate-950 font-semibold'
                  : speedPct !== 100
                    ? 'bg-[#152038] hover:bg-[#1e2d4f] border-amber-400/60 text-amber-300'
                    : 'bg-[#152038] hover:bg-[#1e2d4f] border-slate-700/80 text-slate-300'
              }`}
              aria-label="Configurações de voo"
              aria-expanded={flightSettingsOpen}
              title={`Configurações de voo · Velocidade ${speedPct}%`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">
                {speedPct !== 100 ? `${speedPct}%` : 'Voo'}
              </span>
            </button>
            <button
              type="button"
              onClick={onCycleCamera}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-[#152038] hover:bg-[#1e2d4f] border border-slate-700/80 text-xs font-medium text-slate-300 transition-colors whitespace-nowrap"
              title="Alternar câmera"
            >
              <Camera className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{CAMERA_LABEL[cameraMode]}</span>
            </button>
            <button
              type="button"
              onClick={onToggleMusic}
              className="p-2 rounded-lg bg-[#152038] hover:bg-[#1e2d4f] border border-slate-700/80 text-slate-300 transition-colors"
              aria-label={musicMuted ? 'Ativar trilha regional' : 'Pausar trilha regional'}
              title={
                musicMuted
                  ? `Ativar trilha: ${soundtrackTitle} (M)`
                  : `Trilha regional: ${soundtrackTitle} (M)`
              }
            >
              <Music className={`w-4 h-4 ${musicMuted || muted ? 'text-slate-500' : 'text-amber-400'}`} />
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              className="p-2 rounded-lg bg-[#152038] hover:bg-[#1e2d4f] border border-slate-700/80 text-slate-300 transition-colors"
              aria-label={muted ? 'Ativar som' : 'Silenciar som'}
              title={muted ? 'Ativar som' : 'Silenciar som'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onToggleFullscreen}
              className="p-2 rounded-lg bg-[#152038] hover:bg-[#1e2d4f] border border-slate-700/80 text-slate-300 transition-colors"
              aria-label={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
              title={isFullscreen ? 'Sair da tela cheia (F)' : 'Tela cheia (F)'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4 text-amber-400" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onTogglePause}
              className="p-2 rounded-lg bg-[#152038] hover:bg-[#1e2d4f] border border-slate-700/80 text-slate-300 transition-colors"
              aria-label={hud.paused ? 'Retomar voo' : 'Pausar voo'}
              title={hud.paused ? 'Retomar voo' : 'Pausar voo'}
            >
              {hud.paused ? <Play className="w-4 h-4 text-amber-400" /> : <Pause className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
