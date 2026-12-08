import chapadaPhoto from '../assets/images/mt_chapada_veu_1796751131576.jpg';
import cuiabaPhoto from '../assets/images/mt_cuiaba_rosario_1796751133245.jpg';
import itaubaPhoto from '../assets/images/mt_itauba_teles_pires_1796751132502.jpg';
import nobresPhoto from '../assets/images/mt_nobres_lagoa_1796751131948.jpg';
import sinopPhoto from '../assets/images/mt_sinop_catedral_1796751131818.jpg';
import sorrisoPhoto from '../assets/images/mt_sorriso_campos_1796751130879.jpg';

export interface TreasureCityArticle {
  cityId: string;
  cityName: string;
  shortLabel: string;
  regionTag: string;
  landmarkTitle: string;
  eraLabel: string;
  foundedYear: string;
  biome: string;
  kmFromItauba: number;
  /** Position on the 500x540 Mato Grosso cartographic SVG */
  mapX: number;
  mapY: number;
  /** Label alignment relative to pin */
  labelSide: 'left' | 'right';
  photoUrl: string;
  photoAlt: string;
  photoCaption: string;
  leadSummary: string;
  historyParagraphs: [string, string];
  curiousFacts: [string, string, string];
  culturalTip: string;
}

export const MATO_GROSSO_TREASURES: TreasureCityArticle[] = [
  {
    cityId: 'itauba',
    cityName: 'Itaúba',
    shortLabel: 'Itaúba',
    regionTag: 'Norte de MT · Portal da Amazônia',
    landmarkTitle: 'Ponte sobre o Rio Teles Pires e Floresta de Castanheiras',
    eraLabel: 'Colonização do Norte · Década de 1970–1980',
    foundedYear: '1986',
    biome: 'Amazônia',
    kmFromItauba: 0,
    mapX: 256,
    mapY: 122,
    labelSide: 'right',
    photoUrl: itaubaPhoto,
    photoAlt:
      'Fotografia histórica de uma ponte atravessando o Rio Teles Pires cercada por grandes castanheiras amazônicas em Itaúba, Mato Grosso',
    photoCaption: 'Travessia histórica sobre o Rio Teles Pires cercada por castanheiras.',
    leadSummary:
      'Ponto de partida da nossa jornada natalina! Itaúba nasceu à beira da BR-163, onde a mata amazônica encontra as águas caudalosas do Rio Teles Pires.',
    historyParagraphs: [
      'A história de Itaúba está ligada à abertura da rodovia BR-163 na década de 1970, que conectou Cuiabá a Santarém e trouxe famílias pioneiras do Sul e do Sudeste do Brasil. Emancipada oficialmente em 13 de maio de 1986, a cidade recebeu o nome de uma das árvores mais resistentes da floresta amazônica: a itaúba.',
      'As travessias sobre o Rio Teles Pires foram essenciais para ligar as comunidades da região norte de Mato Grosso. Até hoje, as grandes castanheiras e os rios piscosos fazem parte da paisagem e da memória dos moradores que ajudaram a erguer o município.',
    ],
    curiousFacts: [
      'O nome "itaúba" vem do tupi e significa "árvore-pedra", por causa da madeira extremamente dura e resistente à água.',
      'O Rio Teles Pires nasce em Mato Grosso e percorre mais de 1.300 km até se unir ao Rio Juruena para formar o gigante Rio Tapajós.',
      'Itaúba está numa zona de transição rica em biodiversidade, abrigando araras, tucanos e castanheiras que podem viver mais de 500 anos.',
    ],
    culturalTip:
      'Nas celebrações de fim de ano do Norte mato-grossense, famílias reúnem músicas de viola caipira com receitas típicas usando castanha-do-brasil.',
  },
  {
    cityId: 'sinop',
    cityName: 'Sinop',
    shortLabel: 'Sinop',
    regionTag: 'Nortão · Capital do Norte',
    landmarkTitle: 'Catedral Sagrado Coração de Jesus e Avenidas dos Ipês',
    eraLabel: 'Planejamento Urbano · Década de 1970',
    foundedYear: '1974',
    biome: 'Amazônia / Transição',
    kmFromItauba: 100,
    mapX: 252,
    mapY: 184,
    labelSide: 'right',
    photoUrl: sinopPhoto,
    photoAlt:
      'Fotografia documental da Catedral Sagrado Coração de Jesus de Sinop com sua torre central cercada por ipês-amarelos floridos',
    photoCaption: 'Catedral Sagrado Coração de Jesus emoldurada pelos ipês-amarelos de Sinop.',
    leadSummary:
      'Conhecida como a Capital do Nortão, Sinop foi planejada em meio à floresta com avenidas largas, praças circulares e arborização marcante.',
    historyParagraphs: [
      'Fundada em 14 de setembro de 1974 pela Sociedade Imobiliária Noroeste do Paraná — sigla que deu origem ao nome SI-NO-P —, a cidade cresceu rapidamente ao longo da BR-163 e se tornou um dos maiores polos universitários, comerciais e culturais de Mato Grosso.',
      'Sua Catedral Sagrado Coração de Jesus chama a atenção pela arquitetura circular e pela torre pontiaguda que aponta para o céu. No período seco do ano, as avenidas centrais ganham um espetáculo natural quando centenas de ipês-amarelos e roxos florescem ao mesmo tempo.',
    ],
    curiousFacts: [
      'O nome Sinop é uma sigla formada pelas iniciais da colonizadora: Sociedade Imobiliária Noroeste do Paraná.',
      'A cidade foi traçada no papel antes mesmo da construção das casas, com ruas em formato de leque e grandes rotatórias verdes.',
      'O Parque Florestal de Sinop preserva uma extensa área de mata nativa dentro do perímetro urbano, servindo de refúgio para macacos-prego e cutias.',
    ],
    culturalTip:
      'Sinop mistura tradições gaúchas, paranaenses e mato-grossenses, com feiras culturais, bibliotecas municipais e apresentações musicais natalinas.',
  },
  {
    cityId: 'sorriso',
    cityName: 'Sorriso e Lucas do Rio Verde',
    shortLabel: 'Sorriso',
    regionTag: 'Médio-Norte · Coração do Agro',
    landmarkTitle: 'Silos Dourados e Memorial dos Pioneiros da BR-163',
    eraLabel: 'Expansão Agrícola · Década de 1980',
    foundedYear: '1986',
    biome: 'Cerrado / Transição',
    kmFromItauba: 215,
    mapX: 242,
    mapY: 250,
    labelSide: 'right',
    photoUrl: sorrisoPhoto,
    photoAlt:
      'Fotografia editorial dos campos dourados de grãos e silos metálicos ao longo da reta da rodovia BR-163 em Sorriso, Mato Grosso',
    photoCaption: 'Reta da BR-163 cercada por lavouras douradas e silos no Médio-Norte.',
    leadSummary:
      'Entre céus abertos e horizontes sem fim, Sorriso e Lucas do Rio Verde transformaram solos antes considerados difíceis em grandes celeiros de alimentos.',
    historyParagraphs: [
      'Durante décadas, muitos acreditavam que o solo ácido do Cerrado não servia para grandes plantações. Com pesquisas científicas brasileiras e trabalho das famílias pioneiras que chegaram nos anos 1970 e 1980, Sorriso e Lucas do Rio Verde viraram referência mundial na produção de soja, milho e algodão.',
      'As longas retas da BR-163 ligam as lavouras aos grandes silos metálicos e armazéns. O crescimento ordenado das cidades trouxe parques ecológicos, escolas técnicas e praças que celebram a história de quem atravessou o país em busca de novos caminhos.',
    ],
    curiousFacts: [
      'Sorriso recebeu o título de Capital Nacional do Agronegócio por liderar a produção brasileira de grãos em várias safras.',
      'O nome "Sorriso" teria surgido do entusiasmo dos primeiros moradores ao ver a boa acolhida e a esperança de prosperidade na região.',
      'O Cerrado mato-grossense abriga nascentes de grandes bacias hidrográficas brasileiras, sendo chamado de "berço das águas".',
    ],
    culturalTip:
      'A cultura do Médio-Norte valoriza o cooperativismo e festas comunitárias que celebram a colheita e a convivência entre famílias de todo o Brasil.',
  },
  {
    cityId: 'nobres',
    cityName: 'Nobres e Rosário Oeste',
    shortLabel: 'Nobres',
    regionTag: 'Médio-Sul · Águas Cristalinas',
    landmarkTitle: 'Lagoa das Araras, Grutas Calcárias e Patrimônio de Rosário Oeste',
    eraLabel: 'Rotas Coloniais e Natureza · Séc. XIX–XX',
    foundedYear: '1965',
    biome: 'Cerrado',
    kmFromItauba: 455,
    mapX: 212,
    mapY: 334,
    labelSide: 'left',
    photoUrl: nobresPhoto,
    photoAlt:
      'Fotografia documental da Lagoa das Araras em Nobres com águas azul-turquesa cristalinas, buritis e duas araras-canindé',
    photoCaption: 'Águas turquesa da Lagoa das Araras e buritizais sob morros calcários.',
    leadSummary:
      'Terra de rios tão transparentes que parecem aquários naturais e de cidades antigas que guardam histórias das antigas estradas rumo a Cuiabá.',
    historyParagraphs: [
      'Enquanto Rosário Oeste tem raízes históricas profundas no século XIX como entreposto de viajantes e garimpeiros, Nobres emancipou-se em 1965 e ficou famosa por suas formações calcárias. É o calcário do subsolo que filtra naturalmente a água das chuvas, deixando rios e lagoas com cor azul-turquesa impressionante.',
      'Na Lagoa das Araras, no distrito de Bom Jardim, dezenas de palmeiras de buriti erguem-se dentro da água. Todo final de tarde, araras-canindé, maritacas e garças retornam em bandos barulhentos para descansar nos troncos antigos.',
    ],
    curiousFacts: [
      'A água de Nobres é tão límpida por causa da alta concentração de cálcio e magnésio das rochas calcárias, que decantam as impurezas no fundo.',
      'O buriti, palmeira típica das veredas da região, é chamado de "árvore da vida" porque oferece alimento, sombra e fibra para artesanato.',
      'Em Rosário Oeste, a dança tradicional do Cururu e do Siriri faz parte do patrimônio cultural preservado por mestres locais.',
    ],
    culturalTip:
      'Os visitantes praticam a flutuação silenciosa nos rios cristalinos para observar peixes como piraputangas e dourados sem perturbar a natureza.',
  },
  {
    cityId: 'chapada',
    cityName: 'Chapada dos Guimarães',
    shortLabel: 'Chapada',
    regionTag: 'Serra · Santuário dos Paredões',
    landmarkTitle: 'Cachoeira Véu de Noiva e Igreja de Nossa Senhora de Sant’Ana',
    eraLabel: 'Brasil Colonial · Século XVIII (1779)',
    foundedYear: '1751',
    biome: 'Cerrado de Altitude',
    kmFromItauba: 540,
    mapX: 274,
    mapY: 382,
    labelSide: 'right',
    photoUrl: chapadaPhoto,
    photoAlt:
      'Fotografia histórica dos paredões avermelhados de arenito e da Cachoeira Véu de Noiva na Chapada dos Guimarães, Mato Grosso',
    photoCaption: 'Paredões milenares de arenito e queda de 86 metros da Cachoeira Véu de Noiva.',
    leadSummary:
      'No alto dos paredões vermelhos que já foram fundo de mar há milhões de anos, Chapada dos Guimarães guarda fósseis, cachoeiras e uma igreja colonial de 1779.',
    historyParagraphs: [
      'As impressionantes falésias alaranjadas da Chapada dos Guimarães são formadas por arenito esculpido pelo vento e pela água ao longo de centenas de milhões de anos. No Parque Nacional, a Cachoeira Véu de Noiva despenca 86 metros em um vale cercado por mata nativa.',
      'No centro histórico da cidade, a Igreja de Nossa Senhora de Sant’Ana — erguida em 1779 em taipa de pilão — é um dos monumentos mais antigos de Mato Grosso e foi tombada como patrimônio histórico nacional. Do Mirante do Centro Geodésico, avista-se a imensa planície que leva ao Pantanal.',
    ],
    curiousFacts: [
      'Chapada dos Guimarães abriga o Marco do Centro Geodésico da América do Sul — ponto de mesma distância entre os oceanos Atlântico e Pacífico.',
      'Arqueólogos e paleontólogos já encontraram ali fósseis marinhos antigos e registros de pinturas rupestres feitas há milhares de anos.',
      'Por estar a mais de 800 metros de altitude, Chapada tem noites bem mais frescas do que a vizinha Cuiabá, distante apenas cerca de 65 km.',
    ],
    culturalTip:
      'O Festival de Inverno e as noites estreladas de Chapada dos Guimarães inspiram artistas, poetas e músicos de todo o Centro-Oeste.',
  },
  {
    cityId: 'cuiaba',
    cityName: 'Cuiabá',
    shortLabel: 'Cuiabá',
    regionTag: 'Baixada Cuiabana · Cidade Verde',
    landmarkTitle: 'Igreja do Rosário e São Benedito e Centro Histórico',
    eraLabel: 'Fundação Bandeirante · Século XVIII (1719)',
    foundedYear: '1719',
    biome: 'Cerrado / Pantanal',
    kmFromItauba: 590,
    mapX: 222,
    mapY: 432,
    labelSide: 'left',
    photoUrl: cuiabaPhoto,
    photoAlt:
      'Fotografia histórica da Igreja de Nossa Senhora do Rosário e São Benedito e do casario colonial em ladeira de pedras em Cuiabá, Mato Grosso',
    photoCaption: 'Igreja do Rosário e São Benedito no alto da histórica ladeira cuiabana.',
    leadSummary:
      'Destino final do nosso trenó! Fundada em 1719 às margens do Córrego da Prainha e do Rio Cuiabá, a capital celebra mais de três séculos de história e cultura.',
    historyParagraphs: [
      'Cuiabá surgiu em 8 de abril de 1719 com a descoberta de ouro nas margens do Rio Coxipó e do córrego da Prainha. Em 1722, no alto da colina que domina o centro antigo, começou a ser construída a Igreja de Nossa Senhora do Rosário e São Benedito — símbolo da fé, da música e da resistência cultural cuiabana.',
      'Conhecida como "Cidade Verde" pela arborização das antigas chácaras e mangueiras, Cuiabá preserva casarões coloniais coloridos, museus, o Porto às margens do Rio Cuiabá e expressões únicas como o Siriri, o Cururu e a viola de cocho — patrimônio cultural imaterial do Brasil.',
    ],
    curiousFacts: [
      'A viola de cocho, instrumento símbolo de Cuiabá, é esculpida artesanalmente em um único tronco de madeira leve e possui 5 cordas.',
      'O nome "Cuiabá" tem origem indígena (bororo/tupi) e é associado à expressão "lugar de pescar com flecha e arpão" (ikuiapá).',
      'O Centro Histórico de Cuiabá conserva ruas estreitas de pedras e fachadas do século XVIII que hoje recebem luzes natalinas e feiras culturais.',
    ],
    culturalTip:
      'Na culinária cuiabana, pratos como maria-isabel, farofa de banana-da-terra, peixe mojica e bolo de arroz encantam moradores e visitantes.',
  },
];

export function getTreasureByCityId(cityId: string): TreasureCityArticle {
  return (
    MATO_GROSSO_TREASURES.find((t) => t.cityId === cityId) || MATO_GROSSO_TREASURES[0]
  );
}
