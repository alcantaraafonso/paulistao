import { expect, test } from 'vitest';
import { descreverNumero, descreverPosicao, descreverVariacao, formatarFaixa, formatarInicio, formatarEspera, nomeDoEmail } from './formatacao.ts';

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

test('posição no ranking', () => {
  expect(descreverPosicao(1)).toEqual({ visivel: '1º', lido: '1º' });
  expect(descreverPosicao(null)).toEqual({ visivel: 'n/d', lido: 'não disponível' });
});

test('variação no ranking', () => {
  expect(descreverVariacao(9)).toEqual({ visivel: '▲\u00a09', lido: 'subiu 9 posições' });
  expect(descreverVariacao(-5)).toEqual({ visivel: '▼\u00a05', lido: 'caiu 5 posições' });
  expect(descreverVariacao(1).lido).toBe('subiu 1 posição');
  expect(descreverVariacao(-1).lido).toBe('caiu 1 posição');
  expect(descreverVariacao(0)).toEqual({ visivel: '=', lido: 'sem mudança' });
  expect(descreverVariacao(null)).toEqual({ visivel: 'n/d', lido: 'não disponível' });
});

test('número informado, inclusive zero, ou ausente', () => {
  expect(descreverNumero(0)).toEqual({ visivel: '0', lido: '0' });
  expect(descreverNumero(null)).toEqual({ visivel: 'n/d', lido: 'não disponível' });
});

test('espera em segundos ou em minutos arredondados para cima', () => {
  expect([1, 45, 60, 61, 3300, 3600].map(formatarEspera)).toEqual(['1 segundo', '45 segundos', '1 minuto', '2 minutos', '55 minutos', '60 minutos']);
});

test.each([['maria.silva@exemplo.com', 'maria.silva'], ['maria+portal@exemplo.com', 'maria'], ['maria+a+b@exemplo.com', 'maria'], ['+portal@exemplo.com', '+portal']])('nome a partir do e-mail: %s', (email, nome) => {
  expect(nomeDoEmail(email)).toBe(nome);
});
