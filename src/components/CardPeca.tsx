"use client";

import Image from "next/image";
import { useState } from "react";
import {
  CORES,
  fotoDe,
  fotosDe,
  getVariante,
  resolverCor,
  type CorSlug,
  type Modelo,
} from "@/data/catalog";
import { brl } from "@/lib/format";
import { useLoja } from "@/lib/loja";
import { SeletorCores } from "./SeletorCores";

/**
 * Card da vitrine.
 *
 * A foto fica num quadro 3:4 fixo: trocar de cor troca a imagem sem mexer
 * um pixel do layout. A cor escolhida aqui é a que abre no painel.
 */
export function CardPeca({ modelo, prioridade = false }: { modelo: Modelo; prioridade?: boolean }) {
  const { abrirPeca } = useLoja();
  const [cor, setCor] = useState<CorSlug>(() => resolverCor(modelo, null));
  const variante = getVariante(modelo, cor);
  const esgotada = !variante || variante.estoque <= 0;
  const todasEsgotadas = modelo.variantes.every((v) => v.estoque <= 0);

  return (
    <article className="group flex flex-col">
      <button
        type="button"
        onClick={() => abrirPeca(modelo.slug, cor)}
        className="relative block w-full overflow-hidden bg-paper-2 text-left"
        aria-label={`Abrir ${modelo.nome}, cor ${CORES[cor].nome}`}
      >
        {/* o quadro nunca muda de tamanho: sem salto ao trocar de cor */}
        <div className="relative aspect-3/4 w-full">
          <Image
            key={cor}
            src={fotoDe(modelo, cor, 0)}
            alt={`${modelo.nome} na cor ${CORES[cor].nome}`}
            fill
            sizes="(min-width: 1280px) 22vw, (min-width: 640px) 30vw, 48vw"
            preload={prioridade}
            className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(.22,.61,.36,1)] group-hover:scale-[1.03]"
          />
          {/* quando a cor tem segunda foto, ela aparece no hover */}
          {fotosDe(modelo, cor).length > 1 && (
            <Image
              src={fotosDe(modelo, cor)[1]}
              alt=""
              aria-hidden
              fill
              sizes="(min-width: 1280px) 22vw, (min-width: 640px) 30vw, 48vw"
              className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100 max-sm:hidden"
            />
          )}
        </div>

        {(esgotada || todasEsgotadas) && (
          <span className="rotulo absolute left-3 top-3 bg-paper/90 px-2 py-1 text-ink">
            {todasEsgotadas ? "Esgotado" : "Cor esgotada"}
          </span>
        )}
      </button>

      <div className="mt-3 flex flex-1 flex-col gap-2">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-[0.95rem] leading-tight">
            <button
              type="button"
              onClick={() => abrirPeca(modelo.slug, cor)}
              className="text-left transition-colors hover:text-mare"
            >
              {modelo.nome}
            </button>
          </h3>
          <p className="shrink-0 text-[0.9rem] tabular-nums text-ink-2">
            {brl(modelo.precoCentavos)}
          </p>
        </div>

        <p className="rotulo text-[0.625rem] text-ink-3">
          {modelo.tamanho} · {CORES[cor].nome}
        </p>

        <SeletorCores
          modelo={modelo}
          cor={cor}
          aoTrocar={setCor}
          maximo={5}
          aoVerTodas={() => abrirPeca(modelo.slug, cor)}
        />
      </div>
    </article>
  );
}
