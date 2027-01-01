import { expect, test } from 'vitest';
import { classificar, zonaDe } from '../shared/classificacao/classificar.ts';
import type { Regulamento } from '../shared/types/classificacao.ts';
import type { Jogo } from '../shared/types/comum.ts';
import { aceitaGols, incompleto, placarDe, resultadosSimulados, type Placares } from './simulacao.ts';

const clubes = Array.from({ length: 16 }, (_, i) => ({ id: `c${i}`, nome: `Clube ${String(i).padStart(2, '0')}`, sigla: null, escudo: null }));
/** c0 x c1, c2 x c3 e assim por diante. */
const jogos = clubes.flatMap((mandante, i): Jogo[] => {
  const visitante = clubes[i + 1];
  if (i % 2 || !visitante) return [];
  return [{ id: `j${i / 2}`, fase: 'Primeira Fase', rodada: 1, data: null, inicioUtc: null, situacao: 'agendada', mandante, visitante, golsMandante: null, golsVisitante: null, estadio: null }];
});
const regulamento: Regulamento = {
  versao: 'teste', pontos: { vitoria: 3, empate: 1, derrota: 0 },
  criteriosDesempate: ['vitorias', 'saldoGols', 'golsPro', 'menosVermelhos', 'menosAmarelos', 'sorteio'],
  zonas: [{ nome: 'Quartas', tipo: 'classificacao', de: 1, ate: 8 }, { nome: 'Rebaixamento', tipo: 'rebaixamento', de: 15, ate: 16 }],
};
const simular = (placares: Placares) => classificar(clubes, resultadosSimulados(jogos, placares), regulamento);
const faixas = (placares: Placares) => Object.fromEntries(simular(placares).map((l) => [l.clubeId, `${l.posicao}-${l.posicaoFim}`]));

test('um campo aceita de 0 a 99 ou vazio', () => {
  expect(['', '0', '7', '10', '99', '05'].every(aceitaGols)).toBe(true);
  expect(['a', '-', '-1', '100', '1.', '1e', ' ', '1,5', '٣'].some(aceitaGols)).toBe(false);
});

test('placar incompleto não conta, e o campo vazio não vale zero', () => {
  expect(resultadosSimulados(jogos, {})).toEqual([]);
  expect(resultadosSimulados(jogos, { j0: { mandante: '2', visitante: '' }, j1: { mandante: '', visitante: '0' } })).toEqual([]);
  expect([placarDe({}, 'j0'), { mandante: '0', visitante: '' }, { mandante: '', visitante: '1' }, { mandante: '0', visitante: '0' }].map(incompleto)).toEqual([false, true, true, false]);
});

test('zero é um placar válido, e os cartões ficam nulos', () => {
  expect(resultadosSimulados(jogos, { j0: { mandante: '0', visitante: '05' } })).toEqual([{ mandanteId: 'c0', visitanteId: 'c1', golsMandante: 0, golsVisitante: 5, cartoes: null }]);
});

test('um placar de 2 x 1: vencedor em 1º, perdedor em 16º e os demais empatados', () => {
  const linhas = simular({ j0: { mandante: '2', visitante: '1' } });
  expect(linhas[0]).toMatchObject({ clubeId: 'c0', posicao: 1, posicaoFim: 1, pontos: 3 });
  expect(linhas.at(-1)).toMatchObject({ clubeId: 'c1', posicao: 16, pontos: 0 });
  expect(linhas.at(-1) && zonaDe(regulamento.zonas, linhas.at(-1)!)?.tipo).toBe('rebaixamento');
  expect(linhas.slice(1, 15).every((l) => l.posicao === 2 && l.posicaoFim === 15 && l.criterioPendente === 'sorteio')).toBe(true);
  expect(simular({ j0: { mandante: '1', visitante: '1' } }).filter((l) => l.pontos === 1).map((l) => l.clubeId)).toEqual(['c0', 'c1']);
});

test('1 x 0 em todos os jogos: duas faixas, pendentes por falta de cartões', () => {
  const placares = Object.fromEntries(jogos.map((j) => [j.id, { mandante: '1', visitante: '0' }]));
  expect(faixas(placares)).toMatchObject({ c0: '1-8', c14: '1-8', c1: '9-16', c15: '9-16' });
  expect(new Set(simular(placares).map((l) => l.criterioPendente))).toEqual(new Set(['menosVermelhos']));
});
