import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { FastifyInstance } from 'fastify';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { classificacaoSchema } from '../shared/types/classificacao.ts';
import { clubesSchema, paginaClubeSchema } from '../shared/types/clubes.ts';
import { inicioSchema } from '../shared/types/inicio.ts';
import { jogosSchema } from '../shared/types/jogos.ts';
import { rankingSchema } from '../shared/types/ranking.ts';
import { simuladorSchema } from '../shared/types/simulador.ts';
import { statusSchema } from '../shared/types/status.ts';
import { criarApp } from './app.ts';
import { migrarBanco, type Banco } from './db/conexao.ts';
import { regulamento } from './db/schema.ts';
import { lerSeed } from './db/seed/arquivos.ts';
import { carregarDados } from './db/seed/carga.ts';
import { validarConjuntos } from './db/seed/validar.ts';

const NAO_ENCONTRADO = { error: 'Recurso não encontrado' };
let banco: Banco;
let app: FastifyInstance;
let clientDir: string;

beforeEach(() => {
  clientDir = mkdtempSync(join(tmpdir(), 'portal-client-'));
  writeFileSync(join(clientDir, 'index.html'), '<title>Portal</title>');
  writeFileSync(join(clientDir, 'app.js'), 'const x = 1;');
  banco = migrarBanco(':memory:');
  app = criarApp({ banco, clientDir, agora: () => new Date('2026-12-31T15:00:00Z') });
});
afterEach(async () => {
  await app.close();
  banco.$client.close();
  rmSync(clientDir, { recursive: true });
});

test('status com banco vazio traz tudo zerado', async () => {
  const r = await app.inject('/api/status');
  expect(r.statusCode).toBe(200);
  expect(statusSchema.parse(r.json()).totais).toEqual({ clubes: 0, jogadores: 0, jogos: 0, rodadas: 0, clubesNoRanking: 0 });
});

test('status com banco carregado traz as quantidades', async () => {
  carregarDados(banco, validarConjuntos(lerSeed()));
  const r = await app.inject('/api/status');
  expect(statusSchema.parse(r.json()).totais).toEqual({ clubes: 16, jogadores: 398, jogos: 64, rodadas: 8, clubesNoRanking: 19 });
});

test('rota inexistente responde 404 em JSON', async () => {
  for (const pedido of [{ method: 'GET', url: '/api/nao-existe' }, { method: 'GET', url: '/api' }, { method: 'POST', url: '/api/nao-existe' }, { method: 'POST', url: '/clubes' }] as const) {
    const r = await app.inject(pedido);
    expect(r.statusCode).toBe(404);
    expect(r.headers['content-type']).toMatch(/json/);
    expect(r.json()).toEqual(NAO_ENCONTRADO);
  }
});

test('rotas da interface entregam a página e arquivos existentes são servidos', async () => {
  for (const url of ['/', '/clubes/santos', '/ranking?x=1']) {
    const r = await app.inject(url);
    expect(r.statusCode).toBe(200);
    expect(r.headers['content-type']).toMatch(/html/);
    expect(r.body).toContain('Portal');
  }
  expect((await app.inject('/app.js')).body).toBe('const x = 1;');
});

test('falha interna responde 500 sem detalhes', async () => {
  banco.$client.exec('DROP TABLE ranking_fpf');
  const r = await app.inject('/api/status');
  expect(r.statusCode).toBe(500);
  expect(r.json()).toEqual({ error: 'Erro interno. Tente novamente mais tarde.' });
  expect(r.body).not.toMatch(/ranking_fpf|sql/i);
});

test('início com banco vazio não traz resumo, jogos nem ranking', async () => {
  const r = await app.inject('/api/inicio');
  expect(r.statusCode).toBe(200);
  expect(inicioSchema.parse(r.json())).toEqual({
    resumo: null,
    jogosSemResultado: 0,
    jogos: { tipo: 'ultimos', itens: [], origem: null, coletadoEm: null },
    ranking: { itens: [], semPontuacao: [], origem: null, dataReferencia: null },
  });
});

