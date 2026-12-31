import { inicioSchema, type Inicio } from '../../shared/types/inicio.ts';

export async function buscarInicio(signal: AbortSignal): Promise<Inicio> {
  const resposta = await fetch('/api/inicio', { signal });
  if (!resposta.ok) throw new Error(`A API respondeu com o código ${resposta.status}.`);
  return inicioSchema.parse(await resposta.json());
}
