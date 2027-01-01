import type { Fonte } from '../../shared/types/comum.ts';
import type { FaseMataMata, Jogos } from '../../shared/types/jogos.ts';
import type { JogosRepository } from '../repositories/jogos-repository.ts';
import type { ProcedenciaRepository } from '../repositories/procedencia-repository.ts';
import { diaEmSaoPaulo, porInicio, proximosJogos, semResultado } from './jogos.ts';
import { semCaminhos } from './origem.ts';

export interface JogosService {
  consultar(): Jogos;
}

type Repositorio = Pick<JogosRepository, 'listar' | 'listarFases' | 'listarMataMata'>;

export function criarJogosService(repositorio: Repositorio, procedencia: ProcedenciaRepository, agora: () => Date): JogosService {
  const fonteDe = (conjunto: 'jogos' | 'regulamento'): Fonte => {
    const fonte = procedencia.buscar(conjunto);
    return fonte ? { ...fonte, origem: semCaminhos(fonte.origem) } : null;
  };

  return {
    consultar() {
      const todos = repositorio.listar();
      const hoje = diaEmSaoPaulo(agora());
      const comJogos = new Set(todos.map((j) => j.fase));
      return {
        // As fases do regulamento vêm primeiro; uma fase fora dele não some da lista.
        fases: [...new Set([...repositorio.listarFases(), ...comJogos])].filter((f) => comJogos.has(f)),
        jogos: todos.toSorted(porInicio).map(({ remarcada: _, ...jogo }) => jogo),
        proximos: proximosJogos(todos, hoje).map((j) => j.id),
        jogosSemResultado: semResultado(todos, hoje).length,
        fonte: fonteDe('jogos'),
        mataMata: {
          fases: repositorio.listarMataMata().filter((f) => !completa(f, todos.filter((j) => j.fase === f.fase).length)),
          fonte: fonteDe('regulamento'),
        },
      };
    },
  };
}

/** Sem o formato definido, não dá para saber se faltam jogos: a fase continua em aberto. */
const completa = ({ jogosPorConfronto, confrontos }: FaseMataMata, jogos: number) =>
  jogosPorConfronto !== null && jogos >= confrontos.length * jogosPorConfronto;
