import { useState } from 'react';
import { BookOpenCheck, CheckCircle2, HelpCircle, KeyRound, XCircle } from 'lucide-react';
import type { ActiveChallengePayload } from '../types/game';
import { festiveAudio } from '../game/audio';

interface ChallengeModalProps {
  challenge: ActiveChallengePayload;
  onResolve: (result: { correctOnFirstTry: boolean; attemptsUsed: number }) => void;
}

const SUBJECT_LABEL: Record<string, string> = {
  portugues: 'Língua Portuguesa',
  matematica: 'Matemática',
  ortografia_gramatica: 'Ortografia e Gramática',
};

export function ChallengeModal({ challenge, onResolve }: ChallengeModalProps) {
  const { question, kind, title, subtitle } = challenge;
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [wrongIndices, setWrongIndices] = useState<number[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [solved, setSolved] = useState(false);

  const handleSelectOption = (idx: number) => {
    if (solved || wrongIndices.includes(idx)) return;
    setSelectedIndex(idx);

    if (idx === question.correctIndex) {
      setSolved(true);
      festiveAudio.playCorrectAnswer();
    } else {
      setWrongIndices((prev) => [...prev, idx]);
      setShowHint(true);
      festiveAudio.playWrongAnswer();
    }
  };

  const handleContinue = () => {
    onResolve({
      correctOnFirstTry: wrongIndices.length === 0,
      attemptsUsed: wrongIndices.length + 1,
    });
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#060b16]/82 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-2xl bg-[#0e172a] border border-slate-700 shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-amber-400 font-medium">
              {kind === 'portal' ? (
                <KeyRound className="w-4 h-4 shrink-0" />
              ) : (
                <BookOpenCheck className="w-4 h-4 shrink-0" />
              )}
              <span>
                {SUBJECT_LABEL[question.subject]} · {question.grade}º Ano ·{' '}
                <span className="font-mono">{question.bnccCode}</span>
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-50 mt-1">{title}</h2>
            <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
          </div>
          {!solved && (
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-medium text-slate-300 hover:text-white hover:border-slate-500 transition-colors whitespace-nowrap shrink-0"
            >
              <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
              Dica
            </button>
          )}
        </div>

        {/* Question Body */}
        <div className="p-6 space-y-5">
          <p className="text-base md:text-lg font-medium text-slate-100 leading-relaxed">
            {question.prompt}
          </p>

          {showHint && !solved && (
            <div className="rounded-xl bg-[#16233d] border border-amber-500/40 px-4 py-3 text-sm text-amber-200">
              <strong className="font-semibold text-amber-300">Dica pedagógica:</strong> {question.hint}
            </div>
          )}

          {/* Options */}
          <div className="grid grid-cols-1 gap-2.5">
            {question.options.map((opt, idx) => {
              const isCorrect = idx === question.correctIndex;
              const isWrongPicked = wrongIndices.includes(idx);
              const isSolvedCorrect = solved && isCorrect;

              let btnStyle =
                'bg-[#131e36] border-slate-700/90 text-slate-100 hover:border-amber-400/80 hover:bg-[#192847]';
              if (isSolvedCorrect) {
                btnStyle = 'bg-emerald-950/80 border-emerald-400 text-emerald-100';
              } else if (isWrongPicked) {
                btnStyle = 'bg-rose-950/60 border-rose-500/70 text-rose-200 opacity-75 cursor-not-allowed';
              }

              const letter = String.fromCharCode(65 + idx);

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={solved || isWrongPicked}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl border text-left transition-colors ${btnStyle}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-slate-900/80 border border-slate-700 flex items-center justify-center font-mono text-xs font-semibold shrink-0">
                      {letter}
                    </span>
                    <span className="text-sm md:text-base font-medium">{opt}</span>
                  </div>
                  {isSolvedCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
                  {isWrongPicked && <XCircle className="w-5 h-5 text-rose-400 shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Feedback & Explanation */}
          {wrongIndices.length > 0 && !solved && selectedIndex !== null && (
            <p className="text-xs text-rose-300">
              Quase lá! Leia a dica acima e escolha outra alternativa para liberar a entrega.
            </p>
          )}

          {solved && (
            <div className="rounded-xl bg-emerald-950/60 border border-emerald-500/50 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-emerald-300">
                  {kind === 'portal'
                    ? 'Portal Mágico Desbloqueado!'
                    : 'Presente entregue com sucesso!'}
                </span>
                <span className="text-xs font-mono font-semibold text-amber-300 tabular-nums">
                  +{wrongIndices.length === 0 ? 45 : 25} estrelas
                </span>
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">{question.explanation}</p>
              <p className="text-xs text-slate-400 pt-1">
                Habilidade BNCC ({question.bnccCode}): {question.bnccSkill}
              </p>
            </div>
          )}

          {solved && (
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={handleContinue}
                className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
              >
                {kind === 'portal' ? 'Atravessar Portal' : 'Continuar Voo'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
