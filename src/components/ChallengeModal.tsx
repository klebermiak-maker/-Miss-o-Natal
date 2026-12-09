import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  BookOpenCheck,
  HelpCircle,
  KeyRound,
  Lightbulb,
  Zap,
} from 'lucide-react';
import { getBnccCompetencyGuide } from '../data/bnccHelpGuides';
import { FORMAT_LABEL } from '../data/bnccQuestionFormats';
import type { ActiveChallengePayload } from '../types/game';
import { festiveAudio } from '../game/audio';
import {
  buildAlternativesNarrationText,
  buildExplanationNarrationText,
  buildQuestionNarrationText,
  buildSpellingNarrationText,
  stopNarration,
} from '../game/tts';
import { NarrationButton } from './NarrationButton';
import { QuestionInteraction } from './QuestionInteraction';

interface ChallengeModalProps {
  challenge: ActiveChallengePayload;
  currentEnergy: number;
  onResolve: (result: { correctOnFirstTry: boolean; attemptsUsed: number }) => void;
}

const ENERGY_PENALTY_PER_ERROR = 14;

const SUBJECT_LABEL: Record<string, string> = {
  portugues: 'Língua Portuguesa',
  matematica: 'Matemática',
  ortografia_gramatica: 'Ortografia e Gramática',
};

