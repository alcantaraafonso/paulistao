import type { Jogos } from '../../shared/types/jogos.ts';
import type { JogosRepository } from '../repositories/jogos-repository.ts';
import type { ProcedenciaRepository } from '../repositories/procedencia-repository.ts';
import { diaEmSaoPaulo, porInicio, proximosJogos, semResultado } from './jogos.ts';
import { semCaminhos } from './origem.ts';

export interface JogosService {
  consultar(): Jogos;
}

export function criarJogosService(repositorio: JogosRepository, procedencia: ProcedenciaRepository, agora: () => Date): JogosService {
  return {
    consultar() {
      const todos = repositorio.listar();
      const hoje = diaEmSaoPaulo(agora());
      const fonte = procedencia.buscar('jogos');
      const comJogos = new Set(todos.map((j) => j.fase));
      return {
        // As fases do regulamento vêm primeiro; uma fase fora dele não some da lista.
        fases: [...new Set([...repositorio.listarFases(), ...comJogos])].filter((f) => comJogos.has(f)),
        jogos: todos.toSorted(porInicio).map(({ remarcada: _, ...jogo }) => jogo),
        proximos: proximosJogos(todos, hoje).map((j) => j.id),
        jogosSemResultado: semResultado(todos, hoje).length,
        fonte: fonte ? { ...fonte, origem: semCaminhos(fonte.origem) } : null,
      };
    },
  };
}
