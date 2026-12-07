import type { Texto } from "@/data/content";

/** Envolve um conteúdo provisório e deixa isso explícito (visual + leitor de tela). */
export function Provisorio({
  children,
  ativo = true,
  className = "",
}: {
  children: React.ReactNode;
  ativo?: boolean;
  className?: string;
}) {
  if (!ativo) return <span className={className}>{children}</span>;
  return (
    <span className={`provisorio ${className}`}>
      {children}
      <span className="sr-only"> (conteúdo provisório)</span>
    </span>
  );
}

/** Renderiza um texto do content.ts marcando-o quando for provisório. */
export function TextoMarca({ texto, className }: { texto: Texto; className?: string }) {
  return (
    <Provisorio ativo={texto.fonte === "provisorio"} className={className}>
      {texto.valor}
    </Provisorio>
  );
}
