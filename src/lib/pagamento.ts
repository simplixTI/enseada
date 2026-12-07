/**
 * PROVEDOR DE PAGAMENTO - ponto unico de integracao.
 *
 * Hoje a loja roda em modo DEMONSTRACAO: nenhuma cobranca acontece e nenhuma
 * confirmacao de pagamento e exibida.
 *
 * Para passar a vender:
 *   1. Defina as variaveis de ambiente do provedor (ver `.env.example`).
 *   2. Implemente `criarCobranca` dentro de `provedorReal()`.
 *   3. Crie o webhook do provedor em `src/app/api/pagamento/webhook/route.ts`
 *      e so marque o pedido como pago quando o webhook confirmar.
 *
 * Regra que nao pode ser quebrada: a tela de confirmacao so aparece com
 * `status === "pago"` vindo do provedor. O cliente nunca decide isso.
 */

export type MetodoPagamento = "pix" | "cartao";

export interface ItemCobranca {
  sku: string;
  nome: string;
  cor: string;
  quantidade: number;
  precoUnitarioCentavos: number;
}

export interface PedidoCobranca {
  itens: ItemCobranca[];
  subtotalCentavos: number;
  freteCentavos: number;
  totalCentavos: number;
  metodo: MetodoPagamento;
  cep: string;
}

export interface Cobranca {
  /** "demonstracao" = nada foi cobrado. */
  status: "pendente" | "pago" | "demonstracao";
  referencia: string;
  /** Para onde mandar a cliente (checkout hospedado do provedor). */
  urlPagamento?: string;
  /** Copia e cola do Pix, quando o provedor devolver. */
  pixCopiaECola?: string;
  mensagem: string;
}

export interface ProvedorPagamento {
  nome: string;
  criarCobranca(pedido: PedidoCobranca): Promise<Cobranca>;
}

/** Quais variaveis precisam existir para o provedor entrar no ar. */
export const VARIAVEIS_PROVEDOR = ["PAGAMENTO_PROVEDOR", "PAGAMENTO_TOKEN"] as const;

export const provedorConfigurado = () =>
  VARIAVEIS_PROVEDOR.every((v) => Boolean(process.env[v]));

const provedorDemo: ProvedorPagamento = {
  nome: "demonstração",
  async criarCobranca(pedido) {
    return {
      status: "demonstracao",
      referencia: `DEMO-${Date.now().toString(36).toUpperCase()}`,
      mensagem:
        `Pedido validado (${pedido.metodo === "pix" ? "Pix" : "cartão"}), mas nenhum ` +
        "pagamento foi cobrado: o provedor ainda não está conectado.",
    };
  },
};

function provedorReal(): ProvedorPagamento {
  return {
    nome: process.env.PAGAMENTO_PROVEDOR ?? "provedor",
    async criarCobranca() {
      // TODO: trocar pela chamada do provedor (Mercado Pago, Stripe, Pagar.me...).
      // Devolva `status: "pendente"` com `urlPagamento` ou `pixCopiaECola`.
      // O "pago" tem que vir do webhook, nunca daqui.
      throw new Error(
        "PAGAMENTO_PROVEDOR está definido mas `provedorReal()` ainda não foi implementado " +
          "em src/lib/pagamento.ts.",
      );
    },
  };
}

export const obterProvedor = (): ProvedorPagamento =>
  provedorConfigurado() ? provedorReal() : provedorDemo;
