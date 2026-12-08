import type { GradeLevel, KnowledgeCollectibleFact } from '../types/game';

export const KNOWLEDGE_COLLECTIBLES_BANK: KnowledgeCollectibleFact[] = [
  // Letras e sinais dourados — Curiosidades Gramaticais e Ortográficas
  {
    id: 'kc-cedilha',
    symbol: 'Ç',
    kind: 'letter',
    title: 'O segredo do C-cedilha',
    curiosity:
      'O "ç" nunca começa palavras nem aparece antes de E ou I. Ele dá ao C o som de S antes de A, O e U, como em "coração"!',
    bonusStars: 15,
    minGrade: 1,
    maxGrade: 5,
  },
  {
    id: 'kc-m-pb',
    symbol: 'M',
    kind: 'letter',
    title: 'M antes de P e B',
    curiosity:
      'Na língua portuguesa, escrevemos sempre M (e nunca N) antes das consoantes P e B — como em "campo", "tampa" e "bomba".',
    bonusStars: 15,
    minGrade: 1,
    maxGrade: 5,
  },
  {
    id: 'kc-rr',
    symbol: 'RR',
    kind: 'letter',
    title: 'O R dobrado forte',
    curiosity:
      'Entre duas vogais, um só R tem som suave ("caro"), mas dois R juntos formam um som forte ("carro")!',
    bonusStars: 15,
    minGrade: 1,
    maxGrade: 4,
  },
  {
    id: 'kc-ss',
    symbol: 'SS',
    kind: 'letter',
    title: 'Dupla com som de S',
    curiosity:
      'No meio de duas vogais, um único S soa como Z ("casa"). Para manter o som de S, usamos SS, como em "pássaro" e "passeio".',
    bonusStars: 15,
    minGrade: 1,
    maxGrade: 5,
  },
  {
    id: 'kc-nh',
    symbol: 'NH',
    kind: 'letter',
    title: 'Dígrafo nasal NH',
    curiosity:
      'As letras N e H juntas produzem um único som chamado dígrafo, presente em palavras como "ninho", "sonho" e "caminho".',
    bonusStars: 15,
    minGrade: 1,
    maxGrade: 4,
  },
  {
    id: 'kc-lh',
    symbol: 'LH',
    kind: 'letter',
    title: 'Duas letras, um só som',
    curiosity:
      'O encontro LH é um dígrafo: representa apenas um fonema! Por isso "brilho" tem 6 letras, mas só 5 sons na fala.',
    bonusStars: 15,
    minGrade: 1,
    maxGrade: 5,
  },
  {
    id: 'kc-til',
    symbol: 'Ã',
    kind: 'letter',
    title: 'O sinal nasal do til',
    curiosity:
      'O til (~) não é acento gráfico: é um sinal que deixa a vogal nasalizada, fazendo o som sair também pelo nariz, como em "pão" e "mãe".',
    bonusStars: 15,
    minGrade: 1,
    maxGrade: 5,
  },
  {
    id: 'kc-agudo',
    symbol: 'É',
    kind: 'letter',
    title: 'Acento agudo aberto',
    curiosity:
      'O acento agudo marca a sílaba mais forte (tônica) e deixa o som das vogais E e O bem aberto, como em "café" e "cipó".',
    bonusStars: 15,
    minGrade: 2,
    maxGrade: 5,
  },
  {
    id: 'kc-circunflexo',
    symbol: 'Ê',
    kind: 'letter',
    title: 'O chapéu do circunflexo',
    curiosity:
      'O acento circunflexo indica a sílaba tônica com som fechado nas vogais A, E e O — como em "lâmpada", "você" e "vovô".',
    bonusStars: 15,
    minGrade: 2,
    maxGrade: 5,
  },
  {
    id: 'kc-interrogacao',
    symbol: '?',
    kind: 'letter',
    title: 'Ponto de interrogação',
    curiosity:
      'O ponto de interrogação encerra perguntas diretas e avisa o leitor para mudar a entonação da voz ao final da frase.',
    bonusStars: 15,
    minGrade: 1,
    maxGrade: 4,
  },
  {
    id: 'kc-exclamacao',
    symbol: '!',
    kind: 'letter',
    title: 'Ponto de exclamação',
    curiosity:
      'A exclamação expressa emoções intensas na escrita, como alegria, surpresa, admiração ou um alerta importante!',
    bonusStars: 15,
    minGrade: 1,
    maxGrade: 4,
  },
  {
    id: 'kc-x-camaleao',
    symbol: 'X',
    kind: 'letter',
    title: 'A letra camaleão',
    curiosity:
      'O X pode assumir quatro sons diferentes: de CH ("xícara"), de Z ("exame"), de S ("texto") e de KS ("táxi")!',
    bonusStars: 15,
    minGrade: 3,
    maxGrade: 5,
  },

  // Números e símbolos mágicos — Curiosidades Matemáticas
  {
    id: 'kc-zero',
    symbol: '0',
    kind: 'number',
    title: 'O zero guarda-lugar',
    curiosity:
      'Somar zero não altera um número, mas colocá-lo à direita de outro algarismo multiplica o valor por 10 (de 5 para 50)!',
    bonusStars: 15,
    minGrade: 1,
    maxGrade: 5,
  },
  {
    id: 'kc-um',
    symbol: '1',
    kind: 'number',
    title: 'Neutro na multiplicação',
    curiosity:
      'Qualquer número multiplicado por 1 continua igual a si mesmo! Por isso o 1 é o elemento neutro da multiplicação.',
    bonusStars: 15,
    minGrade: 1,
    maxGrade: 5,
  },
  {
    id: 'kc-sete',
    symbol: '7',
    kind: 'number',
    title: 'O primo da semana',
    curiosity:
      'O 7 é um número primo: só pode ser dividido exatamente por 1 e por ele mesmo. E 7 dias formam uma semana inteira!',
    bonusStars: 15,
    minGrade: 1,
    maxGrade: 5,
  },
  {
    id: 'kc-nove',
    symbol: '9',
    kind: 'number',
    title: 'Segredo da tabuada do 9',
    curiosity:
      'Em toda a tabuada do 9 (até 9×10), a soma dos algarismos do resultado dá sempre 9! Exemplo: 9×4 = 36 e 3 + 6 = 9.',
    bonusStars: 15,
    minGrade: 2,
    maxGrade: 5,
  },
  {
    id: 'kc-dez',
    symbol: '10',
    kind: 'number',
    title: 'Base do sistema decimal',
    curiosity:
      'Nosso sistema de numeração agrupa tudo de 10 em 10: 10 unidades formam 1 dezena e 10 dezenas formam 1 centena!',
    bonusStars: 15,
    minGrade: 1,
    maxGrade: 5,
  },
  {
    id: 'kc-doze',
    symbol: '12',
    kind: 'number',
    title: 'Uma dúzia completa',
    curiosity:
      'Doze unidades formam 1 dúzia, e a metade (6) é meia dúzia. Um ano inteiro também tem exatamente 12 meses!',
    bonusStars: 15,
    minGrade: 1,
    maxGrade: 4,
  },
  {
    id: 'kc-meio',
    symbol: '½',
    kind: 'number',
    title: 'Fração da metade',
    curiosity:
      'A fração ½ representa dividir um inteiro em 2 partes iguais e escolher 1 delas — o mesmo que 0,5 ou 50%!',
    bonusStars: 15,
    minGrade: 3,
    maxGrade: 5,
  },
  {
    id: 'kc-vinte-cinco',
    symbol: '25%',
    kind: 'number',
    title: 'Um quarto do inteiro',
    curiosity:
      '25% significa 25 partes de cada 100 — equivalente à fração ¼, ou seja, dividir qualquer quantidade por 4!',
    bonusStars: 15,
    minGrade: 4,
    maxGrade: 5,
  },
  {
    id: 'kc-vezes',
    symbol: '×',
    kind: 'number',
    title: 'A ordem não altera o produto',
    curiosity:
      'Na multiplicação, trocar a ordem dos fatores não muda o resultado: 4 × 6 e 6 × 4 dão sempre 24!',
    bonusStars: 15,
    minGrade: 2,
    maxGrade: 5,
  },
  {
    id: 'kc-divisao',
    symbol: '÷',
    kind: 'number',
    title: 'Dividir é repartir igual',
    curiosity:
      'A divisão reparte em partes iguais ou mostra quantas vezes um número cabe em outro — é a operação inversa da multiplicação.',
    bonusStars: 15,
    minGrade: 2,
    maxGrade: 5,
  },
  {
    id: 'kc-cem',
    symbol: '100',
    kind: 'number',
    title: 'O poder da centena',
    curiosity:
      'O número 100 equivale a 10 dezenas e dá origem à porcentagem: 100% representa o todo completo!',
    bonusStars: 15,
    minGrade: 1,
    maxGrade: 5,
  },
  {
    id: 'kc-circulo',
    symbol: '360°',
    kind: 'number',
    title: 'Uma volta completa',
    curiosity:
      'Um círculo inteiro mede 360 graus! Meia volta tem 180° e um quarto de volta forma um ângulo reto de 90°.',
    bonusStars: 15,
    minGrade: 4,
    maxGrade: 5,
  },
];

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Picks a balanced alternating mix of golden letters and magical numbers
 * tailored to the student's current grade level, without duplicates.
 */
