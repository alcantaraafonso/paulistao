import { z } from 'zod';

const inteiro = z.number().int().nonnegative();

export const clubeSchema = z.object({
  id: z.string(),
  nome: z.string(),
  sigla: z.string().nullable(),
  escudo: z.string().nullable(),
});

export const jogoSchema = z.object({
  id: z.string(),
  fase: z.string(),
  rodada: z.number().int().positive(),
  /** Dia do jogo em São Paulo (AAAA-MM-DD). */
  data: z.string().nullable(),
  /** Início em UTC; nulo quando o horário não foi definido. */
  inicioUtc: z.string().nullable(),
  situacao: z.enum(['agendada', 'em_andamento', 'encerrada', 'adiada']),
  mandante: clubeSchema,
  visitante: clubeSchema,
  golsMandante: inteiro.nullable(),
  golsVisitante: inteiro.nullable(),
  estadio: z.string().nullable(),
});

/** Origem e datas de um conjunto de dados; nula se ele não foi carregado. */
export const fonteSchema = z.object({ origem: z.string().nullable(), coletadoEm: z.string().nullable(), dataReferencia: z.string().nullable() }).nullable();

export type Clube = z.infer<typeof clubeSchema>;
export type Jogo = z.infer<typeof jogoSchema>;
export type Fonte = z.infer<typeof fonteSchema>;
