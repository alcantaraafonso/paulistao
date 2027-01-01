import { z } from 'zod';
import { classificacaoSchema, resultadoSchema } from './classificacao.ts';
import { jogoSchema } from './comum.ts';

const contagem = z.number().int().nonnegative();
const rodada = z.number().int().positive();
const { regulamento, clubes, motivo, fontes } = classificacaoSchema.shape;

export const simuladorSchema = z.object({
  /** Por que não há o que simular. */
  motivo: z.enum([...motivo.unwrap().options, 'sem-rodada']).nullable(),
  rodada: rodada.nullable(),
  /** Última rodada cujos resultados contam. Passa da simulada quando só restam jogos remarcados. */
  ateRodada: rodada.nullable(),
  regulamento,
  clubes,
  /** Jogos da rodada a simular, por data, horário e mandante. */
  jogos: z.array(jogoSchema),
  /** Jogos da rodada já encerrados ou adiados. */
  fora: z.array(jogoSchema),
  /** Resultados oficiais da primeira fase até `ateRodada`. */
  resultados: z.array(resultadoSchema),
  /** Jogos não encerrados até `ateRodada`, sem contar os da rodada simulada. */
  outrosSemResultado: contagem,
  /** Jogos já encerrados depois de `ateRodada`. */
  encerradosDepois: contagem,
  /** Jogos da primeira fase com data passada e sem resultado. */
  jogosSemResultado: contagem,
  /** Aviso sobre a tabela publicada mais recente; nulo se ela não existe ou coincide com o cálculo. */
  publicada: z.object({ rodada, aviso: z.enum(['diverge', 'sem-resultados']) }).nullable(),
  fontes: fontes.pick({ jogos: true, regulamento: true }),
});

export type Simulador = z.infer<typeof simuladorSchema>;
