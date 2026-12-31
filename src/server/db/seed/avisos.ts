import type { Conjuntos } from './esquemas.ts';

const nomes = (itens: { nome: string }[]) => itens.map((i) => i.nome).join(', ');

/** Lista o que falta nos dados. Cada aviso some quando a informação chega. */
export function avisosDeDadosAusentes(c: Conjuntos): string[] {
  const clubes = c.clubes.dados;
  const jogadores = c.jogadores.dados;
  const jogos = c.jogos.dados;
  const ranking = c['ranking-fpf'].dados;
  const avisos: string[] = [];

  const contar = (rotulo: string, total: number, faltam: number, campo: string) => {
    if (faltam) avisos.push(`${rotulo} sem ${campo}: ${faltam} de ${total}`);
  };
  contar('Clubes', clubes.length, clubes.filter((x) => !x.sigla).length, 'sigla');
  contar('Clubes', clubes.length, clubes.filter((x) => !x.escudo).length, 'escudo');
  contar('Jogadores', jogadores.length, jogadores.filter((x) => !x.dataNascimento).length, 'data de nascimento');
  contar('Jogadores', jogadores.length, jogadores.filter((x) => x.gols === null).length, 'gols');
  contar('Jogadores', jogadores.length, jogadores.filter((x) => x.participacoes === null).length, 'participações');
  const semComissao = clubes.filter((x) => !c.comissao.dados.some((i) => i.clubeId === x.id));
  if (semComissao.length) avisos.push(`Clubes sem comissão técnica: ${nomes(semComissao)}`);
  contar('Jogos', jogos.length, jogos.filter((x) => !x.inicioUtc).length, 'horário');
  contar('Jogos', jogos.length, jogos.filter((x) => !x.estadioId).length, 'estádio');
  contar('Jogos', jogos.length, jogos.filter((x) => x.situacao !== 'encerrada').length, 'resultado');
  contar('Jogos', jogos.length, jogos.filter((x) => !x.cartoes).length, 'cartões');
  if (!c['classificacao-publicada'].dados.length) avisos.push('Não há classificação publicada pela FPF');

  const semPontos = clubes.filter((x) => !ranking.some((l) => l.clubeId === x.id));
  if (semPontos.length) avisos.push(`Clubes sem pontuação no ranking: ${nomes(semPontos)}`);
  const semPosicao = ranking.filter((l) => l.posicaoSp === null || l.posicaoBr === null || l.variacao === null);
  if (semPosicao.length) avisos.push(`Clubes do ranking sem posições ou variação: ${nomes(semPosicao)}`);
  return avisos;
}
