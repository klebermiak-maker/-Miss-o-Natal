import type { BNCCQuestion, GradeLevel, SubjectArea } from '../types/game';
import { BNCC_QUESTIONS_EXTRA } from './bnccQuestionsExtra';
import { applyQuestionFormat } from './bnccQuestionFormats';

const BASE_BNCC_QUESTIONS: BNCCQuestion[] = [
  // =========================================================================
  // 1º ANO — LÍNGUA PORTUGUESA
  // =========================================================================
  {
    id: 'g1_lp_1',
    grade: 1,
    subject: 'portugues',
    bnccCode: 'EF01LP05',
    bnccSkill: 'Reconhecer o sistema de escrita alfabética como representação dos sons da fala',
    contextCity: 'Itaúba',
    prompt: 'Papai Noel deixou uma caixa na casa de Itaúba. Qual palavra começa com o mesmo som inicial de "PRESENTE"?',
    options: ['PATINS', 'BOLA', 'CASA', 'GATO'],
    correctIndex: 0,
    hint: 'Fale em voz alta: PRE-SEN-TE e PA-TINS. Ambas começam com a letra P!',
    explanation: 'Tanto "PRESENTE" quanto "PATINS" começam com a letra P, representando o mesmo som inicial.',
  },
  {
    id: 'g1_lp_2',
    grade: 1,
    subject: 'portugues',
    bnccCode: 'EF01LP16',
    bnccSkill: 'Ler e compreender quadras, parlendas e bilhetes com rimas e ritmo',
    contextCity: 'Sinop',
    prompt: 'Leia o verso natalino: "O trenó voou no céu, levando um lindo..." Qual palavra rima com "CÉU"?',
    options: ['CHAPÉU', 'ESTRELA', 'ÁRVORE', 'BONECO'],
    correctIndex: 0,
    hint: 'Procure a palavra que termina com o mesmo som "ÉU".',
    explanation: '"CÉU" e "CHAPÉU" rimam porque terminam com o mesmo som final (-ÉU).',
  },
  {
    id: 'g1_lp_3',
    grade: 1,
    subject: 'portugues',
    bnccCode: 'EF01LP08',
    bnccSkill: 'Relacionar elementos sonoros (sílabas) com sua representação escrita',
    contextCity: 'Cuiabá',
    prompt: 'Quantas sílabas (pedacinhos) tem a palavra "CUIABÁ" quando batemos palmas ao falar?',
    options: ['2 sílabas', '3 sílabas', '4 sílabas', '5 sílabas'],
    correctIndex: 1,
    hint: 'Fale devagar: CUI - A - BÁ.',
    explanation: 'A palavra CUI-A-BÁ tem 3 sílabas.',
  },
  // 1º ANO — ORTOGRAFIA E GRAMÁTICA (PORTAIS)
  {
    id: 'g1_og_1',
    grade: 1,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF01LP07',
    bnccSkill: 'Identificar fonemas e sua representação por letras em palavras cotidianas',
    prompt: 'Para abrir o Portal de Natal, complete corretamente o nome do meio de transporte mágico: "TRE___Ó".',
    options: ['N', 'M', 'L', 'R'],
    correctIndex: 0,
    hint: 'O som da segunda sílaba é "NÓ", como em "NOEL".',
    explanation: 'A palavra correta é TRENÓ, escrita com a letra N.',
  },
  {
    id: 'g1_og_2',
    grade: 1,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF01LP09',
    bnccSkill: 'Comparar palavras identificando semelhanças e diferenças entre sons iniciais e mediais',
    prompt: 'Qual palavra está escrita corretamente para nomear a ave colorida de Mato Grosso?',
    options: ['ARARA', 'ALALA', 'ARALA', 'ATARA'],
    correctIndex: 0,
    hint: 'Ela repete a sílaba "RA" duas vezes: A-RA-RA.',
    explanation: 'ARARA é escrita com dois Rs simples entre vogais: A-RA-RA.',
  },
  {
    id: 'g1_og_3',
    grade: 1,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF01LP12',
    bnccSkill: 'Reconhecer a separação das palavras na escrita por espaços em branco',
    prompt: 'Escolha a frase escrita corretamente com espaços entre as palavras para liberar a passagem:',
    options: ['FELIZ NATAL MATO GROSSO', 'FELIZNATAL MATOGROSSO', 'FELIZ NATALMATO GROSSO', 'FELIZNATALMATOGROSSO'],
    correctIndex: 0,
    hint: 'Cada palavra precisa de um espaço em branco separando-a da próxima.',
    explanation: 'São 4 palavras separadas por espaços: FELIZ · NATAL · MATO · GROSSO.',
  },
  // 1º ANO — MATEMÁTICA
  {
    id: 'g1_ma_1',
    grade: 1,
    subject: 'matematica',
    bnccCode: 'EF01MA08',
    bnccSkill: 'Resolver problemas de adição e subtração com números de até dois algarismos',
    contextCity: 'Itaúba',
    prompt: 'No trenó havia 6 presentes vermelhos e Papai Noel colocou mais 5 presentes dourados. Quantos presentes há agora?',
    options: ['10 presentes', '11 presentes', '12 presentes', '9 presentes'],
    correctIndex: 1,
    hint: 'Conte a partir do 6: 7, 8, 9, 10, 11!',
    explanation: '6 + 5 = 11 presentes no trenó.',
  },
  {
    id: 'g1_ma_2',
    grade: 1,
    subject: 'matematica',
    bnccCode: 'EF01MA06',
    bnccSkill: 'Construir fatos básicos da adição e utilizá-los em procedimentos de cálculo',
    contextCity: 'Nobres',
    prompt: 'Na Lagoa das Araras, 9 araras estavam na árvore e 3 voaram para ver o trenó. Quantas araras ficaram na árvore?',
    options: ['5 araras', '6 araras', '7 araras', '12 araras'],
    correctIndex: 1,
    hint: 'Tire 3 do número 9: 9 - 3.',
    explanation: '9 - 3 = 6 araras permaneceram na árvore.',
  },
  {
    id: 'g1_ma_3',
    grade: 1,
    subject: 'matematica',
    bnccCode: 'EF01MA09',
    bnccSkill: 'Organizar e ordenar objetos familiares ou representações por padrões e sequências',
    contextCity: 'Chapada dos Guimarães',
    prompt: 'As luzes de Natal da casa piscam na sequência: 2, 4, 6, 8, ___. Qual número vem a seguir?',
    options: ['9', '10', '11', '12'],
    correctIndex: 1,
    hint: 'Estamos pulando de 2 em 2!',
    explanation: 'Somando 2 ao número 8, chegamos ao número 10.',
  },

  // =========================================================================
  // 2º ANO — LÍNGUA PORTUGUESA
  // =========================================================================
  {
    id: 'g2_lp_1',
    grade: 2,
    subject: 'portugues',
    bnccCode: 'EF02LP12',
    bnccSkill: 'Ler e compreender com certa autonomia cantigas, cartas e bilhetes',
    contextCity: 'Sinop',
    prompt: 'Bilhete de Lucas: "Papai Noel, deixei biscoitos na janela da sala. Obrigado!" Onde estão os biscoitos?',
    options: ['Na cozinha', 'Na janela da sala', 'No quintal', 'Embaixo da árvore'],
    correctIndex: 1,
    hint: 'Releia a primeira frase do bilhete de Lucas.',
    explanation: 'O bilhete informa claramente que os biscoitos foram deixados na janela da sala.',
  },
  {
    id: 'g2_lp_2',
    grade: 2,
    subject: 'portugues',
    bnccCode: 'EF02LP10',
    bnccSkill: 'Identificar sinônimos de palavras de texto lido e determinar diferenças de sentido',
    contextCity: 'Sorriso',
    prompt: 'Na frase "O trenó voador é muito VELOZ nos céus de Mato Grosso", qual palavra tem o mesmo sentido de VELOZ?',
    options: ['Lento', 'Rápido', 'Pesado', 'Pequeno'],
    correctIndex: 1,
    hint: 'Sinônimo é uma palavra com significado parecido.',
    explanation: '"Rápido" é sinônimo de "veloz".',
  },
  {
    id: 'g2_lp_3',
    grade: 2,
    subject: 'portugues',
    bnccCode: 'EF02LP09',
    bnccSkill: 'Usar adequadamente ponto final, ponto de interrogação e ponto de exclamação',
    contextCity: 'Cuiabá',
    prompt: 'Qual sinal de pontuação completa corretamente a pergunta: "Quantos presentes faltam para Cuiabá___"',
    options: ['?', '.', ',', '!'],
    correctIndex: 0,
    hint: 'Quando fazemos uma pergunta, usamos o ponto de interrogação.',
    explanation: 'O ponto de interrogação (?) é usado no final de frases interrogativas (perguntas).',
  },
  // 2º ANO — ORTOGRAFIA E GRAMÁTICA (PORTAIS)
  {
    id: 'g2_og_1',
    grade: 2,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF02LP04',
    bnccSkill: 'Ler e escrever corretamente palavras com sílabas CV, V, CVC, CCV e nasalização',
    prompt: 'Desbloqueie o portal! Antes das letras P e B usamos M. Qual palavra está escrita corretamente?',
    options: ['CAIMPO', 'TROMPETE', 'BONBOM', 'CANPANHA'],
    correctIndex: 1,
    hint: 'Observe qual palavra usa M antes de P ou B sem erros.',
    explanation: 'TROMPETE usa corretamente M antes de P (diferente de "bonbom" ou "canpanha").',
  },
  {
    id: 'g2_og_2',
    grade: 2,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF02LP02',
    bnccSkill: 'Segmentar palavras em sílabas e remover/substituir sílabas',
    prompt: 'Qual é a separação de sílabas correta da cidade mato-grossense "SORRISO"?',
    options: ['SO-RRI-SO', 'SOR-RI-SO', 'SORR-I-SO', 'SO-R-RI-SO'],
    correctIndex: 1,
    hint: 'As letras RR nunca ficam juntas na mesma sílaba!',
    explanation: 'No dígrafo RR, uma letra fica em cada sílaba: SOR-RI-SO.',
  },
  {
    id: 'g2_og_3',
    grade: 2,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF02LP03',
    bnccSkill: 'Ler e escrever palavras com correspondências regulares diretas e contextuais (R/RR, S/SS)',
    prompt: 'Complete corretamente o nome do doce de Natal: "PA___OCA" (com som de S).',
    options: ['Ç', 'Z', 'S', 'X'],
    correctIndex: 0,
    hint: 'Usamos cedilha (Ç) antes de A, O e U para dar som de S.',
    explanation: 'A grafia correta é PAÇOCA, com Ç antes do O.',
  },
  // 2º ANO — MATEMÁTICA
  {
    id: 'g2_ma_1',
    grade: 2,
    subject: 'matematica',
    bnccCode: 'EF02MA05',
    bnccSkill: 'Construir fatos básicos da adição e subtração e utilizá-los no cálculo mental',
    contextCity: 'Itaúba',
    prompt: 'Em Itaúba havia 24 casas para visitar. Papai Noel já entregou presentes em 10 casas. Quantas faltam?',
    options: ['12 casas', '14 casas', '16 casas', '34 casas'],
    correctIndex: 1,
    hint: 'Subtrair 10 de 24 reduz apenas uma dezena.',
    explanation: '24 - 10 = 14 casas restantes.',
  },
  {
    id: 'g2_ma_2',
    grade: 2,
    subject: 'matematica',
    bnccCode: 'EF02MA08',
    bnccSkill: 'Resolver e elaborar problemas envolvendo dobro, metade, triplo e terça parte',
    contextCity: 'Sinop',
    prompt: 'A rena Estrela carregou 8 pacotes e a rena Cometa carregou o DOBRO. Quantos pacotes Cometa carregou?',
    options: ['10 pacotes', '14 pacotes', '16 pacotes', '18 pacotes'],
    correctIndex: 2,
    hint: 'O dobro de um número é ele somado com ele mesmo: 8 + 8.',
    explanation: 'O dobro de 8 é 8 + 8 = 16 pacotes.',
  },
  {
    id: 'g2_ma_3',
    grade: 2,
    subject: 'matematica',
    bnccCode: 'EF02MA04',
    bnccSkill: 'Compor e decompor números naturais de até três ordens',
    contextCity: 'Nobres',
    prompt: 'O placar do trenó mostra 1 centena, 3 dezenas e 5 unidades de estrelas. Que número é esse?',
    options: ['135', '153', '315', '351'],
    correctIndex: 0,
    hint: '100 + 30 + 5.',
    explanation: '1 centena (100) + 3 dezenas (30) + 5 unidades (5) = 135.',
  },

  // =========================================================================
  // 3º ANO — LÍNGUA PORTUGUESA
  // =========================================================================
  {
    id: 'g3_lp_1',
    grade: 3,
    subject: 'portugues',
    bnccCode: 'EF03LP11',
    bnccSkill: 'Ler e compreender textos injuntivos e informativos considerando a situação comunicativa',
    contextCity: 'Chapada dos Guimarães',
    prompt: 'Placa do Mirante: "Mantenha a trilha limpa e não alimente os animais silvestres." Qual é o objetivo dessa placa?',
    options: ['Contar uma história de Natal', 'Orientar os visitantes a proteger a natureza', 'Vender ingressos da cachoeira', 'Ensinar uma receita regional'],
    correctIndex: 1,
    hint: 'Observe os verbos "mantenha" e "não alimente": eles dão orientações.',
    explanation: 'A placa é um texto instrutivo que orienta cuidados ambientais na Chapada dos Guimarães.',
  },
  {
    id: 'g3_lp_2',
    grade: 3,
    subject: 'portugues',
    bnccCode: 'EF03LP08',
    bnccSkill: 'Identificar e diferenciar, em textos, substantivos e verbos e suas funções na oração',
    contextCity: 'Sinop',
    prompt: 'Na frase "O trenó sobrevoou a catedral iluminada", qual palavra é um VERBO (indica ação)?',
    options: ['trenó', 'sobrevoou', 'catedral', 'iluminada'],
    correctIndex: 1,
    hint: 'Qual palavra mostra o que o trenó fez?',
    explanation: '"Sobrevoou" é verbo (do verbo sobrevoar), indicando a ação realizada no passado.',
  },
  {
    id: 'g3_lp_3',
    grade: 3,
    subject: 'portugues',
    bnccCode: 'EF03LP09',
    bnccSkill: 'Identificar, em textos, adjetivos e sua função de atribuição de propriedades aos substantivos',
    contextCity: 'Nobres',
    prompt: 'Na expressão "águas cristalinas de Nobres", a palavra "cristalinas" funciona como:',
    options: ['Adjetivo, pois dá uma característica às águas', 'Verbo, pois indica uma ação', 'Substantivo próprio de cidade', 'Pronome pessoal'],
    correctIndex: 0,
    hint: 'Ela responde à pergunta: como são as águas?',
    explanation: '"Cristalinas" é um adjetivo que caracteriza o substantivo "águas".',
  },
  // 3º ANO — ORTOGRAFIA E GRAMÁTICA (PORTAIS)
  {
    id: 'g3_og_1',
    grade: 3,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF03LP06',
    bnccSkill: 'Identificar a sílaba tônica em palavras, classificando-as em oxítonas, paroxítonas e proparoxítonas',
    prompt: 'Portal da Rota! Qual é a sílaba tônica (mais forte) da palavra "CUIABÁ"?',
    options: ['CUI', 'A', 'BÁ', 'Todas têm a mesma força'],
    correctIndex: 2,
    hint: 'O acento agudo indica a sílaba mais forte!',
    explanation: 'A sílaba tônica é "BÁ", por isso "Cuiabá" é uma palavra oxítona.',
  },
  {
    id: 'g3_og_2',
    grade: 3,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF03LP01',
    bnccSkill: 'Ler e escrever palavras com correspondências regulares contextuais entre grafemas e fonemas',
    prompt: 'Para destravar o atalho natalino, escolha a alternativa em que TODAS as palavras estão escritas corretamente:',
    options: ['Pássaro, presente, estrela', 'Pásaro, prezente, estrela', 'Pássaro, prezente, ixtrela', 'Pásaro, presente, eztrela'],
    correctIndex: 0,
    hint: 'Lembre-se: SS entre vogais tem som forte de S; um S entre vogais tem som de Z.',
    explanation: '"Pássaro" (com SS), "presente" (com S entre vogais com som de Z) e "estrela" estão todas corretas.',
  },
  {
    id: 'g3_og_3',
    grade: 3,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF03LP02',
    bnccSkill: 'Ler e escrever corretamente palavras com sílabas CV, V, CVC, CCV, VC, VV, CVV',
    prompt: 'Qual opção completa corretamente a frase: "As crianças mato-grossenses ___ muito felizes com o Natal."',
    options: ['estão', 'está', 'estou', 'estamos'],
    correctIndex: 0,
    hint: '"As crianças" está no plural (elas).',
    explanation: 'O verbo concorda com o sujeito plural "As crianças": elas estão.',
  },
  // 3º ANO — MATEMÁTICA
  {
    id: 'g3_ma_1',
    grade: 3,
    subject: 'matematica',
    bnccCode: 'EF03MA07',
    bnccSkill: 'Resolver e elaborar problemas de multiplicação com ideia de adição de parcelas iguais',
    contextCity: 'Sorriso',
    prompt: 'Papai Noel organizou 6 sacos com 8 presentes em cada saco para Sorriso. Quantos presentes ele preparou?',
    options: ['42 presentes', '46 presentes', '48 presentes', '54 presentes'],
    correctIndex: 2,
    hint: 'Calcule 6 × 8.',
    explanation: '6 × 8 = 48 presentes preparados.',
  },
  {
    id: 'g3_ma_2',
    grade: 3,
    subject: 'matematica',
    bnccCode: 'EF03MA08',
    bnccSkill: 'Resolver e elaborar problemas de divisão de um número natural por outro com resto zero',
    contextCity: 'Itaúba',
    prompt: 'Há 36 livros infantis para dividir igualmente entre 4 escolas de Itaúba. Quantos livros cada escola receberá?',
    options: ['8 livros', '9 livros', '10 livros', '7 livros'],
    correctIndex: 1,
    hint: 'Qual número multiplicado por 4 dá 36?',
    explanation: '36 ÷ 4 = 9 livros para cada escola.',
  },
  {
    id: 'g3_ma_3',
    grade: 3,
    subject: 'matematica',
    bnccCode: 'EF03MA24',
    bnccSkill: 'Resolver e elaborar problemas que envolvam a comparação e equivalência de valores monetários',
    contextCity: 'Cuiabá',
    prompt: 'Um enfeite artesanal de Natal custa R$ 18,00. Se você pagar com uma nota de R$ 50,00, quanto receberá de troco?',
    options: ['R$ 22,00', 'R$ 32,00', 'R$ 38,00', 'R$ 28,00'],
    correctIndex: 1,
    hint: 'Faça 50 - 18. De 18 para 20 faltam 2, e de 20 para 50 faltam 30!',
    explanation: '50 - 18 = R$ 32,00 de troco.',
  },

  // =========================================================================
  // 4º ANO — LÍNGUA PORTUGUESA
  // =========================================================================
  {
    id: 'g4_lp_1',
    grade: 4,
    subject: 'portugues',
    bnccCode: 'EF04LP07',
    bnccSkill: 'Identificar em textos e usar na produção textual a concordância entre artigo, substantivo e adjetivo',
    contextCity: 'Chapada dos Guimarães',
    prompt: 'Escolha a frase com concordância nominal correta sobre a serra mato-grossense:',
    options: [
      'Os paredões avermelhados iluminam a serra.',
      'Os paredões avermelhado iluminam a serra.',
      'O paredões avermelhados ilumina a serra.',
      'Os paredão avermelhados iluminam a serra.',
    ],
    correctIndex: 0,
    hint: 'Artigo, substantivo e adjetivo precisam concordar em gênero e número.',
    explanation: '"Os" (plural) + "paredões" (plural) + "avermelhados" (plural) concordam perfeitamente.',
  },
  {
    id: 'g4_lp_2',
    grade: 4,
    subject: 'portugues',
    bnccCode: 'EF04LP05',
    bnccSkill: 'Identificar a função na leitura e usar adequadamente na escrita ponto final, dois-pontos e travessão',
    contextCity: 'Cuiabá',
    prompt: 'No texto: "Papai Noel anunciou aos ajudantes: — Vamos pousar em Cuiabá!", para que serve o travessão (—)?',
    options: [
      'Para indicar o início da fala de um personagem',
      'Para separar itens de uma lista de compras',
      'Para encerrar o texto com uma pergunta',
      'Para indicar uma sílaba mais forte',
    ],
    correctIndex: 0,
    hint: 'Observe o que aparece logo depois dos dois-pontos e do travessão.',
    explanation: 'O travessão (—) introduz a fala direta de um personagem em um diálogo.',
  },
  {
    id: 'g4_lp_3',
    grade: 4,
    subject: 'portugues',
    bnccCode: 'EF04LP06',
    bnccSkill: 'Identificar em textos a concordância entre substantivo ou pronome pessoal e verbo',
    contextCity: 'Sinop',
    prompt: 'Substituindo "Papai Noel e eu" por um pronome pessoal na frase "Papai Noel e eu entregamos presentes", obtemos:',
    options: ['Eles entregamos presentes', 'Nós entregamos presentes', 'Vós entregamos presentes', 'Vocês entregamos presentes'],
    correctIndex: 1,
    hint: 'Quando você se inclui junto com outra pessoa, qual pronome usa?',
    explanation: '"Papai Noel e eu" equivale à 1ª pessoa do plural: "Nós".',
  },
  // 4º ANO — ORTOGRAFIA E GRAMÁTICA (PORTAIS)
  {
    id: 'g4_og_1',
    grade: 4,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF04LP04',
    bnccSkill: 'Usar acento gráfico (agudo ou circunflexo) em paroxítonas e proparoxítonas',
    prompt: 'Portal da Chapada! Todas as proparoxítonas são acentuadas. Qual palavra abaixo é PROPAROXÍTONA?',
    options: ['MÁGICO', 'TRENÓ', 'CUIABÁ', 'NATAL'],
    correctIndex: 0,
    hint: 'Proparoxítona tem a antepenúltima sílaba como a mais forte (MÁ-gi-co).',
    explanation: 'MÁ-gi-co tem a antepenúltima sílaba tônica, sendo proparoxítona e obrigatoriamente acentuada.',
  },
  {
    id: 'g4_og_2',
    grade: 4,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF04LP08',
    bnccSkill: 'Reconhecer e grafar corretamente palavras derivadas com os sufixos -agem, -oso, -eza, -izar',
    prompt: 'Desbloqueie o caminho! Qual palavra derivada de "BELO" está escrita corretamente com o sufixo adequado?',
    options: ['BELESA', 'BELEZA', 'BELIZA', 'BILESA'],
    correctIndex: 1,
    hint: 'Substantivos abstratos derivados de adjetivos (belo, rico, puro) usam -EZA com Z.',
    explanation: '"Beleza" deriva do adjetivo "belo" e escreve-se com -EZA (com Z).',
  },
  {
    id: 'g4_og_3',
    grade: 4,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF04LP01',
    bnccSkill: 'Grafar palavras utilizando regras de correspondência fonema-grafema regulares diretas e contextuais',
    prompt: 'Qual opção completa corretamente: "As renas ___ pelo céu estrelado de Mato Grosso ontem à noite."',
    options: ['voaram', 'voarão', 'voavam-se', 'voara-o'],
    correctIndex: 0,
    hint: 'A terminação -AM indica passado (ontem); -ÃO indica futuro (amanhã).',
    explanation: 'Como a ação aconteceu "ontem à noite" (passado), usa-se "voaram" com M.',
  },
  // 4º ANO — MATEMÁTICA
  {
    id: 'g4_ma_1',
    grade: 4,
    subject: 'matematica',
    bnccCode: 'EF04MA06',
    bnccSkill: 'Resolver e elaborar problemas envolvendo diferentes significados da multiplicação',
    contextCity: 'Sorriso',
    prompt: 'O trenó leva 12 caixas, e cada caixa tem 15 brinquedos para as crianças de Sorriso. Quantos brinquedos há ao todo?',
    options: ['160 brinquedos', '175 brinquedos', '180 brinquedos', '192 brinquedos'],
    correctIndex: 2,
    hint: 'Você pode calcular 10 × 15 = 150 e somar 2 × 15 = 30.',
    explanation: '12 × 15 = (10 × 15) + (2 × 15) = 150 + 30 = 180 brinquedos.',
  },
  {
    id: 'g4_ma_2',
    grade: 4,
    subject: 'matematica',
    bnccCode: 'EF04MA09',
    bnccSkill: 'Reconhecer as frações unitárias mais usuais (1/2, 1/3, 1/4, 1/5, 1/10) como unidades de medida',
    contextCity: 'Nobres',
    prompt: 'Um pacote tem 24 doces típicos. Se 1/4 (um quarto) deles são de caju, quantos doces são de caju?',
    options: ['4 doces', '6 doces', '8 doces', '12 doces'],
    correctIndex: 1,
    hint: 'Para encontrar 1/4 de 24, divida 24 por 4.',
    explanation: '1/4 de 24 é 24 ÷ 4 = 6 doces de caju.',
  },
  {
    id: 'g4_ma_3',
    grade: 4,
    subject: 'matematica',
    bnccCode: 'EF04MA20',
    bnccSkill: 'Medir e estimar comprimentos, massas e capacidades utilizando unidades de medida padronizadas',
    contextCity: 'Itaúba',
    prompt: 'A distância de Itaúba até Sinop é de aproximadamente 100 km, e de Sinop até Sorriso é de 85 km. Quantos quilômetros o trenó percorre de Itaúba a Sorriso?',
    options: ['175 km', '185 km', '195 km', '115 km'],
    correctIndex: 1,
    hint: 'Some os dois trechos da viagem pela BR-163.',
    explanation: '100 km + 85 km = 185 km percorridos.',
  },

  // =========================================================================
  // 5º ANO — LÍNGUA PORTUGUESA
  // =========================================================================
  {
    id: 'g5_lp_1',
    grade: 5,
    subject: 'portugues',
    bnccCode: 'EF05LP07',
    bnccSkill: 'Identificar, em textos, o uso de conjunções e a relação que estabelecem entre partes do texto',
    contextCity: 'Chapada dos Guimarães',
    prompt: 'Na frase "O vento na Chapada estava forte, PORÉM o trenó manteve o equilíbrio", a conjunção "PORÉM" expressa ideia de:',
    options: ['Adição', 'Oposição / contraste', 'Conclusão', 'Tempo'],
    correctIndex: 1,
    hint: 'Você pode trocar "porém" por "mas" ou "contudo".',
    explanation: '"Porém" é uma conjunção adversativa que indica oposição entre o vento forte e o equilíbrio mantido.',
  },
  {
    id: 'g5_lp_2',
    grade: 5,
    subject: 'portugues',
    bnccCode: 'EF05LP15',
    bnccSkill: 'Ler/assistir e compreender notícias e reportagens distinguindo fatos de opiniões',
    contextCity: 'Cuiabá',
    prompt: 'Qual das frases abaixo apresenta um FATO (e não apenas uma opinião pessoal) sobre Cuiabá?',
    options: [
      'Cuiabá foi fundada no ano de 1719 às margens do córrego da Prainha.',
      'O Natal em Cuiabá é o mais bonito de todo o universo.',
      'As luzes douradas são sempre melhores do que as luzes azuis.',
      'Voar de trenó é muito mais divertido do que viajar de carro.',
    ],
    correctIndex: 0,
    hint: 'Um fato pode ser comprovado historicamente; uma opinião expressa gosto ou julgamento.',
    explanation: 'A fundação de Cuiabá em 1719 é um dado histórico comprovável (fato).',
  },
  {
    id: 'g5_lp_3',
    grade: 5,
    subject: 'portugues',
    bnccCode: 'EF05LP05',
    bnccSkill: 'Identificar a expressão de presente, passado e futuro em tempos verbais do modo indicativo',
    contextCity: 'Nobres',
    prompt: 'Na frase "Amanhã as crianças abrirão os presentes entregues pelo trenó", o verbo "abrirão" está no:',
    options: ['Presente do indicativo', 'Pretérito perfeito (passado)', 'Futuro do presente do indicativo', 'Pretérito imperfeito'],
    correctIndex: 2,
    hint: 'A palavra "Amanhã" ajuda a identificar o tempo verbal.',
    explanation: '"Abrirão" (com -ÃO) expressa uma ação que acontecerá no futuro.',
  },
  // 5º ANO — ORTOGRAFIA E GRAMÁTICA (PORTAIS)
  {
    id: 'g5_og_1',
    grade: 5,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF05LP01',
    bnccSkill: 'Grafar palavras utilizando regras de correspondência fonema-grafema e convenções ortográficas',
    prompt: 'Portal de Cuiabá! Escolha a frase que emprega corretamente "MAS" e "MAIS":',
    options: [
      'A rota era longa, MAS conseguimos entregar MAIS presentes.',
      'A rota era longa, MAIS conseguimos entregar MAS presentes.',
      'A rota era longa, MAIS conseguimos entregar MAIS presentes.',
      'A rota era longa, MAS conseguimos entregar MAS presentes.',
    ],
    correctIndex: 0,
    hint: '"MAS" equivale a "porém"; "MAIS" indica quantidade ou intensidade.',
    explanation: '"MAS" indica oposição (= porém) e "MAIS" indica maior quantidade de presentes.',
  },
  {
    id: 'g5_og_2',
    grade: 5,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF05LP06',
    bnccSkill: 'Flexionar adequadamente na escrita e na oralidade os verbos em concordância com pronomes e nomes',
    prompt: 'Para abrir o portal mágico, assinale a frase com concordância verbal correta:',
    options: [
      'Faltam apenas três cidades para chegarmos à capital.',
      'Falta apenas três cidades para chegarmos à capital.',
      'Faltam apenas uma cidade para chegarmos à capital.',
      'Faltamos apenas três cidades para chegarmos à capital.',
    ],
    correctIndex: 0,
    hint: 'O sujeito é "apenas três cidades" (plural).',
    explanation: 'Como "três cidades" está no plural, o verbo deve ir para o plural: "Faltam".',
  },
  {
    id: 'g5_og_3',
    grade: 5,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF05LP03',
    bnccSkill: 'Acentuar corretamente palavras oxítonas, paroxítonas e proparoxítonas',
    prompt: 'Qual grupo contém APENAS palavras corretamente acentuadas segundo a norma ortográfica?',
    options: [
      'Itaúba, Cuiabá, também, lâmpada',
      'Itauba, Cuiabá, tambem, lampada',
      'Itaúba, Cuiaba, também, lampada',
      'Itaúba, Cuiabá, tanbém, lânpada',
    ],
    correctIndex: 0,
    hint: 'Observe o hiato em Itaúba, a oxítona em Cuiabá e também, e a proparoxítona lâmpada.',
    explanation: 'Itaúba (hiato com ú tônico), Cuiabá e também (oxítonas) e lâmpada (proparoxítona) estão todas corretas.',
  },
  // 5º ANO — MATEMÁTICA
  {
    id: 'g5_ma_1',
    grade: 5,
    subject: 'matematica',
    bnccCode: 'EF05MA06',
    bnccSkill: 'Associar as representações 10%, 25%, 50%, 75% e 100% respectivamente à décima parte, quarta parte, metade, três quartos e um inteiro',
    contextCity: 'Cuiabá',
    prompt: 'O trenó precisa entregar 80 presentes em Cuiabá e já concluiu 25% das entregas. Quantos presentes já foram entregues?',
    options: ['16 presentes', '20 presentes', '25 presentes', '40 presentes'],
    correctIndex: 1,
    hint: '25% corresponde à quarta parte (1/4), ou seja, dividir por 4!',
    explanation: '25% de 80 = 80 ÷ 4 = 20 presentes entregues.',
  },
  {
    id: 'g5_ma_2',
    grade: 5,
    subject: 'matematica',
    bnccCode: 'EF05MA08',
    bnccSkill: 'Resolver e elaborar problemas de multiplicação e divisão com números naturais e racionais',
    contextCity: 'Chapada dos Guimarães',
    prompt: 'O percurso completo de Itaúba a Cuiabá tem cerca de 600 km. Se o trenó voa a 150 km por hora, em quantas horas completa a viagem?',
    options: ['3 horas', '4 horas', '5 horas', '6 horas'],
    correctIndex: 1,
    hint: 'Divida a distância total (600 km) pela velocidade (150 km/h).',
    explanation: '600 ÷ 150 = 4 horas de voo.',
  },
  {
    id: 'g5_ma_3',
    grade: 5,
    subject: 'matematica',
    bnccCode: 'EF05MA07',
    bnccSkill: 'Resolver e elaborar problemas de adição e subtração com números racionais em forma decimal',
    contextCity: 'Sinop',
    prompt: 'O saco mágico pesava 14,5 kg. Após entregar um lote de 3,8 kg em Sinop, qual é o novo peso do saco?',
    options: ['10,3 kg', '10,7 kg', '11,3 kg', '11,7 kg'],
    correctIndex: 1,
    hint: 'Alinhe vírgula embaixo de vírgula: 14,5 - 3,8.',
    explanation: '14,5 - 3,8 = 10,7 kg.',
  },

  // =========================================================================
  // EXPANSÃO DO BANCO — 1º ANO (+9 DESAFIOS)
  // =========================================================================
  {
    id: 'g1_lp_4',
    grade: 1,
    subject: 'portugues',
    bnccCode: 'EF01LP05',
    bnccSkill: 'Reconhecer o sistema de escrita alfabética como representação dos sons da fala',
    contextCity: 'Sinop',
    prompt: 'Qual palavra começa com a mesma letra inicial da cidade de "SINOP"?',
    options: ['SINO', 'GATO', 'BOLA', 'LUA'],
    correctIndex: 0,
    hint: 'A cidade SINOP começa com a letra S.',
    explanation: 'SINO e SINOP começam com a letra S.',
  },
  {
    id: 'g1_lp_5',
    grade: 1,
    subject: 'portugues',
    bnccCode: 'EF01LP16',
    bnccSkill: 'Ler e compreender quadras, parlendas e bilhetes com rimas e ritmo',
    contextCity: 'Nobres',
    prompt: 'Qual palavra rima com "ESTRELA" na música de Natal das crianças de Nobres?',
    options: ['JANELA', 'TRENÓ', 'NEVE', 'RENA'],
    correctIndex: 0,
    hint: 'Ouça o final das palavras: ES-TRE-LA e JA-NE-LA.',
    explanation: 'ESTRELA e JANELA rimam porque terminam com o som "-ELA".',
  },
  {
    id: 'g1_lp_6',
    grade: 1,
    subject: 'portugues',
    bnccCode: 'EF01LP08',
    bnccSkill: 'Relacionar elementos sonoros (sílabas) com sua representação escrita',
    contextCity: 'Itaúba',
    prompt: 'Quantas sílabas tem a palavra "NATAL"?',
    options: ['2 sílabas', '1 sílaba', '3 sílabas', '4 sílabas'],
    correctIndex: 0,
    hint: 'Bata palmas ao falar devagar: NA - TAL.',
    explanation: 'A palavra NA-TAL possui 2 sílabas.',
  },
  {
    id: 'g1_og_4',
    grade: 1,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF01LP07',
    bnccSkill: 'Identificar fonemas e sua representação por letras em palavras cotidianas',
    prompt: 'Qual vogal completa corretamente o nome do animal que puxa o trenó: "R___NA"?',
    options: ['E', 'I', 'O', 'U'],
    correctIndex: 0,
    hint: 'A primeira sílaba tem o som "RE".',
    explanation: 'A palavra correta é RENA, escrita com a vogal E.',
  },
  {
    id: 'g1_og_5',
    grade: 1,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF01LP09',
    bnccSkill: 'Comparar palavras identificando semelhanças e diferenças entre sons iniciais e mediais',
    prompt: 'Qual palavra está escrita corretamente para o objeto que ilumina a árvore de Natal?',
    options: ['LUZ', 'LUS', 'NUZ', 'RUZ'],
    correctIndex: 0,
    hint: 'Termina com a letra Z, como em "FELIZ".',
    explanation: 'A escrita correta é LUZ, com L no início e Z no final.',
  },
  {
    id: 'g1_og_6',
    grade: 1,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF01LP12',
    bnccSkill: 'Reconhecer a separação das palavras na escrita por espaços em branco',
    prompt: 'Para abrir o portal, escolha o nome escrito com separação correta:',
    options: ['PAPAI NOEL', 'PAPAINOEL', 'PA PAINOEL', 'PAPAI NO EL'],
    correctIndex: 0,
    hint: 'São duas palavras: PAPAI e NOEL.',
    explanation: 'PAPAI NOEL é formado por duas palavras separadas por um espaço.',
  },
  {
    id: 'g1_ma_4',
    grade: 1,
    subject: 'matematica',
    bnccCode: 'EF01MA08',
    bnccSkill: 'Resolver problemas de adição e subtração com números de até dois algarismos',
    contextCity: 'Sorriso',
    prompt: 'Havia 7 estrelas brilhando à esquerda e 4 estrelas à direita do trenó. Quantas estrelas há no total?',
    options: ['11 estrelas', '10 estrelas', '12 estrelas', '13 estrelas'],
    correctIndex: 0,
    hint: 'Conte 4 números depois do 7: 8, 9, 10, 11.',
    explanation: '7 + 4 = 11 estrelas brilhando no céu.',
  },
  {
    id: 'g1_ma_5',
    grade: 1,
    subject: 'matematica',
    bnccCode: 'EF01MA06',
    bnccSkill: 'Construir fatos básicos da adição e utilizá-los em procedimentos de cálculo',
    contextCity: 'Cuiabá',
    prompt: 'Papai Noel tinha 10 gorros e emprestou 4 para seus ajudantes. Com quantos gorros ele ficou?',
    options: ['6 gorros', '5 gorros', '7 gorros', '8 gorros'],
    correctIndex: 0,
    hint: 'Faça 10 menos 4 usando os dedos das mãos.',
    explanation: '10 - 4 = 6 gorros restantes.',
  },
  {
    id: 'g1_ma_6',
    grade: 1,
    subject: 'matematica',
    bnccCode: 'EF01MA02',
    bnccSkill: 'Contar de maneira exata ou aproximada utilizando diferentes estratégias',
    contextCity: 'Sinop',
    prompt: 'Qual número vem logo ANTES do número 15 na contagem das casas de Sinop?',
    options: ['14', '13', '16', '17'],
    correctIndex: 0,
    hint: 'O antecessor é o número que vem imediatamente antes: 13, ___, 15.',
    explanation: 'O número que vem logo antes de 15 é o 14.',
  },

  // =========================================================================
  // EXPANSÃO DO BANCO — 2º ANO (+9 DESAFIOS)
  // =========================================================================
  {
    id: 'g2_lp_4',
    grade: 2,
    subject: 'portugues',
    bnccCode: 'EF02LP10',
    bnccSkill: 'Identificar sinônimos de palavras de texto lido e determinar diferenças de sentido',
    contextCity: 'Itaúba',
    prompt: 'Na frase "As crianças ficaram ALEGRES ao ver o trenó", qual palavra é o contrário (antônimo) de ALEGRES?',
    options: ['Tristes', 'Contentes', 'Animadas', 'Felizes'],
    correctIndex: 0,
    hint: 'Antônimo é a palavra que tem sentido oposto.',
    explanation: '"Tristes" tem sentido contrário a "alegres".',
  },
  {
    id: 'g2_lp_5',
    grade: 2,
    subject: 'portugues',
    bnccCode: 'EF02LP09',
    bnccSkill: 'Usar adequadamente ponto final, ponto de interrogação e ponto de exclamação',
    contextCity: 'Chapada dos Guimarães',
    prompt: 'Qual sinal expressa admiração na frase: "Que cachoeira maravilhosa na Chapada___"',
    options: ['!', '?', ',', ';'],
    correctIndex: 0,
    hint: 'Frases que mostram espanto ou admiração usam ponto de exclamação.',
    explanation: 'O ponto de exclamação (!) indica admiração e entusiasmo.',
  },
  {
    id: 'g2_lp_6',
    grade: 2,
    subject: 'portugues',
    bnccCode: 'EF02LP12',
    bnccSkill: 'Ler e compreender com certa autonomia cantigas, cartas e bilhetes',
    contextCity: 'Cuiabá',
    prompt: 'Cartão de Natal: "Querida vovó, nos vemos na noite de 24 de dezembro em Cuiabá! Beijos, Ana." Quem escreveu o cartão?',
    options: ['Ana', 'Vovó', 'Papai Noel', 'Lucas'],
    correctIndex: 0,
    hint: 'Veja quem assinou o cartão no final.',
    explanation: 'Ana assinou o cartão no final ("Beijos, Ana"), portanto ela é a remetente.',
  },
  {
    id: 'g2_og_4',
    grade: 2,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF02LP04',
    bnccSkill: 'Ler e escrever corretamente palavras com sílabas CV, V, CVC, CCV e nasalização',
    prompt: 'Lembre-se da regra do M antes de P e B! Qual palavra está escrita corretamente?',
    options: ['LÂMPADA', 'LÂNPADA', 'BANBU', 'CONPRAR'],
    correctIndex: 0,
    hint: 'Observe qual palavra usa M antes da letra P.',
    explanation: 'LÂMPADA está correta pois usa M antes de P.',
  },
  {
    id: 'g2_og_5',
    grade: 2,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF02LP03',
    bnccSkill: 'Ler e escrever palavras com correspondências regulares diretas e contextuais (R/RR, S/SS)',
    prompt: 'Complete corretamente o nome do carro puxado por renas que desliza sem rodas: "CA___OÇA" (com som forte de R).',
    options: ['RR', 'R', 'SS', 'L'],
    correctIndex: 0,
    hint: 'Entre duas vogais, o som forte do R precisa de duas letras R.',
    explanation: 'Entre vogais usamos RR para o som forte: CARROÇA.',
  },
  {
    id: 'g2_og_6',
    grade: 2,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF02LP02',
    bnccSkill: 'Segmentar palavras em sílabas e remover/substituir sílabas',
    prompt: 'Qual é a separação de sílabas correta da palavra "PASSARINHO"?',
    options: ['PAS-SA-RI-NHO', 'PA-SSA-RI-NHO', 'PASS-A-RI-NHO', 'PAS-SA-RIN-HO'],
    correctIndex: 0,
    hint: 'As letras SS se separam em sílabas diferentes e NH fica junto!',
    explanation: 'O dígrafo SS se separa (PAS-SA) e NH permanece junto (NHO): PAS-SA-RI-NHO.',
  },
  {
    id: 'g2_ma_4',
    grade: 2,
    subject: 'matematica',
    bnccCode: 'EF02MA08',
    bnccSkill: 'Resolver e elaborar problemas envolvendo dobro, metade, triplo e terça parte',
    contextCity: 'Sorriso',
    prompt: 'Em uma caixa há 18 bombons natalinos. Se dividirmos pela METADE, quantos bombons ficam em cada parte?',
    options: ['9 bombons', '8 bombons', '10 bombons', '6 bombons'],
    correctIndex: 0,
    hint: 'Qual número somado com ele mesmo dá 18?',
    explanation: 'A metade de 18 é 9, pois 9 + 9 = 18.',
  },
  {
    id: 'g2_ma_5',
    grade: 2,
    subject: 'matematica',
    bnccCode: 'EF02MA05',
    bnccSkill: 'Construir fatos básicos da adição e subtração e utilizá-los no cálculo mental',
    contextCity: 'Sinop',
    prompt: 'Na praça de Sinop foram acesas 35 luzes amarelas e 24 luzes vermelhas. Quantas luzes estão acesas ao todo?',
    options: ['59 luzes', '58 luzes', '61 luzes', '49 luzes'],
    correctIndex: 0,
    hint: 'Some as dezenas (30 + 20) e depois as unidades (5 + 4).',
    explanation: '35 + 24 = 59 luzes natalinas.',
  },
  {
    id: 'g2_ma_6',
    grade: 2,
    subject: 'matematica',
    bnccCode: 'EF02MA19',
    bnccSkill: 'Medir a duração de um intervalo de tempo por meio de relógio digital e horas inteiras',
    contextCity: 'Cuiabá',
    prompt: 'O voo do trenó começou às 20 horas e durou 3 horas até Cuiabá. A que horas o trenó chegou?',
    options: ['23 horas', '22 horas', '24 horas', '21 horas'],
    correctIndex: 0,
    hint: 'Conte 3 horas depois das 20h: 21h, 22h, 23h.',
    explanation: '20 + 3 = 23 horas.',
  },

  // =========================================================================
  // EXPANSÃO DO BANCO — 3º ANO (+9 DESAFIOS)
  // =========================================================================
  {
    id: 'g3_lp_4',
    grade: 3,
    subject: 'portugues',
    bnccCode: 'EF03LP08',
    bnccSkill: 'Identificar e diferenciar, em textos, substantivos e verbos e suas funções na oração',
    contextCity: 'Itaúba',
    prompt: 'Na frase "Os moradores decoraram a ponte sobre o Rio Teles Pires", qual palavra é um SUBSTANTIVO PRÓPRIO?',
    options: ['Teles Pires', 'decoraram', 'moradores', 'ponte'],
    correctIndex: 0,
    hint: 'Substantivos próprios dão nome específico a rios, cidades e pessoas e começam com letra maiúscula.',
    explanation: '"Teles Pires" nomeia um rio específico de Mato Grosso, sendo um substantivo próprio.',
  },
  {
    id: 'g3_lp_5',
    grade: 3,
    subject: 'portugues',
    bnccCode: 'EF03LP09',
    bnccSkill: 'Identificar, em textos, adjetivos e sua função de atribuição de propriedades aos substantivos',
    contextCity: 'Sinop',
    prompt: 'Qual palavra dá uma característica (adjetivo) na expressão "ipês dourados da avenida"?',
    options: ['dourados', 'ipês', 'avenida', 'da'],
    correctIndex: 0,
    hint: 'Pergunte: como são os ipês?',
    explanation: '"Dourados" é o adjetivo que caracteriza os ipês.',
  },
  {
    id: 'g3_lp_6',
    grade: 3,
    subject: 'portugues',
    bnccCode: 'EF03LP11',
    bnccSkill: 'Ler e compreender textos injuntivos e informativos considerando a situação comunicativa',
    contextCity: 'Nobres',
    prompt: 'Aviso turístico: "Use colete salva-vidas durante a flutuação nas lagoas de Nobres." Esse texto tem a função de:',
    options: ['Instruir o visitante sobre segurança', 'Narrar uma lenda antiga', 'Anunciar a venda de brinquedos', 'Apresentar uma poesia rimada'],
    correctIndex: 0,
    hint: 'O verbo "Use" indica uma instrução importante.',
    explanation: 'O aviso orienta e instrui os visitantes para garantir segurança durante o passeio.',
  },
  {
    id: 'g3_og_4',
    grade: 3,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF03LP06',
    bnccSkill: 'Identificar a sílaba tônica em palavras, classificando-as em oxítonas, paroxítonas e proparoxítonas',
    prompt: 'Portal de Sinop! Qual é a sílaba tônica da palavra "ÁRVORE"?',
    options: ['ÁR', 'VO', 'RE', 'VO-RE'],
    correctIndex: 0,
    hint: 'O acento agudo marca a sílaba pronunciada com mais força.',
    explanation: 'A sílaba tônica é "ÁR" (antepenúltima), tornando "árvore" uma proparoxítona.',
  },
  {
    id: 'g3_og_5',
    grade: 3,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF03LP01',
    bnccSkill: 'Ler e escrever palavras com correspondências regulares contextuais entre grafemas e fonemas',
    contextCity: 'Itaúba',
    prompt: 'Complete a frase: Desejamos uma boa ___!',
    options: ['VIAGEM', 'VIAJEM', 'VIAGI', 'VEAGEM'],
    correctIndex: 0,
    hint: 'Na expressão "uma boa viagem", a palavra é um substantivo (dá nome ao passeio) e escreve-se com G.',
    explanation:
      'A resposta correta é VIAGEM (com G). Nesse contexto ("uma boa viagem"), a palavra é um substantivo. A forma "viajem" (com J) é forma do verbo viajar.',
  },
  {
    id: 'g3_og_6',
    grade: 3,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF03LP02',
    bnccSkill: 'Ler e escrever corretamente palavras com sílabas CV, V, CVC, CCV, VC, VV, CVV',
    prompt: 'Escolha a frase com o plural escrito corretamente para destravar o caminho:',
    options: ['Os balões coloridos subiram no céu.', 'Os balãos coloridos subiram no céu.', 'Os balão coloridos subiram no céu.', 'Os balães coloridos subiram no céu.'],
    correctIndex: 0,
    hint: 'Qual é o plural de "balão"?',
    explanation: 'O plural correto de "balão" é "balões".',
  },
  {
    id: 'g3_ma_4',
    grade: 3,
    subject: 'matematica',
    bnccCode: 'EF03MA07',
    bnccSkill: 'Resolver e elaborar problemas de multiplicação com ideia de adição de parcelas iguais',
    contextCity: 'Chapada dos Guimarães',
    prompt: 'Cada rena do trenó come 7 cenouras antes da viagem. Se há 8 renas no estábulo, quantas cenouras são necessárias?',
    options: ['56 cenouras', '48 cenouras', '54 cenouras', '63 cenouras'],
    correctIndex: 0,
    hint: 'Multiplique 7 × 8.',
    explanation: '7 × 8 = 56 cenouras.',
  },
  {
    id: 'g3_ma_5',
    grade: 3,
    subject: 'matematica',
    bnccCode: 'EF03MA08',
    bnccSkill: 'Resolver e elaborar problemas de divisão de um número natural por outro com resto zero',
    contextCity: 'Nobres',
    prompt: 'Papai Noel vai distribuir 45 adesivos natalinos igualmente entre 5 turmas de Nobres. Quantos adesivos cada turma ganha?',
    options: ['9 adesivos', '8 adesivos', '7 adesivos', '10 adesivos'],
    correctIndex: 0,
    hint: 'Qual número multiplicado por 5 resulta em 45?',
    explanation: '45 ÷ 5 = 9 adesivos para cada turma.',
  },
  {
    id: 'g3_ma_6',
    grade: 3,
    subject: 'matematica',
    bnccCode: 'EF03MA21',
    bnccSkill: 'Comparar visualmente ou por superposição áreas e perímetros de figuras planas',
    contextCity: 'Sorriso',
    prompt: 'Uma praça quadrada iluminada para o Natal tem lados medindo 12 metros cada. Qual é o perímetro (contorno total) da praça?',
    options: ['48 metros', '24 metros', '36 metros', '60 metros'],
    correctIndex: 0,
    hint: 'Um quadrado tem 4 lados iguais: some 12 + 12 + 12 + 12.',
    explanation: '4 × 12 = 48 metros de perímetro.',
  },

  // =========================================================================
  // EXPANSÃO DO BANCO — 4º ANO (+9 DESAFIOS)
  // =========================================================================
  {
    id: 'g4_lp_4',
    grade: 4,
    subject: 'portugues',
    bnccCode: 'EF04LP07',
    bnccSkill: 'Identificar em textos e usar na produção textual a concordância entre artigo, substantivo e adjetivo',
    contextCity: 'Nobres',
    prompt: 'Assinale a alternativa em que a concordância nominal está totalmente correta:',
    options: [
      'As araras coloridas sobrevoam as lagoas cristalinas.',
      'As araras colorido sobrevoam as lagoas cristalinas.',
      'A araras coloridas sobrevoam as lagoa cristalinas.',
      'As arara coloridas sobrevoam a lagoas cristalina.',
    ],
    correctIndex: 0,
    hint: 'Verifique se artigos, substantivos e adjetivos concordam em feminino e plural.',
    explanation: '"As araras coloridas" e "as lagoas cristalinas" apresentam concordância nominal perfeita.',
  },
  {
    id: 'g4_lp_5',
    grade: 4,
    subject: 'portugues',
    bnccCode: 'EF04LP06',
    bnccSkill: 'Identificar em textos a concordância entre substantivo ou pronome pessoal e verbo',
    contextCity: 'Sorriso',
    prompt: 'Na frase "Os agricultores iluminaram os silos. ELES prepararam uma festa linda", a palavra "ELES" refere-se a:',
    options: ['Os agricultores', 'Os silos', 'A festa linda', 'O trenó'],
    correctIndex: 0,
    hint: 'Quem preparou a festa linda na frase anterior?',
    explanation: 'O pronome "eles" retoma "os agricultores", evitando repetir a palavra no texto.',
  },
  {
    id: 'g4_lp_6',
    grade: 4,
    subject: 'portugues',
    bnccCode: 'EF04LP05',
    bnccSkill: 'Identificar a função na leitura e usar adequadamente na escrita ponto final, dois-pontos e travessão',
    contextCity: 'Cuiabá',
    prompt: 'Em "Levamos três itens no trenó: presentes, mapa e lanterna.", os dois-pontos (:) foram usados para:',
    options: [
      'Introduzir uma enumeração (lista de itens)',
      'Indicar o final de uma pergunta',
      'Mostrar surpresa ou susto',
      'Separar duas sílabas da mesma palavra',
    ],
    correctIndex: 0,
    hint: 'Observe o que aparece logo depois dos dois-pontos.',
    explanation: 'Os dois-pontos anunciam a lista dos três itens levados no trenó.',
  },
  {
    id: 'g4_og_4',
    grade: 4,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF04LP04',
    bnccSkill: 'Usar acento gráfico (agudo ou circunflexo) em paroxítonas e proparoxítonas',
    prompt: 'Qual das palavras abaixo recebe acento circunflexo (^) corretamente por ser oxítona terminada em O?',
    options: ['TRENÓ', 'AVÔ', 'CIPÓ', 'CUIABÁ'],
    correctIndex: 1,
    hint: 'O acento circunflexo (^) marca som fechado, como em "vovô" e "avô".',
    explanation: '"AVÔ" leva acento circunflexo por ter vogal tônica fechada no final (oxítona).',
  },
  {
    id: 'g4_og_5',
    grade: 4,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF04LP08',
    bnccSkill: 'Reconhecer e grafar corretamente palavras derivadas com os sufixos -agem, -oso, -eza, -izar',
    prompt: 'Desbloqueie o portal! Qual adjetivo derivado de "CARINHO" está escrito corretamente?',
    options: ['CARINHOSO', 'CARINHOZO', 'CARINOSO', 'CARINHUZO'],
    correctIndex: 0,
    hint: 'Adjetivos formados com o sufixo -OSO / -OSA sempre usam a letra S.',
    explanation: 'O sufixo -OSO (como em carinhoso, bondoso, saboroso) é sempre grafado com S.',
  },
  {
    id: 'g4_og_6',
    grade: 4,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF04LP01',
    bnccSkill: 'Grafar palavras utilizando regras de correspondência fonema-grafema regulares diretas e contextuais',
    prompt: 'Complete corretamente pensando no tempo FUTURO: "Amanhã as crianças de Cuiabá ___ os presentes."',
    options: ['abrirão', 'abriram', 'abriam', 'abriu'],
    correctIndex: 0,
    hint: 'Ações que ainda vão acontecer (amanhã) terminam em -ÃO.',
    explanation: 'Para o futuro usamos -ÃO: "abrirão".',
  },
  {
    id: 'g4_ma_4',
    grade: 4,
    subject: 'matematica',
    bnccCode: 'EF04MA09',
    bnccSkill: 'Reconhecer as frações unitárias mais usuais (1/2, 1/3, 1/4, 1/5, 1/10) como unidades de medida',
    contextCity: 'Sinop',
    prompt: 'Uma árvore de Natal tem 30 enfeites e 1/3 (um terço) deles são estrelas douradas. Quantas estrelas há na árvore?',
    options: ['10 estrelas', '6 estrelas', '15 estrelas', '12 estrelas'],
    correctIndex: 0,
    hint: 'Para calcular 1/3 de 30, divida 30 por 3.',
    explanation: '30 ÷ 3 = 10 estrelas douradas.',
  },
  {
    id: 'g4_ma_5',
    grade: 4,
    subject: 'matematica',
    bnccCode: 'EF04MA06',
    bnccSkill: 'Resolver e elaborar problemas envolvendo diferentes significados da multiplicação',
    contextCity: 'Cuiabá',
    prompt: 'Na festa de Cuiabá há 14 fileiras com 20 cadeiras em cada fileira. Quantas cadeiras há no total?',
    options: ['280 cadeiras', '240 cadeiras', '260 cadeiras', '300 cadeiras'],
    correctIndex: 0,
    hint: 'Multiplique 14 × 2 = 28 e acrescente o zero do 20!',
    explanation: '14 × 20 = 280 cadeiras.',
  },
  {
    id: 'g4_ma_6',
    grade: 4,
    subject: 'matematica',
    bnccCode: 'EF04MA20',
    bnccSkill: 'Medir e estimar comprimentos, massas e capacidades utilizando unidades de medida padronizadas',
    contextCity: 'Chapada dos Guimarães',
    prompt: 'A Cachoeira Véu de Noiva tem 86 metros de altura. Se o trenó voa 24 metros acima do topo dela, a que altura do chão está o trenó?',
    options: ['110 metros', '100 metros', '106 metros', '112 metros'],
    correctIndex: 0,
    hint: 'Some 86 + 24.',
    explanation: '86 + 24 = 110 metros de altura.',
  },

  // =========================================================================
  // EXPANSÃO DO BANCO — 5º ANO (+9 DESAFIOS)
  // =========================================================================
  {
    id: 'g5_lp_4',
    grade: 5,
    subject: 'portugues',
    bnccCode: 'EF05LP07',
    bnccSkill: 'Identificar, em textos, o uso de conjunções e a relação que estabelecem entre partes do texto',
    contextCity: 'Itaúba',
    prompt: 'Em "O trenó acelerou PORQUE precisava chegar antes da meia-noite", a conjunção "PORQUE" expressa:',
    options: ['Causa / explicação', 'Oposição', 'Alternância', 'Tempo futuro'],
    correctIndex: 0,
    hint: 'Ela responde à pergunta: por qual motivo o trenó acelerou?',
    explanation: '"Porque" introduz o motivo ou causa de o trenó ter acelerado.',
  },
  {
    id: 'g5_lp_5',
    grade: 5,
    subject: 'portugues',
    bnccCode: 'EF05LP15',
    bnccSkill: 'Ler/assistir e compreender notícias e reportagens distinguindo fatos de opiniões',
    contextCity: 'Chapada dos Guimarães',
    prompt: 'Qual frase expressa uma OPINIÃO (e não um fato comprovável)?',
    options: [
      'A vista da Chapada dos Guimarães é a paisagem mais emocionante do Brasil.',
      'A Chapada dos Guimarães está localizada no estado de Mato Grosso.',
      'A BR-163 liga cidades do norte mato-grossense à região centro-sul.',
      'O Rio Cuiabá atravessa a capital do estado.',
    ],
    correctIndex: 0,
    hint: 'Palavras como "mais emocionante" revelam um ponto de vista pessoal.',
    explanation: 'Dizer que uma paisagem é "a mais emocionante" expressa julgamento pessoal (opinião).',
  },
  {
    id: 'g5_lp_6',
    grade: 5,
    subject: 'portugues',
    bnccCode: 'EF05LP05',
    bnccSkill: 'Identificar a expressão de presente, passado e futuro em tempos verbais do modo indicativo',
    contextCity: 'Sinop',
    prompt: 'Na frase "Todos os anos, os sinopenses iluminam as avenidas em dezembro", o verbo "iluminam" está no:',
    options: ['Presente do indicativo', 'Pretérito perfeito', 'Futuro do presente', 'Futuro do pretérito'],
    correctIndex: 0,
    hint: '"Todos os anos" indica uma ação habitual no presente.',
    explanation: '"Iluminam" está no presente do indicativo, expressando um costume que se repete.',
  },
  {
    id: 'g5_og_4',
    grade: 5,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF05LP01',
    bnccSkill: 'Grafar palavras utilizando regras de correspondência fonema-grafema e convenções ortográficas',
    prompt: 'Portal de Ortografia! Qual frase emprega corretamente "MAL" e "MAU"?',
    options: [
      'O tempo não estava MAU, por isso ninguém passou MAL no voo.',
      'O tempo não estava MAL, por isso ninguém passou MAU no voo.',
      'O tempo não estava MAU, por isso ninguém passou MAU no voo.',
      'O tempo não estava MAL, por isso ninguém passou MAL no voo.',
    ],
    correctIndex: 0,
    hint: 'Troque pelo contrário: BOM → MAU; BEM → MAL.',
    explanation: '"Tempo bom" → "tempo mau"; "passou bem" → "passou mal".',
  },
  {
    id: 'g5_og_5',
    grade: 5,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF05LP06',
    bnccSkill: 'Flexionar adequadamente na escrita e na oralidade os verbos em concordância com pronomes e nomes',
    prompt: 'Para destravar o atalho, escolha a frase com concordância verbal correta:',
    options: [
      'Papai Noel e seu ajudante entregaram todos os presentes a tempo.',
      'Papai Noel e seu ajudante entregou todos os presentes a tempo.',
      'Papai Noel e seu ajudante entregamos todos os presentes a tempo.',
      'Papai Noel e seu ajudante entrega todos os presentes a tempo.',
    ],
    correctIndex: 0,
    hint: 'O sujeito composto "Papai Noel e seu ajudante" equivale a "eles" (plural).',
    explanation: 'Com sujeito composto na 3ª pessoa ("eles"), o verbo vai para o plural: "entregaram".',
  },
  {
    id: 'g5_og_6',
    grade: 5,
    subject: 'ortografia_gramatica',
    bnccCode: 'EF05LP03',
    bnccSkill: 'Acentuar corretamente palavras oxítonas, paroxítonas e proparoxítonas',
    prompt: 'Qual palavra abaixo é acentuada pela mesma regra de "MÁGICO" (proparoxítona)?',
    options: ['HISTÓRICO', 'PARABÉNS', 'FÁCIL', 'TRENÓ'],
    correctIndex: 0,
    hint: 'Separe as sílabas e veja qual tem a antepenúltima sílaba tônica.',
    explanation: 'HIS-TÓ-RI-CO tem a antepenúltima sílaba tônica, assim como MÁ-GI-CO (ambas proparoxítonas).',
  },
  {
    id: 'g5_ma_4',
    grade: 5,
    subject: 'matematica',
    bnccCode: 'EF05MA06',
    bnccSkill: 'Associar as representações 10%, 25%, 50%, 75% e 100% respectivamente à décima parte, quarta parte, metade, três quartos e um inteiro',
    contextCity: 'Sorriso',
    prompt: 'De 120 presentes destinados a Sorriso, 50% são livros de histórias. Quantos livros serão entregues?',
    options: ['60 livros', '30 livros', '40 livros', '90 livros'],
    correctIndex: 0,
    hint: '50% equivale exatamente à metade!',
    explanation: '50% de 120 = 120 ÷ 2 = 60 livros.',
  },
  {
    id: 'g5_ma_5',
    grade: 5,
    subject: 'matematica',
    bnccCode: 'EF05MA07',
    bnccSkill: 'Resolver e elaborar problemas de adição e subtração com números racionais em forma decimal',
    contextCity: 'Nobres',
    prompt: 'Um pacote pesa 2,75 kg e outro pesa 1,50 kg. Qual é o peso total dos dois pacotes juntos no trenó?',
    options: ['4,25 kg', '4,15 kg', '3,95 kg', '4,35 kg'],
    correctIndex: 0,
    hint: 'Some 2,75 + 1,50 alinhando as vírgulas.',
    explanation: '2,75 + 1,50 = 4,25 kg.',
  },
  {
    id: 'g5_ma_6',
    grade: 5,
    subject: 'matematica',
    bnccCode: 'EF05MA08',
    bnccSkill: 'Resolver e elaborar problemas de multiplicação e divisão com números naturais e racionais',
    contextCity: 'Cuiabá',
    prompt: 'Uma escola de Cuiabá recebeu 216 kits educativos para distribuir igualmente entre 9 salas. Quantos kits cada sala recebeu?',
    options: ['24 kits', '22 kits', '26 kits', '28 kits'],
    correctIndex: 0,
    hint: 'Divida 216 por 9 (dica: 9 × 20 = 180 e sobram 36).',
    explanation: '216 ÷ 9 = 24 kits por sala.',
  },
];

