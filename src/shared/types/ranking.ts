import { z } from 'zod';
import { clubeSchema, fonteSchema } from './comum.ts';

const posicao = z.number().int().positive().nullable();

export const rankingSchema = z.object({
  /** Por posição entre os paulistas; os clubes sem posição ficam no fim, por pontos e nome. */
  linhas: z.array(
    z.object({
      nome: z.string(),
      /** Nulo para quem não disputa o Paulistão 2027. */
      clube: clubeSchema.nullable(),
      posicaoSp: posicao,
      posicaoBr: posicao,
      pontos: z.number().int().nonnegative(),
      /** Posições ganhas (positivo) ou perdidas (negativo) no ranking nacional em relação a 2026. */
      variacao: z.number().int().nullable(),
    }),
  ),
  /** Participantes do Paulistão 2027 que não constam no ranking. Vazia se ele não foi carregado. */
  semPontuacao: z.array(z.string()),
  fonte: fonteSchema,
});

export type Ranking = z.infer<typeof rankingSchema>;
export type LinhaRanking = Ranking['linhas'][number];
