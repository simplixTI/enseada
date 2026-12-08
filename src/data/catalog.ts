/**
 * CATÁLOGO — fonte única de verdade da loja.
 *
 * Para editar a coleção você mexe só neste arquivo:
 *  - preço   -> `precoCentavos` (sempre em centavos, inteiro)
 *  - estoque -> `estoque` de cada variante (0 = esgotado)
 *  - fotos   -> `fotos` de cada variante, caminhos dentro de `public/`
 *  - medidas -> `medidas[].valor` (null aparece como "a confirmar" na loja)
 *
 * As peças e as fotos são reais, da campanha da marca. Nomes, preços e
 * medidas ainda são de demonstração: tudo com `provisorio: true` aparece
 * sinalizado na interface.
 */

export type CorSlug =
  // cartela da marca
  | "branco"
  | "azul-bebe"
  | "off"
  | "orquidea"
  | "vermelho"
  | "ladrilho"
  | "verde-cacto"
  | "azul-indigo"
  | "azul"
  | "marinho"
  | "preto"
  | "chocolate"
  // cores lidas das fotos de campanha, a conferir com a cartela
  | "areia"
  | "oliva"
  | "rosa-sal"
  | "salvia"
  | "jeans"
  | "marfim";

/**
 * Nome e amostra de cada cor.
 *
 * Os nomes são os da cartela da marca. Os `hex` são aproximações para a
 * bolinha do seletor — ajuste aqui quando tiver o código exato de cada
 * tecido, é só este arquivo.
 */
export const CORES: Record<CorSlug, { nome: string; hex: string }> = {
  branco: { nome: "Branco", hex: "#F6F4F0" },
  "azul-bebe": { nome: "Azul bebê", hex: "#AFC6DD" },
  off: { nome: "Off", hex: "#EDE6D8" },
  orquidea: { nome: "Orquídea", hex: "#B07CA6" },
  vermelho: { nome: "Vermelho", hex: "#C62127" },
  ladrilho: { nome: "Ladrilho", hex: "#B56A52" },
  "verde-cacto": { nome: "Verde cacto", hex: "#6E7F5C" },
  "azul-indigo": { nome: "Azul índigo", hex: "#35456B" },
  azul: { nome: "Azul", hex: "#4A7BA7" },
  marinho: { nome: "Marinho", hex: "#243449" },
  preto: { nome: "Preto", hex: "#1E1E1C" },
  chocolate: { nome: "Chocolate", hex: "#4A332A" },

  areia: { nome: "Areia", hex: "#D8CBB4" },
  oliva: { nome: "Oliva", hex: "#7C8366" },
  "rosa-sal": { nome: "Rosa sal", hex: "#C3929A" },
  salvia: { nome: "Sálvia", hex: "#B9C0B3" },
  jeans: { nome: "Jeans claro", hex: "#7C9BC4" },
  marfim: { nome: "Marfim e grafite", hex: "#E8DEC2" },
};

export interface Variante {
  cor: CorSlug;
  sku: string;
  estoque: number;
  /**
   * Fotos desta cor, na ordem da galeria. A primeira é a da vitrine.
   * Vazio = a cor existe e vende, mas a foto dela ainda não chegou; a loja
   * mostra a foto de outra cor e avisa isso no painel.
   */
  fotos: string[];
}

export interface Medida {
  rotulo: string;
  /** null = ainda não informado pela marca */
  valor: string | null;
}

export interface Modelo {
  slug: string;
  nome: string;
  categoria: string;
  precoCentavos: number;
  tamanho: "Tamanho único";
  tecido: string | null;
  composicao: string | null;
  caimento: string | null;
  descricao: string;
  medidas: Medida[];
  variantes: Variante[];
  /** Nome, preço e descrição ainda são de demonstração. */
  provisorio: boolean;
}

const medidas = (rotulos: string[]): Medida[] =>
  rotulos.map((rotulo) => ({ rotulo, valor: null }));

const SUPERIOR = ["Busto", "Ombro a ombro", "Comprimento"];
const INFERIOR = ["Cintura", "Quadril", "Comprimento"];
const INTEIRO = ["Busto", "Cintura", "Quadril", "Comprimento"];

