import { createHash } from 'node:crypto';
import { describe, expect, test } from 'vitest';
import { criarGoogle } from './google.ts';

const AGORA = new Date('2027-01-05T12:00:00Z');
const PEDIDO = { state: 'estado', nonce: 'unico', verificador: 'verificador' };
const IDENTIDADE = { iss: 'https://accounts.google.com', aud: 'cliente', exp: AGORA.getTime() / 1000 + 60, nonce: 'unico', sub: '123', email: 'Ana@Gmail.com', email_verified: true };
const token = (dados: object) => `x.${Buffer.from(JSON.stringify(dados)).toString('base64url')}.y`;

function montar(responder: (url: string, init: RequestInit) => Promise<Response> | Response, limiteMs?: number) {
  const buscar = (async (url: string, init: RequestInit) => responder(url, init)) as unknown as typeof fetch;
  return criarGoogle({ clientId: 'cliente', clientSecret: 'segredo', retorno: 'http://localhost:3000/api/entrar/google/retorno', agora: () => AGORA, buscar, limiteMs });
}
const identificar = (dados: object) => montar(() => Response.json({ id_token: token({ ...IDENTIDADE, ...dados }) })).identificar('codigo', PEDIDO);

test('o endereço de entrada pede só a identificação e o e-mail, com a escolha da conta', () => {
  const url = new URL(montar(() => new Response()).enderecoDeEntrada(PEDIDO));
  expect(url.origin + url.pathname).toBe('https://accounts.google.com/o/oauth2/v2/auth');
  expect(Object.fromEntries(url.searchParams)).toEqual({
    response_type: 'code', client_id: 'cliente', redirect_uri: 'http://localhost:3000/api/entrar/google/retorno', scope: 'openid email', prompt: 'select_account',
    state: 'estado', nonce: 'unico', code_challenge: createHash('sha256').update('verificador').digest('base64url'), code_challenge_method: 'S256',
  });
});

test('troca o código com o segredo e o verificador', async () => {
  let enviado = {};
  const google = montar((url, { body }) => { enviado = { url, ...Object.fromEntries(body as URLSearchParams) }; return Response.json({ id_token: token(IDENTIDADE) }); });
  expect(await google.identificar('codigo', PEDIDO)).toEqual({ id: '123', email: 'ana@gmail.com', emailGarantido: true });
  expect(enviado).toEqual({
    url: 'https://oauth2.googleapis.com/token', grant_type: 'authorization_code', code: 'codigo', code_verifier: 'verificador', client_id: 'cliente',
    client_secret: 'segredo', redirect_uri: 'http://localhost:3000/api/entrar/google/retorno',
  });
});

test.each([
  ['Gmail', {}, true],
  ['confirmação em texto', { email_verified: 'true' }, true],
  ['Gmail não confirmado', { email_verified: false }, false],
  ['sem a confirmação', { email_verified: undefined }, false],
  ['organização', { email: 'ana@empresa.com', hd: 'empresa.com' }, true],
  ['outro provedor', { email: 'ana@outlook.com' }, false],
  ['domínio parecido', { email: 'ana@xgmail.com' }, false],
])('posse do e-mail: %s', async (_, dados, garantido) => {
  expect((await identificar(dados)).emailGarantido).toBe(garantido);
});

describe('falhas', () => {
  test.each([
    ['outro emissor', { iss: 'https://outro.com' }, 'identidade-recusada'],
    ['outro cliente', { aud: 'outro' }, 'identidade-recusada'],
    ['vencido', { exp: AGORA.getTime() / 1000 }, 'identidade-recusada'],
    ['outro pedido', { nonce: 'x' }, 'identidade-recusada'],
    ['sem identificador', { sub: '' }, 'identidade-invalida'],
    ['sem e-mail', { email: undefined }, 'identidade-invalida'],
  ])('%s', async (_, dados, codigo) => {
    await expect(identificar(dados)).rejects.toMatchObject({ servico: 'google', codigo });
  });

  test.each<[string, () => Promise<Response> | Response, string]>([
    ['código recusado', () => Response.json({ error: 'invalid_grant', error_description: 'ana@gmail.com' }, { status: 400 }), 'invalid_grant'],
    ['erro sem padrão', () => Response.json({ error: 'Ana ana@gmail.com' }, { status: 500 }), 'status-500'],
    ['sem token', () => Response.json({}), 'resposta-invalida'],
    ['token ilegível', () => Response.json({ id_token: 'abc' }), 'identidade-invalida'],
    ['página HTML', () => new Response('<html>'), 'sem-resposta'],
    ['sem rede', () => Promise.reject(new TypeError('fetch failed')), 'sem-resposta'],
  ])('%s', async (_, responder, codigo) => {
    await expect(montar(responder).identificar('codigo', PEDIDO)).rejects.toMatchObject({ codigo });
  });

  test('demora', async () => {
    const preso = montar((_, { signal }) => new Promise((_r, recusar) => { signal?.addEventListener('abort', () => recusar(signal.reason)); }), 30);
    await expect(preso.identificar('codigo', PEDIDO)).rejects.toMatchObject({ codigo: 'demora' });
  });
});
