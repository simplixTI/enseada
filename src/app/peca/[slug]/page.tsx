import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Loja } from "@/components/Loja";
import { MODELOS, corPadrao, fotoDe, getModelo } from "@/data/catalog";
import { brl } from "@/lib/format";
import { provedorConfigurado } from "@/lib/pagamento";

/**
 * Link próprio de cada modelo, para mandar no Instagram e no WhatsApp.
 *
 * A página é a loja inteira com o painel da peça já aberto: a cliente escolhe
 * a cor e põe na sacola sem sair daqui. A cor vem do `?cor=` e é lida no
 * cliente, então a rota continua estática (uma por modelo).
 */
export function generateStaticParams() {
  return MODELOS.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: PageProps<"/peca/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const modelo = getModelo(slug);
  if (!modelo) return {};

  const imagem = fotoDe(modelo, corPadrao(modelo), 0);
  const descricao = `${modelo.tamanho} · ${brl(modelo.precoCentavos)} · ${modelo.variantes.length} cores.`;

  return {
    title: modelo.nome,
    description: descricao,
    alternates: { canonical: `/peca/${modelo.slug}` },
    openGraph: {
      type: "website",
      title: `${modelo.nome} · enseada.studio`,
      description: descricao,
      images: [{ url: imagem, width: 1080, height: 1440, alt: modelo.nome }],
    },
    twitter: { card: "summary_large_image", images: [imagem] },
  };
}

export default async function PaginaPeca({ params }: PageProps<"/peca/[slug]">) {
  const { slug } = await params;
  const modelo = getModelo(slug);
  if (!modelo) notFound();

  return (
    <Loja
      demonstracao={!provedorConfigurado()}
      pecaInicial={{ slug: modelo.slug, cor: corPadrao(modelo) }}
    />
  );
}
