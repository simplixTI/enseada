export const brl = (centavos: number) =>
  (centavos / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
  });

/** Parcelamento exibido na vitrine (sem juros, informativo). */
export const parcelas = (centavos: number, vezes = 6) => {
  const n = Math.max(1, Math.min(vezes, Math.floor(centavos / 3000) || 1));
  return { vezes: n, valor: brl(Math.round(centavos / n)) };
};

export const somenteDigitos = (v: string) => v.replace(/\D+/g, "");

export const formatarCep = (v: string) => {
  const d = somenteDigitos(v).slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
};
