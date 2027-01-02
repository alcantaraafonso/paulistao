import { z } from 'zod';
import { jogosPorConfrontoSchema } from './jogos.ts';

const gols = z.number().int().min(0).max(99);
const rodada = z.number().int().positive();

export const TAMANHO_DO_NOME = 60;

export const placarSalvoSchema = z.object({ jogoId: z.string(), golsMandante: gols, golsVisitante: gols });

/** Um jogo do mata-mata. Só vale para os clubes e o mando informados: ao mudar o confronto, ele fica guardado, fora da conta. */
export const placarMataMataSchema = z.object({
  fase: z.string(),
  /** Ordem do confronto na fase do regulamento, a partir de 1. */
  confronto: z.number().int().positive(),
  /** 1 no jogo único e na ida; 2 na volta. */
  jogo: jogosPorConfrontoSchema,
  mandanteId: z.string(),
  visitanteId: z.string(),
  golsMandante: gols,
  golsVisitante: gols,
  /** Quem venceu nos pênaltis, no último jogo do confronto. */
  vencedorId: z.string().nullable(),
});

/** Ordem que o visitante escolheu para clubes empatados. Vale enquanto o grupo empatado na fase for exatamente `entre`. */
export const escolhaSchema = z.object({
  fase: z.string(),
  entre: z.array(z.string()).min(2),
  /** Os já escolhidos, do primeiro em diante. */
  ordem: z.array(z.string()).min(1),
});

export const mataMataSalvoSchema = z.object({
  placares: z.array(placarMataMataSchema),
  escolhas: z.array(escolhaSchema),
  /** Formato escolhido pelo visitante; só é usado enquanto o regulamento não define o da fase. */
  jogosNaFinal: jogosPorConfrontoSchema.nullable(),
});

/** O que o visitante envia ao salvar: só placares completos, e ao menos um, das rodadas ou do mata-mata. */
export const dadosSimulacaoSchema = z.object({
  nome: z.string().trim().min(1).max(TAMANHO_DO_NOME),
  /** Rodada escolhida, em que a simulação reabre. */
  rodada,
  placares: z.array(placarSalvoSchema),
  /** Ausente mantém o que está gravado, para uma página aberta antes de o campo existir; nulo apaga. */
  mataMata: mataMataSalvoSchema.nullable().optional(),
}).refine(({ placares, mataMata }) => placares.length + (mataMata?.placares.length ?? 0) > 0);

export const resumoSimulacaoSchema = z.object({
  id: z.string(),
  nome: z.string(),
  rodada,
  /** Quantidade de placares, das rodadas e do mata-mata. */
  placares: z.number().int().nonnegative(),
  criadaEm: z.string(),
  atualizadaEm: z.string(),
});

export const listaSimulacoesSchema = z.array(resumoSimulacaoSchema);
export const simulacaoSchema = resumoSimulacaoSchema.extend({ placares: z.array(placarSalvoSchema), mataMata: mataMataSalvoSchema.nullable() });

export type PlacarSalvo = z.infer<typeof placarSalvoSchema>;
export type PlacarMataMataSalvo = z.infer<typeof placarMataMataSchema>;
export type Escolha = z.infer<typeof escolhaSchema>;
export type MataMataSalvo = z.infer<typeof mataMataSalvoSchema>;
export type DadosSimulacao = z.infer<typeof dadosSimulacaoSchema>;
export type ResumoSimulacao = z.infer<typeof resumoSimulacaoSchema>;
export type Simulacao = z.infer<typeof simulacaoSchema>;
