import { jogosSchema, type Jogos } from '../../shared/types/jogos.ts';

export async function buscarJogos(signal: AbortSignal): Promise<Jogos> {
  const resposta = await fetch('/api/jogos', { signal });
  if (!resposta.ok) throw new Error(`A API respondeu com o código ${resposta.status}.`);
  return jogosSchema.parse(await resposta.json());
}
