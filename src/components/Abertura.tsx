import Image from "next/image";
import { ABERTURA } from "@/data/content";

/**
 * Campanha de abertura: uma foto só, de tela cheia.
 *
 * A foto é retrato e foi alargada no pré-processamento (só o fundo estica,
 * a peça não), então ela cobre a tela sem zoom e sem cortar a roupa.
 *
 * No celular ocupa 76svh de propósito: a vitrine já começa a aparecer logo
 * abaixo. A entrada é um gesto só — a foto abre e o texto assenta em
 * seguida; sem animação, a abertura já está montada.
 */
export function Abertura() {
  return (
    <section className="abertura relative -mt-14 overflow-hidden sm:-mt-16" aria-label="Campanha">
      <div className="relative h-[76svh] min-h-[520px] w-full sm:h-[100svh] sm:min-h-[640px]">
        <figure className="quadro absolute inset-0 overflow-hidden bg-paper-2">
          <Image
            src="/fotos/campanha/abertura.jpg"
            alt="Macacão Ilha na cor areia, fotografado no cais"
            fill
            sizes="100vw"
            preload
            fetchPriority="high"
            className="object-cover object-[50%_40%] max-sm:hidden"
          />
          <Image
            src="/fotos/campanha/abertura-mobile.jpg"
            alt="Macacão Ilha na cor areia, fotografado no cais"
            fill
            sizes="100vw"
            preload
            fetchPriority="high"
            className="object-cover object-[52%_24%] sm:hidden"
          />
        </figure>

        {/* a base escurece só o necessário para o texto ter contraste */}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 z-[5] h-[58%] bg-gradient-to-t from-ink/80 via-ink/32 to-transparent"
        />

        <div className="pointer-events-none absolute inset-0 z-10 flex items-end">
          <div className="mx-auto w-full max-w-[1600px] px-4 pb-10 sm:px-8 sm:pb-16">
            <h1 className="entrada-texto titulo-editorial max-w-[11ch] text-balance text-[clamp(3.2rem,10vw,6rem)] text-paper">
              {ABERTURA.titulo.valor}
            </h1>
            <p className="entrada-texto mt-5 max-w-[36ch] text-sm leading-relaxed text-paper/85 sm:text-base">
              {ABERTURA.texto.valor}
            </p>
            <a
              href="#colecao"
              className="entrada-texto pointer-events-auto mt-8 inline-flex items-center gap-2 border-b border-paper/70 pb-1 text-[0.6875rem] uppercase tracking-[0.18em] text-paper transition-[gap,border-color] duration-300 hover:gap-4 hover:border-paper"
            >
              {ABERTURA.cta}
              <span aria-hidden>→</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
