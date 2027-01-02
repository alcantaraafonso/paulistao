import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import type { DadosSimulacao, MataMataSalvo, PlacarMataMataSalvo } from '../../shared/types/simulacoes.ts';
import { migrarBanco, type Banco } from '../db/conexao.ts';
import { lerSeed } from '../db/seed/arquivos.ts';
import { carregarDados } from '../db/seed/carga.ts';
import { validarConjuntos } from '../db/seed/validar.ts';
import { jogo, simulacao, simulacaoJogo, usuario } from '../db/schema.ts';
import { criarClassificacaoRepository } from '../repositories/classificacao-repository.ts';
import { criarJogosRepository } from '../repositories/jogos-repository.ts';
import { criarSimulacoesRepository } from '../repositories/simulacoes-repository.ts';
import { criarSimulacoesService, LIMITE_DE_SIMULACOES, type SimulacoesService } from './simulacoes-service.ts';

let banco: Banco;
let instante: number;
let ids: string[];
let s: SimulacoesService;
beforeEach(() => {
  banco = migrarBanco(':memory:');
  carregarDados(banco, validarConjuntos(lerSeed()));
  instante = Date.parse('2027-01-05T12:00:00Z');
  ids = banco.select().from(jogo).orderBy(jogo.rodada, jogo.id).all().map((j) => j.id);
  banco.insert(usuario).values(['ana', 'bia'].map((id) => ({ id, email: `${id}@b.com`, criadoEm: '2027-01-01T00:00:00.000Z' }))).run();
  s = criarSimulacoesService({
    simulacoes: criarSimulacoesRepository(banco), registros: criarClassificacaoRepository(banco), jogos: criarJogosRepository(banco), agora: () => new Date(instante),
  });
});
afterEach(() => { banco.$client.close(); });

const placar = (i: number, golsMandante = 2, golsVisitante = 1) => ({ jogoId: ids[i]!, golsMandante, golsVisitante });
const dados = (d: Partial<DadosSimulacao> = {}): DadosSimulacao => ({ nome: 'Minha', rodada: 2, placares: [placar(0), placar(9, 0, 99)], ...d });
function criar(quem: string, d?: Partial<DadosSimulacao>): string {
  const r = s.criar(quem, dados(d));
  if (r.tipo !== 'salva') throw new Error(r.tipo);
  return r.simulacao.id;
}
const gravado = () => [simulacao, simulacaoJogo].map((t) => banco.select().from(t).all());

test('criar, abrir, substituir e excluir', () => {
  const r = s.criar('ana', dados());
  const resumo = { nome: 'Minha', rodada: 2, placares: 2, criadaEm: '2027-01-05T12:00:00.000Z', atualizadaEm: '2027-01-05T12:00:00.000Z' };
  expect(r).toEqual({ tipo: 'salva', simulacao: { ...resumo, id: expect.any(String) } });
  const [{ id } = { id: '' }] = s.listar('ana');
  expect(s.listar('ana')).toEqual([{ ...resumo, id }]);
  const aberta = s.buscar('ana', id);
  expect(aberta).toMatchObject({ id, nome: 'Minha', rodada: 2 });
  expect(new Set(aberta?.placares)).toEqual(new Set([placar(0), placar(9, 0, 99)]));

  instante += 60_000;
  expect(s.substituir('ana', id, dados({ nome: 'Outra', rodada: 8, placares: [placar(3, 1, 1)] }))).toEqual({
    tipo: 'salva', simulacao: { id, nome: 'Outra', rodada: 8, placares: 1, criadaEm: resumo.criadaEm, atualizadaEm: '2027-01-05T12:01:00.000Z' },
  });
  expect(s.buscar('ana', id)?.placares).toEqual([placar(3, 1, 1)]);

  expect(s.excluir('ana', id)).toBe(true);
  expect(s.excluir('ana', id)).toBe(false);
  expect(gravado()).toEqual([[], []]);
});

test('a lista vai da alterada mais recentemente para a mais antiga', () => {
  const [a, b, c] = ['a', 'b', 'c'].map((nome) => { instante += 1000; return criar('ana', { nome }); });
  instante += 1000;
  s.substituir('ana', a!, dados({ nome: 'a' }));
  expect(s.listar('ana').map((x) => x.id)).toEqual([a, c, b]);
});

test('uma simulação de outra conta vale como inexistente', () => {
  const id = criar('ana');
  const antes = gravado();
  expect(s.listar('bia')).toEqual([]);
  expect(s.buscar('bia', id)).toBeUndefined();
  expect(s.substituir('bia', id, dados({ nome: 'Tomada' }))).toEqual({ tipo: 'nao-encontrada' });
  expect(s.excluir('bia', id)).toBe(false);
  expect(gravado()).toEqual(antes);
});

