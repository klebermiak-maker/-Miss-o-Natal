import type { BNCCQuestion, QuestionFormat } from '../types/game';

export const FORMAT_LABEL: Record<QuestionFormat, string> = {
  multiple_choice: 'Múltipla escolha',
  true_false: 'Verdadeiro ou falso',
  matching: 'Associação de pares',
  ordering: 'Ordenação',
  fill_blank: 'Completar lacunas',
  classification: 'Classificação',
  image_choice: 'Seleção por imagem',
};

/**
 * Adaptation map by question ID.
 * Preserves all 210 questions, BNCC codes, skills, difficulty levels, and answer keys,
 * distributing all 7 closed-ended interactive formats across grades 1 to 5.
 */
export const QUESTION_FORMAT_ADAPTATIONS: Record<string, Partial<BNCCQuestion>> = {
  // =========================================================================
  // 1º ANO — ADAPTAÇÕES DE FORMATO
  // =========================================================================
  g1_lp_1: {
    format: 'image_choice',
    prompt:
      'Papai Noel deixou uma caixa em Itaúba. Selecione a figura cujo nome começa com o mesmo som inicial de "PRESENTE":',
    imageChoice: {
      options: [
        {
          id: 'opt_patins',
          visualId: 'vocab_patins',
          altText: 'Ilustração de um patins azul com três rodinhas douradas',
          isCorrect: true,
        },
        {
          id: 'opt_bola',
          visualId: 'vocab_bola',
          altText: 'Ilustração de uma bola de futebol branca com gomos pretos',
          isCorrect: false,
        },
        {
          id: 'opt_casa',
          visualId: 'vocab_casa',
          altText: 'Ilustração de uma casa amarela com telhado vermelho e duas janelas',
          isCorrect: false,
        },
        {
          id: 'opt_gato',
          visualId: 'vocab_gato',
          altText: 'Ilustração de um rosto de gato laranja com orelhas pontudas e bigodes',
          isCorrect: false,
        },
      ],
    },
  },
  g1_lp_2: {
    format: 'image_choice',
    prompt:
      'Leia o verso natalino: "O trenó voou no céu, levando um lindo..." Selecione a figura cujo nome rima com "CÉU":',
    imageChoice: {
      options: [
        {
          id: 'opt_chapeu',
          visualId: 'vocab_chapeu',
          altText: 'Ilustração de um chapéu dourado com fita vermelha',
          isCorrect: true,
        },
        {
          id: 'opt_estrela',
          visualId: 'vocab_estrela',
          altText: 'Ilustração de uma estrela amarela de cinco pontas',
          isCorrect: false,
        },
        {
          id: 'opt_arvore',
          visualId: 'vocab_arvore',
          altText: 'Ilustração de uma árvore de Natal verde com bolinhas coloridas',
          isCorrect: false,
        },
        {
          id: 'opt_boneco',
          visualId: 'vocab_boneco',
          altText: 'Ilustração de um boneco de neve branco com cachecol vermelho',
          isCorrect: false,
        },
      ],
    },
  },
  g1_lp_4: {
    format: 'classification',
    prompt:
      'Classifique cada palavra conforme a letra inicial, comparando com a cidade de "SINOP":',
    classification: {
      categories: ['Começa com S', 'Não começa com S'],
      items: [
        { id: 'c_sinop', label: 'SINOP', categoryIndex: 0 },
        { id: 'c_sino', label: 'SINO', categoryIndex: 0 },
        { id: 'c_bola', label: 'BOLA', categoryIndex: 1 },
        { id: 'c_gato', label: 'GATO', categoryIndex: 1 },
      ],
    },
    hint: 'Observe a primeira letra de cada palavra: SINOP e SINO começam com S.',
    explanation: 'SINOP e SINO começam com a letra S; BOLA começa com B e GATO começa com G.',
  },
  g1_lp_6: {
    format: 'true_false',
    prompt: 'Avalie a afirmação sobre o número de sílabas da palavra "NATAL":',
    trueFalse: {
      statement: 'A palavra "NATAL" tem 4 sílabas quando batemos palmas ao falar.',
      isTrue: false,
    },
    hint: 'Bata palmas falando devagar: NA - TAL. Quantas palmas foram?',
    explanation: 'Falso! A palavra NA-TAL tem apenas 2 sílabas, e não 4.',
  },
  g1_lp_ex4: {
    format: 'ordering',
    prompt: 'Coloque estas quatro letras na ordem correta do alfabeto:',
    ordering: {
      instruction: 'Organize da primeira letra até a última nesta sequência alfabética.',
      correctOrder: [
        { id: 'let_l', label: 'L' },
        { id: 'let_m', label: 'M' },
        { id: 'let_n', label: 'N' },
        { id: 'let_o', label: 'O' },
      ],
    },
    hint: 'Recite em voz alta a partir do J: J, K, L, M, N, O...',
    explanation: 'Na ordem do alfabeto, a sequência correta é L → M → N → O.',
  },
  g1_lp_ex5: {
    format: 'true_false',
    prompt: 'Decida se a afirmação sobre o tamanho das palavras está correta:',
    trueFalse: {
      statement:
        'A palavra "SOL" tem apenas 1 sílaba e é mais curta do que "ESTRELA" e "PRESENTE".',
      isTrue: true,
    },
    hint: 'Fale "SOL" de uma só vez e compare com "ES-TRE-LA" e "PRE-SEN-TE".',
    explanation: 'Verdadeiro! SOL possui apenas 1 sílaba, sendo mais curta que ESTRELA (3) e PRESENTE (3).',
  },
  g1_lp_ex7: {
    format: 'matching',
    prompt: 'Associe cada palavra natalina à outra palavra que RIMA com ela:',
    matching: {
      instruction: 'Selecione uma palavra da esquerda e clique na rima correspondente à direita.',
      pairs: [
        { id: 'r_pao', left: 'PÃO', right: 'BALÃO' },
        { id: 'r_sino', left: 'SINO', right: 'MENINO' },
        { id: 'r_ceu', left: 'CÉU', right: 'CHAPÉU' },
      ],
    },
    hint: 'Observe o som final de cada palavra: -ÃO, -INO e -ÉU.',
    explanation: 'PÃO rima com BALÃO (-ÃO), SINO rima com MENINO (-INO) e CÉU rima com CHAPÉU (-ÉU).',
  },
  g1_lp_ex8: {
    format: 'classification',
    prompt: 'Classifique cada letra da palavra "NOEL" em Vogal ou Consoante:',
    classification: {
      categories: ['Vogal', 'Consoante'],
      items: [
        { id: 'noel_n', label: 'N', categoryIndex: 1 },
        { id: 'noel_o', label: 'O', categoryIndex: 0 },
        { id: 'noel_e', label: 'E', categoryIndex: 0 },
        { id: 'noel_l', label: 'L', categoryIndex: 1 },
      ],
    },
    hint: 'As cinco vogais são A, E, I, O, U. As demais letras são consoantes.',
    explanation: 'Em NOEL, as vogais são O e E (2 vogais), e as consoantes são N e L.',
  },
  g1_og_1: {
    format: 'fill_blank',
    prompt: 'Para abrir o Portal de Natal, selecione a letra que completa o nome do transporte mágico:',
    fillBlank: {
      segments: ['TRE', 'Ó'],
      answers: ['N'],
      bank: ['N', 'M', 'L', 'R'],
    },
  },
  g1_og_2: {
    format: 'image_choice',
    prompt: 'Leia a palavra "ARARA" e selecione a figura que representa essa ave de Mato Grosso:',
    imageChoice: {
      options: [
        {
          id: 'opt_arara',
          visualId: 'vocab_arara',
          altText: 'Ilustração de uma arara azul e amarela de bico curvo',
          isCorrect: true,
        },
        {
          id: 'opt_peixe',
          visualId: 'vocab_peixe',
          altText: 'Ilustração de um peixe azul nadando com cauda triangular',
          isCorrect: false,
        },
        {
          id: 'opt_treno',
          visualId: 'vocab_treno',
          altText: 'Ilustração de um trenó vermelho natalino com patins dourados',
          isCorrect: false,
        },
        {
          id: 'opt_arvore',
          visualId: 'vocab_arvore',
          altText: 'Ilustração de uma árvore de Natal verde com enfeites coloridos',
          isCorrect: false,
        },
      ],
    },
    hint: 'A-RA-RA é o nome da ave colorida azul e amarela típica de Mato Grosso.',
  },
  g1_og_4: {
    format: 'fill_blank',
    prompt: 'Selecione a vogal que completa o nome do animal que puxa o trenó:',
    fillBlank: {
      segments: ['R', 'NA'],
      answers: ['E'],
      bank: ['E', 'I', 'O', 'U'],
    },
  },
  g1_og_6: {
    format: 'true_false',
    prompt: 'Avalie se o nome do bom velhinho está separado corretamente:',
    trueFalse: {
      statement: 'A escrita "PAPAI NOEL", com um espaço entre as duas palavras, está correta.',
      isTrue: true,
    },
  },
  g1_og_ex1: {
    format: 'fill_blank',
    prompt: 'Selecione a letra que completa a palavra que ilumina a noite de Natal:',
    fillBlank: {
      segments: ['LU', ''],
      answers: ['Z'],
      bank: ['Z', 'T', 'B', 'P'],
    },
  },
  g1_og_ex3: {
    format: 'fill_blank',
    prompt: 'Selecione a sílaba que completa o nome da fruta típica CAJU:',
    fillBlank: {
      segments: ['CA', ''],
      answers: ['JU'],
      bank: ['JU', 'BO', 'LA', 'PA'],
    },
  },
  g1_og_ex4: {
    format: 'ordering',
    prompt: 'Ordene as palavras separadas por espaço para montar a frase natalina correta:',
    ordering: {
      instruction: 'Coloque as 4 palavras na ordem correta para formar "O TRENÓ VOA ALTO".',
      correctOrder: [
        { id: 'w_o', label: 'O' },
        { id: 'w_treno', label: 'TRENÓ' },
        { id: 'w_voa', label: 'VOA' },
        { id: 'w_alto', label: 'ALTO' },
      ],
    },
  },
  g1_og_ex5: {
    format: 'fill_blank',
    prompt: 'Selecione a letra inicial que forma o nome do brinquedo BOLA:',
    fillBlank: {
      segments: ['', 'OLA'],
      answers: ['B'],
      bank: ['B', 'P', 'D', 'T'],
    },
  },
  g1_og_ex7: {
    format: 'matching',
    prompt: 'Associe cada combinação de sílabas à palavra que ela forma:',
    matching: {
      instruction: 'Relacione as sílabas da esquerda à palavra correta da direita.',
      pairs: [
        { id: 's_casa', left: 'CA + SA', right: 'CASA' },
        { id: 's_bola', left: 'BO + LA', right: 'BOLA' },
        { id: 's_rena', left: 'RE + NA', right: 'RENA' },
      ],
    },
    hint: 'Leia as duas sílabas juntas, na ordem em que aparecem.',
    explanation: 'CA + SA = CASA, BO + LA = BOLA e RE + NA = RENA.',
  },
  g1_og_ex8: {
    format: 'fill_blank',
    prompt: 'Selecione a letra inicial que completa o nome da estrela que guia o trenó:',
    fillBlank: {
      segments: ['', 'STRELA'],
      answers: ['E'],
      bank: ['E', 'I', 'A', 'O'],
    },
  },
  g1_ma_3: {
    format: 'fill_blank',
    prompt: 'As luzes de Natal da casa piscam de 2 em 2. Selecione o número que completa a sequência:',
    fillBlank: {
      segments: ['2, 4, 6, 8, ', ''],
      answers: ['10'],
      bank: ['10', '9', '11', '12'],
    },
  },
  g1_ma_4: {
    format: 'matching',
    prompt: 'Associe cada adição de estrelas no céu de Sorriso ao seu total:',
    matching: {
      instruction: 'Ligue cada conta da esquerda ao resultado correspondente à direita.',
      pairs: [
        { id: 'm1_74', left: '7 + 4', right: '11 estrelas' },
        { id: 'm1_63', left: '6 + 3', right: '9 estrelas' },
        { id: 'm1_55', left: '5 + 5', right: '10 estrelas' },
      ],
    },
    hint: 'Conte nos dedos a partir do primeiro número de cada soma.',
    explanation: '7 + 4 = 11, 6 + 3 = 9 e 5 + 5 = 10 estrelas.',
  },
  g1_ma_ex1: {
    format: 'image_choice',
    prompt:
      'Papai Noel colocou 7 bolas vermelhas e 4 bolas douradas na árvore de Itaúba. Selecione o conjunto que mostra esse total de bolas:',
    imageChoice: {
      options: [
        {
          id: 'orn_11',
          visualId: 'ornaments_11',
          altText: 'Conjunto com 7 bolas vermelhas e 4 bolas douradas, totalizando 11 bolas',
          isCorrect: true,
        },
        {
          id: 'orn_10',
          visualId: 'ornaments_10',
          altText: 'Conjunto com 6 bolas vermelhas e 4 bolas douradas, totalizando 10 bolas',
          isCorrect: false,
        },
        {
          id: 'orn_12',
          visualId: 'ornaments_12',
          altText: 'Conjunto com 7 bolas vermelhas e 5 bolas douradas, totalizando 12 bolas',
          isCorrect: false,
        },
        {
          id: 'orn_9',
          visualId: 'ornaments_9',
          altText: 'Conjunto com 5 bolas vermelhas e 4 bolas douradas, totalizando 9 bolas',
          isCorrect: false,
        },
      ],
    },
  },
  g1_ma_ex3: {
    format: 'ordering',
    prompt: 'Ordene os números das casas de Sorriso do MENOR para o MAIOR:',
    ordering: {
      instruction: 'Deixe o menor número no topo e o maior (19) no final.',
      correctOrder: [
        { id: 'n_9', label: '9' },
        { id: 'n_14', label: '14' },
        { id: 'n_17', label: '17' },
        { id: 'n_19', label: '19' },
      ],
    },
    hint: 'Compare as quantidades: 9 é o menor e 19 é o maior.',
    explanation: 'Em ordem crescente (do menor para o maior), temos: 9 → 14 → 17 → 19.',
  },
  g1_ma_ex4: {
    format: 'ordering',
    prompt: 'Ordene os números das estrelas de Nobres na sequência que aumenta de 2 em 2:',
    ordering: {
      instruction: 'Comece no 2 e avance somando 2 em cada passo até chegar ao 10.',
      correctOrder: [
        { id: 's_2', label: '2' },
        { id: 's_4', label: '4' },
        { id: 's_6', label: '6' },
        { id: 's_8', label: '8' },
        { id: 's_10', label: '10' },
      ],
    },
  },
  g1_ma_ex5: {
    format: 'image_choice',
    prompt:
      'A estrela de papel no topo do pinheiro foi feita com um TRIÂNGULO (3 lados). Selecione a figura que é um triângulo:',
    imageChoice: {
      options: [
        {
          id: 'fig_tri',
          visualId: 'shape_triangle',
          altText: 'Figura plana amarela com 3 lados retos e 3 vértices',
          isCorrect: true,
        },
        {
          id: 'fig_sq',
          visualId: 'shape_square',
          altText: 'Figura plana azul com 4 lados iguais e 4 vértices',
          isCorrect: false,
        },
        {
          id: 'fig_cir',
          visualId: 'shape_circle',
          altText: 'Figura plana verde perfeitamente redonda, sem lados retos',
          isCorrect: false,
        },
        {
          id: 'fig_rec',
          visualId: 'shape_rectangle',
          altText: 'Figura plana rosa alongada com 4 lados e 4 vértices',
          isCorrect: false,
        },
      ],
    },
  },
  g1_ma_ex7: {
    format: 'true_false',
    prompt: 'Decida se a afirmação sobre o calendário está correta:',
    trueFalse: {
      statement: 'Uma semana inteira tem 5 dias no total.',
      isTrue: false,
    },
    hint: 'Conte todos os dias da semana, incluindo sábado e domingo.',
    explanation: 'Falso! Uma semana inteira tem 7 dias: domingo, segunda, terça, quarta, quinta, sexta e sábado.',
  },

  // =========================================================================
  // 2º ANO — ADAPTAÇÕES DE FORMATO
  // =========================================================================
  g2_lp_3: {
    format: 'fill_blank',
    prompt: 'Selecione o sinal de pontuação que completa corretamente esta pergunta:',
    fillBlank: {
      segments: ['Quantos presentes faltam para Cuiabá', ''],
      answers: ['?'],
      bank: ['?', '.', ',', '!'],
    },
  },
  g2_lp_5: {
    format: 'fill_blank',
    prompt: 'Selecione o sinal de pontuação que expressa admiração na frase:',
    fillBlank: {
      segments: ['Que cachoeira maravilhosa na Chapada', ''],
      answers: ['!'],
      bank: ['!', '?', ',', ';'],
    },
  },
  g2_lp_ex1: {
    format: 'classification',
    prompt: 'Classifique cada palavra natalina conforme o número de sílabas:',
    classification: {
      categories: ['2 sílabas', '3 ou 4 sílabas'],
      items: [
        { id: 'sil_bola', label: 'BOLA', categoryIndex: 0 },
        { id: 'sil_sino', label: 'SINO', categoryIndex: 0 },
        { id: 'sil_estrela', label: 'ESTRELA', categoryIndex: 1 },
        { id: 'sil_choco', label: 'CHOCOLATE', categoryIndex: 1 },
      ],
    },
    hint: 'Bata palmas para cada palavra: BO-LA (2), SI-NO (2), ES-TRE-LA (3), CHO-CO-LA-TE (4).',
    explanation: 'BOLA e SINO têm 2 sílabas; ESTRELA (3) e CHOCOLATE (4) têm 3 ou 4 sílabas.',
  },
  g2_lp_ex2: {
    format: 'matching',
    prompt: 'Associe cada palavra ao seu ANTÔNIMO (significado contrário):',
    matching: {
      instruction: 'Selecione uma palavra da esquerda e clique no seu contrário à direita.',
      pairs: [
        { id: 'ant_alegre', left: 'ALEGRE', right: 'TRISTE' },
        { id: 'ant_rapido', left: 'RÁPIDO', right: 'LENTO' },
        { id: 'ant_grande', left: 'GRANDE', right: 'PEQUENO' },
      ],
    },
    hint: 'Antônimos expressam ideias opostas.',
    explanation: 'O contrário de alegre é triste; de rápido é lento; de grande é pequeno.',
  },
  g2_lp_ex5: {
    format: 'fill_blank',
    prompt: 'Selecione o sinal de pontuação adequado para encerrar esta pergunta:',
    fillBlank: {
      segments: ['Onde está o trenó do Papai Noel', ''],
      answers: ['?'],
      bank: ['?', '.', ',', ':'],
    },
  },
  g2_lp_ex6: {
    format: 'matching',
    prompt: 'Associe cada palavra ao seu DIMINUTIVO correspondente:',
    matching: {
      instruction: 'Relacione a palavra normal à esquerda com sua forma no diminutivo à direita.',
      pairs: [
        { id: 'dim_pres', left: 'PRESENTE', right: 'Presentinho' },
        { id: 'dim_bola', left: 'BOLA', right: 'Bolinha' },
        { id: 'dim_casa', left: 'CASA', right: 'Casinha' },
      ],
    },
    hint: 'O diminutivo usa terminações como -inho ou -inha para indicar algo pequeno ou carinhoso.',
    explanation: 'Os diminutivos corretos são: presentinho, bolinha e casinha.',
  },
  g2_lp_ex7: {
    format: 'ordering',
    prompt: 'Organize estas cidades de Mato Grosso em ORDEM ALFABÉTICA:',
    ordering: {
      instruction: 'Coloque a cidade que vem primeiro no alfabeto no topo e a última no final.',
      correctOrder: [
        { id: 'cit_cuiaba', label: 'Cuiabá' },
        { id: 'cit_itauba', label: 'Itaúba' },
        { id: 'cit_nobres', label: 'Nobres' },
        { id: 'cit_sinop', label: 'Sinop' },
      ],
    },
  },
  g2_lp_ex8: {
    format: 'true_false',
    prompt: 'Avalie a afirmação sobre a pontuação da frase:',
    trueFalse: {
      statement:
        'Na frase "Que árvore de Natal maravilhosa!", o ponto de exclamação (!) expressa admiração e alegria.',
      isTrue: true,
    },
  },
  g2_og_2: {
    format: 'ordering',
    prompt: 'Ordene as sílabas na sequência correta para formar o nome da cidade SORRISO:',
    ordering: {
      instruction: 'Lembre-se de que as letras RR ficam em sílabas separadas: SOR - RI - SO.',
      correctOrder: [
        { id: 'sor_1', label: 'SOR' },
        { id: 'sor_2', label: 'RI' },
        { id: 'sor_3', label: 'SO' },
      ],
    },
  },
  g2_og_3: {
    format: 'fill_blank',
    prompt: 'Selecione a letra correta para completar o nome do doce de Natal (com som de S):',
    fillBlank: {
      segments: ['PA', 'OCA'],
      answers: ['Ç'],
      bank: ['Ç', 'Z', 'S', 'X'],
    },
  },
  g2_og_4: {
    format: 'true_false',
    prompt: 'Avalie a regra de ortografia do M antes de P e B:',
    trueFalse: {
      statement: 'Antes da letra P devemos usar N, por isso a grafia correta é "LÂNPADA".',
      isTrue: false,
    },
    hint: 'Qual letra usamos sempre antes de P e B?',
    explanation: 'Falso! Antes de P e B usamos sempre a letra M, portanto escreve-se LÂMPADA.',
  },
  g2_og_5: {
    format: 'fill_blank',
    prompt: 'Selecione a opção que completa a palavra com som forte de R entre vogais:',
    fillBlank: {
      segments: ['CA', 'OÇA'],
      answers: ['RR'],
      bank: ['RR', 'R', 'SS', 'L'],
    },
  },
  g2_og_6: {
    format: 'ordering',
    prompt: 'Ordene as sílabas na sequência correta para formar a palavra PASSARINHO:',
    ordering: {
      instruction: 'Separe SS em sílabas diferentes e mantenha NH junto na última sílaba.',
      correctOrder: [
        { id: 'pas_1', label: 'PAS' },
        { id: 'pas_2', label: 'SA' },
        { id: 'pas_3', label: 'RI' },
        { id: 'pas_4', label: 'NHO' },
      ],
    },
  },
  g2_og_ex1: {
    format: 'classification',
    prompt: 'Classifique cada palavra conforme o dígrafo usado entre vogais (RR ou SS):',
    classification: {
      categories: ['Escreve-se com RR', 'Escreve-se com SS'],
      items: [
        { id: 'dg_car', label: 'CA___INHO (brinquedo)', categoryIndex: 0 },
        { id: 'dg_cro', label: 'CA___OÇA', categoryIndex: 0 },
        { id: 'dg_pas', label: 'PÁ___ARO', categoryIndex: 1 },
        { id: 'dg_pri', label: 'PA___ARINHO', categoryIndex: 1 },
      ],
    },
    hint: 'Som forte de R entre vogais usa RR; som de S forte entre vogais usa SS.',
    explanation: 'CARRINHO e CARROÇA usam RR; PÁSSARO e PASSARINHO usam SS.',
  },
  g2_og_ex2: {
    format: 'classification',
    prompt: 'Classifique cada palavra usando a regra do M (antes de P e B) ou N (antes das demais consoantes):',
    classification: {
      categories: ['Usa M (antes de P e B)', 'Usa N (outras consoantes)'],
      items: [
        { id: 'mn_tam', label: 'TA___BOR', categoryIndex: 0 },
        { id: 'mn_lam', label: 'LÂ___PADA', categoryIndex: 0 },
        { id: 'mn_pre', label: 'PRESE___TE', categoryIndex: 1 },
        { id: 'mn_can', label: 'CA___TO', categoryIndex: 1 },
      ],
    },
    hint: 'Observe a letra logo após a lacuna: se for P ou B, usamos M!',
    explanation: 'TAMBOR (antes de B) e LÂMPADA (antes de P) usam M; PRESENTE e CANTO (antes de T) usam N.',
  },
  g2_og_ex3: {
    format: 'fill_blank',
    prompt: 'Selecione o dígrafo que completa corretamente o nome do doce de Natal:',
    fillBlank: {
      segments: ['BOLO DE MI', 'O'],
      answers: ['LH'],
      bank: ['LH', 'NH', 'CH', 'RR'],
    },
  },
  g2_og_ex5: {
    format: 'image_choice',
    prompt: 'Leia a palavra escrita com o dígrafo NH: "PINHEIRO". Selecione a figura correspondente:',
    imageChoice: {
      options: [
        {
          id: 'img_pinheiro',
          visualId: 'vocab_arvore',
          altText: 'Ilustração de um pinheiro verde decorado como árvore de Natal',
          isCorrect: true,
        },
        {
          id: 'img_caju',
          visualId: 'vocab_caju',
          altText: 'Ilustração de um caju alaranjado com castanha marrom no topo',
          isCorrect: false,
        },
        {
          id: 'img_sino',
          visualId: 'vocab_sino',
          altText: 'Ilustração de um sino natalino dourado',
          isCorrect: false,
        },
        {
          id: 'img_guirlanda',
          visualId: 'vocab_guirlanda',
          altText: 'Ilustração de uma guirlanda redonda verde com laço vermelho',
          isCorrect: false,
        },
      ],
    },
  },
  g2_og_ex6: {
    format: 'true_false',
    prompt: 'Avalie se o uso de letras maiúsculas está correto na frase:',
    trueFalse: {
      statement:
        'A frase "papai noel visitou cuiabá." usa corretamente letras maiúsculas nos nomes próprios.',
      isTrue: false,
    },
    hint: 'Nomes de personagens e de cidades devem começar com letra maiúscula.',
    explanation: 'Falso! O correto é "Papai Noel visitou Cuiabá.", com iniciais maiúsculas.',
  },
  g2_og_ex7: {
    format: 'fill_blank',
    prompt: 'Selecione as letras que completam o nome do brinquedo antes da vogal E:',
    fillBlank: {
      segments: ['O trenó trouxe um lindo ', 'EBRA-CABEÇA'],
      answers: ['QU'],
      bank: ['QU', 'C', 'K', 'G'],
    },
  },
  g2_ma_3: {
    format: 'ordering',
    prompt: 'Ordene as partes que compõem o número 135 da MAIOR ordem (centena) para a MENOR (unidade):',
    ordering: {
      instruction: 'Comece pelas centenas, depois dezenas e por fim as unidades.',
      correctOrder: [
        { id: 'ord_c', label: '1 centena (100)' },
        { id: 'ord_d', label: '3 dezenas (30)' },
        { id: 'ord_u', label: '5 unidades (5)' },
      ],
    },
  },
  g2_ma_ex5: {
    format: 'matching',
    prompt: 'Associe cada quantidade de figurinhas natalinas ao seu DOBRO:',
    matching: {
      instruction: 'Ligue cada número da esquerda ao seu dobro na coluna da direita.',
      pairs: [
        { id: 'dob_9', left: 'Dobro de 9', right: '18 figurinhas' },
        { id: 'dob_6', left: 'Dobro de 6', right: '12 figurinhas' },
        { id: 'dob_8', left: 'Dobro de 8', right: '16 figurinhas' },
      ],
    },
    hint: 'O dobro é somar o número com ele mesmo (ou multiplicar por 2).',
    explanation: 'O dobro de 9 é 18, o de 6 é 12 e o de 8 é 16.',
  },
  g2_ma_ex6: {
    format: 'true_false',
    prompt: 'Avalie a afirmação sobre metade de uma quantidade:',
    trueFalse: {
      statement: 'Se a vovó fez 16 biscoitos e deu a METADE ao Papai Noel, ele recebeu 8 biscoitos.',
      isTrue: true,
    },
  },
  g2_ma_ex7: {
    format: 'image_choice',
    prompt:
      'O voo do trenó começou às 20h e durou 2 horas. Selecione o relógio que marca o horário de chegada:',
    imageChoice: {
      options: [
        {
          id: 'clk_22',
          visualId: 'clock_22',
          altText: 'Relógio analógico com ponteiro menor no 10 e maior no 12, marcando 22:00',
          isCorrect: true,
        },
        {
          id: 'clk_21',
          visualId: 'clock_21',
          altText: 'Relógio analógico com ponteiro menor no 9 e maior no 12, marcando 21:00',
          isCorrect: false,
        },
        {
          id: 'clk_23',
          visualId: 'clock_23',
          altText: 'Relógio analógico com ponteiro menor no 11 e maior no 12, marcando 23:00',
          isCorrect: false,
        },
        {
          id: 'clk_18',
          visualId: 'clock_18',
          altText: 'Relógio analógico com ponteiro menor no 6 e maior no 12, marcando 18:00',
          isCorrect: false,
        },
      ],
    },
  },

  // =========================================================================
  // 3º ANO — ADAPTAÇÕES DE FORMATO
  // =========================================================================
  g3_lp_ex2: {
    format: 'classification',
    prompt:
      'Observe a frase: "As renas rápidas saltam sobre Sinop." Classifique cada palavra em sua classe gramatical:',
    classification: {
      categories: ['Substantivo', 'Verbo', 'Adjetivo'],
      items: [
        { id: 'cl_renas', label: 'renas', categoryIndex: 0 },
        { id: 'cl_sinop', label: 'Sinop', categoryIndex: 0 },
        { id: 'cl_saltam', label: 'saltam', categoryIndex: 1 },
        { id: 'cl_rapidas', label: 'rápidas', categoryIndex: 2 },
      ],
    },
    hint: 'Substantivo dá nome, verbo indica ação e adjetivo indica característica.',
    explanation: '"Renas" e "Sinop" são substantivos; "saltam" é verbo (ação); "rápidas" é adjetivo.',
  },
  g3_lp_ex4: {
    format: 'ordering',
    prompt:
      'Ordene as palavras da MENOR para a MAIOR quantidade de sílabas (de monossílaba até polissílaba):',
    ordering: {
      instruction: 'Comece com a palavra de 1 sílaba e termine com a de 4 sílabas.',
      correctOrder: [
        { id: 'syl_1', label: 'SOL (monossílaba)' },
        { id: 'syl_2', label: 'NATAL (dissílaba)' },
        { id: 'syl_3', label: 'ESTRELA (trissílaba)' },
        { id: 'syl_4', label: 'CHOCOLATE (polissílaba)' },
      ],
    },
    hint: 'Conte as sílabas: SOL (1), NA-TAL (2), ES-TRE-LA (3), CHO-CO-LA-TE (4).',
    explanation: 'A ordem crescente pelo número de sílabas é: SOL (1) → NATAL (2) → ESTRELA (3) → CHOCOLATE (4).',
  },
  g3_lp_ex5: {
    format: 'matching',
    prompt: 'Em uma receita de bolo de arroz cuiabano, associe cada parte do texto à sua função:',
    matching: {
      instruction: 'Relacione o nome da seção à esquerda ao que ela apresenta à direita.',
      pairs: [
        { id: 'rec_tit', left: 'Título', right: 'Informa o nome do prato' },
        { id: 'rec_ing', left: 'Ingredientes', right: 'Lista os alimentos e quantidades' },
        { id: 'rec_mod', left: 'Modo de preparo', right: 'Explica o passo a passo de como fazer' },
      ],
    },
  },
  g3_lp_ex6: {
    format: 'classification',
    prompt: 'Classifique cada palavra quanto à posição da sílaba tônica:',
    classification: {
      categories: ['Oxítona', 'Paroxítona', 'Proparoxítona'],
      items: [
        { id: 'ton_cuiaba', label: 'CUIABÁ', categoryIndex: 0 },
        { id: 'ton_treno', label: 'TRENÓ', categoryIndex: 0 },
        { id: 'ton_estrela', label: 'ESTRELA', categoryIndex: 1 },
        { id: 'ton_lampada', label: 'LÂMPADA', categoryIndex: 2 },
      ],
    },
    hint: 'Última sílaba forte = oxítona; penúltima = paroxítona; antepenúltima = proparoxítona.',
    explanation: 'CUIABÁ e TRENÓ são oxítonas; ES-TRE-LA é paroxítona; LÂM-PA-DA é proparoxítona.',
  },
  g3_lp_ex7: {
    format: 'true_false',
    prompt: 'Avalie a afirmação sobre o uso do prefixo "DES-":',
    trueFalse: {
      statement:
        'Ao colocar o prefixo "DES-" antes de "EMBRULHAR", formamos "DESEMBRULHAR", que indica a ação contrária (abrir o embrulho).',
      isTrue: true,
    },
  },
  g3_lp_ex8: {
    format: 'classification',
    prompt: 'Classifique cada palavra em Substantivo Próprio ou Substantivo Comum:',
    classification: {
      categories: ['Substantivo Próprio', 'Substantivo Comum'],
      items: [
        { id: 'sub_mt', label: 'Mato Grosso', categoryIndex: 0 },
        { id: 'sub_cuiaba', label: 'Cuiabá', categoryIndex: 0 },
        { id: 'sub_pres', label: 'presente', categoryIndex: 1 },
        { id: 'sub_estr', label: 'estrela', categoryIndex: 1 },
      ],
    },
    hint: 'Substantivos próprios nomeiam lugares ou pessoas específicas e começam com maiúscula.',
    explanation: '"Mato Grosso" e "Cuiabá" são substantivos próprios; "presente" e "estrela" são comuns.',
  },
  g3_og_2: {
    format: 'true_false',
    prompt: 'Avalie a grafia das palavras para destravar o atalho natalino:',
    trueFalse: {
      statement: 'As palavras "pásaro" e "prezente" estão escritas corretamente.',
      isTrue: false,
    },
    hint: 'SS entre vogais dá som forte de S; um S entre vogais dá som de Z.',
    explanation: 'Falso! O correto é "pássaro" (com SS) e "presente" (com S).',
  },
  g3_og_3: {
    format: 'fill_blank',
    prompt: 'Selecione a forma verbal que concorda corretamente com o sujeito da frase:',
    fillBlank: {
      segments: ['As crianças mato-grossenses ', ' muito felizes com o Natal.'],
      answers: ['estão'],
      bank: ['estão', 'está', 'estou', 'estamos'],
    },
  },
  g3_og_6: {
    format: 'fill_blank',
    prompt: 'Selecione o plural correto para completar a frase e destravar o caminho:',
    fillBlank: {
      segments: ['Os ', ' coloridos subiram no céu.'],
      answers: ['balões'],
      bank: ['balões', 'balãos', 'balães', 'balão'],
    },
  },
  g3_og_ex1: {
    format: 'image_choice',
    prompt: 'Selecione a figura cujo nome é escrito com GU antes de I ("GUIRLANDA"):',
    imageChoice: {
      options: [
        {
          id: 'img_guir',
          visualId: 'vocab_guirlanda',
          altText: 'Ilustração de uma guirlanda natalina circular verde com laço vermelho',
          isCorrect: true,
        },
        {
          id: 'img_arv',
          visualId: 'vocab_arvore',
          altText: 'Ilustração de uma árvore de Natal verde decorada',
          isCorrect: false,
        },
        {
          id: 'img_sin',
          visualId: 'vocab_sino',
          altText: 'Ilustração de um sino dourado de Natal',
          isCorrect: false,
        },
        {
          id: 'img_est',
          visualId: 'vocab_estrela',
          altText: 'Ilustração de uma estrela dourada de cinco pontas',
          isCorrect: false,
        },
      ],
    },
  },
  g3_og_ex2: {
    format: 'fill_blank',
    prompt: 'Selecione a letra final que completa corretamente a palavra na frase:',
    fillBlank: {
      segments: ['O NATA', ' chegou!'],
      answers: ['L'],
      bank: ['L', 'U', 'R', 'S'],
    },
  },
  g3_og_ex3: {
    format: 'image_choice',
    prompt: 'Selecione a figura cujo nome é escrito corretamente com CH ("CHAMINÉ"):',
    imageChoice: {
      options: [
        {
          id: 'img_cham',
          visualId: 'vocab_chamine',
          altText: 'Ilustração de uma chaminé de tijolos vermelhos saindo de um telhado com fumaça',
          isCorrect: true,
        },
        {
          id: 'img_est2',
          visualId: 'vocab_estrela',
          altText: 'Ilustração de uma estrela dourada',
          isCorrect: false,
        },
        {
          id: 'img_tre2',
          visualId: 'vocab_treno',
          altText: 'Ilustração de um trenó natalino vermelho',
          isCorrect: false,
        },
        {
          id: 'img_sin2',
          visualId: 'vocab_sino',
          altText: 'Ilustração de um sino dourado',
          isCorrect: false,
        },
      ],
    },
  },
  g3_og_ex5: {
    format: 'fill_blank',
    prompt: 'Selecione o adjetivo com concordância correta em gênero e número:',
    fillBlank: {
      segments: ['Os presentes ', ' chegaram no trenó.'],
      answers: ['coloridos'],
      bank: ['coloridos', 'colorido', 'colorida', 'coloridas'],
    },
  },
  g3_og_ex6: {
    format: 'matching',
    prompt: 'Associe cada palavra terminada em -ÃO ao seu plural correto:',
    matching: {
      instruction: 'Ligue cada palavra no singular ao seu plural correspondente.',
      pairs: [
        { id: 'pl_balao', left: 'Balão', right: 'Balões' },
        { id: 'pl_pao', left: 'Pão', right: 'Pães' },
        { id: 'pl_mao', left: 'Mão', right: 'Mãos' },
      ],
    },
    hint: 'Nem todas as palavras em -ÃO fazem o plural da mesma forma: observe -ões, -ães e -ãos.',
    explanation: 'Os plurais corretos são: balões, pães e mãos.',
  },
  g3_og_ex8: {
    format: 'true_false',
    prompt: 'Avalie a afirmação sobre pontuação em diálogos:',
    trueFalse: {
      statement:
        'Em uma história de Natal, usamos o ponto final (.) no início da linha para indicar que um personagem começou a falar.',
      isTrue: false,
    },
    hint: 'Qual sinal aparece antes da fala: "— Feliz Natal, Mato Grosso!"?',
    explanation: 'Falso! O sinal que indica o início da fala de um personagem é o travessão (—).',
  },
  g3_ma_6: {
    promptVisual: {
      id: 'square_12x12',
      altText: 'Diagrama de uma praça quadrada com os lados medindo 12 metros cada',
      caption: 'Praça quadrada iluminada: 12 m × 12 m',
    },
  },
  g3_ma_ex5: {
    format: 'ordering',
    prompt: 'Ordene estes tempos de voo pela Chapada dos Guimarães do MAIS CURTO para o MAIS LONGO:',
    ordering: {
      instruction: 'Lembre-se: 1 hora equivale a 60 minutos.',
      correctOrder: [
        { id: 't_30', label: '30 minutos' },
        { id: 't_60', label: '1 hora (60 min)' },
        { id: 't_90', label: '1 hora e 30 minutos (90 min)' },
        { id: 't_120', label: '2 horas (120 min)' },
      ],
    },
    hint: 'Converta tudo para minutos: 30, 60, 90 e 120 minutos.',
    explanation: 'Em ordem crescente de duração: 30 min → 60 min (1h) → 90 min (1h30) → 120 min (2h).',
  },
  g3_ma_ex7: {
    format: 'matching',
    prompt: 'Associe cada multiplicação natalina ao seu resultado correto:',
    matching: {
      instruction: 'Ligue cada conta da esquerda ao resultado correspondente à direita.',
      pairs: [
        { id: 'tab_89', left: '8 × 9', right: '72' },
        { id: 'tab_76', left: '7 × 6', right: '42' },
        { id: 'tab_68', left: '6 × 8', right: '48' },
      ],
    },
    hint: 'Use a tabuada de multiplicação: 8 × 9 = 72, 7 × 6 = 42, 6 × 8 = 48.',
    explanation: '8 × 9 = 72, 7 × 6 = 42 e 6 × 8 = 48.',
  },
  g3_ma_ex8: {
    format: 'true_false',
    prompt: 'Decida se a conversão entre metros e centímetros está correta:',
    trueFalse: {
      statement: 'Uma fita natalina de 3 metros mede exatamente 300 centímetros.',
      isTrue: true,
    },
  },

  // =========================================================================
  // 4º ANO — ADAPTAÇÕES DE FORMATO
  // =========================================================================
  g4_lp_ex1: {
    format: 'fill_blank',
    prompt:
      'Selecione o pronome pessoal que substitui corretamente "Papai Noel e as renas" na frase:',
    fillBlank: {
      segments: ['', ' partiram de Itaúba.'],
      answers: ['Eles'],
      bank: ['Eles', 'Ele', 'Nós', 'Elas'],
    },
  },
  g4_lp_ex3: {
    format: 'classification',
    prompt: 'Classifique cada verbo natalino conforme o tempo verbal (Passado, Presente ou Futuro):',
    classification: {
      categories: ['Passado', 'Presente', 'Futuro'],
      items: [
        { id: 'vb_entr_pas', label: 'entregaram (ontem)', categoryIndex: 0 },
        { id: 'vb_voam', label: 'voam (hoje)', categoryIndex: 1 },
        { id: 'vb_entr_fut', label: 'entregaremos (amanhã)', categoryIndex: 2 },
        { id: 'vb_abrirao', label: 'abrirão (amanhã)', categoryIndex: 2 },
      ],
    },
    hint: 'Observe se a ação já aconteceu (passado), acontece agora (presente) ou ainda vai acontecer (futuro).',
    explanation: '"Entregaram" está no passado; "voam" no presente; "entregaremos" e "abrirão" no futuro.',
  },
  g4_lp_ex4: {
    format: 'matching',
    prompt: 'Associe cada palavra destacada ao significado que ela tem na viagem por Mato Grosso:',
    matching: {
      instruction: 'Relacione cada palavra à esquerda ao seu sentido à direita.',
      pairs: [
        { id: 'ctx_cris', left: 'Águas cristalinas', right: 'Muito limpas e transparentes' },
        { id: 'ctx_vel', left: 'Trenó veloz', right: 'Que voa com muita rapidez' },
        { id: 'ctx_lum', left: 'Portal luminoso', right: 'Que emite brilho intenso' },
      ],
    },
  },
  g4_lp_ex5: {
    format: 'true_false',
    prompt: 'Avalie a afirmação sobre como localizar verbos no dicionário:',
    trueFalse: {
      statement:
        'Para consultar o significado de "CORRERAM" no dicionário, devemos procurar o verbo no infinitivo: "CORRER".',
      isTrue: true,
    },
  },
  g4_lp_ex6: {
    format: 'true_false',
    prompt: 'Avalie o uso dos dois-pontos (:) na frase:',
    trueFalse: {
      statement:
        'Na frase "No trenó havia: bolas, livros, violões e jogos", os dois-pontos (:) servem para indicar uma pergunta.',
      isTrue: false,
    },
    hint: 'Veja o que aparece logo depois dos dois-pontos: uma lista de itens!',
    explanation: 'Falso! Os dois-pontos servem para introduzir a enumeração (lista de brinquedos).',
  },
  g4_og_3: {
    format: 'fill_blank',
    prompt: 'Selecione a forma verbal correta para completar a frase no passado:',
    fillBlank: {
      segments: ['As renas ', ' pelo céu estrelado de Mato Grosso ontem à noite.'],
      answers: ['voaram'],
      bank: ['voaram', 'voarão', 'voava', 'voarei'],
    },
  },
  g4_og_6: {
    format: 'fill_blank',
    prompt: 'Selecione a forma verbal correta para completar a frase no FUTURO:',
    fillBlank: {
      segments: ['Amanhã as crianças de Cuiabá ', ' os presentes.'],
      answers: ['abrirão'],
      bank: ['abrirão', 'abriram', 'abriam', 'abriu'],
    },
  },
  g4_og_ex1: {
    format: 'classification',
    prompt: 'Classifique cada palavra conforme a letra correta usada para representar o som /z/:',
    classification: {
      categories: ['Escreve-se com S', 'Escreve-se com Z'],
      items: [
        { id: 'sz_pres', label: 'PRE___ENTE', categoryIndex: 0 },
        { id: 'sz_cari', label: 'CARINHO___O', categoryIndex: 0 },
        { id: 'sz_bele', label: 'BELE___A', categoryIndex: 1 },
        { id: 'sz_feli', label: 'FELI___', categoryIndex: 1 },
      ],
    },
    hint: 'Um S entre vogais e o sufixo -OSO usam S; o sufixo -EZA e o final de FELIZ usam Z.',
    explanation: 'PRESENTE e CARINHOSO escrevem-se com S; BELEZA e FELIZ escrevem-se com Z.',
  },
  g4_og_ex2: {
    format: 'matching',
    prompt: 'Associe cada palavra primitiva à sua palavra derivada com a ortografia correta:',
    matching: {
      instruction: 'Ligue a palavra original à sua derivada correta com -OSO ou -EZA.',
      pairs: [
        { id: 'der_car', left: 'CARINHO', right: 'Carinhoso (com S)' },
        { id: 'der_bel', left: 'BELO', right: 'Beleza (com Z)' },
        { id: 'der_tri', left: 'TRISTE', right: 'Tristeza (com Z)' },
      ],
    },
    hint: 'Adjetivos em -OSO usam S; substantivos de qualidade em -EZA derivados de adjetivos usam Z.',
    explanation: 'Carinhoso usa -OSO (com S); beleza e tristeza usam -EZA (com Z).',
  },
  g4_og_ex3: {
    format: 'fill_blank',
    prompt: 'Complete a frase no PASSADO selecionando a grafia correta (-AM ou -ÃO):',
    fillBlank: {
      segments: ['Ontem à noite, as crianças ', ' a árvore de Natal.'],
      answers: ['enfeitaram'],
      bank: ['enfeitaram', 'enfeitarão', 'enfeita', 'enfeitaremos'],
    },
  },
  g4_og_ex4: {
    format: 'fill_blank',
    prompt: 'Complete a frase no FUTURO selecionando a grafia correta (-AM ou -ÃO):',
    fillBlank: {
      segments: ['Na semana que vem, todos ', ' presentes em Cuiabá.'],
      answers: ['receberão'],
      bank: ['receberão', 'receberam', 'recebia', 'recebeu'],
    },
  },
  g4_og_ex7: {
    format: 'true_false',
    prompt: 'Avalie a concordância verbal na frase sobre o voo do trenó:',
    trueFalse: {
      statement:
        'A frase "O trenó e as renas cruzou o céu estrelado." apresenta concordância verbal correta.',
      isTrue: false,
    },
    hint: 'O sujeito é composto ("O trenó e as renas"), portanto pede o verbo no plural.',
    explanation: 'Falso! Com sujeito composto, o verbo deve ficar no plural: "cruzaram".',
  },
  g4_ma_2: {
    promptVisual: {
      id: 'frac_1_4',
      altText: 'Círculo dividido em 4 partes iguais com 1 parte destacada, representando um quarto (1/4)',
      caption: 'Representação visual de 1/4 (um quarto)',
    },
  },
  g4_ma_3: {
    format: 'ordering',
    prompt:
      'Ordene as cidades da rota pela BR-163 na sequência da distância percorrida a partir de Itaúba (0 km até 600 km):',
    ordering: {
      instruction: 'Comece pelo ponto de partida (0 km) e avance até a capital Cuiabá (600 km).',
      correctOrder: [
        { id: 'rt_ita', label: 'Itaúba — 0 km (Partida)' },
        { id: 'rt_sin', label: 'Sinop — 100 km' },
        { id: 'rt_sor', label: 'Sorriso — 185 km (100 + 85)' },
        { id: 'rt_cui', label: 'Cuiabá — 600 km (Destino final)' },
      ],
    },
  },
  g4_ma_ex3: {
    format: 'image_choice',
    prompt:
      'Uma torta de Natal foi dividida em 4 fatias iguais e Papai Noel comeu 1 fatia (1/4). Selecione o desenho que representa essa fração:',
    imageChoice: {
      options: [
        {
          id: 'fr_14',
          visualId: 'frac_1_4',
          altText: 'Círculo dividido em 4 fatias iguais com 1 fatia destacada em dourado',
          isCorrect: true,
        },
        {
          id: 'fr_12',
          visualId: 'frac_1_2',
          altText: 'Círculo dividido em 2 metades iguais com 1 metade destacada em azul',
          isCorrect: false,
        },
        {
          id: 'fr_34',
          visualId: 'frac_3_4',
          altText: 'Círculo dividido em 4 fatias iguais com 3 fatias destacadas em verde',
          isCorrect: false,
        },
        {
          id: 'fr_23',
          visualId: 'frac_2_3',
          altText: 'Círculo dividido em 3 fatias iguais com 2 fatias destacadas em vermelho',
          isCorrect: false,
        },
      ],
    },
  },
  g4_ma_ex4: {
    promptVisual: {
      id: 'rect_30x20',
      altText: 'Diagrama da praça retangular de Nobres medindo 30 metros de comprimento por 20 metros de largura',
      caption: 'Praça retangular de Nobres: 30 m × 20 m',
    },
  },
  g4_ma_ex5: {
    promptVisual: {
      id: 'route_mt_distance',
      altText: 'Linha de percurso de Itaúba até Cuiabá medindo 600 km no total, com o trenó marcado aos 365 km percorridos',
      caption: 'Percurso total: 600 km · Percorridos: 365 km',
    },
  },
  g4_ma_ex7: {
    format: 'true_false',
    prompt: 'Observe a caixa de presente em formato de cubo e avalie a afirmação:',
    promptVisual: {
      id: 'solid_cube',
      altText: 'Ilustração de uma caixa de presente em formato de cubo com faces quadradas',
      caption: 'Caixa de presente em formato de cubo',
    },
    trueFalse: {
      statement: 'Uma caixa de presente em formato de cubo possui exatamente 6 faces quadradas.',
      isTrue: true,
    },
  },
  g4_ma_ex8: {
    format: 'matching',
    prompt: 'Associe cada multiplicação por dezenas exatas ao seu resultado correto:',
    matching: {
      instruction: 'Ligue cada multiplicação à esquerda ao produto correspondente à direita.',
      pairs: [
        { id: 'mul_1520', left: '15 × 20', right: '300' },
        { id: 'mul_1420', left: '14 × 20', right: '280' },
        { id: 'mul_1210', left: '12 × 10', right: '120' },
      ],
    },
    hint: 'Multiplique pelo primeiro algarismo da dezena e acrescente um zero ao final.',
    explanation: '15 × 20 = 300, 14 × 20 = 280 e 12 × 10 = 120.',
  },

  // =========================================================================
  // 5º ANO — ADAPTAÇÕES DE FORMATO
  // =========================================================================
  g5_lp_ex1: {
    format: 'matching',
    prompt: 'Associe cada conjunção à relação de sentido que ela estabelece nas frases:',
    matching: {
      instruction: 'Relacione a conjunção à esquerda à ideia que ela expressa à direita.',
      pairs: [
        { id: 'conj_mas', left: 'MAS / PORÉM', right: 'Oposição / contraste' },
        { id: 'conj_porq', left: 'PORQUE', right: 'Causa / motivo' },
        { id: 'conj_e', left: 'E', right: 'Adição / soma' },
      ],
    },
    hint: '"Mas/porém" opõe ideias, "porque" explica o motivo e "e" soma informações.',
    explanation: 'MAS/PORÉM indica oposição; PORQUE indica causa/motivo; E indica adição.',
  },
  g5_lp_ex3: {
    format: 'true_false',
    prompt: 'Avalie a análise da figura de linguagem na frase poética:',
    trueFalse: {
      statement:
        'Em "O vento cantava canções de Natal entre os paredões da Chapada", atribuir a ação de cantar ao vento é uma personificação.',
      isTrue: true,
    },
  },
  g5_lp_ex4: {
    format: 'classification',
    prompt: 'Classifique cada frase sobre Mato Grosso em Fato comprovável ou Opinião pessoal:',
    classification: {
      categories: ['Fato comprovável', 'Opinião pessoal'],
      items: [
        { id: 'fo_1', label: 'Cuiabá é a capital de Mato Grosso.', categoryIndex: 0 },
        { id: 'fo_2', label: 'A BR-163 liga o norte ao centro-sul do estado.', categoryIndex: 0 },
        { id: 'fo_3', label: 'O Natal em Cuiabá é o mais bonito do planeta.', categoryIndex: 1 },
        { id: 'fo_4', label: 'Voar de trenó é mais divertido do que viajar de carro.', categoryIndex: 1 },
      ],
    },
    hint: 'Fatos podem ser verificados; opiniões expressam preferência ou julgamento pessoal.',
    explanation: 'Dados geográficos são fatos comprováveis; avaliações como "mais bonito" e "mais divertido" são opiniões.',
  },
  g5_lp_ex5: {
    format: 'ordering',
    prompt:
      'Ordene as frases na linha do tempo verbal: comece pelo PASSADO, siga para o PRESENTE e termine no FUTURO:',
    ordering: {
      instruction: 'Observe os verbos "esperavam", "abrem" e "brincarão".',
      correctOrder: [
        { id: 'vt_pas', label: 'As crianças esperavam na varanda. (Passado)' },
        { id: 'vt_pre', label: 'As crianças abrem os presentes agora. (Presente)' },
        { id: 'vt_fut', label: 'As crianças brincarão amanhã. (Futuro)' },
      ],
    },
    hint: '"Esperavam" indica passado (pretérito imperfeito), "abrem" indica presente e "brincarão" indica futuro.',
    explanation: 'A sequência cronológica é: Passado (esperavam) → Presente (abrem) → Futuro (brincarão).',
  },
  g5_lp_ex6: {
    format: 'classification',
    prompt: 'Classifique cada palavra em Palavra Primitiva ou Palavra Composta:',
    classification: {
      categories: ['Palavra Primitiva', 'Palavra Composta'],
      items: [
        { id: 'pc_gc', label: 'GUARDA-CHUVA', categoryIndex: 1 },
        { id: 'pc_bf', label: 'BEIJA-FLOR', categoryIndex: 1 },
        { id: 'pc_est', label: 'ESTRELA', categoryIndex: 0 },
        { id: 'pc_fel', label: 'FELIZ', categoryIndex: 0 },
      ],
    },
    hint: 'Palavras compostas são formadas pela união de dois radicais (duas palavras menores).',
    explanation: 'GUARDA-CHUVA e BEIJA-FLOR unem dois radicais (compostas); ESTRELA e FELIZ são primitivas.',
  },
  g5_lp_ex7: {
    format: 'true_false',
    prompt: 'Compare as duas frases e decida se a afirmação sobre polissemia está correta:',
    trueFalse: {
      statement:
        'A palavra "manga" tem exatamente o mesmo significado em "manga da camisa" e "manga doce de Cuiabá".',
      isTrue: false,
    },
    hint: 'Uma refere-se a uma peça de roupa e a outra a uma fruta!',
    explanation: 'Falso! Trata-se de polissemia: a palavra "manga" assume sentidos diferentes conforme o contexto.',
  },
  g5_og_ex1: {
    format: 'fill_blank',
    prompt: 'Complete as duas lacunas selecionando corretamente MAIS (quantidade) e MAS (oposição):',
    fillBlank: {
      segments: ['Queríamos ficar ', ' tempo em Nobres, ', ' o trenó precisava partir.'],
      answers: ['mais', 'mas'],
      bank: ['mais', 'mas', 'más', 'mal'],
    },
  },
  g5_og_ex2: {
    format: 'fill_blank',
    prompt: 'Complete as duas lacunas distinguindo MAU (contrário de bom) e MAL (contrário de bem):',
    fillBlank: {
      segments: ['O tempo não estava ', ', mas o vento soprou ', ' na pista.'],
      answers: ['mau', 'mal'],
      bank: ['mau', 'mal', 'mais', 'mas'],
    },
  },
  g5_og_ex3: {
    format: 'fill_blank',
    prompt: 'Complete a pergunta selecionando corretamente ONDE ou AONDE:',
    fillBlank: {
      segments: ['', ' o trenó vai pousar esta noite?'],
      answers: ['Onde'],
      bank: ['Onde', 'Aonde', 'A onde', 'Donde'],
    },
  },
  g5_og_ex4: {
    format: 'matching',
    prompt: 'Associe cada palavra acentuada corretamente à regra de acentuação correspondente:',
    matching: {
      instruction: 'Ligue cada palavra à regra que justifica seu acento gráfico.',
      pairs: [
        { id: 'ac_cui', left: 'Cuiabá', right: 'Oxítona terminada em A' },
        { id: 'ac_his', left: 'História', right: 'Paroxítona terminada em ditongo' },
        { id: 'ac_mag', left: 'Mágico', right: 'Proparoxítona (todas são acentuadas)' },
      ],
    },
  },
  g5_og_ex5: {
    format: 'fill_blank',
    prompt: 'Complete a frase indicando tempo decorrido no passado (HÁ ou A):',
    fillBlank: {
      segments: ['', ' três dias começamos a preparar o trenó em Itaúba.'],
      answers: ['Há'],
      bank: ['Há', 'A', 'À', 'Ah'],
    },
  },
  g5_og_ex6: {
    format: 'true_false',
    prompt: 'Avalie a concordância verbal na frase abaixo:',
    trueFalse: {
      statement:
        'A frase "Falta apenas dois quilômetros para chegarmos à catedral." apresenta concordância verbal correta.',
      isTrue: false,
    },
    hint: 'O sujeito de "faltar" é "dois quilômetros" (plural).',
    explanation: 'Falso! O verbo deve concordar com o sujeito no plural: "Faltam apenas dois quilômetros".',
  },
  g5_og_ex7: {
    format: 'fill_blank',
    prompt: 'Selecione o emprego correto do porquê para iniciar esta pergunta direta:',
    fillBlank: {
      segments: ['', ' as estrelas brilham tanto no céu da Chapada?'],
      answers: ['Por que'],
      bank: ['Por que', 'Porque', 'Porquê', 'Por quê'],
    },
  },
  g5_og_ex8: {
    format: 'classification',
    prompt: 'Classifique cada palavra natalina conforme a grafia correta (SC ou Ç):',
    classification: {
      categories: ['Escreve-se com SC', 'Escreve-se com Ç'],
      items: [
        { id: 'sc_nasc', label: 'NA___IMENTO', categoryIndex: 0 },
        { id: 'sc_cres', label: 'CRE___ER', categoryIndex: 0 },
        { id: 'sc_cria', label: 'CRIAN___A', categoryIndex: 1 },
        { id: 'sc_paco', label: 'PA___OCA', categoryIndex: 1 },
      ],
    },
    hint: 'Palavras ligadas a "nascer" e "crescer" usam SC; antes de A e O em CRIANÇA e PAÇOCA usamos Ç.',
    explanation: 'NASCIMENTO e CRESCER escrevem-se com SC; CRIANÇA e PAÇOCA escrevem-se com Ç.',
  },
  g5_ma_2: {
    format: 'ordering',
    prompt:
      'De Itaúba a Cuiabá são 600 km. Se o trenó voa a 150 km por hora, ordene a distância acumulada da 1ª até a 4ª hora de voo:',
    ordering: {
      instruction: 'Comece na 1ª hora (150 km) e avance até completar os 600 km na 4ª hora.',
      correctOrder: [
        { id: 'h1', label: '1ª hora — 150 km' },
        { id: 'h2', label: '2ª hora — 300 km' },
        { id: 'h3', label: '3ª hora — 450 km' },
        { id: 'h4', label: '4ª hora — 600 km (Chegada)' },
      ],
    },
  },
  g5_ma_4: {
    format: 'image_choice',
    prompt:
      'De 120 presentes destinados a Sorriso, 50% (metade) são livros. Selecione a barra de progresso que representa exatamente 50%:',
    imageChoice: {
      options: [
        {
          id: 'p_50',
          visualId: 'pct_50',
          altText: 'Barra de 0% a 100% preenchida exatamente até a metade, 2 de 4 divisões',
          isCorrect: true,
        },
        {
          id: 'p_25',
          visualId: 'pct_25',
          altText: 'Barra de 0% a 100% preenchida até um quarto, 1 de 4 divisões',
          isCorrect: false,
        },
        {
          id: 'p_75',
          visualId: 'pct_75',
          altText: 'Barra de 0% a 100% preenchida até três quartos, 3 de 4 divisões',
          isCorrect: false,
        },
        {
          id: 'p_10',
          visualId: 'pct_10',
          altText: 'Barra de 0% a 100% preenchida apenas um décimo do comprimento',
          isCorrect: false,
        },
      ],
    },
  },
  g5_ma_ex1: {
    format: 'matching',
    prompt: 'O trenó precisa entregar 80 presentes. Associe cada porcentagem à quantidade correta:',
    matching: {
      instruction: 'Ligue cada porcentagem de 80 presentes ao seu valor correspondente.',
      pairs: [
        { id: 'pct_25_80', left: '25% de 80 (quarta parte)', right: '20 presentes' },
        { id: 'pct_50_80', left: '50% de 80 (metade)', right: '40 presentes' },
        { id: 'pct_10_80', left: '10% de 80 (décima parte)', right: '8 presentes' },
      ],
    },
    hint: '25% = dividir por 4; 50% = dividir por 2; 10% = dividir por 10.',
    explanation: '25% de 80 = 20; 50% de 80 = 40; 10% de 80 = 8 presentes.',
  },
  g5_ma_ex4: {
    format: 'image_choice',
    prompt:
      'O palco de Natal em Nobres é um retângulo com área igual a 96 m². Selecione o retângulo com as dimensões que resultam em 96 m²:',
    imageChoice: {
      options: [
        {
          id: 'r_12x8',
          visualId: 'rect_12x8',
          altText: 'Retângulo com 12 metros de comprimento e 8 metros de largura',
          isCorrect: true,
        },
        {
          id: 'r_10x4',
          visualId: 'rect_10x4',
          altText: 'Retângulo com 10 metros de comprimento e 4 metros de largura',
          isCorrect: false,
        },
        {
          id: 'r_12x7',
          visualId: 'rect_12x7',
          altText: 'Retângulo com 12 metros de comprimento e 7 metros de largura',
          isCorrect: false,
        },
        {
          id: 'r_13x8',
          visualId: 'rect_13x8',
          altText: 'Retângulo com 13 metros de comprimento e 8 metros de largura',
          isCorrect: false,
        },
      ],
    },
  },
  g5_ma_ex5: {
    format: 'true_false',
    prompt: 'Observe a comparação visual das duas barras e avalie a afirmação:',
    promptVisual: {
      id: 'frac_equiv_3_4_6_8',
      altText:
        'Duas barras de mesmo tamanho: a superior dividida em 4 partes com 3 pintadas (3/4) e a inferior dividida em 8 partes com 6 pintadas (6/8), ocupando exatamente o mesmo comprimento',
      caption: 'Comparação visual: 3/4 e 6/8',
    },
    trueFalse: {
      statement: 'As frações 3/4 e 6/8 são equivalentes, pois representam a mesma parte do todo.',
      isTrue: true,
    },
  },
  g5_ma_ex8: {
    format: 'matching',
    prompt: 'Associe cada medida de suco de caju em litros (L) ao equivalente em mililitros (mL):',
    matching: {
      instruction: 'Lembre-se de que 1 litro equivale a 1.000 mL.',
      pairs: [
        { id: 'cap_25', left: '2,5 L', right: '2.500 mL' },
        { id: 'cap_10', left: '1 L', right: '1.000 mL' },
        { id: 'cap_05', left: '0,5 L', right: '500 mL' },
      ],
    },
    hint: 'Multiplique a medida em litros por 1.000 para converter para mililitros.',
    explanation: '2,5 L = 2.500 mL, 1 L = 1.000 mL e 0,5 L = 500 mL.',
  },
};

export function applyQuestionFormat(question: BNCCQuestion): BNCCQuestion {
  const adaptation = QUESTION_FORMAT_ADAPTATIONS[question.id];
  if (!adaptation) {
    return { ...question, format: question.format ?? 'multiple_choice' };
  }
  return {
    ...question,
    ...adaptation,
    format: adaptation.format ?? question.format ?? 'multiple_choice',
  };
}
