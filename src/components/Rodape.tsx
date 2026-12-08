import { MARCA, RODAPE, SOBRE } from "@/data/content";
import { TextoMarca } from "./Marcador";

/**
 * Texto institucional.
 *
 * A primeira frase é o próprio título: ela já diz o que a marca é, e
 * repetir um rótulo acima dela só roubaria força. O corpo fica numa medida
 * de leitura confortável, e as duas frases que a marca destacou ganham
 * respiro e tamanho em vez de negrito.
 */
export function Sobre() {
  return (
    <section
      id="sobre"
      className="mx-auto mt-24 max-w-[1600px] px-4 sm:mt-32 sm:px-8"
      aria-label="Sobre a marca"
    >
      <div className="border-t border-line pt-14 sm:pt-20">
        <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-16 lg:gap-24">
          <h2 className="titulo-editorial max-w-[18ch] text-balance text-[clamp(1.9rem,4vw,3.2rem)]">
            <TextoMarca texto={SOBRE.abertura} />
          </h2>

          <div className="max-w-[68ch] text-[0.95rem] leading-[1.75] text-ink-2 sm:text-base">
            <div className="space-y-5">
              {SOBRE.paragrafos.map((p, i) => (
                <p key={i}>
                  <TextoMarca texto={p} />
                </p>
              ))}
            </div>

            <p className="titulo-editorial my-10 max-w-[22ch] text-[clamp(1.4rem,2.4vw,2rem)] text-ink">
              <TextoMarca texto={SOBRE.destaque} />
            </p>

            <div className="space-y-5">
              {SOBRE.continuacao.map((p, i) => (
                <p key={i}>
                  <TextoMarca texto={p} />
                </p>
              ))}
            </div>

            <p className="mt-10 text-ink">
              {SOBRE.fecho.map((linha, i) => (
                <span key={i} className="block">
                  <TextoMarca texto={linha} />
                </span>
              ))}
            </p>

            <p className="mt-10">
              <a
                href={MARCA.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rotulo border-b border-ink pb-0.5 text-ink transition-colors hover:border-mare hover:text-mare"
              >
                {MARCA.instagram.handle}
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Rodape() {
  const whatsapp = `https://wa.me/${MARCA.whatsapp.e164}`;

  return (
    <footer className="mt-24 border-t border-line bg-paper-2/60 sm:mt-32">
      <div className="mx-auto max-w-[1600px] px-4 py-14 sm:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {RODAPE.map((bloco) => (
            <div key={bloco.titulo}>
              <h3 className="rotulo mb-4 text-ink">{bloco.titulo}</h3>
              <ul className="space-y-2 text-sm text-ink-2">
                {bloco.itens.map((item, i) => (
                  <li key={i}>
                    {bloco.titulo === "Contato" && i === 0 ? (
                      <a
                        href={whatsapp}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline-offset-4 transition-colors hover:text-mare hover:underline"
                      >
                        <TextoMarca texto={item} />
                      </a>
                    ) : bloco.titulo === "Contato" && i === 1 ? (
                      <a
                        href={MARCA.instagram.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline-offset-4 transition-colors hover:text-mare hover:underline"
                      >
                        <TextoMarca texto={item} />
                      </a>
                    ) : (
                      <TextoMarca texto={item} />
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-end sm:justify-between">
          <p className="marca-tipo text-sm">{MARCA.nome}</p>
          <p className="max-w-[48ch] text-xs leading-relaxed text-ink-3">
            <span className="text-mare">°</span> marca o conteúdo provisório desta prévia:
            textos, preços e fotos de demonstração, a trocar pelos materiais da marca.
          </p>
        </div>
      </div>
    </footer>
  );
}