test('recusa jogo inexistente, repetido ou de outra fase, e rodada que não existe', () => {
  const modelo = banco.select().from(jogo).where(eq(jogo.id, ids[0]!)).get()!;
  banco.insert(jogo).values({ ...modelo, id: 'quartas-1', fase: 'Quartas de Final' }).run();
  const id = criar('ana');
  const antes = gravado();
  const invalidos: Partial<DadosSimulacao>[] = [
    { placares: [placar(0), { jogoId: 'nao-existe', golsMandante: 1, golsVisitante: 0 }] }, { placares: [placar(0), placar(0, 3, 3)] },
    { placares: [{ jogoId: 'quartas-1', golsMandante: 1, golsVisitante: 0 }] }, { rodada: 9 },
  ];
  for (const invalido of invalidos) {
    expect(s.criar('ana', dados(invalido))).toEqual({ tipo: 'invalida' });
    expect(s.substituir('ana', id, dados(invalido))).toEqual({ tipo: 'invalida' });
  }
  expect(s.substituir('ana', 'nao-existe', dados({ rodada: 9 }))).toEqual({ tipo: 'nao-encontrada' });
  expect(gravado()).toEqual(antes);
});

test('o placar de um jogo encerrado é guardado, e o jogo oficial não muda', () => {
  banco.update(jogo).set({ situacao: 'encerrada', golsMandante: 0, golsVisitante: 0 }).where(eq(jogo.id, ids[0]!)).run();
  const antes = banco.select().from(jogo).all();
  const id = criar('ana', { placares: [placar(0)] });
  expect(s.buscar('ana', id)?.placares).toEqual([placar(0)]);
  expect(banco.select().from(jogo).all()).toEqual(antes);
});

test('o limite vale por conta e não impede alterar', () => {
  const todas = Array.from({ length: LIMITE_DE_SIMULACOES }, () => criar('ana'));
  expect(s.criar('ana', dados())).toEqual({ tipo: 'limite' });
  expect(s.listar('ana')).toHaveLength(50);
  expect(s.substituir('ana', todas[0]!, dados({ nome: 'Ainda muda' })).tipo).toBe('salva');
  expect(criar('bia')).toBeTruthy();
  s.excluir('ana', todas[1]!);
  expect(s.criar('ana', dados()).tipo).toBe('salva');
});

test('uma gravação que falha no meio não deixa nada pela metade', () => {
  const id = criar('ana');
  const antes = gravado();
  banco.$client.exec("CREATE TRIGGER falha BEFORE INSERT ON simulacao_jogo WHEN NEW.gols_mandante = 7 BEGIN SELECT RAISE(ABORT, 'x'); END");
  const comFalha = dados({ nome: 'Nova', placares: [placar(1), placar(2, 7, 0)] });
  expect(() => s.criar('ana', comFalha)).toThrow();
  expect(() => s.substituir('ana', id, comFalha)).toThrow();
  expect(gravado()).toEqual(antes);
});