export const MODELOS: Modelo[] = [
  {
    slug: "macacao-ilha",
    nome: "Macacão Ilha",
    categoria: "Macacões",
    precoCentavos: 89000,
    tamanho: "Tamanho único",
    tecido: null,
    composicao: null,
    caimento: null,
    descricao:
      "Macacão drapeado de decote V, faixa que amarra na cintura e perna ampla com laço na barra. Amarração multiuso.",
    medidas: medidas(INTEIRO),
    variantes: [
      {
        cor: "preto",
        sku: "ENS-MAC-ILH-PRE",
        estoque: 6,
        fotos: [
          "/fotos/macacao-ilha/preto-1.jpg",
          "/fotos/macacao-ilha/preto-2.jpg",
          "/fotos/macacao-ilha/preto-3.jpg",
        ],
      },
      {
        cor: "azul",
        sku: "ENS-MAC-ILH-AZM",
        estoque: 4,
        fotos: ["/fotos/macacao-ilha/azul-1.jpg"],
      },
      {
        cor: "areia",
        sku: "ENS-MAC-ILH-ARE",
        estoque: 0,
        fotos: ["/fotos/macacao-ilha/areia-1.jpg"],
      },
    ],
    provisorio: true,
  },
  {
    slug: "conjunto-orla",
    nome: "Conjunto Orla",
    categoria: "Conjuntos",
    precoCentavos: 63000,
    tamanho: "Tamanho único",
    tecido: null,
    composicao: null,
    caimento: null,
    descricao:
      "Conjunto de duas peças: body de decote V drapeado e calça de perna ampla com laço na barra.",
    medidas: medidas(INTEIRO),
    // A cartela inteira sai nesta peça. Só o vermelho tem foto própria;
    // as outras mostram a foto do vermelho até chegarem as delas.
    // O estoque abaixo ainda é provisório — ajuste peça a peça.
    variantes: [
      { cor: "branco", sku: "ENS-CON-ORL-BRA", estoque: 3, fotos: [] },
      { cor: "off", sku: "ENS-CON-ORL-OFF", estoque: 3, fotos: [] },
      { cor: "azul-bebe", sku: "ENS-CON-ORL-AZB", estoque: 3, fotos: [] },
      { cor: "orquidea", sku: "ENS-CON-ORL-ORQ", estoque: 3, fotos: [] },
      { cor: "vermelho", sku: "ENS-CON-ORL-VER", estoque: 3, fotos: ["/fotos/conjunto-orla/vermelho-1.jpg"] },
      { cor: "ladrilho", sku: "ENS-CON-ORL-LAD", estoque: 3, fotos: [] },
      { cor: "verde-cacto", sku: "ENS-CON-ORL-VCA", estoque: 3, fotos: [] },
      { cor: "azul", sku: "ENS-CON-ORL-AZU", estoque: 3, fotos: [] },
      { cor: "azul-indigo", sku: "ENS-CON-ORL-AZI", estoque: 3, fotos: [] },
      { cor: "marinho", sku: "ENS-CON-ORL-MRN", estoque: 3, fotos: [] },
      { cor: "chocolate", sku: "ENS-CON-ORL-CHO", estoque: 3, fotos: [] },
      { cor: "preto", sku: "ENS-CON-ORL-PRE", estoque: 3, fotos: [] },
    ],
    provisorio: false,
  },
  {
    slug: "vestido-mare",
    nome: "Vestido Maré",
    categoria: "Vestidos",
    precoCentavos: 98000,
    tamanho: "Tamanho único",
    tecido: null,
    composicao: null,
    caimento: null,
    descricao:
      "Vestido longo de decote V, costas nuas e faixa que dá a volta na cintura. A mesma amarração do macacão, em comprimento longo.",
    medidas: medidas(INTEIRO),
    variantes: [
      {
        cor: "branco",
        sku: "ENS-VES-MAR-BRA",
        estoque: 5,
        fotos: ["/fotos/vestido-mare/branco-1.jpg", "/fotos/vestido-mare/branco-2.jpg"],
      },
    ],
    provisorio: true,
  },
  {
    slug: "body-enseada",
    nome: "Body Enseada",
    categoria: "Bodies",
    precoCentavos: 54000,
    tamanho: "Tamanho único",
    tecido: null,
    composicao: null,
    caimento: null,
    descricao:
      "Body de decote V profundo, ombro drapeado e faixa longa que amarra como quiser. A peça que abre a coleção.",
    medidas: medidas(SUPERIOR),
    variantes: [
      {
        cor: "vermelho",
        sku: "ENS-BOD-ENS-VER",
        estoque: 7,
        fotos: ["/fotos/body-enseada/vermelho-1.jpg"],
      },
      {
        cor: "preto",
        sku: "ENS-BOD-ENS-PRE",
        estoque: 9,
        fotos: ["/fotos/body-enseada/preto-1.jpg"],
      },
      {
        cor: "oliva",
        sku: "ENS-BOD-ENS-OLI",
        estoque: 2,
        fotos: ["/fotos/body-enseada/oliva-1.jpg"],
      },
      {
        cor: "rosa-sal",
        sku: "ENS-BOD-ENS-ROS",
        estoque: 0,
        fotos: ["/fotos/body-enseada/rosa-sal-1.jpg"],
      },
    ],
    provisorio: true,
  },
  {
    slug: "calca-pantalona",
    nome: "Calça Pantalona",
    categoria: "Calças",
    precoCentavos: 62000,
    tamanho: "Tamanho único",
    tecido: null,
    composicao: null,
    caimento: null,
    descricao:
      "Pantalona de cintura alta com pregas na frente, bolso embutido e barra que encosta no chão.",
    medidas: medidas(INFERIOR),
    variantes: [
      {
        cor: "chocolate",
        sku: "ENS-CAL-PAN-MAR",
        estoque: 5,
        fotos: ["/fotos/calca-pantalona/chocolate-1.jpg"],
      },
      {
        cor: "branco",
        sku: "ENS-CAL-PAN-BRA",
        estoque: 6,
        fotos: ["/fotos/calca-pantalona/branco-1.jpg"],
      },
      {
        cor: "preto",
        sku: "ENS-CAL-PAN-PRE",
        estoque: 8,
        fotos: ["/fotos/calca-pantalona/preto-1.jpg"],
      },
    ],
    provisorio: true,
  },
  {
    slug: "camisa-linho",
    nome: "Camisa Marina",
    categoria: "Camisas",
    precoCentavos: 48000,
    tamanho: "Tamanho único",
    tecido: null,
    composicao: null,
    caimento: null,
    descricao:
      "Camisa de linho listrado, caimento amplo, bolso aplicado e punho que dobra.",
    medidas: medidas(SUPERIOR),
    variantes: [
      {
        cor: "areia",
        sku: "ENS-CAM-MAR-ARE",
        estoque: 4,
        fotos: ["/fotos/camisa-linho/areia-1.jpg"],
      },
    ],
    provisorio: true,
  },
  {
    slug: "blusa-kimono",
    nome: "Blusa Kimono",
    categoria: "Blusas",
    precoCentavos: 44000,
    tamanho: "Tamanho único",
    tecido: null,
    composicao: null,
    caimento: null,
    descricao: "Blusa de manga kimono e decote V, em tecido listrado leve.",
    medidas: medidas(SUPERIOR),
    variantes: [
      {
        cor: "azul",
        sku: "ENS-BLU-KIM-AZM",
        estoque: 3,
        fotos: ["/fotos/blusa-kimono/azul-1.jpg"],
      },
      {
        cor: "areia",
        sku: "ENS-BLU-KIM-ARE",
        estoque: 5,
        fotos: ["/fotos/blusa-kimono/areia-1.jpg"],
      },
    ],
    provisorio: true,
  },
  {
    slug: "top-laco",
    nome: "Top Laço",
    categoria: "Tops",
    precoCentavos: 38000,
    tamanho: "Tamanho único",
    tecido: null,
    composicao: null,
    caimento: null,
    descricao:
      "Top de costas nuas com gola que amarra no pescoço e sobra em duas pontas longas.",
    medidas: medidas(SUPERIOR),
    variantes: [
      {
        cor: "azul",
        sku: "ENS-TOP-LAC-AZM",
        estoque: 4,
        fotos: ["/fotos/top-laco/azul-1.jpg"],
      },
    ],
    provisorio: true,
  },
  {
    slug: "kimono-longo",
    nome: "Kimono Farol",
    categoria: "Casacos",
    precoCentavos: 72000,
    tamanho: "Tamanho único",
    tecido: null,
    composicao: null,
    caimento: null,
    descricao: "Kimono longo sem fechamento, manga ampla, para usar por cima de tudo.",
    medidas: medidas(SUPERIOR),
    variantes: [
      {
        cor: "salvia",
        sku: "ENS-KIM-FAR-SAL",
        estoque: 2,
        fotos: ["/fotos/kimono-longo/salvia-1.jpg"],
      },
    ],
    provisorio: true,
  },
  {
    slug: "calca-flare",
    nome: "Calça Flare",
    categoria: "Calças",
    precoCentavos: 58000,
    tamanho: "Tamanho único",
    tecido: null,
    composicao: null,
    caimento: null,
    descricao: "Jeans de cintura alta e boca flare, com textura estampada no tecido.",
    medidas: medidas(INFERIOR),
    variantes: [
      {
        cor: "jeans",
        sku: "ENS-CAL-FLA-JEA",
        estoque: 6,
        fotos: ["/fotos/calca-flare/jeans-1.jpg"],
      },
    ],
    provisorio: true,
  },
  {
    slug: "bracelete-maresia",
    nome: "Bracelete Maresia",
    categoria: "Acessórios",
    precoCentavos: 19000,
    tamanho: "Tamanho único",
    tecido: null,
    composicao: null,
    caimento: null,
    descricao: "Bracelete largo em resina, com blocos de cor. Vendido na unidade.",
    medidas: medidas(["Largura", "Diâmetro interno"]),
    variantes: [
      {
        cor: "marfim",
        sku: "ENS-BRA-MAR-MAF",
        estoque: 11,
        fotos: ["/fotos/bracelete-maresia/marfim-1.jpg"],
      },
    ],
    provisorio: true,
  },
];

