"use client";

import Image from "next/image";
import { fotoDe } from "@/data/catalog";
import { brl } from "@/lib/format";
import { FRETE_GRATIS_ACIMA_DE } from "@/lib/frete";
import { useLoja } from "@/lib/loja";
import { Painel, BotaoFechar } from "./Painel";

export function Sacola() {
  const {
    sacolaAberta,
    fecharSacola,
    detalhados,
    subtotalCentavos,
    ajustarQuantidade,
    remover,
    quantidadeTotal,
  } = useLoja();

  if (!sacolaAberta) return null;

  const falta = FRETE_GRATIS_ACIMA_DE - subtotalCentavos;

  return (
    <Painel aberto aoFechar={fecharSacola} titulo="Sacola">
      <div className="flex items-center justify-between border-b border-line px-5 py-3 sm:px-7">
        <p className="rotulo text-ink">
          Sacola
          <span className="ml-2 text-ink-3">
            {quantidadeTotal} {quantidadeTotal === 1 ? "peça" : "peças"}
          </span>
        </p>
        <BotaoFechar aoFechar={fecharSacola} rotulo="Fechar sacola" />
      </div>

      {detalhados.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
          <p className="titulo-editorial text-3xl">Sua sacola está vazia</p>
          <button
            type="button"
            onClick={fecharSacola}
            className="rotulo border-b border-ink pb-1 transition-colors hover:border-mare hover:text-mare"
          >
            Ver a coleção
          </button>
        </div>
      ) : (
        <>
          <ul className="rolagem-fina flex-1 divide-y divide-line overflow-y-auto overscroll-contain px-5 sm:px-7">
            {detalhados.map((item) => (
              <li key={item.sku} className="flex gap-4 py-5">
                <div className="relative h-28 w-21 shrink-0 overflow-hidden bg-paper-2">
                  <Image
                    src={fotoDe(item.modelo, item.variante.cor, 0)}
                    alt={`${item.modelo.nome} na cor ${item.corNome}`}
                    fill
                    sizes="84px"
                    className="object-cover"
                  />
                </div>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="truncate text-[0.95rem]">{item.modelo.nome}</p>
                    <p className="shrink-0 text-sm tabular-nums text-ink-2">
                      {brl(item.subtotalCentavos)}
                    </p>
                  </div>
                  <p className="rotulo mt-1 text-[0.625rem] text-ink-3">
                    {item.corNome} · {item.modelo.tamanho}
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                    <div
                      className="flex items-center border border-line"
                      role="group"
                      aria-label={`Quantidade de ${item.modelo.nome}, cor ${item.corNome}`}
                    >
                      <BotaoQtd
                        rotulo="Diminuir quantidade"
                        onClick={() => ajustarQuantidade(item.sku, -1)}
                      >
                        −
                      </BotaoQtd>
                      <span
                        className="w-8 text-center text-sm tabular-nums"
                        aria-live="polite"
                        aria-atomic
                      >
                        {item.quantidade}
                      </span>
                      <BotaoQtd
                        rotulo="Aumentar quantidade"
                        desabilitado={item.quantidade >= item.maximo}
                        onClick={() => ajustarQuantidade(item.sku, 1)}
                      >
                        +
                      </BotaoQtd>
                    </div>

                    <button
                      type="button"
                      onClick={() => remover(item.sku)}
                      className="rotulo text-ink-3 underline-offset-4 transition-colors hover:text-alerta hover:underline"
                      aria-label={`Remover ${item.modelo.nome}, cor ${item.corNome}`}
                    >
                      Remover
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="border-t border-line px-5 py-5 sm:px-7">
            <div className="flex items-baseline justify-between">
              <p className="rotulo">Subtotal</p>
              <p className="text-[1.05rem] tabular-nums">{brl(subtotalCentavos)}</p>
            </div>
            <p className="mt-1 text-xs text-ink-3">
              {falta > 0
                ? `Faltam ${brl(falta)} para o frete econômico sair de graça.`
                : "Frete econômico por nossa conta."}
            </p>
            <a
              href="/checkout"
              className="mt-4 block w-full bg-ink py-4 text-center text-[0.75rem] uppercase tracking-[0.18em] text-paper transition-colors hover:bg-mare-deep"
            >
              Finalizar compra
            </a>
          </div>
        </>
      )}
    </Painel>
  );
}

function BotaoQtd({
  children,
  onClick,
  rotulo,
  desabilitado = false,
}: {
  children: React.ReactNode;
  onClick: () => void;
  rotulo: string;
  desabilitado?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={desabilitado}
      aria-label={rotulo}
      className="h-8 w-8 text-sm text-ink-2 transition-colors hover:text-ink disabled:cursor-not-allowed disabled:text-ink-3/50"
    >
      {children}
    </button>
  );
}
