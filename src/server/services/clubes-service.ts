import type { Clubes, PaginaClube } from '../../shared/types/clubes.ts';
import type { Fonte } from '../../shared/types/comum.ts';
import type { ClubesRepository } from '../repositories/clubes-repository.ts';
import type { ProcedenciaRepository } from '../repositories/procedencia-repository.ts';
import { diaEmSaoPaulo, porNome } from './jogos.ts';
import { semCaminhos } from './origem.ts';

export interface ClubesService {
  listar(): Clubes;
  /** Indefinido se o clube não disputa o campeonato ou não existe. */
  buscar(id: string): PaginaClube | undefined;
}

export function criarClubesService(repositorio: ClubesRepository, procedencia: ProcedenciaRepository, agora: () => Date): ClubesService {
  const fonteDe = (conjunto: 'clubes' | 'jogadores' | 'comissao'): Fonte => {
    const fonte = procedencia.buscar(conjunto);
    return fonte ? { ...fonte, origem: semCaminhos(fonte.origem) } : null;
  };

  return {
    listar: () => ({
      clubes: repositorio
        .listar()
        .map(({ id, nome, sigla, escudo, cidade }) => ({ id, nome, sigla, escudo, cidade }))
        .sort((a, b) => porNome(a.nome, b.nome)),
      fonte: fonteDe('clubes'),
    }),
    buscar(id) {
      const clube = repositorio.buscar(id);
      if (!clube) return undefined;
      const hoje = diaEmSaoPaulo(agora());
      return {
        clube,
        jogadores: repositorio.listarJogadores(id).map(({ dataNascimento, ...jogador }) => ({
          ...jogador,
          idade: dataNascimento === null ? null : calcularIdade(dataNascimento, hoje),
        })),
        comissao: repositorio.listarComissao(id),
        fontes: { clubes: fonteDe('clubes'), jogadores: fonteDe('jogadores'), comissao: fonteDe('comissao') },
      };
    },
  };
}

/** Anos completos entre dois dias no formato AAAA-MM-DD. */
function calcularIdade(nascimento: string, hoje: string): number {
  const anos = Number(hoje.slice(0, 4)) - Number(nascimento.slice(0, 4));
  return hoje.slice(5) < nascimento.slice(5) ? anos - 1 : anos;
}