export const BNCC_QUESTIONS: BNCCQuestion[] = [
  ...BASE_BNCC_QUESTIONS,
  ...BNCC_QUESTIONS_EXTRA,
].map(applyQuestionFormat);

/** Fisher-Yates unbiased shuffle */
export function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/** Randomizes answer choices across formats while preserving every answer key */
export function shuffleQuestionOptions(question: BNCCQuestion): BNCCQuestion {
  const indexed = question.options.map((text, idx) => ({
    text,
    isCorrect: idx === question.correctIndex,
  }));
  const shuffled = shuffleArray(indexed);
  const newCorrectIndex = shuffled.findIndex((entry) => entry.isCorrect);

  return {
    ...question,
    options: [
      shuffled[0].text,
      shuffled[1].text,
      shuffled[2].text,
      shuffled[3].text,
    ],
    correctIndex: newCorrectIndex >= 0 ? newCorrectIndex : 0,
    fillBlank: question.fillBlank
      ? {
          ...question.fillBlank,
          bank: shuffleArray(question.fillBlank.bank),
        }
      : undefined,
    imageChoice: question.imageChoice
      ? {
          ...question.imageChoice,
          options: shuffleArray(question.imageChoice.options),
        }
      : undefined,
    classification: question.classification
      ? {
          ...question.classification,
          items: shuffleArray(question.classification.items),
        }
      : undefined,
  };
}

