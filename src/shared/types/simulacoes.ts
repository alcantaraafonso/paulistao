import { z } from 'zod';

const gols = z.number().int().min(0).max(99);
const rodada = z.number().int().positive();

export const TAMANHO_DO_NOME = 60;

export const placarSalvoSchema = z.object({ jogoId: z.string(), golsMandante: gols, golsVisitante: gols });

/** O que o visitante envia ao salvar: só placares completos. */
export const dadosSimulacaoSchema = z.object({
  nome: z.string().trim().min(1).max(TAMANHO_DO_NOME),
  /** Rodada escolhida, em que a simulação reabre. */
  rodada,
  placares: z.array(placarSalvoSchema).min(1),
});

export const resumoSimulacaoSchema = z.object({
  id: z.string(),
  nome: z.string(),
  rodada,
  /** Quantidade de placares. */
  placares: z.number().int().nonnegative(),
  criadaEm: z.string(),
  atualizadaEm: z.string(),
});

export const listaSimulacoesSchema = z.array(resumoSimulacaoSchema);
export const simulacaoSchema = resumoSimulacaoSchema.extend({ placares: z.array(placarSalvoSchema) });

export type PlacarSalvo = z.infer<typeof placarSalvoSchema>;
export type DadosSimulacao = z.infer<typeof dadosSimulacaoSchema>;
export type ResumoSimulacao = z.infer<typeof resumoSimulacaoSchema>;
export type Simulacao = z.infer<typeof simulacaoSchema>;
