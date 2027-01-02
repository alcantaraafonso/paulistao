import { useSyncExternalStore } from 'react';
import { z } from 'zod';
import { mataMataSalvoSchema, placarMataMataSchema, type DadosSimulacao, type Simulacao } from '../shared/types/simulacoes.ts';
import { MATA_MATA_VAZIO, mataMataParaCampos, temMataMata, type MataMata } from './mata-mata.ts';
import { salvarSimulacao, type Recusa, type Salvamento } from './services/simulacoes.ts';
import { aceitaGols, comecado, completo, paraCampos, type Placares } from './simulacao.ts';

const gols = z.string().refine(aceitaGols);
const rascunhoSchema = z.object({
  placares: z.record(z.string(), z.object({ mandante: gols, visitante: gols })),
  /** Vazio, se a aba foi guardada por uma versão sem o mata-mata: os placares dela não podem se perder. */
  mataMata: mataMataSalvoSchema
    .extend({ placares: z.array(placarMataMataSchema.omit({ golsMandante: true, golsVisitante: true }).extend({ mandante: gols, visitante: gols })) })
    .default({ ...MATA_MATA_VAZIO, placares: [], escolhas: [] }),
  /** O mata-mata mudou desde que a simulação foi aberta ou salva. */
  mataMataAlterado: z.boolean().default(false),
  /** Rodada escolhida; nula para usar a de abertura. */
  rodada: z.number().int().positive().nullable(),
  /** Nome digitado e ainda não salvo. */
  nome: z.string().nullable(),
  /** Simulação salva que está aberta. */
  simulacao: z.object({ id: z.string(), nome: z.string() }).nullable(),
  /** Há algo que se perderia ao abrir outra simulação. */
  alterado: z.boolean(),
});

type ConteudoDoRascunho = Omit<z.infer<typeof rascunhoSchema>, 'placares' | 'mataMata'> & { placares: Placares; mataMata: MataMata };
export type FalhaAoSalvar = Recusa['tipo'];

export interface EstadoDoRascunho {
  conteudo: ConteudoDoRascunho;
  gravando: boolean;
  /** Da última gravação, até a próxima ação, inclusive para quem saiu da página antes da resposta. */
  falha: FalhaAoSalvar | null;
  /** Falso quando o navegador não deixa guardar: o rascunho só dura até recarregar a página. */
  guardado: boolean;
}

interface Dependencias {
  armazem: Pick<Storage, 'getItem' | 'setItem'> | null;
  salvar: (id: string | null, dados: DadosSimulacao) => Promise<Salvamento>;
}

const CHAVE = 'simulador';
const NOVO: ConteudoDoRascunho = { placares: {}, mataMata: MATA_MATA_VAZIO, mataMataAlterado: false, rodada: null, nome: null, simulacao: null, alterado: false };
const preenchido = ({ placares, mataMata }: Pick<ConteudoDoRascunho, 'placares' | 'mataMata'>) => Object.values(placares).some(comecado) || temMataMata(mataMata);

/**
 * Se o pedido deve deixar o mata-mata como está na conta. Com a seção oculta, não há como descartar o que cita um clube ou
 * confronto que deixou de existir, e enviá-lo de volta impediria salvar o restante. O que mudou na aba é enviado, para não se perder,
 * e também o de uma simulação sem placares das rodadas, porque o pedido precisa ter ao menos um.
 */
