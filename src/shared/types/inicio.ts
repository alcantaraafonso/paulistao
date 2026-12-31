import { z } from 'zod';
import { clubeSchema, jogoSchema } from './comum.ts';

const inteiro = z.number().int().nonnegative();

export const inicioSchema = z.object({
  /** Nulo quando não há jogos carregados. */
  resumo: z
    .object({
      fase: z.string(),
      rodada: z.number().int().positive(),
      jogosEncerrados: inteiro,
      totalJogos: inteiro,
      gols: inteiro,
      clubes: inteiro,
      adiados: inteiro,
    })
    .nullable(),
  /** Jogos cujo dia já passou e que continuam sem resultado. */
  jogosSemResultado: inteiro,
  jogos: z.object({
    tipo: z.enum(['proximos', 'ultimos']),
    itens: z.array(jogoSchema),
    origem: z.string().nullable(),
    coletadoEm: z.string().nullable(),
  }),
  ranking: z.object({
    itens: z.array(z.object({ clube: clubeSchema, pontos: inteiro })),
    semPontuacao: z.array(z.string()),
    origem: z.string().nullable(),
    dataReferencia: z.string().nullable(),
  }),
});

export type Inicio = z.infer<typeof inicioSchema>;
export type Resumo = NonNullable<Inicio['resumo']>;
