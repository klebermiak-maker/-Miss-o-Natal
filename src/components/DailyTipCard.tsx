import { useState } from 'react';
import { CheckCircle2, Compass, RefreshCw, Star } from 'lucide-react';
import {
  getDailyTipIndex,
  getFormattedDayMonth,
  MATO_GROSSO_DAILY_TIPS,
} from '../data/dailyTips';

interface DailyTipCardProps {
  claimedToday: boolean;
  onClaimDailyBonus: () => void;
  compact?: boolean;
}

export function DailyTipCard({
  claimedToday,
  onClaimDailyBonus,
  compact = false,
}: DailyTipCardProps) {
  const todayIndex = getDailyTipIndex();
  const [tipIndex, setTipIndex] = useState<number>(todayIndex);
  const tip = MATO_GROSSO_DAILY_TIPS[tipIndex];
  const isTodayTip = tipIndex === todayIndex;
  const dateLabel = getFormattedDayMonth();

  const handleNextTip = () => {
    setTipIndex((prev) => (prev + 1) % MATO_GROSSO_DAILY_TIPS.length);
  };

  return (
    <div
      className={`rounded-xl bg-[#131e36] border border-amber-400/35 ${
        compact ? 'p-4' : 'p-5'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-amber-300 font-semibold">
          <Compass className="w-4 h-4 shrink-0" />
          <span>
            {isTodayTip ? `Dica do Dia · ${dateLabel}` : `Curiosidade de Mato Grosso (${tipIndex + 1}/${MATO_GROSSO_DAILY_TIPS.length})`}
          </span>
          <span className="text-slate-500 font-normal" aria-hidden="true">
            ·
          </span>
          <span className="text-slate-300 font-normal">
            {tip.region} · {tip.category}
          </span>
        </div>

        <button
          type="button"
          onClick={handleNextTip}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Outra curiosidade
        </button>
      </div>

      <div className="mt-2.5 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1 max-w-3xl">
          <h3 className="text-sm md:text-base font-bold text-slate-50">{tip.title}</h3>
          <p className="text-xs md:text-sm text-slate-300 leading-relaxed">{tip.fact}</p>
          <p className="text-xs text-sky-300/90 pt-0.5">{tip.connectionToRoute}</p>
        </div>

        <div className="shrink-0">
          {claimedToday ? (
            <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-xs font-semibold text-emerald-300 whitespace-nowrap">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              Leitura diária concluída
            </div>
          ) : (
            <button
              type="button"
              onClick={onClaimDailyBonus}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/60 text-xs font-semibold text-amber-200 transition-colors whitespace-nowrap"
            >
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
              Marcar como lida (+15 ★ hoje)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
