import { simuladorSchema, type Simulador } from '../../shared/types/simulador.ts';

export async function buscarSimulador(signal: AbortSignal): Promise<Simulador> {
  const resposta = await fetch('/api/simulador', { signal });
  if (!resposta.ok) throw new Error(`A API respondeu com o código ${resposta.status}.`);
  return simuladorSchema.parse(await resposta.json());
}
