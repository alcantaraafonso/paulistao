import { useSyncExternalStore } from 'react';
import { z } from 'zod';
import type { DadosSimulacao, Simulacao } from '../shared/types/simulacoes.ts';
import { salvarSimulacao, type Recusa, type Salvamento } from './services/simulacoes.ts';
import { aceitaGols, comecado, paraCampos, type Placares } from './simulacao.ts';

const gols = z.string().refine(aceitaGols);
const rascunhoSchema = z.object({
  placares: z.record(z.string(), z.object({ mandante: gols, visitante: gols })),
  /** Rodada escolhida; nula para usar a de abertura. */
  rodada: z.number().int().positive().nullable(),
  /** Nome digitado e ainda não salvo. */
  nome: z.string().nullable(),
  /** Simulação salva que está aberta. */
  simulacao: z.object({ id: z.string(), nome: z.string() }).nullable(),
  /** Há algo que se perderia ao abrir outra simulação. */
  alterado: z.boolean(),
});

type ConteudoDoRascunho = z.infer<typeof rascunhoSchema> & { placares: Placares };
/** `incompletos`: placares que ficaram de fora por terem só um dos lados. */
export type ResultadoDaGravacao = { tipo: 'salva'; nome: string; incompletos: number } | Recusa;

export interface EstadoDoRascunho {
  conteudo: ConteudoDoRascunho;
  gravando: boolean;
  /** Da última gravação, para quem saiu da página antes da resposta. */
  resultado: ResultadoDaGravacao | null;
  /** Falso quando o navegador não deixa guardar: o rascunho só dura até recarregar a página. */
  guardado: boolean;
}

interface Dependencias {
  armazem: Pick<Storage, 'getItem' | 'setItem'> | null;
  salvar: (id: string | null, dados: DadosSimulacao) => Promise<Salvamento>;
}

const CHAVE = 'simulador';
const NOVO: ConteudoDoRascunho = { placares: {}, rodada: null, nome: null, simulacao: null, alterado: false };
const preenchido = (placares: Placares) => Object.values(placares).some(comecado);

function ler(armazem: Dependencias['armazem']): ConteudoDoRascunho {
  try {
    return rascunhoSchema.parse(JSON.parse(armazem?.getItem(CHAVE) ?? ''));
  } catch {
    // Vazio, ilegível ou bloqueado pelo navegador.
    return NOVO;
  }
}

/** Dono do que está no simulador. Vive fora das páginas, para resistir à troca delas, e é copiado para a aba. */
export function criarRascunho({ armazem, salvar }: Dependencias) {
  const ouvintes = new Set<() => void>();
  let gravacao: Promise<void> | null = null;
  let estado: EstadoDoRascunho = { conteudo: ler(armazem), gravando: false, resultado: null, guardado: true };

  function guardar(conteudo: ConteudoDoRascunho): boolean {
    try {
      armazem?.setItem(CHAVE, JSON.stringify(conteudo));
      return armazem !== null;
    } catch {
      return false;
    }
  }
  function mudar({ conteudo, ...resto }: Partial<Omit<EstadoDoRascunho, 'conteudo'>> & { conteudo?: Partial<ConteudoDoRascunho> }) {
    estado = { ...estado, ...resto };
    if (conteudo) {
      estado.conteudo = { ...estado.conteudo, ...conteudo };
      estado.guardado = guardar(estado.conteudo);
    }
    for (const avisar of ouvintes) avisar();
  }
  estado.guardado = guardar(estado.conteudo);

  /** A confirmação de que salvou deixa de valer na primeira mudança; uma falha continua à vista. */
  const semConfirmacao = () => (estado.resultado?.tipo === 'salva' ? null : estado.resultado);

  async function gravar(dados: DadosSimulacao, incompletos: number, comoNova: boolean) {
    const enviado = estado.conteudo;
    const r = await salvar(comoNova ? null : (enviado.simulacao?.id ?? null), dados);
    const { conteudo } = estado;
    if (r.tipo === 'salva') {
      const mesmoNome = conteudo.nome === enviado.nome;
      const alterado = incompletos > 0 || !mesmoNome || conteudo.placares !== enviado.placares;
      const { id, nome } = r.simulacao;
      return mudar({ gravando: false, resultado: { tipo: 'salva', nome, incompletos }, conteudo: { simulacao: { id, nome }, nome: mesmoNome ? null : conteudo.nome, alterado } });
    }
    mudar({
      gravando: false, resultado: r,
      // Excluída em outro lugar: o que está na tela pode ser a única cópia.
      ...(r.tipo === 'nao-encontrada' && { conteudo: { simulacao: null, nome: conteudo.nome ?? dados.nome, alterado: preenchido(conteudo.placares) } }),
    });
  }

  return {
    ler: () => estado,
    assinar(ouvinte: () => void) {
      ouvintes.add(ouvinte);
      return () => { ouvintes.delete(ouvinte); };
    },

    mudarPlacares: (placares: Placares) =>
      mudar({ resultado: semConfirmacao(), conteudo: { placares, alterado: estado.conteudo.simulacao !== null || preenchido(placares) } }),
    mudarRodada: (rodada: number) => mudar({ conteudo: { rodada } }),
    mudarNome: (nome: string) => mudar({ resultado: semConfirmacao(), conteudo: { nome, alterado: estado.conteudo.alterado || estado.conteudo.simulacao !== null } }),

    abrir: ({ id, nome, rodada, placares }: Simulacao) =>
      mudar({ resultado: null, conteudo: { placares: paraCampos(placares), rodada, nome: null, simulacao: { id, nome }, alterado: false } }),
    novo: () => mudar({ resultado: null, conteudo: NOVO }),
    /** Mantém os placares, sem o nome, como uma simulação não salva. Com `id`, só se for essa a aberta. */
    desligar(id?: string) {
      const { simulacao, placares } = estado.conteudo;
      if (id === undefined || id === simulacao?.id) mudar({ resultado: null, conteudo: { simulacao: null, nome: null, alterado: preenchido(placares) } });
    },

    /** Um segundo pedido durante a gravação é ignorado. */
    salvar(dados: DadosSimulacao, { incompletos, comoNova }: { incompletos: number; comoNova: boolean }): Promise<void> {
      if (gravacao) return gravacao;
      mudar({ gravando: true, resultado: null });
      gravacao = gravar(dados, incompletos, comoNova).finally(() => { gravacao = null; });
      return gravacao;
    },
    /** Quem troca a simulação espera a gravação em andamento, que tem prazo. */
    aguardarGravacao: (): Promise<void> => gravacao ?? Promise.resolve(),
    esquecerResultado: () => mudar({ resultado: null }),
  };
}

function armazemDaAba(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

export const rascunho = criarRascunho({ armazem: armazemDaAba(), salvar: salvarSimulacao });
export const useRascunho = () => useSyncExternalStore(rascunho.assinar, rascunho.ler);

/** Espera a gravação em andamento e, se ainda houver algo a perder, pede confirmação. */
export async function podeTrocar(pergunta: string, desistiu: () => boolean): Promise<boolean> {
  const { gravando } = rascunho.ler();
  await rascunho.aguardarGravacao();
  if (desistiu()) return false;
  const { conteudo, resultado } = rascunho.ler();
  if (!conteudo.alterado) return true;
  const falhou = gravando && resultado?.tipo !== 'salva';
  return window.confirm(`${falhou ? 'Não foi possível salvar: os placares do simulador não foram salvos.' : 'Há alterações não salvas no simulador.'} ${pergunta}`);
}