test('início com os dados oficiais, antes da estreia', async () => {
  carregarDados(banco, validarConjuntos(lerSeed()));
  const r = await app.inject('/api/inicio');
  const inicio = inicioSchema.strict().parse(r.json());
  expect(inicio.resumo).toEqual({ fase: 'Primeira Fase', rodada: 1, jogosEncerrados: 0, totalJogos: 64, gols: 0, clubes: 16, adiados: 0 });
  expect(inicio.jogosSemResultado).toBe(0);
  expect(inicio.jogos.tipo).toBe('proximos');
  expect(inicio.jogos.itens.map((j) => j.rodada)).toEqual(Array(8).fill(1));
  expect(inicio.jogos.itens[0]).toMatchObject({
    mandante: { nome: 'Corinthians' }, visitante: { nome: 'Novorizontino' }, estadio: 'Neo Química Arena', inicioUtc: '2027-01-09T19:00:00.000Z',
  });
  expect(inicio.jogos.itens[0]).not.toHaveProperty('remarcada');
  expect(inicio.jogos.origem).toBe('Tabela de Jogos do Paulistão 2027; estádios conforme sites dos clubes e o Terra');
  expect(inicio.jogos.coletadoEm).toBe('2026-12-30');
  expect(inicio.ranking.itens.map((i) => [i.clube.nome, i.pontos])).toEqual([['Palmeiras', 15480], ['Corinthians', 14206], ['São Paulo', 12442], ['Santos', 10272]]);
  expect(inicio.ranking.origem).toBe('Ranking Nacional de Clubes (RNC) 2027 da CBF');
  expect(inicio.ranking.dataReferencia).toBe('2026-12-07');
  expect(r.body).not.toContain('fontes/');
});

test('falha ao montar o início responde 500 sem detalhes', async () => {
  banco.$client.exec('DROP TABLE ranking_fpf');
  const r = await app.inject('/api/inicio');
  expect(r.statusCode).toBe(500);
  expect(r.json()).toEqual({ error: 'Erro interno. Tente novamente mais tarde.' });
});

test('classificação com banco vazio informa o motivo', async () => {
  const r = await app.inject('/api/classificacao');
  expect(r.statusCode).toBe(200);
  expect(classificacaoSchema.strict().parse(r.json())).toEqual({
    motivo: 'sem-regulamento', regulamento: null, rodadaInicial: null, clubes: [], rodadas: [], fontes: { jogos: null, regulamento: null, classificacaoPublicada: null },
  });
});

test('classificação com os dados oficiais, antes da estreia', async () => {
  carregarDados(banco, validarConjuntos(lerSeed()));
  const r = await app.inject('/api/classificacao');
  const c = classificacaoSchema.strict().parse(r.json());
  expect(c).toMatchObject({ motivo: null, rodadaInicial: null, regulamento: { versao: 'Publicação 33619 da FPF' } });
  expect(c.rodadas).toHaveLength(1);
  expect(c.rodadas[0]).toMatchObject({ rodada: null, jogosPendentes: 64 });
  expect(c.rodadas[0]?.linhas).toHaveLength(16);
  expect(c.rodadas[0]?.linhas[0]).toMatchObject({ clubeId: 'botafogo', posicao: 1, posicaoFim: 16, pontos: 0 });
  expect(c.fontes.regulamento?.origem).toBe('Regulamento Específico do Paulistão Série A1 2027, FPF (publicação 33619)');
  expect(r.body).not.toContain('fontes/');
});

test('falha ao montar a classificação responde 500 sem detalhes', async () => {
  banco.$client.exec('DROP TABLE regulamento');
  const r = await app.inject('/api/classificacao');
  expect(r.statusCode).toBe(500);
  expect(r.json()).toEqual({ error: 'Erro interno. Tente novamente mais tarde.' });
});

test('jogos com banco vazio', async () => {
  const r = await app.inject('/api/jogos');
  expect(r.statusCode).toBe(200);
  expect(jogosSchema.strict().parse(r.json())).toEqual({ fases: [], jogos: [], proximos: [], jogosSemResultado: 0, fonte: null, mataMata: { fases: [], fonte: null } });
});

