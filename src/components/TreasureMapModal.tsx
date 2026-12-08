import { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Globe2,
  Landmark,
  Lock,
  Map as MapIcon,
  MapPin,
  Mountain,
  Play,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { MATO_GROSSO_MISSIONS } from '../data/missions';
import { MATO_GROSSO_TREASURES, type TreasureCityArticle } from '../data/treasureMapData';
import { useMatoGrossoMaps } from '../game/matoGrossoRouteContext';
import type { MissionCity } from '../types/game';
import { MatoGrossoGoogleMap } from './MatoGrossoGoogleMap';

interface TreasureMapModalProps {
  unlockedCityIndex: number;
  completedCityIds: string[];
  visitedCityIds: string[];
  readTreasureIds: string[];
  activeCityIndex: number;
  onSelectMission: (city: MissionCity) => void;
  onClaimTreasureRead: (cityId: string) => void;
  onOpenRouteMap: () => void;
  onClose: () => void;
}

export function TreasureMapModal({
  unlockedCityIndex,
  completedCityIds,
  visitedCityIds,
  readTreasureIds,
  activeCityIndex,
  onSelectMission,
  onClaimTreasureRead,
  onOpenRouteMap,
  onClose,
}: TreasureMapModalProps) {
  const { hasApiKey, quotaExceeded, routeData, routeError } = useMatoGrossoMaps();
  const canShowGoogleMaps = hasApiKey && !quotaExceeded && !routeError;
  const initialCity = MATO_GROSSO_MISSIONS[activeCityIndex] || MATO_GROSSO_MISSIONS[0];
  const [selectedCityId, setSelectedCityId] = useState<string>(initialCity.id);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [mapViewMode, setMapViewMode] = useState<'hybrid' | 'terrain' | 'illustrated'>(() =>
    hasApiKey && !quotaExceeded ? 'hybrid' : 'illustrated',
  );

  // Automatically fall back to Illustrated Atlas if Google Maps demo quota is reached while modal is open
  useEffect(() => {
    if (!canShowGoogleMaps && mapViewMode !== 'illustrated') {
      setMapViewMode('illustrated');
    }
  }, [canShowGoogleMaps, mapViewMode]);

  // Close with Escape for clean keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const isCityVisited = (cityId: string, idx: number) =>
    visitedCityIds.includes(cityId) ||
    completedCityIds.includes(cityId) ||
    idx === activeCityIndex ||
    idx === 0;

  const visitedCount = MATO_GROSSO_MISSIONS.filter((c) => isCityVisited(c.id, c.index)).length;
  const completedCount = completedCityIds.length;

  const selectedIndex = Math.max(
    0,
    MATO_GROSSO_TREASURES.findIndex((t) => t.cityId === selectedCityId),
  );
  const selectedArticle: TreasureCityArticle = MATO_GROSSO_TREASURES[selectedIndex];
  const selectedMission: MissionCity =
    MATO_GROSSO_MISSIONS.find((m) => m.id === selectedArticle.cityId) || MATO_GROSSO_MISSIONS[0];

  const selectedVisited = isCityVisited(selectedMission.id, selectedMission.index);
  const selectedCompleted = completedCityIds.includes(selectedMission.id);
  const selectedUnlocked = selectedMission.index <= unlockedCityIndex;
  const selectedRead = readTreasureIds.includes(selectedMission.id);

  const handleStep = (delta: number) => {
    const nextIdx =
      (selectedIndex + delta + MATO_GROSSO_TREASURES.length) % MATO_GROSSO_TREASURES.length;
    setSelectedCityId(MATO_GROSSO_TREASURES[nextIdx].cityId);
  };

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-3 sm:p-5 bg-[#060b16]/85 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="treasure-map-heading"
    >
      <div className="w-full max-w-6xl rounded-2xl bg-[#0e172a] border border-slate-700/80 shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b border-slate-800">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-400 flex-wrap">
              <span className="font-medium text-amber-400">Atlas Histórico de Mato Grosso</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-slate-300">
                {visitedCount}/{MATO_GROSSO_TREASURES.length} locais visitados
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-emerald-400">
                {completedCount} tesouros conquistados
              </span>
            </div>
            <h2
              id="treasure-map-heading"
              className="text-xl sm:text-2xl font-bold text-slate-50 mt-0.5 tracking-tight"
            >
              Mapa de Tesouros de MT
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenRouteMap}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#152038] hover:bg-[#1e2d4f] border border-slate-700/80 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <MapIcon className="w-3.5 h-3.5 text-sky-400" />
              Mapa da Rota
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
              aria-label="Fechar Mapa de Tesouros de MT"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Two-Zone Split: Interactive Treasure Map (Left) + Historical Mini-Article (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch max-h-[82vh] overflow-y-auto lg:overflow-hidden">
          {/* LEFT ZONE: Real Google Maps Satellite / Terrain & Illustrated Treasure Map */}
          <div className="lg:col-span-6 xl:col-span-6 p-5 bg-[#0b1324] border-b lg:border-b-0 lg:border-r border-slate-800 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div
                  className="inline-flex items-center rounded-lg bg-[#0f1c33] border border-slate-800 p-0.5 text-xs"
                  role="tablist"
                  aria-label="Modo de visualização do mapa"
                >
                  {canShowGoogleMaps && (
                    <>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={mapViewMode === 'hybrid'}
                        onClick={() => setMapViewMode('hybrid')}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap ${
                          mapViewMode === 'hybrid'
                            ? 'bg-amber-500 text-slate-950 font-semibold'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        <Globe2 className="w-3.5 h-3.5" />
                        Satélite Real
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={mapViewMode === 'terrain'}
                        onClick={() => setMapViewMode('terrain')}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap ${
                          mapViewMode === 'terrain'
                            ? 'bg-amber-500 text-slate-950 font-semibold'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        <Mountain className="w-3.5 h-3.5" />
                        Relevo
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mapViewMode === 'illustrated'}
                    onClick={() => setMapViewMode('illustrated')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap ${
                      mapViewMode === 'illustrated'
                        ? 'bg-amber-500 text-slate-950 font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Compass className="w-3.5 h-3.5" />
                    Atlas Ilustrado
                  </button>
                </div>

                <span className="text-[11px] font-mono tabular-nums text-slate-400 whitespace-nowrap">
                  BR-163 ·{' '}
                  {routeData && routeData.distanceMeters > 0
                    ? `${Math.round(routeData.distanceMeters / 1000)} km`
                    : '590 km'}
                </span>
              </div>

              {/* Map Viewport: Real Google Maps Satellite/Terrain OR Stylized Cartographic SVG */}
              {mapViewMode !== 'illustrated' && canShowGoogleMaps ? (
                <div className="relative w-full h-[430px] sm:h-[490px] rounded-xl bg-[#0f1c33] border border-slate-800 overflow-hidden">
                  <MatoGrossoGoogleMap
                    mode="treasure_atlas"
                    mapType={mapViewMode}
                    selectedCityId={selectedArticle.cityId}
                    visitedCityIds={visitedCityIds}
                    completedCityIds={completedCityIds}
                    readTreasureIds={readTreasureIds}
                    activeCityIndex={activeCityIndex}
                    onSelectCity={(cityId) => setSelectedCityId(cityId)}
                  />
                </div>
              ) : (
                <div className="relative w-full aspect-[500/520] max-h-[520px] mx-auto rounded-xl bg-[#0f1c33] border border-slate-800 overflow-hidden select-none">
                <svg
                  viewBox="0 0 500 540"
                  className="w-full h-full block"
                  role="img"
                  aria-label="Mapa ilustrado do estado de Mato Grosso destacando os seis locais históricos da rota entre Itaúba e Cuiabá"
                >
                  <defs>
                    <radialGradient id="mtMapGlow" cx="50%" cy="46%" r="55%">
                      <stop offset="0%" stopColor="#1b2f52" stopOpacity="0.95" />
                      <stop offset="100%" stopColor="#0c1629" stopOpacity="1" />
                    </radialGradient>
                    <linearGradient id="mtLandFill" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#1b3a36" />
                      <stop offset="48%" stopColor="#263638" />
                      <stop offset="78%" stopColor="#38302c" />
                      <stop offset="100%" stopColor="#1e343c" />
                    </linearGradient>
                    <pattern
                      id="mtGrid"
                      width="40"
                      height="40"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M 40 0 L 0 0 0 40"
                        fill="none"
                        stroke="rgba(148,163,184,0.07)"
                        strokeWidth="1"
                      />
                    </pattern>
                  </defs>

                  {/* Deep nautical/cartographic background + coordinate grid */}
                  <rect width="500" height="540" fill="url(#mtMapGlow)" />
                  <rect width="500" height="540" fill="url(#mtGrid)" />

                  {/* Stylized geographic silhouette of Mato Grosso */}
                  <path
                    d="M 108 118
                       L 142 74
                       L 198 66
                       L 264 62
                       L 346 66
                       L 402 82
                       L 432 136
                       L 446 218
                       L 434 294
                       L 414 358
                       L 378 418
                       L 322 466
                       L 254 486
                       L 184 484
                       L 132 454
                       L 94 398
                       L 72 328
                       L 68 250
                       L 82 178
                       Z"
                    fill="url(#mtLandFill)"
                    stroke="#d97706"
                    strokeOpacity="0.45"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />

                  {/* Inner topographic contour lines */}
                  <path
                    d="M 134 140 C 195 110, 315 112, 386 150 C 414 214, 404 316, 350 388 C 288 452, 180 456, 128 386 C 98 320, 100 212, 134 140 Z"
                    fill="none"
                    stroke="rgba(250, 204, 21, 0.12)"
                    strokeWidth="1.2"
                    strokeDasharray="4 6"
                  />

                  {/* Major Rivers (Rio Teles Pires & Rio Cuiabá) */}
                  <path
                    d="M 218 68 C 236 104, 266 130, 250 176 C 238 214, 268 254, 286 296"
                    fill="none"
                    stroke="rgba(56, 189, 248, 0.32)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 196 346 C 218 378, 224 410, 208 468"
                    fill="none"
                    stroke="rgba(56, 189, 248, 0.35)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />

                  {/* Subtle biome labels inside Mato Grosso */}
                  <text
                    x="148"
                    y="108"
                    fill="rgba(167, 243, 208, 0.38)"
                    fontSize="11"
                    fontWeight="600"
                    letterSpacing="2"
                  >
                    AMAZÔNIA
                  </text>
                  <text
                    x="316"
                    y="272"
                    fill="rgba(253, 224, 71, 0.34)"
                    fontSize="11"
                    fontWeight="600"
                    letterSpacing="2"
                  >
                    CERRADO
                  </text>
                  <text
                    x="108"
                    y="436"
                    fill="rgba(125, 211, 252, 0.38)"
                    fontSize="11"
                    fontWeight="600"
                    letterSpacing="2"
                  >
                    PANTANAL
                  </text>

                  {/* Dotted Treasure Trail connecting the 6 historic locations */}
                  <path
                    d={`M ${MATO_GROSSO_TREASURES.map((t) => `${t.mapX} ${t.mapY}`).join(' L ')}`}
                    fill="none"
                    stroke="rgba(148, 163, 184, 0.35)"
                    strokeWidth="3"
                    strokeDasharray="7 7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Illuminated golden progress segments between visited cities */}
                  {MATO_GROSSO_TREASURES.slice(0, -1).map((fromCity, idx) => {
                    const toCity = MATO_GROSSO_TREASURES[idx + 1];
                    const segmentVisited =
                      isCityVisited(fromCity.cityId, idx) &&
                      isCityVisited(toCity.cityId, idx + 1);
                    if (!segmentVisited) return null;
                    return (
                      <line
                        key={`${fromCity.cityId}-${toCity.cityId}`}
                        x1={fromCity.mapX}
                        y1={fromCity.mapY}
                        x2={toCity.mapX}
                        y2={toCity.mapY}
                        stroke="#f59e0b"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />
                    );
                  })}

                  {/* Cartographic Compass Rose (bottom-right) */}
                  <g transform="translate(432, 472)" opacity="0.65">
                    <circle
                      cx="0"
                      cy="0"
                      r="26"
                      fill="none"
                      stroke="#94a3b8"
                      strokeWidth="1"
                      strokeDasharray="2 3"
                    />
                    <polygon points="0,-22 5,-4 0,-8 -5,-4" fill="#f59e0b" />
                    <polygon points="0,22 5,4 0,8 -5,4" fill="#64748b" />
                    <polygon points="22,0 4,5 8,0 4,-5" fill="#64748b" />
                    <polygon points="-22,0 -4,5 -8,0 -4,-5" fill="#64748b" />
                    <text
                      x="0"
                      y="-29"
                      textAnchor="middle"
                      fill="#fbbf24"
                      fontSize="9"
                      fontWeight="700"
                    >
                      N
                    </text>
                    <text
                      x="0"
                      y="36"
                      textAnchor="middle"
                      fill="#94a3b8"
                      fontSize="8"
                      fontWeight="600"
                    >
                      S
                    </text>
                  </g>
                </svg>

                {/* Native Accessible HTML Pin Buttons aligned to SVG coordinates */}
                {MATO_GROSSO_TREASURES.map((item, idx) => {
                  const visited = isCityVisited(item.cityId, idx);
                  const completed = completedCityIds.includes(item.cityId);
                  const read = readTreasureIds.includes(item.cityId);
                  const isSelected = item.cityId === selectedArticle.cityId;
                  const leftPct = (item.mapX / 500) * 100;
                  const topPct = (item.mapY / 540) * 100;

                  return (
                    <button
                      key={item.cityId}
                      type="button"
                      onClick={() => setSelectedCityId(item.cityId)}
                      style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                      aria-label={`${item.cityName} — ${
                        completed
                          ? 'Tesouro conquistado'
                          : visited
                            ? 'Local visitado'
                            : 'Ainda não visitado'
                      }`}
                      aria-pressed={isSelected}
                      className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
                    >
                      <div className="relative flex items-center justify-center">
                        <span
                          className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-transform duration-150 group-hover:scale-110 ${
                            completed
                              ? 'bg-emerald-400 border-emerald-200 text-slate-950 shadow-lg'
                              : visited
                                ? 'bg-amber-400 border-amber-200 text-slate-950 shadow-lg'
                                : 'bg-slate-900/95 border-slate-600 text-slate-400'
                          } ${
                            isSelected
                              ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0f1c33] scale-110'
                              : ''
                          }`}
                        >
                          {completed ? (
                            <CheckCircle2 className="w-5 h-5" />
                          ) : visited ? (
                            <Landmark className="w-4 h-4" />
                          ) : (
                            <Lock className="w-4 h-4" />
                          )}
                        </span>

                        {/* City label positioned cleanly to avoid overlaps */}
                        <span
                          className={`absolute top-1/2 -translate-y-1/2 px-2 py-1 rounded-md text-xs font-semibold whitespace-nowrap border transition-colors ${
                            item.labelSide === 'right' ? 'left-12' : 'right-12'
                          } ${
                            isSelected
                              ? 'bg-[#0e172a] border-amber-400/80 text-amber-200'
                              : visited
                                ? 'bg-[#0c1426]/95 border-slate-700 text-slate-100 group-hover:border-amber-400/60'
                                : 'bg-[#0c1426]/90 border-slate-800 text-slate-400'
                          }`}
                        >
                          {item.shortLabel}
                          {read && (
                            <Star className="inline-block w-3 h-3 ml-1 -mt-0.5 fill-amber-400 text-amber-400" />
                          )}
                        </span>
                      </div>
                    </button>
                  );
                })}
                </div>
              )}
            </div>

            {/* Map Legend (unboxed inline text with dual-coded icons, zero static pills) */}
            <div className="mt-4 pt-3 border-t border-slate-800/90 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5 text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Concluída
                </span>
                <span className="inline-flex items-center gap-1.5 text-amber-300">
                  <Landmark className="w-3.5 h-3.5" />
                  Visitada
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-400">
                  <Lock className="w-3.5 h-3.5" />
                  A explorar
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-slate-400">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                Artigo lido
              </span>
            </div>
          </div>

          {/* RIGHT ZONE: Historical Mini-Article, Archival Photo & Curious Facts */}
          <div className="lg:col-span-6 xl:col-span-6 p-5 sm:p-6 flex flex-col justify-between lg:max-h-[82vh] lg:overflow-y-auto custom-scroll">
            <div>
              {/* Quiet Unboxed Editorial Metadata Line */}
              <div className="flex items-center justify-between gap-2 text-xs text-slate-400 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono tabular-nums text-amber-300 font-semibold">
                    Marco 0{selectedIndex + 1}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedArticle.regionTag}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">km {selectedArticle.kmFromItauba}</span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 font-medium whitespace-nowrap ${
                    selectedCompleted
                      ? 'text-emerald-400'
                      : selectedVisited
                        ? 'text-amber-300'
                        : 'text-slate-400'
                  }`}
                >
                  {selectedCompleted ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Tesouro conquistado
                    </>
                  ) : selectedVisited ? (
                    <>
                      <MapPin className="w-3.5 h-3.5" />
                      Local visitado
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      Ainda não visitado
                    </>
                  )}
                </span>
              </div>

              {/* Headline */}
              <h3 className="text-2xl font-bold text-slate-50 mt-2 leading-tight [text-wrap:balance]">
                {selectedArticle.cityName}
              </h3>
              <p className="text-sm font-medium text-amber-300/95 mt-0.5">
                {selectedArticle.landmarkTitle}
              </p>

              {/* Documentary Historical Photo (or Styled Fallback / Locked Teaser) */}
              <div className="relative mt-4 aspect-[4/3] w-full rounded-xl overflow-hidden border border-slate-800 bg-[#0b1324]">
                {selectedVisited ? (
                  <>
                    {!failedImages[selectedArticle.cityId] ? (
                      <img
                        src={selectedArticle.photoUrl}
                        alt={selectedArticle.photoAlt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [selectedArticle.cityId]: true,
                          }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#16233d] via-[#0f1a30] to-[#1e293b]">
                        <Landmark className="w-10 h-10 text-amber-400 mb-2" />
                        <p className="text-sm font-semibold text-slate-100">
                          {selectedArticle.landmarkTitle}
                        </p>
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#080e1c]/95 via-[#080e1c]/55 to-transparent px-4 pt-10 pb-3">
                      <div className="text-[11px] font-medium text-amber-300">
                        {selectedArticle.eraLabel}
                      </div>
                      <p className="text-xs text-slate-100 mt-0.5 leading-snug">
                        {selectedArticle.photoCaption}
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#121c33] via-[#0d1629] to-[#15223b]">
                    <div className="w-14 h-14 rounded-2xl bg-slate-900/90 border border-slate-700 flex items-center justify-center mb-3">
                      <Lock className="w-6 h-6 text-slate-400" />
                    </div>
                    <h4 className="text-base font-bold text-slate-100">
                      Tesouro Histórico Bloqueado
                    </h4>
                    <p className="text-xs text-slate-300 max-w-sm mt-1.5 leading-relaxed">
                      {selectedUnlocked
                        ? `Esta cidade já está disponível na sua rota! Voe até ${selectedArticle.cityName} para revelar a fotografia histórica e o mini-artigo completo.`
                        : `Conclua as missões anteriores na rota BR-163 para visitar ${selectedArticle.cityName} e desbloquear sua história e curiosidades.`}
                    </p>
                    {selectedUnlocked && (
                      <button
                        type="button"
                        onClick={() => onSelectMission(selectedMission)}
                        className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-colors whitespace-nowrap"
                      >
                        <Play className="w-3.5 h-3.5" />
                        Voar até {selectedArticle.shortLabel}
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Full Mini-Article Content for Visited Cities */}
              {selectedVisited && (
                <div className="mt-5 space-y-5">
                  {/* Quick Facts Strip (tabular numerals, hairline dividers) */}
                  <div className="grid grid-cols-3 gap-3 py-3 border-y border-slate-800/90">
                    <div>
                      <div className="text-[11px] text-slate-400">Marco Histórico</div>
                      <div className="text-sm font-mono font-bold text-slate-100 tabular-nums mt-0.5">
                        {selectedArticle.foundedYear}
                      </div>
                    </div>
                    <div className="border-l border-slate-800 pl-3">
                      <div className="text-[11px] text-slate-400">Bioma</div>
                      <div className="text-sm font-semibold text-slate-100 mt-0.5 truncate">
                        {selectedArticle.biome}
                      </div>
                    </div>
                    <div className="border-l border-slate-800 pl-3">
                      <div className="text-[11px] text-slate-400">Rota Natalina</div>
                      <div className="text-sm font-mono font-bold text-amber-300 tabular-nums mt-0.5">
                        {selectedArticle.kmFromItauba} km
                      </div>
                    </div>
                  </div>

                  {/* Historical Narrative */}
                  <div className="space-y-3">
                    <p className="text-sm font-medium text-slate-100 leading-relaxed">
                      {selectedArticle.leadSummary}
                    </p>
                    {selectedArticle.historyParagraphs.map((paragraph, pIdx) => (
                      <p key={pIdx} className="text-xs sm:text-[13px] text-slate-300 leading-relaxed">
                        {paragraph}
                      </p>
                    ))}
                  </div>

                  {/* Curious Facts Section */}
                  <div className="pt-4 border-t border-slate-800/90">
                    <div className="flex items-center gap-2 text-xs font-semibold text-amber-300 mb-3">
                      <Compass className="w-4 h-4 shrink-0" />
                      <span>Fatos Curiosos de {selectedArticle.shortLabel}</span>
                    </div>
                    <ol className="space-y-2.5">
                      {selectedArticle.curiousFacts.map((fact, fIdx) => (
                        <li
                          key={fIdx}
                          className="flex items-start gap-2.5 text-xs sm:text-[13px] text-slate-200 leading-relaxed"
                        >
                          <span className="font-mono text-xs font-bold text-amber-400 tabular-nums shrink-0 mt-0.5">
                            0{fIdx + 1}.
                          </span>
                          <span>{fact}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Regional Cultural Note */}
                  <div className="rounded-xl bg-[#131e36] border border-slate-800 p-3.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-300">
                      <BookOpen className="w-3.5 h-3.5 shrink-0" />
                      <span>Cultura e Tradição Local</span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {selectedArticle.culturalTip}
                    </p>
                  </div>

                  {/* Reading Bonus Claim Action */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    {selectedRead ? (
                      <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Leitura registrada no seu Diário de MT (+10 ★ recebidas)</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onClaimTreasureRead(selectedArticle.cityId)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-colors whitespace-nowrap"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Registrar leitura deste tesouro (+10 ★)
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Navigation & Flight Launch */}
            <div className="mt-6 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#152038] hover:bg-[#1e2d4f] border border-slate-700/80 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Anterior
                </button>
                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#152038] hover:bg-[#1e2d4f] border border-slate-700/80 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap"
                >
                  Próximo
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={!selectedUnlocked}
                onClick={() => onSelectMission(selectedMission)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                  selectedUnlocked
                    ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                <Play className="w-3.5 h-3.5" />
                {selectedCompleted
                  ? `Rejogar ${selectedArticle.shortLabel}`
                  : selectedUnlocked
                    ? `Voar para ${selectedArticle.shortLabel}`
                    : 'Missão bloqueada'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
