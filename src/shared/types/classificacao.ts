import { z } from 'zod';
import { CRITERIOS } from '../classificacao/criterios.ts';
import { clubeSchema, fonteSchema } from './comum.ts';

const inteiro = z.number().int();
const contagem = inteiro.nonnegative();
const positivo = inteiro.positive();

export const regulamentoSchema = z.object({
  versao: z.string(),
  pontos: z.object({ vitoria: contagem, empate: contagem, derrota: contagem }),
  criteriosDesempate: z.array(z.enum(CRITERIOS)),
  zonas: z.array(z.object({ nome: z.string(), tipo: z.enum(['classificacao', 'rebaixamento', 'outra']), de: positivo, ate: positivo })),
});

/** Resultado de um jogo, oficial ou simulado, como o cálculo o recebe. */
export const resultadoSchema = z.object({
  mandanteId: z.string(),
  visitanteId: z.string(),
  golsMandante: contagem,
  golsVisitante: contagem,
  /** Nulo quando a fonte não informa os cartões, ou se o placar é simulado. */
  cartoes: z.object({ amarelosMandante: contagem, vermelhosMandante: contagem, amarelosVisitante: contagem, vermelhosVisitante: contagem }).nullable(),
});

export const linhaSchema = z.object({
  clubeId: z.string(),
  posicao: positivo,
  /** Maior que `posicao` enquanto houver empate pendente. */
  posicaoFim: positivo,
  /** Critério em que o desempate parou; nulo se não há empate ou se ele vem da tabela publicada. */
  criterioPendente: z.enum(CRITERIOS).nullable(),
  pontos: inteiro,
  jogos: contagem,
  vitorias: contagem,
  empates: contagem,
  derrotas: contagem,
  golsPro: contagem,
  golsContra: contagem,
  saldoGols: inteiro,
});

export const CAMPOS_COMPARADOS = ['posicao', 'pontos', 'jogos', 'vitorias', 'empates', 'derrotas', 'golsPro', 'golsContra', 'saldoGols'] as const;

export const classificacaoSchema = z.object({
  /** Por que não há classificação. */
  motivo: z.enum(['sem-regulamento', 'sem-clubes', 'sem-jogos']).nullable(),
  regulamento: regulamentoSchema.nullable(),
  /** Rodada em que a página abre; nula antes da estreia. */
  rodadaInicial: positivo.nullable(),
  clubes: z.array(clubeSchema),
  rodadas: z.array(
    z.object({
      /** Nula antes da estreia. */
      rodada: positivo.nullable(),
      tipo: z.enum(['calculada', 'publicada']),
      /** Jogos não encerrados até a rodada, inclusive os adiados. */
      jogosPendentes: contagem,
      /** A própria rodada tem algum jogo encerrado. */
      comResultado: z.boolean(),
      linhas: z.array(linhaSchema),
      divergencias: z.array(z.object({ clubeId: z.string(), campo: z.enum(CAMPOS_COMPARADOS), publicada: inteiro, calculada: inteiro })),
    }),
  ),
  fontes: z.object({ jogos: fonteSchema, regulamento: fonteSchema, classificacaoPublicada: fonteSchema }),
});

export type Regulamento = z.infer<typeof regulamentoSchema>;
export type Pontos = Regulamento['pontos'];
export type Zona = Regulamento['zonas'][number];
export type Resultado = z.infer<typeof resultadoSchema>;
export type LinhaClassificacao = z.infer<typeof linhaSchema>;
export type Classificacao = z.infer<typeof classificacaoSchema>;
export type RodadaClassificacao = Classificacao['rodadas'][number];
export type Divergencia = RodadaClassificacao['divergencias'][number];
