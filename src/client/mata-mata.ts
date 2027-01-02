import { classificar } from '../shared/classificacao/classificar.ts';
import type { LinhaClassificacao, Regulamento, Resultado } from '../shared/types/classificacao.ts';
import type { Clube } from '../shared/types/comum.ts';
import type { FaseMataMata } from '../shared/types/jogos.ts';
import type { Escolha, MataMataSalvo } from '../shared/types/simulacoes.ts';
import type { Simulador } from '../shared/types/simulador.ts';
import { comecado, completo, incompleto, resultadosSimulados, simulaveis, type Placar, type Placares } from './simulacao.ts';

/** Lugar de um jogo no mata-mata, com os clubes e o mando para os quais o placar foi informado. */
interface Lugar {
  fase: string;
  /** Ordem do confronto na fase, a partir de 1. */
  confronto: number;
  /** 1 no jogo único e na ida; 2 na volta. */
  jogo: 1 | 2;
  mandanteId: string;
  visitanteId: string;
}
export interface PlacarDoMataMata extends Lugar, Placar {
  /** Quem venceu nos pênaltis; só conta com o confronto empatado. */
  vencedorId: string | null;
}
/** O que o visitante preencheu. Há no máximo um placar por lugar e uma escolha por clube em cada fase. */
export interface MataMata {
  placares: readonly PlacarDoMataMata[];
  escolhas: readonly Escolha[];
  /** Só é usado na fase em que o regulamento ainda não define o formato. */
  jogosNaFinal: FaseMataMata['jogosPorConfronto'];
}
export const MATA_MATA_VAZIO: MataMata = { placares: [], escolhas: [], jogosNaFinal: null };

export interface JogoMontado {
  jogo: 1 | 2;
  mandante: Clube;
  visitante: Clube;
  placar: PlacarDoMataMata;
}
export interface ConfrontoMontado {
  /** Ordem na fase, a partir de 1. */
  numero: number;
  nome: string | null;
  /** Textos do regulamento. Só servem enquanto o confronto não tem clubes: a ordem deles não é a do mando. */
  participantes: [string, string];
  /** Na ordem da campanha, ou na do empate pendente, se `mandoPendente`. Nulo enquanto não definido. */
  clubes: [Clube | null, Clube | null];
  /** Os dois clubes são conhecidos, mas um empate entre eles ainda decide o mando. */
  mandoPendente: boolean;
  jogos: JogoMontado[];
  /** Os jogos terminaram empatados em pontos. */
  nosPenaltis: boolean;
  vencedor: Clube | null;
}
/** Posições que o visitante precisa ordenar entre clubes empatados. */
export interface Empate {
  entre: string[];
  criterio: LinhaClassificacao['criterioPendente'];
  /** Uma posição de cada vez; `opcoes` são os clubes que as anteriores não levaram. */
  pedidas: { posicao: number; escolhido: string | null; opcoes: Clube[] }[];
}
export interface FaseMontada {
  fase: string;
  /** Falso enquanto falta algum vencedor da fase anterior. */
  aberta: boolean;
  /** O regulamento não define o formato, e o visitante escolhe. */
  escolheFormato: boolean;
  empates: Empate[];
  confrontos: ConfrontoMontado[];
}
export interface Montagem {
  /** Jogos da primeira fase sem resultado nem placar completo. Com algum, não há fases. */
  faltam: number;
  fases: FaseMontada[];
  campeao: Clube | null;
  /** Placares preenchidos, mesmo que de um lado só, que nenhum jogo montado usa. */
  foraDaConta: number;
  /** Placares com um só dos lados, inclusive os que não estão na tela: eles podem voltar a ela e não são salvos. */
  incompletos: number;
}

interface Dados extends Pick<Simulador, 'jogos' | 'resultados' | 'clubes'> {
  fases: readonly FaseMataMata[];
  regulamento: Pick<Regulamento, 'pontos' | 'criteriosDesempate'>;
}

