import { classificacaoSchema, type Classificacao } from '../../shared/types/classificacao.ts';

export async function buscarClassificacao(signal: AbortSignal): Promise<Classificacao> {
  const resposta = await fetch('/api/classificacao', { signal });
  if (!resposta.ok) throw new Error(`A API respondeu com o código ${resposta.status}.`);
  return classificacaoSchema.parse(await resposta.json());
}
