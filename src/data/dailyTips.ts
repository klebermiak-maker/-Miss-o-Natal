export interface MatoGrossoDailyTip {
  id: string;
  region: string;
  category: string;
  title: string;
  fact: string;
  connectionToRoute: string;
}

export const MATO_GROSSO_DAILY_TIPS: MatoGrossoDailyTip[] = [
  {
    id: 'viola_de_cocho',
    region: 'Baixada Cuiabana · Cuiabá',
    category: 'Patrimônio Cultural',
    title: 'A Viola de Cocho é Patrimônio do Brasil',
    fact: 'Esculpida em um único tronco de madeira leve, como a sarã ou a ximbuva, a viola de cocho embala as rodas de Siriri e Cururu há séculos e é reconhecida pelo IPHAN como Patrimônio Cultural Imaterial brasileiro.',
    connectionToRoute: 'Ao chegar em Cuiabá, você sobrevoa o centro histórico onde essa tradição se mantém viva.',
  },
  {
    id: 'centro_geodesico',
    region: 'Chapada dos Guimarães e Cuiabá',
    category: 'Geografia',
    title: 'O coração geográfico da América do Sul',
    fact: 'Mato Grosso abriga o Centro Geodésico da América do Sul — o ponto exatamente equidistante entre os oceanos Atlântico e Pacífico, marcado historicamente pelo Marechal Cândido Rondon.',
    connectionToRoute: 'O trenó cruza a Serra da Chapada dos Guimarães bem perto desse marco geográfico!',
  },
  {
    id: 'tres_biomas',
    region: 'De Itaúba ao Sul de MT',
    category: 'Natureza',
    title: 'O único estado brasileiro com três grandes biomas',
    fact: 'Viajar de norte a sul em Mato Grosso é atravessar uma riqueza natural única: Floresta Amazônica no norte (como em Itaúba), Cerrado no centro e o Pantanal mais ao sul.',
    connectionToRoute: 'Repare como as árvores e cores do céu mudam em cada missão de Itaúba até Cuiabá.',
  },
  {
    id: 'rio_teles_pires',
    region: 'Itaúba e Nortão',
    category: 'Hidrografia',
    title: 'As águas do Rio Teles Pires',
    fact: 'O Rio Teles Pires nasce no Cerrado mato-grossense e segue para o norte até formar o Rio Tapajós, um dos grandes afluentes do Amazonas. Em Itaúba, suas margens guardam castanheiras centenárias.',
    connectionToRoute: 'A primeira missão decola sobre o Portal de Itaúba e a ponte do Rio Teles Pires.',
  },
  {
    id: 'ipes_do_cerrado',
    region: 'Sinop e Cerrado',
    category: 'Flora Regional',
    title: 'Por que os ipês florescem na seca?',
    fact: 'Os ipês-amarelos, roxos e rosas perdem quase todas as folhas nos meses mais secos para economizar água e, em seguida, cobrem a copa inteira de flores vibrantes que atraem abelhas e beija-flores.',
    connectionToRoute: 'Nas avenidas de Sinop e ao longo da BR-163, os ipês iluminam o voo do Papai Noel.',
  },
  {
    id: 'lagoa_das_araras',
    region: 'Nobres · Bom Jardim',
    category: 'Fauna Regional',
    title: 'O encontro das araras nos buritizais de Nobres',
    fact: 'Na Lagoa das Araras, dezenas de araras-canindé (azuis e amarelas) fazem seus ninhos nos troncos ocos de buritis e retornam em revoada todos os fins de tarde.',
    connectionToRoute: 'Na Missão 4, você sobrevoa as águas cristalinas e os buritis de Nobres.',
  },
  {
    id: 'veu_de_noiva',
    region: 'Chapada dos Guimarães',
    category: 'Marco Natural',
    title: 'Os paredões de arenito de 86 metros',
    fact: 'A Cachoeira Véu de Noiva despenca de um paredão avermelhado formado há milhões de anos, quando a região da Chapada ainda era fundo de antigos mares e dunas pré-históricas.',
    connectionToRoute: 'Na Missão 5, o trenó passa diante do paredão e da cachoeira iluminada pelo luar.',
  },
  {
    id: 'igreja_rosario',
    region: 'Cuiabá · Centro Histórico',
    category: 'História',
    title: 'Igreja do Rosário e São Benedito (1730)',
    fact: 'Erguida no século XVIII com paredes de taipa de pilão e adornos dourados em estilo barroco-rococó, a igreja é palco da tradicional Festa de São Benedito, uma das maiores celebrações culturais cuiabanas.',
    connectionToRoute: 'É o grande marco final da nossa rota natalina em Cuiabá!',
  },
  {
    id: 'culinaria_cuiabana',
    region: 'Baixada Cuiabana',
    category: 'Sabores Regionais',
    title: 'Maria Isabel, Farofa de Banana e Furrundu',
    fact: 'A culinária mato-grossense mistura influências indígenas, portuguesas e africanas: o arroz com carne-seca (Maria Isabel), a farofa de banana-da-terra e o doce de mamão verde com rapadura (furrundu) são marcas de hospitalidade.',
    connectionToRoute: 'Em muitas casas cuiabanas, os sabores regionais fazem parte da ceia de Natal.',
  },
  {
    id: 'siriri_cururu',
    region: 'Todo Mato Grosso',
    category: 'Música e Dança',
    title: 'Siriri e Cururu: ritmo e poesia improvisada',
    fact: 'Enquanto o Siriri é uma dança alegre em pares e rodas acompanhada de viola de cocho, mocho e ganzá, o Cururu traz versos improvisados cantados por violeiros que celebram a natureza e as festas populares.',
    connectionToRoute: 'Assim como nos desafios de rima de Língua Portuguesa, o Cururu valoriza a criatividade com as palavras!',
  },
  {
    id: 'br163_pioneiros',
    region: 'Sorriso e Lucas do Rio Verde',
    category: 'História Regional',
    title: 'A rodovia que conectou o Norte de Mato Grosso',
    fact: 'Aberta nos anos 1970, a rodovia BR-163 (Cuiabá–Santarém) impulsionou o nascimento de cidades planejadas como Sinop, Sorriso e Lucas do Rio Verde, hoje referência em produção de alimentos para o mundo.',
    connectionToRoute: 'É a própria faixa iluminada da BR-163 que guia o trenó de Itaúba rumo ao sul!',
  },
  {
    id: 'tuiuiu_pantanal',
    region: 'Pantanal Mato-Grossense',
    category: 'Fauna Regional',
    title: 'Tuiuiú, a ave-símbolo do Pantanal',
    fact: 'Também chamado de jaburu, o tuiuiú pode ultrapassar 2,5 metros de envergadura de asas. Seus grandes ninhos no alto das árvores são reutilizados ano após ano pelas famílias da ave.',
    connectionToRoute: 'Um exemplo de orientação e voo de longa distância, assim como as renas do trenó!',
  },
];

export function getTodayDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getFormattedDayMonth(date = new Date()): string {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${d}/${m}`;
}

export function getDailyTipIndex(date = new Date()): number {
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const diffMs = date.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diffMs / 86_400_000);
  return ((dayOfYear % MATO_GROSSO_DAILY_TIPS.length) + MATO_GROSSO_DAILY_TIPS.length) % MATO_GROSSO_DAILY_TIPS.length;
}
