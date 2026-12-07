/**
 * CALCULO DE FRETE - tabela PROVISORIA por faixa de CEP.
 *
 * Troque `calcularFrete` pela chamada da transportadora (Melhor Envio, Correios,
 * Frenet...) quando a conta estiver configurada. A assinatura pode continuar
 * a mesma: ela ja e usada pelo checkout e pela API.
 */
import { somenteDigitos } from "./format";

export interface OpcaoFrete {
  id: string;
  nome: string;
  prazo: string;
  valorCentavos: number;
}

/** Acima deste subtotal o frete sai de graca (valor provisorio). */
export const FRETE_GRATIS_ACIMA_DE = 90000;

const FAIXAS: { ate: number; regiao: string; pac: number; expresso: number }[] = [
  { ate: 29999, regiao: "Sudeste", pac: 2490, expresso: 3990 },
  { ate: 49999, regiao: "Sul e Centro-Oeste", pac: 3290, expresso: 4990 },
  { ate: 69999, regiao: "Nordeste", pac: 3890, expresso: 5890 },
  { ate: 99999999, regiao: "Norte", pac: 4490, expresso: 6890 },
];

export const cepValido = (cep: string) => somenteDigitos(cep).length === 8;

export function calcularFrete(cep: string, subtotalCentavos: number): OpcaoFrete[] {
  if (!cepValido(cep)) return [];
  const numero = Number(somenteDigitos(cep).slice(0, 5)); // faixa pelo prefixo
  const faixa = FAIXAS.find((f) => numero <= f.ate) ?? FAIXAS[FAIXAS.length - 1];
  const gratis = subtotalCentavos >= FRETE_GRATIS_ACIMA_DE;
  return [
    {
      id: "economico",
      nome: `Econômico · ${faixa.regiao}`,
      prazo: "5 a 9 dias úteis",
      valorCentavos: gratis ? 0 : faixa.pac,
    },
    {
      id: "expresso",
      nome: `Expresso · ${faixa.regiao}`,
      prazo: "2 a 4 dias úteis",
      valorCentavos: faixa.expresso,
    },
  ];
}
