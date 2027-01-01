import type { Inicio, Resumo } from '../../shared/types/inicio.ts';
import type { JogoRegistrado, JogosRepository } from '../repositories/jogos-repository.ts';
import type { ProcedenciaRepository } from '../repositories/procedencia-repository.ts';
import type { RankingRepository } from '../repositories/ranking-repository.ts';
import { diaEmSaoPaulo, doMaisRecente, encerrado, pendente, porNome, proximosJogos, semResultado } from './jogos.ts';
import { semCaminhos } from './origem.ts';

const MAXIMO_DE_JOGOS = 8;

export interface InicioService {
  consultar(): Inicio;
}

interface Dependencias {
  jogos: Pick<JogosRepository, 'listar' | 'listarFases' | 'contarClubes'>;
  ranking: Pick<RankingRepository, 'buscarPontuacao'>;
  procedencia: ProcedenciaRepository;
  clubesDestaque: readonly string[];
  agora: () => Date;
}

export function criarInicioService({ jogos, ranking, procedencia, clubesDestaque, agora }: Dependencias): InicioService {
  function montarJogos(todos: JogoRegistrado[], hoje: string): Inicio['jogos'] {
    const proximos = proximosJogos(todos, hoje);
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
        jogosSemResultado: semResultado(todos, hoje).length,
        jogos: montarJogos(todos, hoje),
        ranking: montarRanking(),
      };
    },
  };
}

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
