import test from 'node:test';
import assert from 'node:assert/strict';
import { calcular, classificacaoAtual, classificar, bloqueioClassificacao, proximaRodada, rodadaAtual, zonaDe } from '../src/shared/dominio.js';
import { bloqueioProjecao, projetar } from '../src/shared/projecao.js';

const clubes = ['a', 'b', 'c', 'd'].map((id) => ({ id, nome: id.toUpperCase() }));
const regulamento = { fases: ['F', 'M'], faseClassificacao: 'F', pontos: { vitoria: 3, empate: 1, derrota: 0 }, criteriosDesempate: ['vitorias', 'saldoGols', 'golsPro', 'menosVermelhos', 'sorteio'], zonas: [{ nome: 'Z', tipo: 'classificacao', de: 1, ate: 2 }] };
const jogo = (id, rodada, mandante, visitante, p, extra = {}) => ({ id, fase: 'F', rodada, data: null, mandante, visitante, situacao: p ? 'encerrada' : 'agendada', placar: p ? { mandante: p[0], visitante: p[1] } : null, ...extra });
const base = (jogos, mais = {}) => ({ conjuntos: Object.fromEntries(Object.entries({ clubes, regulamento, jogos, ...mais }).map(([k, dados]) => [k, { dados }])) });
const linha = (ls, c) => ls.find((l) => l.clube === c);

test('pontuação, colunas e corte por rodada', () => {
  const b = base([jogo('1', 1, 'a', 'b', [2, 0]), jogo('2', 1, 'c', 'd', [1, 1]), jogo('3', 2, 'b', 'a', [3, 0])]);
  const a = linha(calcular(b), 'a');
  assert.deepEqual([a.pontos, a.j, a.v, a.e, a.d, a.gp, a.gc, a.sg], [3, 2, 1, 0, 1, 2, 3, -1]);
  assert.equal(linha(calcular(b, { ateRodada: 1 }), 'a').j, 1);
});

test('a ordem dos critérios vem do regulamento', () => {
  const jogos = [jogo('1', 1, 'a', 'c', [1, 0]), jogo('2', 1, 'b', 'd', [4, 3]), jogo('3', 2, 'a', 'd', [1, 0]), jogo('4', 2, 'b', 'c', [1, 0])];
  assert.equal(calcular(base(jogos))[0].clube, 'b');
  assert.equal(classificar({ clubes, jogos, regulamento: { ...regulamento, criteriosDesempate: ['golsContra'] } })[0].clube, 'a');
});

test('cartões ausentes e sorteio deixam o empate pendente', () => {
  const jogos = [jogo('1', 1, 'a', 'c', [1, 0]), jogo('2', 1, 'b', 'd', [1, 0])];
  const a = linha(calcular(base(jogos)), 'a');
  assert.deepEqual([a.posicao, a.posicaoFim], [1, 2]);
  const cartoes = (m) => ({ cartoes: { mandante: { amarelos: 0, vermelhos: m }, visitante: { amarelos: 0, vermelhos: 0 } } });
  const com = calcular(base([jogo('1', 1, 'a', 'c', [1, 0], cartoes(1)), jogo('2', 1, 'b', 'd', [1, 0], cartoes(0))]));
  assert.deepEqual([com[0].clube, com[0].posicaoFim], ['b', 1]);
  assert.equal(zonaDe(regulamento, { posicao: 2, posicaoFim: 3 }), null);
});

test('simulação preserva resultados oficiais e não altera a base', () => {
  const b = base([jogo('1', 1, 'a', 'b', [2, 0]), jogo('2', 1, 'c', 'd')]);
  const antes = JSON.stringify(b);
  const s = calcular(b, { simulados: new Map([['1', { mandante: 0, visitante: 9 }], ['2', { mandante: 1, visitante: 0 }]]) });
  assert.equal(linha(s, 'a').pontos, 3);
  assert.equal(linha(s, 'c').pontos, 3);
  assert.equal(JSON.stringify(b), antes);
});

test('próxima rodada ignora adiados e remarcados', () => {
  const b = base([jogo('1', 1, 'a', 'b', null, { situacao: 'adiada' }), jogo('2', 2, 'a', 'c', null, { remarcada: true }), jogo('3', 3, 'a', 'd')]);
  assert.equal(proximaRodada(b), 3);
  const mata = { ...jogo('m', 1, null, null), fase: 'M' };
  assert.deepEqual(rodadaAtual(base([jogo('1', 1, 'a', 'b', [0, 0]), mata])), { fase: 'M', rodada: 1 });
});

test('sem regulamento não há classificação calculada', () => {
  const b = base([jogo('1', 1, 'a', 'b', [2, 0])]);
  delete b.conjuntos.regulamento;
  assert.match(bloqueioClassificacao(b), /regulamento/);
  assert.ok(classificacaoAtual(b).bloqueio);
});

test('classificação publicada prevalece e a divergência aparece', () => {
  const jogos = [jogo('1', 1, 'a', 'b', [2, 0]), jogo('2', 1, 'c', 'd', [1, 0])];
  const linhas = calcular(base(jogos)).map((l, i) => ({ ...l, posicao: i + 1, pontos: l.clube === 'a' ? 1 : l.pontos }));
  const r = classificacaoAtual(base(jogos, { classificacao: { rodada: 1, linhas } }));
  assert.equal(r.origem, 'publicada');
  assert.deepEqual(r.divergencias.map((d) => [d.clube, d.campo]), [['a', 'pontos']]);
});

test('projeção: bloqueio por amostra, e probabilidades coerentes', () => {
  const cfg = { minimoJogosPorClube: 2, simulacoes: 300 };
  const poucos = base([jogo('1', 1, 'a', 'b', [2, 0]), jogo('2', 1, 'c', 'd', [1, 0]), jogo('3', 2, 'a', 'c')]);
  assert.match(bloqueioProjecao(poucos, cfg, 0), /insuficientes/);
  const b = base([jogo('1', 1, 'a', 'b', [2, 0]), jogo('2', 1, 'c', 'd', [1, 0]), jogo('3', 2, 'a', 'c', [3, 1]), jogo('4', 2, 'b', 'd', [1, 1]), jogo('5', 3, 'a', 'd'), jogo('6', 3, 'b', 'c')]);
  assert.equal(bloqueioProjecao(b, cfg, 0), null);
  const p = projetar(b, cfg);
  assert.ok(Math.abs(p.clubes.reduce((s, c) => s + c.zonas[0], 0) - 2) < 1e-9);
  assert.equal(p.clubes[0].clube, 'a');
  assert.deepEqual(projetar(b, cfg), p);
});
