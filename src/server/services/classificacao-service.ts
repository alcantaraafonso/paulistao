import { classificar } from '../../shared/classificacao/classificar.ts';
import {
  CAMPOS_COMPARADOS, type Classificacao, type Divergencia, type LinhaClassificacao, type Regulamento, type Resultado, type RodadaClassificacao,
} from '../../shared/types/classificacao.ts';
import type { Clube, Fonte } from '../../shared/types/comum.ts';
import type { ClassificacaoRepository, JogoDaFase, LinhaPublicada } from '../repositories/classificacao-repository.ts';
import type { ProcedenciaRepository } from '../repositories/procedencia-repository.ts';
import { semCaminhos } from './origem.ts';

export interface ClassificacaoService {
  consultar(): Classificacao;
}

export function criarClassificacaoService(repositorio: ClassificacaoRepository, procedencia: ProcedenciaRepository): ClassificacaoService {
  const fonte = (conjunto: Parameters<ProcedenciaRepository['buscar']>[0]): Fonte => {
    const f = procedencia.buscar(conjunto);
    return f ? { ...f, origem: semCaminhos(f.origem) } : null;
  };

  return {
    consultar() {
      const clubes = repositorio.listarClubes();
      const registro = repositorio.buscarRegulamento();
      const jogos = registro ? repositorio.listarJogos(registro.faseClassificacao) : [];
      const motivo = !registro ? 'sem-regulamento' : !clubes.length ? 'sem-clubes' : !jogos.length ? 'sem-jogos' : null;
      const rodadas = registro && !motivo ? montarRodadas(clubes, registro, jogos, repositorio.listarPublicadas()) : [];
      return {
        motivo,
        regulamento: registro
          ? { versao: registro.versao, pontos: registro.pontos, criteriosDesempate: registro.criteriosDesempate, zonas: registro.zonas }
          : null,
        rodadaInicial: escolherRodadaInicial(rodadas.flatMap((r) => r.rodada ?? [])),
        clubes,
        rodadas,
        fontes: { jogos: fonte('jogos'), regulamento: fonte('regulamento'), classificacaoPublicada: fonte('classificacao-publicada') },
      };
    },
  };
}

const encerrado = (j: JogoDaFase) => j.situacao === 'encerrada';

/** Uma classificação por rodada com resultado ou tabela publicada; antes da estreia, só a tabela zerada. */
function montarRodadas(clubes: Clube[], regulamento: Regulamento, jogos: JogoDaFase[], publicadas: LinhaPublicada[]): RodadaClassificacao[] {
  const comResultado = new Set(jogos.filter(encerrado).map((j) => j.rodada));
  const porRodada = Map.groupBy(publicadas, (l) => l.rodada);
  const disponiveis = [...new Set([...comResultado, ...porRodada.keys()])].sort((a, b) => a - b);
  if (!disponiveis.length) {
    return [{ rodada: null, tipo: 'calculada', jogosPendentes: jogos.length, comResultado: false, linhas: classificar(clubes, [], regulamento), divergencias: [] }];
  }
  return disponiveis.map((rodada) => {
    const ate = jogos.filter((j) => j.rodada <= rodada);
    const calculadas = classificar(clubes, ate.flatMap(resultadoOficial), regulamento);
    const publicada = porRodada.get(rodada);
    const linhas = publicada ? comFaixas(publicada, clubes) : calculadas;
    return {
      rodada,
      tipo: publicada ? 'publicada' : 'calculada',
      jogosPendentes: ate.filter((j) => !encerrado(j)).length,
      comResultado: comResultado.has(rodada),
      linhas,
      divergencias: publicada && comResultado.has(rodada) ? comparar(linhas, calculadas) : [],
    };
  });
}

/** O resultado de um jogo encerrado; vazio para os demais. */
export function resultadoOficial(j: JogoDaFase): Resultado[] {
  if (!encerrado(j) || j.golsMandante === null || j.golsVisitante === null) return [];
  return [{ mandanteId: j.mandanteId, visitanteId: j.visitanteId, golsMandante: j.golsMandante, golsVisitante: j.golsVisitante, cartoes: j.cartoes }];
}

/** Clubes publicados na mesma posição ocupam a faixa que ela abrange, em ordem alfabética. */
function comFaixas(publicada: LinhaPublicada[], clubes: Clube[]): LinhaClassificacao[] {
  const nomes = new Map(clubes.map((c) => [c.id, c.nome]));
  const nome = (l: LinhaPublicada) => nomes.get(l.clubeId) ?? l.clubeId;
  const ordenada = publicada.toSorted((a, b) => a.posicao - b.posicao || nome(a).localeCompare(nome(b), 'pt-BR'));
  return ordenada.map(({ rodada: _, ...linha }) => ({
    ...linha,
    posicaoFim: linha.posicao + publicada.filter((l) => l.posicao === linha.posicao).length - 1,
    criterioPendente: null,
  }));
}

function comparar(publicadas: LinhaClassificacao[], calculadas: LinhaClassificacao[]): Divergencia[] {
  return publicadas.flatMap((publicada) => {
    const calculada = calculadas.find((l) => l.clubeId === publicada.clubeId);
    if (!calculada) return [];
    return CAMPOS_COMPARADOS.filter((campo) =>
      campo === 'posicao'
        ? publicada.posicao < calculada.posicao || publicada.posicao > calculada.posicaoFim
        : publicada[campo] !== calculada[campo],
    ).map((campo) => ({ clubeId: publicada.clubeId, campo, publicada: publicada[campo], calculada: calculada[campo] }));
  });
}

/** A última rodada da sequência iniciada na 1: um jogo antecipado não faz a página abrir em uma rodada distante. */
function escolherRodadaInicial(disponiveis: number[]): number | null {
  const emSequencia = disponiveis.filter((rodada, i) => rodada === i + 1);
  return emSequencia.at(-1) ?? disponiveis.at(-1) ?? null;
}
