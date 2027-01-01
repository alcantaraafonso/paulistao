import type { RodadaClassificacao } from '../../shared/types/classificacao.ts';
import type { Simulador } from '../../shared/types/simulador.ts';
import type { ClassificacaoRepository } from '../repositories/classificacao-repository.ts';
import type { JogosRepository } from '../repositories/jogos-repository.ts';
import { resultadoOficial, type ClassificacaoService } from './classificacao-service.ts';
import { diaEmSaoPaulo, encerrado, pendente, porInicio, primeiraRodadaPendente, semResultado } from './jogos.ts';

export interface SimuladorService {
  consultar(): Simulador;
}

interface Dependencias {
  classificacao: ClassificacaoService;
  registros: Pick<ClassificacaoRepository, 'buscarRegulamento' | 'listarJogos'>;
  jogos: Pick<JogosRepository, 'listar'>;
  agora: () => Date;
}

/** Reúne o que o navegador precisa para simular a próxima rodada. Não grava nada. */
export function criarSimuladorService({ classificacao, registros, jogos, agora }: Dependencias): SimuladorService {
  return {
    consultar() {
      const { motivo, regulamento, clubes, rodadaInicial, rodadas, fontes } = classificacao.consultar();
      const comum = { regulamento, clubes, fontes: { jogos: fontes.jogos, regulamento: fontes.regulamento } };
      const fase = registros.buscarRegulamento()?.faseClassificacao;
      const daFase = jogos.listar().filter((j) => j.fase === fase).sort(porInicio);
      const rodada = primeiraRodadaPendente(daFase);
      if (fase === undefined || motivo || rodada === null) {
        return {
          ...comum, motivo: motivo ?? 'sem-rodada', rodada: null, ateRodada: null, jogos: [], fora: [], resultados: [],
          outrosSemResultado: 0, encerradosDepois: 0, jogosSemResultado: 0, publicada: null,
        };
      }
      // Com só jogos remarcados a realizar, a rodada simulada pode ser antiga: as já disputadas continuam contando.
      const ateRodada = Math.max(rodada, rodadaInicial ?? rodada);
      const daRodada = daFase.filter((j) => j.rodada === rodada).map(({ remarcada: _, ...jogo }) => jogo);
      return {
        ...comum,
        motivo: null,
        rodada,
        ateRodada,
        jogos: daRodada.filter(pendente),
        fora: daRodada.filter((j) => !pendente(j)),
        resultados: registros.listarJogos(fase).filter((j) => j.rodada <= ateRodada).flatMap(resultadoOficial),
        outrosSemResultado: daFase.filter((j) => j.rodada <= ateRodada && j.rodada !== rodada && !encerrado(j)).length,
        encerradosDepois: daFase.filter((j) => j.rodada > ateRodada && encerrado(j)).length,
        jogosSemResultado: semResultado(daFase, diaEmSaoPaulo(agora())).length,
        publicada: avisoDaPublicada(rodadas),
      };
    },
  };
}

function avisoDaPublicada(rodadas: RodadaClassificacao[]): Simulador['publicada'] {
  const ultima = rodadas.findLast((r) => r.tipo === 'publicada');
  if (!ultima?.rodada) return null;
  if (!ultima.comResultado) return { rodada: ultima.rodada, aviso: 'sem-resultados' };
  return ultima.divergencias.length ? { rodada: ultima.rodada, aviso: 'diverge' } : null;
}
