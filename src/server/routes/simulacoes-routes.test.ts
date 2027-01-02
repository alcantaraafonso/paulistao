import type { FastifyInstance } from 'fastify';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { listaSimulacoesSchema, resumoSimulacaoSchema, simulacaoSchema } from '../../shared/types/simulacoes.ts';
import { criarApp } from '../app.ts';
import { migrarBanco, type Banco } from '../db/conexao.ts';
import { lerSeed } from '../db/seed/arquivos.ts';
import { carregarDados } from '../db/seed/carga.ts';
import { validarConjuntos } from '../db/seed/validar.ts';

const PORTAL = 'http://localhost:3000';
const JOGO = 'r1-corinthians-novorizontino';
const CORPO = { nome: 'Segredo da Ana', rodada: 1, placares: [{ jogoId: JOGO, golsMandante: 2, golsVisitante: 1 }] };
const DO_MATA_MATA = { fase: 'Quartas de Final', confronto: 1, jogo: 1, mandanteId: 'palmeiras', visitanteId: 'santos', golsMandante: 1, golsVisitante: 1, vencedorId: 'santos' };
const MATA_MATA = { placares: [DO_MATA_MATA], escolhas: [{ fase: 'Semifinal', entre: ['mirassol', 'santos'], ordem: ['santos'] }], jogosNaFinal: 1 };
type Metodo = 'GET' | 'POST' | 'PUT' | 'DELETE';

let banco: Banco;
let app: FastifyInstance;
let instante: number;
let codigo: string;
let registro: string;
const montar = (comLogin = true) => criarApp({
  banco, agora: () => new Date(instante), logger: { level: 'warn', stream: { write: (linha: string) => { registro += linha; } } },
  login: { google: null, enviarCodigo: comLogin ? async (_, c) => { codigo = c; } : null, contato: null, portal: PORTAL },
});
beforeEach(() => {
  banco = migrarBanco(':memory:');
  carregarDados(banco, validarConjuntos(lerSeed()));
  instante = Date.parse('2027-01-05T12:00:00Z');
  registro = '';
  app = montar();
});
afterEach(async () => { await app.close(); banco.$client.close(); });

const pedir = (sessao: string, method: Metodo, url: string, payload?: object, origem: string | null = PORTAL) =>
  app.inject({ method, url, payload, cookies: sessao ? { sessao } : {}, headers: origem ? { origin: origem } : {} });
async function entrar(email: string): Promise<string> {
  const pedido = await pedir('', 'POST', '/api/entrar/codigo', { email });
  const r = await app.inject({ method: 'POST', url: '/api/entrar/codigo/confirmar', payload: { codigo }, cookies: { entrada: pedido.cookies[0]!.value }, headers: { origin: PORTAL } });
  return r.cookies.find((c) => c.name === 'sessao')!.value;
}
const quantas = () => banco.$client.prepare('SELECT count(*) FROM simulacao').pluck().get();

test('salvar, listar, abrir, alterar e excluir', async () => {
  const ana = await entrar('ana@b.com');
  expect((await pedir(ana, 'GET', '/api/simulacoes')).json()).toEqual([]);
  const criada = await pedir(ana, 'POST', '/api/simulacoes', { ...CORPO, nome: '  Segredo da Ana ' });
  expect(criada.statusCode).toBe(201);
  const resumo = resumoSimulacaoSchema.strict().parse(criada.json());
  expect(resumo).toMatchObject({ nome: CORPO.nome, rodada: 1, placares: 1 });
  const url = `/api/simulacoes/${resumo.id}`;
  expect(listaSimulacoesSchema.parse((await pedir(ana, 'GET', '/api/simulacoes')).json())).toEqual([resumo]);
  expect(simulacaoSchema.strict().parse((await pedir(ana, 'GET', url)).json())).toEqual({ ...resumo, placares: CORPO.placares, mataMata: null });

  const alterada = await pedir(ana, 'PUT', url, { ...CORPO, nome: 'Outra', rodada: 3 });
  expect([alterada.statusCode, alterada.json()]).toEqual([200, { ...resumo, nome: 'Outra', rodada: 3 }]);
  expect((await pedir(ana, 'DELETE', url)).statusCode).toBe(204);
  for (const r of [await pedir(ana, 'GET', url), await pedir(ana, 'PUT', url, CORPO), await pedir(ana, 'DELETE', url)]) {
    expect([r.statusCode, r.json()]).toEqual([404, { error: 'Simulação não encontrada' }]);
  }
});

