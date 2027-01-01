import { and, count, desc, eq } from 'drizzle-orm';
import type { DadosSimulacao, ResumoSimulacao, Simulacao } from '../../shared/types/simulacoes.ts';
import type { Banco } from '../db/conexao.ts';
import { simulacao, simulacaoJogo } from '../db/schema.ts';

type Datas = Pick<ResumoSimulacao, 'criadaEm' | 'atualizadaEm'>;

/** Toda operação recebe a conta: a simulação de outra é tratada como inexistente. */
export interface SimulacoesRepository {
  /** Da alterada mais recentemente para a mais antiga. */
  listar(usuarioId: string): ResumoSimulacao[];
  contar(usuarioId: string): number;
  buscar(usuarioId: string, id: string): Simulacao | undefined;
  criar(usuarioId: string, id: string, dados: DadosSimulacao & Datas): void;
  /** Substitui o nome, a rodada e todos os placares. Falso se a simulação não existe. */
  substituir(usuarioId: string, id: string, dados: DadosSimulacao & Pick<Datas, 'atualizadaEm'>): boolean;
  excluir(usuarioId: string, id: string): boolean;
}

export function criarSimulacoesRepository(banco: Banco): SimulacoesRepository {
  const daConta = (usuarioId: string, id: string) => and(eq(simulacao.id, id), eq(simulacao.usuarioId, usuarioId));
  const campos = { id: simulacao.id, nome: simulacao.nome, rodada: simulacao.rodada, criadaEm: simulacao.criadaEm, atualizadaEm: simulacao.atualizadaEm };
  return {
    listar: (usuarioId) =>
      banco
        .select({ ...campos, placares: count(simulacaoJogo.jogoId) })
        .from(simulacao)
        .leftJoin(simulacaoJogo, eq(simulacaoJogo.simulacaoId, simulacao.id))
        .where(eq(simulacao.usuarioId, usuarioId))
        .groupBy(simulacao.id)
        .orderBy(desc(simulacao.atualizadaEm), desc(simulacao.criadaEm), simulacao.id)
        .all(),

    contar: (usuarioId) => banco.select({ total: count() }).from(simulacao).where(eq(simulacao.usuarioId, usuarioId)).get()?.total ?? 0,

    buscar(usuarioId, id) {
      const achada = banco.select(campos).from(simulacao).where(daConta(usuarioId, id)).get();
      return achada && { ...achada, placares: banco
        .select({ jogoId: simulacaoJogo.jogoId, golsMandante: simulacaoJogo.golsMandante, golsVisitante: simulacaoJogo.golsVisitante })
        .from(simulacaoJogo)
        .where(eq(simulacaoJogo.simulacaoId, id))
        .orderBy(simulacaoJogo.jogoId)
        .all() };
    },

    criar(usuarioId, id, { placares, ...dados }) {
      banco.transaction((tx) => {
        tx.insert(simulacao).values({ ...dados, id, usuarioId }).run();
        tx.insert(simulacaoJogo).values(placares.map((p) => ({ ...p, simulacaoId: id }))).run();
      });
    },

    substituir: (usuarioId, id, { placares, ...dados }) =>
      banco.transaction((tx) => {
        if (!tx.update(simulacao).set(dados).where(daConta(usuarioId, id)).run().changes) return false;
        tx.delete(simulacaoJogo).where(eq(simulacaoJogo.simulacaoId, id)).run();
        tx.insert(simulacaoJogo).values(placares.map((p) => ({ ...p, simulacaoId: id }))).run();
        return true;
      }),

    excluir: (usuarioId, id) => banco.delete(simulacao).where(daConta(usuarioId, id)).run().changes > 0,
  };
}