export function pickMissionKnowledgeCollectibles(
  count: number,
  grade: GradeLevel,
): KnowledgeCollectibleFact[] {
  const lettersMatched = shuffle(
    KNOWLEDGE_COLLECTIBLES_BANK.filter(
      (item) => item.kind === 'letter' && grade >= item.minGrade && grade <= item.maxGrade,
    ),
  );
  const lettersFallback = shuffle(
    KNOWLEDGE_COLLECTIBLES_BANK.filter(
      (item) => item.kind === 'letter' && (grade < item.minGrade || grade > item.maxGrade),
    ),
  );
  const numbersMatched = shuffle(
    KNOWLEDGE_COLLECTIBLES_BANK.filter(
      (item) => item.kind === 'number' && grade >= item.minGrade && grade <= item.maxGrade,
    ),
  );
  const numbersFallback = shuffle(
    KNOWLEDGE_COLLECTIBLES_BANK.filter(
      (item) => item.kind === 'number' && (grade < item.minGrade || grade > item.maxGrade),
    ),
  );

  const letterPool = [...lettersMatched, ...lettersFallback];
  const numberPool = [...numbersMatched, ...numbersFallback];

  const picked: KnowledgeCollectibleFact[] = [];
  let lIdx = 0;
  let nIdx = 0;
  const startWithLetter = Math.random() > 0.5;

  for (let i = 0; i < count; i++) {
    const wantLetter = startWithLetter ? i % 2 === 0 : i % 2 === 1;
    if (wantLetter && lIdx < letterPool.length) {
      picked.push(letterPool[lIdx++]);
    } else if (!wantLetter && nIdx < numberPool.length) {
      picked.push(numberPool[nIdx++]);
    } else if (lIdx < letterPool.length) {
      picked.push(letterPool[lIdx++]);
    } else if (nIdx < numberPool.length) {
      picked.push(numberPool[nIdx++]);
    }
  }

  return picked;
}