test('o mata-mata: salvar só ele, abrir, alterar sem o informar e apagar', async () => {
  const ana = await entrar('ana@b.com');
  const criada = await pedir(ana, 'POST', '/api/simulacoes', { ...CORPO, placares: [], mataMata: MATA_MATA });
  const resumo = resumoSimulacaoSchema.strict().parse(criada.json());
  expect([criada.statusCode, resumo.placares]).toEqual([201, 1]);
  const url = `/api/simulacoes/${resumo.id}`;
  const abrir = async () => simulacaoSchema.strict().parse((await pedir(ana, 'GET', url)).json());
  expect(await abrir()).toMatchObject({ placares: [], mataMata: MATA_MATA });
  expect((await pedir(ana, 'PUT', url, CORPO)).json()).toMatchObject({ placares: 2 });
  expect(await abrir()).toMatchObject({ placares: CORPO.placares, mataMata: MATA_MATA });
  expect((await pedir(ana, 'PUT', url, { ...CORPO, mataMata: null })).json()).toMatchObject({ placares: 1 });
  expect((await abrir()).mataMata).toBeNull();
});

test('a simulação de outra conta responde como uma que não existe', async () => {
  const [ana, bia] = [await entrar('ana@b.com'), await entrar('bia@b.com')];
  const { id } = (await pedir(ana, 'POST', '/api/simulacoes', CORPO)).json() as { id: string };
  for (const [metodo, corpo] of [['GET'], ['PUT', CORPO], ['DELETE']] as [Metodo, object?][]) {
    const [alheia, inexistente] = [await pedir(bia, metodo, `/api/simulacoes/${id}`, corpo), await pedir(bia, metodo, '/api/simulacoes/nada', corpo)];
    expect([alheia.statusCode, alheia.body]).toEqual([404, inexistente.body]);
  }
  expect((await pedir(bia, 'GET', '/api/simulacoes')).json()).toEqual([]);
  expect((await pedir(ana, 'GET', `/api/simulacoes/${id}`)).json()).toMatchObject({ nome: CORPO.nome });
});

test.each<[string, object | undefined]>([
  ['sem corpo', undefined], ['nome vazio', { ...CORPO, nome: '   ' }], ['nome longo', { ...CORPO, nome: 'x'.repeat(61) }], ['sem placares', { ...CORPO, placares: [] }],
  ['gols acima de 99', { ...CORPO, placares: [{ jogoId: JOGO, golsMandante: 100, golsVisitante: 0 }] }], ['gols negativos', { ...CORPO, placares: [{ jogoId: JOGO, golsMandante: 0, golsVisitante: -1 }] }],
  ['placar incompleto', { ...CORPO, placares: [{ jogoId: JOGO, golsMandante: 1, golsVisitante: null }] }], ['jogo inexistente', { ...CORPO, placares: [{ jogoId: 'x', golsMandante: 1, golsVisitante: 0 }] }],
  ['rodada inexistente', { ...CORPO, rodada: 9 }],
  ['nenhum placar, com o mata-mata só com escolhas', { ...CORPO, placares: [], mataMata: { ...MATA_MATA, placares: [] } }], ['três jogos na final', { ...CORPO, mataMata: { ...MATA_MATA, jogosNaFinal: 3 } }],
  ['placar incompleto no mata-mata', { ...CORPO, mataMata: { ...MATA_MATA, placares: [{ ...DO_MATA_MATA, golsVisitante: null }] } }],
  ['confronto inexistente', { ...CORPO, mataMata: { ...MATA_MATA, placares: [{ ...DO_MATA_MATA, confronto: 9 }] } }],
])('recusa %s', async (_, corpo) => {
  const r = await pedir(await entrar('ana@b.com'), 'POST', '/api/simulacoes', corpo);
  expect([r.statusCode, quantas()]).toEqual([400, 0]);
});

