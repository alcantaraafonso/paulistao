import { expect, test } from 'vitest';
import type { JogoDaFase, LinhaPublicada } from '../repositories/classificacao-repository.ts';
import { criarClassificacaoService } from './classificacao-service.ts';

const clubes = ['A', 'B', 'C', 'D'].map((id) => ({ id, nome: `Clube ${id}`, sigla: null, escudo: null }));
const regulamento = {
  versao: 'teste',
  faseClassificacao: 'Primeira Fase',
  pontos: { vitoria: 3, empate: 1, derrota: 0 },
  criteriosDesempate: ['vitorias' as const, 'saldoGols' as const, 'golsPro' as const, 'menosVermelhos' as const, 'sorteio' as const],
  zonas: [],
};

const jogo = (rodada: number, dados: Partial<JogoDaFase> = {}): JogoDaFase => ({
  rodada, situacao: 'agendada', mandanteId: 'A', visitanteId: 'B', golsMandante: null, golsVisitante: null, cartoes: null, ...dados,
});
const encerrado = (rodada: number, dados: Partial<JogoDaFase> = {}) => jogo(rodada, { situacao: 'encerrada', golsMandante: 1, golsVisitante: 0, ...dados });

/** Tabela publicada a partir de "clube: posição, pontos"; os demais números são os de A 1 x 0 B. */
const publicada = (rodada: number, mudancas: Record<string, Partial<LinhaPublicada>> = {}): LinhaPublicada[] => {
  const zerada = { rodada, pontos: 0, jogos: 0, vitorias: 0, empates: 0, derrotas: 0, golsPro: 0, golsContra: 0, saldoGols: 0 };
  return [
    { ...zerada, clubeId: 'A', posicao: 1, pontos: 3, jogos: 1, vitorias: 1, golsPro: 1, saldoGols: 1 },
    { ...zerada, clubeId: 'C', posicao: 2 },
    { ...zerada, clubeId: 'D', posicao: 3 },
    { ...zerada, clubeId: 'B', posicao: 4, jogos: 1, derrotas: 1, golsContra: 1, saldoGols: -1 },
  ].map((l) => ({ ...l, ...mudancas[l.clubeId] }));
};

function consultar(jogos: JogoDaFase[], { publicadas = [] as LinhaPublicada[], semClubes = false, semRegulamento = false } = {}) {
  return criarClassificacaoService(
    {
      listarClubes: () => (semClubes ? [] : clubes),
      buscarRegulamento: () => (semRegulamento ? undefined : regulamento),
      listarJogos: () => jogos,
      listarPublicadas: () => publicadas,
    },
    { buscar: () => undefined },
  ).consultar();
}
const pontos = (r: ReturnType<typeof consultar>, rodada: number, clubeId = 'A') => r.rodadas.find((x) => x.rodada === rodada)?.linhas.find((l) => l.clubeId === clubeId)?.pontos;

test('jogos em andamento, adiados e agendados não contam e aparecem como pendentes', () => {
  const r = consultar([encerrado(1), jogo(1, { situacao: 'em_andamento', golsMandante: 5, golsVisitante: 0 }), jogo(1, { situacao: 'adiada' }), jogo(1), jogo(2)]);
  expect(r.rodadas).toHaveLength(1);
  expect(r.rodadas[0]).toMatchObject({ rodada: 1, tipo: 'calculada', jogosPendentes: 3, comResultado: true });
  expect(pontos(r, 1)).toBe(3);
});

test('cada rodada soma os resultados até ela, e só entram as que têm resultado', () => {
  const r = consultar([encerrado(1), encerrado(2), encerrado(3), jogo(4), jogo(5)]);
  expect(r.rodadas.map((x) => x.rodada)).toEqual([1, 2, 3]);
  expect([1, 2, 3].map((n) => pontos(r, n))).toEqual([3, 6, 9]);
  expect(r.rodadaInicial).toBe(3);
});

