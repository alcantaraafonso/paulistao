import { z } from 'zod';

export const statusSchema = z.object({
  situacao: z.literal('ok'),
  totais: z.object({
    clubes: z.number().int().nonnegative(),
    jogadores: z.number().int().nonnegative(),
    jogos: z.number().int().nonnegative(),
    rodadas: z.number().int().nonnegative(),
    clubesNoRanking: z.number().int().nonnegative(),
  }),
});

export type Status = z.infer<typeof statusSchema>;
export type Totais = Status['totais'];