test('o limite responde 409', async () => {
  const ana = await entrar('ana@b.com');
  for (let i = 0; i < 50; i++) expect((await pedir(ana, 'POST', '/api/simulacoes', CORPO)).statusCode).toBe(201);
  const r = await pedir(ana, 'POST', '/api/simulacoes', CORPO);
  expect([r.statusCode, r.json(), quantas()]).toEqual([409, { error: 'Limite de 50 simulações atingido' }, 50]);
});

describe('proteções', () => {
  const ROTAS = (id: string): [Metodo, string, object?][] => [['GET', '/api/simulacoes'], ['GET', `/api/simulacoes/${id}`], ['POST', '/api/simulacoes', CORPO], ['PUT', `/api/simulacoes/${id}`, { ...CORPO, nome: 'x' }], ['DELETE', `/api/simulacoes/${id}`]];

  test('sem sessão ou com ela vencida, tudo é recusado', async () => {
    const ana = await entrar('ana@b.com');
    const { id } = (await pedir(ana, 'POST', '/api/simulacoes', CORPO)).json() as { id: string };
    instante += 30 * 86_400_000;
    for (const sessao of ['', 'inventada', ana]) {
      for (const rota of ROTAS(id)) {
        const r = await pedir(sessao, ...rota);
        expect([r.statusCode, r.json(), r.headers['cache-control']]).toEqual([401, { error: 'É preciso entrar.' }, 'no-store']);
      }
    }
    expect(banco.$client.prepare('SELECT nome FROM simulacao').pluck().all()).toEqual([CORPO.nome]);
  });

  test.each([null, 'https://outro.com'])('a origem %s não pode gravar', async (origem) => {
    const ana = await entrar('ana@b.com');
    const { id } = (await pedir(ana, 'POST', '/api/simulacoes', CORPO)).json() as { id: string };
    for (const [metodo, url, corpo] of ROTAS(id).filter(([m]) => m !== 'GET')) expect((await pedir(ana, metodo, url, corpo, origem)).statusCode).toBe(403);
    expect((await pedir(ana, 'GET', '/api/simulacoes')).json()).toMatchObject([{ id, nome: CORPO.nome }]);
  });

  test('uma falha do banco é registrada sem o nome da simulação', async () => {
    const ana = await entrar('ana@b.com');
    banco.$client.exec("CREATE TRIGGER falha BEFORE INSERT ON simulacao_jogo BEGIN SELECT RAISE(ABORT, 'x'); END");
    const r = await pedir(ana, 'POST', '/api/simulacoes', CORPO);
    expect([r.statusCode, r.json(), quantas()]).toEqual([500, { error: 'Erro interno. Tente novamente mais tarde.' }, 0]);
    expect(registro).toContain('simulacoes-repository');
    expect(registro).not.toContain('Segredo');
  });

  test('com o login desativado, a sessão existente continua valendo', async () => {
    const ana = await entrar('ana@b.com');
    await app.close();
    app = montar(false);
    expect((await pedir(ana, 'POST', '/api/simulacoes', CORPO)).statusCode).toBe(201);
    expect((await pedir(ana, 'GET', '/api/simulacoes')).json()).toHaveLength(1);
  });

  test('excluir a conta apaga as suas simulações, e não as das outras', async () => {
    const [ana, bia] = [await entrar('ana@b.com'), await entrar('bia@b.com')];
    for (const quem of [ana, bia]) await pedir(quem, 'POST', '/api/simulacoes', CORPO);
    expect((await pedir(ana, 'DELETE', '/api/conta')).statusCode).toBe(204);
    expect([quantas(), (await pedir(bia, 'GET', '/api/simulacoes')).json().length]).toEqual([1, 1]);
    instante += 60_000;
    expect(await pedir(await entrar('ana@b.com'), 'GET', '/api/simulacoes').then((r) => r.json())).toEqual([]);
  });
});
