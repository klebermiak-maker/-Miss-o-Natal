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
  /** Landmark proximity Viola Caipira double-string ponteio in parallel 3rds/6ths */
  violaCaipiraPonteio: Array<[number, number] | null>;
  /** Landmark proximity Cururu percussion & viola de cocho cadence (0=rest, 1=reco-reco, 2=cururu mocho, 3=accented strum+reco) */
  cururuPattern: Array<0 | 1 | 2 | 3>;
  /** Root MIDI note for Cururu Viola de Cocho resonant chordal strums */
  cururuRootMidi: number;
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
    violaCaipiraPonteio: [
      [67, 71], null, [69, 72], [71, 74], [72, 76], null, [71, 74], [69, 72],
      [67, 71], null, [66, 69], [67, 71], [69, 74], null, [67, 71], null,
    ],
    cururuPattern: [3, 0, 1, 2, 0, 1, 2, 1, 3, 0, 1, 2, 0, 1, 3, 1],
    cururuRootMidi: 55,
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
    violaCaipiraPonteio: [
      [62, 66], null, [64, 67], [66, 69], [69, 74], null,
      [67, 71], null, [66, 69], [64, 67], [62, 66], null,
    ],
    cururuPattern: [3, 0, 1, 2, 1, 0, 3, 0, 1, 2, 1, 1],
    cururuRootMidi: 50,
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
    violaCaipiraPonteio: [
      [64, 67], [67, 72], [65, 69], [64, 67], [67, 72], null, [69, 72], [67, 71],
      [65, 69], [64, 67], [62, 65], [64, 67], [67, 71], null, [64, 67], null,
    ],
    cururuPattern: [3, 1, 2, 1, 3, 1, 2, 1, 3, 1, 2, 1, 3, 1, 2, 1],
    cururuRootMidi: 48,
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
    violaCaipiraPonteio: [
      [65, 69], null, [67, 70], [69, 72], [70, 74], null, [69, 72], null,
      [67, 70], null, [65, 69], [64, 67], [65, 69], null, [60, 65], null,
    ],
    cururuPattern: [3, 0, 1, 0, 2, 0, 1, 0, 3, 0, 1, 0, 2, 0, 1, 1],
    cururuRootMidi: 53,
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
    violaCaipiraPonteio: [
      [64, 69], null, [67, 72], [64, 69], [67, 71], [69, 72], [67, 71], null,
      [65, 69], null, [64, 67], [62, 65], [64, 67], [67, 71], [64, 69], null,
    ],
    cururuPattern: [3, 0, 1, 2, 1, 1, 3, 0, 2, 1, 1, 2, 0, 1, 3, 1],
    cururuRootMidi: 57,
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
    violaCaipiraPonteio: [
      [67, 71], [71, 74], [74, 79], null, [72, 76], [71, 74], [69, 72], [71, 74],
      [72, 76], [74, 79], [71, 74], [69, 72], [67, 71], [69, 74], [67, 71], null,
    ],
    cururuPattern: [3, 1, 2, 3, 0, 1, 2, 1, 3, 1, 2, 3, 0, 1, 3, 2],
    cururuRootMidi: 55,
  },
};

export function getCitySoundtrackTheme(cityId: string): CitySoundtrackTheme {
  return CITY_SOUNDTRACK_THEMES[cityId] || CITY_SOUNDTRACK_THEMES.itauba;
}

export function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}
