import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  GripVertical,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import { shuffleArray } from '../data/bnccQuestions';
import type { BNCCQuestion, MatchingPair, OrderingItem } from '../types/game';
import { QuestionVisual } from './QuestionVisual';

export interface QuestionInteractionProps {
  question: BNCCQuestion;
  /** true during flight (student retries until solved); false in Quick Quiz (single attempt) */
  allowRetry: boolean;
  /** true once the question is finished/locked */
  locked: boolean;
  /** Fires on each graded submission with deterministic boolean result */
  onAttempt: (isCorrect: boolean) => void;
}

const LETTERS = ['A', 'B', 'C', 'D'] as const;

const PAIR_BADGE_STYLES = [
  'bg-sky-500/20 border-sky-400 text-sky-200',
  'bg-amber-500/20 border-amber-400 text-amber-200',
  'bg-violet-500/20 border-violet-400 text-violet-200',
  'bg-teal-500/20 border-teal-400 text-teal-200',
] as const;

function buildShuffledOrdering(correctOrder: OrderingItem[]): OrderingItem[] {
  if (correctOrder.length <= 1) return [...correctOrder];
  let shuffled = shuffleArray(correctOrder);
  const isIdentical = shuffled.every((item, idx) => item.id === correctOrder[idx].id);
  if (isIdentical) {
    shuffled = [...shuffled];
    const tmp = shuffled[0];
    shuffled[0] = shuffled[1];
    shuffled[1] = tmp;
  }
  return shuffled;
}

function buildShuffledRightPairs(pairs: MatchingPair[]): MatchingPair[] {
  if (pairs.length <= 1) return [...pairs];
  let shuffled = shuffleArray(pairs);
  const allAligned = shuffled.every((p, idx) => p.id === pairs[idx].id);
  if (allAligned) {
    shuffled = [...shuffled];
    const tmp = shuffled[0];
    shuffled[0] = shuffled[1];
    shuffled[1] = tmp;
  }
  return shuffled;
}

