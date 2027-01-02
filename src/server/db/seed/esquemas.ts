import { z } from 'zod';
import { CRITERIOS } from '../../../shared/classificacao/criterios.ts';
import { jogosPorConfrontoSchema } from '../../../shared/types/jogos.ts';

const texto = z.string().trim().min(1);
const dia = z.iso.date();
const positivo = z.number().int().min(1);
const contagem = z.number().int().nonnegative();

const envelope = <T extends z.ZodType>(dados: T) =>
  z.strictObject({ origem: texto.nullable(), coletadoEm: dia.nullable(), dataReferencia: dia.nullable(), dados });

const faseMataMata = z.strictObject({
  fase: texto,
  jogosPorConfronto: jogosPorConfrontoSchema.nullable(),
  confrontos: z.array(z.strictObject({ nome: texto.nullable(), participantes: z.tuple([texto, texto]), posicoes: z.tuple([positivo, positivo]) })).min(1),
  regras: z.array(texto).min(1),
});

const regulamento = z.strictObject({
  id: texto,
  versao: texto,
  faseClassificacao: texto,
  fases: z.array(texto).min(1),
  pontos: z.strictObject({ vitoria: positivo, empate: contagem, derrota: contagem }),
  criteriosDesempate: z.array(z.enum(CRITERIOS)).min(1),
  zonas: z.array(z.strictObject({ nome: texto, tipo: z.enum(['classificacao', 'rebaixamento', 'outra']), de: positivo, ate: positivo })),
  mataMata: z.array(faseMataMata),
});

const clube = z.strictObject({
  id: z.string().regex(/^[a-z0-9-]+$/),
  nome: texto,
  sigla: texto.nullable(),
  nomeOficial: texto.nullable(),
  cidade: texto.nullable(),
  site: z.url().nullable(),
  fundacao: texto.nullable(),
  escudo: texto.nullable(),
});

const jogador = z.strictObject({
  id: texto,
  clubeId: texto,
  nome: texto,
  posicao: texto.nullable(),
  numero: positivo.nullable(),
  dataNascimento: dia.nullable(),
  gols: contagem.nullable(),
  participacoes: contagem.nullable(),
});

const integrante = z.strictObject({ clubeId: texto, ordem: positivo, nome: texto, funcao: texto });

const cartoes = z.strictObject({ amarelosMandante: contagem, vermelhosMandante: contagem, amarelosVisitante: contagem, vermelhosVisitante: contagem });

const jogo = z
  .strictObject({
    id: texto,
    fase: texto,
    rodada: positivo,
    data: dia.nullable(),
    inicioUtc: z.iso.datetime().nullable(),
    mandanteId: texto,
    visitanteId: texto,
    estadioId: texto.nullable(),
    situacao: z.enum(['agendada', 'em_andamento', 'encerrada', 'adiada']),
    remarcada: z.boolean(),
    placar: z.strictObject({ mandante: contagem, visitante: contagem }).nullable(),
    cartoes: cartoes.nullable(),
  })
  .refine((j) => j.mandanteId !== j.visitanteId, 'clube enfrentando a si mesmo')
  .refine((j) => (j.placar !== null) === ['encerrada', 'em_andamento'].includes(j.situacao), 'placar incompatível com a situação');

const linhaPublicada = z.strictObject({
  rodada: positivo,
  clubeId: texto,
  posicao: positivo,
  pontos: z.number().int(),
  jogos: contagem,
  vitorias: contagem,
  empates: contagem,
  derrotas: contagem,
  golsPro: contagem,
  golsContra: contagem,
  saldoGols: z.number().int(),
});

const linhaRanking = z.strictObject({
  nome: texto,
  clubeId: texto.nullable(),
  posicaoSp: positivo.nullable(),
  posicaoBr: positivo.nullable(),
  pontos: contagem,
  variacao: z.number().int().nullable(),
});

/** Um arquivo JSON por conjunto, com o nome da chave. */
export const ESQUEMAS = {
  regulamento: envelope(regulamento),
  clubes: envelope(z.array(clube).min(1)),
  estadios: envelope(z.array(z.strictObject({ id: texto, nome: texto }))),
  jogadores: envelope(z.array(jogador)),
  comissao: envelope(z.array(integrante)),
  jogos: envelope(z.array(jogo).min(1)),
  'classificacao-publicada': envelope(z.array(linhaPublicada)),
  'ranking-fpf': envelope(z.array(linhaRanking)),
};

export type Conjuntos = { [K in keyof typeof ESQUEMAS]: z.infer<(typeof ESQUEMAS)[K]> };
export const NOMES = Object.keys(ESQUEMAS) as (keyof Conjuntos)[];
