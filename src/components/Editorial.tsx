"use client";

import Image from "next/image";
import { CORES, getModelo, LOOK_EDITORIAL } from "@/data/catalog";
import { EDITORIAL } from "@/data/content";
import { brl } from "@/lib/format";
import { useLoja } from "@/lib/loja";
import { TextoMarca } from "./Marcador";

/** Foto editorial do meio da home, com atalho para as peças que aparecem nela. */
export function Editorial() {
  const { abrirPeca, adicionar } = useLoja();
  const pecas = LOOK_EDITORIAL.flatMap((ref) => {
    const modelo = getModelo(ref.slug);
    if (!modelo) return [];
    const variante = modelo.variantes.find((v) => v.cor === ref.cor);
    return variante ? [{ modelo, variante, cor: ref.cor }] : [];
  });

  return (
    <section className="mx-auto mt-20 max-w-[1600px] px-4 sm:mt-28 sm:px-8" aria-label="O look">
      <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-center lg:gap-16">
        <div className="relative aspect-4/5 w-full overflow-hidden bg-paper-2">
          <Image
            src="/fotos/campanha/look-editorial.jpg"
            alt="Look completo da coleção: Camisa Marina com Calça Pantalona"
            fill
            sizes="(min-width: 1024px) 55vw, 100vw"
            className="object-cover"
          />
        </div>

        <div>
          <h2 className="titulo-editorial text-[clamp(2rem,4.5vw,3.4rem)]">
            <TextoMarca texto={EDITORIAL.titulo} />
          </h2>
          <p className="mt-4 max-w-[42ch] text-sm text-ink-2">
            <TextoMarca texto={EDITORIAL.texto} />
          </p>

          <ul className="mt-8 divide-y divide-line border-y border-line">
            {pecas.map(({ modelo, variante, cor }) => {
              const esgotada = variante.estoque <= 0;
              return (
                <li
                  key={variante.sku}
                  className="flex items-center justify-between gap-4 py-4"
                >
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => abrirPeca(modelo.slug, cor)}
                      className="block truncate text-left text-[0.95rem] transition-colors hover:text-mare"
                    >
                      {modelo.nome}
                    </button>
                    <p className="rotulo mt-1 text-[0.625rem] text-ink-3">
                      {CORES[cor].nome} · {brl(modelo.precoCentavos)}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-4">
                    <button
                      type="button"
                      onClick={() => abrirPeca(modelo.slug, cor)}
                      className="rotulo text-ink-2 transition-colors hover:text-ink"
                    >
                      Abrir
                    </button>
                    <button
                      type="button"
                      disabled={esgotada}
                      onClick={() => {
                        adicionar(variante.sku);
                      }}
                      className="rotulo border-b border-ink pb-0.5 text-ink transition-colors hover:border-mare hover:text-mare disabled:cursor-not-allowed disabled:border-line disabled:text-ink-3"
                    >
                      {esgotada ? "Esgotado" : "Comprar"}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
