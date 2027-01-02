import { describe, expect, test } from 'vitest';
import { classificar, zonaDe } from '../shared/classificacao/classificar.ts';
import type { Regulamento } from '../shared/types/classificacao.ts';
import type { Jogo } from '../shared/types/comum.ts';
import {
  aceitaGols, considerada, contarFora, contarIncompletos, contarSubstituidos, dosJogos, incompleto, limparRodada, limparSubstituidos, paraCampos, paraSalvar, placarDe, resultadosAte, resultadosSimulados,
  rodadaVigente, rodadasPreenchidas, rodadasSimulaveis, type Placares,
} from './simulacao.ts';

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

/** 8 rodadas de 8 jogos, sem confronto repetido: `r1j0` é o primeiro jogo da rodada 1. */
const fase = Array.from({ length: 8 }, (_, r) =>
  Array.from({ length: 8 }, (_, i): Jogo => ({ ...jogos[0]!, id: `r${r + 1}j${i}`, rodada: r + 1, mandante: clubes[i]!, visitante: clubes[8 + ((i + r) % 8)]! })),
).flat();
/** A fase com alguns jogos em outra situação, e os resultados oficiais dos encerrados, todos 1 x 0. */
function comSituacoes(situacoes: (j: Jogo) => Jogo['situacao']) {
  const lista = fase.map((j): Jogo => ({ ...j, situacao: situacoes(j) }));
  const encerrados = lista.filter((j) => j.situacao === 'encerrada');
  return { jogos: lista, resultados: encerrados.map((j) => ({ rodada: j.rodada, mandanteId: j.mandante.id, visitanteId: j.visitante.id, golsMandante: 1, golsVisitante: 0, cartoes: null })) };
}
const placar = { mandante: '2', visitante: '0' };
const preencher = (...rodadas: number[]): Placares => Object.fromEntries(fase.filter((j) => rodadas.includes(j.rodada)).map((j) => [j.id, placar]));
const contar = (...args: Parameters<typeof resultadosAte>) => { const r = resultadosAte(...args); return [r.oficiais.length, r.simulados.length]; };
const estreia = comSituacoes(() => 'agendada');
/** Rodadas 1 a 3 encerradas, salvo um adiado na 1, e um antecipado da 8. */
const meio = comSituacoes((j) => (j.id === 'r1j0' ? 'adiada' : j.rodada <= 3 || j.id === 'r8j0' ? 'encerrada' : 'agendada'));

test('o passador tem só as rodadas com jogo sem resultado, com o preenchimento de cada uma', () => {
  expect(rodadasSimulaveis(meio.jogos, { r1j0: placar, r4j0: placar, r4j1: { mandante: '1', visitante: '' }, r5j0: { mandante: '', visitante: '1' } })).toEqual([
    { rodada: 1, completos: 1, total: 1 }, { rodada: 4, completos: 1, total: 8 }, { rodada: 5, completos: 0, total: 8 },
    { rodada: 6, completos: 0, total: 8 }, { rodada: 7, completos: 0, total: 8 }, { rodada: 8, completos: 0, total: 7 },
  ]);
});

test('a conta vai até a rodada escolhida, e não volta antes da última disputada', () => {
  expect([considerada(1, null), considerada(4, 3), considerada(6, 3), considerada(1, 3)]).toEqual([1, 4, 6, 3]);
});

test('placares de rodadas posteriores ficam guardados, mas fora da conta', () => {
  const placares = preencher(4, 5, 6);
  expect(contar(meio, placares, 6)).toEqual([23, 24]);
  expect(contar(meio, placares, 5)).toEqual([23, 16]);
  expect(contar(meio, placares, 8)).toEqual([24, 24]);
});

test('um jogo adiado simulado soma ao que já foi disputado', () => {
  expect(contar(meio, { r1j0: placar }, considerada(1, 3))).toEqual([23, 1]);
});