/** Monta as fases, na ordem do regulamento, até onde os placares permitem. Usa os jogos de todas as rodadas. */
export function montar({ jogos, resultados, clubes, fases, regulamento }: Dados, placares: Placares, preenchido: MataMata): Montagem {
  const daPrimeiraFase = resultadosSimulados(simulaveis(jogos), placares);
  const faltam = simulaveis(jogos).length - daPrimeiraFase.length;
  const incompletos = preenchido.placares.filter(incompleto).length;
  if (faltam) return { faltam, fases: [], campeao: null, foraDaConta: 0, incompletos };

  const porId = new Map(clubes.map((c) => [c.id, c]));
  const acumulados: Resultado[] = [...resultados, ...daPrimeiraFase];
  // Quem chegou à fase; nulo quando falta algum vencedor da anterior.
  let chegaram: Set<string> | null = new Set(porId.keys());
  const montadas: FaseMontada[] = [];
  for (const fase of fases) {
    const noGrupo: Set<string> | null = chegaram;
    const linhas = noGrupo ? classificar(clubes, acumulados, regulamento).filter((l) => noGrupo.has(l.clubeId)) : [];
    const ordem = ordenar(linhas, fase, porId, preenchido.escolhas);
    const confrontos = fase.confrontos.map((_, i) => montarConfronto(fase, i, ordem, preenchido, regulamento.pontos));
    montadas.push({ fase: fase.fase, aberta: chegaram !== null, escolheFormato: fase.jogosPorConfronto === null, empates: ordem.empates, confrontos });
    // Um jogo decidido nos pênaltis entra na campanha como o empate que foi.
    acumulados.push(...confrontos.flatMap((c) => c.jogos.flatMap(resultadoDe)));
    const vencedores = confrontos.flatMap((c) => c.vencedor?.id ?? []);
    chegaram = vencedores.length === confrontos.length ? new Set(vencedores) : null;
  }

  const naTela = montadas.flatMap((f) => f.confrontos.flatMap((c) => c.jogos.map((j) => j.placar)));
  const [campeaoId] = chegaram?.size === 1 ? chegaram : [];
  return {
    faltam,
    fases: montadas,
    campeao: campeaoId === undefined ? null : (porId.get(campeaoId) ?? null),
    foraDaConta: preenchido.placares.filter((p) => !naTela.includes(p)).length,
    incompletos,
  };
}

interface Ordem {
  /** O clube de cada posição da fase, a partir de 1; ausente enquanto não definido. */
  donos: Map<number, Clube>;
  /** O grupo de empatados de cada posição, quando há. */
  grupos: Map<number, Clube[]>;
  empates: Empate[];
}

/** Numera os clubes da fase pela campanha e resolve os empates com as escolhas do visitante. */
function ordenar(linhas: readonly LinhaClassificacao[], { fase, confrontos }: FaseMataMata, porId: ReadonlyMap<string, Clube>, escolhas: readonly Escolha[]): Ordem {
  const vagas = confrontos.length * 2;
  const ordem: Ordem = { donos: new Map(), grupos: new Map(), empates: [] };
  let inicio = 1;
  for (const grupo of Map.groupBy(linhas, (l) => l.posicao).values()) {
    const primeira = inicio;
    inicio += grupo.length;
    if (primeira > vagas) break;
    const empatados = grupo.flatMap((l) => porId.get(l.clubeId) ?? []);
    const entre = empatados.map((c) => c.id).sort();
    const escolhidos = escolhas.find((e) => e.fase === fase && mesmosClubes(e.entre, entre))?.ordem ?? [];
    const restantes = (n: number) => empatados.filter((c) => !escolhidos.slice(0, n).includes(c.id));
    for (let n = 0; n < grupo.length && primeira + n <= vagas; n++) {
      // A última posição sai por exclusão, inclusive a de quem não está empatado com ninguém.
      const dono = n === grupo.length - 1 && restantes(n).length === 1 ? restantes(n)[0] : restantes(n).find((c) => c.id === escolhidos[n]);
      if (dono) ordem.donos.set(primeira + n, dono);
      if (grupo.length > 1) ordem.grupos.set(primeira + n, empatados);
    }
    if (grupo.length === 1) continue;
    const aPedir = Math.min(grupo.length - 1, vagas - primeira + 1, escolhidos.length + 1);
    ordem.empates.push({
      entre,
      criterio: grupo[0]?.criterioPendente ?? null,
      pedidas: Array.from({ length: aPedir }, (_, n) => ({ posicao: primeira + n, escolhido: escolhidos[n] ?? null, opcoes: restantes(n) })),
    });
  }
  return ordem;
}

