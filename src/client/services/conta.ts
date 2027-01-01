import { codigoRecusadoSchema, contaSchema, esperaSchema, type CodigoRecusado, type Conta } from '../../shared/types/conta.ts';

export async function buscarConta(signal?: AbortSignal): Promise<Conta> {
  const resposta = await fetch('/api/conta', { signal });
  if (!resposta.ok) throw new Error(`A API respondeu com o código ${resposta.status}.`);
  return contaSchema.parse(await resposta.json());
}

const enviar = (method: 'POST' | 'DELETE', url: string, corpo?: object) =>
  fetch(url, { method, ...(corpo && { headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) }) });

export type PedidoDeCodigo = { tipo: 'enviado' } | { tipo: 'espera'; segundos: number } | { tipo: 'falha' };

export async function pedirCodigo(email: string): Promise<PedidoDeCodigo> {
  try {
    const resposta = await enviar('POST', '/api/entrar/codigo', { email });
    if (resposta.ok) return { tipo: 'enviado' };
    if (resposta.status === 429) return { tipo: 'espera', segundos: esperaSchema.parse(await resposta.json()).esperaSegundos };
  } catch {
    // Sem rede ou com uma resposta ilegível: tratado como falha.
  }
  return { tipo: 'falha' };
}

/** Nulo quando o código está certo, e a sessão começou. */
export async function confirmarCodigo(codigo: string): Promise<CodigoRecusado | { motivo: 'falha' } | null> {
  try {
    const resposta = await enviar('POST', '/api/entrar/codigo/confirmar', { codigo });
    if (resposta.ok) return null;
    if (resposta.status === 400) return codigoRecusadoSchema.parse(await resposta.json());
  } catch {
    // Como acima.
  }
  return { motivo: 'falha' };
}

export async function sair(): Promise<boolean> {
  return (await enviar('POST', '/api/sair').catch(() => null))?.ok ?? false;
}

export async function excluirConta(): Promise<'excluida' | 'sem-sessao' | 'falha'> {
  const resposta = await enviar('DELETE', '/api/conta').catch(() => null);
  if (resposta?.ok) return 'excluida';
  return resposta?.status === 401 ? 'sem-sessao' : 'falha';
}
