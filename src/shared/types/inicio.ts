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

export type Clube = z.infer<typeof clubeSchema>;
export type Jogo = z.infer<typeof jogoSchema>;
export type Inicio = z.infer<typeof inicioSchema>;
export type Resumo = NonNullable<Inicio['resumo']>;
