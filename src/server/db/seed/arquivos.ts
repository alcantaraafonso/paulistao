import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import { RAIZ } from '../../raiz.ts';
import { ErroOperacional } from '../conexao.ts';
import { FONTES, type Fontes } from './converter.ts';
import { NOMES, type Conjuntos } from './esquemas.ts';

export const PASTA_FONTES = join(RAIZ, 'fontes/dados');
export const PASTA_SEED = join(RAIZ, 'src/server/db/seed');

function lerJson(caminho: string): unknown {
  if (!existsSync(caminho)) throw new ErroOperacional(`Arquivo não encontrado: ${caminho}`);
  try {
    return JSON.parse(readFileSync(caminho, 'utf8'));
  } catch (erro) {
    throw new ErroOperacional(`${caminho}: JSON inválido (${(erro as Error).message})`);
  }
}

export function lerSeed(): Record<keyof Conjuntos, unknown> {
  return Object.fromEntries(NOMES.map((nome) => [nome, lerJson(join(PASTA_SEED, `${nome}.json`))])) as Record<keyof Conjuntos, unknown>;
}

export function lerFontes(): Fontes {
  const ler = <T extends z.ZodType>(esquema: T, arquivo: string): z.infer<T> => {
    const r = esquema.safeParse(lerJson(join(PASTA_FONTES, arquivo)));
    if (!r.success) throw new ErroOperacional(`fontes/dados/${arquivo}: ${z.prettifyError(r.error)}`);
    return r.data;
  };
  return {
    regulamento: ler(FONTES.regulamento, 'fpf/regulamento.json'),
    clubes: ler(FONTES.clubes, 'fpf/clubes.json'),
    institucional: ler(FONTES.institucional, 'clubes/institucional.json'),
    jogos: ler(FONTES.jogos, 'fpf/jogos.json'),
    classificacao: existsSync(join(PASTA_FONTES, 'fpf/classificacao.json')) ? ler(FONTES.classificacao, 'fpf/classificacao.json') : null,
    ranking: ler(FONTES.ranking, 'cbf/ranking.json'),
  };
}
