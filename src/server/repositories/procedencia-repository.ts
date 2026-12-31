import { eq } from 'drizzle-orm';
import type { Banco } from '../db/conexao.ts';
import { conjuntoDados } from '../db/schema.ts';

export interface Procedencia {
  origem: string | null;
  coletadoEm: string | null;
  dataReferencia: string | null;
}

export interface ProcedenciaRepository {
  buscar(conjunto: 'clubes' | 'jogadores' | 'comissao' | 'jogos' | 'ranking-fpf' | 'regulamento' | 'classificacao-publicada'): Procedencia | undefined;
}

export function criarProcedenciaRepository(banco: Banco): ProcedenciaRepository {
  return {
    buscar: (conjunto) =>
      banco
        .select({ origem: conjuntoDados.origem, coletadoEm: conjuntoDados.coletadoEm, dataReferencia: conjuntoDados.dataReferencia })
        .from(conjuntoDados)
        .where(eq(conjuntoDados.nome, conjunto))
        .get(),
  };
}
