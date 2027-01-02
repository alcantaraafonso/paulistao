import { z } from 'zod';
import { classificacaoSchema, resultadoSchema } from './classificacao.ts';
import { jogoSchema } from './comum.ts';
import { faseMataMataSchema } from './jogos.ts';

const contagem = z.number().int().nonnegative();
const rodada = z.number().int().positive();
const { regulamento, clubes, motivo, fontes } = classificacaoSchema.shape;

export const simuladorSchema = z.object({
  /** Por que não há o que simular. */
  motivo: z.enum([...motivo.unwrap().options, 'sem-rodada']).nullable(),
  /** Rodada em que o simulador abre. Nula, sem motivo, quando só resta o mata-mata a simular. */
  rodadaAbertura: rodada.nullable(),
  /** Última rodada disputada; nula antes dela. Um jogo antecipado isolado não torna a sua rodada disputada. */
  rodadaDisputada: rodada.nullable(),
  totalRodadas: contagem,
  regulamento,
  clubes,
  /** Todos os jogos da primeira fase, por rodada, data, horário e mandante. */
  jogos: z.array(jogoSchema),
  /** Todos os resultados oficiais da primeira fase. */
  resultados: z.array(resultadoSchema.extend({ rodada })),
  /** Confrontos a simular, na ordem do regulamento; nulo se ele não os traz ou se o mata-mata já tem jogos na tabela. */
  mataMata: z.array(faseMataMataSchema).nullable(),
  /** Jogos da primeira fase com data passada e sem resultado. */
  jogosSemResultado: contagem,
  /** Aviso sobre a tabela publicada mais recente; nulo se ela não existe ou coincide com o cálculo. */
  publicada: z.object({ rodada, aviso: z.enum(['diverge', 'sem-resultados']) }).nullable(),
  fontes: fontes.pick({ jogos: true, regulamento: true }),
});

export type Simulador = z.infer<typeof simuladorSchema>;
