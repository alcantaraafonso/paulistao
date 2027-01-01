import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { migrarBanco, type Banco } from '../db/conexao.ts';
import { lerSeed } from '../db/seed/arquivos.ts';
import { carregarDados } from '../db/seed/carga.ts';
import { validarConjuntos } from '../db/seed/validar.ts';
import { sessao, usuario } from '../db/schema.ts';
import { criarContasRepository } from '../repositories/contas-repository.ts';
import { criarContaService, type ContaService } from './conta-service.ts';

const DIA = 24 * 60 * 60 * 1000;
let banco: Banco;
let instante: number;
let s: ContaService;
beforeEach(() => {
  banco = migrarBanco(':memory:');
  instante = Date.parse('2027-01-05T12:00:00Z');
  s = criarContaService({ contas: criarContasRepository(banco), agora: () => new Date(instante) });
});
afterEach(() => { banco.$client.close(); });

const usuarios = () => banco.select().from(usuario).all();
const sessoes = () => banco.select().from(sessao).all();
const google = (email: string, { id = 'g1', emailGarantido = true } = {}, anterior?: string) => {
  const r = s.entrarPorGoogle({ id, email, emailGarantido }, anterior);
  return r.tipo === 'entrou' ? r.token : r.tipo;
};
const quem = (token: string) => s.consultar(token)?.email ?? null;

describe('sessão', () => {
  test('dura 30 dias, e a vencida é apagada', () => {
    const token = s.entrarPorEmail('a@b.com');
    instante += 30 * DIA - 1;
    s.limparVencidas();
    expect(s.consultar(token)).toEqual({ email: 'a@b.com', emailGoogleEmUso: false });
    instante += 1;
    expect(s.consultar(token)).toBeNull();
    s.limparVencidas();
    expect(sessoes()).toEqual([]);
  });

  test('o banco não guarda o valor do cookie', () => {
    const token = s.entrarPorEmail('a@b.com');
    expect(JSON.stringify(sessoes())).not.toContain(token);
    expect(s.consultar(sessoes()[0]?.tokenHash)).toBeNull();
    expect(s.consultar(undefined)).toBeNull();
  });

  test('entrar de novo encerra só a sessão anterior daquele navegador', () => {
    const [celular, antes] = [s.entrarPorEmail('a@b.com'), s.entrarPorEmail('a@b.com')];
    const depois = s.entrarPorEmail('c@d.com', antes);
    expect([celular, antes, depois].map(quem)).toEqual(['a@b.com', null, 'c@d.com']);
  });

  test('sair encerra só a daquele aparelho', () => {
    const [a, b] = [s.entrarPorEmail('a@b.com'), s.entrarPorEmail('a@b.com')];
    s.sair(a);
    s.sair(undefined);
    expect([a, b].map(quem)).toEqual([null, 'a@b.com']);
    expect(usuarios()).toHaveLength(1);
  });
});

describe('exclusão', () => {
  test('apaga a conta e todas as sessões dela, e só dela', () => {
    const [a, b, outra] = [s.entrarPorEmail('a@b.com'), s.entrarPorEmail('a@b.com'), s.entrarPorEmail('c@d.com')];
    const id = usuarios()[0]?.id;
    expect(s.excluir(a)).toBe(true);
    expect([a, b, outra].map(quem)).toEqual([null, null, 'c@d.com']);
    expect(sessoes()).toHaveLength(1);
    s.entrarPorEmail('a@b.com');
    expect(usuarios().find((u) => u.email === 'a@b.com')?.id).not.toBe(id);
  });

  test('exige uma sessão válida', () => {
    const token = s.entrarPorEmail('a@b.com');
    instante += 30 * DIA;
    expect([s.excluir(token), s.excluir(undefined), s.excluir('x')]).toEqual([false, false, false]);
    expect(usuarios()).toHaveLength(1);
  });
});

