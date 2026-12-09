import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react';
import {
  ACCESSORY_OPTIONS,
  HAIR_COLORS,
  HAIR_STYLES,
  HAT_STYLES,
  OUTFIT_COLORS,
  SKIN_TONES,
} from '../data/customization';
import { GRADE_PROFILES } from '../data/missions';
import type { AvatarConfig, GradeLevel } from '../types/game';
import { AvatarPreview } from './AvatarPreview';
import { DailyTipCard } from './DailyTipCard';

interface OnboardingModalProps {
  mode: 'onboarding' | 'edit_avatar';
  initialGrade: GradeLevel;
  initialAvatar: AvatarConfig;
  claimedDailyTipToday?: boolean;
  onClaimDailyTipBonus?: () => void;
  onComplete: (grade: GradeLevel, avatar: AvatarConfig) => void;
  onCancel?: () => void;
}

export function OnboardingModal({
  mode,
  initialGrade,
  initialAvatar,
  claimedDailyTipToday = false,
  onClaimDailyTipBonus,
  onComplete,
  onCancel,
}: OnboardingModalProps) {
  const [step, setStep] = useState<'grade' | 'avatar'>(mode === 'edit_avatar' ? 'avatar' : 'grade');
  const [grade, setGrade] = useState<GradeLevel>(initialGrade);
  const [avatar, setAvatar] = useState<AvatarConfig>(initialAvatar);

  const selectedProfile = GRADE_PROFILES.find((p) => p.grade === grade) || GRADE_PROFILES[2];

  const handleFinish = () => {
    const cleanName = avatar.name.trim() || 'Ajudante';
    onComplete(grade, { ...avatar, name: cleanName });
  };

  const isUppercaseGrade = grade === 1 || grade === 2;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'onboarding' ? 'Configuração inicial do aluno' : 'Personalizar avatar'}
      className={`fixed inset-0 z-30 flex items-center justify-center p-4 md:p-6 bg-[#060b16]/75 overflow-y-auto ${
        isUppercaseGrade ? 'early-literacy-uppercase' : 'early-literacy-normal'
      }`}
    >
      <div className="w-full max-w-4xl rounded-2xl bg-[#0e172a] border border-slate-700/80 shadow-2xl overflow-hidden my-auto">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-slate-800">
          <div>
            <p className="text-xs font-medium text-amber-400">
              {mode === 'onboarding'
                ? 'Rota Natalina de Mato Grosso · Itaúba a Cuiabá'
                : 'Oficina de Personagem · Copiloto do Trenó'}
            </p>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-50 mt-1">
              {step === 'grade'
                ? 'Escolha sua série escolar (BNCC)'
                : 'Personalize seu avatar natalino'}
            </h1>
          </div>
          {mode === 'onboarding' ? (
            <div className="text-xs text-slate-400 tabular-nums whitespace-nowrap shrink-0">
              Etapa {step === 'grade' ? '1 de 2' : '2 de 2'}
            </div>
          ) : (
            onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white rounded-lg border border-slate-700 hover:border-slate-500 transition-colors whitespace-nowrap shrink-0"
              >
                Fechar
              </button>
            )
          )}
        </div>

        {/* Step 1: Grade Selection & Pedagogical Alignment */}
        {step === 'grade' && (
          <div className="p-6 md:p-8 space-y-6 max-h-[82vh] overflow-y-auto custom-scroll">
            {mode === 'onboarding' && onClaimDailyTipBonus && (
              <DailyTipCard
                claimedToday={claimedDailyTipToday}
                onClaimDailyBonus={onClaimDailyTipBonus}
                compact
              />
            )}

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              <div className="md:col-span-5 space-y-4">
                <div>
                  <label htmlFor="student-name" className="block text-sm font-medium text-slate-200 mb-2">
                    Nome do estudante
                  </label>
                  <input
                    id="student-name"
                    type="text"
                    maxLength={24}
                    value={avatar.name}
                    onChange={(e) => setAvatar({ ...avatar, name: e.target.value })}
                    placeholder="Ex: Maria, João, Ana..."
                    className="w-full px-4 py-2.5 rounded-lg bg-[#16213a] border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-amber-400 transition-colors"
                  />
                </div>

                <div>
                  <p className="text-sm font-medium text-slate-200 mb-2">
                    Ensino Fundamental — Anos Iniciais
                  </p>
                  <div className="grid grid-cols-1 gap-2">
                    {GRADE_PROFILES.map((profile) => {
                      const active = profile.grade === grade;
                      return (
                        <button
                          key={profile.grade}
                          type="button"
                          onClick={() => setGrade(profile.grade)}
                          className={`flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-colors ${
                            active
                              ? 'bg-amber-500/15 border-amber-400 text-white'
                              : 'bg-[#131d33] border-slate-800 text-slate-300 hover:border-slate-600'
                          }`}
                        >
                          <div>
                            <div className="font-semibold text-sm">{profile.label}</div>
                            <div className="text-xs text-slate-400 mt-0.5">{profile.ageRange}</div>
                          </div>
                          {active && <Check className="w-4 h-4 text-amber-400 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Pedagogical objectives preview */}
              <div className="md:col-span-7 rounded-xl bg-[#131e36] border border-slate-800 p-6 space-y-5">
                <div>
                  <div className="text-xs text-slate-400">
                    Alinhamento pedagógico · {selectedProfile.label} do Ensino Fundamental
                  </div>
                  <h2 className="text-xl font-bold text-slate-50 mt-1">
                    {selectedProfile.focusTitle}
                  </h2>
                </div>

                <div className="space-y-4 divide-y divide-slate-800/80">
                  <div className="pt-1">
                    <div className="text-sm font-semibold text-sky-300">Língua Portuguesa</div>
                    <p className="text-sm text-slate-300 mt-1 leading-relaxed">
                      {selectedProfile.objectives.portugues}
                    </p>
                  </div>
                  <div className="pt-4">
                    <div className="text-sm font-semibold text-amber-300">
                      Ortografia e Gramática (Portais da Rota)
                    </div>
                    <p className="text-sm text-slate-300 mt-1 leading-relaxed">
                      {selectedProfile.objectives.ortografia}
                    </p>
                  </div>
                  <div className="pt-4">
                    <div className="text-sm font-semibold text-emerald-300">Matemática</div>
                    <p className="text-sm text-slate-300 mt-1 leading-relaxed">
                      {selectedProfile.objectives.matematica}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-400 pt-2">
                  Você poderá trocar de série a qualquer momento no Painel Educacional para praticar novos desafios.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setStep('avatar')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
              >
                Continuar para o Avatar
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Avatar Customization */}
        {step === 'avatar' && (
          <div className="p-6 md:p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              {/* Live Avatar Card */}
              <div className="md:col-span-4 flex flex-col items-center rounded-xl bg-[#131e36] border border-slate-800 p-6 text-center">
                <AvatarPreview avatar={avatar} size={152} className="rounded-2xl shadow-lg" />
                <div className="mt-4 w-full">
                  <label htmlFor="avatar-name-input" className="sr-only">
                    Nome do copiloto
                  </label>
                  <input
                    id="avatar-name-input"
                    type="text"
                    maxLength={24}
                    value={avatar.name}
                    onChange={(e) => setAvatar({ ...avatar, name: e.target.value })}
                    className="w-full text-center px-3 py-2 rounded-lg bg-[#0e172a] border border-slate-700 text-slate-100 font-semibold text-base focus:border-amber-400"
                  />
                  <p className="text-xs text-slate-400 mt-2">
                    {grade}º Ano · Copiloto ao lado do Papai Noel no trenó 3D
                  </p>
                </div>
              </div>

              {/* Customization Controls */}
              <div className="md:col-span-8 space-y-5">
                {/* Skin tone + Hair color */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <div className="text-xs font-medium text-slate-300 mb-2">Tom de pele</div>
                    <div className="flex flex-wrap gap-2">
                      {SKIN_TONES.map((tone) => (
                        <button
                          key={tone.id}
                          type="button"
                          title={tone.label}
                          onClick={() => setAvatar({ ...avatar, skinTone: tone.hex })}
                          className={`w-9 h-9 rounded-full border-2 transition-transform ${
                            avatar.skinTone === tone.hex
                              ? 'border-amber-400 scale-110'
                              : 'border-slate-700 hover:scale-105'
                          }`}
                          style={{ backgroundColor: tone.hex }}
                          aria-label={`Tom de pele ${tone.label}`}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-medium text-slate-300 mb-2">Cor do cabelo</div>
                    <div className="flex flex-wrap gap-2">
                      {HAIR_COLORS.map((hc) => (
                        <button
                          key={hc.id}
                          type="button"
                          title={hc.label}
                          onClick={() => setAvatar({ ...avatar, hairColor: hc.hex })}
                          className={`w-9 h-9 rounded-full border-2 transition-transform ${
                            avatar.hairColor === hc.hex
                              ? 'border-amber-400 scale-110'
                              : 'border-slate-700 hover:scale-105'
                          }`}
                          style={{ backgroundColor: hc.hex }}
                          aria-label={`Cor do cabelo ${hc.label}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Hair style */}
                <div>
                  <div className="text-xs font-medium text-slate-300 mb-2">Estilo de cabelo</div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {HAIR_STYLES.map((hs) => (
                      <button
                        key={hs.id}
                        type="button"
                        onClick={() => setAvatar({ ...avatar, hairStyle: hs.id })}
                        className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                          avatar.hairStyle === hs.id
                            ? 'bg-amber-500/15 border-amber-400 text-amber-200'
                            : 'bg-[#131d33] border-slate-800 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        {hs.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Hat style */}
                <div>
                  <div className="text-xs font-medium text-slate-300 mb-2">Chapéu ou gorro</div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {HAT_STYLES.map((hat) => (
                      <button
                        key={hat.id}
                        type="button"
                        onClick={() => setAvatar({ ...avatar, hatStyle: hat.id })}
                        className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                          avatar.hatStyle === hat.id
                            ? 'bg-amber-500/15 border-amber-400 text-amber-200'
                            : 'bg-[#131d33] border-slate-800 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        {hat.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Outfit color */}
                <div>
                  <div className="text-xs font-medium text-slate-300 mb-2">Cor do traje natalino</div>
                  <div className="flex flex-wrap gap-2">
                    {OUTFIT_COLORS.map((oc) => (
                      <button
                        key={oc.id}
                        type="button"
                        onClick={() => setAvatar({ ...avatar, outfitColor: oc.hex })}
                        className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                          avatar.outfitColor === oc.hex
                            ? 'bg-slate-800 border-amber-400 text-white'
                            : 'bg-[#131d33] border-slate-800 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full shrink-0"
                          style={{ backgroundColor: oc.hex }}
                        />
                        {oc.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Accessory */}
                <div>
                  <div className="text-xs font-medium text-slate-300 mb-2">Acessório</div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {ACCESSORY_OPTIONS.map((acc) => (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => setAvatar({ ...avatar, accessory: acc.id })}
                        className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                          avatar.accessory === acc.id
                            ? 'bg-amber-500/15 border-amber-400 text-amber-200'
                            : 'bg-[#131d33] border-slate-800 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        {acc.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-800">
              {mode === 'onboarding' ? (
                <button
                  type="button"
                  onClick={() => setStep('grade')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:text-white hover:border-slate-500 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Voltar à Série
                </button>
              ) : (
                <div />
              )}

              <button
                type="button"
                onClick={handleFinish}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-4 h-4" />
                {mode === 'onboarding' ? 'Decolar de Itaúba' : 'Salvar Avatar'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
