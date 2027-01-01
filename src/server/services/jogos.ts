import type { Jogo } from '../../shared/types/comum.ts';
import type { JogoRegistrado } from '../repositories/jogos-repository.ts';

export const pendente = (j: Jogo) => j.situacao === 'agendada' || j.situacao === 'em_andamento';
export const encerrado = (j: Jogo) => j.situacao === 'encerrada';
const jaPassou = (j: Jogo, hoje: string) => j.data !== null && j.data < hoje;

/** Dia no formato AAAA-MM-DD, o mesmo da coluna `data` dos jogos. */
export const diaEmSaoPaulo = (instante: Date) => instante.toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });

export const porNome = (a: string, b: string) => a.localeCompare(b, 'pt-BR');
const comparar = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

/** Compara dois valores no sentido indicado, sempre com os ausentes por último. */
function ausentePorUltimo(a: string | null, b: string | null, sentido: 1 | -1): number {
  if (a === null || b === null) return Number(a === null) - Number(b === null);
  return sentido * comparar(a, b);
}

const ordenarPorInicio = (sentido: 1 | -1) => (a: Jogo, b: Jogo) =>
  ausentePorUltimo(a.data, b.data, sentido) ||
  ausentePorUltimo(a.inicioUtc, b.inicioUtc, sentido) ||
  porNome(a.mandante.nome, b.mandante.nome);
export const porInicio = ordenarPorInicio(1);
export const doMaisRecente = ordenarPorInicio(-1);

/** Jogos a realizar de hoje em diante, ou ainda sem data, na ordem em que acontecem. */
export const proximosJogos = <T extends Jogo>(jogos: T[], hoje: string): T[] => jogos.filter((j) => pendente(j) && !jaPassou(j, hoje)).sort(porInicio);

/** Jogos cujo dia já passou e que continuam sem resultado. */
export const semResultado = <T extends Jogo>(jogos: T[], hoje: string): T[] => jogos.filter((j) => pendente(j) && jaPassou(j, hoje));

/** A primeira rodada com jogos a realizar; nula se não houver. */
export function primeiraRodadaPendente(jogos: JogoRegistrado[]): number | null {
  const abertos = jogos.filter(pendente);
  // Um jogo remarcado não faz uma rodada antiga voltar a ser a próxima.
  const regulares = abertos.filter((j) => !j.remarcada);
  const considerados = regulares.length ? regulares : abertos;
  return considerados.length ? Math.min(...considerados.map((j) => j.rodada)) : null;
}
