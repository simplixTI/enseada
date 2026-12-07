"use client";

import { useEffect, useRef } from "react";

const FOCAVEIS =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Painel lateral no desktop, tela cheia no celular.
 * Fecha no Esc e no clique fora, prende o foco dentro e devolve o foco
 * para quem abriu. A rolagem da página fica travada sem perder a posição.
 */
export function Painel({
  aberto,
  aoFechar,
  titulo,
  largura = "max-w-[560px]",
  children,
}: {
  aberto: boolean;
  aoFechar: () => void;
  titulo: string;
  largura?: string;
  children: React.ReactNode;
}) {
  const caixa = useRef<HTMLDivElement>(null);
  const anterior = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!aberto) return;
    anterior.current = document.activeElement as HTMLElement | null;

    const { overflow, paddingRight } = document.body.style;
    const barra = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (barra > 0) document.body.style.paddingRight = `${barra}px`;

    const primeiro = caixa.current?.querySelector<HTMLElement>(FOCAVEIS);
    (primeiro ?? caixa.current)?.focus();

    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        aoFechar();
        return;
      }
      if (e.key !== "Tab" || !caixa.current) return;
      const alvos = Array.from(caixa.current.querySelectorAll<HTMLElement>(FOCAVEIS)).filter(
        (el) => el.offsetParent !== null,
      );
      if (alvos.length === 0) return;
      const primeiroEl = alvos[0];
      const ultimo = alvos[alvos.length - 1];
      if (e.shiftKey && document.activeElement === primeiroEl) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primeiroEl.focus();
      }
    };

    document.addEventListener("keydown", aoTeclar);
    return () => {
      document.removeEventListener("keydown", aoTeclar);
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      anterior.current?.focus?.();
    };
  }, [aberto, aoFechar]);

  if (!aberto) return null;

  return (
    <div className="fixed inset-0 z-50" role="presentation">
      <div
        className="veu absolute inset-0 bg-ink/25 backdrop-blur-[2px]"
        onClick={aoFechar}
        aria-hidden
      />
      <div
        ref={caixa}
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        tabIndex={-1}
        className={`painel-conteudo absolute inset-x-0 bottom-0 top-0 flex flex-col
          bg-paper shadow-[0_0_60px_rgba(28,27,24,0.18)] outline-none
          sm:inset-y-0 sm:left-auto sm:right-0 sm:w-full ${largura}`}
      >
        {children}
      </div>
    </div>
  );
}

/** Botão de fechar padrão dos painéis. */
export function BotaoFechar({ aoFechar, rotulo }: { aoFechar: () => void; rotulo: string }) {
  return (
    <button
      type="button"
      onClick={aoFechar}
      aria-label={rotulo}
      className="rotulo -mr-2 px-2 py-1 text-ink-2 transition-colors hover:text-ink"
    >
      Fechar
    </button>
  );
}
