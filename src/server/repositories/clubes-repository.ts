import { asc, eq } from 'drizzle-orm';
import type { InformacoesClube, Integrante, Jogador } from '../../shared/types/clubes.ts';
import type { Banco } from '../db/conexao.ts';
import { clube, comissao, jogador } from '../db/schema.ts';

export type JogadorRegistrado = Omit<Jogador, 'idade'> & { dataNascimento: string | null };

export interface ClubesRepository {
  /** Participantes do campeonato, sem ordem definida. */
  listar(): InformacoesClube[];
  buscar(id: string): InformacoesClube | undefined;
  listarJogadores(clubeId: string): JogadorRegistrado[];
  /** Integrantes na ordem da fonte. */
  listarComissao(clubeId: string): Integrante[];
}

export function criarClubesRepository(banco: Banco): ClubesRepository {
  return {
    listar: () => banco.select().from(clube).all(),
    buscar: (id) => banco.select().from(clube).where(eq(clube.id, id)).get(),
    listarJogadores: (clubeId) =>
      banco
        .select({
          id: jogador.id,
          nome: jogador.nome,
          posicao: jogador.posicao,
          numero: jogador.numero,
          dataNascimento: jogador.dataNascimento,
          gols: jogador.gols,
          participacoes: jogador.participacoes,
        })
        .from(jogador)
        .where(eq(jogador.clubeId, clubeId))
        .all(),
    listarComissao: (clubeId) =>
      banco.select({ nome: comissao.nome, funcao: comissao.funcao }).from(comissao).where(eq(comissao.clubeId, clubeId)).orderBy(asc(comissao.ordem)).all(),
  };
}
