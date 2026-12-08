import type { AvatarConfig, PlayerProgress, SleighConfig, SleighUpgradeItem } from '../types/game';

export const SKIN_TONES = [
  { id: 'claro', label: 'Claro', hex: '#F6D3B8' },
  { id: 'dourado', label: 'Dourado', hex: '#E6B58A' },
  { id: 'moreno', label: 'Moreno', hex: '#C68B59' },
  { id: 'castanho', label: 'Castanho', hex: '#8D5524' },
  { id: 'retinto', label: 'Retinto', hex: '#5C3820' },
];

export const HAIR_COLORS = [
  { id: 'preto', label: 'Preto', hex: '#1E1B18' },
  { id: 'castanho', label: 'Castanho', hex: '#5A3A22' },
  { id: 'loiro', label: 'Loiro', hex: '#D9A74A' },
  { id: 'ruivo', label: 'Ruivo', hex: '#A84226' },
];

export const OUTFIT_COLORS = [
  { id: 'vermelho', label: 'Vermelho Natal', hex: '#C81E2B' },
  { id: 'esmeralda', label: 'Verde Pantanal', hex: '#0F766E' },
  { id: 'azul', label: 'Azul Teles Pires', hex: '#1D4ED8' },
  { id: 'dourado', label: 'Ouro do Cerrado', hex: '#B45309' },
  { id: 'roxo', label: 'Violeta Ipê', hex: '#6D28D9' },
];

export const HAT_STYLES: Array<{ id: AvatarConfig['hatStyle']; label: string }> = [
  { id: 'gorro_noel', label: 'Gorro de Noel' },
  { id: 'chapeu_cerrado', label: 'Chapéu do Cerrado' },
  { id: 'tiara_rena', label: 'Tiara de Rena' },
  { id: 'boina_estrela', label: 'Boina Estrelada' },
];

export const HAIR_STYLES: Array<{ id: AvatarConfig['hairStyle']; label: string }> = [
  { id: 'curto', label: 'Curto' },
  { id: 'cacheado', label: 'Cacheado' },
  { id: 'longo', label: 'Longo' },
  { id: 'trancas', label: 'Tranças' },
];

export const ACCESSORY_OPTIONS: Array<{ id: AvatarConfig['accessory']; label: string }> = [
  { id: 'nenhum', label: 'Sem acessório' },
  { id: 'oculos', label: 'Óculos de leitura' },
  { id: 'cachecol', label: 'Cachecol festivo' },
  { id: 'estrela_dourada', label: 'Broche Estrela MT' },
];

