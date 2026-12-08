import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Flame,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Star,
  XCircle,
  Zap,
} from 'lucide-react';
import { pickQuestionForGrade, shuffleArray } from '../data/bnccQuestions';
import { festiveAudio } from '../game/audio';
import type { BNCCQuestion, GradeLevel, SubjectArea } from '../types/game';

export type QuickQuizTopic = 'matematica' | 'portugues' | 'misto';

interface QuickQuizPanelProps {
  grade: GradeLevel;
  stars: number;
  initialTopic?: QuickQuizTopic;
  onRecordAnswer: (payload: {
    question: BNCCQuestion;
    correct: boolean;
    starsAwarded: number;
  }) => void;
  onAwardRoundBonus: (bonusStars: number) => void;
  onBackToOverview: () => void;
}

const ROUND_SIZE = 5;
const BASE_STAR_REWARD = 10;
const STREAK_BONUS_STARS = 5;
const PERFECT_ROUND_BONUS = 20;
const LETTERS = ['A', 'B', 'C', 'D'] as const;

const SUBJECT_LABEL: Record<SubjectArea, string> = {
  portugues: 'Língua Portuguesa',
  ortografia_gramatica: 'Ortografia e Gramática',
  matematica: 'Matemática',
};

function buildRoundQuestions(
  grade: GradeLevel,
  topic: QuickQuizTopic,
  usedIds: Set<string>,
): BNCCQuestion[] {
  let subjects: SubjectArea[];
  if (topic === 'matematica') {
    subjects = Array.from({ length: ROUND_SIZE }, () => 'matematica');
  } else if (topic === 'portugues') {
    subjects = shuffleArray<SubjectArea>([
      'portugues',
      'portugues',
      'portugues',
      'ortografia_gramatica',
      'ortografia_gramatica',
    ]);
  } else {
    subjects = shuffleArray<SubjectArea>([
      'matematica',
      'matematica',
      'portugues',
      'portugues',
      'ortografia_gramatica',
    ]);
  }

  return subjects.map((subj) => {
    const q = pickQuestionForGrade(grade, subj, usedIds);
    usedIds.add(q.id);
    return q;
  });
}

