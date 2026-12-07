"use client";

/**
 * Estado da loja: sacola (persistida) + qual painel esta aberto.
 *
 * O painel de peca nao usa o router: ele troca a URL com history.pushState.
 * Assim a posicao da vitrine nunca se perde ao abrir e fechar uma peca, e o
 * link continua compartilhavel (/peca/<slug>?cor=<cor>).
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  CORES,
  MODELOS,
  type CorSlug,
  type Modelo,
  type Variante,
  getModelo,
  porSku,
  resolverCor,
} from "@/data/catalog";

const CHAVE = "enseada.sacola.v1";
const MARCA_HISTORICO = "enseada:peca";

export interface ItemSacola {
  sku: string;
  quantidade: number;
}

export interface ItemDetalhado extends ItemSacola {
  modelo: Modelo;
  variante: Variante;
  corNome: string;
  subtotalCentavos: number;
  maximo: number;
}

export interface PecaAberta {
  slug: string;
  cor: CorSlug;
}

interface Loja {
  itens: ItemSacola[];
  detalhados: ItemDetalhado[];
  quantidadeTotal: number;
  subtotalCentavos: number;
  carregada: boolean;
  adicionar: (sku: string, quantidade?: number) => void;
  definirQuantidade: (sku: string, quantidade: number) => void;
  ajustarQuantidade: (sku: string, passo: number) => void;
  remover: (sku: string) => void;
  esvaziar: () => void;
  sacolaAberta: boolean;
  abrirSacola: () => void;
  fecharSacola: () => void;
  peca: PecaAberta | null;
  abrirPeca: (slug: string, cor: CorSlug) => void;
  trocarCorDaPeca: (cor: CorSlug) => void;
  fecharPeca: () => void;
}

const Contexto = createContext<Loja | null>(null);

const ler = (): ItemSacola[] => {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (!bruto) return [];
    const dados: unknown = JSON.parse(bruto);
    if (!Array.isArray(dados)) return [];
    return dados
      .filter(
        (i): i is ItemSacola =>
          typeof i === "object" && i !== null && typeof (i as ItemSacola).sku === "string",
      )
      .map((i) => ({ sku: i.sku, quantidade: Math.max(1, Math.floor(Number(i.quantidade) || 1)) }))
      .filter((i) => porSku(i.sku)); // descarta SKU que saiu do catálogo
  } catch {
    return [];
  }
};

/** Le o caminho atual e devolve a peca correspondente, se houver. */
const pecaDaUrl = (): PecaAberta | null => {
  const m = /^\/peca\/([^/?#]+)/.exec(window.location.pathname);
  if (!m) return null;
  const modelo = getModelo(decodeURIComponent(m[1]));
  if (!modelo) return null;
  const cor = new URLSearchParams(window.location.search).get("cor");
  return { slug: modelo.slug, cor: resolverCor(modelo, cor) };
};

export function ProvedorLoja({
  pecaInicial = null,
  children,
}: {
  pecaInicial?: PecaAberta | null;
  children: React.ReactNode;
}) {
  const [itens, setItens] = useState<ItemSacola[]>([]);
  const [carregada, setCarregada] = useState(false);
  const [sacolaAberta, setSacolaAberta] = useState(false);
  const [peca, setPeca] = useState<PecaAberta | null>(pecaInicial);
  /** true quando fomos nos que empilhamos a URL da peça. */
  const empilhou = useRef(false);

  useEffect(() => {
    setItens(ler());
    setCarregada(true);
    // link direto traz a cor no ?cor=, que o servidor não leu
    const daUrl = pecaDaUrl();
    if (daUrl) setPeca(daUrl);
  }, []);

  useEffect(() => {
    if (!carregada) return;
    try {
      localStorage.setItem(CHAVE, JSON.stringify(itens));
    } catch {
      /* navegador sem storage: a sacola vale só para esta sessão */
    }
  }, [itens, carregada]);

  // a cor da URL pode mudar sem o caminho mudar; sincroniza nos dois sentidos
  useEffect(() => {
    const aoVoltar = () => setPeca(pecaDaUrl());
    window.addEventListener("popstate", aoVoltar);
    return () => window.removeEventListener("popstate", aoVoltar);
  }, []);

  const adicionar = useCallback((sku: string, quantidade = 1) => {
    const achado = porSku(sku);
    if (!achado || achado.variante.estoque <= 0) return;
    setItens((atual) => {
      const existente = atual.find((i) => i.sku === sku);
      const alvo = Math.min(
        achado.variante.estoque,
        (existente?.quantidade ?? 0) + Math.max(1, quantidade),
      );
      return existente
        ? atual.map((i) => (i.sku === sku ? { ...i, quantidade: alvo } : i))
        : [...atual, { sku, quantidade: alvo }];
    });
  }, []);

  const definirQuantidade = useCallback((sku: string, quantidade: number) => {
    const achado = porSku(sku);
    if (!achado) return;
    setItens((atual) =>
      quantidade <= 0
        ? atual.filter((i) => i.sku !== sku)
        : atual.map((i) =>
            i.sku === sku
              ? { ...i, quantidade: Math.min(achado.variante.estoque, quantidade) }
              : i,
          ),
    );
  }, []);

  /** Soma/subtrai sem depender do valor renderizado: cliques rápidos não se perdem. */
  const ajustarQuantidade = useCallback((sku: string, passo: number) => {
    const achado = porSku(sku);
    if (!achado) return;
    setItens((atual) => {
      const item = atual.find((i) => i.sku === sku);
      if (!item) return atual;
      const alvo = Math.min(achado.variante.estoque, item.quantidade + passo);
      return alvo <= 0
        ? atual.filter((i) => i.sku !== sku)
        : atual.map((i) => (i.sku === sku ? { ...i, quantidade: alvo } : i));
    });
  }, []);

  const remover = useCallback(
    (sku: string) => setItens((atual) => atual.filter((i) => i.sku !== sku)),
    [],
  );

  const abrirPeca = useCallback((slug: string, cor: CorSlug) => {
    const modelo = getModelo(slug);
    if (!modelo) return;
    const alvo = { slug, cor: resolverCor(modelo, cor) };
    setPeca(alvo);
    setSacolaAberta(false);
    const url = `/peca/${alvo.slug}?cor=${alvo.cor}`;
    if (window.location.pathname.startsWith("/peca/")) {
      window.history.replaceState({ [MARCA_HISTORICO]: true }, "", url);
    } else {
      window.history.pushState({ [MARCA_HISTORICO]: true }, "", url);
      empilhou.current = true;
    }
  }, []);

  const trocarCorDaPeca = useCallback((cor: CorSlug) => {
    setPeca((atual) => {
      if (!atual) return atual;
      window.history.replaceState(
        window.history.state,
        "",
        `/peca/${atual.slug}?cor=${cor}`,
      );
      return { ...atual, cor };
    });
  }, []);

  const fecharPeca = useCallback(() => {
    setPeca(null);
    if (empilhou.current) {
      empilhou.current = false;
      window.history.back(); // volta para a vitrine, na mesma posição
    } else {
      window.history.replaceState(null, "", "/");
    }
  }, []);

  const detalhados = useMemo<ItemDetalhado[]>(
    () =>
      itens.flatMap((item) => {
        const achado = porSku(item.sku);
        if (!achado) return [];
        const quantidade = Math.min(item.quantidade, Math.max(1, achado.variante.estoque));
        return [
          {
            ...item,
            quantidade,
            modelo: achado.modelo,
            variante: achado.variante,
            corNome: CORES[achado.variante.cor].nome,
            subtotalCentavos: achado.modelo.precoCentavos * quantidade,
            maximo: achado.variante.estoque,
          },
        ];
      }),
    [itens],
  );

  const valor = useMemo<Loja>(
    () => ({
      itens,
      detalhados,
      quantidadeTotal: detalhados.reduce((t, i) => t + i.quantidade, 0),
      subtotalCentavos: detalhados.reduce((t, i) => t + i.subtotalCentavos, 0),
      carregada,
      adicionar,
      definirQuantidade,
      ajustarQuantidade,
      remover,
      esvaziar: () => setItens([]),
      sacolaAberta,
      abrirSacola: () => setSacolaAberta(true),
      fecharSacola: () => setSacolaAberta(false),
      peca,
      abrirPeca,
      trocarCorDaPeca,
      fecharPeca,
    }),
    [
      itens,
      detalhados,
      carregada,
      adicionar,
      definirQuantidade,
      ajustarQuantidade,
      remover,
      sacolaAberta,
      peca,
      abrirPeca,
      trocarCorDaPeca,
      fecharPeca,
    ],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useLoja() {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error("useLoja precisa estar dentro de <ProvedorLoja>");
  return ctx;
}

export const TOTAL_MODELOS = MODELOS.length;
