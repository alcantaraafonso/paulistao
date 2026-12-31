import { expect, test } from 'vitest';
import { formatarFaixa, formatarInicio } from './formatacao.ts';

const INICIO = '2027-01-09T19:00:00.000Z';

test('com horário, usa o fuso informado', () => {
  expect(formatarInicio('2027-01-09', INICIO, 'America/Sao_Paulo')).toBe('09/01/2027, 16:00');
  expect(formatarInicio('2027-01-09', INICIO, 'Asia/Tokyo')).toBe('10/01/2027, 04:00');
});

test('só com a data, ela não muda com o fuso', () => {
  for (const fuso of ['America/Sao_Paulo', 'Asia/Tokyo']) {
    expect(formatarInicio('2027-01-24', null, fuso)).toBe('24/01/2027, horário a definir');
  }
});

test('sem data', () => {
  expect(formatarInicio(null, null)).toBe('Data a definir');
});

test('faixa de posições', () => {
  expect(formatarFaixa(3, 3)).toBe('3º');
  expect(formatarFaixa(3, 4)).toBe('3º–4º');
});
