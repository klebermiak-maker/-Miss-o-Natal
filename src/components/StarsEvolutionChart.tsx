import { useMemo, useState } from 'react';
import { Compass, Star, TrendingUp } from 'lucide-react';
import { MATO_GROSSO_MISSIONS } from '../data/missions';
import type { MissionStarRecord, PlayerProgress } from '../types/game';

interface StarsEvolutionChartProps {
  progress: PlayerProgress;
  onStartFlight?: () => void;
}

interface ChartPoint {
  key: string;
  shortLabel: string;
  fullLabel: string;
  stepSubtitle: string;
  cumulativeStars: number;
  missionStars: number;
  presentsDelivered?: number;
  questionsCorrect?: number;
  questionsTotal?: number;
  isBaseline?: boolean;
}

function getShortCityName(cityName: string): string {
  if (cityName.startsWith('Sorriso')) return 'Sorriso';
  if (cityName.startsWith('Nobres')) return 'Nobres';
  if (cityName.startsWith('Chapada')) return 'Chapada';
  return cityName;
}

export function StarsEvolutionChart({ progress, onStartFlight }: StarsEvolutionChartProps) {
  const [metricMode, setMetricMode] = useState<'cumulative' | 'per_mission'>('cumulative');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  // Build chronological mission points from recorded history, or backfill gracefully from completed cities
  const missionPoints = useMemo<ChartPoint[]>(() => {
    const history: MissionStarRecord[] = Array.isArray(progress.missionHistory)
      ? progress.missionHistory
      : [];

    if (history.length > 0) {
      const startBaseline = Math.max(
        0,
        history[0].cumulativeStars - history[0].starsEarnedInMission,
      );
      const pts: ChartPoint[] = [
        {
          key: 'start-baseline',
          shortLabel: 'Início',
          fullLabel: 'Início da Jornada',
          stepSubtitle: 'Ponto de partida em Itaúba',
          cumulativeStars: startBaseline,
          missionStars: 0,
          isBaseline: true,
        },
      ];

      history.forEach((rec, idx) => {
        pts.push({
          key: rec.id,
          shortLabel: getShortCityName(rec.cityName),
          fullLabel: rec.cityName,
          stepSubtitle: `Missão ${String(idx + 1).padStart(2, '0')} concluída`,
          cumulativeStars: rec.cumulativeStars,
          missionStars: rec.starsEarnedInMission,
          presentsDelivered: rec.presentsDelivered,
          questionsCorrect: rec.questionsCorrect,
          questionsTotal: rec.questionsTotal,
        });
      });
      return pts;
    }

    // Backfill for saves that completed cities before missionHistory tracking was introduced
    if (progress.completedCityIds.length > 0) {
      const completedMissions = MATO_GROSSO_MISSIONS.filter((m) =>
        progress.completedCityIds.includes(m.id),
      );
      const rawWeights = completedMissions.map(
        (m) => m.rewardStars + m.requiredDeliveries * 15,
      );
      const weightSum = rawWeights.reduce((acc, v) => acc + v, 0) || 1;
      const targetTotal = Math.max(progress.totalStarsEarned, weightSum);

      const pts: ChartPoint[] = [
        {
          key: 'start-baseline',
          shortLabel: 'Início',
          fullLabel: 'Início da Jornada',
          stepSubtitle: 'Ponto de partida em Itaúba',
          cumulativeStars: 0,
          missionStars: 0,
          isBaseline: true,
        },
      ];

      let running = 0;
      completedMissions.forEach((city, idx) => {
        const isLast = idx === completedMissions.length - 1;
        const earned = isLast
          ? Math.max(0, targetTotal - running)
          : Math.round((rawWeights[idx] / weightSum) * targetTotal);
        running += earned;
        pts.push({
          key: `backfill-${city.id}`,
          shortLabel: getShortCityName(city.name),
          fullLabel: city.name,
          stepSubtitle: `Missão ${String(idx + 1).padStart(2, '0')} concluída`,
          cumulativeStars: running,
          missionStars: earned,
          presentsDelivered: city.requiredDeliveries,
        });
      });

      return pts;
    }

    return [];
  }, [progress.missionHistory, progress.completedCityIds, progress.totalStarsEarned]);

  const completedMissionCount = Math.max(0, missionPoints.length - 1);
  const displayPoints =
    metricMode === 'cumulative' ? missionPoints : missionPoints.filter((p) => !p.isBaseline);

  const activeIdx =
    selectedIndex !== null && selectedIndex < displayPoints.length
      ? selectedIndex
      : displayPoints.length - 1;
  const activePoint = displayPoints[activeIdx] || null;
  const lastCompletedPoint =
    missionPoints.length > 1 ? missionPoints[missionPoints.length - 1] : null;

  // Chart SVG geometry
  const W = 760;
  const H = 228;
  const PAD_LEFT = 56;
  const PAD_RIGHT = 28;
  const PAD_TOP = 24;
  const PAD_BOTTOM = 38;
  const plotW = W - PAD_LEFT - PAD_RIGHT;
  const plotH = H - PAD_TOP - PAD_BOTTOM;

  const values = displayPoints.map((p) =>
    metricMode === 'cumulative' ? p.cumulativeStars : p.missionStars,
  );
  const rawMax = Math.max(...values, 100);
  // Nice rounded upper axis bound
  const stepUnit = rawMax <= 200 ? 50 : rawMax <= 600 ? 150 : rawMax <= 1200 ? 300 : 500;
  const yMax = Math.ceil((rawMax * 1.12) / stepUnit) * stepUnit;
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => Math.round(yMax * ratio));

  const getX = (idx: number, total: number) => {
    if (total <= 1) return PAD_LEFT + plotW / 2;
    return PAD_LEFT + (idx / (total - 1)) * plotW;
  };
  const getY = (val: number) => PAD_TOP + plotH - (Math.max(0, val) / yMax) * plotH;

  const lineCoords = displayPoints.map((p, idx) => {
    const val = metricMode === 'cumulative' ? p.cumulativeStars : p.missionStars;
    return { x: getX(idx, displayPoints.length), y: getY(val), val, point: p };
  });

  const linePath = lineCoords
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    lineCoords.length > 1
      ? `${linePath} L ${lineCoords[lineCoords.length - 1].x.toFixed(1)} ${(PAD_TOP + plotH).toFixed(1)} L ${lineCoords[0].x.toFixed(1)} ${(PAD_TOP + plotH).toFixed(1)} Z`
      : '';

  return (
    <section
      aria-labelledby="stars-evolution-heading"
      className="rounded-xl bg-[#131e36] border border-slate-800 p-5 space-y-4"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-amber-400 shrink-0" />
            <h3 id="stars-evolution-heading" className="text-base font-bold text-slate-50">
              Evolução de Estrelas Natalinas
            </h3>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="font-mono tabular-nums text-slate-300">
              {completedMissionCount}{' '}
              {completedMissionCount === 1 ? 'missão concluída' : 'missões concluídas'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-amber-300">
              Total acumulado: {progress.totalStarsEarned} ★
            </span>
            {lastCompletedPoint && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-emerald-400">
                  Última missão: +{lastCompletedPoint.missionStars} ★
                </span>
              </>
            )}
          </div>
        </div>

        {/* Segmented Metric Toggle */}
        {completedMissionCount > 0 && (
          <div className="flex items-center gap-1 p-1 bg-[#0e172a] rounded-xl border border-slate-800 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMetricMode('cumulative');
                setSelectedIndex(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                metricMode === 'cumulative'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Acumulado
            </button>
            <button
              type="button"
              onClick={() => {
                setMetricMode('per_mission');
                setSelectedIndex(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                metricMode === 'per_mission'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Por Missão
            </button>
          </div>
        )}
      </div>

      {/* Empty State when no mission has been completed yet */}
      {completedMissionCount === 0 ? (
        <div className="rounded-xl bg-[#0e172a] border border-slate-800/90 p-5">
          <svg
            viewBox={`0 0 ${W} 150`}
            className="w-full h-32 block"
            role="img"
            aria-label="Prévia da linha de evolução de Estrelas Natalinas aguardando a primeira missão concluída"
          >
            {[24, 62, 100].map((gy) => (
              <line
                key={gy}
                x1={36}
                y1={gy}
                x2={W - 24}
                y2={gy}
                stroke="rgba(148,163,184,0.1)"
                strokeWidth="1"
              />
            ))}
            <path
              d="M 54 102 L 184 88 L 314 74 L 444 58 L 574 42 L 704 24"
              fill="none"
              stroke="rgba(250, 204, 21, 0.35)"
              strokeWidth="2.5"
              strokeDasharray="6 6"
              strokeLinecap="round"
            />
            {MATO_GROSSO_MISSIONS.map((city, idx) => {
              const cx = 54 + idx * 130;
              const cy = [102, 88, 74, 58, 42, 24][idx];
              return (
                <g key={city.id}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r="5"
                    fill="#0e172a"
                    stroke="rgba(250, 204, 21, 0.5)"
                    strokeWidth="2"
                  />
                  <text
                    x={cx}
                    y={132}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="11"
                    fontWeight="500"
                  >
                    {getShortCityName(city.name)}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="mt-3 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-300 leading-relaxed max-w-xl">
              Conclua sua primeira missão de voo em <strong className="text-slate-100">Itaúba</strong>{' '}
              para acompanhar neste gráfico o crescimento das suas Estrelas Natalinas a cada cidade
              de Mato Grosso.
            </p>
            {onStartFlight && (
              <button
                type="button"
                onClick={onStartFlight}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors whitespace-nowrap shrink-0"
              >
                <Compass className="w-3.5 h-3.5" />
                Voltar ao Voo
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Interactive SVG Line Chart */}
          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="w-full min-w-[520px] h-auto block select-none"
              role="img"
              aria-label={`Gráfico de linha mostrando o progresso de Estrelas Natalinas (${
                metricMode === 'cumulative' ? 'total acumulado' : 'estrelas por missão'
              }) ao longo de ${completedMissionCount} missões concluídas`}
            >
              <defs>
                <linearGradient id="starsAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {/* Horizontal Gridlines & Tabular Y-Axis Labels */}
              {yTicks.map((tick) => {
                const ty = getY(tick);
                return (
                  <g key={tick}>
                    <line
                      x1={PAD_LEFT}
                      y1={ty}
                      x2={W - PAD_RIGHT}
                      y2={ty}
                      stroke="rgba(148, 163, 184, 0.14)"
                      strokeWidth="1"
                      strokeDasharray={tick === 0 ? undefined : '3 4'}
                    />
                    <text
                      x={PAD_LEFT - 10}
                      y={ty + 4}
                      textAnchor="end"
                      fill="#94a3b8"
                      fontSize="11"
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              {/* Soft Amber Area under Line */}
              {areaPath && <path d={areaPath} fill="url(#starsAreaFill)" />}

              {/* Vertical Active Point Guide Line */}
              {lineCoords[activeIdx] && (
                <line
                  x1={lineCoords[activeIdx].x}
                  y1={PAD_TOP}
                  x2={lineCoords[activeIdx].x}
                  y2={PAD_TOP + plotH}
                  stroke="rgba(250, 204, 21, 0.35)"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
              )}

              {/* Primary Golden Line */}
              {lineCoords.length > 1 && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Interactive Data Points & X-Axis Labels */}
              {lineCoords.map((pt, idx) => {
                const isActive = idx === activeIdx;
                // Avoid crowding x labels when many replays exist
                const showLabel =
                  lineCoords.length <= 8 ||
                  idx === 0 ||
                  idx === lineCoords.length - 1 ||
                  idx % 2 === 0 ||
                  isActive;

                return (
                  <g
                    key={pt.point.key}
                    role="button"
                    tabIndex={0}
                    aria-label={`${pt.point.fullLabel} (${pt.point.stepSubtitle}): ${pt.val} Estrelas Natalinas`}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onFocus={() => setSelectedIndex(idx)}
                    onClick={() => setSelectedIndex(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedIndex(idx);
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                  >
                    {/* Generous invisible hit area for effortless touch & pointer selection */}
                    <circle cx={pt.x} cy={pt.y} r="18" fill="transparent" />

                    {/* Active outer ring */}
                    {isActive && (
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r="9.5"
                        fill="rgba(250, 204, 21, 0.22)"
                        stroke="#fbbf24"
                        strokeWidth="1.5"
                      />
                    )}

                    {/* Node dot */}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? 5.5 : 4.5}
                      fill={pt.point.isBaseline ? '#94a3b8' : '#facc15'}
                      stroke="#0e172a"
                      strokeWidth="2"
                    />

                    {/* Value callout directly above active node */}
                    {isActive && (
                      <text
                        x={pt.x}
                        y={Math.max(14, pt.y - 13)}
                        textAnchor="middle"
                        fill="#fde047"
                        fontSize="11.5"
                        fontWeight="700"
                        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                      >
                        {pt.val} ★
                      </text>
                    )}

                    {/* X-Axis City Label */}
                    {showLabel && (
                      <text
                        x={pt.x}
                        y={H - 12}
                        textAnchor="middle"
                        fill={isActive ? '#f8fafc' : '#94a3b8'}
                        fontSize="11"
                        fontWeight={isActive ? '700' : '500'}
                      >
                        {pt.point.shortLabel}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Selected Mission Detail Strip (always readable, keyboard & touch accessible) */}
          {activePoint && (
            <div className="pt-3 border-t border-slate-800/90 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
                <span className="font-semibold text-slate-100 truncate">
                  {activePoint.fullLabel}
                </span>
                <span className="text-slate-500" aria-hidden="true">
                  ·
                </span>
                <span className="text-slate-400 whitespace-nowrap">{activePoint.stepSubtitle}</span>
              </div>

              <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums">
                {!activePoint.isBaseline && (
                  <span className="text-emerald-400 font-semibold">
                    +{activePoint.missionStars} ★ na missão
                  </span>
                )}
                <span className="text-amber-300 font-semibold">
                  {activePoint.cumulativeStars} ★ acumuladas
                </span>
                {typeof activePoint.presentsDelivered === 'number' && (
                  <span className="text-slate-300">
                    {activePoint.presentsDelivered} presentes
                  </span>
                )}
                {typeof activePoint.questionsTotal === 'number' &&
                  activePoint.questionsTotal > 0 && (
                    <span className="text-sky-300">
                      {activePoint.questionsCorrect}/{activePoint.questionsTotal} acertos BNCC
                    </span>
                  )}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
