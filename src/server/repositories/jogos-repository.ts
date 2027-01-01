import { count, eq } from 'drizzle-orm';
import { alias } from 'drizzle-orm/sqlite-core';
import type { Jogo } from '../../shared/types/comum.ts';
import type { FaseMataMata } from '../../shared/types/jogos.ts';
import type { Banco } from '../db/conexao.ts';
import { clube, estadio, jogo, regulamento } from '../db/schema.ts';

export type JogoRegistrado = Jogo & { remarcada: boolean };

export interface JogosRepository {
  listar(): JogoRegistrado[];
  contarClubes(): number;
  /** Fases do campeonato, na ordem do regulamento. */
  listarFases(): string[];
  /** Confrontos e regras do mata-mata, na ordem do regulamento. */
  listarMataMata(): FaseMataMata[];
}

const mandante = alias(clube, 'mandante');
const visitante = alias(clube, 'visitante');
const colunasDoClube = (t: typeof mandante | typeof visitante) => ({ id: t.id, nome: t.nome, sigla: t.sigla, escudo: t.escudo });

export function criarJogosRepository(banco: Banco): JogosRepository {
  return {
    listar: () =>
      banco
        .select({
          id: jogo.id,
          fase: jogo.fase,
          rodada: jogo.rodada,
          data: jogo.data,
          inicioUtc: jogo.inicioUtc,
          situacao: jogo.situacao,
          remarcada: jogo.remarcada,
          mandante: colunasDoClube(mandante),
          visitante: colunasDoClube(visitante),
          golsMandante: jogo.golsMandante,
          golsVisitante: jogo.golsVisitante,
          estadio: estadio.nome,
        })
        .from(jogo)
        .innerJoin(mandante, eq(jogo.mandanteId, mandante.id))
        .innerJoin(visitante, eq(jogo.visitanteId, visitante.id))
        .leftJoin(estadio, eq(jogo.estadioId, estadio.id))
        .all(),
    contarClubes: () => banco.select({ n: count() }).from(clube).get()?.n ?? 0,
    listarFases: () => banco.select({ fases: regulamento.fases }).from(regulamento).get()?.fases ?? [],
    listarMataMata: () => banco.select({ mataMata: regulamento.mataMata }).from(regulamento).get()?.mataMata ?? [],
  };
}