test('jogos com os dados oficiais, antes da estreia', async () => {
  carregarDados(banco, validarConjuntos(lerSeed()));
  const r = await app.inject('/api/jogos');
  const { fases, jogos, proximos, jogosSemResultado, fonte, mataMata } = jogosSchema.strict().parse(r.json());
  expect(mataMata.fases.map((f) => [f.fase, f.confrontos.length, f.jogosPorConfronto])).toEqual([['Quartas de Final', 4, 1], ['Semifinal', 2, 1], ['Fase Final', 1, null]]);
  expect(mataMata.fonte?.origem).toMatch(/^Regulamento Específico/);
  expect(fases).toEqual(['Primeira Fase']);
  expect(jogos).toHaveLength(64);
  expect(jogos[0]).toMatchObject({ data: '2027-01-09', mandante: { nome: 'Corinthians' }, visitante: { nome: 'Novorizontino' }, estadio: 'Neo Química Arena' });
  expect(jogos.at(-1)?.data).toBe('2027-02-14');
  expect(jogos.filter((j) => j.data === '2027-01-24').at(-1)).toMatchObject({ mandante: { nome: 'Palmeiras' }, inicioUtc: null });
  expect(jogos.filter((j) => !j.estadio)).toHaveLength(49);
  expect(proximos).toEqual(jogos.map((j) => j.id));
  expect(jogosSemResultado).toBe(0);
  expect(fonte).toEqual({ origem: 'Tabela de Jogos do Paulistão 2027; estádios conforme sites dos clubes e o Terra', coletadoEm: '2026-12-30', dataReferencia: '2026-12-30' });
  expect(r.body).not.toContain('fontes/');
});

test('falha ao listar os jogos responde 500 sem detalhes', async () => {
  banco.$client.exec('DROP TABLE regulamento');
  const r = await app.inject('/api/jogos');
  expect(r.statusCode).toBe(500);
  expect(r.json()).toEqual({ error: 'Erro interno. Tente novamente mais tarde.' });
});

test('simulador com banco vazio informa o motivo', async () => {
  const r = await app.inject('/api/simulador');
  expect(r.statusCode).toBe(200);
  expect(simuladorSchema.strict().parse(r.json())).toEqual({
    motivo: 'sem-regulamento', rodadaAbertura: null, rodadaDisputada: null, totalRodadas: 0, regulamento: null, clubes: [], jogos: [], resultados: [], mataMata: null,
    jogosSemResultado: 0, publicada: null, fontes: { jogos: null, regulamento: null },
  });
});

test('simulador com os dados oficiais traz as 8 rodadas', async () => {
  carregarDados(banco, validarConjuntos(lerSeed()));
  const r = await app.inject('/api/simulador');
  const s = simuladorSchema.strict().parse(r.json());
  expect(s).toMatchObject({ motivo: null, rodadaAbertura: 1, rodadaDisputada: null, totalRodadas: 8, resultados: [], jogosSemResultado: 0, publicada: null });
  expect([1, 2, 3, 4, 5, 6, 7, 8].map((n) => s.jogos.filter((j) => j.rodada === n).length)).toEqual(Array(8).fill(8));
  expect(s.jogos[0]).toMatchObject({ rodada: 1, mandante: { nome: 'Corinthians' }, visitante: { nome: 'Novorizontino' } });
  expect(s.mataMata?.map((f) => f.confrontos.map((c) => c.posicoes))).toEqual([[[1, 8], [2, 7], [3, 6], [4, 5]], [[1, 4], [2, 3]], [[1, 2]]]);
  expect(s.clubes).toHaveLength(16);
  expect(s.fontes.regulamento?.origem).toMatch(/^Regulamento Específico/);
  expect(r.body).not.toContain('fontes/');
});

test('banco carregado antes das posições: jogos continua igual, e o simulador fica sem o mata-mata', async () => {
  carregarDados(banco, validarConjuntos(lerSeed()));
  const mataMata = banco.select().from(regulamento).get()!.mataMata.map((f) => ({ ...f, confrontos: f.confrontos.map(({ posicoes: _, ...c }) => c) }));
  banco.update(regulamento).set({ mataMata }).run();
  const jogos = jogosSchema.strict().parse((await app.inject('/api/jogos')).json());
  expect(jogos.mataMata.fases[0]?.confrontos[0]).toEqual({ nome: 'Grupo A', participantes: ['1º colocado', '8º colocado'] });
  expect(simuladorSchema.strict().parse((await app.inject('/api/simulador')).json())).toMatchObject({ motivo: null, rodadaAbertura: 1, mataMata: null });
});

test('o simulador não aceita gravação', async () => {
  for (const method of ['POST', 'PUT', 'DELETE'] as const) expect((await app.inject({ method, url: '/api/simulador' })).statusCode).toBe(404);
});

