import { eq, inArray, isNull } from 'drizzle-orm';
import type { Clube } from '../../shared/types/comum.ts';
import type { LinhaRanking } from '../../shared/types/ranking.ts';
import type { Banco } from '../db/conexao.ts';
import { clube, rankingFpf } from '../db/schema.ts';

export interface RankingRepository {
  /** Pontuação de cada clube pedido que exista no banco; nula se a fonte não a informa. */
  buscarPontuacao(clubes: readonly string[]): { clube: Clube; pontos: number | null }[];
  /** Todas as linhas do ranking, com o nome da fonte e sem ordem definida. */
  listar(): LinhaRanking[];
  /** Nomes dos participantes que não constam no ranking, sem ordem definida. */
  listarSemPontuacao(): string[];
}

const dadosDoClube = { id: clube.id, nome: clube.nome, sigla: clube.sigla, escudo: clube.escudo };

export function criarRankingRepository(banco: Banco): RankingRepository {
  return {
    buscarPontuacao: (clubes) =>
      banco
        .select({ clube: dadosDoClube, pontos: rankingFpf.pontos })
        .from(clube)
        .leftJoin(rankingFpf, eq(rankingFpf.clubeId, clube.id))
        .where(inArray(clube.id, [...clubes]))
        .all(),
    listar: () =>
      banco
        .select({
          nome: rankingFpf.nome,
          clube: dadosDoClube,
          posicaoSp: rankingFpf.posicaoSp,
          posicaoBr: rankingFpf.posicaoBr,
          pontos: rankingFpf.pontos,
          variacao: rankingFpf.variacao,
        })
        .from(rankingFpf)
        .leftJoin(clube, eq(rankingFpf.clubeId, clube.id))
        .all(),
    listarSemPontuacao: () =>
      banco
        .select({ nome: clube.nome })
        .from(clube)
        .leftJoin(rankingFpf, eq(rankingFpf.clubeId, clube.id))
        .where(isNull(rankingFpf.nome))
        .all()
        .map(({ nome }) => nome),
  };
}
