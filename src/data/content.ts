/**
 * TEXTOS DA LOJA.
 *
 * `fonte: "marca"`  -> texto real, vindo do Instagram @enseada.studio
 * `fonte: "provisorio"` -> texto de demonstração; aparece sinalizado na loja
 *                          e precisa ser substituído antes de vender.
 */

export type Fonte = "marca" | "provisorio";

export interface Texto {
  valor: string;
  fonte: Fonte;
}

const marca = (valor: string): Texto => ({ valor, fonte: "marca" });
const provisorio = (valor: string): Texto => ({ valor, fonte: "provisorio" });

export const MARCA = {
  nome: "enseada.studio",
  cidade: marca("Rio de Janeiro"),
  bio: marca("Inspirada pela costa. Materiais naturais. Formas fluidas. Do mar à cidade."),
  instagram: { handle: "@enseada.studio", url: "https://www.instagram.com/enseada.studio" },
  whatsapp: { numero: "+55 21 99023-0999", e164: "5521990230999" },
  email: provisorio("contato@enseada.studio"),
};

export const ABERTURA = {
  titulo: marca("Do mar à cidade"),
  texto: marca("Materiais naturais. Formas fluidas. Tamanho único."),
  cta: "Ver coleção",
};

export const VITRINE = {
  titulo: "A coleção",
  resumo: provisorio("Dez modelos, tamanho único, feitos em série curta."),
};

export const EDITORIAL = {
  titulo: provisorio("Camisa Marina com Calça Maré"),
  texto: provisorio("As duas peças da foto, para abrir e comprar direto daqui."),
};

/** Texto institucional, como a marca escreveu. */
export const SOBRE = {
  abertura: marca(
    "Algumas marcas nascem de uma tendência. A Enseada nasceu de uma sensação.",
  ),
  paragrafos: [
    marca(
      "Da liberdade dos pés descalços, da pele aquecida pelo sol, da brisa que " +
        "atravessa os tecidos. Da beleza despretensiosa de quem não precisa de " +
        "muito para ser inteira.",
    ),
    marca("Nascemos na costa, mas não pertencemos apenas a ela."),
    marca(
      "Transitamos entre a praia e a cidade, entre o casual e o sofisticado, " +
        "entre a leveza e a força. Acreditamos em uma elegância que não exige " +
        "esforço, em uma feminilidade que não pede licença e em uma beleza que " +
        "não depende de excessos.",
    ),
    marca(
      "Criamos peças para acompanhar a vida, não para ditar como ela deve ser vivida.",
    ),
    marca(
      "Valorizamos os tecidos, as texturas, a liberdade dos movimentos, os " +
        "detalhes que surpreendem e as formas que respeitam o corpo.",
    ),
  ],
  destaque: marca(
    "Não nos interessa vestir mulheres iguais. Interessa-nos vestir mulheres singulares.",
  ),
  continuacao: [
    marca(
      "Mulheres que compreendem que o clássico não precisa ser previsível, que " +
        "presença não precisa de excessos e que conforto e sofisticação podem, " +
        "naturalmente, habitar o mesmo lugar.",
    ),
    marca(
      "Mais do que uma maneira de vestir, a Enseada é uma maneira de sentir, de " +
        "escolher e de viver.",
    ),
  ],
  fecho: [marca("Com liberdade."), marca("Com personalidade."), marca("Com naturalidade.")],
};

export interface BlocoRodape {
  titulo: string;
  itens: Texto[];
}

export const RODAPE: BlocoRodape[] = [
  {
    titulo: "Contato",
    itens: [
      marca(`WhatsApp ${MARCA.whatsapp.numero}`),
      marca(`Instagram ${MARCA.instagram.handle}`),
      MARCA.email,
      marca("Rio de Janeiro, RJ"),
    ],
  },
  {
    titulo: "Entregas",
    itens: [
      provisorio("Envio em até 3 dias úteis após a confirmação do pagamento."),
      provisorio("Frete calculado no checkout pelo CEP."),
      provisorio("Retirada combinada por WhatsApp."),
    ],
  },
  {
    titulo: "Trocas",
    itens: [
      provisorio("7 dias para arrependimento, conforme o Código de Defesa do Consumidor."),
      provisorio("30 dias para troca de peças sem uso e com etiqueta."),
      provisorio("A primeira troca é por nossa conta."),
    ],
  },
  {
    titulo: "Políticas",
    itens: [
      provisorio("Política de privacidade."),
      provisorio("Termos de uso."),
      provisorio("Pagamento por Pix e cartão."),
    ],
  },
];

/** Aviso do topo enquanto a loja estiver em demonstração. */
export const AVISO_PREVIA =
  "Prévia da loja: fotos, preços e textos marcados com ° são provisórios e o pagamento não está conectado.";
