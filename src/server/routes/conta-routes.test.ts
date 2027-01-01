import type { FastifyInstance, LightMyRequestResponse } from 'fastify';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { codigoRecusadoSchema, contaSchema, esperaSchema } from '../../shared/types/conta.ts';
import { criarApp, type Login } from '../app.ts';
import { migrarBanco, type Banco } from '../db/conexao.ts';
import { FalhaExterna } from '../integracoes/falha-externa.ts';
import type { Google, IdentidadeGoogle } from '../integracoes/google.ts';

const PORTAL = 'http://localhost:3000';
const EMAIL = 'ana@gmail.com';
let banco: Banco;
let app: FastifyInstance;
let instante: number;
let codigo: string;
let erroNoEnvio: Error | null;
let identidade: IdentidadeGoogle | Error;
let registro: string;

const google: Google = {
  enderecoDeEntrada: ({ state }) => `https://accounts.google.com/?state=${state}`,
  identificar: async () => { if (identidade instanceof Error) throw identidade; return identidade; },
};
const montar = (login: Partial<Login> = {}) => criarApp({
  banco, agora: () => new Date(instante), logger: { level: 'warn', stream: { write: (linha: string) => { registro += linha; } } },
  login: { google, enviarCodigo: async (_, c) => { if (erroNoEnvio) throw erroNoEnvio; codigo = c; }, contato: 'contato@exemplo.com', portal: PORTAL, ...login },
});
beforeEach(() => {
  banco = migrarBanco(':memory:');
  instante = Date.parse('2027-01-05T12:00:00Z');
  [codigo, erroNoEnvio, registro] = ['', null, ''];
  identidade = { id: 'g1', email: EMAIL, emailGarantido: true };
  app = montar();
});
afterEach(async () => { await app.close(); banco.$client.close(); });

/** Um navegador: guarda os cookies e informa a origem, como o de verdade. */
function navegador(origem: string | undefined = PORTAL) {
  const cookies: Record<string, string> = {};
  const pedir = async (method: 'GET' | 'POST' | 'DELETE', url: string, payload?: object): Promise<LightMyRequestResponse> => {
    const r = await app.inject({ method, url, payload, cookies, headers: origem && method !== 'GET' ? { origin: origem } : {} });
    for (const c of r.cookies) if (c.value) cookies[c.name] = c.value; else delete cookies[c.name];
    return r;
  };
  const conta = async () => contaSchema.strict().parse((await pedir('GET', '/api/conta')).json());
  return {
    cookies, pedir, conta,
    async entrar(email = EMAIL) {
      await pedir('POST', '/api/entrar/codigo', { email });
      return pedir('POST', '/api/entrar/codigo/confirmar', { codigo });
    },
    async voltarDoGoogle(voltar = '/clubes/santos', extra: Record<string, string> = { code: 'x' }) {
      const ida = await pedir('GET', `/api/entrar/google?${new URLSearchParams({ voltar })}`);
      const state = new URL(String(ida.headers.location)).searchParams.get('state') ?? '';
      return pedir('GET', `/api/entrar/google/retorno?${new URLSearchParams({ state, ...extra })}`);
    },
  };
}
const contas = () => banco.$client.prepare('SELECT count(*) FROM usuario').pluck().get();