describe('entrada com o Google', () => {
  test('sem conta: cria, sem guardar mais do que o e-mail e o identificador', () => {
    expect(quem(google('a@gmail.com'))).toBe('a@gmail.com');
    expect(usuarios()).toEqual([{ id: expect.any(String), email: 'a@gmail.com', googleId: 'g1', criadoEm: '2027-01-05T12:00:00.000Z' }]);
  });

  test('e-mail com conta criada pelo código: liga e entra nela, nas duas ordens', () => {
    s.entrarPorEmail('a@gmail.com');
    google('a@gmail.com');
    s.entrarPorEmail('a@gmail.com');
    expect(usuarios()).toMatchObject([{ email: 'a@gmail.com', googleId: 'g1' }]);
  });

  test('conta não ligada e posse não garantida: recusa, exista ou não uma conta', () => {
    expect(google('a@outlook.com', { emailGarantido: false })).toBe('sem-garantia');
    s.entrarPorEmail('a@outlook.com');
    expect(google('a@outlook.com', { emailGarantido: false })).toBe('sem-garantia');
    expect(usuarios()).toMatchObject([{ googleId: null }]);
  });

  test('e-mail de uma conta ligada a outro Google: recusa', () => {
    google('a@gmail.com');
    expect(google('a@gmail.com', { id: 'g2' })).toBe('outra-conta');
    expect(usuarios()).toMatchObject([{ googleId: 'g1' }]);
  });

  test('e-mail novo garantido e livre: atualiza e encerra as outras sessões', () => {
    const [pelaConta, peloCodigo] = [google('a@gmail.com'), s.entrarPorEmail('a@gmail.com')];
    const nova = google('b@gmail.com');
    expect([pelaConta, peloCodigo, nova].map(quem)).toEqual([null, null, 'b@gmail.com']);
    expect(usuarios()).toMatchObject([{ email: 'b@gmail.com', googleId: 'g1' }]);
    s.entrarPorEmail('a@gmail.com');
    expect(usuarios()).toHaveLength(2);
  });

  test('e-mail novo sem garantia: entra e mantém o antigo', () => {
    const antes = google('a@gmail.com');
    expect(quem(google('b@outlook.com', { emailGarantido: false }))).toBe('a@gmail.com');
    expect(quem(antes)).toBe('a@gmail.com');
  });

  test('e-mail novo de outra conta: entra na de sempre, com o aviso só nessa sessão', () => {
    const antes = google('a@gmail.com');
    const outra = s.entrarPorEmail('b@gmail.com');
    expect(s.consultar(google('b@gmail.com'))).toEqual({ email: 'a@gmail.com', emailGoogleEmUso: true });
    expect(s.consultar(antes)?.emailGoogleEmUso).toBe(false);
    expect(quem(outra)).toBe('b@gmail.com');
    expect(usuarios()).toHaveLength(2);
  });
});

test('uma falha no meio da entrada não deixa nada pela metade', () => {
  banco.$client.exec("CREATE TRIGGER falha BEFORE INSERT ON sessao BEGIN SELECT RAISE(ABORT, 'x'); END");
  expect(() => s.entrarPorEmail('a@b.com')).toThrow();
  expect(usuarios()).toEqual([]);
});

test('o banco recusa e-mail e identificador do Google repetidos', () => {
  google('a@gmail.com');
  const novo = (dados: object) => () => banco.insert(usuario).values({ id: 'x', email: 'x@x.com', googleId: null, criadoEm: 'x', ...dados }).run();
  expect(novo({ email: 'a@gmail.com' })).toThrow();
  expect(novo({ googleId: 'g1' })).toThrow();
});

test('repetir a carga dos dados oficiais não altera contas nem sessões', () => {
  const dados = validarConjuntos(lerSeed());
  carregarDados(banco, dados);
  const token = s.entrarPorEmail('a@b.com');
  const antes = [usuarios(), sessoes()];
  carregarDados(banco, dados);
  expect([usuarios(), sessoes()]).toEqual(antes);
  expect(quem(token)).toBe('a@b.com');
});
