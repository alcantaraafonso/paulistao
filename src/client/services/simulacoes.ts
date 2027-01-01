import { listaSimulacoesSchema, resumoSimulacaoSchema, simulacaoSchema, type DadosSimulacao, type ResumoSimulacao, type Simulacao } from '../../shared/types/simulacoes.ts';

const URL_BASE = '/api/simulacoes';
const PRAZO = 10_000;

/** `invalida`: um jogo ou a rodada mudou na tabela. `falha` inclui a falta de resposta no prazo. */
export type Recusa = { tipo: 'invalida' | 'sem-sessao' | 'nao-encontrada' | 'limite' | 'falha' };
export type Salvamento = { tipo: 'salva'; simulacao: ResumoSimulacao } | Recusa;
export type Abertura = { tipo: 'aberta'; simulacao: Simulacao } | Recusa;
export type Exclusao = { tipo: 'excluida' } | Recusa;

const RECUSAS: Partial<Record<number, Recusa['tipo']>> = { 400: 'invalida', 401: 'sem-sessao', 404: 'nao-encontrada', 409: 'limite' };

async function pedir<T>(method: string, url: string, ler: (resposta: Response) => Promise<T>, corpo?: object, signal?: AbortSignal): Promise<T | Recusa> {
  const prazo = AbortSignal.timeout(PRAZO);
  try {
    const resposta = await fetch(url, {
      method, signal: signal ? AbortSignal.any([signal, prazo]) : prazo, ...(corpo && { headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) }),
    });
    return resposta.ok ? await ler(resposta) : { tipo: RECUSAS[resposta.status] ?? 'falha' };
  } catch {
    // Sem rede, fora do prazo ou com uma resposta ilegível.
    return { tipo: 'falha' };
  }
}

/** Nulo quando a sessão não vale mais. */
export async function listarSimulacoes(signal: AbortSignal): Promise<ResumoSimulacao[] | null> {
  const resposta = await fetch(URL_BASE, { signal });
  if (resposta.status === 401) return null;
  if (!resposta.ok) throw new Error(`A API respondeu com o código ${resposta.status}.`);
  return listaSimulacoesSchema.parse(await resposta.json());
}

/** Cria ou, com `id`, substitui. */
export const salvarSimulacao = (id: string | null, dados: DadosSimulacao): Promise<Salvamento> =>
  pedir(id ? 'PUT' : 'POST', id ? `${URL_BASE}/${id}` : URL_BASE, async (r): Promise<Salvamento> => ({ tipo: 'salva', simulacao: resumoSimulacaoSchema.parse(await r.json()) }), dados);

export const abrirSimulacao = (id: string, signal: AbortSignal): Promise<Abertura> =>
  pedir('GET', `${URL_BASE}/${id}`, async (r): Promise<Abertura> => ({ tipo: 'aberta', simulacao: simulacaoSchema.parse(await r.json()) }), undefined, signal);

export const excluirSimulacao = (id: string): Promise<Exclusao> => pedir('DELETE', `${URL_BASE}/${id}`, async (): Promise<Exclusao> => ({ tipo: 'excluida' }));
