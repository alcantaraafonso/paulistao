import { mkdtempSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { abrirBanco, caminhoDoBanco, migrarBanco, type Banco } from './conexao.ts';
import { clube, jogo, simulacao, simulacaoClassificacao, simulacaoJogo } from './schema.ts';

const JOGO = { id: 'j1', fase: 'F', rodada: 1, mandanteId: 'a', visitanteId: 'b', situacao: 'agendada' as const };
const SIMULACAO = { id: 's1', visitanteId: 'v1', rodada: 1, criadaEm: '2027-01-09T12:00:00.000Z', atualizadaEm: '2027-01-09T12:00:00.000Z' };
const ZEROS = { pontos: 0, jogos: 0, vitorias: 0, empates: 0, derrotas: 0, golsPro: 0, golsContra: 0, saldoGols: 0 };

describe('migrations', () => {
  let pasta: string;
  beforeEach(() => { pasta = mkdtempSync(join(tmpdir(), 'portal-')); });
  afterEach(() => { rmSync(pasta, { recursive: true }); delete process.env.DATABASE_PATH; });

  test('cria pasta e arquivo no caminho configurado e pode ser repetida', () => {
    process.env.DATABASE_PATH = join(pasta, 'nova/portal.db');
    const banco = migrarBanco(caminhoDoBanco());
    banco.insert(clube).values({ id: 'a', nome: 'A' }).run();
    expect(banco.$client.pragma('journal_mode', { simple: true })).toBe('wal');
    expect(banco.$client.pragma('foreign_keys', { simple: true })).toBe(1);
    banco.$client.close();
    const denovo = migrarBanco(caminhoDoBanco());
    expect(denovo.select().from(clube).all()).toHaveLength(1);
    denovo.$client.close();
  });

  test('abrir não cria o banco e recusa migration pendente', () => {
    const caminho = join(pasta, 'portal.db');
    expect(() => abrirBanco(caminho)).toThrow(/npm run db:migrate/);
    expect(existsSync(caminho)).toBe(false);
    const banco = migrarBanco(caminho);
    banco.$client.exec('UPDATE __drizzle_migrations SET created_at = 1');
    banco.$client.close();
    expect(() => abrirBanco(caminho)).toThrow(/npm run db:migrate/);
  });
});

describe('integridade', () => {
  let banco: Banco;
  beforeEach(() => {
    banco = migrarBanco(':memory:');
    banco.insert(clube).values([{ id: 'a', nome: 'A' }, { id: 'b', nome: 'B' }]).run();
    banco.insert(jogo).values(JOGO).run();
  });
  afterEach(() => { banco.$client.close(); });

  test('recusa jogo de um clube contra si mesmo', () => {
    expect(() => banco.insert(jogo).values({ ...JOGO, id: 'j2', visitanteId: 'a' }).run()).toThrow();
  });

  test('recusa placar incompatível com a situação e cartões incompletos', () => {
    const gravar = (dados: Partial<typeof jogo.$inferInsert>) => () => banco.insert(jogo).values({ ...JOGO, id: 'j2', ...dados }).run();
    expect(gravar({ situacao: 'encerrada' })).toThrow();
    expect(gravar({ situacao: 'encerrada', golsMandante: 1 })).toThrow();
    expect(gravar({ golsMandante: 1, golsVisitante: 0 })).toThrow();
    expect(gravar({ situacao: 'encerrada', golsMandante: -1, golsVisitante: 0 })).toThrow();
    expect(gravar({ situacao: 'encerrada', golsMandante: 1, golsVisitante: 0, amarelosMandante: 2 })).toThrow();
    expect(gravar({ situacao: 'encerrada', golsMandante: 1, golsVisitante: 0 })).not.toThrow();
  });

  test('simulação exige visitante', () => {
    expect(() => banco.$client.exec("INSERT INTO simulacao (id, rodada, criada_em, atualizada_em) VALUES ('x', 1, '', '')")).toThrow(/NOT NULL/);
    expect(() => banco.insert(simulacao).values({ ...SIMULACAO, visitanteId: '' }).run()).toThrow();
  });

  test('placar simulado é único por jogo, exige jogo existente e não muda o jogo oficial', () => {
    banco.insert(simulacao).values(SIMULACAO).run();
    const placar = { simulacaoId: 's1', jogoId: 'j1', golsMandante: 2, golsVisitante: 1 };
    const antes = banco.select().from(jogo).all();
    banco.insert(simulacaoJogo).values(placar).run();
    expect(() => banco.insert(simulacaoJogo).values(placar).run()).toThrow();
    expect(() => banco.insert(simulacaoJogo).values({ ...placar, jogoId: 'nao-existe' }).run()).toThrow();
    expect(banco.select().from(jogo).all()).toEqual(antes);
  });

  test('registra a faixa de posições e exclui a simulação em cascata, sem tocar nos dados oficiais', () => {
    banco.insert(simulacao).values(SIMULACAO).run();
    banco.insert(simulacaoJogo).values({ simulacaoId: 's1', jogoId: 'j1', golsMandante: 0, golsVisitante: 0 }).run();
    const faixa = { simulacaoId: 's1', posicao: 8, posicaoFim: 9, ...ZEROS };
    banco.insert(simulacaoClassificacao).values([{ ...faixa, clubeId: 'a' }, { ...faixa, clubeId: 'b' }]).run();
    expect(banco.select().from(simulacaoClassificacao).all().map((l) => [l.posicao, l.posicaoFim])).toEqual([[8, 9], [8, 9]]);
    expect(() => banco.delete(jogo).where(eq(jogo.id, 'j1')).run()).toThrow();

    banco.delete(simulacao).run();
    expect([simulacaoJogo, simulacaoClassificacao, jogo, clube].map((t) => banco.select().from(t).all().length)).toEqual([0, 0, 1, 2]);
  });
});