const SEEN_QUESTIONS_STORAGE_KEY = 'natal_mt_seen_questions_v1';

function loadPersistentSeenIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(SEEN_QUESTIONS_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((v): v is string => typeof v === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

function savePersistentSeenIds(ids: Set<string>) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SEEN_QUESTIONS_STORAGE_KEY, JSON.stringify(Array.from(ids)));
  } catch {
    // Ignore storage quota errors
  }
}

// Shared persistent non-repeating deck queues across all missions, Quick Quiz rounds, and reloads
const persistentSeenIds = loadPersistentSeenIds();
const shuffledDecks = new Map<string, BNCCQuestion[]>();
const recentTailByKey = new Map<string, string[]>();

export function pickQuestionForGrade(
  grade: GradeLevel,
  subject: SubjectArea,
  recentlyUsedIds: Set<string>,
): BNCCQuestion {
  const key = `${grade}_${subject}`;
  let deck = shuffledDecks.get(key);

  // Strip any IDs that may have been answered in another mode (e.g. Quick Quiz vs Flight)
  if (deck && deck.length > 0) {
    deck = deck.filter((q) => !persistentSeenIds.has(q.id) && !recentlyUsedIds.has(q.id));
    shuffledDecks.set(key, deck);
  }

  if (!deck || deck.length === 0) {
    const pool = BNCC_QUESTIONS.filter((q) => q.grade === grade && q.subject === subject);
    const unseen = pool.filter((q) => !persistentSeenIds.has(q.id) && !recentlyUsedIds.has(q.id));

    if (unseen.length > 0) {
      deck = shuffleArray(unseen);
    } else {
      // Every single question in this (grade, subject) pool has been played!
      // Start a fresh full cycle while pushing the last 3 played IDs to the back so back-to-back repeats never occur.
      pool.forEach((q) => {
        recentlyUsedIds.delete(q.id);
        persistentSeenIds.delete(q.id);
      });
      const tail = new Set(recentTailByKey.get(key) || []);
      const freshFirst = shuffleArray(pool.filter((q) => !tail.has(q.id)));
      const tailLast = shuffleArray(pool.filter((q) => tail.has(q.id)));
      // Remember deck.pop() draws from the end of the array, so put freshFirst at the end!
      deck = [...tailLast, ...freshFirst];
    }
    shuffledDecks.set(key, deck);
  }

  const selected = deck.pop() || BNCC_QUESTIONS[0];
  recentlyUsedIds.add(selected.id);
  persistentSeenIds.add(selected.id);
  savePersistentSeenIds(persistentSeenIds);

  const prevTail = recentTailByKey.get(key) || [];
  recentTailByKey.set(key, [...prevTail, selected.id].slice(-3));

  return shuffleQuestionOptions(selected);
}

/**
 * Selects an Orthography & Grammar portal question for a given city.
 * For Itaúba's portal, prioritizes the revised "Complete a frase: Desejamos uma boa ___!" (VIAGEM) question.
 */
export function pickPortalQuestionForCity(
  grade: GradeLevel,
  cityId: string,
  recentlyUsedIds: Set<string>,
): BNCCQuestion {
  if (cityId === 'itauba' && !recentlyUsedIds.has('g3_og_5')) {
    const itaubaPortalQ = BNCC_QUESTIONS.find((q) => q.id === 'g3_og_5');
    if (itaubaPortalQ) {
      recentlyUsedIds.add(itaubaPortalQ.id);
      persistentSeenIds.add(itaubaPortalQ.id);
      savePersistentSeenIds(persistentSeenIds);
      return shuffleQuestionOptions({
        ...itaubaPortalQ,
        grade,
      });
    }
  }
  return pickQuestionForGrade(grade, 'ortografia_gramatica', recentlyUsedIds);
}



