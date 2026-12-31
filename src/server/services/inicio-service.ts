import type { Inicio, Jogo, Resumo } from '../../shared/types/inicio.ts';
import type { JogoRegistrado, JogosRepository } from '../repositories/jogos-repository.ts';
import type { ProcedenciaRepository } from '../repositories/procedencia-repository.ts';
import type { RankingRepository } from '../repositories/ranking-repository.ts';

const MAXIMO_DE_JOGOS = 8;

export interface InicioService {
  consultar(): Inicio;
}

interface Dependencias {
  jogos: JogosRepository;
  ranking: RankingRepository;
  procedencia: ProcedenciaRepository;
  clubesDestaque: readonly string[];
  agora: () => Date;
}

export function criarInicioService({ jogos, ranking, procedencia, clubesDestaque, agora }: Dependencias): InicioService {
  function montarJogos(todos: JogoRegistrado[], hoje: string): Inicio['jogos'] {
    const proximos = todos.filter((j) => pendente(j) && !jaPassou(j, hoje)).sort(porInicio);
    const escolhidos = proximos.length ? proximos : todos.filter(encerrado).sort(doMaisRecente);
    const fonte = procedencia.buscar('jogos');
    return {
      tipo: proximos.length ? 'proximos' : 'ultimos',
      itens: escolhidos.slice(0, MAXIMO_DE_JOGOS).map(({ remarcada: _, ...jogo }) => jogo),
      origem: semCaminhos(fonte?.origem),
      coletadoEm: fonte?.coletadoEm ?? null,
    };
  }

  function montarRanking(): Inicio['ranking'] {
    const pontuacoes = ranking.buscarPontuacao(clubesDestaque);
    const fonte = procedencia.buscar('ranking-fpf');
    return {
      itens: pontuacoes
        .flatMap(({ clube, pontos }) => (pontos === null ? [] : [{ clube, pontos }]))
        .sort((a, b) => b.pontos - a.pontos || porNome(a.clube.nome, b.clube.nome)),
      semPontuacao: pontuacoes.filter((p) => p.pontos === null).map((p) => p.clube.nome).sort(porNome),
      origem: semCaminhos(fonte?.origem),
      dataReferencia: fonte?.dataReferencia ?? null,
    };
  }

  return {
    consultar() {
      const todos = jogos.listar();
      const hoje = diaEmSaoPaulo(agora());
      return {
        resumo: resumir(todos, jogos.listarFases(), jogos.contarClubes()),
        jogosSemResultado: todos.filter((j) => pendente(j) && jaPassou(j, hoje)).length,
        jogos: montarJogos(todos, hoje),
        ranking: montarRanking(),
      };
    },
  };
}

const pendente = (j: Jogo) => j.situacao === 'agendada' || j.situacao === 'em_andamento';
const encerrado = (j: Jogo) => j.situacao === 'encerrada';
const jaPassou = (j: Jogo, hoje: string) => j.data !== null && j.data < hoje;

/** Dia no formato AAAA-MM-DD, o mesmo da coluna `data` dos jogos. */
const diaEmSaoPaulo = (instante: Date) => instante.toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });

const porNome = (a: string, b: string) => a.localeCompare(b, 'pt-BR');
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
const porInicio = ordenarPorInicio(1);
const doMaisRecente = ordenarPorInicio(-1);

function resumir(jogos: JogoRegistrado[], fases: string[], clubes: number): Resumo | null {
  const atual = rodadaAtual(jogos, fases);
  if (!atual) return null;
  const encerrados = jogos.filter(encerrado);
  return {
    ...atual,
    jogosEncerrados: encerrados.length,
    totalJogos: jogos.length,
    gols: encerrados.reduce((soma, j) => soma + (j.golsMandante ?? 0) + (j.golsVisitante ?? 0), 0),
    clubes,
    adiados: jogos.filter((j) => j.situacao === 'adiada').length,
  };
}

/** A primeira rodada com jogos a realizar; se não houver, a última da tabela. */
function rodadaAtual(jogos: JogoRegistrado[], fases: string[]): Pick<Resumo, 'fase' | 'rodada'> | null {
  let ultima: Pick<Resumo, 'fase' | 'rodada'> | null = null;
  for (const fase of new Set([...fases, ...jogos.map((j) => j.fase)])) {
    const daFase = jogos.filter((j) => j.fase === fase);
    if (!daFase.length) continue;
    const abertos = daFase.filter(pendente);
    // Um jogo remarcado não faz uma rodada antiga voltar a ser a atual.
    const regulares = abertos.filter((j) => !j.remarcada);
    const considerados = regulares.length ? regulares : abertos;
    if (considerados.length) return { fase, rodada: Math.min(...considerados.map((j) => j.rodada)) };
    ultima = { fase, rodada: Math.max(...daFase.map((j) => j.rodada)) };
  }
  return ultima;
}

/** A origem gravada cita os arquivos do projeto, que não interessam ao visitante. */
const semCaminhos = (origem: string | null | undefined) => origem?.replace(/,? conforme fontes\/[^\s;,]+/g, '') ?? null;
