import type { Clube, Jogo } from '../shared/types/comum.ts';
import { diaExibido } from './formatacao.ts';

/** Valor escolhido em cada filtro; vazio quando não há escolha. */
export interface Filtros {
  fase: string;
  rodada: string;
  clube: string;
  data: string;
}

export const SEM_FILTROS: Filtros = { fase: '', rodada: '', clube: '', data: '' };

export interface Opcoes {
  fases: string[];
  rodadas: string[];
  clubes: Clube[];
  /** Dias com jogos, no fuso do navegador. */
  dias: string[];
}

/** As opções existentes nos jogos. A rodada depende da fase; sem fase, valem as de todas. */
export function listarOpcoes(jogos: readonly Jogo[], fases: string[], fase: string, fuso?: string): Opcoes {
  const rodadas = new Set(jogos.filter((j) => !fase || j.fase === fase).map((j) => j.rodada));
  const clubes = new Map(jogos.flatMap((j) => [j.mandante, j.visitante]).map((c) => [c.id, c]));
  return {
    fases,
    rodadas: [...rodadas].sort((a, b) => a - b).map(String),
    clubes: [...clubes.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')),
    dias: [...new Set(jogos.flatMap((j) => diaExibido(j.data, j.inicioUtc, fuso) ?? []))].sort(),
  };
}

/** Lê os filtros do endereço e ignora os valores que não estão entre as opções. */
export function lerFiltros(parametros: URLSearchParams, jogos: readonly Jogo[], fases: string[], fuso?: string): Filtros {
  const valido = (nome: keyof Filtros, opcoes: string[]) => {
    const valor = parametros.get(nome) ?? '';
    return opcoes.includes(valor) ? valor : '';
  };
  const fase = valido('fase', fases);
  const { rodadas, clubes, dias } = listarOpcoes(jogos, fases, fase, fuso);
  return { fase, rodada: valido('rodada', rodadas), clube: valido('clube', clubes.map((c) => c.id)), data: valido('data', dias) };
}

/** Parâmetros do endereço, só com os filtros escolhidos. */
export const escreverFiltros = (filtros: Filtros) => new URLSearchParams(Object.entries(filtros).filter(([, valor]) => valor));

export const filtrar = (jogos: readonly Jogo[], { fase, rodada, clube, data }: Filtros, fuso?: string): Jogo[] =>
  jogos.filter(
    (j) =>
      (!fase || j.fase === fase) &&
      (!rodada || String(j.rodada) === rodada) &&
      (!clube || j.mandante.id === clube || j.visitante.id === clube) &&
      (!data || diaExibido(j.data, j.inicioUtc, fuso) === data),
  );

export interface GrupoDeJogos {
  /** Nulo para os jogos sem data. */
  dia: string | null;
  jogos: Jogo[];
}

/** Agrupa pelo dia exibido, na ordem dos dias. Os jogos sem data ficam no último grupo. */
export function agruparPorDia(jogos: readonly Jogo[], fuso?: string): GrupoDeJogos[] {
  const grupos = Map.groupBy(jogos, (j) => diaExibido(j.data, j.inicioUtc, fuso));
  return [...grupos]
    .map(([dia, doDia]) => ({ dia, jogos: doDia }))
    .sort((a, b) => (a.dia === null || b.dia === null ? Number(a.dia === null) - Number(b.dia === null) : a.dia < b.dia ? -1 : 1));
}

/** Grupo do próximo jogo da lista. Indefinido se não houver, ou se a lista já começar por ele. */
export function grupoDosProximos(grupos: readonly GrupoDeJogos[], proximos: readonly string[]): GrupoDeJogos | undefined {
  const ids = new Set(proximos);
  const indice = grupos.findIndex((g) => g.jogos.some((j) => ids.has(j.id)));
  return indice > 0 ? grupos[indice] : undefined;
}