describe('código por e-mail', () => {
  test('entrada, consulta e saída', async () => {
    const n = navegador();
    expect(await n.conta()).toEqual({ usuario: null, formas: { google: true, email: true }, contato: 'contato@exemplo.com', codigoPendente: null });
    expect((await n.pedir('POST', '/api/entrar/codigo', { email: ' Ana@Gmail.com ' })).statusCode).toBe(204);
    expect((await n.conta()).codigoPendente).toEqual({ email: EMAIL, esperaSegundos: 60 });
    expect((await n.pedir('POST', '/api/entrar/codigo/confirmar', { codigo: ` ${codigo} ` })).statusCode).toBe(204);
    expect(await n.conta()).toMatchObject({ usuario: { email: EMAIL, emailGoogleEmUso: false }, codigoPendente: null });
    expect(Object.keys(n.cookies)).toEqual(['sessao']);
    const sessao = n.cookies.sessao ?? '';
    expect((await n.pedir('POST', '/api/sair')).statusCode).toBe(204);
    expect(n.cookies).toEqual({});
    n.cookies.sessao = sessao;
    expect((await n.conta()).usuario).toBeNull();
  });

  test('código errado, incompleto e anulado', async () => {
    const n = navegador();
    await n.pedir('POST', '/api/entrar/codigo', { email: EMAIL });
    const errado = codigo === '000000' ? '000001' : '000000';
    const confirmar = async (c: string) => { const r = await n.pedir('POST', '/api/entrar/codigo/confirmar', { codigo: c }); expect(r.statusCode).toBe(400); return codigoRecusadoSchema.parse(r.json()); };
    expect(await confirmar('12')).toMatchObject({ motivo: 'codigo-errado', restantes: 5 });
    for (const restantes of [4, 3, 2, 1]) expect(await confirmar(errado)).toMatchObject({ motivo: 'codigo-errado', restantes });
    expect(await confirmar(errado)).toMatchObject({ motivo: 'codigo-invalido' });
    expect(await confirmar(codigo)).toMatchObject({ motivo: 'codigo-invalido' });
    expect((await n.conta()).codigoPendente).toBeNull();
  });

  test('o código não vale em outro navegador', async () => {
    await navegador().pedir('POST', '/api/entrar/codigo', { email: EMAIL });
    const r = await navegador().pedir('POST', '/api/entrar/codigo/confirmar', { codigo });
    expect(r.json()).toMatchObject({ motivo: 'codigo-invalido' });
    expect(contas()).toBe(0);
  });

  test('a resposta é a mesma com e sem conta', async () => {
    await navegador().entrar();
    instante += 60_000;
    const [com, sem] = [await navegador().pedir('POST', '/api/entrar/codigo', { email: EMAIL }), await navegador().pedir('POST', '/api/entrar/codigo', { email: 'bia@gmail.com' })];
    expect([com.statusCode, com.body, Object.keys(com.headers)]).toEqual([sem.statusCode, sem.body, Object.keys(sem.headers)]);
  });

  test('e-mail inválido, limite e falha no envio', async () => {
    const n = navegador();
    for (const payload of [{ email: 'ana' }, { email: 'a@b.com, c@d.com' }, { email: 'a@b.com\nBcc: c@d.com' }, {}, undefined]) {
      expect((await n.pedir('POST', '/api/entrar/codigo', payload)).statusCode).toBe(400);
    }
    expect(codigo).toBe('');
    erroNoEnvio = new FalhaExterna('email', 'EAUTH 535');
    expect((await n.pedir('POST', '/api/entrar/codigo', { email: EMAIL })).statusCode).toBe(502);
    erroNoEnvio = null;
    expect((await n.pedir('POST', '/api/entrar/codigo', { email: EMAIL })).statusCode).toBe(204);
    const limite = await n.pedir('POST', '/api/entrar/codigo', { email: EMAIL });
    expect(limite.statusCode).toBe(429);
    expect(esperaSchema.parse(limite.json()).esperaSegundos).toBe(60);
  });
});

describe('Google', () => {
  test('entra e volta à página de origem, na mesma conta do código', async () => {
    await navegador().entrar();
    const n = navegador();
    const r = await n.voltarDoGoogle();
    expect([r.statusCode, r.headers.location]).toEqual([302, '/clubes/santos']);
    expect((await n.conta()).usuario?.email).toBe(EMAIL);
    expect(Object.keys(n.cookies)).toEqual(['sessao']);
    expect(contas()).toBe(1);
  });

  test.each(['//outro.com', '/.//outro.com', '/\\outro.com', 'javascript:alert(1)', 'https://outro.com/'])('endereço de retorno externo é ignorado: %s', async (voltar) => {
    expect((await navegador().voltarDoGoogle(voltar)).headers.location).toBe('/conta');
  });

  const recusas: [string, Record<string, string>, IdentidadeGoogle | Error | null][] = [
    ['cancelado', { error: 'access_denied' }, null],
    ['falhou', { error: 'server_error' }, null],
    ['falhou', {}, null],
    ['falhou', { code: 'x', state: 'outro' }, null],
    ['falhou', { code: 'x' }, new FalhaExterna('google', 'demora')],
    ['sem-garantia', { code: 'x' }, { id: 'g1', email: 'ana@outlook.com', emailGarantido: false }],
  ];
  test.each(recusas)('recusa com %s %j, sem perder a origem nem deixar o cookie', async (erro, extra, quem) => {
    if (quem) identidade = quem;
    const n = navegador();
    const r = await n.voltarDoGoogle('/clubes/santos', extra);
    expect([r.statusCode, r.headers.location]).toEqual([302, `/entrar?erro=${erro}&voltar=%2Fclubes%2Fsantos`]);
    expect(n.cookies).toEqual({});
    expect(contas()).toBe(0);
  });

  test('e-mail ligado a outra conta Google', async () => {
    await navegador().voltarDoGoogle();
    identidade = { id: 'g2', email: EMAIL, emailGarantido: true };
    expect((await navegador().voltarDoGoogle()).headers.location).toContain('erro=outra-conta');
  });

  test('a volta sem pedido neste navegador, repetida ou depois de 10 minutos não inicia sessão', async () => {
    const n = navegador();
    expect((await n.pedir('GET', '/api/entrar/google/retorno?state=x&code=x')).headers.location).toBe('/entrar?erro=falhou&voltar=%2Fconta');
    n.cookies.google = 'lixo';
    expect((await n.pedir('GET', '/api/entrar/google/retorno?state=x&code=x')).headers.location).toContain('erro=falhou');
    const ida = await n.pedir('GET', '/api/entrar/google');
    instante += 10 * 60_000 + 1;
    const state = new URL(String(ida.headers.location)).searchParams.get('state');
    expect((await n.pedir('GET', `/api/entrar/google/retorno?state=${state}&code=x`)).headers.location).toContain('erro=falhou');
    expect(contas()).toBe(0);
  });

  test('uma falha do banco na volta leva à página de entrada, e não a um JSON', async () => {
    banco.$client.exec('DROP TABLE sessao');
    const r = await navegador().voltarDoGoogle();
    expect([r.statusCode, r.headers.location]).toEqual([302, '/entrar?erro=falhou&voltar=%2Fclubes%2Fsantos']);
  });
});

