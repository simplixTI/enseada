import { MARCA, RODAPE, SOBRE } from "@/data/content";
import { TextoMarca } from "./Marcador";

export function Sobre() {
  return (
    <section
      id="sobre"
      className="mx-auto mt-24 max-w-[1600px] px-4 sm:mt-32 sm:px-8"
      aria-label="Sobre a marca"
    >
      <div className="grid gap-6 border-t border-line pt-12 md:grid-cols-[minmax(0,22ch)_1fr] md:gap-16">
        <h2 className="titulo-editorial text-[clamp(1.8rem,3.4vw,2.8rem)]">{SOBRE.titulo}</h2>
        <div className="max-w-[62ch] space-y-4 text-sm leading-relaxed text-ink-2 sm:text-base">
          {SOBRE.paragrafos.map((p, i) => (
            <p key={i}>
              <TextoMarca texto={p} />
            </p>
          ))}
          <p className="pt-2">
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
