import type { LinhaClassificacao, RodadaClassificacao } from '../shared/types/classificacao.ts';

export interface RodadaDaEvolucao {
  rodada: number;
  /** "R8", ou "R8*" quando faltam jogos até a rodada. */
  rotulo: string;
  /** Nulo quando a rodada não tem resultado nem tabela publicada. */
  tipo: RodadaClassificacao['tipo'] | null;
  /** Jogos que faltam até a rodada. Zero na publicada: a posição já é a oficial. */
  faltam: number;
  linhas: LinhaClassificacao[];
}

/** Todas as rodadas, da primeira à última com dados. Vazia antes da estreia. */
export function montarEvolucao(rodadas: readonly RodadaClassificacao[]): RodadaDaEvolucao[] {
  const porNumero = new Map(rodadas.map((r) => [r.rodada, r]));
  const ultima = Math.max(0, ...rodadas.map((r) => r.rodada ?? 0));
  return Array.from({ length: ultima }, (_, i) => {
    const rodada = i + 1;
    const dados = porNumero.get(rodada);
    const faltam = dados?.tipo === 'calculada' ? dados.jogosPendentes : 0;
    return { rodada, rotulo: `R${rodada}${faltam ? '*' : ''}`, tipo: dados?.tipo ?? null, faltam, linhas: dados?.linhas ?? [] };
  });
}

/** Linha do clube em cada rodada; nula nas rodadas sem dados. */
export const linhasDoClube = (evolucao: readonly RodadaDaEvolucao[], clubeId: string): (LinhaClassificacao | null)[] =>
  evolucao.map(({ linhas }) => linhas.find((l) => l.clubeId === clubeId) ?? null);

/** Clube de cada um dos três lugares de destaque. Cada lugar tem cor e marcador fixos. */
export type Destaques = readonly [string | null, string | null, string | null];

export function destaquesIniciais(rodadas: readonly RodadaClassificacao[], rodadaInicial: number | null): Destaques {
  const [a, b, c] = rodadas.find((r) => r.rodada === rodadaInicial)?.linhas ?? [];
  return [a?.clubeId ?? null, b?.clubeId ?? null, c?.clubeId ?? null];
}

/** Retira o clube ou o põe no primeiro lugar livre; sem lugar livre, ele substitui o terceiro. */
export function alternarDestaque([a, b, c]: Destaques, clubeId: string): Destaques {
  if (a === clubeId) return [null, b, c];
  if (b === clubeId) return [a, null, c];
  if (c === clubeId) return [a, b, null];
  if (a === null) return [clubeId, b, c];
  if (b === null) return [a, clubeId, c];
  return [a, b, clubeId];
}
