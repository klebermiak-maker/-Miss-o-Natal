import { useEffect, useState } from 'react';
import { Check, Lock, Sparkles, Star, X } from 'lucide-react';
import { SLEIGH_CATALOG } from '../data/customization';
import type { EngineRenderMode, SleighConfig, SleighUpgradeItem } from '../types/game';

interface SleighGarageModalProps {
  renderMode?: EngineRenderMode;
  stars: number;
  sleigh: SleighConfig;
  unlockedIds: string[];
  onUnlockOrEquip: (item: SleighUpgradeItem) => void;
  onClose: () => void;
}

const CATEGORIES: Array<{ id: SleighUpgradeItem['category']; label: string }> = [
  { id: 'hull', label: 'Carroceria' },
  { id: 'runner', label: 'Patins' },
  { id: 'trail', label: 'Rastro Mágico' },
  { id: 'wing', label: 'Acessório Especial' },
];

export function SleighGarageModal({
  renderMode = '3d',
  stars,
  sleigh,
  unlockedIds,
  onUnlockOrEquip,
  onClose,
}: SleighGarageModalProps) {
  const [activeCategory, setActiveCategory] = useState<SleighUpgradeItem['category']>('hull');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const items = SLEIGH_CATALOG.filter((item) => item.category === activeCategory);

  const isEquipped = (item: SleighUpgradeItem) => {
    if (item.category === 'hull') return sleigh.hullId === item.id;
    if (item.category === 'runner') return sleigh.runnerId === item.id;
    if (item.category === 'trail') return sleigh.trailId === item.id;
    return sleigh.wingId === item.id;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Oficina do Trenó"
      className="fixed inset-x-0 bottom-0 z-30 pointer-events-none flex flex-col justify-end p-4 md:p-6"
    >
      {/* Top Floating Header leaving the Sleigh turntable center unobstructed */}
      <div className="fixed top-4 left-4 right-4 flex items-center justify-between gap-4 pointer-events-none">
        <div className="pointer-events-auto rounded-xl bg-[#0e172a]/92 border border-slate-700/80 px-5 py-3">
          <div className="text-xs text-amber-400 font-medium">
            Oficina do Trenó · Visualização {renderMode === '2d' ? '2D' : '3D'} ao vivo
          </div>
          <h2 className="text-lg font-bold text-slate-50">Personalize seu Trenó Voador</h2>
        </div>

        <div className="pointer-events-auto flex items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-xl bg-[#0e172a]/92 border border-slate-700/80 px-4 py-2.5 text-sm font-semibold text-amber-300 tabular-nums">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            {stars} estrelas
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
          >
            <X className="w-4 h-4" />
            Voltar ao Voo
          </button>
        </div>
      </div>

      {/* Bottom Compact Customization Dock */}
      <div className="pointer-events-auto mx-auto w-full max-w-5xl rounded-2xl bg-[#0e172a]/95 border border-slate-700/80 shadow-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-[#16213a] rounded-xl border border-slate-800">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeCategory === cat.id
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-400">
            Conclua missões e acerte desafios BNCC para ganhar mais estrelas natalinas.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {items.map((item) => {
            const unlocked = unlockedIds.includes(item.id);
            const equipped = isEquipped(item);
            const canAfford = stars >= item.cost;

            return (
              <button
                key={item.id}
                type="button"
                disabled={!unlocked && !canAfford}
                onClick={() => onUnlockOrEquip(item)}
                className={`flex flex-col justify-between text-left p-4 rounded-xl border transition-colors ${
                  equipped
                    ? 'bg-amber-500/15 border-amber-400 text-white'
                    : unlocked
                      ? 'bg-[#131e36] border-slate-700 hover:border-slate-500 text-slate-100'
                      : canAfford
                        ? 'bg-[#131e36] border-slate-700 hover:border-amber-400/70 text-slate-200'
                        : 'bg-[#0f1728] border-slate-800/70 text-slate-500 cursor-not-allowed'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="w-5 h-5 rounded-full border border-white/20 shrink-0"
                      style={{ backgroundColor: item.primaryColor }}
                    />
                    {equipped ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300">
                        <Check className="w-3.5 h-3.5" />
                        Equipado
                      </span>
                    ) : unlocked ? (
                      <span className="text-xs font-medium text-emerald-400">Desbloqueado</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 tabular-nums">
                        <Lock className="w-3 h-3" />
                        {item.cost} ★
                      </span>
                    )}
                  </div>
                  <div className="font-semibold text-sm mt-2.5">{item.name}</div>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{item.description}</p>
                </div>

                {!unlocked && canAfford && (
                  <div className="mt-3 pt-2 border-t border-slate-800 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                    <Sparkles className="w-3.5 h-3.5" />
                    Desbloquear e equipar
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