test('jogo adiado realizado depois conta na sua rodada e nas seguintes', () => {
  const antes = consultar([encerrado(1), jogo(2, { situacao: 'adiada' }), encerrado(2, { mandanteId: 'C', visitanteId: 'D' }), encerrado(3)]);
  const depois = consultar([encerrado(1), encerrado(2), encerrado(2, { mandanteId: 'C', visitanteId: 'D' }), encerrado(3)]);
  expect([1, 2, 3].map((n) => pontos(antes, n))).toEqual([3, 3, 6]);
  expect([1, 2, 3].map((n) => pontos(depois, n))).toEqual([3, 6, 9]);
});

test('jogo antecipado não muda a rodada de abertura, mas continua disponível', () => {
  const r = consultar([encerrado(1), encerrado(2), encerrado(3), jogo(4), encerrado(8)]);
  expect(r.rodadaInicial).toBe(3);
  expect(r.rodadas.map((x) => x.rodada)).toEqual([1, 2, 3, 8]);
});

test('só um jogo antecipado: abre na rodada dele', () => {
  const r = consultar([jogo(1), jogo(2), encerrado(8)]);
  expect(r.rodadaInicial).toBe(8);
  expect(r.rodadas[0]).toMatchObject({ rodada: 8, jogosPendentes: 2 });
});

test('tabela publicada prevalece na sua rodada, com as diferenças', () => {
  const r = consultar([encerrado(1), encerrado(2)], { publicadas: publicada(1, { A: { pontos: 0, posicao: 4 }, B: { posicao: 1 } }) });
  expect(r.rodadas.map((x) => x.tipo)).toEqual(['publicada', 'calculada']);
  expect(pontos(r, 1)).toBe(0);
  expect(pontos(r, 2)).toBe(6);
  expect(r.rodadas[0]?.divergencias).toEqual([
    { clubeId: 'B', campo: 'posicao', publicada: 1, calculada: 4 },
    { clubeId: 'A', campo: 'posicao', publicada: 4, calculada: 1 },
    { clubeId: 'A', campo: 'pontos', publicada: 0, calculada: 3 },
  ]);
});

test('posição dentro da faixa calculada não é diferença', () => {
  // C e D estão empatados na faixa do 2º ao 3º; a publicada os separa.
  expect(consultar([encerrado(1)], { publicadas: publicada(1) }).rodadas[0]).toMatchObject({ tipo: 'publicada', divergencias: [] });
});

test('tabela publicada sem resultados da rodada não é comparada', () => {
  const r = consultar([encerrado(1), jogo(2)], { publicadas: publicada(2, { A: { pontos: 9 } }) });
  expect(r.rodadas[1]).toMatchObject({ rodada: 2, tipo: 'publicada', comResultado: false, divergencias: [] });
  expect(r.rodadaInicial).toBe(2);
});

test('posições repetidas na publicação viram faixa, em ordem alfabética', () => {
  const linhas = consultar([encerrado(1)], { publicadas: publicada(1, { D: { posicao: 2 } }).reverse() }).rodadas[0]?.linhas;
  expect(linhas?.map((l) => [l.clubeId, l.posicao, l.posicaoFim, l.criterioPendente])).toEqual([['A', 1, 1, null], ['C', 2, 3, null], ['D', 2, 3, null], ['B', 4, 4, null]]);
});

test('antes da estreia há só a tabela zerada, sem rodada', () => {
  const r = consultar([jogo(1), jogo(2)]);
  expect(r.rodadaInicial).toBeNull();
  expect(r.rodadas).toHaveLength(1);
  expect(r.rodadas[0]).toMatchObject({ rodada: null, comResultado: false });
  expect(r.rodadas[0]?.linhas.every((l) => l.posicao === 1 && l.posicaoFim === 4)).toBe(true);
});

test('informa por que não há classificação', () => {
  expect(consultar([jogo(1)], { semRegulamento: true })).toMatchObject({ motivo: 'sem-regulamento', regulamento: null, rodadas: [], rodadaInicial: null });
  expect(consultar([jogo(1)], { semClubes: true })).toMatchObject({ motivo: 'sem-clubes', rodadas: [] });
  expect(consultar([])).toMatchObject({ motivo: 'sem-jogos', rodadas: [] });
});
