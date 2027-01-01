import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import Database from 'better-sqlite3';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { abrirBanco, caminhoDoBanco, migrarBanco, type Banco } from './conexao.ts';
import { RAIZ } from '../raiz.ts';
import { clube, jogo, sessao, simulacao, simulacaoJogo, usuario } from './schema.ts';

const JOGO = { id: 'j1', fase: 'F', rodada: 1, mandanteId: 'a', visitanteId: 'b', situacao: 'agendada' as const };
const QUANDO = '2027-01-09T12:00:00.000Z';
const USUARIO = { id: 'u1', email: 'a@b.com', criadoEm: QUANDO };
const SIMULACAO = { id: 's1', usuarioId: 'u1', nome: 'Minha simulação', rodada: 1, criadaEm: QUANDO, atualizadaEm: QUANDO };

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

  test('um banco anterior às simulações da conta é atualizado sem mudar os outros dados', () => {
    const [caminho, antigas] = [join(pasta, 'portal.db'), join(pasta, 'migrations')];
    cpSync(join(RAIZ, 'src/server/db/migrations'), antigas, { recursive: true });
    const diario = JSON.parse(readFileSync(join(antigas, 'meta/_journal.json'), 'utf8')) as { entries: unknown[] };
    writeFileSync(join(antigas, 'meta/_journal.json'), JSON.stringify({ ...diario, entries: diario.entries.slice(0, 4) }));
    const sqlite = new Database(caminho);
    sqlite.pragma('foreign_keys = ON');
    const antigo = drizzle({ client: sqlite });
    migrate(antigo, { migrationsFolder: antigas });
    antigo.insert(clube).values([{ id: 'a', nome: 'A' }, { id: 'b', nome: 'B' }]).run();
    antigo.insert(jogo).values(JOGO).run();
    antigo.insert(usuario).values(USUARIO).run();
    antigo.insert(sessao).values({ tokenHash: 't', usuarioId: 'u1', criadaEm: QUANDO, expiraEm: QUANDO }).run();
    // Nenhuma tela gravou simulações anônimas, mas a atualização não pode depender disso.
    sqlite.exec(`INSERT INTO simulacao (id, visitante_id, rodada, criada_em, atualizada_em) VALUES ('s0', 'v', 1, '', '')`);
    sqlite.exec(`INSERT INTO simulacao_jogo VALUES ('s0', 'j1', 1, 0)`);
    const retrato = (b: typeof antigo | Banco) => [clube, jogo, usuario, sessao].map((t) => b.select().from(t).all());
    const antes = retrato(antigo);
    sqlite.close();

    const banco = migrarBanco(caminho);
    expect(retrato(banco)).toEqual(antes);
    expect(banco.select().from(simulacao).all()).toEqual([]);
    expect(banco.select().from(simulacaoJogo).all()).toEqual([]);
    expect(banco.$client.pragma('foreign_key_check')).toEqual([]);
    banco.$client.close();
  });
});

describe('integridade', () => {
  let banco: Banco;
  beforeEach(() => {
    banco = migrarBanco(':memory:');
    banco.insert(clube).values([{ id: 'a', nome: 'A' }, { id: 'b', nome: 'B' }]).run();
    banco.insert(jogo).values(JOGO).run();
    banco.insert(usuario).values(USUARIO).run();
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

  test('simulação exige uma conta existente e um nome', () => {
    const gravar = (dados: object) => () => banco.insert(simulacao).values({ ...SIMULACAO, ...dados }).run();
    expect(() => banco.$client.exec("INSERT INTO simulacao (id, nome, rodada, criada_em, atualizada_em) VALUES ('x', 'n', 1, '', '')")).toThrow(/NOT NULL/);
    expect(gravar({ usuarioId: 'nao-existe' })).toThrow();
    expect(gravar({ nome: '' })).toThrow();
    expect(gravar({ rodada: 0 })).toThrow();
    expect(gravar({})).not.toThrow();
  });

  test('placar simulado é único por jogo, vai de 0 a 99, exige jogo existente e não muda o jogo oficial', () => {
    banco.insert(simulacao).values(SIMULACAO).run();
    const placar = { simulacaoId: 's1', jogoId: 'j1', golsMandante: 99, golsVisitante: 0 };
    const antes = banco.select().from(jogo).all();
    for (const gols of [{ golsMandante: 100 }, { golsVisitante: 100 }, { golsMandante: -1 }, { golsVisitante: -1 }]) expect(() => banco.insert(simulacaoJogo).values({ ...placar, ...gols }).run()).toThrow();
    banco.insert(simulacaoJogo).values(placar).run();
    expect(() => banco.insert(simulacaoJogo).values(placar).run()).toThrow();
    expect(() => banco.insert(simulacaoJogo).values({ ...placar, jogoId: 'nao-existe' }).run()).toThrow();
    expect(banco.select().from(jogo).all()).toEqual(antes);
  });

  test.each([['simulação', simulacao], ['conta', usuario]])('excluir a %s apaga os placares, sem tocar nos dados oficiais', (_, tabela) => {
    banco.insert(simulacao).values(SIMULACAO).run();
    banco.insert(simulacaoJogo).values({ simulacaoId: 's1', jogoId: 'j1', golsMandante: 0, golsVisitante: 0 }).run();
    expect(() => banco.delete(jogo).where(eq(jogo.id, 'j1')).run()).toThrow();

    banco.delete(tabela).run();
    expect([simulacao, simulacaoJogo, jogo, clube].map((t) => banco.select().from(t).all().length)).toEqual([0, 0, 1, 2]);
  });
});