export function QuickQuizPanel({
  grade,
  stars,
  initialTopic = 'misto',
  onRecordAnswer,
  onAwardRoundBonus,
  onBackToOverview,
}: QuickQuizPanelProps) {
  const usedIdsRef = useRef<Set<string>>(new Set());
  const [topic, setTopic] = useState<QuickQuizTopic>(initialTopic);
  const [phase, setPhase] = useState<'setup' | 'playing' | 'summary'>('setup');
  const [questions, setQuestions] = useState<BNCCQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);

  // Round session counters
  const [correctCount, setCorrectCount] = useState(0);
  const [sessionStreak, setSessionStreak] = useState(0);
  const [roundStars, setRoundStars] = useState(0);
  const [lastEarnedStars, setLastEarnedStars] = useState<number>(0);

  // Reset to setup if student switches grade while in Quick Quiz
  useEffect(() => {
    setPhase('setup');
    setSelectedIdx(null);
    setShowHint(false);
  }, [grade]);

  const startRound = (chosenTopic: QuickQuizTopic) => {
    const nextQuestions = buildRoundQuestions(grade, chosenTopic, usedIdsRef.current);
    setTopic(chosenTopic);
    setQuestions(nextQuestions);
    setCurrentIndex(0);
    setSelectedIdx(null);
    setShowHint(false);
    setCorrectCount(0);
    setSessionStreak(0);
    setRoundStars(0);
    setLastEarnedStars(0);
    setPhase('playing');
  };

  const currentQuestion = questions[currentIndex];
  const answered = selectedIdx !== null;

  const handleSelectOption = (optionIdx: number) => {
    if (answered || !currentQuestion) return;
    setSelectedIdx(optionIdx);

    const isCorrect = optionIdx === currentQuestion.correctIndex;
    if (isCorrect) {
      const nextStreak = sessionStreak + 1;
      const earned = BASE_STAR_REWARD + (nextStreak >= 3 ? STREAK_BONUS_STARS : 0);
      setCorrectCount((prev) => prev + 1);
      setSessionStreak(nextStreak);
      setRoundStars((prev) => prev + earned);
      setLastEarnedStars(earned);
      festiveAudio.playCorrectAnswer();
      onRecordAnswer({ question: currentQuestion, correct: true, starsAwarded: earned });
    } else {
      setSessionStreak(0);
      setLastEarnedStars(0);
      festiveAudio.playWrongAnswer();
      onRecordAnswer({ question: currentQuestion, correct: false, starsAwarded: 0 });
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedIdx(null);
      setShowHint(false);
      setLastEarnedStars(0);
    } else {
      // Check perfect round bonus
      if (correctCount === ROUND_SIZE) {
        setRoundStars((prev) => prev + PERFECT_ROUND_BONUS);
        onAwardRoundBonus(PERFECT_ROUND_BONUS);
        festiveAudio.playPortalUnlock();
      }
      setPhase('summary');
    }
  };

  if (phase === 'setup') {
    const topics: Array<{
      id: QuickQuizTopic;
      title: string;
      subtitle: string;
      icon: typeof Calculator;
      accentClass: string;
    }> = [
      {
        id: 'matematica',
        title: 'Matemática',
        subtitle: `Operações, problemas e raciocínio lógico do ${grade}º Ano.`,
        icon: Calculator,
        accentClass: 'text-emerald-400',
      },
      {
        id: 'portugues',
        title: 'Língua Portuguesa',
        subtitle: `Leitura, interpretação, ortografia e gramática do ${grade}º Ano.`,
        icon: BookOpen,
        accentClass: 'text-sky-400',
      },
      {
        id: 'misto',
        title: 'Desafio Misto',
        subtitle: `Perguntas embaralhadas de Matemática e Português da BNCC.`,
        icon: Sparkles,
        accentClass: 'text-amber-400',
      },
    ];

    return (
      <div className="space-y-6">
        <div className="rounded-xl bg-[#131e36] border border-slate-800 p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-400">
                <Zap className="w-4 h-4" />
                Treino Extra · Fora do Tempo de Missão
              </div>
              <h3 className="text-xl font-bold text-slate-50 mt-1.5">
                Quiz Rápido do {grade}º Ano
              </h3>
              <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
                Responda a {ROUND_SIZE} perguntas rápidas alinhadas à BNCC sem cronômetro e acumule
                estrelas extras para personalizar o trenó na Oficina. Acertos em sequência rendem
                bônus adicionais!
              </p>
            </div>

            <div className="rounded-xl bg-[#0e172a] border border-slate-800 px-4 py-3 text-right shrink-0">
              <div className="text-[11px] text-slate-400">Seu saldo atual</div>
              <div className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-lg font-bold text-amber-300 tabular-nums">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                {stars}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            {topics.map((item) => {
              const Icon = item.icon;
              const isSelected = topic === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTopic(item.id)}
                  className={`text-left rounded-xl p-4 border transition-colors ${
                    isSelected
                      ? 'bg-[#1a2947] border-amber-400/70'
                      : 'bg-[#0e172a] border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Icon className={`w-5 h-5 ${item.accentClass}`} />
                    <span className="text-[11px] font-mono text-amber-300 tabular-nums">
                      +{BASE_STAR_REWARD} ★ / acerto
                    </span>
                  </div>
                  <div className="text-base font-bold text-slate-50 mt-3">{item.title}</div>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{item.subtitle}</p>
                </button>
              );
            })}
          </div>

          <div className="mt-6 pt-5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-slate-400 space-y-0.5">
              <div>
                <span className="text-slate-200 font-semibold">Recompensas:</span> +{BASE_STAR_REWARD} ★
                por resposta correta · +{STREAK_BONUS_STARS} ★ em sequência (3+) · +{PERFECT_ROUND_BONUS} ★
                ao gabaritar a rodada.
              </div>
              <div>As respostas também atualizam suas habilidades da BNCC e medalhas.</div>
            </div>

            <button
              type="button"
              onClick={() => startRound(topic)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-colors whitespace-nowrap"
            >
              <Zap className="w-4 h-4 fill-slate-950" />
              Iniciar Quiz Rápido
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'summary') {
    const isPerfect = correctCount === ROUND_SIZE;
    const accuracyPct = Math.round((correctCount / ROUND_SIZE) * 100);

    return (
      <div className="rounded-xl bg-[#131e36] border border-slate-800 p-6 md:p-8 text-center max-w-2xl mx-auto space-y-6">
        <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-400/50 flex items-center justify-center mx-auto">
          <Star className="w-7 h-7 fill-amber-400 text-amber-400" />
        </div>

        <div>
          <p className="text-xs font-semibold text-amber-400">
            Rodada concluída · {grade}º Ano BNCC
          </p>
          <h3 className="text-2xl font-bold text-slate-50 mt-1">
            {isPerfect
              ? 'Rodada Perfeita!'
              : correctCount >= 3
                ? 'Ótimo treino natalino!'
                : 'Continue praticando!'}
          </h3>
          <p className="text-sm text-slate-300 mt-1.5">
            {isPerfect
              ? `Você acertou todas as ${ROUND_SIZE} perguntas e ganhou um bônus especial de +${PERFECT_ROUND_BONUS} estrelas!`
              : 'Cada pergunta respondida fortalece suas habilidades e ajuda a desbloquear medalhas.'}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 text-left">
          <div className="rounded-xl bg-[#0e172a] border border-slate-800 p-4">
            <div className="text-xs text-slate-400">Acertos</div>
            <div className="text-xl font-bold font-mono text-emerald-400 tabular-nums mt-1">
              {correctCount}/{ROUND_SIZE}
            </div>
          </div>
          <div className="rounded-xl bg-[#0e172a] border border-slate-800 p-4">
            <div className="text-xs text-slate-400">Aproveitamento</div>
            <div className="text-xl font-bold font-mono text-sky-300 tabular-nums mt-1">
              {accuracyPct}%
            </div>
          </div>
          <div className="rounded-xl bg-[#0e172a] border border-slate-800 p-4">
            <div className="text-xs text-slate-400">Estrelas ganhas</div>
            <div className="text-xl font-bold font-mono text-amber-300 tabular-nums mt-1">
              +{roundStars} ★
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => startRound(topic)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            Jogar Nova Rodada
          </button>
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1a2947] hover:bg-[#23355c] border border-slate-700 text-slate-200 font-semibold text-sm transition-colors whitespace-nowrap"
          >
            Trocar Matéria
          </button>
          <button
            type="button"
            onClick={onBackToOverview}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0e172a] hover:bg-slate-800 border border-slate-700 text-slate-300 font-medium text-sm transition-colors whitespace-nowrap"
          >
            Ver Desempenho BNCC
          </button>
        </div>
      </div>
    );
  }

  if (!currentQuestion) return null;

  const isSelectedCorrect = selectedIdx === currentQuestion.correctIndex;
  const progressPct = Math.round(((currentIndex + (answered ? 1 : 0)) / ROUND_SIZE) * 100);

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Top round status bar */}
      <div className="rounded-xl bg-[#131e36] border border-slate-800 px-5 py-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-200 font-semibold tabular-nums">
            <span>
              Pergunta {currentIndex + 1} de {ROUND_SIZE}
            </span>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className="text-sky-300">{SUBJECT_LABEL[currentQuestion.subject]}</span>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className="font-mono text-amber-300">{currentQuestion.bnccCode}</span>
          </div>

          <div className="flex items-center gap-4 tabular-nums">
            <span className="inline-flex items-center gap-1 text-orange-300 font-medium">
              <Flame className="w-3.5 h-3.5" />
              Sequência: {sessionStreak}
            </span>
            <span className="inline-flex items-center gap-1 font-mono font-semibold text-amber-300">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />+{roundStars}
            </span>
          </div>
        </div>

        <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-amber-400 rounded-full transition-all duration-300"
            style={{ width: `${Math.max(progressPct, 6)}%` }}
          />
        </div>
      </div>

      {/* Question card */}
      <div className="rounded-xl bg-[#131e36] border border-slate-800 p-6 space-y-5">
        <div>
          <p className="text-xs text-slate-400">{currentQuestion.bnccSkill}</p>
          <h3 className="text-lg md:text-xl font-bold text-slate-50 mt-2 leading-snug">
            {currentQuestion.prompt}
          </h3>
        </div>

        {/* Options grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {currentQuestion.options.map((opt, idx) => {
            const isChoice = selectedIdx === idx;
            const isCorrectOpt = idx === currentQuestion.correctIndex;

            let btnStyle =
              'bg-[#0e172a] border-slate-700/80 hover:border-amber-400/70 hover:bg-[#162340] text-slate-100';
            if (answered) {
              if (isCorrectOpt) {
                btnStyle = 'bg-emerald-950/70 border-emerald-400 text-emerald-100';
              } else if (isChoice) {
                btnStyle = 'bg-rose-950/70 border-rose-500 text-rose-100';
              } else {
                btnStyle = 'bg-[#0e172a]/70 border-slate-800 text-slate-500';
              }
            }

            return (
              <button
                key={`${currentQuestion.id}_${idx}`}
                type="button"
                disabled={answered}
                onClick={() => handleSelectOption(idx)}
                className={`text-left rounded-xl border p-4 transition-colors flex items-start gap-3 ${btnStyle}`}
              >
                <span className="w-7 h-7 rounded-lg bg-slate-800/90 border border-slate-700 flex items-center justify-center font-mono text-xs font-bold text-amber-300 shrink-0">
                  {LETTERS[idx]}
                </span>
                <span className="text-sm font-medium leading-snug pt-0.5 flex-1">{opt}</span>
                {answered && isCorrectOpt && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                )}
                {answered && isChoice && !isCorrectOpt && (
                  <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-1" />
                )}
              </button>
            );
          })}
        </div>

        {/* Optional hint before answering */}
        {!answered && (
          <div className="flex items-center justify-between gap-3 pt-1">
            {!showHint ? (
              <button
                type="button"
                onClick={() => setShowHint(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300 hover:text-amber-200 transition-colors"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                Precisa de uma dica?
              </button>
            ) : (
              <div className="rounded-lg bg-amber-950/40 border border-amber-500/30 px-3.5 py-2.5 text-xs text-amber-200 flex items-start gap-2 w-full">
                <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{currentQuestion.hint}</span>
              </div>
            )}

            {!showHint && (
              <button
                type="button"
                onClick={() => setPhase('setup')}
                className="text-xs text-slate-400 hover:text-slate-200 transition-colors"
              >
                Encerrar rodada
              </button>
            )}
          </div>
        )}

        {/* Instant feedback & explanation */}
        {answered && (
          <div
            className={`rounded-xl p-4 border flex flex-wrap items-center justify-between gap-4 ${
              isSelectedCorrect
                ? 'bg-emerald-950/45 border-emerald-500/40'
                : 'bg-rose-950/40 border-rose-500/40'
            }`}
          >
            <div className="space-y-1 flex-1 min-w-[220px]">
              <div className="flex items-center gap-2 text-sm font-bold">
                {isSelectedCorrect ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-300">Resposta correta!</span>
                    <span className="font-mono text-amber-300 tabular-nums">
                      +{lastEarnedStars} ★
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-rose-400" />
                    <span className="text-rose-300">Quase lá! Veja a explicação:</span>
                  </>
                )}
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                {currentQuestion.explanation}
              </p>
            </div>

            <button
              type="button"
              onClick={handleNextQuestion}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors whitespace-nowrap shrink-0"
            >
              {currentIndex + 1 < ROUND_SIZE ? 'Próxima Pergunta' : 'Ver Resultado'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
