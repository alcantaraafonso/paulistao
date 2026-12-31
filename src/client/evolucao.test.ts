import { describe, expect, test } from 'vitest';
import type { LinhaClassificacao, RodadaClassificacao } from '../shared/types/classificacao.ts';
import { alternarDestaque, destaquesIniciais, linhasDoClube, montarEvolucao } from './evolucao.ts';

const linha = (clubeId: string, posicao: number, posicaoFim = posicao): LinhaClassificacao => ({
  clubeId, posicao, posicaoFim, criterioPendente: null,
  pontos: 0, jogos: 0, vitorias: 0, empates: 0, derrotas: 0, golsPro: 0, golsContra: 0, saldoGols: 0,
});

const rodada = (numero: number | null, ordem = ['a', 'b', 'c', 'd'], dados: Partial<RodadaClassificacao> = {}): RodadaClassificacao => ({
  rodada: numero, tipo: 'calculada', jogosPendentes: 0, comResultado: true, divergencias: [], linhas: ordem.map((id, i) => linha(id, i + 1)), ...dados,
});

const posicoes = (rodadas: RodadaClassificacao[], clubeId: string) => linhasDoClube(montarEvolucao(rodadas), clubeId).map((l) => l?.posicao ?? null);

describe('rodadas da evolução', () => {
  test('acompanha o clube nas rodadas 1 a 5', () => {
    const rodadas = [rodada(1), rodada(2, ['b', 'a', 'c', 'd']), rodada(3, ['b', 'c', 'a', 'd']), rodada(4, ['b', 'c', 'd', 'a']), rodada(5)];
    expect(montarEvolucao(rodadas).map((r) => r.rotulo)).toEqual(['R1', 'R2', 'R3', 'R4', 'R5']);
    expect(posicoes(rodadas, 'a')).toEqual([1, 2, 3, 4, 1]);
  });

  test('deixa nulas as rodadas sem dados e marca a incompleta', () => {
    const rodadas = [rodada(1), rodada(2), rodada(3), rodada(8, undefined, { jogosPendentes: 39 })];
    expect(montarEvolucao(rodadas).map((r) => r.rotulo)).toEqual(['R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7', 'R8*']);
    expect(montarEvolucao(rodadas).map((r) => r.tipo)).toEqual(['calculada', 'calculada', 'calculada', null, null, null, null, 'calculada']);
    expect(posicoes(rodadas, 'b')).toEqual([2, 2, 2, null, null, null, null, 2]);
  });

  test('aceita uma única rodada', () => {
    expect(posicoes([rodada(1)], 'c')).toEqual([3]);
  });

  test('antes da estreia não há rodadas', () => {
    expect(montarEvolucao([rodada(null, undefined, { jogosPendentes: 64, comResultado: false })])).toEqual([]);
    expect(montarEvolucao([])).toEqual([]);
  });

  test('no empate pendente, mantém a faixa do clube', () => {
    const [empatado] = linhasDoClube(montarEvolucao([rodada(1, [], { linhas: [linha('a', 1), linha('b', 2, 3), linha('c', 2, 3), linha('d', 4)] })]), 'c');
    expect(empatado).toMatchObject({ posicao: 2, posicaoFim: 3 });
  });

  test('a rodada publicada não é marcada como incompleta', () => {
    const [, publicada] = montarEvolucao([rodada(1), rodada(2, undefined, { tipo: 'publicada', jogosPendentes: 8 }), rodada(3)]);
    expect(publicada).toMatchObject({ rotulo: 'R2', tipo: 'publicada', faltam: 0 });
  });
});

describe('clubes em destaque', () => {
  test('começa pelos três primeiros da rodada inicial', () => {
    expect(destaquesIniciais([rodada(1), rodada(2, ['d', 'c', 'b', 'a']), rodada(8)], 2)).toEqual(['d', 'c', 'b']);
  });

  test('sem lugar livre, o novo clube substitui o terceiro', () => {
    expect(alternarDestaque(['a', 'b', 'c'], 'd')).toEqual(['a', 'b', 'd']);
  });

  test('retirar um clube não muda o lugar dos outros', () => {
    expect(alternarDestaque(['a', 'b', 'c'], 'a')).toEqual([null, 'b', 'c']);
    expect(alternarDestaque(['a', 'b', 'c'], 'c')).toEqual(['a', 'b', null]);
  });

  test('o novo clube ocupa o primeiro lugar livre', () => {
    expect(alternarDestaque([null, 'b', 'c'], 'd')).toEqual(['d', 'b', 'c']);
    expect(alternarDestaque(['a', null, null], 'd')).toEqual(['a', 'd', null]);
  });
});
