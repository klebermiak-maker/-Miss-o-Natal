import type { SubjectArea } from '../types/game';

export interface BnccCompetencyGuide {
  conceptTitle: string;
  conceptExplanation: string;
  quickExample: string;
}

const BNCC_COMPETENCY_MAP: Record<string, BnccCompetencyGuide> = {
  // 1º ANO — PORTUGUÊS & ORTOGRAFIA
  EF01LP05: {
    conceptTitle: 'Sons da Fala e Letras',
    conceptExplanation:
      'Cada som que falamos ao pronunciar uma palavra é representado por letras do alfabeto (vogais A, E, I, O, U e consoantes).',
    quickExample: 'Ex.: "PATO" e "PÉ" começam com o mesmo som e a letra P.',
  },
  EF01LP06: {
    conceptTitle: 'Contando Sílabas na Fala',
    conceptExplanation:
      'Sílabas são os "pedacinhos" sonoros de uma palavra. Bater uma palma para cada som ajuda a contar quantas sílabas ela tem.',
    quickExample: 'Ex.: LUZ (1 sílaba) é mais curta que CA-SA (2 sílabas).',
  },
  EF01LP07: {
    conceptTitle: 'Letra e Som nas Palavras',
    conceptExplanation:
      'Ao falar a palavra devagar, escutamos o som de cada sílaba e descobrimos qual letra completa corretamente a escrita.',
    quickExample: 'Ex.: Em "BO-LA", o som inicial /b/ é escrito com a letra B.',
  },
  EF01LP08: {
    conceptTitle: 'Sílabas na Escrita',
    conceptExplanation:
      'Unindo sílabas formadas por consoantes e vogais, construímos palavras inteiras. Ler cada pedacinho na ordem revela a palavra.',
    quickExample: 'Ex.: BO + LO forma BOLO (2 sílabas).',
  },
  EF01LP09: {
    conceptTitle: 'Comparação de Sons nas Palavras',
    conceptExplanation:
      'Palavras podem ter sons parecidos no início, no meio ou no fim. Prestar atenção a cada sílaba evita trocar letras como L e R.',
    quickExample: 'Ex.: A-RA-RA tem dois Rs suaves entre vogais.',
  },
  EF01LP10: {
    conceptTitle: 'Ordem do Alfabeto',
    conceptExplanation:
      'O alfabeto brasileiro tem 26 letras em uma sequência fixa: A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U, V, W, X, Y, Z.',
    quickExample: 'Ex.: Logo depois de B vem C; logo depois de L vem M.',
  },
  EF01LP12: {
    conceptTitle: 'Espaços entre Palavras',
    conceptExplanation:
      'Na escrita, cada palavra precisa de um espaço em branco antes da próxima para que a frase fique clara e fácil de ler.',
    quickExample: 'Ex.: "BOM DIA" (correto) em vez de "BOMDIA".',
  },
  EF01LP16: {
    conceptTitle: 'Rimas e Leitura de Textos Curtos',
    conceptExplanation:
      'Duas palavras rimam quando terminam com o mesmo som final. Em bilhetes e versos, ler com calma mostra quem enviou e qual é o recado.',
    quickExample: 'Ex.: MÃO rima com CORAÇÃO (ambas terminam em -ÃO).',
  },

  // 1º ANO — MATEMÁTICA
  EF01MA02: {
    conceptTitle: 'Estratégias de Contagem',
    conceptExplanation:
      'Podemos contar objetos um a um ou formando pequenos grupos (de 2 em 2 ou de 5 em 5) para conferir o total sem perder a conta.',
    quickExample: 'Ex.: 5 estrelas + 3 estrelas → conte 6, 7, 8.',
  },
  EF01MA04: {
    conceptTitle: 'Comparando Quantidades',
    conceptExplanation:
      'Na sequência numérica, quanto mais à direita (mais longe do zero) um número está, maior é a quantidade que ele representa.',
    quickExample: 'Ex.: 18 é maior que 12 porque vem depois na contagem.',
  },
  EF01MA06: {
    conceptTitle: 'Fatos Básicos da Adição',
    conceptExplanation:
      'Somar é juntar quantidades. Uma boa estratégia é completar 10 primeiro e depois somar o que restou.',
    quickExample: 'Ex.: 8 + 5 → faça 8 + 2 = 10, depois 10 + 3 = 13.',
  },
  EF01MA08: {
    conceptTitle: 'Adição e Subtração',
    conceptExplanation:
      'Na adição (+), juntamos ou acrescentamos quantidades. Na subtração (-), retiramos uma parte para descobrir quanto sobrou.',
    quickExample: 'Ex.: Juntar: 6 + 4 = 10 · Retirar: 10 - 3 = 7.',
  },
  EF01MA09: {
    conceptTitle: 'Padrões e Sequências',
    conceptExplanation:
      'Em uma sequência numérica, existe uma regra que se repete entre um número e o próximo (como somar sempre +2 ou +5).',
    quickExample: 'Ex.: 1, 3, 5, 7... aumenta de 2 em 2 → o próximo é 9.',
  },
  EF01MA14: {
    conceptTitle: 'Figuras Geométricas Planas',
    conceptExplanation:
      'Cada figura plana tem um formato próprio: o círculo é redondo, o triângulo tem 3 lados e o quadrado/retângulo tem 4 lados.',
    quickExample: 'Ex.: Triângulo = 3 lados · Quadrado = 4 lados iguais.',
  },
  EF01MA17: {
    conceptTitle: 'Tempo e Dias da Semana',
    conceptExplanation:
      'O tempo é organizado em dias, semanas e meses. Uma semana completa sempre possui 7 dias, de domingo a sábado.',
    quickExample: 'Ex.: Dom, Seg, Ter, Qua, Qui, Sex, Sáb = 7 dias.',
  },

  // 2º ANO — PORTUGUÊS & ORTOGRAFIA
  EF02LP01: {
    conceptTitle: 'Letra Maiúscula em Nomes Próprios',
    conceptExplanation:
      'Usamos letra inicial maiúscula no começo das frases e em nomes próprios de pessoas, personagens, cidades, estados e países.',
    quickExample: 'Ex.: "Ana mora em Sinop." (Ana e Sinop com maiúscula).',
  },
  EF02LP02: {
    conceptTitle: 'Separação de Sílabas',
    conceptExplanation:
      'Toda sílaba na língua portuguesa tem pelo menos uma vogal. Pronunciar a palavra pausadamente ajuda a separar cada sílaba.',
    quickExample: 'Ex.: A-LE-GRI-A tem 4 sílabas.',
  },
  EF02LP03: {
    conceptTitle: 'Regras de Ortografia (R/RR, S/SS, M/N, QU)',
    conceptExplanation:
      'Entre vogais, usamos RR ou SS para sons fortes; antes de P e B usamos sempre M; e antes de E e I usamos QU para o som /k/.',
    quickExample: 'Ex.: CARRO (RR), PÁSSARO (SS), CAMPO (M antes de P).',
  },
  EF02LP04: {
    conceptTitle: 'Sílabas Complexas (NH, LH, CH)',
    conceptExplanation:
      'Os dígrafos NH, LH e CH juntam duas letras para formar um único som especial no meio ou no início das palavras.',
    quickExample: 'Ex.: NINHO (NH), FOLHA (LH), CHUVA (CH).',
  },
  EF02LP06: {
    conceptTitle: 'Ordem Alfabética',
    conceptExplanation:
      'Organizar em ordem alfabética é colocar as palavras seguindo a sequência A até Z, comparando a primeira letra de cada palavra.',
    quickExample: 'Ex.: Amigo, Bola, Casa (A → B → C).',
  },
  EF02LP09: {
    conceptTitle: 'Sinais de Pontuação',
    conceptExplanation:
      'O ponto final (.) encerra afirmações, a interrogação (?) indica perguntas e a exclamação (!) mostra emoção, alegria ou surpresa.',
    quickExample: 'Ex.: "Você vem?" (pergunta) · "Que legal!" (admiração).',
  },
  EF02LP10: {
    conceptTitle: 'Sinônimos e Antônimos',
    conceptExplanation:
      'Sinônimos são palavras diferentes com sentido parecido. Antônimos são palavras com significados contrários (opostos).',
    quickExample: 'Ex.: Sinônimos: feliz/alegre · Antônimos: claro/escuro.',
  },
  EF02LP11: {
    conceptTitle: 'Aumentativo e Diminutivo',
    conceptExplanation:
      'Mudamos a terminação da palavra para indicar tamanho ou carinho: diminutivo (-inho/-zinho) para menor e aumentativo (-ão/-zão) para maior.',
    quickExample: 'Ex.: casa → casinha (diminutivo) · casarão (aumentativo).',
  },
  EF02LP12: {
    conceptTitle: 'Finalidade de Convites e Bilhetes',
    conceptExplanation:
      'Cada texto tem um objetivo: convites chamam para um evento com local, data e hora; bilhetes passam um recado rápido.',
    quickExample: 'Ex.: Convite sempre informa O QUÊ, ONDE e QUANDO.',
  },

  // 2º ANO — MATEMÁTICA
  EF02MA04: {
    conceptTitle: 'Valor Posicional (Centena, Dezena, Unidade)',
    conceptExplanation:
      'Cada algarismo vale conforme sua posição: 1 centena = 100, 1 dezena = 10 e 1 unidade = 1. Compor é somar esses valores.',
    quickExample: 'Ex.: 1 centena + 4 dezenas + 2 unidades = 100 + 40 + 2 = 142.',
  },
  EF02MA05: {
    conceptTitle: 'Cálculo Mental na Adição e Subtração',
    conceptExplanation:
      'Para calcular de cabeça com facilidade, separe dezenas e unidades: some ou subtraia primeiro as dezenas e depois as unidades.',
    quickExample: 'Ex.: 34 + 25 → (30 + 20) + (4 + 5) = 50 + 9 = 59.',
  },
  EF02MA06: {
    conceptTitle: 'Problemas de Adição e Subtração',
    conceptExplanation:
      'Leia com atenção se a história junta quantidades (adição) ou retira/compara diferenças (subtração), alinhando unidades com unidades e dezenas com dezenas.',
    quickExample: 'Ex.: 45 - 12 → (40 - 10) + (5 - 2) = 33.',
  },
  EF02MA07: {
    conceptTitle: 'Multiplicação como Soma de Parcelas Iguais',
    conceptExplanation:
      'Multiplicar é uma forma rápida de somar a mesma quantidade várias vezes.',
    quickExample: 'Ex.: 3 grupos de 4 = 4 + 4 + 4 = 3 × 4 = 12.',
  },
  EF02MA08: {
    conceptTitle: 'Dobro, Metade e Triplo',
    conceptExplanation:
      'Dobro significa multiplicar por 2 (somar o número com ele mesmo). Metade significa dividir em 2 partes iguais.',
    quickExample: 'Ex.: Dobro de 6 = 12 · Metade de 10 = 5.',
  },
  EF02MA19: {
    conceptTitle: 'Intervalos de Tempo em Horas',
    conceptExplanation:
      'Para saber o horário final de uma atividade, somamos as horas de duração ao horário de início.',
    quickExample: 'Ex.: Início às 14h + 3 horas de duração = 17h.',
  },

  // 3º ANO — PORTUGUÊS & ORTOGRAFIA
  EF03LP01: {
    conceptTitle: 'Correspondências Contextuais (G/GU, C/QU, Ç)',
    conceptExplanation:
      'Algumas letras mudam de som dependendo da vogal que vem depois: GU antes de E/I mantém o som /g/, e Ç só aparece antes de A, O e U.',
    quickExample: 'Ex.: GUITARRA (GU antes de I) · PRAÇA (Ç antes de A).',
  },
  EF03LP02: {
    conceptTitle: 'Terminações em -L/-U e Plural em -ÃO',
    conceptExplanation:
      'Observar palavras da mesma família revela se o final é com L ou U. Já palavras terminadas em -ÃO formam plural em -ÕES, -ÃES ou -ÃOS.',
    quickExample: 'Ex.: SOL (solar → L) · CORAÇÃO → CORAÇÕES.',
  },
  EF03LP03: {
    conceptTitle: 'Dígrafos e Encontros Consonantais',
    conceptExplanation:
      'Em dígrafos (CH, LH, NH, RR, SS), duas letras representam um único som; nos encontros consonantais (TR, PR, BR), ouvimos as duas consoantes.',
    quickExample: 'Ex.: CHAVE (dígrafo CH) · TRENÓ (encontro TR).',
  },
  EF03LP04: {
    conceptTitle: 'Acento Agudo (´) e Circunflexo (^)',
    conceptExplanation:
      'O acento agudo (´) marca a vogal tônica com som aberto (é, ó, á); o acento circunflexo (^) marca a vogal tônica com som fechado (ê, ô, â).',
    quickExample: 'Ex.: CAFÉ (som aberto: ´) · VOCÊ (som fechado: ^).',
  },
  EF03LP05: {
    conceptTitle: 'Classificação pelo Número de Sílabas',
    conceptExplanation:
      '1 sílaba = monossílaba; 2 sílabas = dissílaba; 3 sílabas = trissílaba; 4 ou mais sílabas = polissílaba.',
    quickExample: 'Ex.: SOL (1) · CA-SA (2) · ES-TRE-LA (3) · CHO-CO-LA-TE (4).',
  },
  EF03LP06: {
    conceptTitle: 'Sílaba Tônica (Oxítona, Paroxítona, Proparoxítona)',
    conceptExplanation:
      'Contando de trás para frente: última sílaba forte = oxítona; penúltima = paroxítona; antepenúltima = proparoxítona (todas acentuadas!).',
    quickExample: 'Ex.: Ca-FÉ (oxítona) · CA-sa (paroxítona) · MÁ-gi-co (proparoxítona).',
  },
  EF03LP07: {
    conceptTitle: 'Pontuação nos Diálogos',
    conceptExplanation:
      'Em narrativas, os dois-pontos anunciam que alguém vai falar e o travessão (—) marca o início exato da fala do personagem.',
    quickExample: 'Ex.: O menino disse: — Feliz Natal!',
  },
  EF03LP08: {
    conceptTitle: 'Substantivos, Verbos e Concordância',
    conceptExplanation:
      'Substantivos dão nome a seres, lugares e objetos (próprios ou comuns); verbos indicam ações ou estados; adjetivos concordam com o substantivo.',
    quickExample: 'Ex.: "Os sinos (substantivo) tocam (verbo)."',
  },
  EF03LP09: {
    conceptTitle: 'Função dos Adjetivos',
    conceptExplanation:
      'Adjetivos são palavras que atribuem qualidades, cores, estados ou características aos substantivos.',
    quickExample: 'Ex.: "estrela BRILHANTE" → brilhante caracteriza estrela.',
  },
  EF03LP10: {
    conceptTitle: 'Prefixos e Sufixos',
    conceptExplanation:
      'Prefixos vêm antes da palavra original (como DES-, IN-) e mudam seu sentido; sufixos vêm depois (como -INHO, -EIRO).',
    quickExample: 'Ex.: FAZER → DESFAZER (ação contrária).',
  },
  EF03LP11: {
    conceptTitle: 'Textos Instrucionais',
    conceptExplanation:
      'Receitas e regras de jogo são textos instrucionais: trazem materiais/ingredientes e o passo a passo ordenado de como fazer.',
    quickExample: 'Ex.: Receita = Ingredientes + Modo de preparo.',
  },

  // 3º ANO — MATEMÁTICA
  EF03MA06: {
    conceptTitle: 'Adição e Subtração com Reagrupamento',
    conceptExplanation:
      'Quando a soma em uma coluna passa de 9, trocamos 10 unidades por 1 dezena (vai um). Na subtração, podemos trocar 1 dezena por 10 unidades.',
    quickExample: 'Ex.: 148 + 125 → 100+100=200, 40+20=60, 8+5=13 → 273.',
  },
  EF03MA07: {
    conceptTitle: 'Multiplicação e Tabuada',
    conceptExplanation:
      'Multiplicar linhas por colunas (ou grupos iguais) encontra o total rapidamente. Você pode quebrar em partes menores se precisar.',
    quickExample: 'Ex.: 6 × 7 = (6 × 5) + (6 × 2) = 30 + 12 = 42.',
  },
  EF03MA08: {
    conceptTitle: 'Divisão em Partes Iguais',
    conceptExplanation:
      'Dividir é repartir igualmente e é a operação inversa da multiplicação: pergunte qual número multiplicado pelo divisor dá o total.',
    quickExample: 'Ex.: 28 ÷ 4 = 7, porque 7 × 4 = 28.',
  },
  EF03MA19: {
    conceptTitle: 'Medidas de Comprimento (Metro e Centímetro)',
    conceptExplanation:
      'Cada 1 metro (m) equivale exatamente a 100 centímetros (cm). Para converter metros em centímetros, multiplique por 100.',
    quickExample: 'Ex.: 2 metros = 2 × 100 = 200 cm.',
  },
  EF03MA21: {
    conceptTitle: 'Perímetro e Área de Figuras Planas',
    conceptExplanation:
      'Perímetro é a soma de todos os lados do contorno de uma figura; área é a medida da superfície interna.',
    quickExample: 'Ex.: Quadrado de lado 5 m → perímetro = 5+5+5+5 = 20 m.',
  },
  EF03MA22: {
    conceptTitle: 'Horas e Minutos',
    conceptExplanation:
      '1 hora completa tem exatamente 60 minutos. Para converter horas e minutos tudo em minutos, multiplique as horas por 60 e some o restante.',
    quickExample: 'Ex.: 1h 20min = 60 + 20 = 80 minutos.',
  },
  EF03MA24: {
    conceptTitle: 'Sistema Monetário (Compras e Troco)',
    conceptExplanation:
      'Some primeiro o valor de todos os itens comprados; depois subtraia esse total do dinheiro entregue para descobrir o troco.',
    quickExample: 'Ex.: Gastou R$ 15 e pagou com R$ 20 → troco = 20 - 15 = R$ 5.',
  },

  // 4º ANO — PORTUGUÊS & ORTOGRAFIA
  EF04LP01: {
    conceptTitle: 'Regularidades Ortográficas (S/Z, X/CH, G/J)',
    conceptExplanation:
      'Um único S entre vogais tem som de /z/; após ditongos (AI, EI, OU) usa-se normalmente X; famílias de palavras mantêm a letra de origem (G ou J).',
    quickExample: 'Ex.: CASA (S entre vogais), PEIXE (X após EI), MÁGICO/MAGIA (G).',
  },
  EF04LP02: {
    conceptTitle: 'Verbos Terminados em -AM (Passado) e -ÃO (Futuro)',
    conceptExplanation:
      'Use -AM quando a ação já aconteceu no passado (ontem) e -ÃO quando a ação ainda vai acontecer no futuro (amanhã).',
    quickExample: 'Ex.: Ontem eles VOARAM (-AM) · Amanhã eles VOARÃO (-ÃO).',
  },
  EF04LP03: {
    conceptTitle: 'Busca de Palavras no Dicionário',
    conceptExplanation:
      'No dicionário, substantivos e adjetivos aparecem no masculino singular e os verbos aparecem no infinitivo (terminados em -AR, -ER, -IR).',
    quickExample: 'Ex.: Para achar "entregaram", procure por "ENTREGAR".',
  },
  EF04LP04: {
    conceptTitle: 'Acentuação de Paroxítonas e Proparoxítonas',
    conceptExplanation:
      'Todas as proparoxítonas são acentuadas. Já as paroxítonas levam acento quando terminam em -L, -R, -X, -N, -I(S), -Ã(S), -ÃO(S) ou ditongo.',
    quickExample: 'Ex.: FÁCIL (paroxítona em -L) · LÂMPADA (proparoxítona).',
  },
  EF04LP05: {
    conceptTitle: 'Pontuação em Listas e Explicações',
    conceptExplanation:
      'Os dois-pontos (:) anunciam uma lista, fala ou explicação, enquanto as vírgulas separam os itens dessa enumeração.',
    quickExample: 'Ex.: "Comprei: maçã, uva e caju."',
  },
  EF04LP06: {
    conceptTitle: 'Tempos Verbais e Concordância Verbal',
    conceptExplanation:
      'O verbo muda sua forma para mostrar QUANDO a ação ocorre (passado, presente ou futuro) e QUEM a pratica (singular ou plural).',
    quickExample: 'Ex.: "Nós entregamos" (presente/passado) · "Nós entregaremos" (futuro).',
  },
  EF04LP07: {
    conceptTitle: 'Pronomes e Concordância na Frase',
    conceptExplanation:
      'Pronomes (ele, ela, eles, nós) substituem nomes para evitar repetições, e os verbos/adjetivos concordam em gênero e número com o sujeito.',
    quickExample: 'Ex.: "Pedro e Bia chegaram" → "Eles chegaram".',
  },
  EF04LP08: {
    conceptTitle: 'Sufixos Formadores (-OSO/-OSA e -EZ/-EZA)',
    conceptExplanation:
      'Adjetivos terminados em -OSO/-OSA (cheio de) usam S. Substantivos de qualidade derivados de adjetivos (-EZ/-EZA) usam Z.',
    quickExample: 'Ex.: bondoso (S) · tristeza / beleza (Z).',
  },

  // 4º ANO — MATEMÁTICA
  EF04MA03: {
    conceptTitle: 'Adição e Subtração de Números Grandes',
    conceptExplanation:
      'Para descobrir quanto falta em um trajeto ou diferença entre dois valores, subtraia a parte já percorrida do total (ou complete até a centena mais próxima).',
    quickExample: 'Ex.: 500 - 240 → 240 + 60 = 300; 300 + 200 = 500 → falta 260.',
  },
  EF04MA06: {
    conceptTitle: 'Multiplicação por Decomposição',
    conceptExplanation:
      'Quebre o número maior em dezenas e unidades, multiplique cada parte separadamente e depois some os resultados.',
    quickExample: 'Ex.: 14 × 5 = (10 × 5) + (4 × 5) = 50 + 20 = 70.',
  },
  EF04MA07: {
    conceptTitle: 'Divisão com Divisor de Um Algarismo',
    conceptExplanation:
      'Divida primeiro as centenas/dezenas mais fáceis e depois divida o restante, somando os quocientes obtidos.',
    quickExample: 'Ex.: 126 ÷ 3 = (120 ÷ 3) + (6 ÷ 3) = 40 + 2 = 42.',
  },
  EF04MA09: {
    conceptTitle: 'Frações Unitárias (Parte do Todo)',
    conceptExplanation:
      'Na fração, o número de cima (numerador) indica quantas partes foram tomadas e o de baixo (denominador) indica em quantas partes iguais o inteiro foi dividido.',
    quickExample: 'Ex.: 1 fatia de uma pizza dividida em 4 iguais = 1/4.',
  },
  EF04MA17: {
    conceptTitle: 'Sólidos Geométricos (Prismas, Cubos e Pirâmides)',
    conceptExplanation:
      'Sólidos têm faces (lados planos), arestas (linhas) e vértices (pontas). Um cubo é um prisma formado por 6 faces quadradas iguais.',
    quickExample: 'Ex.: Dado comum = cubo com 6 faces numeradas de 1 a 6.',
  },
  EF04MA20: {
    conceptTitle: 'Perímetro de Figuras Retangulares',
    conceptExplanation:
      'O perímetro é a medida de toda a volta (contorno). Em um retângulo, somamos os dois comprimentos e as duas larguras.',
    quickExample: 'Ex.: Retângulo 10 m × 5 m → perímetro = 10 + 5 + 10 + 5 = 30 m.',
  },
  EF04MA25: {
    conceptTitle: 'Cálculos com Reais e Centavos',
    conceptExplanation:
      'Multiplique ou some primeiro os reais inteiros e depois os centavos, lembrando que 100 centavos formam R$ 1,00.',
    quickExample: 'Ex.: 2 × R$ 3,50 = R$ 6,00 + R$ 1,00 = R$ 7,00.',
  },

  // 5º ANO — PORTUGUÊS & ORTOGRAFIA
  EF05LP01: {
    conceptTitle: 'Convenções Ortográficas (Mas/Mais, Mal/Mau, Há/A, Porquês)',
    conceptExplanation:
      'MAIS = quantidade, MAS = porém; MAU = contrário de bom, MAL = contrário de bem; HÁ = tempo passado; "Por que" (separado) inicia perguntas.',
    quickExample: 'Ex.: "Corri MAIS, MAS cheguei tarde." · "HÁ dois dias."',
  },
  EF05LP02: {
    conceptTitle: 'Polissemia (Múltiplos Sentidos)',
    conceptExplanation:
      'Uma mesma palavra pode ter significados diferentes dependendo das outras palavras ao seu redor na frase.',
    quickExample: 'Ex.: "Banco" (assento na praça) vs "Banco" (instituição financeira).',
  },
  EF05LP03: {
    conceptTitle: 'Regras Gerais de Acentuação',
    conceptExplanation:
      'Acentuam-se oxítonas terminadas em A, E, O, EM; todas as proparoxítonas; e paroxítonas terminadas em ditongo, L, R, X, N, I(S).',
    quickExample: 'Ex.: Pará (oxítona), série (paroxítona/ditongo), lâmpada (proparoxítona).',
  },
  EF05LP04: {
    conceptTitle: 'Uso da Vírgula em Vocativos e Listas',
    conceptExplanation:
      'Além de separar itens de uma lista, a vírgula isola o vocativo — o nome ou expressão usada para chamar diretamente com quem falamos.',
    quickExample: 'Ex.: "Crianças, olhem para o céu!" (vocativo isolado).',
  },
  EF05LP05: {
    conceptTitle: 'Tempos Verbais do Indicativo',
    conceptExplanation:
      'O pretérito perfeito indica ação concluída ("voou"); o pretérito imperfeito (-ava/-ia) indica ação contínua ou habitual no passado ("voava").',
    quickExample: 'Ex.: "Enquanto a neve caía, as luzes brilhavam."',
  },
  EF05LP06: {
    conceptTitle: 'Concordância Verbal com o Sujeito',
    conceptExplanation:
      'O verbo concorda em número com o sujeito. Atenção: "haver" no sentido de existir e "fazer" indicando tempo ficam sempre no singular!',
    quickExample: 'Ex.: "Faltam 3 dias" · "Havia muitos presentes."',
  },
  EF05LP07: {
    conceptTitle: 'Conjunções e Relações de Sentido',
    conceptExplanation:
      'Conjunções ligam orações indicando sentido: MAS/PORÉM (oposição), PORQUE/POIS (causa/explicação), E (adição), QUANDO (tempo).',
    quickExample: 'Ex.: "Choveu, MAS saímos" (oposição) · "Saí PORQUE parou" (causa).',
  },
  EF05LP08: {
    conceptTitle: 'Palavras Primitivas, Derivadas e Compostas',
    conceptExplanation:
      'Primitiva não vem de outra (flor); derivada nasce de outra (florista); composta junta duas ou mais palavras (beija-flor, guarda-chuva).',
    quickExample: 'Ex.: Chuva (primitiva) → Guarda-chuva (composta).',
  },
  EF05LP15: {
    conceptTitle: 'Diferença entre Fato e Opinião',
    conceptExplanation:
      'Fato é algo que pode ser comprovado na realidade. Opinião expressa gosto, preferência ou julgamento pessoal de quem fala.',
    quickExample: 'Ex.: "Hoje choveu" (fato) · "Chuva é muito chata" (opinião).',
  },

  // 5º ANO — MATEMÁTICA
  EF05MA04: {
    conceptTitle: 'Frações Equivalentes',
    conceptExplanation:
      'Frações equivalentes representam a mesma quantidade do inteiro. Para encontrá-las, multiplique ou divida numerador e denominador pelo mesmo número.',
    quickExample: 'Ex.: 1/2 = (1×2)/(2×2) = 2/4 = 3/6.',
  },
  EF05MA06: {
    conceptTitle: 'Porcentagens Usuais como Frações',
    conceptExplanation:
      'Porcentagem significa "a cada 100": 50% é metade (÷2), 25% é um quarto (÷4), 10% é a décima parte (÷10) e 75% são três quartos.',
    quickExample: 'Ex.: 25% de 40 = 40 ÷ 4 = 10 · 10% de 90 = 90 ÷ 10 = 9.',
  },
  EF05MA07: {
    conceptTitle: 'Operações com Números Decimais',
    conceptExplanation:
      'Na adição e subtração de números com vírgula, alinhe sempre vírgula embaixo de vírgula (décimos com décimos, centésimos com centésimos).',
    quickExample: 'Ex.: 1,50 + 2,25 = 3,75.',
  },
  EF05MA08: {
    conceptTitle: 'Multiplicação e Divisão de Números Naturais',
    conceptExplanation:
      'Na divisão por dois algarismos, estime quantas vezes o divisor cabe no dividendo usando múltiplos fáceis (×10, ×20) e divida a sobra.',
    quickExample: 'Ex.: 144 ÷ 12 → 12 × 10 = 120; sobram 24; 24 ÷ 12 = 2 → 12.',
  },
  EF05MA12: {
    conceptTitle: 'Proporcionalidade Direta',
    conceptExplanation:
      'Descubra primeiro o valor correspondente a 1 unidade (redução à unidade) e depois multiplique pela quantidade desejada.',
    quickExample: 'Ex.: 2 caixas têm 10 bolas → 1 caixa tem 5 → 4 caixas têm 20.',
  },
  EF05MA19: {
    conceptTitle: 'Conversão de Medidas (kg/g e L/mL)',
    conceptExplanation:
      'O prefixo "quilo" (k) indica 1.000 unidades maiores e "mili" (m) indica a milésima parte: 1 kg = 1.000 g e 1 L = 1.000 mL.',
    quickExample: 'Ex.: 1,5 L = 1,5 × 1.000 = 1.500 mL.',
  },
  EF05MA20: {
    conceptTitle: 'Cálculo da Área de Retângulos',
    conceptExplanation:
      'A área mede o espaço interno de uma superfície. Em um retângulo, multiplicamos o comprimento pela largura (resultado em m² ou cm²).',
    quickExample: 'Ex.: Terreno de 6 m × 4 m → Área = 6 × 4 = 24 m².',
  },

  // 3º–5º ANO COMUNS — LEITURA & COMPREENSÃO
  EF35LP04: {
    conceptTitle: 'Inferência (Ler nas Entrelinhas)',
    conceptExplanation:
      'Inferir é usar pistas deixadas pelo autor no texto para descobrir uma informação que não foi dita diretamente.',
    quickExample: 'Ex.: "Pegou o guarda-chuva antes de sair" → pista de que vai chover.',
  },
  EF35LP05: {
    conceptTitle: 'Sentido de Palavras pelo Contexto',
    conceptExplanation:
      'Mesmo sem conhecer uma palavra, as frases ao redor dão pistas claras sobre o que ela significa naquela situação.',
    quickExample: 'Ex.: "Água tão límpida que víamos as pedras" → límpida = transparente.',
  },
  EF35LP06: {
    conceptTitle: 'Coesão e Retomada no Texto',
    conceptExplanation:
      'Pronomes como "ele", "sua", "aquele" retomam algo mencionado anteriormente no texto para evitar repetições desnecessárias.',
    quickExample: 'Ex.: "O trem apitou. Seus vagões brilharam." ("Seus" = do trem).',
  },
  EF35LP31: {
    conceptTitle: 'Recursos Expressivos (Metáfora e Personificação)',
    conceptExplanation:
      'Na personificação, seres sem vida ganham ações humanas (o vento canta). Na metáfora, fazemos uma comparação poética direta.',
    quickExample: 'Ex.: "As estrelas sorriam no céu" = personificação.',
  },
};

