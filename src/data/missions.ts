import type { GradeLevel, MissionCity } from '../types/game';

export interface GradePedagogicalProfile {
  grade: GradeLevel;
  label: string;
  ageRange: string;
  focusTitle: string;
  objectives: {
    portugues: string;
    ortografia: string;
    matematica: string;
  };
}

export const GRADE_PROFILES: GradePedagogicalProfile[] = [
  {
    grade: 1,
    label: '1º Ano',
    ageRange: '6 anos · Alfabetização',
    focusTitle: 'Letras, sílabas e contagem até 100',
    objectives: {
      portugues: 'Reconhecimento de palavras, rimas e leitura de bilhetes curtos (EF01LP05, EF01LP16).',
      ortografia: 'Relação fonema-grafema, letras iniciais e formação de sílabas simples (EF01LP07, EF01LP08).',
      matematica: 'Contagem, adição e subtração simples com números naturais até 20 (EF01MA02, EF01MA08).',
    },
  },
  {
    grade: 2,
    label: '2º Ano',
    ageRange: '7 anos · Consolidação',
    focusTitle: 'Leitura fluente, dígrafos e sistema decimal',
    objectives: {
      portugues: 'Compreensão de pequenos textos, sinônimos e pontuação básica (EF02LP09, EF02LP12).',
      ortografia: 'Uso de M antes de P e B, R/RR, S/SS e separação silábica (EF02LP02, EF02LP04).',
      matematica: 'Adição e subtração até 100, dobro, metade e medidas de tempo (EF02MA05, EF02MA08).',
    },
  },
  {
    grade: 3,
    label: '3º Ano',
    ageRange: '8 anos · Expansão',
    focusTitle: 'Interpretação, sílaba tônica e multiplicação',
    objectives: {
      portugues: 'Ideia principal do texto, gêneros informativos e tempos verbais (EF03LP08, EF03LP11).',
      ortografia: 'Sílaba tônica, acentuação inicial, Ç/SS e concordância nominal (EF03LP01, EF03LP06).',
      matematica: 'Multiplicação, divisão exata, sistema monetário e perímetro (EF03MA07, EF03MA24).',
    },
  },
  {
    grade: 4,
    label: '4º Ano',
    ageRange: '9 anos · Aprofundamento',
    focusTitle: 'Inferência textual, acentuação e frações',
    objectives: {
      portugues: 'Inferência de sentidos, pronomes pessoais e coesão textual (EF04LP05, EF04LP07).',
      ortografia: 'Oxítonas, paroxítonas, proparoxítonas e terminações -ESA/-EZA, -OSO (EF04LP01, EF04LP04).',
      matematica: 'Multiplicação por 2 algarismos, frações unitárias e área/medidas (EF04MA06, EF04MA09).',
    },
  },
  {
    grade: 5,
    label: '5º Ano',
    ageRange: '10 anos · Síntese do Ciclo',
    focusTitle: 'Coesão avançada, concordância e porcentagem',
    objectives: {
      portugues: 'Interpretação crítica, conjunções e distinção entre fato e opinião (EF05LP07, EF05LP15).',
      ortografia: 'Uso de PORQUE/POR QUÊ, MAS/MAIS, crase introdutória e concordância verbal (EF05LP01, EF05LP06).',
      matematica: 'Frações equivalentes, números decimais, porcentagem e problemas com distância (EF05MA06, EF05MA08).',
    },
  },
];

