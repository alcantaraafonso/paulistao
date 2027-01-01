import { expect, test } from 'vitest';
import { resolverRetorno } from './retorno.ts';

const ORIGEM = 'http://localhost:3000';

test.each([
  ['/clubes/santos', '/clubes/santos'],
  ['/jogos?rodada=2&clube=santos', '/jogos?rodada=2&clube=santos'],
  ['/jogos#dia', '/jogos'],
  [`${ORIGEM}/simulador`, '/simulador'],
  ['/', '/'],
])('aceita %s', (destino, esperado) => {
  expect(resolverRetorno(destino, ORIGEM)).toBe(esperado);
});

test.each([
  null, undefined, '', '//outro.com', '/.//outro.com', '/..//outro.com', '/\\outro.com', '\\\\outro.com', '/\t/outro.com', 'https://outro.com/jogos', 'http://localhost:3001/jogos',
  'javascript:alert(1)', 'data:text/html,x', 'http://', '/api/sair', '/api', '/entrar', '/entrar/', '/entrar?voltar=/jogos',
])('recusa %j', (destino) => {
  expect(resolverRetorno(destino, ORIGEM)).toBe('/conta');
});
