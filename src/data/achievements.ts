import type { PlayerProgress } from '../types/game';

export type AchievementIconKey =
  | 'zap'
  | 'gift'
  | 'calculator'
  | 'book'
  | 'key'
  | 'flame'
  | 'compass'
  | 'mountain'
  | 'trophy'
  | 'paintbrush';

export type AchievementTier = 'bronze' | 'prata' | 'ouro';

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  categoryLabel: string;
  tier: AchievementTier;
  icon: AchievementIconKey;
  rewardStars: number;
  target: number;
  getCurrent: (progress: PlayerProgress) => number;
}

export interface EvaluatedAchievement extends AchievementDefinition {
  current: number;
  unlocked: boolean;
  percent: number;
}

export const ACHIEVEMENTS_CATALOG: AchievementDefinition[] = [
  {
    id: 'entregador_agil',
    title: 'Entregador Ágil',
    description: 'Entregue 5 presentes nas casas natalinas durante o voo em Mato Grosso.',
    categoryLabel: 'Entregas',
    tier: 'bronze',
    icon: 'zap',
    rewardStars: 40,
    target: 5,
    getCurrent: (p) => p.totalPresentsDelivered,
  },
  {
    id: 'mestre_operacoes',
    title: 'Mestre das Operações',
    description: 'Acerte 3 desafios de Matemática da BNCC de primeira tentativa.',
    categoryLabel: 'Matemática',
    tier: 'ouro',
    icon: 'calculator',
    rewardStars: 60,
    target: 3,
    getCurrent: (p) => p.attempts.filter((a) => a.subject === 'matematica' && a.correct).length,
  },
  {
    id: 'guardiao_palavras',
    title: 'Guardião das Palavras',
    description: 'Acerte 3 desafios de Língua Portuguesa da BNCC de primeira tentativa.',
    categoryLabel: 'Português',
    tier: 'ouro',
    icon: 'book',
    rewardStars: 60,
    target: 3,
    getCurrent: (p) => p.attempts.filter((a) => a.subject === 'portugues' && a.correct).length,
  },
  {
    id: 'chave_ortografia',
    title: 'Chave da Ortografia',
    description: 'Desbloqueie 2 portais de Ortografia e Gramática sem errar.',
    categoryLabel: 'Ortografia',
    tier: 'prata',
    icon: 'key',
    rewardStars: 60,
    target: 2,
    getCurrent: (p) =>
      p.attempts.filter((a) => a.subject === 'ortografia_gramatica' && a.correct).length,
  },
  {
    id: 'sequencia_brilhante',
    title: 'Sequência Brilhante',
    description: 'Alcance uma sequência de 3 acertos seguidos nos desafios BNCC.',
    categoryLabel: 'Precisão',
    tier: 'prata',
    icon: 'flame',
    rewardStars: 50,
    target: 3,
    getCurrent: (p) => p.bestStreak,
  },
  {
    id: 'viajante_nortao',
    title: 'Viajante do Nortão',
    description: 'Conclua a missão de Itaúba e atravesse o Rio Teles Pires rumo a Sinop.',
    categoryLabel: 'Exploração MT',
    tier: 'bronze',
    icon: 'compass',
    rewardStars: 40,
    target: 1,
    getCurrent: (p) => (p.completedCityIds.includes('itauba') ? 1 : 0),
  },
  {
    id: 'entregador_lendario',
    title: 'Noel das 20 Casas',
    description: 'Entregue 20 presentes acumulados em diferentes cidades mato-grossenses.',
    categoryLabel: 'Entregas',
    tier: 'prata',
    icon: 'gift',
    rewardStars: 80,
    target: 20,
    getCurrent: (p) => p.totalPresentsDelivered,
  },
  {
    id: 'artesao_treno',
    title: 'Artesão do Trenó',
    description: 'Desbloqueie um novo visual ou acessório na Oficina do Trenó.',
    categoryLabel: 'Oficina',
    tier: 'bronze',
    icon: 'paintbrush',
    rewardStars: 40,
    target: 1,
    getCurrent: (p) => Math.max(0, p.unlockedSleighItems.length - 4),
  },
  {
    id: 'desbravador_serra',
    title: 'Desbravador de Mato Grosso',
    description: 'Conclua 3 cidades da rota natalina pela BR-163 e Cerrado.',
    categoryLabel: 'Exploração MT',
    tier: 'prata',
    icon: 'mountain',
    rewardStars: 80,
    target: 3,
    getCurrent: (p) => p.completedCityIds.length,
  },
  {
    id: 'heroi_mato_grosso',
    title: 'Herói de Itaúba a Cuiabá',
    description: 'Complete todas as 6 cidades da rota natalina até a chegada em Cuiabá.',
    categoryLabel: 'Jornada Completa',
    tier: 'ouro',
    icon: 'trophy',
    rewardStars: 150,
    target: 6,
    getCurrent: (p) => p.completedCityIds.length,
  },
];

export function evaluateAchievements(progress: PlayerProgress): EvaluatedAchievement[] {
  const unlockedSet = new Set(progress.unlockedAchievementIds || []);
  return ACHIEVEMENTS_CATALOG.map((def) => {
    const rawCurrent = def.getCurrent(progress);
    const unlocked = unlockedSet.has(def.id) || rawCurrent >= def.target;
    const current = Math.min(rawCurrent, def.target);
    const percent = Math.round((current / def.target) * 100);
    return {
      ...def,
      current,
      unlocked,
      percent,
    };
  });
}

export function findNewlyUnlockedAchievements(progress: PlayerProgress): AchievementDefinition[] {
  const unlockedSet = new Set(progress.unlockedAchievementIds || []);
  return ACHIEVEMENTS_CATALOG.filter(
    (def) => !unlockedSet.has(def.id) && def.getCurrent(progress) >= def.target,
  );
}
