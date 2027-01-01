import { count, getTableColumns, notInArray, sql, type SQL } from 'drizzle-orm';
import type { SQLiteTable } from 'drizzle-orm/sqlite-core';
import { ErroOperacional, type Banco } from '../conexao.ts';
import {
  classificacaoPublicada, clube, comissao, conjuntoDados, estadio, jogador, jogo, rankingFpf, regulamento, simulacaoJogo,
} from '../schema.ts';
import { NOMES, type Conjuntos } from './esquemas.ts';

/** Em caso de conflito de chave, atualiza todas as colunas com os valores novos. */
const valoresNovos = (tabela: SQLiteTable): Record<string, SQL> =>
  Object.fromEntries(Object.entries(getTableColumns(tabela)).map(([campo, coluna]) => [campo, sql`excluded.${sql.identifier(coluna.name)}`]));

export const RETIRAR_SIMULADOS = '--retirar-simulados';

interface PlacaresRetirados {
  jogoId: string;
  placares: number;
}

/**
 * Grava os dados oficiais em uma única transação. Um jogo usado em simulações que saiu dos arquivos impede a carga,
 * salvo com `retirarSimulados`: só os placares dele saem das simulações, e a função devolve quantos foram.
 */
export function carregarDados(banco: Banco, c: Conjuntos, { retirarSimulados = false } = {}): PlacaresRetirados[] {
  const clubes = c.clubes.dados;
  const estadios = c.estadios.dados;
  const jogos = c.jogos.dados.map(({ placar, cartoes, ...j }) => ({
    ...j,
    golsMandante: placar?.mandante ?? null,
    golsVisitante: placar?.visitante ?? null,
    amarelosMandante: cartoes?.amarelosMandante ?? null,
    vermelhosMandante: cartoes?.vermelhosMandante ?? null,
    amarelosVisitante: cartoes?.amarelosVisitante ?? null,
    vermelhosVisitante: cartoes?.vermelhosVisitante ?? null,
  }));
  const idsClubes = clubes.map((x) => x.id);
  const idsJogos = jogos.map((x) => x.id);

  return banco.transaction((tx) => {
    const retiradosDosArquivos = notInArray(simulacaoJogo.jogoId, idsJogos);
    const emUso = tx.select({ jogoId: simulacaoJogo.jogoId, placares: count() }).from(simulacaoJogo).where(retiradosDosArquivos).groupBy(simulacaoJogo.jogoId).all();
    if (emUso.length && !retirarSimulados) {
      throw new ErroOperacional(
        `Saíram dos arquivos, mas são usados em simulações salvas: ${emUso.map((x) => x.jogoId).join(', ')}. Nada foi alterado. ` +
          `Para carregar mesmo assim e retirar das simulações só os placares desses jogos, execute "npm run db:seed -- ${RETIRAR_SIMULADOS}".`,
      );
    }
    if (emUso.length) tx.delete(simulacaoJogo).where(retiradosDosArquivos).run();

    // Nada aponta para estas tabelas e suas chaves vêm dos arquivos: podem ser regravadas por inteiro.
    for (const tabela of [conjuntoDados, regulamento, jogador, comissao, classificacaoPublicada, rankingFpf]) tx.delete(tabela).run();

    // Clubes e jogos são referenciados por simulações: atualizar no lugar, sem apagar.
    // Os estádios seguem a mesma regra por causa dos jogos.
    tx.insert(clube).values(clubes).onConflictDoUpdate({ target: clube.id, set: valoresNovos(clube) }).run();
    if (estadios.length) tx.insert(estadio).values(estadios).onConflictDoUpdate({ target: estadio.id, set: valoresNovos(estadio) }).run();
    tx.insert(jogo).values(jogos).onConflictDoUpdate({ target: jogo.id, set: valoresNovos(jogo) }).run();
    tx.delete(jogo).where(notInArray(jogo.id, idsJogos)).run();
    tx.delete(estadio).where(notInArray(estadio.id, estadios.map((x) => x.id))).run();
    tx.delete(clube).where(notInArray(clube.id, idsClubes)).run();

    tx.insert(conjuntoDados)
      .values(NOMES.map((nome) => ({ nome, origem: c[nome].origem, coletadoEm: c[nome].coletadoEm, dataReferencia: c[nome].dataReferencia })))
      .run();
    tx.insert(regulamento).values(c.regulamento.dados).run();
    if (c.jogadores.dados.length) tx.insert(jogador).values(c.jogadores.dados).run();
    if (c.comissao.dados.length) tx.insert(comissao).values(c.comissao.dados).run();
    if (c['classificacao-publicada'].dados.length) tx.insert(classificacaoPublicada).values(c['classificacao-publicada'].dados).run();
    if (c['ranking-fpf'].dados.length) tx.insert(rankingFpf).values(c['ranking-fpf'].dados).run();
    return emUso;
  });
}