export const MATO_GROSSO_MISSIONS: MissionCity[] = [
  {
    id: 'itauba',
    index: 0,
    name: 'Itaúba',
    regionTag: 'Norte de MT · Portal da Amazônia',
    kmFromItauba: 0,
    landmarkName: 'Portal de Itaúba e Ponte sobre o Rio Teles Pires',
    landmarkType: 'itauba_portal',
    historicalNote:
      'Ponto de partida da nossa rota natalina! Itaúba é cercada pela exuberante floresta amazônica de transição e banhada pela bacia do Rio Teles Pires.',
    landscapeDescription:
      'Castanheiras altas, neblina dourada de fim de tarde e luzes de Natal refletindo nas águas do Teles Pires.',
    obstacleTheme: 'Balões festivos e nuvens de chuva amazônica',
    skyTopColor: '#13203d',
    skyHorizonColor: '#3a4a6e',
    fogColor: '#253456',
    groundColor: '#224234',
    accentColor: '#34d399',
    requiredDeliveries: 4,
    routeLength: 520,
    rewardStars: 120,
  },
  {
    id: 'sinop',
    index: 1,
    name: 'Sinop',
    regionTag: 'Nortão · Capital do Norte',
    kmFromItauba: 100,
    landmarkName: 'Catedral Sagrado Coração de Jesus',
    landmarkType: 'sinop_catedral',
    historicalNote:
      'Fundada na década de 1970 ao longo da BR-163, Sinop destaca-se pelas avenidas largas arborizadas com ipês e pela marcante arquitetura moderna da sua catedral.',
    landscapeDescription:
      'Avenidas iluminadas, ipês-amarelos em contraste com o crepúsculo violeta e casas acolhedoras do Nortão.',
    obstacleTheme: 'Torres natalinas e rajadas de vento lateral',
    skyTopColor: '#151b38',
    skyHorizonColor: '#4d3b66',
    fogColor: '#31294f',
    groundColor: '#2c4631',
    accentColor: '#fbbf24',
    requiredDeliveries: 5,
    routeLength: 560,
    rewardStars: 150,
  },
  {
    id: 'sorriso',
    index: 2,
    name: 'Sorriso e Lucas do Rio Verde',
    regionTag: 'Médio-Norte · Coração do Agro',
    kmFromItauba: 215,
    landmarkName: 'Silos Dourados e Memorial da BR-163',
    landmarkType: 'sorriso_silos',
    historicalNote:
      'Conhecida nacionalmente pela grande produção de grãos, a região de Sorriso e Lucas do Rio Verde conecta o norte ao centro-sul de Mato Grosso sob céus amplos e estrelados.',
    landscapeDescription:
      'Campos extensos que brilham em tons âmbar, silos iluminados com estrelas e a reta luminosa da BR-163.',
    obstacleTheme: 'Drones entregadores e correntes térmicas',
    skyTopColor: '#111936',
    skyHorizonColor: '#5c4138',
    fogColor: '#352a39',
    groundColor: '#3c4529',
    accentColor: '#f59e0b',
    requiredDeliveries: 5,
    routeLength: 600,
    rewardStars: 180,
  },
  {
    id: 'nobres',
    index: 3,
    name: 'Nobres e Rosário Oeste',
    regionTag: 'Médio-Sul · Águas Cristalinas',
    kmFromItauba: 455,
    landmarkName: 'Lagoa das Araras e Mirante do Cerrado',
    landmarkType: 'nobres_lagoa',
    historicalNote:
      'Terra de nascentes cristalinas, grutas calcárias e buritizais onde araras-canindé se reúnem ao entardecer. Rosário Oeste guarda forte herança histórica no caminho para a capital.',
    landscapeDescription:
      'Lagoas azul-turquesa sob a lua cheia, palmeiras de buriti e morros calcários do Cerrado.',
    obstacleTheme: 'Formações rochosas e bancos de névoa da serra',
    skyTopColor: '#0c1d36',
    skyHorizonColor: '#255269',
    fogColor: '#1b3a4f',
    groundColor: '#2a473a',
    accentColor: '#38bdf8',
    requiredDeliveries: 6,
    routeLength: 640,
    rewardStars: 210,
  },
  {
    id: 'chapada',
    index: 4,
    name: 'Chapada dos Guimarães',
    regionTag: 'Serra · Santuário dos Paredões',
    kmFromItauba: 540,
    landmarkName: 'Cachoeira Véu de Noiva e Igreja de Sant’Ana',
    landmarkType: 'chapada_veu',
    historicalNote:
      'Centro geodésico da América do Sul! Seus paredões de arenito avermelhado, a famosa Cachoeira Véu de Noiva (86m) e a histórica Igreja de Sant’Ana (1779) encantam viajantes.',
    landscapeDescription:
      'Paredões avermelhados iluminados pelo luar, cachoeira cintilante e céu limpo de serra repleto de estrelas.',
    obstacleTheme: 'Ventos ascendentes dos paredões e nuvens de verão',
    skyTopColor: '#12162f',
    skyHorizonColor: '#66343a',
    fogColor: '#3c2536',
    groundColor: '#4c342b',
    accentColor: '#fb7185',
    requiredDeliveries: 6,
    routeLength: 680,
    rewardStars: 250,
  },
  {
    id: 'cuiaba',
    index: 5,
    name: 'Cuiabá',
    regionTag: 'Baixada Cuiabana · Cidade Verde',
    kmFromItauba: 590,
    landmarkName: 'Igreja do Rosário e São Benedito e Rio Cuiabá',
    landmarkType: 'cuiaba_rosario',
    historicalNote:
      'Destino final da grande entrega! Fundada em 1719, Cuiabá celebra o Natal com tradições culturais únicas, do casario histórico e Igreja do Rosário às margens iluminadas do Rio Cuiabá.',
    landscapeDescription:
      'Noite mágica de Natal na capital mato-grossense, luzes douradas sobre o Rio Cuiabá e fogos festivos no céu.',
    obstacleTheme: 'Fogos natalinos em espiral e brisas quentes da baixada',
    skyTopColor: '#0b1229',
    skyHorizonColor: '#2e3c6b',
    fogColor: '#1c264a',
    groundColor: '#233b35',
    accentColor: '#facc15',
    requiredDeliveries: 7,
    routeLength: 720,
    rewardStars: 320,
  },
];
