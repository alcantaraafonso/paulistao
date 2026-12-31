import { count, countDistinct } from 'drizzle-orm';
import type { Totais } from '../../shared/types/status.ts';
import type { Banco } from '../db/conexao.ts';
import { clube, jogador, jogo, rankingFpf } from '../db/schema.ts';

export interface StatusRepository {
  contar(): Totais;
}

export function criarStatusRepository(banco: Banco): StatusRepository {
  const total = (tabela: typeof clube | typeof jogador | typeof jogo | typeof rankingFpf) =>
    banco.select({ n: count() }).from(tabela).get()?.n ?? 0;
  return {
    contar: () => ({
      clubes: total(clube),
      jogadores: total(jogador),
      jogos: total(jogo),
      rodadas: banco.select({ n: countDistinct(jogo.rodada) }).from(jogo).get()?.n ?? 0,
      clubesNoRanking: total(rankingFpf),
    }),
  };
}