export function getBnccCompetencyGuide(
  bnccCode: string,
  subject: SubjectArea,
  bnccSkill: string,
): BnccCompetencyGuide {
  const exact = BNCC_COMPETENCY_MAP[bnccCode];
  if (exact) return exact;

  if (subject === 'matematica') {
    return {
      conceptTitle: 'Conceito Matemático da BNCC',
      conceptExplanation: `Esta habilidade trabalha: ${bnccSkill}. Separe os dados numéricos do enunciado e verifique qual operação resolve a situação.`,
      quickExample: 'Ex.: Identifique o total inicial e o que aumenta, diminui ou se repete.',
    };
  }

  if (subject === 'ortografia_gramatica') {
    return {
      conceptTitle: 'Regra de Ortografia e Gramática',
      conceptExplanation: `Esta competência desenvolve: ${bnccSkill}. Releia a palavra ou frase em voz alta observando sons, sílabas e concordância.`,
      quickExample: 'Ex.: Compare a palavra com outras da mesma família para conferir a grafia.',
    };
  }

  return {
    conceptTitle: 'Estratégia de Leitura e Interpretação',
    conceptExplanation: `Esta habilidade trabalha: ${bnccSkill}. Releia o enunciado com calma buscando palavras-chave e pistas no texto.`,
    quickExample: 'Ex.: Observe quem realiza a ação, onde ela ocorre e qual sentido as palavras constroem.',
  };
}
