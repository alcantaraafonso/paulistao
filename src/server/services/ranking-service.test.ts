import { expect, test } from 'vitest';
import type { LinhaRanking } from '../../shared/types/ranking.ts';
import { criarRankingService } from './ranking-service.ts';

const linha = (nome: string, posicaoSp: number | null, pontos: number, participante?: string): LinhaRanking => ({
  nome, posicaoSp, pontos, posicaoBr: null, variacao: null,
  clube: participante ? { id: participante, nome: participante, sigla: null, escudo: null } : null,
});
const consultar = (linhas: LinhaRanking[], semPontuacao: string[] = [], origem: string | null = null) =>
  criarRankingService(
    { listar: () => linhas, listarSemPontuacao: () => semPontuacao },
    { buscar: () => (origem ? { origem, coletadoEm: null, dataReferencia: null } : undefined) },
  ).consultar();

test('ordena por posição e deixa no fim os sem posição, por pontos e nome', () => {
  const r = consultar([linha('Zeta', null, 50), linha('Ágata', null, 50), linha('Maior', null, 900), linha('Segundo', 2, 10), linha('Primeiro', 1, 5)]);
  expect(r.linhas.map((l) => l.nome)).toEqual(['Primeiro', 'Segundo', 'Maior', 'Ágata', 'Zeta']);
  expect(r.linhas[2]).toMatchObject({ posicaoSp: null, posicaoBr: null, variacao: null });
});

test('usa o nome do portal para participantes e o da fonte para os demais', () => {
  expect(consultar([linha('Botafogo-SP', 1, 9, 'Botafogo'), linha('Ituano', 2, 8)]).linhas.map((l) => l.nome)).toEqual(['Botafogo', 'Ituano']);
});

test('participantes sem pontuação em ordem alfabética, e nenhum quando não há ranking', () => {
  expect(consultar([linha('A', 1, 1)], ['Noroeste', 'Água Santa']).semPontuacao).toEqual(['Água Santa', 'Noroeste']);
  expect(consultar([], ['Noroeste'])).toEqual({ linhas: [], semPontuacao: [], fonte: null });
});

test('a origem não cita arquivos do projeto', () => {
  expect(consultar([], [], 'RNC da CBF, conforme fontes/ranking.md').fonte?.origem).toBe('RNC da CBF');
});
