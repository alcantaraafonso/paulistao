import type { Resultado } from '../shared/types/classificacao.ts';
import type { Jogo } from '../shared/types/comum.ts';
import type { PlacarSalvo } from '../shared/types/simulacoes.ts';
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

export const completo = ({ mandante, visitante }: Placar) => mandante !== '' && visitante !== '';
export const comecado = ({ mandante, visitante }: Placar) => mandante !== '' || visitante !== '';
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
}

/** As rodadas com ao menos um jogo sem resultado, em ordem, com o preenchimento de cada uma. */
export function rodadasSimulaveis(jogos: readonly Jogo[], placares: Placares): RodadaSimulavel[] {
  return [...Map.groupBy(simulaveis(jogos), (j) => j.rodada)]
    .sort(([a], [b]) => a - b)
    .map(([rodada, daRodada]) => {
      return { rodada, completos: daRodada.filter((j) => completo(placarDe(placares, j.id))).length, total: daRodada.length };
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

/** Rodadas com algum campo preenchido, inclusive de jogos já encerrados, cujos placares também podem ser apagados. */
export const rodadasPreenchidas = (jogos: readonly Jogo[], placares: Placares) =>
  new Set(jogos.filter((j) => comecado(placarDe(placares, j.id))).map((j) => j.rodada));

/** A escolhida, enquanto tiver jogos a simular. Depois disso, a de abertura. */
export const rodadaVigente = (escolhida: number | null, rodadas: readonly RodadaSimulavel[], abertura: number) =>
  rodadas.find((r) => r.rodada === escolhida)?.rodada ?? abertura;

/** Descarta os placares de jogos que saíram da tabela. */
export function dosJogos(placares: Placares, jogos: readonly Jogo[]): Placares {
  const ids = new Set(jogos.map((j) => j.id));
  return Object.fromEntries(Object.entries(placares).filter(([id]) => ids.has(id)));
}

/** Os de jogos já encerrados ficam de fora: não têm campo na tela para completar. */
export const contarIncompletos = (jogos: readonly Jogo[], placares: Placares) => simulaveis(jogos).filter((j) => incompleto(placarDe(placares, j.id))).length;

/** Placares completos que deram lugar ao resultado oficial. */
export const contarSubstituidos = (jogos: readonly Jogo[], placares: Placares) =>
  jogos.filter((j) => j.situacao === 'encerrada' && completo(placarDe(placares, j.id))).length;

export function limparSubstituidos(placares: Placares, jogos: readonly Jogo[]): Placares {
  const encerrados = new Set(jogos.filter((j) => j.situacao === 'encerrada').map((j) => j.id));
  return Object.fromEntries(Object.entries(placares).filter(([id]) => !encerrados.has(id)));
}

/** Placares completos, inclusive os de jogos já encerrados: salvar de novo não apaga o palpite. */
export const paraSalvar = (placares: Placares): PlacarSalvo[] =>
  Object.entries(placares).filter(([, placar]) => completo(placar)).map(([jogoId, { mandante, visitante }]) => ({ jogoId, golsMandante: Number(mandante), golsVisitante: Number(visitante) }));

export const paraCampos = (placares: readonly PlacarSalvo[]): Placares =>
  Object.fromEntries(placares.map(({ jogoId, golsMandante, golsVisitante }) => [jogoId, { mandante: `${golsMandante}`, visitante: `${golsVisitante}` }]));
