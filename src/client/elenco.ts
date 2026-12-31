import type { Integrante, Jogador } from '../shared/types/clubes.ts';

/** Grupo de cada posição, pelo início do texto da fonte. */
const GRUPOS = [
  { nome: 'Goleiros', inicio: /^goleir/i },
  { nome: 'Defensores', inicio: /^(zagueir|lateral|defensor)/i },
  { nome: 'Meio-campistas', inicio: /^(volante|meia|meio)/i },
  { nome: 'Atacantes', inicio: /^(atacante|centro.?avante|extremo)/i },
];
const OUTRAS = 'Outras posições';

export interface Grupo<T> {
  nome: string;
  itens: T[];
}

const porNumeroENome = (a: Jogador, b: Jogador) => (a.numero ?? Infinity) - (b.numero ?? Infinity) || a.nome.localeCompare(b.nome, 'pt-BR');

/** Jogadores por setor, na ordem do campo. Só traz grupos com jogadores. */
export function agruparElenco(jogadores: Jogador[]): Grupo<Jogador>[] {
  const setorDe = (j: Jogador) => GRUPOS.find((g) => g.inicio.test(j.posicao ?? ''))?.nome ?? OUTRAS;
  const porSetor = Map.groupBy(jogadores, setorDe);
  return [...GRUPOS.map((g) => g.nome), OUTRAS].flatMap((nome) => {
    const itens = porSetor.get(nome);
    return itens ? [{ nome, itens: itens.toSorted(porNumeroENome) }] : [];
  });
}

const OPCIONAIS = ['numero', 'idade', 'gols', 'participacoes'] as const;
export type DadoOpcional = (typeof OPCIONAIS)[number];

/** Dados que ao menos um jogador tem e, à parte, os que faltam a todo o elenco. */
export function dadosDoElenco(jogadores: Jogador[]): { presentes: DadoOpcional[]; ausentes: DadoOpcional[] } {
  const presente = (dado: DadoOpcional) => jogadores.some((j) => j[dado] !== null);
  return { presentes: OPCIONAIS.filter(presente), ausentes: OPCIONAIS.filter((d) => !presente(d)) };
}

const chave = (funcao: string) => funcao.toLowerCase();
const ehTecnico = ({ funcao }: Integrante) => chave(funcao) === 'técnico';

/** Integrantes por função, com o técnico primeiro. O nome do grupo é a primeira grafia da fonte. */
export function agruparComissao(comissao: Integrante[]): Grupo<Integrante>[] {
  const ordenada = [...comissao.filter(ehTecnico), ...comissao.filter((i) => !ehTecnico(i))];
  return [...Map.groupBy(ordenada, (i) => chave(i.funcao)).values()].map((itens) => ({ nome: itens[0]!.funcao, itens }));
}

export const soTecnico = (comissao: Integrante[]) => comissao.length === 1 && comissao.every(ehTecnico);
