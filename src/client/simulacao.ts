import type { Resultado } from '../shared/types/classificacao.ts';
import type { Jogo } from '../shared/types/comum.ts';
import type { Simulador } from '../shared/types/simulador.ts';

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
const comecado = ({ mandante, visitante }: Placar) => mandante !== '' || visitante !== '';
export const incompleto = (placar: Placar) => comecado(placar) && !completo(placar);

/** Só os placares com os dois campos preenchidos viram resultado. O simulador não recebe cartões. */
export function resultadosSimulados(jogos: readonly Jogo[], placares: Placares): Resultado[] {
  return jogos.flatMap(({ id, mandante, visitante }) => {
    const placar = placarDe(placares, id);
    if (!completo(placar)) return [];
    return [{ mandanteId: mandante.id, visitanteId: visitante.id, golsMandante: Number(placar.mandante), golsVisitante: Number(placar.visitante), cartoes: null }];
  });
}

/** Jogos sem resultado oficial, inclusive os adiados e os em andamento. */
export const simulaveis = (jogos: readonly Jogo[]) => jogos.filter((j) => j.situacao !== 'encerrada');

export interface RodadaSimulavel {
  rodada: number;
  completos: number;
  total: number;
  /** Há algum campo preenchido, mesmo que o placar esteja incompleto. */
  comecada: boolean;
}

/** As rodadas com ao menos um jogo sem resultado, em ordem, com o preenchimento de cada uma. */
export function rodadasSimulaveis(jogos: readonly Jogo[], placares: Placares): RodadaSimulavel[] {
  return [...Map.groupBy(simulaveis(jogos), (j) => j.rodada)]
    .sort(([a], [b]) => a - b)
    .map(([rodada, daRodada]) => {
      const digitados = daRodada.map((j) => placarDe(placares, j.id));
      return { rodada, completos: digitados.filter(completo).length, total: daRodada.length, comecada: digitados.some(comecado) };
    });
}

/** Até que rodada a conta vai: voltar a uma rodada antiga não desconta as já disputadas. */
export const considerada = (escolhida: number, rodadaDisputada: number | null) => Math.max(escolhida, rodadaDisputada ?? escolhida);

/** O que entra na conta da classificação simulada até a rodada `ate`. */
export function resultadosAte({ jogos, resultados }: Pick<Simulador, 'jogos' | 'resultados'>, placares: Placares, ate: number) {
  return {
    oficiais: resultados.filter((r) => r.rodada <= ate),
    simulados: resultadosSimulados(simulaveis(jogos).filter((j) => j.rodada <= ate), placares),
  };
}

/** Jogos fora da conta: os de outras rodadas, até `ate`, sem placar completo, e os já encerrados depois dela. */
export function contarFora(jogos: readonly Jogo[], placares: Placares, escolhida: number, ate: number) {
  return {
    semPlacar: simulaveis(jogos).filter((j) => j.rodada <= ate && j.rodada !== escolhida && !completo(placarDe(placares, j.id))).length,
    encerradosDepois: jogos.filter((j) => j.rodada > ate && j.situacao === 'encerrada').length,
  };
}

export function limparRodada(placares: Placares, jogos: readonly Jogo[], rodada: number): Placares {
  const daRodada = new Set(jogos.filter((j) => j.rodada === rodada).map((j) => j.id));
  return Object.fromEntries(Object.entries(placares).filter(([id]) => !daRodada.has(id)));
}
