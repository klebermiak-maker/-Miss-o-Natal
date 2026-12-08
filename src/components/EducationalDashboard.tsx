import { useState } from 'react';
import {
  Award,
  BookOpen,
  Calculator,
  CheckCircle2,
  Compass,
  Flame,
  Gift,
  KeyRound,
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
import type { BNCCQuestion, GradeLevel, PlayerProgress, SubjectArea } from '../types/game';
import { AvatarPreview } from './AvatarPreview';
import { QuickQuizPanel, type QuickQuizTopic } from './QuickQuizPanel';
import { StarsEvolutionChart } from './StarsEvolutionChart';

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
  const [quizInitialTopic, setQuizInitialTopic] = useState<QuickQuizTopic>('misto');
  const [badgeFilter, setBadgeFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  const totalAttempts = progress.attempts.length;
  const correctAttempts = progress.attempts.filter((a) => a.correct).length;
  const accuracy = totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0;

  const achievements = evaluateAchievements(progress);
  const unlockedBadgesCount = achievements.filter((a) => a.unlocked).length;
  const filteredAchievements = achievements.filter((a) => {
    if (badgeFilter === 'unlocked') return a.unlocked;
    if (badgeFilter === 'locked') return !a.unlocked;
    return true;
  });

  const subjectStats = (['portugues', 'ortografia_gramatica', 'matematica'] as SubjectArea[]).map(
    (subject) => {
      const list = progress.attempts.filter((a) => a.subject === subject);
      const hits = list.filter((a) => a.correct).length;
      const pct = list.length > 0 ? Math.round((hits / list.length) * 100) : 0;
      return { subject, total: list.length, hits, pct };
    },
  );

  // Aggregate mastery per BNCC code
  const bnccMap = new Map<
    string,
    { code: string; skill: string; subject: SubjectArea; total: number; hits: number; grade: GradeLevel }
  >();
  for (const att of progress.attempts) {
    const existing = bnccMap.get(att.bnccCode);
    if (existing) {
      existing.total += 1;
      if (att.correct) existing.hits += 1;
    } else {
      bnccMap.set(att.bnccCode, {
        code: att.bnccCode,
        skill: att.bnccSkill,
        subject: att.subject,
        total: 1,
        hits: att.correct ? 1 : 0,
        grade: att.grade,
      });
    }
  }
  const bnccRows = Array.from(bnccMap.values()).sort((a, b) => a.code.localeCompare(b.code));

  const weakestSubject = [...subjectStats]
    .filter((s) => s.total > 0)
    .sort((a, b) => a.pct - b.pct)[0];

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 md:p-6 bg-[#060b16]/85 overflow-y-auto">
      <div className="w-full max-w-6xl rounded-2xl bg-[#0e172a] border border-slate-700/80 shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 border-b border-slate-800">
          <div className="flex items-center gap-4">
            <AvatarPreview avatar={progress.avatar} size={54} className="rounded-xl shrink-0" />
            <div>
              <p className="text-xs text-slate-400">
                Painel de Desempenho Educacional · BNCC Anos Iniciais
              </p>
              <h2 className="text-xl md:text-2xl font-bold text-slate-50">
                {progress.avatar.name} · {progress.grade}º Ano do Ensino Fundamental
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-[#16213a] rounded-xl border border-slate-800">
              {GRADE_PROFILES.map((gp) => (
                <button
                  key={gp.grade}
                  type="button"
                  onClick={() => onChangeGrade(gp.grade)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    progress.grade === gp.grade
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
              Desempenho & Medalhas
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
              Quiz Rápido (+★)
            </button>
          </div>

          <div className="text-xs text-slate-400 hidden sm:block">
            Pratique Matemática e Português sem cronômetro para ganhar estrelas extras
          </div>
        </div>

        <div className="p-6 max-h-[72vh] overflow-y-auto custom-scroll space-y-6">
          {activeTab === 'quick_quiz' ? (
            <QuickQuizPanel
              grade={progress.grade}
              stars={progress.stars}
              initialTopic={quizInitialTopic}
              onRecordAnswer={onQuickQuizAnswer}
              onAwardRoundBonus={onQuickQuizRoundBonus}
              onBackToOverview={() => setActiveTab('overview')}
            />
          ) : (
            <>
          {/* 4-column KPI strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl bg-[#131e36] border border-slate-800 p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Aproveitamento BNCC</span>
                <Target className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-bold text-slate-50 mt-2 font-mono tabular-nums">
                {totalAttempts > 0 ? `${accuracy}%` : '—'}
              </div>
              <div className="text-xs text-slate-400 mt-1 tabular-nums">
                {correctAttempts} de {totalAttempts} desafios corretos
              </div>
            </div>

            <div className="rounded-xl bg-[#131e36] border border-slate-800 p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Presentes entregues</span>
                <Gift className="w-4 h-4 text-rose-400" />
              </div>
              <div className="text-2xl font-bold text-slate-50 mt-2 font-mono tabular-nums">
                {progress.totalPresentsDelivered}
              </div>
              <div className="text-xs text-slate-400 mt-1 tabular-nums">
                {progress.completedCityIds.length} de {MATO_GROSSO_MISSIONS.length} cidades concluídas
              </div>
            </div>

            <div className="rounded-xl bg-[#131e36] border border-slate-800 p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Estrelas acumuladas</span>
                <Star className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-2xl font-bold text-slate-50 mt-2 font-mono tabular-nums">
                {progress.totalStarsEarned}
              </div>
              <div className="text-xs text-slate-400 mt-1 tabular-nums">
                Saldo disponível: {progress.stars} estrelas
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
            </div>
          </div>

          {/* Christmas Stars Progress Line Chart across Completed Missions */}
          <StarsEvolutionChart progress={progress} onStartFlight={onClose} />

          {/* Subject Breakdown & Pedagogical Recommendation */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-xl bg-[#131e36] border border-slate-800 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-50">Desempenho por Componente Curricular</h3>
                <span className="text-xs text-slate-400">Base Nacional Comum Curricular</span>
              </div>

              <div className="space-y-4">
                {subjectStats.map((stat) => {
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
                  Orientação Pedagógica
                </div>
                <p className="text-sm text-slate-300 mt-3 leading-relaxed">
                  {totalAttempts === 0
                    ? `Tudo pronto para começar o trajeto do ${progress.grade}º Ano! Entregue presentes nas casas douradas e atravesse os Portais de Ortografia para registrar suas habilidades BNCC.`
                    : weakestSubject && weakestSubject.pct < 75
                      ? `Excelente evolução até agora! Sugerimos praticar mais desafios de ${SUBJECT_META[weakestSubject.subject].label} nas próximas cidades de Mato Grosso para consolidar o domínio desta área.`
                      : `Parabéns, ${progress.avatar.name}! Seu desempenho nos desafios do ${progress.grade}º Ano está consistente em todas as áreas avaliadas. Continue avançando rumo a Cuiabá ou experimente um ano escolar mais avançado!`}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-400">
                  Rota Itaúba → Cuiabá · {progress.completedCityIds.length} de {MATO_GROSSO_MISSIONS.length} etapas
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
                  Abrir Quiz Rápido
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
                  {unlockedBadgesCount} de {achievements.length} medalhas conquistadas · Cada medalha concede estrelas extras para o trenó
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
                            style={{ width: `${badge.unlocked ? 100 : Math.max(badge.percent, badge.current > 0 ? 8 : 0)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* BNCC Codes Matrix */}
          <div className="rounded-xl bg-[#131e36] border border-slate-800 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-50">Habilidades da BNCC Registradas</h3>
              <span className="text-xs text-slate-400 tabular-nums">
                {bnccRows.length} habilidades praticadas
              </span>
            </div>

            {bnccRows.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-400">
                Nenhuma habilidade BNCC registrada ainda. Voe pelo trajeto, entregue presentes nas casas com farol dourado e desbloqueie os portais de ortografia e gramática.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-xs text-slate-400">
                      <th className="py-3 px-5 font-medium">Código BNCC</th>
                      <th className="py-3 px-5 font-medium">Componente</th>
                      <th className="py-3 px-5 font-medium">Objetivo de Aprendizagem</th>
                      <th className="py-3 px-5 font-medium text-right">Acertos</th>
                      <th className="py-3 px-5 font-medium text-right">Situação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-sm">
                    {bnccRows.map((row) => {
                      const pct = Math.round((row.hits / row.total) * 100);
                      const status =
                        pct >= 80 ? 'Dominada' : pct >= 50 ? 'Em progresso' : 'A praticar';
                      const statusColor =
                        pct >= 80
                          ? 'text-emerald-400'
                          : pct >= 50
                            ? 'text-amber-300'
                            : 'text-rose-300';

                      return (
                        <tr key={row.code} className="hover:bg-slate-800/30">
                          <td className="py-3 px-5 font-mono text-xs font-semibold text-amber-300 whitespace-nowrap">
                            {row.code}
                          </td>
                          <td className="py-3 px-5 text-xs text-slate-300 whitespace-nowrap">
                            {SUBJECT_META[row.subject].label} · {row.grade}º Ano
                          </td>
                          <td className="py-3 px-5 text-xs text-slate-300 max-w-md">{row.skill}</td>
                          <td className="py-3 px-5 text-xs text-slate-200 text-right font-mono tabular-nums whitespace-nowrap">
                            {row.hits}/{row.total} ({pct}%)
                          </td>
                          <td className={`py-3 px-5 text-xs font-semibold text-right whitespace-nowrap ${statusColor}`}>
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
