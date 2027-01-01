import { randomUUID } from 'node:crypto';
import type { DadosSimulacao, ResumoSimulacao, Simulacao } from '../../shared/types/simulacoes.ts';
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
  registros: Pick<ClassificacaoRepository, 'buscarRegulamento'>;
  jogos: Pick<JogosRepository, 'listar'>;
  agora: () => Date;
}

export function criarSimulacoesService({ simulacoes, registros, jogos, agora }: Dependencias): SimulacoesService {
  /**
   * Os jogos e a rodada precisam ser da primeira fase, sem repetição. Um jogo já encerrado é aceito:
   * o palpite fica guardado, e o resultado oficial prevalece no cálculo.
   */
  function valida({ rodada, placares }: DadosSimulacao): boolean {
    const fase = registros.buscarRegulamento()?.faseClassificacao;
    const daFase = jogos.listar().filter((j) => j.fase === fase);
    const ids = new Set(daFase.map((j) => j.id));
    return daFase.some((j) => j.rodada === rodada) && placares.every((p) => ids.has(p.jogoId)) && new Set(placares.map((p) => p.jogoId)).size === placares.length;
  }

  const salva = (usuarioId: string, id: string): Gravacao => {
    const simulacao = simulacoes.buscar(usuarioId, id);
    return simulacao ? { tipo: 'salva', simulacao: { ...simulacao, placares: simulacao.placares.length } } : { tipo: 'nao-encontrada' };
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
