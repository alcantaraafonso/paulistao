import { and, count, desc, eq, sql } from 'drizzle-orm';
import type { DadosSimulacao, PlacarSalvo, ResumoSimulacao, Simulacao } from '../../shared/types/simulacoes.ts';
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
  /** Substitui o nome, a rodada, os placares e, se informado, o mata-mata. Falso se a simulação não existe. */
  substituir(usuarioId: string, id: string, dados: DadosSimulacao & Pick<Datas, 'atualizadaEm'>): boolean;
  excluir(usuarioId: string, id: string): boolean;
}

const placaresDoMataMata = sql<number>`coalesce(json_array_length(${simulacao.mataMata}, '$.placares'), 0)`;

export function criarSimulacoesRepository(banco: Banco): SimulacoesRepository {
  const daConta = (usuarioId: string, id: string) => and(eq(simulacao.id, id), eq(simulacao.usuarioId, usuarioId));
  const campos = { id: simulacao.id, nome: simulacao.nome, rodada: simulacao.rodada, criadaEm: simulacao.criadaEm, atualizadaEm: simulacao.atualizadaEm };
  /** Uma simulação pode ter só placares do mata-mata. */
  const inserirPlacares = (tx: Pick<Banco, 'insert'>, simulacaoId: string, placares: readonly PlacarSalvo[]) => {
    if (placares.length) tx.insert(simulacaoJogo).values(placares.map((p) => ({ ...p, simulacaoId }))).run();
  };
  return {
    listar: (usuarioId) =>
      banco
        .select({ ...campos, placares: sql<number>`${count(simulacaoJogo.jogoId)} + ${placaresDoMataMata}` })
        .from(simulacao)
        .leftJoin(simulacaoJogo, eq(simulacaoJogo.simulacaoId, simulacao.id))
        .where(eq(simulacao.usuarioId, usuarioId))
        .groupBy(simulacao.id)
        .orderBy(desc(simulacao.atualizadaEm), desc(simulacao.criadaEm), simulacao.id)
        .all(),

    contar: (usuarioId) => banco.select({ total: count() }).from(simulacao).where(eq(simulacao.usuarioId, usuarioId)).get()?.total ?? 0,

    buscar(usuarioId, id) {
      const achada = banco.select({ ...campos, mataMata: simulacao.mataMata }).from(simulacao).where(daConta(usuarioId, id)).get();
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
        inserirPlacares(tx, id, placares);
      });
    },

    substituir: (usuarioId, id, { placares, ...dados }) =>
      banco.transaction((tx) => {
        // Um mata-mata indefinido fica fora da alteração, e um nulo apaga o que havia.
        if (!tx.update(simulacao).set(dados).where(daConta(usuarioId, id)).run().changes) return false;
        tx.delete(simulacaoJogo).where(eq(simulacaoJogo.simulacaoId, id)).run();
        inserirPlacares(tx, id, placares);
        return true;
      }),

    excluir: (usuarioId, id) => banco.delete(simulacao).where(daConta(usuarioId, id)).run().changes > 0,
  };
}
