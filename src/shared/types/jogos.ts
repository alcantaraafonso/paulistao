import { z } from 'zod';
import { fonteSchema, jogoSchema } from './comum.ts';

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
});

export type Jogos = z.infer<typeof jogosSchema>;
