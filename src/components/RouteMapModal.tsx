import { useEffect } from 'react';
import { CheckCircle2, Compass, Lock, MapPin, Play, X } from 'lucide-react';
import { MATO_GROSSO_MISSIONS } from '../data/missions';
import type { MissionCity } from '../types/game';
import { DailyTipCard } from './DailyTipCard';

interface RouteMapModalProps {
  unlockedCityIndex: number;
  completedCityIds: string[];
  activeCityIndex: number;
  claimedDailyTipToday: boolean;
  onClaimDailyTipBonus: () => void;
  onSelectMission: (city: MissionCity) => void;
  onOpenTreasureMap: () => void;
  onClose: () => void;
}

export function RouteMapModal({
  unlockedCityIndex,
  completedCityIds,
  activeCityIndex,
  claimedDailyTipToday,
  onClaimDailyTipBonus,
  onSelectMission,
  onOpenTreasureMap,
  onClose,
}: RouteMapModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="route-map-title"
      className="fixed inset-0 z-30 flex items-center justify-center p-4 md:p-6 bg-[#060b16]/80 overflow-y-auto"
    >
      <div className="w-full max-w-5xl rounded-2xl bg-[#0e172a] border border-slate-700/80 shadow-2xl overflow-hidden my-auto">
        <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-slate-800">
          <div>
            <p className="text-xs font-medium text-amber-400">
              Trajeto BR-163 e Serra · 590 km de Itaúba até Cuiabá
            </p>
            <h2 id="route-map-title" className="text-2xl font-bold text-slate-50 mt-1">
              Mapa da Rota Natalina em Mato Grosso
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenTreasureMap}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#152038] hover:bg-[#1e2d4f] border border-amber-400/50 text-xs font-semibold text-amber-300 transition-colors whitespace-nowrap shrink-0"
            >
              <Compass className="w-3.5 h-3.5 text-amber-400" />
              Mapa de Tesouros
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Fechar mapa da rota"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 max-h-[75vh] overflow-y-auto custom-scroll space-y-5">
          <DailyTipCard
            claimedToday={claimedDailyTipToday}
            onClaimDailyBonus={onClaimDailyTipBonus}
            compact
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {MATO_GROSSO_MISSIONS.map((city) => {
              const isUnlocked = city.index <= unlockedCityIndex;
              const isCompleted = completedCityIds.includes(city.id);
              const isActive = city.index === activeCityIndex;

              return (
                <div
                  key={city.id}
                  className={`flex flex-col justify-between rounded-xl p-5 border transition-colors ${
                    isActive
                      ? 'bg-[#16233d] border-amber-400/80'
                      : isUnlocked
                        ? 'bg-[#131e36] border-slate-800 hover:border-slate-600'
                        : 'bg-[#0f1728] border-slate-800/60 opacity-65'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                      <span className="font-mono tabular-nums">
                        Missão 0{city.index + 1} · km {city.kmFromItauba}
                      </span>
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Concluída
                        </span>
                      ) : !isUnlocked ? (
                        <span className="inline-flex items-center gap-1 text-slate-500">
                          <Lock className="w-3.5 h-3.5" />
                          Bloqueada
                        </span>
                      ) : (
                        <span className="text-amber-300 font-medium">Disponível</span>
                      )}
                    </div>

                    <h3 className="text-lg font-bold text-slate-50 mt-2">{city.name}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{city.regionTag}</p>

                    <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-2 text-xs text-slate-300">
                      <div className="flex items-start gap-2">
                        <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                        <span>
                          <strong className="text-slate-100">Marco:</strong> {city.landmarkName}
                        </span>
                      </div>
                      <div className="flex items-start gap-2">
                        <Compass className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
                        <span>{city.historicalNote}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3">
                    <div className="text-xs text-slate-400 tabular-nums">
                      {city.requiredDeliveries} casas · +{city.rewardStars} estrelas
                    </div>
                    <button
                      type="button"
                      disabled={!isUnlocked}
                      onClick={() => onSelectMission(city)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        isUnlocked
                          ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <Play className="w-3.5 h-3.5" />
                      {isCompleted ? 'Rejogar' : 'Voar'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
