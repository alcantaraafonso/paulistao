import { statusSchema, type Status } from '../../shared/types/status.ts';

export async function buscarStatus(signal: AbortSignal): Promise<Status> {
  const resposta = await fetch('/api/status', { signal });
  if (!resposta.ok) throw new Error(`A API respondeu com o código ${resposta.status}.`);
  return statusSchema.parse(await resposta.json());
}
