import type { LinhaRanking, Ranking } from '../../shared/types/ranking.ts';
import type { ProcedenciaRepository } from '../repositories/procedencia-repository.ts';
import type { RankingRepository } from '../repositories/ranking-repository.ts';
import { semCaminhos } from './origem.ts';

export interface RankingService {
  consultar(): Ranking;
}

type Repositorio = Pick<RankingRepository, 'listar' | 'listarSemPontuacao'>;

const porNome = (a: string, b: string) => a.localeCompare(b, 'pt-BR');

/** Posição ausente não é deduzida da pontuação: a fonte não diz se a lista está completa. */
function porPosicao(a: LinhaRanking, b: LinhaRanking): number {
  if (a.posicaoSp !== null && b.posicaoSp !== null) return a.posicaoSp - b.posicaoSp;
  if (a.posicaoSp !== null) return -1;
  if (b.posicaoSp !== null) return 1;
  return b.pontos - a.pontos || porNome(a.nome, b.nome);
}

export function criarRankingService(repositorio: Repositorio, procedencia: ProcedenciaRepository): RankingService {
  return {
    consultar() {
      const linhas = repositorio.listar().map((linha) => ({ ...linha, nome: linha.clube?.nome ?? linha.nome }));
      const fonte = procedencia.buscar('ranking-fpf');
      return {
        linhas: linhas.toSorted(porPosicao),
        semPontuacao: linhas.length ? repositorio.listarSemPontuacao().toSorted(porNome) : [],
        fonte: fonte ? { ...fonte, origem: semCaminhos(fonte.origem) } : null,
      };
    },
  };
}
