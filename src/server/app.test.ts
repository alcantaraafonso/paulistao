import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { FastifyInstance } from 'fastify';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { statusSchema } from '../shared/types/status.ts';
import { criarApp } from './app.ts';
import { migrarBanco, type Banco } from './db/conexao.ts';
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
  app = criarApp({ banco, clientDir });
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