export function ChallengeModal({ challenge, currentEnergy, onResolve }: ChallengeModalProps) {
  const { question, kind, title, subtitle } = challenge;
  const [wrongCount, setWrongCount] = useState(0);
  const [showHelp, setShowHelp] = useState(false);
  const [solved, setSolved] = useState(false);
  const promptRef = useRef<HTMLParagraphElement | null>(null);
  const continueBtnRef = useRef<HTMLButtonElement | null>(null);

  // Move focus directly to the question prompt when a challenge opens
  useEffect(() => {
    promptRef.current?.focus();
  }, [question.id]);

  useEffect(() => {
    if (solved) {
      continueBtnRef.current?.focus();
    }
  }, [solved]);

  const bnccGuide = getBnccCompetencyGuide(
    question.bnccCode,
    question.subject,
    question.bnccSkill,
  );
  const formatLabel = FORMAT_LABEL[question.format ?? 'multiple_choice'];

  const handleAttempt = (isCorrect: boolean) => {
    if (solved) return;
    if (isCorrect) {
      setSolved(true);
      festiveAudio.playCorrectAnswer();
    } else {
      setWrongCount((prev) => prev + 1);
      setShowHelp(true);
      festiveAudio.playWrongAnswer();
    }
  };

  const promptNarrationText = buildQuestionNarrationText(question);
  const alternativesNarrationText = buildAlternativesNarrationText(question);
  const spellingNarrationText =
    question.subject === 'ortografia_gramatica' ? buildSpellingNarrationText(question) : '';
  const explanationNarrationText = buildExplanationNarrationText(question, true);
  const helpNarrationText = `${bnccGuide.conceptTitle}. ${bnccGuide.conceptExplanation} Dica para esta questão: ${question.hint}`;

  const roundedEnergyLoss = Math.round(
    Math.min(currentEnergy, wrongCount * ENERGY_PENALTY_PER_ERROR),
  );
  const roundedEnergyGain = Math.round(kind === 'portal' ? 20 : 38);

  const handleContinue = () => {
    stopNarration();
    onResolve({
      correctOnFirstTry: wrongCount === 0,
      attemptsUsed: wrongCount + 1,
    });
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#060b16]/82 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="challenge-modal-title"
      aria-describedby="challenge-question-prompt"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-[#0e172a] border border-slate-700 shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-amber-400 font-medium">
              {kind === 'portal' ? (
                <KeyRound className="w-4 h-4 shrink-0" />
              ) : (
                <BookOpenCheck className="w-4 h-4 shrink-0" />
              )}
              <span>
                {SUBJECT_LABEL[question.subject]} · {question.grade}º Ano ·{' '}
                <span className="font-mono">{question.bnccCode}</span> ·{' '}
                <span className="text-sky-300">{formatLabel}</span>
              </span>
            </div>
            <h2 id="challenge-modal-title" className="text-xl font-bold text-slate-50 mt-1">
              {title}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
          </div>
          {!solved && (
            <button
              type="button"
              onClick={() => setShowHelp((v) => !v)}
              aria-expanded={showHelp}
              aria-label="Ajuda da competência BNCC"
              title="Ver explicação do conceito BNCC e dica"
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                showHelp
                  ? 'bg-sky-500/20 border-sky-400/70 text-sky-200'
                  : 'bg-[#131e36] border-slate-700 text-slate-200 hover:text-white hover:border-amber-400/70'
              }`}
            >
              <HelpCircle className={`w-4 h-4 ${showHelp ? 'text-sky-300' : 'text-amber-400'}`} />
              <span>Ajuda</span>
            </button>
          )}
        </div>

        {/* Question Body */}
        <div className="p-6 space-y-5">
          <div className="space-y-3">
            <p
              id="challenge-question-prompt"
              ref={promptRef}
              tabIndex={-1}
              className="text-base md:text-lg font-medium text-slate-100 leading-relaxed rounded-lg focus:outline-2 focus:outline-amber-400 focus:outline-offset-4"
            >
              {question.prompt}
            </p>

            {/* On-demand pt-BR Text-to-Speech controls */}
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Leitura em voz alta em português do Brasil"
            >
              <NarrationButton
                text={promptNarrationText}
                idleLabel="Ouvir enunciado"
                speakingLabel="Parar enunciado"
                size="sm"
              />
              <NarrationButton
                text={alternativesNarrationText}
                idleLabel="Ouvir alternativas"
                speakingLabel="Parar alternativas"
                size="sm"
              />
              {question.subject === 'ortografia_gramatica' && (
                <NarrationButton
                  text={spellingNarrationText}
                  idleLabel="Soletrar alternativas"
                  speakingLabel="Parar soletração"
                  size="sm"
                />
              )}
              {solved && (
                <NarrationButton
                  text={explanationNarrationText}
                  idleLabel="Ouvir explicação"
                  speakingLabel="Parar explicação"
                  size="sm"
                />
              )}
            </div>
          </div>

          {showHelp && !solved && (
            <div className="rounded-xl bg-[#14223d] border border-sky-400/40 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="inline-flex items-center gap-1.5 font-bold text-sky-300">
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>{bnccGuide.conceptTitle}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-amber-300">
                    Competência {question.bnccCode}
                  </span>
                  <NarrationButton
                    text={helpNarrationText}
                    idleLabel="Ouvir dica"
                    speakingLabel="Parar"
                    size="sm"
                  />
                </div>
              </div>

              <p className="text-sm text-slate-100 leading-relaxed">
                {bnccGuide.conceptExplanation}
              </p>

              <div className="rounded-lg bg-[#0d172b] border border-slate-700/80 px-3 py-2 text-xs font-mono text-sky-200">
                {bnccGuide.quickExample}
              </div>

              <div className="pt-2.5 border-t border-slate-700/80 flex items-start gap-2 text-xs text-amber-200 leading-relaxed">
                <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-amber-300">Dica para esta questão:</span>{' '}
                  {question.hint}
                </div>
              </div>
            </div>
          )}

          {/* Interactive Multi-Format Question Area */}
          <QuestionInteraction
            key={question.id}
            question={question}
            allowRetry={true}
            locked={solved}
            onAttempt={handleAttempt}
          />

          {/* Feedback & Explanation announced to screen readers */}
          {wrongCount > 0 && !solved && (
            <div
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className="rounded-xl bg-rose-950/45 border border-rose-500/40 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-rose-200"
            >
              <span>
                Resposta incorreta ({wrongCount}ª tentativa). Leia a dica acima, ajuste sua
                resposta e tente novamente. Dica: {question.hint}
              </span>
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-rose-300 tabular-nums whitespace-nowrap">
                <Zap className="w-3.5 h-3.5 text-rose-400" />-{roundedEnergyLoss}% de energia
              </span>
            </div>
          )}

          {solved && (
            <div
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className="rounded-xl bg-emerald-950/60 border border-emerald-500/50 p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-emerald-300">
                  Resposta correta!{' '}
                  {kind === 'portal'
                    ? 'Portal Mágico Desbloqueado!'
                    : 'Presente entregue com sucesso!'}
                </span>
                <div className="flex items-center gap-3 text-xs font-mono font-semibold tabular-nums">
                  <span className="text-amber-300">
                    +{wrongCount === 0 ? 45 : 25} estrelas
                  </span>
                  {wrongCount === 0 ? (
                    <span className="text-sky-300">+{roundedEnergyGain}% de energia</span>
                  ) : (
                    <span className="text-rose-300">-{roundedEnergyLoss}% de energia</span>
                  )}
                </div>
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">{question.explanation}</p>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <p className="text-xs text-slate-400">
                  Habilidade BNCC ({question.bnccCode}): {question.bnccSkill}
                </p>
                <NarrationButton
                  text={explanationNarrationText}
                  idleLabel="Ouvir explicação"
                  speakingLabel="Parar explicação"
                  size="sm"
                />
              </div>
            </div>
          )}

          {solved && (
            <div className="flex justify-end pt-1">
              <button
                ref={continueBtnRef}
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
