import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { migrarBanco, type Banco } from '../db/conexao.ts';
import { lerSeed } from '../db/seed/arquivos.ts';
import { carregarDados } from '../db/seed/carga.ts';
import { validarConjuntos } from '../db/seed/validar.ts';
import { clube, jogo } from '../db/schema.ts';
import { criarClassificacaoRepository } from './classificacao-repository.ts';
import { criarJogosRepository } from './jogos-repository.ts';
import { criarProcedenciaRepository } from './procedencia-repository.ts';
import { criarRankingRepository } from './ranking-repository.ts';

let banco: Banco;
beforeAll(() => {
  banco = migrarBanco(':memory:');
  carregarDados(banco, validarConjuntos(lerSeed()));
});
afterAll(() => banco.$client.close());

test('jogos trazem clubes e estádio, e ficam sem estádio quando a fonte não informa', () => {
  const jogos = criarJogosRepository(banco).listar();
  expect(jogos).toHaveLength(64);
  expect(jogos.filter((j) => j.estadio !== null)).toHaveLength(15);
  expect(jogos.find((j) => j.id === 'r1-corinthians-novorizontino')).toMatchObject({
    mandante: { id: 'corinthians', nome: 'Corinthians', sigla: null, escudo: 'corinthians.png' },
    visitante: { id: 'novorizontino', nome: 'Novorizontino' },
    estadio: 'Neo Química Arena',
  });
});

test('fases seguem o regulamento', () => {
  const repositorio = criarJogosRepository(banco);
  expect(repositorio.contarClubes()).toBe(16);
  expect(repositorio.listarFases()).toEqual(['Primeira Fase', 'Quartas de Final', 'Semifinal', 'Fase Final']);
});

test('pontuação é nula para clube fora da fonte e ausente para clube inexistente', () => {
  const pontos = criarRankingRepository(banco).buscarPontuacao(['santos', 'juventus', 'inexistente']);
  expect(Object.fromEntries(pontos.map((p) => [p.clube.id, p.pontos]))).toEqual({ santos: 10272, juventus: null });
});

test('ranking completo, com o clube só para participantes', () => {
  const repositorio = criarRankingRepository(banco);
  const linhas = repositorio.listar();
  expect(linhas).toHaveLength(19);
  expect(linhas.filter((l) => l.clube)).toHaveLength(13);
  expect(linhas.find((l) => l.nome === 'Ponte Preta')).toEqual({ nome: 'Ponte Preta', clube: null, posicaoSp: 9, posicaoBr: 38, pontos: 4009, variacao: 0 });
  expect(repositorio.listarSemPontuacao().sort()).toEqual(['Capivariano', 'Juventus', 'Noroeste']);
});

test('procedência de jogos e ranking', () => {
  const repositorio = criarProcedenciaRepository(banco);
  expect(repositorio.buscar('jogos')?.origem).toMatch(/^Tabela de Jogos do Paulistão 2027/);
  expect(repositorio.buscar('ranking-fpf')?.dataReferencia).toBe('2026-12-07');
  expect(repositorio.buscar('regulamento')?.origem).toMatch(/^Regulamento Específico/);
  expect(repositorio.buscar('classificacao-publicada')?.origem).toBeNull();
});

test('dados da classificação: só a primeira fase, com cartões quando registrados', () => {
  const repositorio = criarClassificacaoRepository(banco);
  expect(repositorio.listarClubes()).toHaveLength(16);
  expect(repositorio.buscarRegulamento()).toMatchObject({ versao: 'Publicação 33619 da FPF', faseClassificacao: 'Primeira Fase', pontos: { vitoria: 3, empate: 1, derrota: 0 } });
  expect(repositorio.listarPublicadas()).toEqual([]);
  expect(repositorio.listarJogos('Primeira Fase')).toHaveLength(64);
  expect(repositorio.listarJogos('Primeira Fase').every((j) => j.cartoes === null)).toBe(true);

  const cartoes = { amarelosMandante: 2, vermelhosMandante: 0, amarelosVisitante: 3, vermelhosVisitante: 1 };
  const [a, b] = banco.select().from(clube).limit(2).all();
  banco.update(jogo).set({ situacao: 'encerrada', golsMandante: 2, golsVisitante: 1, ...cartoes }).where(eq(jogo.id, 'r1-corinthians-novorizontino')).run();
  banco.insert(jogo).values({ id: 'quartas', fase: 'Quartas de Final', rodada: 1, mandanteId: a!.id, visitanteId: b!.id, situacao: 'encerrada', golsMandante: 9, golsVisitante: 0 }).run();
  const jogos = repositorio.listarJogos('Primeira Fase');
  expect(jogos).toHaveLength(64);
  expect(jogos.filter((j) => j.situacao === 'encerrada')).toEqual([
    { rodada: 1, situacao: 'encerrada', mandanteId: 'corinthians', visitanteId: 'novorizontino', golsMandante: 2, golsVisitante: 1, cartoes },
  ]);
});
