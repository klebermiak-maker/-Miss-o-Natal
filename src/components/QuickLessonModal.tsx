import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Home,
  MapPin,
  RotateCcw,
  Sparkles,
  Star,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  pickPortalQuestionForCity,
  pickQuestionForGrade,
} from '../data/bnccQuestions';
import { FORMAT_LABEL } from '../data/bnccQuestionFormats';
import { MATO_GROSSO_MISSIONS } from '../data/missions';
import { festiveAudio } from '../game/audio';
import {
  buildAlternativesNarrationText,
  buildExplanationNarrationText,
  buildQuestionNarrationText,
  buildSpellingNarrationText,
  stopNarration,
} from '../game/tts';
import type {
  BNCCQuestion,
  GradeLevel,
  MissionCity,
  PlayerProgress,
  SubjectArea,
} from '../types/game';
import { NarrationButton } from './NarrationButton';
import { QuestionInteraction } from './QuestionInteraction';

interface QuickLessonStopResult {
  stopNumber: number;
  city: MissionCity;
  question: BNCCQuestion;
  correct: boolean;
  starsEarned: number;
}

interface QuickLessonModalProps {
  grade: GradeLevel;
  studentName?: string;
  progress: PlayerProgress;
  onRecordStopAttempt: (params: {
    city: MissionCity;
    question: BNCCQuestion;
    correct: boolean;
    starsEarned: number;
    isFinalStop: boolean;
    totalHits: number;
    totalStops: number;
    totalStarsEarned: number;
  }) => void;
  onOpenDashboard: () => void;
  onRestartQuickLesson: () => void;
  onBackToStart: () => void;
}

const SUBJECT_LABEL: Record<SubjectArea, string> = {
  portugues: 'Língua Portuguesa',
  matematica: 'Matemática',
  ortografia_gramatica: 'Ortografia e Gramática',
};

const STOP_SUBJECT_ROTATION: SubjectArea[] = [
  'ortografia_gramatica',
  'portugues',
  'matematica',
  'ortografia_gramatica',
  'portugues',
  'matematica',
];

