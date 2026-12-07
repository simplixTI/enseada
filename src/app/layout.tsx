import type { Metadata } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";
import { MARCA } from "@/data/content";

const display = Cormorant_Garamond({
  variable: "--fonte-display",
  subsets: ["latin"],
  weight: ["300", "400"],
  display: "swap",
});

const ui = Jost({
  variable: "--fonte-ui",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://enseada.studio"),
  title: {
    default: `${MARCA.nome} — do mar à cidade`,
    template: `%s · ${MARCA.nome}`,
  },
  description: MARCA.bio.valor,
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: MARCA.nome,
    title: `${MARCA.nome} — do mar à cidade`,
    description: MARCA.bio.valor,
    images: ["/fotos/campanha/abertura-desktop.jpg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${ui.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-paper text-ink">{children}</body>
    </html>
  );
}
