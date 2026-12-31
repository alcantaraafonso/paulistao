import type { Fonte } from '../../shared/types/classificacao.ts';
import { formatarDia } from '../formatacao.ts';

/** Fonte e datas de um conjunto de dados. */
export function Origem({ nome, fonte }: { nome: string; fonte: Fonte }) {
  if (!fonte?.origem) return null;
  return (
    <p className="small text-body-secondary mb-1">
      {nome}: {fonte.origem}.{fonte.coletadoEm && ` Coleta em ${formatarDia(fonte.coletadoEm)}.`}
      {fonte.dataReferencia && ` Referência em ${formatarDia(fonte.dataReferencia)}.`}
    </p>
  );
}
