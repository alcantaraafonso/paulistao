import { eq } from 'drizzle-orm';
import type { LinhaClassificacao, Regulamento } from '../../shared/types/classificacao.ts';
import type { Clube, Jogo } from '../../shared/types/inicio.ts';
import type { Resultado } from '../../shared/classificacao/classificar.ts';
import type { Banco } from '../db/conexao.ts';
import { classificacaoPublicada, clube, jogo, regulamento } from '../db/schema.ts';

export type JogoDaFase = Pick<Jogo, 'rodada' | 'situacao' | 'golsMandante' | 'golsVisitante'> & Pick<Resultado, 'mandanteId' | 'visitanteId' | 'cartoes'>;
export type LinhaPublicada = Omit<LinhaClassificacao, 'posicaoFim' | 'criterioPendente'> & { rodada: number };

export interface ClassificacaoRepository {
  listarClubes(): Clube[];
  buscarRegulamento(): (Regulamento & { faseClassificacao: string }) | undefined;
  listarJogos(fase: string): JogoDaFase[];
  /** Tabelas divulgadas pela FPF, de todas as rodadas. */
  listarPublicadas(): LinhaPublicada[];
}

export function criarClassificacaoRepository(banco: Banco): ClassificacaoRepository {
  return {
    listarClubes: () => banco.select({ id: clube.id, nome: clube.nome, sigla: clube.sigla, escudo: clube.escudo }).from(clube).all(),
    buscarRegulamento: () =>
      banco
        .select({
          versao: regulamento.versao,
          faseClassificacao: regulamento.faseClassificacao,
          pontos: regulamento.pontos,
          criteriosDesempate: regulamento.criteriosDesempate,
          zonas: regulamento.zonas,
        })
        .from(regulamento)
        .get(),
    listarJogos: (fase) => banco.select().from(jogo).where(eq(jogo.fase, fase)).all().map(comCartoes),
    listarPublicadas: () => banco.select().from(classificacaoPublicada).all(),
  };
}

/** O banco garante os quatro números de cartões ou nenhum. */
function comCartoes(j: typeof jogo.$inferSelect): JogoDaFase {
  const { rodada, situacao, mandanteId, visitanteId, golsMandante, golsVisitante, amarelosMandante, vermelhosMandante, amarelosVisitante, vermelhosVisitante } = j;
  const cartoes =
    amarelosMandante === null || vermelhosMandante === null || amarelosVisitante === null || vermelhosVisitante === null
      ? null
      : { amarelosMandante, vermelhosMandante, amarelosVisitante, vermelhosVisitante };
  return { rodada, situacao, mandanteId, visitanteId, golsMandante, golsVisitante, cartoes };
}
