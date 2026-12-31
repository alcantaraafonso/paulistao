import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { atualizar } from '../src/server/base.js';
import { criarServidor } from '../src/server/servidor.js';
import { DadoInvalido, VALIDADORES } from '../src/server/validacao.js';

const config = { titulo: 'T', demonstracao: false, clubesDestaque: [], projecao: {}, fontes: [{ id: 'fpf', nome: 'FPF', ativa: true, conjuntos: ['clubes', 'jogos'] }, { id: 'rsssf', nome: 'RSSSF', ativa: true, conjuntos: ['historico'] }, { id: 'x', nome: 'X', ativa: false, conjuntos: ['estatisticas'] }] };
const jogo = { id: '1', fase: 'F', rodada: 1, data: '2027-01-10', mandante: 'a', visitante: 'b', situacao: 'agendada', placar: null };
const clubes = [{ id: 'a', nome: 'A' }, { id: 'b', nome: 'B' }];

async function ambiente() {
  const raiz = await mkdtemp(join(tmpdir(), 'paulistao-'));
  await mkdir(join(raiz, 'f/fpf'), { recursive: true });
  const por = (nome, dados, coletadoEm = '2027-01-01') => writeFile(join(raiz, `f/fpf/${nome}.json`), typeof dados === 'string' ? dados : JSON.stringify({ coletadoEm, dados }));
  const rodar = (dia) => atualizar({ config, pastaFontes: join(raiz, 'f'), pastaBase: join(raiz, 'b'), agora: new Date(`2027-01-${dia}T12:00:00Z`) });
  return { raiz, por, rodar };
}
const fonte = (b, id) => b.resultado.fontes.find((f) => f.id === id);

test('importa, informa por fonte e não renova a data sem mudança', async () => {
  const { por, rodar } = await ambiente();
  await por('clubes', clubes); await por('jogos', [jogo]);
  const b1 = await rodar('02');
  assert.deepEqual(['fpf', 'rsssf', 'x'].map((i) => fonte(b1, i).situacao), ['atualizada', 'falha', 'inativa']);
  const b2 = await rodar('03');
  assert.equal(fonte(b2, 'fpf').situacao, 'sem_mudanca');
  assert.equal(b2.ultimaAtualizacaoValida, b1.ultimaAtualizacaoValida);
  assert.notEqual(b2.ultimaTentativa, b1.ultimaTentativa);
  assert.equal(b2.conjuntos.jogos.importadoEm, b1.conjuntos.jogos.importadoEm);
});

test('falha preserva os últimos dados válidos', async () => {
  const { por, rodar } = await ambiente();
  await por('clubes', clubes); await por('jogos', [jogo]);
  const b1 = await rodar('02');
  for (const ruim of ['{quebrado', [{ ...jogo, mandante: 'zzz' }], [{ ...jogo, situacao: 'encerrada' }], [null], {}]) {
    await por('jogos', ruim, '2027-01-02');
    const b = await rodar('03');
    assert.equal(fonte(b, 'fpf').situacao, 'parcial');
    assert.deepEqual(b.conjuntos, b1.conjuntos);
  }
});

test('coleta mais antiga não substitui a mais nova', async () => {
  const { por, rodar } = await ambiente();
  await por('clubes', clubes, '2027-01-02'); await rodar('02');
  await por('clubes', [...clubes, { id: 'c', nome: 'C' }], '2027-01-01');
  assert.equal((await rodar('03')).conjuntos.clubes.dados.length, 2);
});

test('clubes novos não podem invalidar jogos preservados', async () => {
  const { por, rodar } = await ambiente();
  await por('clubes', clubes); await por('jogos', [jogo]); await rodar('02');
  await por('clubes', [clubes[0]], '2027-01-02');
  const b = await rodar('03');
  assert.equal(b.conjuntos.clubes.dados.length, 2);
  assert.match(fonte(b, 'fpf').conjuntos[0].mensagem, /incompatível/);
});

test('ranking aceita clube de fora e dado ausente, e recusa clube desconhecido', () => {
  const ctx = { clubes: new Set(['a']) };
  const linha = { nome: 'A', clube: 'a', posicaoSP: 1, posicaoBR: 2, pontos: 10, variacao: -1 };
  const fora = { nome: 'Fora', posicaoSP: null, posicaoBR: null, pontos: 5, variacao: null };
  const validar = (linhas) => VALIDADORES.ranking({ nome: 'R', referencia: '2026-12-07', linhas }, ctx);
  validar([linha, fora]);
  for (const ruim of [[{ ...linha, clube: 'zzz' }], [linha, linha], [{ ...linha, pontos: null }], [{ ...linha, variacao: 'x' }], []]) assert.throws(() => validar(ruim), DadoInvalido);
});

test('servidor: API, proteção de caminho e de origem', async (t) => {
  const { raiz, por } = await ambiente();
  await por('clubes', clubes, '2026-12-30');
  const s = criarServidor({ ...config, pastaFontes: 'f', pastaBase: 'b' }, raiz);
  await new Promise((r) => s.listen(0, '127.0.0.1', r));
  t.after(() => s.close());
  const u = `http://127.0.0.1:${s.address().port}`;
  assert.equal((await fetch(u)).status, 200);
  assert.equal((await fetch(`${u}/..%2fpackage.json`)).status, 404);
  assert.equal((await fetch(`${u}/%ff`)).status, 400);
  assert.equal((await fetch(`${u}/api/atualizar`, { method: 'POST' })).status, 403);
  const r = await Promise.all([1, 2].map(() => fetch(`${u}/api/atualizar`, { method: 'POST', headers: { 'x-paulistao': '1' } }).then((x) => x.json())));
  assert.equal(r[0].base.conjuntos.clubes.dados.length, 2);
  assert.equal(JSON.parse(await readFile(join(raiz, 'b/base.json'))).historico.length, 1);
});
