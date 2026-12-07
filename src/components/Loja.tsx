"use client";

import { MODELOS, MODELOS_ANTES_DO_EDITORIAL } from "@/data/catalog";
import { AVISO_PREVIA, VITRINE } from "@/data/content";
import { ProvedorLoja, type PecaAberta } from "@/lib/loja";
import { Abertura } from "./Abertura";
import { Cabecalho } from "./Cabecalho";
import { CardPeca } from "./CardPeca";
import { Editorial } from "./Editorial";
import { PainelPeca } from "./PainelPeca";
import { Rodape, Sobre } from "./Rodape";
import { Sacola } from "./Sacola";
import { TextoMarca } from "./Marcador";

const GRADE = "grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4";

/**
 * A home inteira. A rota /peca/<slug> renderiza exatamente esta tela com
 * `pecaInicial` preenchida, por isso um link direto abre a vitrine com o
 * painel da peça já aberto.
 */
export function Loja({
  pecaInicial = null,
  demonstracao,
}: {
  pecaInicial?: PecaAberta | null;
  /** true quando nao ha provedor de pagamento configurado. */
  demonstracao: boolean;
}) {
  const primeiros = MODELOS.slice(0, MODELOS_ANTES_DO_EDITORIAL);
  const restantes = MODELOS.slice(MODELOS_ANTES_DO_EDITORIAL);

  return (
    <ProvedorLoja pecaInicial={pecaInicial}>
      {demonstracao && (
        <p className="bg-ink px-4 py-2 text-center text-[0.6875rem] leading-relaxed tracking-[0.08em] text-paper/90">
          {AVISO_PREVIA}
        </p>
      )}

      <Cabecalho sobreFoto />

      <main className="flex-1">
        <Abertura />

        <section id="colecao" className="mx-auto mt-12 max-w-[1600px] px-4 sm:mt-20 sm:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
            <h2 className="titulo-editorial text-[clamp(1.8rem,3.4vw,2.8rem)]">
              {VITRINE.titulo}
            </h2>
            <p className="text-xs text-ink-3">
              <TextoMarca texto={VITRINE.resumo} />
            </p>
          </div>

          <div className={GRADE}>
            {primeiros.map((modelo, i) => (
              <CardPeca key={modelo.slug} modelo={modelo} prioridade={i < 2} />
            ))}
          </div>
        </section>

        <Editorial />

        <section className="mx-auto mt-20 max-w-[1600px] px-4 sm:mt-28 sm:px-8">
          <div className={GRADE}>
            {restantes.map((modelo) => (
              <CardPeca key={modelo.slug} modelo={modelo} />
            ))}
          </div>
        </section>

        <Sobre />
      </main>

      <Rodape />

      <PainelPeca />
      <Sacola />
    </ProvedorLoja>
  );
}