const mesmosClubes = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((id) => b.includes(id));

function montarConfronto(fase: FaseMataMata, indice: number, { donos, grupos }: Ordem, { placares, jogosNaFinal }: MataMata, pontos: Regulamento['pontos']): ConfrontoMontado {
  const { nome, participantes, posicoes: [a, b] = [0, 0] } = fase.confrontos[indice]!;
  const numero = indice + 1;
  const [melhor = null, outro = null] = [donos.get(a), donos.get(b)];
  const comum = { numero, nome, participantes, mandoPendente: false, jogos: [], nosPenaltis: false, vencedor: null };
  if (!melhor || !outro) {
    // Empatados só entre si, os dois clubes já são conhecidos: falta o mando.
    const grupo = grupos.get(a);
    const [um, dois] = grupo?.length === 2 && grupo === grupos.get(b) ? grupo : [];
    return um && dois ? { ...comum, clubes: [um, dois], mandoPendente: true } : { ...comum, clubes: [melhor, outro] };
  }

  const formato = fase.jogosPorConfronto ?? jogosNaFinal;
  const jogo = (n: 1 | 2, mandante: Clube, visitante: Clube): JogoMontado => {
    const lugar: Lugar = { fase: fase.fase, confronto: numero, jogo: n, mandanteId: mandante.id, visitanteId: visitante.id };
    return { jogo: n, mandante, visitante, placar: placares.find((p) => mesmoLugar(p, lugar) && p.mandanteId === mandante.id && p.visitanteId === visitante.id) ?? { ...lugar, mandante: '', visitante: '', vencedorId: null } };
  };
  // A melhor campanha é mandante do jogo único ou decide em casa.
  const jogos = formato === null ? [] : formato === 1 ? [jogo(1, melhor, outro)] : [jogo(1, outro, melhor), jogo(2, melhor, outro)];
  const disputados = jogos.flatMap(resultadoDe);
  if (!jogos.length || disputados.length < jogos.length) return { ...comum, clubes: [melhor, outro], jogos };

  const vantagem = pontosDe(melhor.id, disputados, pontos) - pontosDe(outro.id, disputados, pontos);
  const noDesempate = [melhor, outro].find((c) => c.id === jogos.at(-1)?.placar.vencedorId) ?? null;
  return { ...comum, clubes: [melhor, outro], jogos, nosPenaltis: vantagem === 0, vencedor: vantagem > 0 ? melhor : vantagem < 0 ? outro : noDesempate };
}

const resultadoDe = ({ placar }: JogoMontado): Resultado[] =>
  completo(placar)
    ? [{ mandanteId: placar.mandanteId, visitanteId: placar.visitanteId, golsMandante: Number(placar.mandante), golsVisitante: Number(placar.visitante), cartoes: null }]
    : [];

/** O confronto se decide por pontos, e nunca pelo saldo de gols. */
const pontosDe = (clubeId: string, resultados: readonly Resultado[], { vitoria, empate, derrota }: Regulamento['pontos']) =>
  resultados.reduce((soma, { mandanteId, golsMandante, golsVisitante }) => {
    const diferenca = mandanteId === clubeId ? golsMandante - golsVisitante : golsVisitante - golsMandante;
    return soma + (diferenca > 0 ? vitoria : diferenca < 0 ? derrota : empate);
  }, 0);

