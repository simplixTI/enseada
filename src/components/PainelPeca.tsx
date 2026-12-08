"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { CORES, fotosDe, getModelo, getVariante, semFotoPropria } from "@/data/catalog";
import { brl, parcelas } from "@/lib/format";
import { useLoja } from "@/lib/loja";
import { Painel, BotaoFechar } from "./Painel";
import { SeletorCores } from "./SeletorCores";
import { Provisorio } from "./Marcador";

export function PainelPeca() {
  const { peca, fecharPeca, trocarCorDaPeca, adicionar, abrirSacola } = useLoja();
  const [indiceFoto, setIndiceFoto] = useState(0);
  const [aviso, setAviso] = useState<string | null>(null);
  const [link, setLink] = useState("");
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  const modelo = peca ? getModelo(peca.slug) : undefined;
  const cor = peca?.cor;
  const variante = modelo && cor ? getVariante(modelo, cor) : undefined;
  const esgotada = !variante || variante.estoque <= 0;

  // volta para a frente sempre que troca de peça ou de cor
  useEffect(() => setIndiceFoto(0), [peca?.slug, peca?.cor]);

  useEffect(() => {
    if (peca) setLink(`${window.location.origin}/peca/${peca.slug}?cor=${peca.cor}`);
  }, [peca]);

  useEffect(
    () => () => {
      if (temporizador.current) clearTimeout(temporizador.current);
    },
    [],
  );

  const mostrarAviso = (texto: string) => {
    setAviso(texto);
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setAviso(null), 2600);
  };

  if (!peca || !modelo || !cor) return null;

  const corNome = CORES[cor].nome;
  const fotos = fotosDe(modelo, cor);
  const fotoDeOutraCor = semFotoPropria(modelo, cor);
  const parcela = parcelas(modelo.precoCentavos);
  const textoCompartilhar = `${modelo.nome} · ${corNome} — enseada.studio`;

  const compartilhar = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: modelo.nome, text: textoCompartilhar, url: link });
        return;
      } catch {
        /* a cliente cancelou: cai no copiar */
      }
    }
    try {
      await navigator.clipboard.writeText(link);
      mostrarAviso("Link copiado.");
    } catch {
      mostrarAviso("Copie o link da barra de endereço.");
    }
  };

  return (
    <Painel
      aberto
      aoFechar={fecharPeca}
      titulo={`${modelo.nome}, cor ${corNome}`}
      largura="max-w-[620px]"
    >
      <div className="flex items-center justify-between border-b border-line px-5 py-3 sm:px-7">
        <p className="rotulo text-ink-3">{modelo.categoria}</p>
        <BotaoFechar aoFechar={fecharPeca} rotulo={`Fechar ${modelo.nome}`} />
      </div>

      <div className="rolagem-fina flex-1 overflow-y-auto overscroll-contain">
        {/* galeria: o quadro 3:4 é fixo, trocar cor ou foto não mexe no layout */}
        <div className="relative aspect-3/4 w-full bg-paper-2">
          <Image
            key={`${cor}-${indiceFoto}`}
            src={fotos[indiceFoto] ?? fotos[0]}
            alt={`${modelo.nome}, cor ${corNome} — foto ${indiceFoto + 1} de ${fotos.length}`}
            fill
            sizes="(min-width: 640px) 620px, 100vw"
            className="object-cover"
          />
        </div>

        {fotos.length > 1 && (
          <div className="flex gap-2 px-5 py-3 sm:px-7" role="group" aria-label="Fotos da peça">
            {fotos.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => setIndiceFoto(i)}
                aria-pressed={indiceFoto === i}
                aria-label={`Ver foto ${i + 1} de ${fotos.length}`}
                className={`relative h-20 w-16 overflow-hidden bg-paper-2 transition-opacity ${
                  indiceFoto === i ? "ring-1 ring-ink" : "opacity-65 hover:opacity-100"
                }`}
              >
                <Image src={src} alt="" aria-hidden fill sizes="64px" className="object-cover" />
              </button>
            ))}
          </div>
        )}

        <div className="px-5 pb-8 sm:px-7">
          <h2 className="titulo-editorial text-[2rem] sm:text-[2.4rem]">{modelo.nome}</h2>

          <p className="mt-2 text-[1.05rem] tabular-nums">
            {brl(modelo.precoCentavos)}
            <span className="ml-2 text-xs text-ink-3">
              ou {parcela.vezes}× de <Provisorio>{parcela.valor} sem juros</Provisorio>
            </span>
          </p>

          <p className="mt-4 max-w-[52ch] text-sm leading-relaxed text-ink-2">
            <Provisorio ativo={modelo.provisorio}>{modelo.descricao}</Provisorio>
          </p>

          {fotoDeOutraCor && (
            <p className="mt-3 text-xs text-ink-3">
              A foto é de outra cor desta mesma peça — a de {corNome.toLowerCase()} ainda
              está por vir.
            </p>
          )}

          <div className="mt-7">
            <p className="rotulo mb-2">
              Cor · <span className="text-ink">{corNome}</span>
              {esgotada && <span className="ml-2 text-alerta">esgotada</span>}
            </p>
            <SeletorCores
              modelo={modelo}
              cor={cor}
              aoTrocar={trocarCorDaPeca}
              tamanho="md"
            />
          </div>

          <dl className="mt-8 divide-y divide-line border-y border-line text-sm">
            <Linha rotulo="Tamanho" valor={modelo.tamanho} />
            <Linha rotulo="Tecido" valor={modelo.tecido} />
            <Linha rotulo="Composição" valor={modelo.composicao} />
            <Linha rotulo="Caimento" valor={modelo.caimento} />
            {modelo.medidas.map((m) => (
              <Linha key={m.rotulo} rotulo={m.rotulo} valor={m.valor} />
            ))}
            <Linha rotulo="Referência" valor={variante?.sku ?? "—"} />
          </dl>

          <p className="mt-3 text-xs text-ink-3">
            Peça de tamanho único. As medidas reais entram em{" "}
            <code className="text-ink-2">src/data/catalog.ts</code>.
          </p>

          {!esgotada && variante.estoque <= 3 && (
            <p className="mt-4 text-xs text-alerta">
              Últimas {variante.estoque} {variante.estoque === 1 ? "peça" : "peças"} nesta cor.
            </p>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2">
            <p className="rotulo text-ink-3">Compartilhar</p>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${textoCompartilhar}\n${link}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rotulo text-ink-2 underline-offset-4 transition-colors hover:text-mare hover:underline"
            >
              WhatsApp
            </a>
            <button
              type="button"
              onClick={compartilhar}
              className="rotulo text-ink-2 underline-offset-4 transition-colors hover:text-mare hover:underline"
            >
              Copiar link
            </button>
            <span aria-live="polite" className="text-xs text-mare">
              {aviso}
            </span>
          </div>
        </div>
      </div>

      <div className="border-t border-line bg-paper px-5 py-4 sm:px-7">
        <button
          type="button"
          disabled={esgotada}
          onClick={() => {
            if (!variante) return;
            adicionar(variante.sku);
            abrirSacola();
          }}
          className="w-full bg-ink py-4 text-[0.75rem] uppercase tracking-[0.18em] text-paper transition-colors hover:bg-mare-deep disabled:cursor-not-allowed disabled:bg-paper-3 disabled:text-ink-3"
        >
          {esgotada ? "Esgotado nesta cor" : "Adicionar à sacola"}
        </button>
      </div>
    </Painel>
  );
}

function Linha({ rotulo, valor }: { rotulo: string; valor: string | null }) {
  return (
    <div className="flex items-baseline justify-between gap-6 py-2.5">
      <dt className="rotulo text-ink-3">{rotulo}</dt>
      <dd className={`text-right ${valor ? "text-ink-2" : "text-ink-3 italic"}`}>
        {valor ?? <Provisorio>a confirmar</Provisorio>}
      </dd>
    </div>
  );
}