describe('mata-mata', () => {
  const doMataMata = (p: Partial<PlacarMataMataSalvo> = {}): PlacarMataMataSalvo => ({
    fase: 'Quartas de Final', confronto: 1, jogo: 1, mandanteId: 'palmeiras', visitanteId: 'santos', golsMandante: 1, golsVisitante: 1, vencedorId: 'santos', ...p,
  });
  const mataMata = (m: Partial<MataMataSalvo> = {}): MataMataSalvo => ({
    placares: [doMataMata(), doMataMata({ fase: 'Fase Final', jogo: 2, vencedorId: null })],
    escolhas: [{ fase: 'Quartas de Final', entre: ['corinthians', 'mirassol', 'santos'], ordem: ['santos', 'corinthians'] }, { fase: 'Semifinal', entre: ['corinthians', 'santos'], ordem: ['santos'] }],
    jogosNaFinal: 2, ...m,
  });

  test('salvar, abrir, listar e alterar', () => {
    const r = s.criar('ana', dados({ mataMata: mataMata() }));
    // O resumo soma os placares das rodadas e do mata-mata, sem trazer o conteúdo.
    expect(r).toEqual({ tipo: 'salva', simulacao: { id: expect.any(String), nome: 'Minha', rodada: 2, placares: 4, criadaEm: expect.any(String), atualizadaEm: expect.any(String) } });
    const [resumo] = s.listar('ana');
    expect(r).toMatchObject({ simulacao: resumo });
    const id = resumo!.id;
    expect(s.buscar('ana', id)).toMatchObject({ mataMata: mataMata(), placares: { length: 2 } });
    const outro = mataMata({ placares: [doMataMata({ golsMandante: 3 })], escolhas: [], jogosNaFinal: null });
    expect(s.substituir('ana', id, dados({ mataMata: outro }))).toMatchObject({ simulacao: { placares: 3 } });
    expect(s.buscar('ana', id)?.mataMata).toEqual(outro);
  });

  test('ao alterar, ausente mantém o que está gravado, e nulo apaga', () => {
    const id = criar('ana', { mataMata: mataMata() });
    expect(s.substituir('ana', id, dados({ nome: 'Aba antiga', placares: [placar(3)] }))).toMatchObject({ simulacao: { nome: 'Aba antiga', placares: 3 } });
    expect(s.buscar('ana', id)).toMatchObject({ mataMata: mataMata(), placares: [placar(3)] });
    expect(s.substituir('ana', id, dados({ mataMata: null }))).toMatchObject({ simulacao: { placares: 2 } });
    expect(s.buscar('ana', id)?.mataMata).toBeNull();
    expect(banco.$client.prepare('SELECT mata_mata FROM simulacao').pluck().get()).toBeNull();
  });

  test('só placares do mata-mata', () => {
    const id = criar('ana', { placares: [], mataMata: mataMata() });
    expect(s.buscar('ana', id)).toMatchObject({ placares: [], mataMata: mataMata() });
    expect(s.listar('ana')).toMatchObject([{ placares: 2 }]);
    expect(s.substituir('ana', id, dados({ placares: [], mataMata: mataMata() })).tipo).toBe('salva');
  });

  test('uma simulação gravada antes de o mata-mata existir', () => {
    banco.$client.exec("INSERT INTO simulacao (id, usuario_id, nome, rodada, criada_em, atualizada_em) VALUES ('antiga', 'ana', 'Antiga', 1, 'x', 'x')");
    banco.insert(simulacaoJogo).values({ ...placar(0), simulacaoId: 'antiga' }).run();
    expect(s.buscar('ana', 'antiga')).toMatchObject({ mataMata: null, placares: [placar(0)] });
    expect(s.listar('ana')).toMatchObject([{ id: 'antiga', placares: 1 }]);
  });

  test.each<[string, Partial<MataMataSalvo>]>([
    ['o jogo 2 com jogo único no regulamento', { placares: [doMataMata({ jogo: 2 })] }],
    ['um confronto entre clubes que a tabela não daria', { placares: [doMataMata({ fase: 'Semifinal', confronto: 2, mandanteId: 'guarani', visitanteId: 'novorizontino', vencedorId: null })] }],
    ['a mesma ordem de clubes em duas fases', { escolhas: ['Semifinal', 'Fase Final'].map((fase) => ({ fase, entre: ['palmeiras', 'santos'], ordem: ['santos', 'palmeiras'] })) }],
  ])('aceita %s', (_, m) => {
    expect(s.criar('ana', dados({ mataMata: mataMata(m) })).tipo).toBe('salva');
  });

  const escolha = (entre: string[], ordem: string[], fase = 'Semifinal') => ({ fase, entre, ordem });
  test.each<[string, Partial<MataMataSalvo>]>([
    ['fase inexistente', { placares: [doMataMata({ fase: 'Oitavas' })] }], ['primeira fase', { placares: [doMataMata({ fase: 'Primeira Fase' })] }],
    ['confronto inexistente', { placares: [doMataMata({ confronto: 5 })] }], ['dois placares no mesmo jogo', { placares: [doMataMata(), doMataMata({ visitanteId: 'mirassol', vencedorId: null })] }],
    ['mandante inexistente', { placares: [doMataMata({ mandanteId: 'x' })] }], ['visitante inexistente', { placares: [doMataMata({ visitanteId: 'x', vencedorId: null })] }],
    ['o mesmo clube dos dois lados', { placares: [doMataMata({ mandanteId: 'santos' })] }], ['vencedor de fora do jogo', { placares: [doMataMata({ vencedorId: 'mirassol' })] }],
    ['escolha em fase inexistente', { escolhas: [escolha(['palmeiras', 'santos'], ['santos'], 'Oitavas')] }], ['escolha com clube inexistente', { escolhas: [escolha(['santos', 'x'], ['santos'])] }],
    ['clube repetido no grupo', { escolhas: [escolha(['santos', 'santos'], ['santos'])] }], ['clube repetido na ordem', { escolhas: [escolha(['palmeiras', 'santos'], ['santos', 'santos'])] }],
    ['ordem com clube de fora do grupo', { escolhas: [escolha(['palmeiras', 'santos'], ['mirassol'])] }],
    ['clube em dois empates da mesma fase', { escolhas: [escolha(['palmeiras', 'santos'], ['santos']), escolha(['mirassol', 'santos'], ['santos'])] }],
  ])('recusa %s', (_, m) => {
    const id = criar('ana');
    const antes = gravado();
    expect(s.criar('ana', dados({ mataMata: mataMata(m) }))).toEqual({ tipo: 'invalida' });
    expect(s.substituir('ana', id, dados({ mataMata: mataMata(m) }))).toEqual({ tipo: 'invalida' });
    expect(gravado()).toEqual(antes);
  });
});