export function QuestionInteraction({
  question,
  allowRetry,
  locked,
  onAttempt,
}: QuestionInteractionProps) {
  const format = question.format ?? 'multiple_choice';

  // Multiple choice state
  const [mcSelected, setMcSelected] = useState<number | null>(null);
  const [mcWrongIndices, setMcWrongIndices] = useState<number[]>([]);

  // True/False state
  const [tfSelected, setTfSelected] = useState<boolean | null>(null);
  const [tfWrongValues, setTfWrongValues] = useState<boolean[]>([]);

  // Image choice state
  const [imgSelectedId, setImgSelectedId] = useState<string | null>(null);
  const [imgWrongIds, setImgWrongIds] = useState<string[]>([]);

  // Fill-in-the-blank state
  const [blankValues, setBlankValues] = useState<Array<string | null>>(() =>
    question.fillBlank ? question.fillBlank.answers.map(() => null) : [],
  );
  const [activeBlankIdx, setActiveBlankIdx] = useState(0);
  const [blankChecked, setBlankChecked] = useState(false);

  // Matching pairs state
  const [rightPairs, setRightPairs] = useState<MatchingPair[]>(() =>
    question.matching ? buildShuffledRightPairs(question.matching.pairs) : [],
  );
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [selectedRightId, setSelectedRightId] = useState<string | null>(null);
  // Maps leftPair.id -> chosen rightPair.id
  const [pairMap, setPairMap] = useState<Record<string, string>>({});
  const [pairChecked, setPairChecked] = useState(false);

  // Ordering state
  const [orderedItems, setOrderedItems] = useState<OrderingItem[]>(() =>
    question.ordering ? buildShuffledOrdering(question.ordering.correctOrder) : [],
  );
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [orderChecked, setOrderChecked] = useState(false);

  // Classification state
  const [classSelections, setClassSelections] = useState<Record<string, number>>({});
  const [classChecked, setClassChecked] = useState(false);

  // Reset internal state whenever question changes
  useEffect(() => {
    setMcSelected(null);
    setMcWrongIndices([]);
    setTfSelected(null);
    setTfWrongValues([]);
    setImgSelectedId(null);
    setImgWrongIds([]);
    setBlankValues(question.fillBlank ? question.fillBlank.answers.map(() => null) : []);
    setActiveBlankIdx(0);
    setBlankChecked(false);
    setRightPairs(question.matching ? buildShuffledRightPairs(question.matching.pairs) : []);
    setSelectedLeftId(null);
    setSelectedRightId(null);
    setPairMap({});
    setPairChecked(false);
    setOrderedItems(
      question.ordering ? buildShuffledOrdering(question.ordering.correctOrder) : [],
    );
    setDraggedIdx(null);
    setOrderChecked(false);
    setClassSelections({});
    setClassChecked(false);
  }, [question.id, question.fillBlank, question.matching, question.ordering]);

  // Helper: optional visual illustration above controls with full accessible description
  const promptVisualBlock = question.promptVisual ? (
    <figure
      aria-label={`Imagem da questão: ${question.promptVisual.altText}`}
      className="rounded-xl bg-[#0a1222] border border-slate-700/80 p-3 flex flex-col items-center gap-1.5"
    >
      <QuestionVisual
        visualId={question.promptVisual.id}
        altText={question.promptVisual.altText}
        className="w-full max-w-[240px] h-28"
      />
      <figcaption className="text-xs text-slate-300 text-center">
        {question.promptVisual.caption ?? question.promptVisual.altText}
      </figcaption>
    </figure>
  ) : null;

  // =========================================================================
  // 1. MÚLTIPLA ESCOLHA
  // =========================================================================
  if (format === 'multiple_choice') {
    const handleSelectMc = (idx: number) => {
      if (locked) return;
      if (allowRetry && mcWrongIndices.includes(idx)) return;
      setMcSelected(idx);
      const isCorrect = idx === question.correctIndex;
      if (!isCorrect && allowRetry) {
        setMcWrongIndices((prev) => [...prev, idx]);
      }
      onAttempt(isCorrect);
    };

    return (
      <div className="space-y-4">
        {promptVisualBlock}
        <div className="grid grid-cols-1 gap-2.5" role="group" aria-label="Opções de resposta">
          {question.options.map((opt, idx) => {
            const isCorrectOpt = idx === question.correctIndex;
            const isWrongRetry = allowRetry && mcWrongIndices.includes(idx);
            const isChosenSingle = !allowRetry && locked && mcSelected === idx;

            let btnStyle =
              'bg-[#131e36] border-slate-700/90 text-slate-100 hover:border-amber-400/80 hover:bg-[#192847]';
            if (locked && isCorrectOpt) {
              btnStyle = 'bg-emerald-950/80 border-emerald-400 text-emerald-100';
            } else if (isWrongRetry || (isChosenSingle && !isCorrectOpt)) {
              btnStyle = 'bg-rose-950/65 border-rose-500/80 text-rose-200';
            } else if (locked) {
              btnStyle = 'bg-[#0e172a]/70 border-slate-800 text-slate-500';
            }

            return (
              <button
                key={`${question.id}_mc_${idx}`}
                type="button"
                disabled={locked || isWrongRetry}
                onClick={() => handleSelectMc(idx)}
                className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl border text-left transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${btnStyle} ${
                  isWrongRetry ? 'opacity-75 cursor-not-allowed' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-slate-900/80 border border-slate-700 flex items-center justify-center font-mono text-xs font-semibold text-amber-300 shrink-0">
                    {LETTERS[idx]}
                  </span>
                  <span className="text-sm md:text-base font-medium leading-snug">{opt}</span>
                </div>
                {locked && isCorrectOpt && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                )}
                {(isWrongRetry || (isChosenSingle && !isCorrectOpt)) && (
                  <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. VERDADEIRO OU FALSO
  // =========================================================================
  if (format === 'true_false' && question.trueFalse) {
    const tf = question.trueFalse;
    const handleSelectTf = (value: boolean) => {
      if (locked) return;
      if (allowRetry && tfWrongValues.includes(value)) return;
      setTfSelected(value);
      const isCorrect = value === tf.isTrue;
      if (!isCorrect && allowRetry) {
        setTfWrongValues((prev) => [...prev, value]);
      }
      onAttempt(isCorrect);
    };

    const choices: Array<{ value: boolean; label: string }> = [
      { value: true, label: 'Verdadeiro' },
      { value: false, label: 'Falso' },
    ];

    return (
      <div className="space-y-4">
        {promptVisualBlock}
        <blockquote className="rounded-xl bg-[#0b1325] border border-slate-700 border-l-4 border-l-amber-400 px-4 py-3.5 text-sm md:text-base text-slate-100 leading-relaxed font-medium">
          “{tf.statement}”
        </blockquote>

        <div className="grid grid-cols-2 gap-3" role="group" aria-label="Verdadeiro ou falso">
          {choices.map(({ value, label }) => {
            const isCorrectChoice = value === tf.isTrue;
            const isWrongRetry = allowRetry && tfWrongValues.includes(value);
            const isChosenSingle = !allowRetry && locked && tfSelected === value;

            let btnStyle =
              'bg-[#131e36] border-slate-700 text-slate-100 hover:border-amber-400 hover:bg-[#192847]';
            if (locked && isCorrectChoice) {
              btnStyle = 'bg-emerald-950/80 border-emerald-400 text-emerald-100';
            } else if (isWrongRetry || (isChosenSingle && !isCorrectChoice)) {
              btnStyle = 'bg-rose-950/65 border-rose-500 text-rose-200';
            } else if (locked) {
              btnStyle = 'bg-[#0e172a]/70 border-slate-800 text-slate-500';
            }

            return (
              <button
                key={String(value)}
                type="button"
                disabled={locked || isWrongRetry}
                onClick={() => handleSelectTf(value)}
                className={`flex items-center justify-center gap-2.5 px-4 py-4 rounded-xl border font-bold text-base transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${btnStyle} ${
                  isWrongRetry ? 'opacity-70 cursor-not-allowed' : ''
                }`}
              >
                {value ? (
                  <Check className="w-5 h-5 shrink-0" />
                ) : (
                  <X className="w-5 h-5 shrink-0" />
                )}
                <span>{label}</span>
                {locked && isCorrectChoice && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                )}
                {(isWrongRetry || (isChosenSingle && !isCorrectChoice)) && (
                  <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. SELEÇÃO POR IMAGEM
  // =========================================================================
  if (format === 'image_choice' && question.imageChoice) {
    const options = question.imageChoice.options;

    const handleSelectImage = (optId: string, isCorrect: boolean) => {
      if (locked) return;
      if (allowRetry && imgWrongIds.includes(optId)) return;
      setImgSelectedId(optId);
      if (!isCorrect && allowRetry) {
        setImgWrongIds((prev) => [...prev, optId]);
      }
      onAttempt(isCorrect);
    };

    return (
      <div className="space-y-4">
        {promptVisualBlock}
        <div
          className="grid grid-cols-2 gap-3"
          role="group"
          aria-label="Selecione a figura correta"
        >
          {options.map((opt, idx) => {
            const isWrongRetry = allowRetry && imgWrongIds.includes(opt.id);
            const isChosenSingle = !allowRetry && locked && imgSelectedId === opt.id;
            const letter = LETTERS[idx] ?? String(idx + 1);

            let cardStyle =
              'bg-[#0b1325] border-slate-700 hover:border-amber-400 hover:bg-[#14223d]';
            if (locked && opt.isCorrect) {
              cardStyle = 'bg-emerald-950/75 border-emerald-400';
            } else if (isWrongRetry || (isChosenSingle && !opt.isCorrect)) {
              cardStyle = 'bg-rose-950/60 border-rose-500';
            } else if (locked) {
              cardStyle = 'bg-[#0b1325]/60 border-slate-800 opacity-60';
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={locked || isWrongRetry}
                onClick={() => handleSelectImage(opt.id, opt.isCorrect)}
                aria-label={`Alternativa ${letter}: ${opt.altText}`}
                className={`relative rounded-xl border p-3 flex flex-col items-center justify-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${cardStyle} ${
                  isWrongRetry ? 'opacity-70 cursor-not-allowed' : ''
                }`}
              >
                <span className="absolute top-2 left-2 w-6 h-6 rounded-md bg-slate-900/90 border border-slate-700 flex items-center justify-center font-mono text-xs font-bold text-amber-300">
                  {letter}
                </span>
                {locked && opt.isCorrect && (
                  <CheckCircle2 className="absolute top-2 right-2 w-5 h-5 text-emerald-400" />
                )}
                {(isWrongRetry || (isChosenSingle && !opt.isCorrect)) && (
                  <XCircle className="absolute top-2 right-2 w-5 h-5 text-rose-400" />
                )}

                <QuestionVisual
                  visualId={opt.visualId}
                  altText={opt.altText}
                  className="w-full h-24 sm:h-28"
                />

                {opt.caption && (
                  <span className="text-xs font-semibold text-slate-200 text-center">
                    {opt.caption}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 4. COMPLETAR LACUNAS (BANCO SELECIONÁVEL, SEM DIGITAÇÃO)
  // =========================================================================
  if (format === 'fill_blank' && question.fillBlank) {
    const fb = question.fillBlank;
    const allFilled = blankValues.every((v) => v !== null);

    const handleChooseBankItem = (value: string) => {
      if (locked) return;
      setBlankChecked(false);
      const next = [...blankValues];
      const targetIdx =
        activeBlankIdx >= 0 && activeBlankIdx < next.length
          ? activeBlankIdx
          : next.findIndex((v) => v === null);
      const slotIndex = targetIdx >= 0 ? targetIdx : 0;
      next[slotIndex] = value;
      setBlankValues(next);

      const nextEmpty = next.findIndex((v) => v === null);
      if (nextEmpty !== -1) {
        setActiveBlankIdx(nextEmpty);
      } else {
        setActiveBlankIdx(slotIndex);
      }
    };

    const handleSlotClick = (idx: number) => {
      if (locked) return;
      setBlankChecked(false);
      if (blankValues[idx] !== null) {
        const next = [...blankValues];
        next[idx] = null;
        setBlankValues(next);
      }
      setActiveBlankIdx(idx);
    };

    const handleConfirmBlank = () => {
      if (locked || !allFilled) return;
      setBlankChecked(true);
      const isCorrect = blankValues.every((val, idx) => val === fb.answers[idx]);
      onAttempt(isCorrect);
    };

    const handleClearBlanks = () => {
      if (locked) return;
      setBlankValues(fb.answers.map(() => null));
      setActiveBlankIdx(0);
      setBlankChecked(false);
    };

    return (
      <div className="space-y-4">
        {promptVisualBlock}

        {/* Sentence with interactive blank slots */}
        <div className="rounded-xl bg-[#0b1325] border border-slate-700 p-4 text-base md:text-lg font-medium text-slate-100 leading-loose">
          {fb.segments.map((segment, idx) => {
            const hasSlotAfter = idx < fb.answers.length;
            const slotVal = hasSlotAfter ? blankValues[idx] : null;
            const isSlotActive = !locked && activeBlankIdx === idx;
            const isSlotRight = blankChecked && slotVal === fb.answers[idx];
            const isSlotWrong = blankChecked && slotVal !== fb.answers[idx];

            let slotClass =
              'border-slate-500 bg-slate-800/80 text-slate-300 hover:border-amber-400';
            if (isSlotRight) {
              slotClass = 'border-emerald-400 bg-emerald-950/80 text-emerald-200';
            } else if (isSlotWrong) {
              slotClass = 'border-rose-400 bg-rose-950/80 text-rose-200';
            } else if (isSlotActive) {
              slotClass = 'border-amber-400 bg-amber-500/20 text-amber-200';
            } else if (slotVal !== null) {
              slotClass = 'border-sky-400/70 bg-sky-950/60 text-sky-100';
            }

            return (
              <span key={idx}>
                <span>{segment}</span>
                {hasSlotAfter && (
                  <button
                    type="button"
                    disabled={locked}
                    onClick={() => handleSlotClick(idx)}
                    aria-label={
                      slotVal
                        ? `Lacuna ${idx + 1} preenchida com ${slotVal}. Clique para limpar.`
                        : `Lacuna ${idx + 1} vazia. Selecione uma opção abaixo.`
                    }
                    className={`inline-flex items-center justify-center min-w-[3.4rem] px-2.5 py-0.5 mx-1 rounded-lg border-2 font-bold text-sm md:text-base align-baseline transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${slotClass}`}
                  >
                    {slotVal ?? '___'}
                  </button>
                )}
              </span>
            );
          })}
        </div>

        {/* Selectable option bank */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>
              Banco de opções (selecione para preencher
              {fb.answers.length > 1 ? ` a lacuna ${activeBlankIdx + 1}` : ''}):
            </span>
            {!locked && blankValues.some((v) => v !== null) && (
              <button
                type="button"
                onClick={handleClearBlanks}
                className="inline-flex items-center gap-1 text-slate-300 hover:text-white transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Limpar
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2.5" role="group" aria-label="Banco de opções">
            {fb.bank.map((item, idx) => {
              const isUsedInActive = blankValues[activeBlankIdx] === item;
              return (
                <button
                  key={`${question.id}_bank_${idx}_${item}`}
                  type="button"
                  disabled={locked}
                  onClick={() => handleChooseBankItem(item)}
                  className={`px-4 py-2.5 rounded-xl border text-sm md:text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${
                    isUsedInActive
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-[#131e36] border-slate-700 text-slate-100 hover:border-amber-400 hover:bg-[#192847]'
                  } ${locked ? 'opacity-65 cursor-not-allowed' : ''}`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        {/* Show correct answer in single-shot mode when student got it wrong */}
        {!allowRetry && locked && !blankValues.every((v, i) => v === fb.answers[i]) && (
          <div className="text-xs text-emerald-300 font-medium">
            Resposta correta: <span className="font-bold">{fb.answers.join(' / ')}</span>
          </div>
        )}

        {!locked && (
          <div className="flex justify-end">
            <button
              type="button"
              disabled={!allFilled}
              onClick={handleConfirmBlank}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-bold text-sm transition-colors focus-visible:outline-2 focus-visible:outline-amber-300"
            >
              Confirmar resposta
            </button>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 5. ASSOCIAÇÃO DE PARES (CLIQUE, TOQUE E TECLADO)
  // =========================================================================
  if (format === 'matching' && question.matching) {
    const pairs = question.matching.pairs;
    const allMatched = Object.keys(pairMap).length === pairs.length;

    const getLeftBadgeIndex = (leftId: string): number => {
      const idx = pairs.findIndex((p) => p.id === leftId);
      return idx >= 0 ? idx : 0;
    };

    const getAssignedLeftForRight = (rightId: string): string | null => {
      for (const [lId, rId] of Object.entries(pairMap)) {
        if (rId === rightId) return lId;
      }
      return null;
    };

    const linkPair = (leftId: string, rightId: string) => {
      setPairChecked(false);
      setPairMap((prev) => {
        const next = { ...prev };
        // Remove any previous link using this rightId
        for (const [existingLeft, existingRight] of Object.entries(next)) {
          if (existingRight === rightId) {
            delete next[existingLeft];
          }
        }
        next[leftId] = rightId;
        return next;
      });
      setSelectedLeftId(null);
      setSelectedRightId(null);
    };

    const handleClickLeft = (leftId: string) => {
      if (locked) return;
      setPairChecked(false);
      if (selectedRightId) {
        linkPair(leftId, selectedRightId);
        return;
      }
      if (selectedLeftId === leftId) {
        setSelectedLeftId(null);
        return;
      }
      if (pairMap[leftId]) {
        // Unpair first so user can easily reassign
        setPairMap((prev) => {
          const next = { ...prev };
          delete next[leftId];
          return next;
        });
      }
      setSelectedLeftId(leftId);
    };

    const handleClickRight = (rightId: string) => {
      if (locked) return;
      setPairChecked(false);
      if (selectedLeftId) {
        linkPair(selectedLeftId, rightId);
        return;
      }
      const existingLeft = getAssignedLeftForRight(rightId);
      if (existingLeft) {
        setPairMap((prev) => {
          const next = { ...prev };
          delete next[existingLeft];
          return next;
        });
        setSelectedRightId(rightId);
        return;
      }
      setSelectedRightId((prev) => (prev === rightId ? null : rightId));
    };

    const handleConfirmMatching = () => {
      if (locked || !allMatched) return;
      setPairChecked(true);
      const isCorrect = pairs.every((p) => pairMap[p.id] === p.id);
      onAttempt(isCorrect);
    };

    const handleClearPairs = () => {
      if (locked) return;
      setPairMap({});
      setSelectedLeftId(null);
      setSelectedRightId(null);
      setPairChecked(false);
    };

    const isMatchingAllRight = pairs.every((p) => pairMap[p.id] === p.id);

    return (
      <div className="space-y-4">
        {promptVisualBlock}

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
          <span>
            {question.matching.instruction ??
              'Selecione um item da esquerda e depois clique no par correspondente à direita.'}
          </span>
          {!locked && Object.keys(pairMap).length > 0 && (
            <button
              type="button"
              onClick={handleClearPairs}
              className="inline-flex items-center gap-1 text-slate-300 hover:text-white transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Limpar pares
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Left column */}
          <div className="space-y-2" role="group" aria-label="Coluna da esquerda">
            {pairs.map((pair, idx) => {
              const assignedRightId = pairMap[pair.id];
              const isSelected = selectedLeftId === pair.id;
              const isCheckedRight = pairChecked && assignedRightId === pair.id;
              const isCheckedWrong =
                pairChecked && assignedRightId !== undefined && assignedRightId !== pair.id;

              let rowClass =
                'bg-[#131e36] border-slate-700 text-slate-100 hover:border-amber-400';
              if (isCheckedRight) {
                rowClass = 'bg-emerald-950/75 border-emerald-400 text-emerald-100';
              } else if (isCheckedWrong) {
                rowClass = 'bg-rose-950/65 border-rose-500 text-rose-100';
              } else if (isSelected) {
                rowClass = 'bg-amber-500/20 border-amber-400 text-amber-100';
              } else if (assignedRightId) {
                rowClass = PAIR_BADGE_STYLES[idx % PAIR_BADGE_STYLES.length];
              }

              const matchedRightLabel = assignedRightId
                ? pairs.find((p) => p.id === assignedRightId)?.right
                : null;

              return (
                <button
                  key={`left_${pair.id}`}
                  type="button"
                  disabled={locked}
                  onClick={() => handleClickLeft(pair.id)}
                  aria-pressed={isSelected}
                  aria-label={
                    matchedRightLabel
                      ? `Par ${idx + 1}: ${pair.left}, associado a ${matchedRightLabel}. Clique para desfazer.`
                      : `Item ${idx + 1}: ${pair.left}. Clique para selecionar.`
                  }
                  className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-3 rounded-xl border text-left transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${rowClass}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-6 h-6 rounded-md bg-slate-900/80 border border-slate-700 flex items-center justify-center font-mono text-xs font-bold shrink-0">
                      {idx + 1}
                    </span>
                    <span className="text-sm font-semibold leading-snug">{pair.left}</span>
                  </div>
                  {isCheckedRight && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  )}
                  {isCheckedWrong && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Right column (shuffled) */}
          <div className="space-y-2" role="group" aria-label="Coluna da direita">
            {rightPairs.map((pair) => {
              const linkedLeftId = getAssignedLeftForRight(pair.id);
              const badgeNum = linkedLeftId ? getLeftBadgeIndex(linkedLeftId) + 1 : null;
              const isSelected = selectedRightId === pair.id;
              const isCheckedRight = pairChecked && linkedLeftId === pair.id;
              const isCheckedWrong =
                pairChecked && linkedLeftId !== null && linkedLeftId !== pair.id;

              let rowClass =
                'bg-[#0e172a] border-slate-700 text-slate-100 hover:border-amber-400';
              if (isCheckedRight) {
                rowClass = 'bg-emerald-950/75 border-emerald-400 text-emerald-100';
              } else if (isCheckedWrong) {
                rowClass = 'bg-rose-950/65 border-rose-500 text-rose-100';
              } else if (isSelected) {
                rowClass = 'bg-amber-500/20 border-amber-400 text-amber-100';
              } else if (linkedLeftId !== null) {
                rowClass =
                  PAIR_BADGE_STYLES[getLeftBadgeIndex(linkedLeftId) % PAIR_BADGE_STYLES.length];
              }

              return (
                <button
                  key={`right_${pair.id}`}
                  type="button"
                  disabled={locked}
                  onClick={() => handleClickRight(pair.id)}
                  aria-pressed={isSelected}
                  aria-label={
                    badgeNum
                      ? `${pair.right}, ligado ao par ${badgeNum}. Clique para desfazer.`
                      : `${pair.right}. Clique para associar.`
                  }
                  className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-3 rounded-xl border text-left transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${rowClass}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-6 h-6 rounded-md bg-slate-900/80 border border-slate-700 flex items-center justify-center font-mono text-xs font-bold shrink-0">
                      {badgeNum ?? '·'}
                    </span>
                    <span className="text-sm font-medium leading-snug">{pair.right}</span>
                  </div>
                  {isCheckedRight && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  )}
                  {isCheckedWrong && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Correct solution summary in single-shot mode if wrong */}
        {!allowRetry && locked && !isMatchingAllRight && (
          <div className="rounded-lg bg-[#0b1325] border border-slate-700 p-3 text-xs text-emerald-300 space-y-1">
            <div className="font-semibold">Associações corretas:</div>
            {pairs.map((p) => (
              <div key={`sol_${p.id}`}>
                {p.left} → <span className="font-semibold">{p.right}</span>
              </div>
            ))}
          </div>
        )}

        {!locked && (
          <div className="flex justify-end">
            <button
              type="button"
              disabled={!allMatched}
              onClick={handleConfirmMatching}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-bold text-sm transition-colors focus-visible:outline-2 focus-visible:outline-amber-300"
            >
              Confirmar associações
            </button>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 6. ORDENAÇÃO (BOTÕES SUBIR/DESCER + TECLADO + ARRASTAR OPCIONAL)
  // =========================================================================
  if (format === 'ordering' && question.ordering) {
    const correctOrder = question.ordering.correctOrder;

    const moveItem = (fromIdx: number, toIdx: number) => {
      if (locked) return;
      if (toIdx < 0 || toIdx >= orderedItems.length || fromIdx === toIdx) return;
      setOrderChecked(false);
      setOrderedItems((prev) => {
        const next = [...prev];
        const [moved] = next.splice(fromIdx, 1);
        next.splice(toIdx, 0, moved);
        return next;
      });
    };

    const handleConfirmOrder = () => {
      if (locked) return;
      setOrderChecked(true);
      const isCorrect = orderedItems.every((item, idx) => item.id === correctOrder[idx].id);
      onAttempt(isCorrect);
    };

    const isOrderAllRight = orderedItems.every((item, idx) => item.id === correctOrder[idx].id);

    return (
      <div className="space-y-4">
        {promptVisualBlock}

        <p className="text-xs text-slate-300">
          {question.ordering.instruction ??
            'Use os botões de subir e descer (ou arraste) para organizar os itens na ordem pedida.'}
        </p>

        <ol className="space-y-2" aria-label="Lista ordenável">
          {orderedItems.map((item, idx) => {
            const isSlotRight = orderChecked && item.id === correctOrder[idx]?.id;
            const isSlotWrong = orderChecked && item.id !== correctOrder[idx]?.id;

            let rowClass = 'bg-[#131e36] border-slate-700 text-slate-100';
            if (isSlotRight) {
              rowClass = 'bg-emerald-950/75 border-emerald-400 text-emerald-100';
            } else if (isSlotWrong) {
              rowClass = 'bg-rose-950/65 border-rose-500 text-rose-100';
            }

            return (
              <li
                key={item.id}
                draggable={!locked}
                onDragStart={() => setDraggedIdx(idx)}
                onDragOver={(e) => {
                  if (!locked) e.preventDefault();
                }}
                onDrop={() => {
                  if (draggedIdx !== null && draggedIdx !== idx) {
                    moveItem(draggedIdx, idx);
                  }
                  setDraggedIdx(null);
                }}
                onDragEnd={() => setDraggedIdx(null)}
                className={`flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl border transition-colors ${rowClass} ${
                  draggedIdx === idx ? 'opacity-60 border-amber-400' : ''
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {!locked && (
                    <GripVertical
                      className="w-4 h-4 text-slate-500 shrink-0 cursor-grab"
                      aria-hidden="true"
                    />
                  )}
                  <span className="w-7 h-7 rounded-lg bg-slate-900/80 border border-slate-700 flex items-center justify-center font-mono text-xs font-bold text-amber-300 shrink-0">
                    {idx + 1}º
                  </span>
                  <span className="text-sm md:text-base font-medium leading-snug">
                    {item.label}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {isSlotRight && <CheckCircle2 className="w-4 h-4 text-emerald-400 mr-1" />}
                  {isSlotWrong && <XCircle className="w-4 h-4 text-rose-400 mr-1" />}

                  {!locked && (
                    <>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveItem(idx, idx - 1)}
                        aria-label={`Mover "${item.label}" para cima`}
                        title="Mover para cima"
                        className="p-2 rounded-lg bg-[#0e172a] border border-slate-700 text-slate-200 hover:border-amber-400 hover:text-amber-300 disabled:opacity-35 disabled:cursor-not-allowed transition-colors focus-visible:outline-2 focus-visible:outline-amber-400"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === orderedItems.length - 1}
                        onClick={() => moveItem(idx, idx + 1)}
                        aria-label={`Mover "${item.label}" para baixo`}
                        title="Mover para baixo"
                        className="p-2 rounded-lg bg-[#0e172a] border border-slate-700 text-slate-200 hover:border-amber-400 hover:text-amber-300 disabled:opacity-35 disabled:cursor-not-allowed transition-colors focus-visible:outline-2 focus-visible:outline-amber-400"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        {/* Correct order display in single-shot mode if wrong */}
        {!allowRetry && locked && !isOrderAllRight && (
          <div className="rounded-lg bg-[#0b1325] border border-slate-700 p-3 text-xs text-emerald-300 space-y-1">
            <div className="font-semibold">Ordem correta:</div>
            <div>{correctOrder.map((c, i) => `${i + 1}º ${c.label}`).join(' → ')}</div>
          </div>
        )}

        {!locked && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleConfirmOrder}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-colors focus-visible:outline-2 focus-visible:outline-amber-300"
            >
              Confirmar ordem
            </button>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 7. CLASSIFICAÇÃO (BOTÕES DE CATEGORIA POR ITEM — CLIQUE, TOQUE E TECLADO)
  // =========================================================================
  if (format === 'classification' && question.classification) {
    const cls = question.classification;
    const allClassified = cls.items.every((item) => classSelections[item.id] !== undefined);

    const handleSelectCategory = (itemId: string, catIdx: number) => {
      if (locked) return;
      setClassChecked(false);
      setClassSelections((prev) => ({ ...prev, [itemId]: catIdx }));
    };

    const handleConfirmClassification = () => {
      if (locked || !allClassified) return;
      setClassChecked(true);
      const isCorrect = cls.items.every(
        (item) => classSelections[item.id] === item.categoryIndex,
      );
      onAttempt(isCorrect);
    };

    return (
      <div className="space-y-4">
        {promptVisualBlock}

        <p className="text-xs text-slate-300">
          Selecione a categoria correta para cada item abaixo:
        </p>

        <div className="space-y-2.5">
          {cls.items.map((item) => {
            const chosenCat = classSelections[item.id];
            const isItemRight = classChecked && chosenCat === item.categoryIndex;
            const isItemWrong =
              classChecked && chosenCat !== undefined && chosenCat !== item.categoryIndex;

            let cardClass = 'bg-[#0e172a] border-slate-700/90';
            if (isItemRight) {
              cardClass = 'bg-emerald-950/55 border-emerald-400/80';
            } else if (isItemWrong) {
              cardClass = 'bg-rose-950/55 border-rose-500/80';
            }

            return (
              <div
                key={item.id}
                className={`rounded-xl border p-3.5 space-y-2.5 transition-colors ${cardClass}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm md:text-base font-semibold text-slate-100">
                    {item.label}
                  </span>
                  {isItemRight && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  )}
                  {isItemWrong && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                </div>

                <div
                  className="flex flex-wrap gap-2"
                  role="radiogroup"
                  aria-label={`Categoria para ${item.label}`}
                >
                  {cls.categories.map((catLabel, catIdx) => {
                    const isSelected = chosenCat === catIdx;
                    const isTrueCat = catIdx === item.categoryIndex;

                    let btnClass =
                      'bg-[#131e36] border-slate-700 text-slate-200 hover:border-amber-400';
                    if (locked && !allowRetry && isTrueCat) {
                      btnClass = 'bg-emerald-950/80 border-emerald-400 text-emerald-100';
                    } else if (isItemRight && isSelected) {
                      btnClass = 'bg-emerald-950/80 border-emerald-400 text-emerald-100';
                    } else if (isItemWrong && isSelected) {
                      btnClass = 'bg-rose-950/80 border-rose-400 text-rose-100';
                    } else if (isSelected) {
                      btnClass = 'bg-amber-500/20 border-amber-400 text-amber-200';
                    }

                    return (
                      <button
                        key={`${item.id}_cat_${catIdx}`}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        disabled={locked}
                        onClick={() => handleSelectCategory(item.id, catIdx)}
                        className={`px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${btnClass}`}
                      >
                        {catLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {!locked && (
          <div className="flex justify-end">
            <button
              type="button"
              disabled={!allClassified}
              onClick={handleConfirmClassification}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-bold text-sm transition-colors focus-visible:outline-2 focus-visible:outline-amber-300"
            >
              Confirmar classificação
            </button>
          </div>
        )}
      </div>
    );
  }

  return null;
}