test('ranking com banco vazio', async () => {
  const r = await app.inject('/api/ranking');
  expect(r.statusCode).toBe(200);
  expect(rankingSchema.strict().parse(r.json())).toEqual({ linhas: [], semPontuacao: [], fonte: null });
});

test('ranking com os dados oficiais', async () => {
  carregarDados(banco, validarConjuntos(lerSeed()));
  const r = await app.inject('/api/ranking');
  const { linhas, semPontuacao, fonte } = rankingSchema.strict().parse(r.json());
  expect(linhas).toHaveLength(19);
  expect(linhas[0]).toMatchObject({ nome: 'Palmeiras', posicaoSp: 1, posicaoBr: 2, pontos: 15480, variacao: 1 });
  expect(linhas[7]).toMatchObject({ nome: 'Botafogo', clube: { id: 'botafogo' } });
  expect(linhas.slice(-4).map((l) => l.nome)).toEqual(['Velo Clube', 'XV de Piracicaba', 'Santo André', 'Primavera']);
  expect(semPontuacao).toEqual(['Capivariano', 'Juventus', 'Noroeste']);
  expect(fonte).toMatchObject({ coletadoEm: '2026-12-31', dataReferencia: '2026-12-07' });
  expect(fonte?.origem).toContain('CBF');
  expect(r.body).not.toContain('fontes/');
});

test('falha ao consultar o ranking responde 500 sem detalhes', async () => {
  banco.$client.exec('DROP TABLE ranking_fpf');
  const r = await app.inject('/api/ranking');
  expect(r.statusCode).toBe(500);
  expect(r.json()).toEqual({ error: 'Erro interno. Tente novamente mais tarde.' });
});

test('clubes com banco vazio', async () => {
  expect(clubesSchema.strict().parse((await app.inject('/api/clubes')).json())).toEqual({ clubes: [], fonte: null });
  expect((await app.inject('/api/clubes/santos')).statusCode).toBe(404);
});

test('clubes com os dados oficiais', async () => {
  carregarDados(banco, validarConjuntos(lerSeed()));
  const lista = await app.inject('/api/clubes');
  const { clubes, fonte } = clubesSchema.strict().parse(lista.json());
  expect(clubes).toHaveLength(16);
  expect(clubes[0]).toEqual({ id: 'botafogo', nome: 'Botafogo', sigla: null, escudo: 'botafogo.png', cidade: 'Ribeirão Preto' });
  expect(clubes.at(-1)?.nome).toBe('São Paulo');
  expect(fonte?.coletadoEm).toBe('2026-12-30');

  const r = await app.inject('/api/clubes/santos');
  const { clube, jogadores, comissao, fontes } = paginaClubeSchema.strict().parse(r.json());
  expect(clube).toMatchObject({ nomeOficial: 'Santos Futebol Clube', cidade: 'Santos', fundacao: '14 de abril de 1912', site: 'https://www.santosfc.com.br/' });
  expect(jogadores).toHaveLength(35);
  expect(jogadores.every((j) => j.idade === null && j.gols === null && j.participacoes === null)).toBe(true);
  expect(comissao).toEqual([{ nome: 'Cuca', funcao: 'Técnico' }]);
  expect(Object.values(fontes).every((f) => f?.origem?.includes('sites oficiais dos clubes'))).toBe(true);
  expect(lista.body + r.body).not.toContain('fontes/');

  const novorizontino = paginaClubeSchema.parse((await app.inject('/api/clubes/novorizontino')).json());
  expect(novorizontino.comissao).toHaveLength(30);
  expect(novorizontino.comissao[0]).toEqual({ nome: 'Enderson Moreira', funcao: 'Técnico' });
  expect(paginaClubeSchema.parse((await app.inject('/api/clubes/capivariano')).json()).comissao).toEqual([]);

  for (const id of ['ituano', 'Santos!']) {
    const ausente = await app.inject(`/api/clubes/${encodeURIComponent(id)}`);
    expect(ausente.statusCode).toBe(404);
    expect(ausente.json()).toEqual({ error: 'Clube não encontrado' });
  }
});

test('falha ao consultar um clube responde 500 sem detalhes', async () => {
  carregarDados(banco, validarConjuntos(lerSeed()));
  banco.$client.exec('DROP TABLE comissao');
  const r = await app.inject('/api/clubes/santos');
  expect(r.statusCode).toBe(500);
  expect(r.json()).toEqual({ error: 'Erro interno. Tente novamente mais tarde.' });
});