export const SLEIGH_CATALOG: SleighUpgradeItem[] = [
  // Carroceria (Hull)
  {
    id: 'hull_classic',
    category: 'hull',
    name: 'Vermelho Noel Clássico',
    description: 'Madeira laqueada tradicional do Polo Norte com brilho natalino.',
    cost: 0,
    primaryColor: '#B91C1C',
    secondaryColor: '#F59E0B',
    metalness: 0.25,
    roughness: 0.35,
  },
  {
    id: 'hull_pantanal',
    category: 'hull',
    name: 'Verde Esmeralda do Pantanal',
    description: 'Acabamento inspirado nas matas e lagoas mato-grossenses.',
    cost: 120,
    primaryColor: '#0F766E',
    secondaryColor: '#FCD34D',
    metalness: 0.35,
    roughness: 0.28,
  },
  {
    id: 'hull_teles_pires',
    category: 'hull',
    name: 'Azul Real Teles Pires',
    description: 'Azul metálico profundo com detalhes prateados de inverno.',
    cost: 180,
    primaryColor: '#1E40AF',
    secondaryColor: '#E2E8F0',
    metalness: 0.45,
    roughness: 0.24,
  },
  {
    id: 'hull_cuiaba_gold',
    category: 'hull',
    name: 'Ouro Histórico de Cuiabá',
    description: 'Edição comemorativa em ouro escovado com veludo carmesim.',
    cost: 300,
    primaryColor: '#B45309',
    secondaryColor: '#FDE68A',
    metalness: 0.72,
    roughness: 0.22,
  },

  // Patins (Runners)
  {
    id: 'runner_gold',
    category: 'runner',
    name: 'Ouro Polido',
    description: 'Patins clássicos em liga dourada de alta estabilidade.',
    cost: 0,
    primaryColor: '#EAB308',
    metalness: 0.9,
    roughness: 0.18,
  },
  {
    id: 'runner_silver',
    category: 'runner',
    name: 'Prata Glacial',
    description: 'Aço prateado espelhado que reflete o céu estrelado.',
    cost: 100,
    primaryColor: '#E2E8F0',
    metalness: 0.95,
    roughness: 0.12,
  },
  {
    id: 'runner_copper',
    category: 'runner',
    name: 'Bronze da Chapada',
    description: 'Acabamento acobreado inspirado nos paredões de arenito.',
    cost: 160,
    primaryColor: '#D97706',
    metalness: 0.85,
    roughness: 0.22,
  },

  // Rastro Mágico (Trail)
  {
    id: 'trail_gold',
    category: 'trail',
    name: 'Poeira Estelar Dourada',
    description: 'Faíscas suaves de ouro acompanhando o voo do trenó.',
    cost: 0,
    primaryColor: '#FBBF24',
  },
  {
    id: 'trail_snow',
    category: 'trail',
    name: 'Brisa Polar Cristalina',
    description: 'Cristais luminosos azul-gelo cintilando atrás dos patins.',
    cost: 110,
    primaryColor: '#7DD3FC',
  },
  {
    id: 'trail_ipe',
    category: 'trail',
    name: 'Pétalas de Ipê-Amarelo',
    description: 'Rastro radiante em homenagem às flores do Cerrado.',
    cost: 190,
    primaryColor: '#FDE047',
  },
  {
    id: 'trail_aurora',
    category: 'trail',
    name: 'Aurora Esmeralda',
    description: 'Fita mágica esmeralda que ilumina a noite mato-grossense.',
    cost: 260,
    primaryColor: '#34D399',
  },

  // Acessório do Trenó (Wings / Boosters)
  {
    id: 'wing_lantern',
    category: 'wing',
    name: 'Lanterna Clássica',
    description: 'Farol frontal tradicional com luz quente de longo alcance.',
    cost: 0,
    primaryColor: '#F59E0B',
  },
  {
    id: 'wing_garland',
    category: 'wing',
    name: 'Guirlanda Real Iluminada',
    description: 'Guirlanda natalina com sinos dourados nas laterais do trenó.',
    cost: 140,
    primaryColor: '#16A34A',
  },
  {
    id: 'wing_golden',
    category: 'wing',
    name: 'Asas Douradas do Cerrado',
    description: 'Asas aerodinâmicas esculpidas em ouro para voos elegantes.',
    cost: 240,
    primaryColor: '#FACC15',
  },
  {
    id: 'wing_turbo',
    category: 'wing',
    name: 'Propulsores Estelares',
    description: 'Turbinas mágicas laterais com brilho azul-dourado.',
    cost: 320,
    primaryColor: '#38BDF8',
  },
];

export const DEFAULT_AVATAR: AvatarConfig = {
  name: 'Ajudante',
  skinTone: SKIN_TONES[1].hex,
  hairStyle: 'curto',
  hairColor: HAIR_COLORS[0].hex,
  hatStyle: 'gorro_noel',
  outfitColor: OUTFIT_COLORS[0].hex,
  accessory: 'cachecol',
};

export const DEFAULT_SLEIGH: SleighConfig = {
  hullId: 'hull_classic',
  runnerId: 'runner_gold',
  trailId: 'trail_gold',
  wingId: 'wing_lantern',
};

export const DEFAULT_PROGRESS: PlayerProgress = {
  onboarded: false,
  grade: 3,
  avatar: DEFAULT_AVATAR,
  sleigh: DEFAULT_SLEIGH,
  unlockedSleighItems: ['hull_classic', 'runner_gold', 'trail_gold', 'wing_lantern'],
  stars: 60,
  totalStarsEarned: 60,
  unlockedCityIndex: 0,
  completedCityIds: [],
  totalPresentsDelivered: 0,
  currentStreak: 0,
  bestStreak: 0,
  attempts: [],
  unlockedAchievementIds: [],
  sleighSpeedMultiplier: 1.0,
};

export function getSleighItem(id: string): SleighUpgradeItem {
  return SLEIGH_CATALOG.find((item) => item.id === id) || SLEIGH_CATALOG[0];
}
