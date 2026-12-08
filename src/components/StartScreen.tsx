import { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Check,
  Map as MapIcon,
  Play,
  Sparkles,
  Star,
  User,
} from 'lucide-react';
import { GRADE_PROFILES, MATO_GROSSO_MISSIONS } from '../data/missions';
import type { AvatarConfig, EngineRenderMode, GradeLevel, MissionCity } from '../types/game';
import { AvatarPreview } from './AvatarPreview';
import { DailyTipCard } from './DailyTipCard';

interface StartScreenProps {
  initialGrade: GradeLevel;
  initialAvatar: AvatarConfig;
  nextCity: MissionCity;
  completedCount: number;
  stars: number;
  renderMode: EngineRenderMode;
  fallbackReason: string | null;
  claimedDailyTipToday: boolean;
  onClaimDailyTipBonus: () => void;
  onStart: (grade: GradeLevel, studentName: string) => void;
  onOpenAvatar: () => void;
  onOpenRouteMap: () => void;
  onOpenDashboard: () => void;
}

export function StartScreen({
  initialGrade,
  initialAvatar,
  nextCity,
  completedCount,
  stars,
  renderMode,
  fallbackReason,
  claimedDailyTipToday,
  onClaimDailyTipBonus,
  onStart,
  onOpenAvatar,
  onOpenRouteMap,
  onOpenDashboard,
}: StartScreenProps) {
  const [grade, setGrade] = useState<GradeLevel>(initialGrade);
  const [studentName, setStudentName] = useState<string>(initialAvatar.name);
  const startButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    setGrade(initialGrade);
  }, [initialGrade]);

  useEffect(() => {
    setStudentName(initialAvatar.name);
  }, [initialAvatar.name]);

  const selectedProfile = GRADE_PROFILES.find((p) => p.grade === grade) || GRADE_PROFILES[2];

  const handleStart = () => {
    const cleanName = studentName.trim() || 'Ajudante';
    onStart(grade, cleanName);
  };

  return (
    <main
      aria-labelledby="start-screen-title"
      className="fixed inset-0 z-30 flex items-center justify-center p-4 md:p-6 overflow-y-auto bg-gradient-to-b from-[#070d1f]/88 via-[#0d1833]/84 to-[#081022]/90"
    >
      <div className="w-full max-w-5xl rounded-2xl bg-[#0e172a]/96 border border-slate-700/85 shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="px-6 sm:px-8 py-6 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-amber-400">
              <span>Rota do Trenó: Itaúba a Cuiabá</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-300">BNCC 1º ao 5º ano</span>
              <span aria-hidden="true">·</span>
              <span className={renderMode === '2d' ? 'text-sky-300' : 'text-emerald-300'}>
                {renderMode === '2d' ? 'Versão 2D ativa' : 'Cenário 3D ativo'}
              </span>
            </div>
            <h1
              id="start-screen-title"
              className="text-2xl sm:text-4xl font-bold text-slate-50 mt-1.5 tracking-tight"
            >
              Natal no Mato Grosso {renderMode === '3d' ? '3D' : '2D'}
            </h1>
            <p className="text-sm text-slate-300 mt-1.5 max-w-2xl leading-relaxed">
              Voe de trenó pelas 6 cidades da BR-163 até Cuiabá, entregue presentes e vença desafios
              de Língua Portuguesa, Ortografia, Gramática e Matemática.
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono tabular-nums shrink-0">
            <div className="text-right">
              <div className="text-[11px] font-sans text-slate-400">Cidades</div>
              <div className="text-base font-bold text-slate-100">
                {completedCount}/{MATO_GROSSO_MISSIONS.length}
              </div>
            </div>
            <div className="h-8 w-px bg-slate-800" aria-hidden="true" />
            <div className="text-right">
              <div className="text-[11px] font-sans text-slate-400">Estrelas</div>
              <div className="text-base font-bold text-amber-400 inline-flex items-center gap-1">
                <Star className="w-4 h-4 fill-amber-400" aria-hidden="true" />
                {stars}
              </div>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8 space-y-6 max-h-[78vh] overflow-y-auto custom-scroll">
          {renderMode === '2d' && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl bg-[#13223e] border border-sky-400/45 px-4 py-3 text-xs sm:text-sm text-sky-100 leading-relaxed"
            >
              <strong className="font-semibold text-sky-300">Modo 2D ativado automaticamente:</strong>{' '}
              o WebGL não está disponível neste navegador
              {fallbackReason ? ` (${fallbackReason})` : ''}. Todas as 6 fases de Mato Grosso,
              questões da BNCC, gabaritos, pontuação e tela final funcionam normalmente em 2D.
            </div>
          )}

          <DailyTipCard
            claimedToday={claimedDailyTipToday}
            onClaimDailyBonus={onClaimDailyTipBonus}
            compact
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left column: Student profile & Grade selector */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-xl bg-[#131e36] border border-slate-800 p-4">
                <AvatarPreview
                  avatar={{ ...initialAvatar, name: studentName }}
                  size={68}
                  className="rounded-xl shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <label
                    htmlFor="start-student-name"
                    className="block text-xs font-semibold text-slate-200 mb-1.5"
                  >
                    Nome do estudante
                  </label>
                  <input
                    id="start-student-name"
                    type="text"
                    maxLength={24}
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Ex: Maria, João, Ana..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0c1426] border border-slate-700 text-slate-100 placeholder:text-slate-500 text-sm transition-colors"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-sm font-semibold text-slate-100">
                    Escolha sua série escolar (BNCC)
                  </span>
                  <span className="text-xs text-slate-400">{selectedProfile.ageRange}</span>
                </div>
                <div
                  className="grid grid-cols-2 sm:grid-cols-5 gap-2"
                  role="group"
                  aria-label="Série escolar BNCC"
                >
                  {GRADE_PROFILES.map((profile) => {
                    const active = profile.grade === grade;
                    return (
                      <button
                        key={profile.grade}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setGrade(profile.grade)}
                        className={`flex items-center justify-center gap-1.5 px-3 py-3 rounded-xl border text-sm font-semibold transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                            : 'bg-[#131e36] border-slate-700/80 text-slate-200 hover:border-slate-500'
                        }`}
                      >
                        {active && <Check className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />}
                        <span>{profile.label}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  {selectedProfile.focusTitle}: {selectedProfile.objectives.portugues}
                </p>
              </div>
            </div>

            {/* Right column: Next Mission & Primary Start CTA */}
            <div className="lg:col-span-5 rounded-xl bg-[#131e36] border border-amber-400/40 p-5 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="text-xs font-medium text-amber-400">
                  Próxima etapa · Missão 0{nextCity.index + 1} de {MATO_GROSSO_MISSIONS.length}
                </div>
                <h2 className="text-2xl font-bold text-slate-50">{nextCity.name}</h2>
                <p className="text-xs text-slate-300 leading-relaxed">
                  <strong className="text-slate-100">Marco Histórico:</strong> {nextCity.landmarkName}.{' '}
                  {nextCity.historicalNote}
                </p>
                <div className="pt-2 border-t border-slate-800 text-xs text-slate-300 space-y-1">
                  <div>
                    <strong className="text-slate-100">Controles:</strong> Setas ou WASD para voar ·
                    Espaço para entregar presentes
                  </div>
                  <div>
                    <strong className="text-slate-100">Teclado acessível:</strong> use Tab para
                    navegar e Enter ou Espaço para ativar qualquer botão
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  ref={startButtonRef}
                  type="button"
                  onClick={handleStart}
                  className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-base shadow-lg transition-colors whitespace-nowrap"
                >
                  <Play className="w-5 h-5 fill-slate-950 shrink-0" aria-hidden="true" />
                  Iniciar
                </button>
                <div className="text-[11px] text-center text-slate-400">
                  Decolar de {nextCity.name} ({grade}º Ano · +{nextCity.rewardStars} estrelas na
                  chegada)
                </div>
              </div>
            </div>
          </div>

          {/* Secondary Actions Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenAvatar}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#131e36] hover:bg-[#1c2b4a] border border-slate-700 text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <User className="w-4 h-4 text-rose-400" aria-hidden="true" />
                Personalizar Avatar
              </button>
              <button
                type="button"
                onClick={onOpenRouteMap}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#131e36] hover:bg-[#1c2b4a] border border-slate-700 text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <MapIcon className="w-4 h-4 text-sky-400" aria-hidden="true" />
                Mapa da Rota
              </button>
              <button
                type="button"
                onClick={onOpenDashboard}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#131e36] hover:bg-[#1c2b4a] border border-slate-700 text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <BarChart3 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                Painel BNCC
              </button>
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
              <span>Progresso salvo automaticamente neste navegador</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