describe('proteções', () => {
  test.each([['http://localhost:3000', false], ['https://portal.exemplo.com', true]])('cookies em %s', async (portal, seguro) => {
    await app.close();
    app = montar({ portal });
    const n = navegador(portal);
    const respostas = [await n.pedir('POST', '/api/entrar/codigo', { email: EMAIL }), await n.pedir('POST', '/api/entrar/codigo/confirmar', { codigo }), await n.pedir('GET', '/api/entrar/google')];
    const gravados = respostas.flatMap((r) => r.cookies).filter((c) => c.value);
    expect(gravados.map((c) => [c.name, c.maxAge])).toEqual([['entrada', 600], ['sessao', 30 * 86400], ['google', 600]]);
    for (const c of gravados) expect([c.httpOnly, c.sameSite, c.path, Boolean(c.secure)]).toEqual([true, 'Lax', '/', seguro]);
  });

  test.each([undefined, 'https://outro.com', 'null', 'http://localhost:3001'])('pedido com a origem %s é recusado', async (origem) => {
    const dono = navegador();
    await dono.entrar();
    const outro = navegador('');
    outro.cookies.sessao = dono.cookies.sessao ?? '';
    for (const [method, url] of [['POST', '/api/entrar/codigo'], ['POST', '/api/entrar/codigo/confirmar'], ['POST', '/api/sair'], ['DELETE', '/api/conta']] as const) {
      const r = await app.inject({ method, url, cookies: outro.cookies, headers: origem ? { origin: origem } : {} });
      expect(r.statusCode).toBe(403);
    }
    expect((await dono.conta()).usuario?.email).toBe(EMAIL);
  });

  test('nenhuma resposta da conta fica em cache', async () => {
    const n = navegador();
    for (const r of [await n.pedir('GET', '/api/conta'), await n.pedir('GET', '/api/entrar/google'), await n.pedir('POST', '/api/sair')]) expect(r.headers['cache-control']).toBe('no-store');
  });

  test('as demais rotas não mudam: 404 sem conferir a origem, e sem o cabeçalho de cache', async () => {
    const r = await app.inject({ method: 'POST', url: '/api/jogos' });
    expect([r.statusCode, r.json()]).toEqual([404, { error: 'Recurso não encontrado' }]);
    expect((await app.inject('/api/jogos')).headers['cache-control']).toBeUndefined();
  });

  test('o registro traz o tipo da falha, sem e-mail nem código', async () => {
    const n = navegador();
    erroNoEnvio = new FalhaExterna('email', 'EAUTH 535');
    await n.pedir('POST', '/api/entrar/codigo', { email: EMAIL });
    expect(registro).toContain('EAUTH 535');
    erroNoEnvio = null;
    identidade = new FalhaExterna('google', 'invalid_grant');
    await n.voltarDoGoogle();
    expect(registro).toContain('invalid_grant');
    await n.pedir('POST', '/api/entrar/codigo', { email: EMAIL });
    banco.$client.exec("CREATE TRIGGER falha BEFORE INSERT ON usuario BEGIN SELECT RAISE(ABORT, 'ana@gmail.com'); END");
    const r = await n.pedir('POST', '/api/entrar/codigo/confirmar', { codigo });
    expect([r.statusCode, r.json()]).toEqual([500, { error: 'Erro interno. Tente novamente mais tarde.' }]);
    expect(registro).toContain('Falha na conta');
    expect(registro).toContain('conta-service');
    expect(registro).not.toContain('ana@');
    expect(registro).not.toContain(codigo);
  });
});

describe('formas não configuradas', () => {
  test('respondem 404, e o resto funciona', async () => {
    await app.close();
    app = montar({ google: null, enviarCodigo: null, contato: null });
    const n = navegador();
    expect(await n.conta()).toEqual({ usuario: null, formas: { google: false, email: false }, contato: null, codigoPendente: null });
    for (const r of [await n.pedir('GET', '/api/entrar/google'), await n.pedir('GET', '/api/entrar/google/retorno'), await n.pedir('POST', '/api/entrar/codigo', { email: EMAIL }), await n.pedir('POST', '/api/entrar/codigo/confirmar', { codigo: '123456' })]) {
      expect([r.statusCode, r.json()]).toEqual([404, { error: 'Recurso não encontrado' }]);
    }
  });
});

test('exclusão da conta', async () => {
  const [n, outro] = [navegador(), navegador()];
  await n.entrar();
  instante += 60_000;
  await outro.entrar();
  expect((await n.pedir('DELETE', '/api/conta')).statusCode).toBe(204);
  expect([n.cookies, contas()]).toEqual([{}, 0]);
  expect((await outro.conta()).usuario).toBeNull();
  expect((await outro.pedir('DELETE', '/api/conta')).statusCode).toBe(401);
});
