import { clubesSchema, paginaClubeSchema, type Clubes, type PaginaClube } from '../../shared/types/clubes.ts';

export async function buscarClubes(signal: AbortSignal): Promise<Clubes> {
  const resposta = await fetch('/api/clubes', { signal });
  if (!resposta.ok) throw new Error(`A API respondeu com o código ${resposta.status}.`);
  return clubesSchema.parse(await resposta.json());
}

/** Nulo se o clube não existe, o que não é uma falha. */
export async function buscarClube(id: string, signal: AbortSignal): Promise<PaginaClube | null> {
  const resposta = await fetch(`/api/clubes/${encodeURIComponent(id)}`, { signal });
  if (resposta.status === 404) return null;
  if (!resposta.ok) throw new Error(`A API respondeu com o código ${resposta.status}.`);
  return paginaClubeSchema.parse(await resposta.json());
}
