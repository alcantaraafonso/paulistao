import { randomUUID } from 'node:crypto';
import type { Clube } from '../../shared/types/comum.ts';
import type { FaseMataMata } from '../../shared/types/jogos.ts';
import type { DadosSimulacao, MataMataSalvo, ResumoSimulacao, Simulacao } from '../../shared/types/simulacoes.ts';
import type { ClassificacaoRepository } from '../repositories/classificacao-repository.ts';
import type { JogosRepository } from '../repositories/jogos-repository.ts';
import type { SimulacoesRepository } from '../repositories/simulacoes-repository.ts';

/** Evita que uma só conta encha o banco. */
export const LIMITE_DE_SIMULACOES = 50;

export type Gravacao = { tipo: 'salva'; simulacao: ResumoSimulacao } | { tipo: 'invalida' } | { tipo: 'limite' } | { tipo: 'nao-encontrada' };

/** Simulações da conta informada. As de outra conta valem como inexistentes. */
export interface SimulacoesService {
  listar(usuarioId: string): ResumoSimulacao[];
  buscar(usuarioId: string, id: string): Simulacao | undefined;
  criar(usuarioId: string, dados: DadosSimulacao): Gravacao;
  substituir(usuarioId: string, id: string, dados: DadosSimulacao): Gravacao;
  /** Falso se ela não existe. */
  excluir(usuarioId: string, id: string): boolean;
}

interface Dependencias {
  simulacoes: SimulacoesRepository;
  registros: Pick<ClassificacaoRepository, 'buscarRegulamento' | 'listarClubes'>;
  jogos: Pick<JogosRepository, 'listar' | 'listarMataMata'>;
  agora: () => Date;
}

const semRepeticao = (valores: readonly unknown[]) => new Set(valores).size === valores.length;

/**
 * Confere o que limita o tamanho e a coerência do registro, e não se os confrontos ainda são esses: quem decide o que vale
 * é a montagem, ao abrir. O jogo 2 é aceito em qualquer fase, para uma simulação antiga poder ser salva de novo.
 */
function mataMataValido({ placares, escolhas }: MataMataSalvo, fases: readonly FaseMataMata[], clubes: readonly Pick<Clube, 'id'>[]): boolean {
  const confrontos = new Map(fases.map((f) => [f.fase, f.confrontos.length]));
  const ids = new Set(clubes.map((c) => c.id));
  return (
    placares.every((p) =>
      p.confronto <= (confrontos.get(p.fase) ?? 0) && ids.has(p.mandanteId) && ids.has(p.visitanteId) && p.mandanteId !== p.visitanteId
      && (p.vencedorId === null || p.vencedorId === p.mandanteId || p.vencedorId === p.visitanteId))
    && semRepeticao(placares.map((p) => JSON.stringify([p.fase, p.confronto, p.jogo])))
    && escolhas.every((e) => confrontos.has(e.fase) && e.entre.every((id) => ids.has(id)) && semRepeticao(e.ordem) && e.ordem.every((id) => e.entre.includes(id)))
    // Nenhum clube repetido em um grupo, nem em dois grupos da mesma fase.
    && semRepeticao(escolhas.flatMap((e) => e.entre.map((id) => JSON.stringify([e.fase, id]))))
  );
}

export function criarSimulacoesService({ simulacoes, registros, jogos, agora }: Dependencias): SimulacoesService {
  /**
   * Os jogos e a rodada precisam ser da primeira fase, sem repetição. Um jogo já encerrado é aceito:
   * o palpite fica guardado, e o resultado oficial prevalece no cálculo.
   */
  function valida({ rodada, placares, mataMata }: DadosSimulacao): boolean {
    const fase = registros.buscarRegulamento()?.faseClassificacao;
    const daFase = jogos.listar().filter((j) => j.fase === fase);
    const ids = new Set(daFase.map((j) => j.id));
    return daFase.some((j) => j.rodada === rodada) && placares.every((p) => ids.has(p.jogoId)) && semRepeticao(placares.map((p) => p.jogoId))
      && (!mataMata || mataMataValido(mataMata, jogos.listarMataMata(), registros.listarClubes()));
  }

  const salva = (usuarioId: string, id: string): Gravacao => {
    const simulacao = simulacoes.buscar(usuarioId, id);
    if (!simulacao) return { tipo: 'nao-encontrada' };
    const { mataMata, placares, ...resumo } = simulacao;
    return { tipo: 'salva', simulacao: { ...resumo, placares: placares.length + (mataMata?.placares.length ?? 0) } };
  };

  return {
    listar: simulacoes.listar,
    buscar: simulacoes.buscar,
    excluir: simulacoes.excluir,

    criar(usuarioId, dados) {
      if (!valida(dados)) return { tipo: 'invalida' };
      if (simulacoes.contar(usuarioId) >= LIMITE_DE_SIMULACOES) return { tipo: 'limite' };
      const id = randomUUID();
      const criadaEm = agora().toISOString();
      simulacoes.criar(usuarioId, id, { ...dados, criadaEm, atualizadaEm: criadaEm });
      return salva(usuarioId, id);
    },

    substituir(usuarioId, id, dados) {
      // Primeiro a existência: quem perdeu a simulação precisa saber disso, e não de um jogo que mudou.
      if (!simulacoes.buscar(usuarioId, id)) return { tipo: 'nao-encontrada' };
      if (!valida(dados)) return { tipo: 'invalida' };
      simulacoes.substituir(usuarioId, id, { ...dados, atualizadaEm: agora().toISOString() });
      return salva(usuarioId, id);
    },
  };
}
