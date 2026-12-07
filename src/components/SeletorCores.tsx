"use client";

import { useId, useRef } from "react";
import { CORES, type CorSlug, type Modelo } from "@/data/catalog";

/**
 * Grupo de cores acessível: é um radiogroup de verdade — setas navegam,
 * cada amostra tem nome falado ("Cor Azul maré, esgotada") e a cor escolhida
 * fica marcada por um anel, não só pela cor.
 */
export function SeletorCores({
  modelo,
  cor,
  aoTrocar,
  tamanho = "sm",
}: {
  modelo: Modelo;
  cor: CorSlug;
  aoTrocar: (cor: CorSlug) => void;
  tamanho?: "sm" | "md";
}) {
  const id = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const dim = tamanho === "sm" ? "h-5 w-5" : "h-7 w-7";

  const navegar = (indice: number, passo: number) => {
    const destino = (indice + passo + modelo.variantes.length) % modelo.variantes.length;
    const alvo = modelo.variantes[destino];
    aoTrocar(alvo.cor);
    refs.current[destino]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={`Cor — ${modelo.nome}`}
      className="flex flex-wrap items-center gap-2"
    >
      {modelo.variantes.map((variante, i) => {
        const info = CORES[variante.cor];
        const esgotada = variante.estoque <= 0;
        const escolhida = variante.cor === cor;
        return (
          <button
            key={variante.sku}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={escolhida}
            aria-label={`Cor ${info.nome}${esgotada ? ", esgotada" : ""}`}
            title={`${info.nome}${esgotada ? " · esgotada" : ""}`}
            tabIndex={escolhida ? 0 : -1}
            id={`${id}-${variante.cor}`}
            onClick={() => aoTrocar(variante.cor)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                e.preventDefault();
                navegar(i, 1);
              } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                e.preventDefault();
                navegar(i, -1);
              }
            }}
            className={`relative grid place-items-center rounded-full transition-[box-shadow,transform] duration-200 ${
              escolhida ? "ring-1 ring-ink ring-offset-2 ring-offset-paper" : "hover:scale-110"
            }`}
          >
            <span
              className={`${dim} rounded-full border border-ink/15`}
              style={{ background: info.hex }}
            />
            {esgotada && (
              // risco diagonal: a indisponibilidade não depende só da cor
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 grid place-items-center"
              >
                <span className="block h-px w-[140%] rotate-45 bg-ink/55" />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
