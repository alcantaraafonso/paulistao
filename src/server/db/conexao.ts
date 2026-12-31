import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { RAIZ } from '../raiz.ts';
import * as schema from './schema.ts';

const MIGRATIONS = join(RAIZ, 'src/server/db/migrations');
const ORIENTACAO = 'Execute "npm run db:migrate" e, em seguida, "npm run db:seed".';

/** Falha que o usuário resolve sozinho: a mensagem basta, sem a pilha de chamadas. */
export class ErroOperacional extends Error {}

export function caminhoDoBanco(): string {
  return process.env.DATABASE_PATH ? resolve(process.env.DATABASE_PATH) : join(RAIZ, 'data/portalpaulistao2027.db');
}

function conectar(caminho: string, criar: boolean) {
  const sqlite = new Database(caminho, { fileMustExist: !criar });
  sqlite.pragma('foreign_keys = ON');
  return drizzle({ client: sqlite, schema });
}

export type Banco = ReturnType<typeof conectar>;

/** Abre o banco, criando-o se preciso, e aplica as migrations pendentes. */
export function migrarBanco(caminho: string): Banco {
  if (caminho !== ':memory:') mkdirSync(dirname(caminho), { recursive: true });
  const banco = conectar(caminho, true);
  banco.$client.pragma('journal_mode = WAL');
  migrate(banco, { migrationsFolder: MIGRATIONS });
  return banco;
}

/** Abre um banco já preparado. Não cria nem migra. */
export function abrirBanco(caminho: string): Banco {
  if (!existsSync(caminho)) throw new ErroOperacional(`Banco não encontrado em ${caminho}. ${ORIENTACAO}`);
  const banco = conectar(caminho, false);
  if (temMigrationPendente(banco)) {
    banco.$client.close();
    throw new ErroOperacional(`O banco em ${caminho} está sem as migrations mais recentes. ${ORIENTACAO}`);
  }
  banco.$client.pragma('journal_mode = WAL');
  return banco;
}

function temMigrationPendente(banco: Banco): boolean {
  const diario = JSON.parse(readFileSync(join(MIGRATIONS, 'meta/_journal.json'), 'utf8')) as { entries: { when: number }[] };
  const ultima = Math.max(...diario.entries.map((e) => e.when));
  const existe = banco.$client.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = '__drizzle_migrations'").get();
  if (!existe) return true;
  const aplicada = banco.$client.prepare('SELECT max(created_at) FROM __drizzle_migrations').pluck().get() as number | null;
  return (aplicada ?? 0) < ultima;
}
