import { z } from 'zod';
import { clubeSchema, fonteSchema } from './comum.ts';

const contagem = z.number().int().nonnegative().nullable();

const jogadorSchema = z.object({
  id: z.string(),
  nome: z.string(),
  /** Como na fonte, sem padronizar a grafia. */
  posicao: z.string().nullable(),
  numero: contagem,
  /** Nula quando a data de nascimento não é conhecida. */
  idade: contagem,
  /** Gols e participações no Paulistão. */
  gols: contagem,
  participacoes: contagem,
});

const integranteSchema = z.object({ nome: z.string(), funcao: z.string() });

export const clubesSchema = z.object({
  /** Participantes do Paulistão 2027, em ordem alfabética. */
  clubes: z.array(clubeSchema.extend({ cidade: z.string().nullable() })),
  fonte: fonteSchema,
});

export const paginaClubeSchema = z.object({
  clube: clubeSchema.extend({
    nomeOficial: z.string().nullable(),
    cidade: z.string().nullable(),
    fundacao: z.string().nullable(),
    site: z.string().nullable(),
  }),
  jogadores: z.array(jogadorSchema),
  /** Na ordem da fonte. */
  comissao: z.array(integranteSchema),
  fontes: z.object({ clubes: fonteSchema, jogadores: fonteSchema, comissao: fonteSchema }),
});

export type Clubes = z.infer<typeof clubesSchema>;
export type PaginaClube = z.infer<typeof paginaClubeSchema>;
export type InformacoesClube = PaginaClube['clube'];
export type Jogador = z.infer<typeof jogadorSchema>;
export type Integrante = z.infer<typeof integranteSchema>;
