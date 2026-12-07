"use client";

import { useEffect, useState } from "react";
import { MARCA } from "@/data/content";
import { useLoja } from "@/lib/loja";

/**
 * Cabeçalho discreto. Sobre a campanha ele é claro; assim que a página rola,
 * vira papel com tinta. A troca acontece no mesmo tempo da transição, para
 * não piscar.
 */
export function Cabecalho({ sobreFoto = false }: { sobreFoto?: boolean }) {
  const { quantidadeTotal, abrirSacola, carregada } = useLoja();
  const [descolado, setDescolado] = useState(false);

  useEffect(() => {
    const aoRolar = () => setDescolado(window.scrollY > 24);
    aoRolar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, []);

  const claro = sobreFoto && !descolado;

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-500 ${
        descolado ? "border-b border-line/70 bg-paper/85 backdrop-blur-md" : "bg-transparent"
      }`}
    >
      {claro && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-ink/65 via-ink/26 to-transparent"
        />
      )}
      <div className="relative mx-auto flex h-14 max-w-[1600px] items-center justify-between gap-4 px-4 sm:h-16 sm:px-8">
        <a
          href="/"
          className={`marca-tipo text-[0.95rem] transition-colors duration-500 sm:text-[1.05rem] ${claro ? "sobre-foto text-paper" : "text-ink"}`}
          aria-label={`${MARCA.nome} — início`}
        >
          {MARCA.nome}
        </a>

        <nav className="flex items-center gap-5 sm:gap-8" aria-label="Principal">
          <a href="#colecao" className={`rotulo transition-colors duration-500 ${claro ? "sobre-foto text-paper/90 hover:text-paper" : "text-ink-2 hover:text-ink"}`}>
            Coleção
          </a>
          <button
            type="button"
            onClick={abrirSacola}
            className={`rotulo flex items-center gap-1.5 transition-colors duration-500 ${claro ? "sobre-foto text-paper hover:text-paper/80" : "text-ink hover:text-mare"}`}
            aria-label={
              carregada
                ? `Abrir sacola, ${quantidadeTotal} ${quantidadeTotal === 1 ? "peça" : "peças"}`
                : "Abrir sacola"
            }
          >
            Sacola
            <span
              aria-hidden
              className={`grid h-5 min-w-5 place-items-center rounded-full px-1 text-[0.625rem] leading-none transition-colors ${
                quantidadeTotal > 0
                  ? claro
                    ? "bg-paper text-ink"
                    : "bg-ink text-paper"
                  : claro
                    ? "bg-paper/25 text-paper"
                    : "bg-paper-3/70 text-ink-2"
              }`}
            >
              {carregada ? quantidadeTotal : 0}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}
