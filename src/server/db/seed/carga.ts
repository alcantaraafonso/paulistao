import { getTableColumns, notInArray, sql, type SQL } from 'drizzle-orm';
import type { SQLiteTable } from 'drizzle-orm/sqlite-core';
import { ErroOperacional, type Banco } from '../conexao.ts';
import {
  classificacaoPublicada, clube, comissao, conjuntoDados, estadio, jogador, jogo, rankingFpf, regulamento, simulacaoClassificacao, simulacaoJogo,
} from '../schema.ts';
import { NOMES, type Conjuntos } from './esquemas.ts';

/** Em caso de conflito de chave, atualiza todas as colunas com os valores novos. */
const valoresNovos = (tabela: SQLiteTable): Record<string, SQL> =>
  Object.fromEntries(Object.entries(getTableColumns(tabela)).map(([campo, coluna]) => [campo, sql`excluded.${sql.identifier(coluna.name)}`]));

/** Grava os dados oficiais em uma única transação. As simulações nunca são alteradas. */
export function carregarDados(banco: Banco, c: Conjuntos): void {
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

  banco.transaction((tx) => {
    const jogosEmUso = tx.selectDistinct({ id: simulacaoJogo.jogoId }).from(simulacaoJogo).where(notInArray(simulacaoJogo.jogoId, idsJogos)).all();
    const clubesEmUso = tx.selectDistinct({ id: simulacaoClassificacao.clubeId }).from(simulacaoClassificacao).where(notInArray(simulacaoClassificacao.clubeId, idsClubes)).all();
    const emUso = [...jogosEmUso, ...clubesEmUso].map((x) => x.id);
    if (emUso.length) throw new ErroOperacional(`Saíram dos arquivos, mas são usados em simulações salvas: ${emUso.join(', ')}. Nada foi alterado.`);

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
  });
}
