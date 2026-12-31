/** Critérios de desempate aceitos no regulamento. A ordem de aplicação vem dele, não desta lista. */
export const CRITERIOS = ['vitorias', 'saldoGols', 'golsPro', 'golsContra', 'menosVermelhos', 'menosAmarelos', 'sorteio'] as const;
export type CriterioDesempate = (typeof CRITERIOS)[number];

interface Numeros {
  vitorias: number;
  saldoGols: number;
  golsPro: number;
  golsContra: number;
  /** Nulos quando falta o registro de cartões de algum jogo do clube. */
  vermelhos: number | null;
  amarelos: number | null;
}

const menor = (valor: number | null) => (valor === null ? null : -valor);

/** `valor`: o maior fica à frente; nulo quando o critério não pode ser aplicado. */
export const DESEMPATES: Record<CriterioDesempate, { nome: string; valor: (n: Numeros) => number | null }> = {
  vitorias: { nome: 'Maior número de vitórias', valor: (n) => n.vitorias },
  saldoGols: { nome: 'Maior saldo de gols', valor: (n) => n.saldoGols },
  golsPro: { nome: 'Maior número de gols marcados', valor: (n) => n.golsPro },
  golsContra: { nome: 'Menor número de gols sofridos', valor: (n) => menor(n.golsContra) },
  menosVermelhos: { nome: 'Menor número de cartões vermelhos', valor: (n) => menor(n.vermelhos) },
  menosAmarelos: { nome: 'Menor número de cartões amarelos', valor: (n) => menor(n.amarelos) },
  sorteio: { nome: 'Sorteio público na sede da FPF', valor: () => null },
};