test('um placar digitado não substitui um resultado oficial', () => {
  expect(contar(meio, { r2j0: placar }, 4)).toEqual([23, 0]);
});

test('jogos fora da conta: sem placar em outras rodadas e encerrados depois', () => {
  expect(contarFora(estreia.jogos, {}, 3, 3)).toEqual({ semPlacar: 16, encerradosDepois: 0 });
  expect(contarFora(meio.jogos, {}, 4, 4)).toEqual({ semPlacar: 1, encerradosDepois: 1 });
  expect(contarFora(meio.jogos, { r1j0: { mandante: '1', visitante: '' } }, 4, 4).semPlacar).toBe(1);
  expect(contarFora(meio.jogos, { r1j0: placar }, 4, 4).semPlacar).toBe(0);
  expect(contarFora(meio.jogos, {}, 8, 8)).toEqual({ semPlacar: 33, encerradosDepois: 0 });
});

test('limpar uma rodada preserva as outras', () => {
  expect(limparRodada(preencher(1, 2), fase, 2)).toEqual(preencher(1));
});

test('8 rodadas completas: 8 jogos por clube', () => {
  const { oficiais, simulados } = resultadosAte(estreia, preencher(1, 2, 3, 4, 5, 6, 7, 8), 8);
  expect(classificar(clubes, [...oficiais, ...simulados], regulamento).map((l) => l.jogos)).toEqual(Array(16).fill(8));
});

describe('simulações salvas', () => {
  const [encerrado, agendado, outro] = [{ ...jogos[0]!, situacao: 'encerrada' as const, golsMandante: 0, golsVisitante: 0 }, jogos[1]!, { ...jogos[2]!, rodada: 2 }];
  const tabela = [encerrado, agendado, outro];
  const placares: Placares = { j0: { mandante: '2', visitante: '1' }, j1: { mandante: '05', visitante: '0' }, j2: { mandante: '3', visitante: '' } };

  test('só os placares completos são enviados, inclusive o do jogo encerrado', () => {
    expect(paraSalvar(placares)).toEqual([{ jogoId: 'j0', golsMandante: 2, golsVisitante: 1 }, { jogoId: 'j1', golsMandante: 5, golsVisitante: 0 }]);
    expect(paraSalvar({})).toEqual([]);
  });
  test('o que foi salvo volta aos campos', () => {
    expect(paraCampos([{ jogoId: 'j0', golsMandante: 0, golsVisitante: 99 }])).toEqual({ j0: { mandante: '0', visitante: '99' } });
    expect(paraSalvar(paraCampos(paraSalvar(placares)))).toEqual(paraSalvar(placares));
  });
  test('o resultado oficial substitui o placar, que pode ser limpo', () => {
    expect(contarSubstituidos(tabela, placares)).toBe(1);
    expect(rodadasPreenchidas(tabela, { j0: placares.j0! })).toEqual(new Set([1]));
    expect(contarSubstituidos(tabela, limparRodada(placares, tabela, 1))).toBe(0);
    expect(Object.keys(limparSubstituidos(placares, tabela))).toEqual(['j1', 'j2']);
  });
  test('incompletos contam só nos jogos com campo na tela', () => {
    expect(contarIncompletos(tabela, { ...placares, j0: { mandante: '1', visitante: '' } })).toBe(1);
    expect(contarSubstituidos(tabela, { j0: { mandante: '1', visitante: '' } })).toBe(0);
  });
  test('a rodada guardada vale enquanto tiver jogos a simular', () => {
    const rodadas = rodadasSimulaveis([agendado, outro], {});
    expect([2, 9, null].map((r) => rodadaVigente(r, rodadas, 1))).toEqual([2, 1, 1]);
  });
  test('placares de jogos que saíram da tabela são descartados', () => {
    expect(Object.keys(dosJogos(placares, [agendado, outro]))).toEqual(['j1', 'j2']);
  });
});
