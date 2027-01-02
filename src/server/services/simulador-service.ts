import type { RodadaClassificacao } from '../../shared/types/classificacao.ts';
import type { FaseMataMata } from '../../shared/types/jogos.ts';
import type { Simulador } from '../../shared/types/simulador.ts';
import type { ClassificacaoRepository } from '../repositories/classificacao-repository.ts';
import type { JogoRegistrado, JogosRepository } from '../repositories/jogos-repository.ts';
import { resultadoOficial, type ClassificacaoService } from './classificacao-service.ts';
import { diaEmSaoPaulo, encerrado, pendente, porInicio, primeiraRodadaPendente, semResultado } from './jogos.ts';

export interface SimuladorService {
  consultar(): Simulador;
}

interface Dependencias {
  classificacao: ClassificacaoService;
  registros: Pick<ClassificacaoRepository, 'buscarRegulamento' | 'listarJogos'>;
  jogos: Pick<JogosRepository, 'listar' | 'listarMataMata'>;
  agora: () => Date;
}

/** Reúne o que o navegador precisa para simular a primeira fase e o mata-mata. Não grava nada. */
export function criarSimuladorService({ classificacao, registros, jogos, agora }: Dependencias): SimuladorService {
  return {
    consultar() {
      const { motivo, regulamento, clubes, rodadas, fontes } = classificacao.consultar();
      const comum = { regulamento, clubes, fontes: { jogos: fontes.jogos, regulamento: fontes.regulamento } };
      const fase = registros.buscarRegulamento()?.faseClassificacao;
      const todos = jogos.listar();
      const daFase = todos.filter((j) => j.fase === fase).sort((a, b) => a.rodada - b.rodada || porInicio(a, b));
      const rodadaAbertura = escolherAbertura(daFase);
      const mataMata = mataMataASimular(jogos.listarMataMata(), todos);
      if (fase === undefined || motivo || (rodadaAbertura === null && !mataMata)) {
        return {
          ...comum, motivo: motivo ?? 'sem-rodada', rodadaAbertura: null, rodadaDisputada: null, totalRodadas: 0, jogos: [], resultados: [], mataMata: null,
          jogosSemResultado: 0, publicada: null,
        };
      }
      return {
        ...comum,
        motivo: null,
        rodadaAbertura,
        rodadaDisputada: ultimaDisputada(daFase),
        totalRodadas: Math.max(...daFase.map((j) => j.rodada)),
        jogos: daFase.map(({ remarcada: _, ...jogo }) => jogo),
        resultados: registros.listarJogos(fase).flatMap((j) => resultadoOficial(j).map((r) => ({ ...r, rodada: j.rodada }))),
        mataMata,
        jogosSemResultado: semResultado(daFase, diaEmSaoPaulo(agora())).length,
        publicada: avisoDaPublicada(rodadas),
      };
    },
  };
}

/**
 * Com um jogo oficial do mata-mata, seria preciso saber quem venceu nos pênaltis, dado que a tabela de jogos não tem:
 * a partir daí, não há o que simular nessas fases.
 */
function mataMataASimular(fases: FaseMataMata[], jogos: JogoRegistrado[]): FaseMataMata[] | null {
  const nomes = new Set(fases.map((f) => f.fase));
  const semPosicoes = fases.some((f) => f.confrontos.some((c) => !c.posicoes));
  return !fases.length || semPosicoes || jogos.some((j) => nomes.has(j.fase)) ? null : fases;
}

/** A próxima rodada ou, se só restarem jogos adiados, a menor rodada entre eles; nula com tudo encerrado. */
function escolherAbertura(jogos: JogoRegistrado[]): number | null {
  const adiados = jogos.filter((j) => j.situacao === 'adiada').map((j) => j.rodada);
  return primeiraRodadaPendente(jogos) ?? (adiados.length ? Math.min(...adiados) : null);
}

/**
 * A última rodada com resultado antes da primeira que ainda será disputada. Um jogo antecipado não leva a conta
 * para uma rodada distante, e uma rodada inteira adiada não apaga as seguintes.
 */
function ultimaDisputada(jogos: JogoRegistrado[]): number | null {
  let ultima: number | null = null;
  for (const rodada of [...new Set(jogos.map((j) => j.rodada))].sort((a, b) => a - b)) {
    const daRodada = jogos.filter((j) => j.rodada === rodada);
    if (daRodada.some(encerrado)) ultima = rodada;
    else if (daRodada.some((j) => pendente(j) && !j.remarcada)) break;
  }
  return ultima;
}

function avisoDaPublicada(rodadas: RodadaClassificacao[]): Simulador['publicada'] {
  const ultima = rodadas.findLast((r) => r.tipo === 'publicada');
  if (!ultima?.rodada) return null;
  if (!ultima.comResultado) return { rodada: ultima.rodada, aviso: 'sem-resultados' };
  return ultima.divergencias.length ? { rodada: ultima.rodada, aviso: 'diverge' } : null;
}
