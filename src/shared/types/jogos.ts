import { z } from 'zod';
import { fonteSchema, jogoSchema } from './comum.ts';

export const faseMataMataSchema = z.object({
  fase: z.string(),
  /** Nulo enquanto a FPF não definir o formato. */
  jogosPorConfronto: z.number().int().positive().nullable(),
  confrontos: z.array(z.object({ nome: z.string().nullable(), participantes: z.tuple([z.string(), z.string()]) })),
  /** Regras da fase, em texto, só para exibição. */
  regras: z.array(z.string()),
});

export const jogosSchema = z.object({
  /** Fases com jogos, na ordem do regulamento. */
  fases: z.array(z.string()),
  /** Todas as partidas, por data, horário e mandante. */
  jogos: z.array(jogoSchema),
  /** Ids dos jogos a realizar de hoje em diante, ou sem data. */
  proximos: z.array(z.string()),
  /** Quantos jogos já passaram e continuam sem resultado. */
  jogosSemResultado: z.number().int().nonnegative(),
  fonte: fonteSchema,
  /** Fases do mata-mata que ainda não têm todos os jogos na tabela, na ordem do regulamento. */
  mataMata: z.object({ fases: z.array(faseMataMataSchema), fonte: fonteSchema }),
});

export type FaseMataMata = z.infer<typeof faseMataMataSchema>;
export type Jogos = z.infer<typeof jogosSchema>;
