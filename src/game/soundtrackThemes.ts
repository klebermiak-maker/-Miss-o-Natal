export interface CitySoundtrackTheme {
  cityId: string;
  title: string;
  styleTag: string;
  bpm: number;
  stepSubdivision: number; // steps per beat (2 = eighth notes)
  violaPattern: Array<number | null>; // MIDI notes
  bellMelody: Array<number | null>; // MIDI notes
  bassPattern: Array<number | null>; // MIDI notes
  drumPattern: Array<0 | 1 | 2>; // 0 = rest, 1 = soft mocho, 2 = accented mocho
  shakerPattern: Array<0 | 1 | 2>; // 0 = rest, 1 = ganzá, 2 = sleigh bell + ganzá
}

export const CITY_SOUNDTRACK_THEMES: Record<string, CitySoundtrackTheme> = {
  // 1. ITAÚBA — Alvorada no Rio Teles Pires: Viola de Cocho serena + sinos natalinos em Sol Maior
  itauba: {
    cityId: 'itauba',
    title: 'Alvorada do Teles Pires',
    styleTag: 'Viola de Cocho & Sinos',
    bpm: 112,
    stepSubdivision: 2,
    violaPattern: [
      55, 59, 62, 59, 64, 62, 59, 62,
      57, 60, 64, 60, 62, 59, 57, 59,
    ],
    bellMelody: [
      74, null, 71, 74, 79, null, 76, null,
      74, null, 72, 71, 69, null, 71, null,
    ],
    bassPattern: [
      43, null, null, null, 48, null, null, null,
      45, null, null, null, 50, null, null, null,
    ],
    drumPattern: [2, 0, 0, 1, 0, 0, 1, 0, 2, 0, 0, 1, 0, 1, 0, 0],
    shakerPattern: [2, 0, 1, 0, 2, 0, 1, 0, 2, 0, 1, 0, 2, 0, 1, 1],
  },

  // 2. SINOP — Valsa da Floresta Natalina (3/4 compasso ternário caipira + celesta natalina em Ré Maior)
  sinop: {
    cityId: 'sinop',
    title: 'Valsa da Floresta Natalina',
    styleTag: 'Valsa Regional & Celesta',
    bpm: 106,
    stepSubdivision: 2,
    violaPattern: [
      50, 57, 62, 57, 61, 57,
      55, 59, 62, 59, 57, 54,
    ],
    bellMelody: [
      74, null, 78, null, 81, null,
      79, null, 78, 76, 74, null,
    ],
    bassPattern: [
      38, null, null, null, null, null,
      43, null, null, 45, null, null,
    ],
    drumPattern: [2, 0, 1, 0, 1, 0, 2, 0, 1, 0, 1, 0],
    shakerPattern: [2, 0, 1, 0, 2, 0, 2, 0, 1, 0, 2, 0],
  },

  // 3. SORRISO — Galope dos Campos Dourados (alegre em Dó Maior, pulsação sertaneja + motivos de sinos)
  sorriso: {
    cityId: 'sorriso',
    title: 'Galope dos Campos Dourados',
    styleTag: 'Viola Caipira & Guizos',
    bpm: 124,
    stepSubdivision: 2,
    violaPattern: [
      60, 64, 67, 64, 60, 64, 67, 64,
      62, 65, 69, 65, 67, 62, 59, 62,
    ],
    bellMelody: [
      76, null, 76, null, 76, null, 79, null,
      72, 74, 76, null, 77, null, 74, null,
    ],
    bassPattern: [
      48, null, 55, null, 48, null, 55, null,
      45, null, 53, null, 43, null, 50, null,
    ],
    drumPattern: [2, 0, 1, 0, 2, 0, 1, 1, 2, 0, 1, 0, 2, 0, 1, 0],
    shakerPattern: [2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1],
  },

  // 4. NOBRES — Serenata das Águas Cristalinas (Fá Maior, celesta aquática + dedilhado suave de viola)
  nobres: {
    cityId: 'nobres',
    title: 'Serenata das Águas',
    styleTag: 'Viola Suave & Sinos de Cristal',
    bpm: 96,
    stepSubdivision: 2,
    violaPattern: [
      53, 57, 60, 65, 60, 57, 60, 57,
      58, 62, 65, 62, 60, 57, 55, 57,
    ],
    bellMelody: [
      77, null, null, 81, 84, null, 81, null,
      82, null, 79, null, 77, null, 72, null,
    ],
    bassPattern: [
      41, null, null, null, 45, null, null, null,
      46, null, null, null, 48, null, null, null,
    ],
    drumPattern: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0],
    shakerPattern: [2, 0, 0, 1, 0, 0, 2, 0, 2, 0, 0, 1, 0, 0, 2, 0],
  },

  // 5. CHAPADA DOS GUIMARÃES — Ventos dos Paredões (Rasqueado Celeste em Lá Menor / Dó Maior)
  chapada: {
    cityId: 'chapada',
    title: 'Ventos dos Paredões',
    styleTag: 'Rasqueado Celeste & Sinos',
    bpm: 118,
    stepSubdivision: 2,
    violaPattern: [
      57, 60, 64, 60, 64, 67, 64, 60,
      53, 57, 60, 57, 55, 59, 62, 59,
    ],
    bellMelody: [
      81, null, 79, 76, 79, null, 76, null,
      77, null, 76, 72, 74, null, 79, null,
    ],
    bassPattern: [
      45, null, null, 48, 52, null, null, null,
      41, null, null, 45, 43, null, null, null,
    ],
    drumPattern: [2, 0, 1, 1, 0, 1, 2, 0, 2, 0, 1, 1, 0, 1, 2, 0],
    shakerPattern: [2, 0, 1, 2, 0, 1, 2, 0, 2, 0, 1, 2, 0, 1, 2, 1],
  },

  // 6. CUIABÁ — Siriri de Natal em Cuiabá (festivo, vibrante, síncope de Siriri + mocho + ganzá + sinos)
  cuiaba: {
    cityId: 'cuiaba',
    title: 'Siriri de Natal em Cuiabá',
    styleTag: 'Siriri Cuiabano & Sinos Natalinos',
    bpm: 130,
    stepSubdivision: 2,
    violaPattern: [
      55, 62, 59, 62, 67, 62, 59, 64,
      60, 64, 67, 64, 62, 57, 62, 59,
    ],
    bellMelody: [
      79, 79, 83, null, 86, null, 83, 79,
      84, null, 83, 81, 79, null, 74, null,
    ],
    bassPattern: [
      43, null, 50, null, 43, null, 50, null,
      48, null, 55, null, 50, null, 43, null,
    ],
    drumPattern: [2, 0, 1, 2, 0, 1, 2, 1, 2, 0, 1, 2, 0, 1, 2, 0],
    shakerPattern: [2, 1, 1, 2, 1, 1, 2, 1, 2, 1, 1, 2, 1, 1, 2, 2],
  },
};

export function getCitySoundtrackTheme(cityId: string): CitySoundtrackTheme {
  return CITY_SOUNDTRACK_THEMES[cityId] || CITY_SOUNDTRACK_THEMES.itauba;
}

export function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}
