import { expect, test } from 'vitest';
import type { Regulamento } from '../types/classificacao.ts';
import { classificar, zonaDe, type Resultado } from './classificar.ts';

const REGULAMENTO: Regulamento = {
  versao: 'teste',
  pontos: { vitoria: 3, empate: 1, derrota: 0 },
  criteriosDesempate: ['vitorias', 'saldoGols', 'golsPro', 'menosVermelhos', 'menosAmarelos', 'sorteio'],
  zonas: [{ nome: 'Quartas', tipo: 'classificacao', de: 1, ate: 8 }, { nome: 'Rebaixamento', tipo: 'rebaixamento', de: 15, ate: 16 }],
};

/** "A 2x1 B", com cartões opcionais: [vermelhos A, amarelos A, vermelhos B, amarelos B]. */
function jogo(texto: string, cartoes?: [number, number, number, number]): Resultado {
  const [, mandanteId = '', gm, gv, visitanteId = ''] = /^(\w+) (\d+)x(\d+) (\w+)$/.exec(texto) ?? [];
  const [vermelhosMandante, amarelosMandante, vermelhosVisitante, amarelosVisitante] = cartoes ?? [0, 0, 0, 0];
  return {
    mandanteId, visitanteId, golsMandante: Number(gm), golsVisitante: Number(gv),
    cartoes: cartoes ? { amarelosMandante, vermelhosMandante, amarelosVisitante, vermelhosVisitante } : null,
  };
}
const calcular = (ids: string, jogos: Resultado[], regulamento = REGULAMENTO) => classificar([...ids].map((id) => ({ id, nome: id })), jogos, regulamento);
const ordem = (linhas: ReturnType<typeof calcular>) => linhas.map((l) => `${l.clubeId}${l.posicao}-${l.posicaoFim}`).join(' ');

test('vitória, empate e derrota', () => {
  const linhas = calcular('ABCD', [jogo('A 2x1 B'), jogo('C 1x1 D')]);
  const de = (id: string) => linhas.find((l) => l.clubeId === id);
  expect(de('A')).toEqual({
    clubeId: 'A', posicao: 1, posicaoFim: 1, criterioPendente: null, pontos: 3, jogos: 1, vitorias: 1, empates: 0, derrotas: 0, golsPro: 2, golsContra: 1, saldoGols: 1,
  });
  expect(de('B')).toMatchObject({ pontos: 0, derrotas: 1, saldoGols: -1 });
  expect(de('C')).toMatchObject({ pontos: 1, empates: 1 });
  expect(de('D')).toMatchObject({ pontos: 1, empates: 1 });
});

test('vitórias vêm antes do saldo, e a ordem é a do regulamento', () => {
  // A: 3 pontos, 1 vitória, saldo -2. B: 3 pontos, 3 empates, saldo 0.
  const jogos = [jogo('A 1x0 C'), jogo('A 0x3 D'), jogo('B 0x0 C'), jogo('B 0x0 D'), jogo('B 0x0 E')];
  const posicoes = (r?: Regulamento) => calcular('ABCDE', jogos, r).map((l) => l.clubeId).filter((id) => 'AB'.includes(id)).join('');
  expect(posicoes()).toBe('AB');
  expect(posicoes({ ...REGULAMENTO, criteriosDesempate: ['saldoGols', 'vitorias'] })).toBe('BA');
});

test('saldo, depois gols marcados', () => {
  expect(ordem(calcular('ABCD', [jogo('A 1x0 C'), jogo('B 2x0 D')]))).toMatch(/^B1-1 A2-2/);
  expect(ordem(calcular('ABCD', [jogo('A 1x0 C'), jogo('B 2x1 D')]))).toMatch(/^B1-1 A2-2/);
});

test('cartões: vermelhos, depois amarelos', () => {
  expect(ordem(calcular('ABCD', [jogo('A 1x0 C', [1, 0, 0, 0]), jogo('B 1x0 D', [0, 9, 1, 0])]))).toBe('B1-1 A2-2 C3-3 D4-4');
  expect(ordem(calcular('ABCD', [jogo('A 1x0 C', [0, 3, 0, 1]), jogo('B 1x0 D', [0, 2, 0, 2])]))).toBe('B1-1 A2-2 C3-3 D4-4');
});

test('cartões ausentes deixam o empate pendente, sem valer zero nem passar aos amarelos', () => {
  const linhas = calcular('ZBCD', [jogo('Z 1x0 C', [0, 0, 0, 0]), jogo('B 1x0 D')]);
  expect(ordem(linhas)).toBe('B1-2 Z1-2 C3-4 D3-4');
  expect(linhas.map((l) => l.criterioPendente)).toEqual(Array(4).fill('menosVermelhos'));
});

test('falta de cartões em um só jogo anula o total do clube', () => {
  const jogos = [jogo('A 1x0 C', [0, 0, 0, 0]), jogo('A 1x0 D'), jogo('B 1x0 C', [2, 0, 0, 0]), jogo('B 1x0 D', [0, 0, 0, 0])];
  expect(calcular('ABCD', jogos)[0]).toMatchObject({ posicao: 1, posicaoFim: 2, criterioPendente: 'menosVermelhos' });
});

test('sorteio nunca é decidido', () => {
  const linhas = calcular('ABCD', [jogo('A 1x0 C', [0, 1, 0, 1]), jogo('B 1x0 D', [0, 1, 0, 1])]);
  expect(ordem(linhas)).toBe('A1-2 B1-2 C3-4 D3-4');
  expect(linhas[0]?.criterioPendente).toBe('sorteio');
});

test('empate de três clubes se divide: um se separa e dois continuam pendentes', () => {
  const linhas = calcular('ABCDEF', [jogo('A 1x0 D'), jogo('B 3x0 E'), jogo('C 1x0 F')]);
  expect(ordem(linhas)).toBe('B1-1 A2-3 C2-3 D4-5 F4-5 E6-6');
  expect(linhas[0]?.criterioPendente).toBeNull();
});

test('zonas consideram a faixa inteira', () => {
  const zona = (posicao: number, posicaoFim = posicao) => zonaDe(REGULAMENTO.zonas, { posicao, posicaoFim })?.tipo ?? null;
  expect([zona(1), zona(8), zona(9), zona(14), zona(15), zona(16)]).toEqual(['classificacao', 'classificacao', null, null, 'rebaixamento', 'rebaixamento']);
  expect([zona(3, 4), zona(8, 9), zona(14, 15), zona(15, 16)]).toEqual(['classificacao', null, null, 'rebaixamento']);
});

test('sem resultados, os 16 clubes ficam zerados na mesma faixa, em ordem alfabética', () => {
  const linhas = calcular('PONMLKJIHGFEDCBA', []);
  expect(linhas.map((l) => l.clubeId).join('')).toBe('ABCDEFGHIJKLMNOP');
  expect(linhas.every((l) => l.posicao === 1 && l.posicaoFim === 16 && l.pontos === 0 && zonaDe(REGULAMENTO.zonas, l) === null)).toBe(true);
});