export const mantemMataMataSalvo = ({ simulacao, mataMataAlterado, placares }: Pick<ConteudoDoRascunho, 'simulacao' | 'mataMataAlterado' | 'placares'>, oculto: boolean) =>
  oculto && simulacao !== null && !mataMataAlterado && Object.values(placares).some(completo);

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
  let gravacao: Promise<boolean> | null = null;
  let estado: EstadoDoRascunho = { conteudo: ler(armazem), gravando: false, falha: null, guardado: true };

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

  async function gravar(dados: DadosSimulacao, incompletos: number): Promise<boolean> {
    const enviado = estado.conteudo;
    const r = await salvar(enviado.simulacao?.id ?? null, dados);
    const { conteudo } = estado;
    if (r.tipo === 'salva') {
      const mesmoNome = conteudo.nome === enviado.nome;
      const mataMataAlterado = conteudo.mataMata !== enviado.mataMata;
      const alterado = incompletos > 0 || !mesmoNome || conteudo.placares !== enviado.placares || mataMataAlterado;
      const { id, nome } = r.simulacao;
      mudar({ gravando: false, conteudo: { simulacao: { id, nome }, nome: mesmoNome ? null : conteudo.nome, mataMataAlterado, alterado } });
      return true;
    }
    mudar({
      gravando: false, falha: r.tipo,
      // Excluída em outro lugar: o que está na tela pode ser a única cópia.
      ...(r.tipo === 'nao-encontrada' && { conteudo: { simulacao: null, nome: conteudo.nome ?? dados.nome, alterado: preenchido(conteudo) } }),
    });
    return false;
  }

  function preencher(parte: Partial<Pick<ConteudoDoRascunho, 'placares' | 'mataMata'>>) {
    const mataMataAlterado = estado.conteudo.mataMataAlterado || parte.mataMata !== undefined;
    mudar({ conteudo: { ...parte, mataMataAlterado, alterado: estado.conteudo.simulacao !== null || preenchido({ ...estado.conteudo, ...parte }) } });
  }

  return {
    ler: () => estado,
    assinar(ouvinte: () => void) {
      ouvintes.add(ouvinte);
      return () => { ouvintes.delete(ouvinte); };
    },

    mudarPlacares: (placares: Placares) => preencher({ placares }),
    mudarMataMata: (mataMata: MataMata) => preencher({ mataMata }),
    /** As duas partes de uma vez: uma limpeza que apaga tudo não passa por um estado pela metade. */
    limpar: () => preencher({ placares: {}, mataMata: MATA_MATA_VAZIO }),
    mudarRodada: (rodada: number) => mudar({ conteudo: { rodada } }),
    mudarNome: (nome: string) => mudar({ conteudo: { nome, alterado: estado.conteudo.alterado || estado.conteudo.simulacao !== null } }),

    abrir: ({ id, nome, rodada, placares, mataMata }: Simulacao) =>
      mudar({ falha: null, conteudo: { placares: paraCampos(placares), mataMata: mataMataParaCampos(mataMata), mataMataAlterado: false, rodada, nome: null, simulacao: { id, nome }, alterado: false } }),
    novo: () => mudar({ falha: null, conteudo: NOVO }),
    /** Mantém os placares e o mata-mata, sem o nome, como uma simulação não salva. Com `id`, só se for essa a aberta. */
    desligar(id?: string) {
      const { simulacao } = estado.conteudo;
      if (id === undefined || id === simulacao?.id) mudar({ falha: null, conteudo: { simulacao: null, nome: null, alterado: preenchido(estado.conteudo) } });
    },

    /**
     * Cria ou, com uma simulação aberta, substitui, e informa se deu certo. Um segundo pedido durante a gravação é ignorado.
     * `incompletos`: placares que ficam de fora por terem só um dos lados.
     */
    salvar(dados: DadosSimulacao, incompletos: number): Promise<boolean> {
      if (gravacao) return gravacao;
      mudar({ gravando: true, falha: null });
      gravacao = gravar(dados, incompletos).finally(() => { gravacao = null; });
      return gravacao;
    },
    /** Quem troca a simulação espera a gravação em andamento, que tem prazo. */
    aguardarGravacao: async (): Promise<void> => { await gravacao; },
    esquecerFalha: () => mudar({ falha: null }),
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
  const { conteudo, falha } = rascunho.ler();
  if (!conteudo.alterado) return true;
  return window.confirm(`${gravando && falha ? 'Não foi possível salvar: o que está no simulador não foi salvo.' : 'Há alterações não salvas no simulador.'} ${pergunta}`);
}
