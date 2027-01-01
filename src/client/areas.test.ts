import { expect, test } from 'vitest';
import { areaDe } from './areas.ts';

test('área de um endereço', () => {
  expect(areaDe('/')?.nome).toBe('Início');
  expect(areaDe('/clubes/santos')?.nome).toBe('Clubes');
  expect(areaDe('/classificacao')?.nome).toBe('Classificação');
  expect(areaDe('/classificacao/')?.nome).toBe('Classificação');
  expect(areaDe('/classificacao/x')).toBeUndefined();
  expect(areaDe('/jogos')?.nome).toBe('Jogos');
  expect(areaDe('/jogos/x')).toBeUndefined();
  expect(areaDe('/ranking')?.nome).toBe('Ranking FPF');
  expect(areaDe('/ranking/x')).toBeUndefined();
  expect(areaDe('/simulador')?.nome).toBe('Simulador');
  expect(areaDe('/simulador/x')).toBeUndefined();
  expect(areaDe('/clubes-antigos')).toBeUndefined();
  expect(areaDe('/nao-existe')).toBeUndefined();
});
