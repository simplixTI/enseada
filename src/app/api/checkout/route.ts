import { NextResponse } from "next/server";
import { CORES, porSku } from "@/data/catalog";
import { calcularFrete, cepValido } from "@/lib/frete";
import {
  obterProvedor,
  provedorConfigurado,
  type ItemCobranca,
  type MetodoPagamento,
} from "@/lib/pagamento";

/**
 * Valida o pedido e abre a cobrança.
 *
 * Preço e estoque são relidos do catálogo: o que o navegador manda é só
 * `sku` + `quantidade`. Nada do que vem do cliente vira dinheiro.
 */

interface Corpo {
  itens?: { sku?: unknown; quantidade?: unknown }[];
  cep?: unknown;
  frete?: unknown;
  metodo?: unknown;
}

const erro = (mensagem: string, status = 422, extra: object = {}) =>
  NextResponse.json({ ok: false, mensagem, ...extra }, { status });

export async function POST(request: Request) {
  let corpo: Corpo;
  try {
    corpo = (await request.json()) as Corpo;
  } catch {
    return erro("Pedido ilegível.", 400);
  }

  const metodo = corpo.metodo;
  if (metodo !== "pix" && metodo !== "cartao") {
    return erro("Escolha Pix ou cartão.");
  }

  const cep = typeof corpo.cep === "string" ? corpo.cep : "";
  if (!cepValido(cep)) return erro("CEP inválido.");

  if (!Array.isArray(corpo.itens) || corpo.itens.length === 0) {
    return erro("A sacola está vazia.");
  }

  const itens: ItemCobranca[] = [];
  const problemas: string[] = [];

  for (const bruto of corpo.itens) {
    const sku = typeof bruto?.sku === "string" ? bruto.sku : "";
    const achado = porSku(sku);
    if (!achado) {
      problemas.push(`Peça ${sku || "desconhecida"} saiu do catálogo.`);
      continue;
    }

    const { modelo, variante } = achado;
    const nome = `${modelo.nome} · ${CORES[variante.cor].nome}`;
    const quantidade = Math.floor(Number(bruto?.quantidade));

    if (!Number.isFinite(quantidade) || quantidade < 1) {
      problemas.push(`Quantidade inválida em ${nome}.`);
      continue;
    }
    if (variante.estoque <= 0) {
      problemas.push(`${nome} está esgotada.`);
      continue;
    }
    if (quantidade > variante.estoque) {
      problemas.push(
        `${nome}: só restam ${variante.estoque} ${variante.estoque === 1 ? "peça" : "peças"}.`,
      );
      continue;
    }

    itens.push({
      sku: variante.sku,
      nome: modelo.nome,
      cor: CORES[variante.cor].nome,
      quantidade,
      precoUnitarioCentavos: modelo.precoCentavos, // preço do catálogo, não do cliente
    });
  }

  if (problemas.length > 0) {
    return erro("Revise a sacola antes de pagar.", 409, { problemas });
  }

  const subtotalCentavos = itens.reduce(
    (t, i) => t + i.precoUnitarioCentavos * i.quantidade,
    0,
  );

  const opcoes = calcularFrete(cep, subtotalCentavos);
  const escolhido = opcoes.find((o) => o.id === corpo.frete) ?? opcoes[0];
  if (!escolhido) return erro("Não há frete para este CEP.");

  const totalCentavos = subtotalCentavos + escolhido.valorCentavos;

  const cobranca = await obterProvedor().criarCobranca({
    itens,
    subtotalCentavos,
    freteCentavos: escolhido.valorCentavos,
    totalCentavos,
    metodo: metodo as MetodoPagamento,
    cep,
  });

  return NextResponse.json({
    ok: true,
    demonstracao: !provedorConfigurado(),
    resumo: {
      itens,
      subtotalCentavos,
      frete: escolhido,
      totalCentavos,
    },
    cobranca,
  });
}
