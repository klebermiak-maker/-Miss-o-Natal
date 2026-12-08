import { Award, Star, X } from 'lucide-react';
import type { AchievementDefinition } from '../data/achievements';

interface AchievementToastProps {
  achievement: AchievementDefinition;
  onViewDashboard: () => void;
  onDismiss: () => void;
}

export function AchievementToast({
  achievement,
  onViewDashboard,
  onDismiss,
}: AchievementToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-20 right-4 z-50 w-[min(360px,calc(100vw-2rem))] rounded-2xl bg-[#0e172a] border border-amber-400/70 shadow-2xl p-4"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/50 flex items-center justify-center shrink-0">
          <Award className="w-5 h-5 text-amber-400" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-amber-400">
              Nova medalha conquistada
            </span>
            <button
              type="button"
              onClick={onDismiss}
              className="p-1 -m-1 text-slate-400 hover:text-white transition-colors"
              aria-label="Fechar aviso de medalha"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <h3 className="text-sm font-bold text-slate-50 mt-0.5 truncate">
            {achievement.title}
          </h3>
          <p className="text-xs text-slate-300 mt-1 leading-relaxed">
            {achievement.description}
          </p>

          <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-slate-800">
            <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-amber-300 tabular-nums">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              +{achievement.rewardStars} estrelas
            </span>
            <button
              type="button"
              onClick={onViewDashboard}
              className="text-xs font-semibold text-sky-300 hover:text-sky-200 transition-colors whitespace-nowrap"
            >
              Ver no Painel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
