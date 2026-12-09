import { useEffect, useRef } from 'react';
import { ArrowRight, BarChart3, MailOpen, Paintbrush, RotateCcw, Star, Trophy } from 'lucide-react';
import type { MissionSummary } from '../types/game';
import { CityPostcardStreetView } from './CityPostcardStreetView';
import { formatPresentsProgressLabel } from './FlightHUD';

export type PostcardFocusTarget = 'primary' | 'dashboard' | 'garage';

interface MissionSummaryModalProps {
  summary: MissionSummary;
  hasNextCity: boolean;
  initialFocusTarget?: PostcardFocusTarget;
  onNextCity: () => void;
  onReplayCity: () => void;
  onOpenGarage: () => void;
  onOpenDashboard: () => void;
}

export function MissionSummaryModal({
  summary,
  hasNextCity,
  initialFocusTarget = 'primary',
  onNextCity,
  onReplayCity,
  onOpenGarage,
  onOpenDashboard,
}: MissionSummaryModalProps) {
  const {
    city,
    presentsDelivered,
    portalsUnlocked,
    questionsCorrect,
    questionsTotal,
    starsEarned,
    isFinalJourneyComplete,
  } = summary;
  const primaryActionRef = useRef<HTMLButtonElement | null>(null);
  const garageBtnRef = useRef<HTMLButtonElement | null>(null);
  const dashboardBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (initialFocusTarget === 'dashboard' && dashboardBtnRef.current) {
      dashboardBtnRef.current.focus();
    } else if (initialFocusTarget === 'garage' && garageBtnRef.current) {
      garageBtnRef.current.focus();
    } else {
      primaryActionRef.current?.focus();
    }
  }, [city.id, initialFocusTarget]);

  const presentsSummaryText = formatPresentsProgressLabel(
    presentsDelivered,
    city.requiredDeliveries,
  );

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-5 bg-[#060b16]/46 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="city-postcard-title"
    >
      <div className="w-full max-w-3xl rounded-2xl bg-[#0e172a]/94 border border-amber-400/55 shadow-2xl overflow-hidden my-auto">
        {/* Postcard Arrival Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-400/50 flex items-center justify-center shrink-0">
              {isFinalJourneyComplete ? (
                <Trophy className="w-5 h-5 text-amber-400" />
              ) : (
                <MailOpen className="w-5 h-5 text-amber-400" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-amber-400 truncate">
                {isFinalJourneyComplete
                  ? 'Cartão Postal Final · Trajeto Completo Itaúba → Cuiabá'
                  : `Cartão Postal 0${city.index + 1}/06 · ${city.regionTag}`}
              </p>
              <h2
                id="city-postcard-title"
                className="text-xl sm:text-2xl font-bold text-slate-50 truncate"
              >
                {isFinalJourneyComplete
                  ? 'Feliz Natal em Cuiabá! Rota Completa!'
                  : `Chegada em ${city.name}!`}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono tabular-nums shrink-0">
            <div className="text-right">
              <div className="text-[10px] font-sans text-slate-400">Presentes</div>
              <div
                className="text-sm font-bold text-slate-100"
                data-testid="postcard-presents-label"
              >
                {presentsSummaryText}
              </div>
            </div>
            <div className="h-7 w-px bg-slate-800" aria-hidden="true" />
            <div className="text-right">
              <div className="text-[10px] font-sans text-slate-400">Portais</div>
              <div className="text-sm font-bold text-emerald-400">{portalsUnlocked}</div>
            </div>
            <div className="h-7 w-px bg-slate-800" aria-hidden="true" />
            <div className="text-right">
              <div className="text-[10px] font-sans text-slate-400">Estrelas</div>
              <div className="text-sm font-bold text-amber-400 inline-flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-400" />+{starsEarned}
              </div>
            </div>
          </div>
        </div>

        {/* Postcard Interactive Google Street View / Aerial View + Curiosities */}
        <div className="p-5 sm:p-6 space-y-5 max-h-[80vh] overflow-y-auto custom-scroll">
          <CityPostcardStreetView cityId={city.id} cityName={city.name} />

          {questionsTotal > 0 && (
            <div className="text-xs text-center text-slate-400 tabular-nums">
              Acertos de primeira nos desafios BNCC desta etapa:{' '}
              <strong className="text-slate-200">
                {questionsCorrect} de {questionsTotal}
              </strong>
            </div>
          )}

          {/* Secondary Actions & Next Flight */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onReplayCity}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-700 text-slate-300 hover:text-white text-xs font-medium transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Voar novamente
              </button>
              <button
                ref={garageBtnRef}
                type="button"
                onClick={onOpenGarage}
                data-testid="postcard-open-garage-btn"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#16233d] hover:bg-[#1e2f52] border border-amber-400/40 text-amber-200 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <Paintbrush className="w-3.5 h-3.5" />
                Oficina
              </button>
              <button
                ref={dashboardBtnRef}
                type="button"
                onClick={onOpenDashboard}
                data-testid="postcard-open-dashboard-btn"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#131e36] hover:bg-[#1c2b4a] border border-slate-700 text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <BarChart3 className="w-3.5 h-3.5" />
                Painel BNCC
              </button>
            </div>

            {hasNextCity ? (
              <button
                ref={primaryActionRef}
                type="button"
                onClick={onNextCity}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-colors whitespace-nowrap"
              >
                Próxima Cidade
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                ref={primaryActionRef}
                type="button"
                onClick={onOpenGarage}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-colors whitespace-nowrap"
              >
                Usar Estrelas na Oficina
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
