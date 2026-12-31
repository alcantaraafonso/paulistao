import { rankingSchema, type Ranking } from '../../shared/types/ranking.ts';

export async function buscarRanking(signal: AbortSignal): Promise<Ranking> {
  const resposta = await fetch('/api/ranking', { signal });
  if (!resposta.ok) throw new Error(`A API respondeu com o código ${resposta.status}.`);
  return rankingSchema.parse(await resposta.json());
}
