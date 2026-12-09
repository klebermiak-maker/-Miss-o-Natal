import { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Calculator,
  CheckCircle2,
  Compass,
  Flame,
  Gift,
  Globe2,
  KeyRound,
  Layers,
  Lock,
  Mountain,
  Paintbrush,
  Star,
  Target,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import {
  evaluateAchievements,
  type AchievementIconKey,
  type AchievementTier,
} from '../data/achievements';
import { GRADE_PROFILES, MATO_GROSSO_MISSIONS } from '../data/missions';
import type {
  AttemptRecord,
  BNCCQuestion,
  DashboardGradeFilter,
  GradeLevel,
  MissionStarRecord,
  PlayerProgress,
  SubjectArea,
} from '../types/game';
import { AvatarPreview } from './AvatarPreview';
import { QuickQuizPanel, type QuickQuizTopic } from './QuickQuizPanel';
import {
  formatGameModeLabel,
  formatRecordedGradeLabel,
  normalizeRecordedGrade,
  StarsEvolutionChart,
} from './StarsEvolutionChart';

interface EducationalDashboardProps {
  progress: PlayerProgress;
  onChangeGrade: (grade: GradeLevel) => void;
  onQuickQuizAnswer: (payload: {
    question: BNCCQuestion;
    correct: boolean;
    starsAwarded: number;
  }) => void;
  onQuickQuizRoundBonus: (bonusStars: number) => void;
  onClose: () => void;
}

const SUBJECT_META: Record<SubjectArea, { label: string; colorBar: string; textClass: string }> = {
  portugues: {
    label: 'Língua Portuguesa',
    colorBar: 'bg-sky-400',
    textClass: 'text-sky-300',
  },
  ortografia_gramatica: {
    label: 'Ortografia e Gramática',
    colorBar: 'bg-amber-400',
    textClass: 'text-amber-300',
  },
  matematica: {
    label: 'Matemática',
    colorBar: 'bg-emerald-400',
    textClass: 'text-emerald-300',
  },
};

const TIER_STYLES: Record<
  AchievementTier,
  { label: string; frameClass: string; iconClass: string; barClass: string }
> = {
  bronze: {
    label: 'Bronze',
    frameClass: 'bg-orange-950/60 border-orange-500/50',
    iconClass: 'text-orange-300',
    barClass: 'bg-orange-400',
  },
  prata: {
    label: 'Prata',
    frameClass: 'bg-slate-800/80 border-slate-400/50',
    iconClass: 'text-slate-200',
    barClass: 'bg-sky-300',
  },
  ouro: {
    label: 'Ouro',
    frameClass: 'bg-amber-950/60 border-amber-400/60',
    iconClass: 'text-amber-300',
    barClass: 'bg-amber-400',
  },
};

export interface BNCCSkillRow {
  key: string;
  code: string;
  skill: string;
  subject: SubjectArea;
  total: number;
  hits: number;
  pct: number;
  grade: GradeLevel | null;
  gradeLabel: string;
}

export interface GradeBucketSummary {
  key: string;
  grade: GradeLevel | null;
  label: string;
  totalAttempts: number;
  correctAttempts: number;
  accuracy: number;
  missionAttempts: number;
  missionHits: number;
  quickQuizAttempts: number;
  quickQuizHits: number;
  missionsCompletedCount: number;
}

export interface FilteredDashboardStats {
  filter: DashboardGradeFilter;
  filterLabel: string;
  filteredAttempts: AttemptRecord[];
  filteredMissionHistory: MissionStarRecord[];
  totalAttempts: number;
  correctAttempts: number;
  accuracy: number;
  missionTotal: number;
  missionHits: number;
  missionAccuracy: number;
  quickQuizTotal: number;
  quickQuizHits: number;
  quickQuizAccuracy: number;
  quickLessonTotal: number;
  quickLessonHits: number;
  subjectStats: Array<{ subject: SubjectArea; total: number; hits: number; pct: number }>;
  bnccRows: BNCCSkillRow[];
  overviewGradeBuckets: GradeBucketSummary[];
}

export function isQuickQuizAttempt(att: AttemptRecord): boolean {
  return att.gameMode === 'quiz_rapido' || att.cityName === 'Quiz Rápido';
}

export function computeDashboardStatsForFilter(
  progress: PlayerProgress,
  filter: DashboardGradeFilter,
): FilteredDashboardStats {
  const allAttempts = Array.isArray(progress.attempts) ? progress.attempts : [];
  const allMissionHistory = Array.isArray(progress.missionHistory) ? progress.missionHistory : [];

  const matchesGradeFilter = (rawGrade: unknown): boolean => {
    if (filter === 'all') return true;
    const norm = normalizeRecordedGrade(rawGrade);
    if (filter === 'undefined_grade') return norm === null;
    return norm === filter;
  };

  const filteredAttempts = allAttempts.filter((att) => matchesGradeFilter(att.grade));
  const filteredMissionHistory = allMissionHistory.filter((rec) => matchesGradeFilter(rec.grade));

  const totalAttempts = filteredAttempts.length;
  const correctAttempts = filteredAttempts.filter((a) => a.correct).length;
  const accuracy = totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0;

  const missionAttemptsList = filteredAttempts.filter((a) => !isQuickQuizAttempt(a));
  const missionTotal = missionAttemptsList.length;
  const missionHits = missionAttemptsList.filter((a) => a.correct).length;
  const missionAccuracy = missionTotal > 0 ? Math.round((missionHits / missionTotal) * 100) : 0;

  const quickQuizList = filteredAttempts.filter((a) => isQuickQuizAttempt(a));
  const quickQuizTotal = quickQuizList.length;
  const quickQuizHits = quickQuizList.filter((a) => a.correct).length;
  const quickQuizAccuracy =
    quickQuizTotal > 0 ? Math.round((quickQuizHits / quickQuizTotal) * 100) : 0;

  const quickLessonList = filteredAttempts.filter((a) => a.gameMode === 'aula_rapida');
  const quickLessonTotal = quickLessonList.length;
  const quickLessonHits = quickLessonList.filter((a) => a.correct).length;

  const subjectStats = (['portugues', 'ortografia_gramatica', 'matematica'] as SubjectArea[]).map(
    (subject) => {
      const list = filteredAttempts.filter((a) => a.subject === subject);
      const hits = list.filter((a) => a.correct).length;
      const pct = list.length > 0 ? Math.round((hits / list.length) * 100) : 0;
      return { subject, total: list.length, hits, pct };
    },
  );

  // Aggregate mastery per BNCC code + recorded grade so ungraded legacy records stay grouped under "Série indefinida"
  const bnccMap = new Map<
    string,
    {
      key: string;
      code: string;
      skill: string;
      subject: SubjectArea;
      total: number;
      hits: number;
      grade: GradeLevel | null;
      gradeLabel: string;
    }
  >();

  for (const att of filteredAttempts) {
    const normGrade = normalizeRecordedGrade(att.grade);
    const gradeLabel = formatRecordedGradeLabel(att.grade);
    const mapKey = `${att.bnccCode}__${normGrade ?? 'undefined'}`;
    const existing = bnccMap.get(mapKey);
    if (existing) {
      existing.total += 1;
      if (att.correct) existing.hits += 1;
    } else {
      bnccMap.set(mapKey, {
        key: mapKey,
        code: att.bnccCode,
        skill: att.bnccSkill,
        subject: att.subject,
        total: 1,
        hits: att.correct ? 1 : 0,
        grade: normGrade,
        gradeLabel,
      });
    }
  }

  const bnccRows: BNCCSkillRow[] = Array.from(bnccMap.values())
    .map((item) => ({
      ...item,
      pct: item.total > 0 ? Math.round((item.hits / item.total) * 100) : 0,
    }))
    .sort((a, b) => a.code.localeCompare(b.code));

  // Overview buckets by school grade (1º to 5º Ano + Série indefinida)
  const bucketDefs: Array<{ key: string; grade: GradeLevel | null; label: string }> = [
    { key: 'g1', grade: 1, label: '1º Ano' },
    { key: 'g2', grade: 2, label: '2º Ano' },
    { key: 'g3', grade: 3, label: '3º Ano' },
    { key: 'g4', grade: 4, label: '4º Ano' },
    { key: 'g5', grade: 5, label: '5º Ano' },
    { key: 'g_undef', grade: null, label: 'Série indefinida' },
  ];

  const overviewGradeBuckets: GradeBucketSummary[] = bucketDefs.map((b) => {
    const attForBucket = allAttempts.filter((a) => normalizeRecordedGrade(a.grade) === b.grade);
    const mhForBucket = allMissionHistory.filter(
      (m) => normalizeRecordedGrade(m.grade) === b.grade,
    );
    const mAtt = attForBucket.filter((a) => !isQuickQuizAttempt(a));
    const qAtt = attForBucket.filter((a) => isQuickQuizAttempt(a));
    const hits = attForBucket.filter((a) => a.correct).length;
    const total = attForBucket.length;
    return {
      key: b.key,
      grade: b.grade,
      label: b.label,
      totalAttempts: total,
      correctAttempts: hits,
      accuracy: total > 0 ? Math.round((hits / total) * 100) : 0,
      missionAttempts: mAtt.length,
      missionHits: mAtt.filter((a) => a.correct).length,
      quickQuizAttempts: qAtt.length,
      quickQuizHits: qAtt.filter((a) => a.correct).length,
      missionsCompletedCount: mhForBucket.length,
    };
  });

  const filterLabel =
    filter === 'all'
      ? 'Visão geral'
      : filter === 'undefined_grade'
        ? 'Série indefinida'
        : `${filter}º Ano`;

  return {
    filter,
    filterLabel,
    filteredAttempts,
    filteredMissionHistory,
    totalAttempts,
    correctAttempts,
    accuracy,
    missionTotal,
    missionHits,
    missionAccuracy,
    quickQuizTotal,
    quickQuizHits,
    quickQuizAccuracy,
    quickLessonTotal,
    quickLessonHits,
    subjectStats,
    bnccRows,
    overviewGradeBuckets,
  };
}

function AchievementIcon({ icon, className }: { icon: AchievementIconKey; className?: string }) {
  switch (icon) {
    case 'zap':
      return <Zap className={className} />;
    case 'gift':
      return <Gift className={className} />;
    case 'calculator':
      return <Calculator className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'key':
      return <KeyRound className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'mountain':
      return <Mountain className={className} />;
    case 'trophy':
      return <Trophy className={className} />;
    case 'paintbrush':
      return <Paintbrush className={className} />;
  }
}

export function EducationalDashboard({
  progress,
  onChangeGrade,
  onQuickQuizAnswer,
  onQuickQuizRoundBonus,
  onClose,
}: EducationalDashboardProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'quick_quiz'>('overview');
  const [selectedFilter, setSelectedFilter] = useState<DashboardGradeFilter>(progress.grade);
  const [quizInitialTopic, setQuizInitialTopic] = useState<QuickQuizTopic>('misto');
  const [badgeFilter, setBadgeFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  // Keep selectedFilter in sync if parent grade changes externally while viewing a specific grade
  useEffect(() => {
    if (selectedFilter !== 'all' && selectedFilter !== 'undefined_grade') {
      setSelectedFilter(progress.grade);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress.grade]);

  const handleSelectGradeFilter = (filter: DashboardGradeFilter) => {
    setSelectedFilter(filter);
    if (filter === 1 || filter === 2 || filter === 3 || filter === 4 || filter === 5) {
      onChangeGrade(filter);
    }
  };

  const stats = computeDashboardStatsForFilter(progress, selectedFilter);
  const activeQuizGrade: GradeLevel =
    selectedFilter === 1 ||
    selectedFilter === 2 ||
    selectedFilter === 3 ||
    selectedFilter === 4 ||
    selectedFilter === 5
      ? selectedFilter
      : progress.grade;
  const quizGradeStats = computeDashboardStatsForFilter(progress, activeQuizGrade);

  const undefinedBucket = stats.overviewGradeBuckets.find((b) => b.grade === null);
  const hasUndefinedRecords =
    Boolean(undefinedBucket) &&
    (undefinedBucket!.totalAttempts > 0 || undefinedBucket!.missionsCompletedCount > 0);

  const achievements = evaluateAchievements(progress);
  const unlockedBadgesCount = achievements.filter((a) => a.unlocked).length;
  const filteredAchievements = achievements.filter((a) => {
    if (badgeFilter === 'unlocked') return a.unlocked;
    if (badgeFilter === 'locked') return !a.unlocked;
    return true;
  });

  const weakestSubject = [...stats.subjectStats]
    .filter((s) => s.total > 0)
    .sort((a, b) => a.pct - b.pct)[0];

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-4 md:p-6 bg-[#060b16]/85 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bncc-dashboard-title"
    >
      <div className="w-full max-w-6xl rounded-2xl bg-[#0e172a] border border-slate-700/80 shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 border-b border-slate-800">
          <div className="flex items-center gap-4">
            <AvatarPreview avatar={progress.avatar} size={54} className="rounded-xl shrink-0" />
            <div>
              <p className="text-xs text-slate-400">
                Painel de Desempenho Educacional · BNCC Anos Iniciais
              </p>
              <h2 id="bncc-dashboard-title" className="text-xl md:text-2xl font-bold text-slate-50">
                {progress.avatar.name} ·{' '}
                {selectedFilter === 'all'
                  ? 'Visão geral (todas as séries)'
                  : selectedFilter === 'undefined_grade'
                    ? 'Série indefinida'
                    : `${selectedFilter}º Ano do Ensino Fundamental`}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Filtro por ano escolar BNCC"
              className="flex flex-wrap items-center gap-1 p-1 bg-[#16213a] rounded-xl border border-slate-800"
            >
              <button
                type="button"
                aria-pressed={selectedFilter === 'all'}
                onClick={() => handleSelectGradeFilter('all')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  selectedFilter === 'all'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Visão geral</span>
              </button>
              {GRADE_PROFILES.map((gp) => (
                <button
                  key={gp.grade}
                  type="button"
                  aria-pressed={selectedFilter === gp.grade}
                  onClick={() => handleSelectGradeFilter(gp.grade)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedFilter === gp.grade
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {gp.grade}º Ano
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Fechar painel educacional"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Dashboard Mode Switcher: Overview vs Quick Quiz */}
        <div className="px-6 py-3 border-b border-slate-800/90 bg-[#0c1425] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'overview'
                  ? 'bg-[#1a2947] text-slate-50 border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Target className="w-3.5 h-3.5 text-emerald-400" />
              Desempenho & Medalhas ({stats.filterLabel})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('quick_quiz')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'quick_quiz'
                  ? 'bg-amber-500 text-slate-950 border border-amber-400'
                  : 'bg-[#131e36] text-amber-300 hover:bg-[#1a2947] border border-amber-500/35'
              }`}
            >
              <Zap className={`w-3.5 h-3.5 ${activeTab === 'quick_quiz' ? 'fill-slate-950' : ''}`} />
              Quiz Rápido · {activeQuizGrade}º Ano (+★)
            </button>
          </div>

          <div className="text-xs text-slate-400 hidden sm:block">
            {selectedFilter === 'all'
              ? 'Exibindo resultados combinados de todas as séries e Série indefinida'
              : `Exibindo somente resultados registrados no ${stats.filterLabel} (Missões, Aula Rápida e Quiz Rápido)`}
          </div>
        </div>

        <div className="p-6 max-h-[72vh] overflow-y-auto custom-scroll space-y-6">
          {activeTab === 'quick_quiz' ? (
            <QuickQuizPanel
              grade={activeQuizGrade}
              stars={progress.stars}
              initialTopic={quizInitialTopic}
              recordedQuizHits={quizGradeStats.quickQuizHits}
              recordedQuizTotal={quizGradeStats.quickQuizTotal}
              recordedQuizAccuracy={quizGradeStats.quickQuizAccuracy}
              onRecordAnswer={onQuickQuizAnswer}
              onAwardRoundBonus={onQuickQuizRoundBonus}
              onBackToOverview={() => setActiveTab('overview')}
            />
          ) : (
            <>
              {/* 4-column KPI strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-xl bg-[#131e36] border border-slate-800 p-4">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Aproveitamento ({stats.filterLabel})</span>
                    <Target className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-2xl font-bold text-slate-50 mt-2 font-mono tabular-nums">
                    {stats.totalAttempts > 0 ? `${stats.accuracy}%` : '—'}
                  </div>
                  <div className="text-xs text-slate-300 mt-1 tabular-nums">
                    {stats.correctAttempts} acertos em {stats.totalAttempts} tentativas
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 tabular-nums">
                    Missões: {stats.missionHits}/{stats.missionTotal} · Quiz Rápido:{' '}
                    {stats.quickQuizHits}/{stats.quickQuizTotal}
                  </div>
                </div>

                <div className="rounded-xl bg-[#131e36] border border-slate-800 p-4">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Missões e Quiz ({stats.filterLabel})</span>
                    <Gift className="w-4 h-4 text-rose-400" />
                  </div>
                  <div className="text-2xl font-bold text-slate-50 mt-2 font-mono tabular-nums">
                    {stats.filteredMissionHistory.length}{' '}
                    <span className="text-sm font-sans font-normal text-slate-400">partidas</span>
                  </div>
                  <div className="text-xs text-slate-300 mt-1 tabular-nums">
                    Quiz Rápido ({stats.filterLabel}):{' '}
                    {stats.quickQuizTotal > 0
                      ? `${stats.quickQuizHits}/${stats.quickQuizTotal} (${stats.quickQuizAccuracy}%)`
                      : '0/0'}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 tabular-nums">
                    Total global: {progress.totalPresentsDelivered} presentes ·{' '}
                    {progress.completedCityIds.length}/{MATO_GROSSO_MISSIONS.length} cidades
                  </div>
                </div>

                <div className="rounded-xl bg-[#131e36] border border-amber-400/35 p-4">
                  <div className="flex items-center justify-between text-xs text-amber-300">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Globe2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Saldo global de estrelas
                    </span>
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  </div>
                  <div className="text-2xl font-bold text-slate-50 mt-2 font-mono tabular-nums">
                    {progress.stars} ★
                  </div>
                  <div className="text-xs text-amber-200/90 mt-1 tabular-nums">
                    Saldo global compartilhado entre as séries
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 tabular-nums">
                    Total global acumulado: {progress.totalStarsEarned} estrelas
                  </div>
                </div>

                <div className="rounded-xl bg-[#131e36] border border-slate-800 p-4">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Medalhas e sequência</span>
                    <Award className="w-4 h-4 text-sky-400" />
                  </div>
                  <div className="text-2xl font-bold text-slate-50 mt-2 font-mono tabular-nums">
                    {unlockedBadgesCount}/{achievements.length}
                  </div>
                  <div className="text-xs text-slate-400 mt-1 tabular-nums">
                    Melhor sequência: {progress.bestStreak} acertos
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 tabular-nums">
                    Habilidades no filtro: {stats.bnccRows.length}
                  </div>
                </div>
              </div>

              {/* Combined Grade Breakdown inside "Visão geral" (1º to 5º Ano + Série indefinida) */}
              {selectedFilter === 'all' && (
                <section
                  aria-labelledby="overview-by-grade-heading"
                  className="rounded-xl bg-[#131e36] border border-slate-800 p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 id="overview-by-grade-heading" className="text-base font-bold text-slate-50">
                        Visão geral por Ano Escolar
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Resultados combinados de todas as séries. Registros anteriores sem série
                        identificada são reunidos em <strong className="text-slate-200">Série indefinida</strong>.
                      </p>
                    </div>
                    <span className="text-xs text-amber-300 font-medium">
                      Saldo global compartilhado: {progress.stars} ★
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {stats.overviewGradeBuckets.map((bucket) => {
                      const isUndefinedBucket = bucket.grade === null;
                      return (
                        <div
                          key={bucket.key}
                          className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2 ${
                            isUndefinedBucket
                              ? hasUndefinedRecords
                                ? 'bg-[#17223b] border-amber-400/45'
                                : 'bg-[#0e172a] border-slate-800/90'
                              : bucket.totalAttempts > 0 || bucket.missionsCompletedCount > 0
                                ? 'bg-[#15223d] border-slate-700'
                                : 'bg-[#0e172a] border-slate-800/80'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-slate-100">{bucket.label}</span>
                            <span className="font-mono text-xs font-semibold text-amber-300 tabular-nums">
                              {bucket.totalAttempts > 0 ? `${bucket.accuracy}%` : 'Sem registros'}
                            </span>
                          </div>

                          <div className="text-xs text-slate-300 space-y-1 font-mono tabular-nums">
                            <div>
                              Total: {bucket.correctAttempts}/{bucket.totalAttempts} acertos
                            </div>
                            <div className="text-[11px] text-slate-400">
                              Missões/Aulas: {bucket.missionHits}/{bucket.missionAttempts} · Quiz Rápido:{' '}
                              {bucket.quickQuizHits}/{bucket.quickQuizAttempts}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              Partidas concluídas: {bucket.missionsCompletedCount}
                            </div>
                          </div>

                          {bucket.grade !== null && (
                            <button
                              type="button"
                              onClick={() => handleSelectGradeFilter(bucket.grade!)}
                              className="self-start mt-1 text-xs font-semibold text-sky-300 hover:text-sky-200 underline"
                            >
                              Filtrar {bucket.label}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Christmas Stars Progress Line Chart across Completed Missions (filtered by grade) */}
              <StarsEvolutionChart
                progress={progress}
                gradeFilter={selectedFilter}
                onStartFlight={onClose}
              />

              {/* Saved Matches History (comparing Aventura completa vs Aula rápida) */}
              {stats.filteredMissionHistory.length > 0 && (
                <section
                  aria-labelledby="saved-matches-heading"
                  className="rounded-xl bg-[#131e36] border border-slate-800 overflow-hidden"
                >
                  <div className="px-5 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 id="saved-matches-heading" className="text-base font-bold text-slate-50">
                        Histórico de Partidas Salvas ({stats.filterLabel})
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Compare partidas equivalentes por modo (<strong className="text-slate-200">Aventura completa</strong> ou{' '}
                        <strong className="text-slate-200">Aula rápida</strong>) e ano escolar
                      </p>
                    </div>
                    <span className="text-xs text-slate-400 font-mono tabular-nums">
                      {stats.filteredMissionHistory.length} registros
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 text-xs text-slate-400">
                          <th className="py-2.5 px-5 font-medium">Etapa / Partida</th>
                          <th className="py-2.5 px-5 font-medium">Modo</th>
                          <th className="py-2.5 px-5 font-medium">Série</th>
                          <th className="py-2.5 px-5 font-medium text-right">Acertos BNCC</th>
                          <th className="py-2.5 px-5 font-medium text-right">Estrelas</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70 text-xs">
                        {[...stats.filteredMissionHistory].reverse().slice(0, 12).map((rec) => {
                          const modeLabel = formatGameModeLabel(rec.gameMode);
                          const gradeLabel = formatRecordedGradeLabel(rec.grade);
                          const pct =
                            rec.questionsTotal > 0
                              ? Math.round((rec.questionsCorrect / rec.questionsTotal) * 100)
                              : 0;
                          return (
                            <tr key={rec.id} className="hover:bg-slate-800/30">
                              <td className="py-2.5 px-5 font-semibold text-slate-100">
                                {rec.cityName}
                              </td>
                              <td className="py-2.5 px-5">
                                <span
                                  className={`inline-block px-2 py-0.5 rounded-md font-semibold ${
                                    rec.gameMode === 'aula_rapida'
                                      ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                                      : 'bg-amber-500/15 text-amber-300 border border-amber-400/40'
                                  }`}
                                >
                                  {modeLabel}
                                </span>
                              </td>
                              <td className="py-2.5 px-5 text-slate-300">{gradeLabel}</td>
                              <td className="py-2.5 px-5 text-right font-mono tabular-nums text-slate-200">
                                {rec.questionsTotal > 0
                                  ? `${rec.questionsCorrect}/${rec.questionsTotal} (${pct}%)`
                                  : '—'}
                              </td>
                              <td className="py-2.5 px-5 text-right font-mono font-semibold text-amber-300 tabular-nums">
                                +{rec.starsEarnedInMission} ★
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {/* Subject Breakdown & Pedagogical Recommendation */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 rounded-xl bg-[#131e36] border border-slate-800 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-50">
                      Desempenho por Componente Curricular ({stats.filterLabel})
                    </h3>
                    <span className="text-xs text-slate-400">Base Nacional Comum Curricular</span>
                  </div>

                  <div className="space-y-4">
                    {stats.subjectStats.map((stat) => {
                      const meta = SUBJECT_META[stat.subject];
                      const statusLabel =
                        stat.total === 0
                          ? 'Ainda não praticado'
                          : stat.pct >= 80
                            ? 'Dominado'
                            : stat.pct >= 50
                              ? 'Em desenvolvimento'
                              : 'Reforço recomendado';

                      return (
                        <div key={stat.subject} className="space-y-1.5">
                          <div className="flex items-center justify-between text-sm">
                            <span className={`font-semibold ${meta.textClass}`}>{meta.label}</span>
                            <span className="text-xs text-slate-300 tabular-nums">
                              {stat.total > 0 ? `${stat.hits}/${stat.total} (${stat.pct}%) · ` : ''}
                              {statusLabel}
                            </span>
                          </div>
                          <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${meta.colorBar}`}
                              style={{ width: `${stat.total > 0 ? Math.max(stat.pct, 6) : 0}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-xl bg-[#131e36] border border-slate-800 p-5 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="inline-flex items-center gap-2 text-sm font-bold text-slate-50">
                      <BookOpen className="w-4 h-4 text-amber-400" />
                      Orientação Pedagógica ({stats.filterLabel})
                    </div>
                    <p className="text-sm text-slate-300 mt-3 leading-relaxed">
                      {stats.totalAttempts === 0
                        ? `Nenhum desafio registrado em ${stats.filterLabel} ainda. Entregue presentes nas casas douradas, conclua a Aula Rápida ou responda ao Quiz Rápido para registrar suas habilidades BNCC nesta série.`
                        : weakestSubject && weakestSubject.pct < 75
                          ? `Excelente evolução! Em ${stats.filterLabel}, sugerimos praticar mais desafios de ${SUBJECT_META[weakestSubject.subject].label} nas próximas paradas de Mato Grosso.`
                          : `Parabéns, ${progress.avatar.name}! Seu desempenho em ${stats.filterLabel} está consistente em todas as áreas avaliadas (${stats.accuracy}% de acerto).`}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-slate-400">
                      Rota Itaúba → Cuiabá · {progress.completedCityIds.length} de{' '}
                      {MATO_GROSSO_MISSIONS.length} etapas
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const suggested: QuickQuizTopic =
                          weakestSubject?.subject === 'matematica'
                            ? 'matematica'
                            : weakestSubject
                              ? 'portugues'
                              : 'misto';
                        setQuizInitialTopic(suggested);
                        setActiveTab('quick_quiz');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors whitespace-nowrap"
                    >
                      <Zap className="w-3.5 h-3.5 fill-slate-950" />
                      Abrir Quiz Rápido ({activeQuizGrade}º Ano)
                    </button>
                  </div>
                </div>
              </div>

              {/* Medalhas e Conquistas (Badges) */}
              <div className="rounded-xl bg-[#131e36] border border-slate-800 p-5 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-50">Medalhas e Conquistas</h3>
                    <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                      {unlockedBadgesCount} de {achievements.length} medalhas conquistadas · Cada
                      medalha soma estrelas ao saldo global
                    </p>
                  </div>

                  <div className="flex items-center gap-1 p-1 bg-[#0e172a] rounded-xl border border-slate-800">
                    <button
                      type="button"
                      onClick={() => setBadgeFilter('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                        badgeFilter === 'all'
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      Todas ({achievements.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setBadgeFilter('unlocked')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                        badgeFilter === 'unlocked'
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      Conquistadas ({unlockedBadgesCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setBadgeFilter('locked')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                        badgeFilter === 'locked'
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      Em andamento ({achievements.length - unlockedBadgesCount})
                    </button>
                  </div>
                </div>

                {filteredAchievements.length === 0 ? (
                  <div className="py-8 text-center text-sm text-slate-400">
                    {badgeFilter === 'unlocked'
                      ? 'Nenhuma medalha conquistada ainda. Entregue presentes e vença os desafios da BNCC para desbloquear suas primeiras medalhas!'
                      : 'Incrível! Você já conquistou todas as medalhas disponíveis na rota de Itaúba a Cuiabá.'}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {filteredAchievements.map((badge) => {
                      const tier = TIER_STYLES[badge.tier];
                      return (
                        <div
                          key={badge.id}
                          className={`rounded-xl p-4 border flex flex-col justify-between gap-3 transition-colors ${
                            badge.unlocked
                              ? 'bg-[#172542] border-amber-400/50'
                              : 'bg-[#0f182c] border-slate-800/90 opacity-85'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${
                                badge.unlocked
                                  ? tier.frameClass
                                  : 'bg-slate-900 border-slate-700/80'
                              }`}
                            >
                              <AchievementIcon
                                icon={badge.icon}
                                className={`w-5 h-5 ${badge.unlocked ? tier.iconClass : 'text-slate-500'}`}
                              />
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                                <span>
                                  {badge.categoryLabel} · {tier.label}
                                </span>
                                <span className="font-mono text-amber-300 tabular-nums whitespace-nowrap">
                                  +{badge.rewardStars} ★
                                </span>
                              </div>
                              <h4 className="text-sm font-bold text-slate-50 mt-0.5 truncate">
                                {badge.title}
                              </h4>
                              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                                {badge.description}
                              </p>
                            </div>
                          </div>

                          <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
                            <div className="flex items-center justify-between text-xs">
                              {badge.unlocked ? (
                                <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Conquistada
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-slate-400">
                                  <Lock className="w-3 h-3" />
                                  Em andamento
                                </span>
                              )}
                              <span className="font-mono text-slate-300 tabular-nums">
                                {badge.current}/{badge.target}
                              </span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                  badge.unlocked ? 'bg-emerald-400' : tier.barClass
                                }`}
                                style={{
                                  width: `${badge.unlocked ? 100 : Math.max(badge.percent, badge.current > 0 ? 8 : 0)}%`,
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* BNCC Codes Matrix (filtered strictly by selected grade or combined in Visão geral) */}
              <div className="rounded-xl bg-[#131e36] border border-slate-800 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-slate-50">
                    Habilidades da BNCC Registradas ({stats.filterLabel})
                  </h3>
                  <span className="text-xs text-slate-400 tabular-nums">
                    {stats.bnccRows.length} habilidades praticadas neste filtro
                  </span>
                </div>

                {stats.bnccRows.length === 0 ? (
                  <div className="p-8 text-center text-sm text-slate-400">
                    Nenhuma habilidade BNCC registrada para{' '}
                    <strong className="text-slate-200">{stats.filterLabel}</strong> ainda. Voe pelo
                    trajeto, conclua a Aula Rápida ou responda ao Quiz Rápido nesta série.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 text-xs text-slate-400">
                          <th className="py-3 px-5 font-medium">Código BNCC</th>
                          <th className="py-3 px-5 font-medium">Componente e Série</th>
                          <th className="py-3 px-5 font-medium">Objetivo de Aprendizagem</th>
                          <th className="py-3 px-5 font-medium text-right">Acertos</th>
                          <th className="py-3 px-5 font-medium text-right">Situação</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70 text-sm">
                        {stats.bnccRows.map((row) => {
                          const pct = row.pct;
                          const status =
                            pct >= 80 ? 'Dominada' : pct >= 50 ? 'Em progresso' : 'A praticar';
                          const statusColor =
                            pct >= 80
                              ? 'text-emerald-400'
                              : pct >= 50
                                ? 'text-amber-300'
                                : 'text-rose-300';

                          return (
                            <tr key={row.key} className="hover:bg-slate-800/30">
                              <td className="py-3 px-5 font-mono text-xs font-semibold text-amber-300 whitespace-nowrap">
                                {row.code}
                              </td>
                              <td className="py-3 px-5 text-xs text-slate-300 whitespace-nowrap">
                                {SUBJECT_META[row.subject].label} ·{' '}
                                <span
                                  className={
                                    row.grade === null
                                      ? 'font-semibold text-amber-300'
                                      : 'text-slate-300'
                                  }
                                >
                                  {row.gradeLabel}
                                </span>
                              </td>
                              <td className="py-3 px-5 text-xs text-slate-300 max-w-md">
                                {row.skill}
                              </td>
                              <td className="py-3 px-5 text-xs text-slate-200 text-right font-mono tabular-nums whitespace-nowrap">
                                {row.hits}/{row.total} ({pct}%)
                              </td>
                              <td
                                className={`py-3 px-5 text-xs font-semibold text-right whitespace-nowrap ${statusColor}`}
                              >
                                <span className="inline-flex items-center gap-1 justify-end">
                                  {pct >= 80 && <CheckCircle2 className="w-3.5 h-3.5" />}
                                  {status}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
