import { afterAll, beforeAll, expect, test } from 'vitest';
import { migrarBanco, type Banco } from '../db/conexao.ts';
import { lerSeed } from '../db/seed/arquivos.ts';
import { carregarDados } from '../db/seed/carga.ts';
import { validarConjuntos } from '../db/seed/validar.ts';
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

test('procedência de jogos e ranking', () => {
  const repositorio = criarProcedenciaRepository(banco);
  expect(repositorio.buscar('jogos')?.origem).toMatch(/^Tabela de Jogos do Paulistão 2027/);
  expect(repositorio.buscar('ranking-fpf')?.dataReferencia).toBe('2026-12-07');
});
