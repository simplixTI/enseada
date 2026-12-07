"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { fotoDe } from "@/data/catalog";
import { MARCA } from "@/data/content";
import { brl, formatarCep } from "@/lib/format";
import { calcularFrete, cepValido, type OpcaoFrete } from "@/lib/frete";
import { ProvedorLoja, useLoja } from "@/lib/loja";
import type { Cobranca, MetodoPagamento } from "@/lib/pagamento";

export function Checkout({ demonstracao }: { demonstracao: boolean }) {
  return (
    <ProvedorLoja>
      <Conteudo demonstracao={demonstracao} />
    </ProvedorLoja>
  );
}

function Conteudo({ demonstracao }: { demonstracao: boolean }) {
  const { detalhados, subtotalCentavos, carregada } = useLoja();
  const [cep, setCep] = useState("");
  const [freteId, setFreteId] = useState("economico");
  const [metodo, setMetodo] = useState<MetodoPagamento>("pix");
  const [enviando, setEnviando] = useState(false);
  const [cobranca, setCobranca] = useState<Cobranca | null>(null);
  const [problemas, setProblemas] = useState<string[]>([]);
  const [erro, setErro] = useState<string | null>(null);

  const opcoes = useMemo(
    () => calcularFrete(cep, subtotalCentavos),
    [cep, subtotalCentavos],
  );
  const frete: OpcaoFrete | undefined =
    opcoes.find((o) => o.id === freteId) ?? opcoes[0];
  const total = subtotalCentavos + (frete?.valorCentavos ?? 0);
  const pronto = cepValido(cep) && detalhados.length > 0 && !enviando;

  async function pagar() {
    setEnviando(true);
    setErro(null);
    setProblemas([]);
    setCobranca(null);
    try {
      const resposta = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itens: detalhados.map((i) => ({ sku: i.sku, quantidade: i.quantidade })),
          cep,
          frete: frete?.id,
          metodo,
        }),
      });
      const dados = await resposta.json();
      if (!resposta.ok || !dados.ok) {
        setErro(dados.mensagem ?? "Não foi possível iniciar o pagamento.");
        setProblemas(Array.isArray(dados.problemas) ? dados.problemas : []);
        return;
      }
      setCobranca(dados.cobranca as Cobranca);
      if (dados.cobranca?.urlPagamento) window.location.href = dados.cobranca.urlPagamento;
    } catch {
      setErro("Falha de conexão. Tente de novo.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-[1100px] items-center justify-between px-4 sm:px-8">
          <a href="/" className="marca-tipo text-[1rem]">
            {MARCA.nome}
          </a>
          <a href="/" className="rotulo text-ink-2 transition-colors hover:text-ink">
            Voltar à coleção
          </a>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1100px] flex-1 px-4 py-10 sm:px-8 sm:py-16">
        <h1 className="titulo-editorial text-[clamp(2rem,5vw,3.2rem)]">Checkout</h1>

        {demonstracao && (
          <p className="mt-4 border border-line bg-paper-2/70 px-4 py-3 text-sm text-ink-2">
            <strong className="font-normal text-ink">Ambiente de demonstração.</strong>{" "}
            O provedor de pagamento ainda não está conectado: o pedido é validado
            (preço, estoque e frete) mas nada é cobrado e nenhuma confirmação de
            pagamento é emitida. Ligue o provedor em{" "}
            <code className="text-ink-2">src/lib/pagamento.ts</code>.
          </p>
        )}

        {carregada && detalhados.length === 0 ? (
          <p className="mt-10 text-sm text-ink-2">
            Sua sacola está vazia.{" "}
            <a href="/" className="border-b border-ink pb-0.5 hover:text-mare">
              Ver a coleção
            </a>
            .
          </p>
        ) : (
          <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_380px] lg:gap-16">
            <div className="space-y-10">
              <section>
                <h2 className="rotulo mb-3 text-ink">Entrega</h2>
                <label className="block text-sm text-ink-2" htmlFor="cep">
                  CEP
                </label>
                <input
                  id="cep"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  placeholder="00000-000"
                  value={cep}
                  onChange={(e) => setCep(formatarCep(e.target.value))}
                  className="mt-1 w-44 border border-line bg-transparent px-3 py-2 text-sm tabular-nums outline-none focus:border-mare"
                />

                {opcoes.length > 0 && (
                  <fieldset className="mt-5">
                    <legend className="rotulo mb-2 text-ink-3">Frete</legend>
                    <div className="divide-y divide-line border-y border-line">
                      {opcoes.map((o) => (
                        <label
                          key={o.id}
                          className="flex cursor-pointer items-center justify-between gap-4 py-3 text-sm"
                        >
                          <span className="flex items-center gap-3">
                            <input
                              type="radio"
                              name="frete"
                              value={o.id}
                              checked={frete?.id === o.id}
                              onChange={() => setFreteId(o.id)}
                              className="accent-[#3f7190]"
                            />
                            <span>
                              {o.nome}
                              <span className="block text-xs text-ink-3">{o.prazo}</span>
                            </span>
                          </span>
                          <span className="tabular-nums text-ink-2">
                            {o.valorCentavos === 0 ? "Grátis" : brl(o.valorCentavos)}
                          </span>
                        </label>
                      ))}
                    </div>
                    <p className="mt-2 text-xs text-ink-3">
                      Valores de frete <span className="text-mare">°</span> provisórios, por
                      faixa de CEP. Conecte a transportadora em{" "}
                      <code>src/lib/frete.ts</code>.
                    </p>
                  </fieldset>
                )}
              </section>

              <section>
                <h2 className="rotulo mb-3 text-ink">Pagamento</h2>
                <div className="divide-y divide-line border-y border-line">
                  {(
                    [
                      ["pix", "Pix", "Aprovação na hora."],
                      ["cartao", "Cartão de crédito", "Parcelamento definido pelo provedor."],
                    ] as const
                  ).map(([id, nome, nota]) => (
                    <label
                      key={id}
                      className="flex cursor-pointer items-center gap-3 py-3 text-sm"
                    >
                      <input
                        type="radio"
                        name="metodo"
                        value={id}
                        checked={metodo === id}
                        onChange={() => setMetodo(id)}
                        className="accent-[#3f7190]"
                      />
                      <span>
                        {nome}
                        <span className="block text-xs text-ink-3">{nota}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </section>
            </div>

            <aside className="lg:sticky lg:top-8 lg:self-start">
              <h2 className="rotulo mb-4 text-ink">Resumo</h2>
              <ul className="divide-y divide-line border-y border-line">
                {detalhados.map((item) => (
                  <li key={item.sku} className="flex items-center gap-3 py-3">
                    <div className="relative h-16 w-12 shrink-0 overflow-hidden bg-paper-2">
                      <Image
                        src={fotoDe(item.modelo, item.variante.cor, 0)}
                        alt={`${item.modelo.nome}, ${item.corNome}`}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1 text-sm">
                      <p className="truncate">{item.modelo.nome}</p>
                      <p className="text-xs text-ink-3">
                        {item.corNome} · {item.quantidade}×
                      </p>
                    </div>
                    <p className="shrink-0 text-sm tabular-nums text-ink-2">
                      {brl(item.subtotalCentavos)}
                    </p>
                  </li>
                ))}
              </ul>

              <dl className="mt-4 space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-ink-2">Subtotal</dt>
                  <dd className="tabular-nums">{brl(subtotalCentavos)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-2">Frete</dt>
                  <dd className="tabular-nums">
                    {frete ? (frete.valorCentavos === 0 ? "Grátis" : brl(frete.valorCentavos)) : "—"}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-line pt-2 text-[1.05rem]">
                  <dt>Total</dt>
                  <dd className="tabular-nums">{brl(total)}</dd>
                </div>
              </dl>

              <button
                type="button"
                disabled={!pronto}
                onClick={pagar}
                className="mt-6 w-full bg-ink py-4 text-[0.75rem] uppercase tracking-[0.18em] text-paper transition-colors hover:bg-mare-deep disabled:cursor-not-allowed disabled:bg-paper-3 disabled:text-ink-3"
              >
                {enviando
                  ? "Validando…"
                  : cepValido(cep)
                    ? `Pagar com ${metodo === "pix" ? "Pix" : "cartão"}`
                    : "Informe o CEP"}
              </button>

              <div aria-live="polite" className="mt-4 space-y-2 text-sm">
                {erro && <p className="text-alerta">{erro}</p>}
                {problemas.map((p) => (
                  <p key={p} className="text-alerta">
                    • {p}
                  </p>
                ))}

                {cobranca && (
                  <div className="border border-line bg-paper-2/70 p-4">
                    {/* a confirmação de pagamento só aparece se o provedor disser "pago" */}
                    <p className="rotulo text-ink">
                      {cobranca.status === "pago"
                        ? "Pagamento confirmado"
                        : cobranca.status === "pendente"
                          ? "Aguardando o pagamento"
                          : "Pedido validado"}
                    </p>
                    <p className="mt-2 text-ink-2">{cobranca.mensagem}</p>
                    <p className="mt-2 text-xs text-ink-3">
                      Referência {cobranca.referencia}
                    </p>
                    {cobranca.pixCopiaECola && (
                      <code className="mt-3 block break-all text-xs text-ink-2">
                        {cobranca.pixCopiaECola}
                      </code>
                    )}
                    {cobranca.status === "demonstracao" && (
                      <p className="mt-3 text-xs text-ink-3">
                        Para fechar o pedido agora, fale com a marca no WhatsApp{" "}
                        <a
                          href={`https://wa.me/${MARCA.whatsapp.e164}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-mare underline underline-offset-2"
                        >
                          {MARCA.whatsapp.numero}
                        </a>
                        .
                      </p>
                    )}
                  </div>
                )}
              </div>
            </aside>
          </div>
        )}
      </main>
    </>
  );
}