/** Quantos modelos aparecem antes da foto editorial. */
export const MODELOS_ANTES_DO_EDITORIAL = 4;

export const getModelo = (slug: string) => MODELOS.find((m) => m.slug === slug);

export const getVariante = (modelo: Modelo, cor: CorSlug | undefined | null) =>
  modelo.variantes.find((v) => v.cor === cor);

/** Primeira cor disponível; cai na primeira cadastrada se tudo esgotou. */
export const corPadrao = (modelo: Modelo): CorSlug =>
  (modelo.variantes.find((v) => v.estoque > 0) ?? modelo.variantes[0]).cor;

/** Resolve uma cor vinda da URL, com fallback seguro. */
export const resolverCor = (modelo: Modelo, cor?: string | null): CorSlug =>
  modelo.variantes.some((v) => v.cor === cor) ? (cor as CorSlug) : corPadrao(modelo);

/** Fotos a exibir para uma cor: as dela ou, se ainda não houver, as de outra. */
export const fotosDe = (modelo: Modelo, cor: CorSlug): string[] => {
  const propria = getVariante(modelo, cor)?.fotos ?? [];
  if (propria.length > 0) return propria;
  return modelo.variantes.find((v) => v.fotos.length > 0)?.fotos ?? [];
};

/** true quando a foto mostrada é de outra cor. */
export const semFotoPropria = (modelo: Modelo, cor: CorSlug): boolean =>
  (getVariante(modelo, cor)?.fotos.length ?? 0) === 0;

/** Foto de uma variante pelo índice, com fallback seguro. */
export const fotoDe = (modelo: Modelo, cor: CorSlug, indice = 0): string => {
  const fotos = fotosDe(modelo, cor);
  return fotos[indice] ?? fotos[0];
};

export const porSku = (sku: string) => {
  for (const modelo of MODELOS) {
    const variante = modelo.variantes.find((v) => v.sku === sku);
    if (variante) return { modelo, variante };
  }
  return null;
};

/** Peças que aparecem na foto editorial do meio da home. */
export const LOOK_EDITORIAL: { slug: string; cor: CorSlug }[] = [
  { slug: "camisa-linho", cor: "areia" },
  { slug: "calca-pantalona", cor: "chocolate" },
];
