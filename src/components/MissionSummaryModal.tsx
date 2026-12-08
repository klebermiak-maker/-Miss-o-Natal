import { ArrowRight, BarChart3, Paintbrush, RotateCcw, Star, Trophy } from 'lucide-react';
import type { MissionSummary } from '../types/game';

interface MissionSummaryModalProps {
  summary: MissionSummary;
  hasNextCity: boolean;
  onNextCity: () => void;
  onReplayCity: () => void;
  onOpenGarage: () => void;
  onOpenDashboard: () => void;
}

export function MissionSummaryModal({
  summary,
  hasNextCity,
  onNextCity,
  onReplayCity,
  onOpenGarage,
  onOpenDashboard,
}: MissionSummaryModalProps) {
  const { city, presentsDelivered, portalsUnlocked, questionsCorrect, questionsTotal, starsEarned, isFinalJourneyComplete } =
    summary;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#060b16]/85 overflow-y-auto">
      <div className="w-full max-w-xl rounded-2xl bg-[#0e172a] border border-amber-400/50 shadow-2xl overflow-hidden my-auto">
        <div className="px-6 py-6 border-b border-slate-800 text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-500/15 border border-amber-400/50 flex items-center justify-center">
            <Trophy className="w-6 h-6 text-amber-400" />
          </div>
          <p className="text-xs font-medium text-amber-400">
            {isFinalJourneyComplete
              ? 'Trajeto Completo · Itaúba até Cuiabá'
              : `Missão 0${city.index + 1} concluída · ${city.regionTag}`}
          </p>
          <h2 className="text-2xl font-bold text-slate-50">
            {isFinalJourneyComplete
              ? 'Feliz Natal em Cuiabá! Rota Completa!'
              : `Chegada em ${city.name}!`}
          </h2>
          <p className="text-sm text-slate-300">
            Marco visitado: <strong className="text-slate-100">{city.landmarkName}</strong>
          </p>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-xs text-slate-300 leading-relaxed bg-[#131e36] border border-slate-800 rounded-xl p-4">
            {city.historicalNote}
          </p>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-[#131e36] border border-slate-800 p-3.5">
              <div className="text-xs text-slate-400">Presentes</div>
              <div className="text-xl font-bold text-slate-50 font-mono tabular-nums mt-1">
                {presentsDelivered}
              </div>
            </div>
            <div className="rounded-xl bg-[#131e36] border border-slate-800 p-3.5">
              <div className="text-xs text-slate-400">Portais abertos</div>
              <div className="text-xl font-bold text-emerald-400 font-mono tabular-nums mt-1">
                {portalsUnlocked}
              </div>
            </div>
            <div className="rounded-xl bg-[#131e36] border border-slate-800 p-3.5">
              <div className="text-xs text-slate-400">Estrelas ganhas</div>
              <div className="text-xl font-bold text-amber-400 font-mono tabular-nums mt-1 inline-flex items-center justify-center gap-1">
                <Star className="w-4 h-4 fill-amber-400" />+{starsEarned}
              </div>
            </div>
          </div>

          {questionsTotal > 0 && (
            <div className="text-xs text-center text-slate-400 tabular-nums">
              Acertos de primeira nos desafios BNCC desta etapa: {questionsCorrect} de {questionsTotal}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={onOpenGarage}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#16233d] hover:bg-[#1e2f52] border border-amber-400/40 text-amber-200 text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Paintbrush className="w-4 h-4" />
              Customizar Trenó
            </button>
            <button
              type="button"
              onClick={onOpenDashboard}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#131e36] hover:bg-[#1c2b4a] border border-slate-700 text-slate-200 text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <BarChart3 className="w-4 h-4" />
              Painel BNCC
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onReplayCity}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              Voar novamente
            </button>

            {hasNextCity ? (
              <button
                type="button"
                onClick={onNextCity}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
              >
                Próxima Cidade
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenGarage}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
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