export const QuickLessonModal: React.FC<QuickLessonModalProps> = ({
  grade,
  studentName,
  progress,
  onRecordStopAttempt,
  onOpenDashboard,
  onRestartQuickLesson,
  onBackToStart,
}) => {
  const stops = useMemo(() => MATO_GROSSO_MISSIONS.slice(0, 6), []);
  const usedQuestionsRef = useRef<Set<string>>(new Set());
  const [currentStopIdx, setCurrentStopIdx] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<BNCCQuestion>(() =>
    pickPortalQuestionForCity(grade, stops[0]?.id ?? 'itauba', usedQuestionsRef.current),
  );
  const [hasAnswered, setHasAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [stopResults, setStopResults] = useState<QuickLessonStopResult[]>([]);
  const [isFinished, setIsFinished] = useState(false);

  const promptHeadingRef = useRef<HTMLHeadingElement>(null);
  const nextStopButtonRef = useRef<HTMLButtonElement>(null);
  const summaryHeadingRef = useRef<HTMLHeadingElement>(null);

  const currentCity = stops[currentStopIdx] ?? stops[0];
  const stopNumber = currentStopIdx + 1;
  const totalStops = stops.length;

  useEffect(() => {
    return () => {
      stopNarration();
    };
  }, []);

  useEffect(() => {
    if (!isFinished) {
      const timer = window.setTimeout(() => {
        promptHeadingRef.current?.focus();
      }, 40);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(() => {
      summaryHeadingRef.current?.focus();
    }, 40);
    return () => window.clearTimeout(timer);
  }, [currentStopIdx, currentQuestion.id, isFinished]);

  const handleAnswer = (correct: boolean) => {
    if (hasAnswered) return;
    stopNarration();
    setHasAnswered(true);
    setIsCorrect(correct);

    if (correct) {
      festiveAudio.playCorrectAnswer();
    } else {
      festiveAudio.playWrongAnswer();
    }

    const starsEarned = correct ? 35 : 15;
    const stopResult: QuickLessonStopResult = {
      stopNumber,
      city: currentCity,
      question: currentQuestion,
      correct,
      starsEarned,
    };

    const nextResults = [...stopResults, stopResult];
    setStopResults(nextResults);

    const isFinalStop = currentStopIdx + 1 >= totalStops;
    const nextHits = nextResults.filter((r) => r.correct).length;
    const nextStars = nextResults.reduce((acc, r) => acc + r.starsEarned, 0);

    onRecordStopAttempt({
      city: currentCity,
      question: currentQuestion,
      correct,
      starsEarned,
      isFinalStop,
      totalHits: nextHits,
      totalStops,
      totalStarsEarned: nextStars,
    });

    window.setTimeout(() => {
      nextStopButtonRef.current?.focus();
    }, 60);
  };

  const handleAdvanceStop = () => {
    stopNarration();

    if (currentStopIdx + 1 >= totalStops) {
      setIsFinished(true);
      return;
    }

    const nextIdx = currentStopIdx + 1;
    const nextCity = stops[nextIdx];
    const nextSubject = STOP_SUBJECT_ROTATION[nextIdx % STOP_SUBJECT_ROTATION.length];
    const nextQuestion =
      nextCity.id === 'itauba'
        ? pickPortalQuestionForCity(grade, nextCity.id, usedQuestionsRef.current)
        : pickQuestionForGrade(grade, nextSubject, usedQuestionsRef.current);

    setCurrentStopIdx(nextIdx);
    setCurrentQuestion(nextQuestion);
    setHasAnswered(false);
    setIsCorrect(false);
  };

  const handleRestart = () => {
    stopNarration();
    usedQuestionsRef.current = new Set();
    const firstQuestion = pickPortalQuestionForCity(
      grade,
      stops[0]?.id ?? 'itauba',
      usedQuestionsRef.current,
    );
    setCurrentStopIdx(0);
    setCurrentQuestion(firstQuestion);
    setHasAnswered(false);
    setIsCorrect(false);
    setStopResults([]);
    setIsFinished(false);
    onRestartQuickLesson();
  };

  const totalHits = stopResults.filter((r) => r.correct).length;
  const totalAnswered = stopResults.length;
  const totalStarsEarned = stopResults.reduce((acc, r) => acc + r.starsEarned, 0);

  const previousQuickLessonRecords = useMemo(() => {
    return (progress.missionHistory || []).filter(
      (r) => r.gameMode === 'aula_rapida' && (r.grade ?? progress.grade) === grade,
    );
  }, [progress.missionHistory, progress.grade, grade]);

  const promptNarrationText = buildQuestionNarrationText(currentQuestion);
  const alternativesNarrationText = buildAlternativesNarrationText(currentQuestion);
  const spellingNarrationText =
    currentQuestion.subject === 'ortografia_gramatica'
      ? buildSpellingNarrationText(currentQuestion)
      : '';
  const explanationNarrationText = buildExplanationNarrationText(currentQuestion, isCorrect);
  const formatLabel = FORMAT_LABEL[currentQuestion.format ?? 'multiple_choice'];

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Modo Aula Rápida: Rota Itaúba a Cuiabá"
    >
      <div className="w-full max-w-3xl bg-slate-900 border-2 border-amber-400/70 rounded-2xl shadow-2xl overflow-hidden my-auto">
        {/* Top Header */}
        <div className="bg-gradient-to-r from-amber-900/70 via-slate-900 to-emerald-950/70 px-5 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/20 border border-amber-400/50 text-amber-300 text-xs font-extrabold uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5" />
              Modo: Aula rápida
            </span>
            <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold">
              {grade}º Ano EF
            </span>
            {studentName && (
              <span className="text-xs text-slate-300 font-medium">
                Aluno(a): <strong className="text-white">{studentName}</strong>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenDashboard}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/40 text-xs font-bold flex items-center gap-1.5 transition"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Painel BNCC
            </button>
            <button
              type="button"
              onClick={onBackToStart}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition"
            >
              <Home className="w-3.5 h-3.5" />
              Início
            </button>
          </div>
        </div>

        {/* Route Progress Indicator (1 to 6) */}
        <div className="bg-slate-950/70 px-5 py-3 border-b border-slate-800/80">
          <div className="flex items-center justify-between mb-2">
            <span
              className="text-xs font-extrabold uppercase tracking-wider text-amber-300"
              data-testid="quick-lesson-progress-label"
            >
              {isFinished
                ? 'Rota concluída: 6 de 6 paradas'
                : `Parada ${stopNumber} de ${totalStops} · ${currentCity.name}`}
            </span>
            <span className="text-xs text-slate-300 font-semibold tabular-nums">
              Progresso: {isFinished ? totalStops : stopNumber} / {totalStops}
            </span>
          </div>

          <div
            className="grid grid-cols-6 gap-1.5"
            role="list"
            aria-label="Paradas da Aula Rápida entre Itaúba e Cuiabá"
          >
            {stops.map((city, idx) => {
              const result = stopResults[idx];
              const isCurrent = !isFinished && idx === currentStopIdx;
              return (
                <div
                  key={city.id}
                  role="listitem"
                  className={`px-2 py-1.5 rounded-lg border text-center transition ${
                    result
                      ? result.correct
                        ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-200'
                        : 'bg-amber-950/60 border-amber-500/50 text-amber-200'
                      : isCurrent
                      ? 'bg-amber-500/20 border-amber-400 text-white ring-2 ring-amber-400/50'
                      : 'bg-slate-900/70 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="text-[10px] font-bold uppercase tracking-tight truncate">
                    {idx + 1}. {city.name}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {!isFinished ? (
          <div className="p-5 sm:p-6 space-y-5">
            {/* Stop Context Banner */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <MapPin className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <div className="text-sm font-extrabold text-white">
                    Parada {stopNumber} de {totalStops}: {currentCity.name} ({currentCity.regionTag})
                  </div>
                  <div className="text-xs text-slate-300">
                    {SUBJECT_LABEL[currentQuestion.subject]} ·{' '}
                    <span className="font-mono text-amber-300 font-bold">
                      {currentQuestion.bnccCode}
                    </span>{' '}
                    · <span className="text-sky-300">{formatLabel}</span>
                  </div>
                </div>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-emerald-950/80 border border-emerald-500/40 text-emerald-300">
                Marco: {currentCity.landmarkName}
              </span>
            </div>

            {/* Question Prompt with programmatic focus */}
            <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 space-y-3">
              <h2
                ref={promptHeadingRef}
                tabIndex={-1}
                className="text-base sm:text-lg font-bold text-white leading-snug rounded-lg focus:outline-2 focus:outline-amber-400 focus:outline-offset-4"
              >
                {currentQuestion.prompt}
              </h2>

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
                {currentQuestion.subject === 'ortografia_gramatica' && (
                  <NarrationButton
                    text={spellingNarrationText}
                    idleLabel="Soletrar alternativas"
                    speakingLabel="Parar soletração"
                    size="sm"
                  />
                )}
                {hasAnswered && (
                  <NarrationButton
                    text={explanationNarrationText}
                    idleLabel="Ouvir explicação"
                    speakingLabel="Parar explicação"
                    size="sm"
                  />
                )}
              </div>
            </div>

            {/* Interactive Question Formats */}
            <QuestionInteraction
              key={currentQuestion.id}
              question={currentQuestion}
              allowRetry={false}
              locked={hasAnswered}
              onAttempt={handleAnswer}
            />

            {/* Screen-reader live region & feedback */}
            <div
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className="min-h-[1rem]"
            >
              {hasAnswered && (
                <div
                  className={`p-4 rounded-xl border-2 space-y-3 ${
                    isCorrect
                      ? 'bg-emerald-950/70 border-emerald-500/70 text-emerald-100'
                      : 'bg-rose-950/70 border-rose-500/70 text-rose-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-extrabold text-base">
                      {isCorrect ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                      )}
                      <span>
                        {isCorrect
                          ? `Resposta correta! +35 estrelas em ${currentCity.name}`
                          : `Resposta incorreta. +15 estrelas de participação em ${currentCity.name}`}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-slate-200 leading-relaxed">
                    <strong>Explicação ({currentQuestion.bnccCode}):</strong>{' '}
                    {currentQuestion.explanation}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <NarrationButton
                      text={explanationNarrationText}
                      idleLabel="Ouvir explicação"
                      speakingLabel="Parar explicação"
                      size="sm"
                    />
                    <button
                      ref={nextStopButtonRef}
                      type="button"
                      onClick={handleAdvanceStop}
                      className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm flex items-center gap-2 shadow-lg transition"
                    >
                      <span>
                        {stopNumber < totalStops
                          ? `Próxima parada (${stopNumber + 1} de ${totalStops}: ${
                              stops[currentStopIdx + 1]?.name
                            })`
                          : 'Ver resultado da Aula Rápida'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Final Summary of the 6-Stop Quick Lesson */
          <div className="p-6 space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-xs font-extrabold uppercase tracking-wider">
                <Sparkles className="w-4 h-4" />
                Aula rápida concluída · Modo: Aula rápida ({grade}º Ano)
              </div>
              <h2
                ref={summaryHeadingRef}
                tabIndex={-1}
                className="text-2xl sm:text-3xl font-black text-white rounded-lg focus:outline-2 focus:outline-amber-400 focus:outline-offset-4"
              >
                Resultado Final da Rota Itaúba – Cuiabá
              </h2>
              <p className="text-sm text-slate-300">
                Você percorreu as 6 cidades de Mato Grosso respondendo a 1 desafio por parada.
              </p>
            </div>

            {/* Key Metrics: Acertos, Desafios Respondidos, Estrelas */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-950/80 border border-emerald-500/40 rounded-xl p-4 text-center">
                <div className="text-xs font-bold uppercase text-emerald-300 tracking-wider">
                  Acertos
                </div>
                <div
                  className="text-3xl font-black text-white mt-1 tabular-nums"
                  data-testid="quick-lesson-hits"
                >
                  {totalHits} de {totalStops}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  {Math.round((totalHits / Math.max(1, totalStops)) * 100)}% de aproveitamento
                </div>
              </div>

              <div className="bg-slate-950/80 border border-sky-500/40 rounded-xl p-4 text-center">
                <div className="text-xs font-bold uppercase text-sky-300 tracking-wider">
                  Desafios respondidos
                </div>
                <div
                  className="text-3xl font-black text-white mt-1 tabular-nums"
                  data-testid="quick-lesson-answered"
                >
                  {totalAnswered}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  6 paradas (Itaúba a Cuiabá)
                </div>
              </div>

              <div className="bg-slate-950/80 border border-amber-500/40 rounded-xl p-4 text-center">
                <div className="text-xs font-bold uppercase text-amber-300 tracking-wider">
                  Estrelas ganhas
                </div>
                <div
                  className="text-3xl font-black text-amber-300 mt-1 flex items-center justify-center gap-1 tabular-nums"
                  data-testid="quick-lesson-stars"
                >
                  <Star className="w-6 h-6 fill-amber-300 text-amber-300" />+{totalStarsEarned}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  Registradas no modo Aula rápida
                </div>
              </div>
            </div>

            {/* Stop-by-stop Breakdown */}
            <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-2.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
                Desempenho nas 6 paradas ({grade}º Ano)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {stopResults.map((res) => (
                  <div
                    key={res.city.id}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {res.correct ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      )}
                      <span className="font-bold text-white truncate">
                        {res.stopNumber}. {res.city.name}
                      </span>
                      <span className="font-mono text-[11px] text-amber-300">
                        ({res.question.bnccCode})
                      </span>
                    </div>
                    <span className="font-bold text-amber-300 shrink-0 ml-2">
                      +{res.starsEarned} ★
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Comparison with Equivalent Quick Lesson Runs */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
              <span>
                Partidas equivalentes salvas no modo <strong>Aula rápida ({grade}º Ano)</strong>:
              </span>
              <span className="font-extrabold text-amber-300">
                {previousQuickLessonRecords.length}{' '}
                {previousQuickLessonRecords.length === 1
                  ? 'partida registrada'
                  : 'partidas registradas'}
              </span>
            </div>

            {/* Footer Action Buttons */}
            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onOpenDashboard}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/40 font-extrabold text-sm flex items-center gap-2 transition"
              >
                <BookOpen className="w-4 h-4" />
                Ver no Painel BNCC
              </button>

              <button
                type="button"
                onClick={handleRestart}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 font-extrabold text-sm flex items-center gap-2 transition"
              >
                <RotateCcw className="w-4 h-4" />
                Nova Aula Rápida
              </button>

              <button
                type="button"
                onClick={onBackToStart}
                className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm flex items-center gap-2 shadow-lg transition"
              >
                <Home className="w-4 h-4" />
                Voltar à Tela Inicial
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
