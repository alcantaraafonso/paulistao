import { eq, inArray } from 'drizzle-orm';
import type { Clube } from '../../shared/types/inicio.ts';
import type { Banco } from '../db/conexao.ts';
import { clube, rankingFpf } from '../db/schema.ts';

export interface RankingRepository {
  /** Pontuação de cada clube pedido que exista no banco; nula se a fonte não a informa. */
  buscarPontuacao(clubes: readonly string[]): { clube: Clube; pontos: number | null }[];
}

export function criarRankingRepository(banco: Banco): RankingRepository {
  return {
    buscarPontuacao: (clubes) =>
      banco
        .select({ clube: { id: clube.id, nome: clube.nome, sigla: clube.sigla, escudo: clube.escudo }, pontos: rankingFpf.pontos })
        .from(clube)
        .leftJoin(rankingFpf, eq(rankingFpf.clubeId, clube.id))
        .where(inArray(clube.id, [...clubes]))
        .all(),
  };
}