const mesmoLugar = (a: Lugar, b: Lugar) => a.fase === b.fase && a.confronto === b.confronto && a.jogo === b.jogo;

/** Ocupa o lugar do jogo. Um placar guardado de outro confronto, que estava nele, é substituído. */
export function mudarPlacar(atual: MataMata, placar: PlacarDoMataMata): MataMata {
  const outros = atual.placares.filter((p) => !mesmoLugar(p, placar));
  return { ...atual, placares: comecado(placar) ? [...outros, placar] : outros };
}

/** Muda os gols de um jogo. Quem venceu nos pênaltis foi escolhido para o placar anterior, e sai de todos os jogos do confronto. */
export function mudarGols(atual: MataMata, placar: PlacarDoMataMata, { mandante, visitante }: Placar): MataMata {
  const clubes = [placar.mandanteId, placar.visitanteId];
  const doConfronto = (p: Lugar) => p.fase === placar.fase && p.confronto === placar.confronto && mesmosClubes([p.mandanteId, p.visitanteId], clubes);
  const placares = atual.placares.map((p) => (doConfronto(p) ? { ...p, vencedorId: null } : p));
  return mudarPlacar({ ...atual, placares }, { ...placar, mandante, visitante, vencedorId: null });
}

/** Escolhe o clube da posição `n` do grupo, a partir de 0, ou a deixa sem dono. As escolhas seguintes do grupo são apagadas. */
export function escolherOrdem(atual: MataMata, fase: string, entre: string[], n: number, clubeId: string | null): MataMata {
  const anteriores = atual.escolhas.find((e) => e.fase === fase && mesmosClubes(e.entre, entre))?.ordem.slice(0, n) ?? [];
  const ordem = clubeId === null ? anteriores : [...anteriores, clubeId];
  const outras = atual.escolhas.filter((e) => e.fase !== fase || !e.entre.some((id) => entre.includes(id)));
  return { ...atual, escolhas: ordem.length ? [...outras, { fase, entre, ordem }] : outras };
}

export const temMataMata = ({ placares, escolhas, jogosNaFinal }: MataMata) => placares.length > 0 || escolhas.length > 0 || jogosNaFinal !== null;

/** Descarta o que cita clubes, fases ou confrontos que não existem mais. Sem os confrontos da API, não há com o que comparar. */
export function doRegulamento(atual: MataMata, fases: readonly FaseMataMata[] | null, clubes: readonly Clube[]): MataMata {
  if (!fases) return atual;
  const confrontos = new Map(fases.map((f) => [f.fase, f.confrontos.length]));
  const existem = (...ids: string[]) => ids.every((id) => clubes.some((c) => c.id === id));
  return {
    ...atual,
    placares: atual.placares.filter((p) => p.confronto <= (confrontos.get(p.fase) ?? 0) && existem(p.mandanteId, p.visitanteId)),
    escolhas: atual.escolhas.filter((e) => confrontos.has(e.fase) && existem(...e.entre)),
  };
}

/** Só os placares completos, inclusive os que estão fora da conta; nulo se não há nada preenchido. */
export function mataMataParaSalvar(atual: MataMata): MataMataSalvo | null {
  const placares = atual.placares.filter(completo).map(({ mandante, visitante, ...p }) => ({ ...p, golsMandante: Number(mandante), golsVisitante: Number(visitante) }));
  const salvo = { placares, escolhas: [...atual.escolhas], jogosNaFinal: atual.jogosNaFinal };
  return placares.length || salvo.escolhas.length || salvo.jogosNaFinal ? salvo : null;
}

export const mataMataParaCampos = (salvo: MataMataSalvo | null): MataMata =>
  salvo
    ? { ...salvo, placares: salvo.placares.map(({ golsMandante, golsVisitante, ...p }) => ({ ...p, mandante: `${golsMandante}`, visitante: `${golsVisitante}` })) }
    : MATA_MATA_VAZIO;
