import type { Resultado } from '../shared/types/classificacao.ts';
import type { Jogo } from '../shared/types/comum.ts';

/** Texto dos dois campos de um jogo; vazio enquanto não preenchido. */
export interface Placar {
  mandante: string;
  visitante: string;
}
/** Placares digitados, pelo id do jogo. */
export type Placares = Readonly<Record<string, Placar>>;

const VAZIO: Placar = { mandante: '', visitante: '' };
export const placarDe = (placares: Placares, jogoId: string): Placar => placares[jogoId] ?? VAZIO;

/** Um campo aceita de 0 a 99, ou ficar vazio. */
export const aceitaGols = (texto: string) => /^\d{0,2}$/.test(texto);

const completo = ({ mandante, visitante }: Placar) => mandante !== '' && visitante !== '';
export const incompleto = (placar: Placar) => !completo(placar) && (placar.mandante !== '' || placar.visitante !== '');

/** Só os placares com os dois campos preenchidos viram resultado. O simulador não recebe cartões. */
export function resultadosSimulados(jogos: readonly Jogo[], placares: Placares): Resultado[] {
  return jogos.flatMap(({ id, mandante, visitante }) => {
    const placar = placarDe(placares, id);
    if (!completo(placar)) return [];
    return [{ mandanteId: mandante.id, visitanteId: visitante.id, golsMandante: Number(placar.mandante), golsVisitante: Number(placar.visitante), cartoes: null }];
  });
}
