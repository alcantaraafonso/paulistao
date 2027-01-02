import { z } from 'zod';
import type { Conjuntos } from './esquemas.ts';

const envelope = <T extends z.ZodType>(dados: T) => z.object({ origem: z.string(), coletadoEm: z.iso.date(), dados });
const lados = <T extends z.ZodType>(lado: T) => z.object({ mandante: lado, visitante: lado });
const inteiro = z.number().int();

/** Formato dos arquivos de fontes/dados, só com os campos usados pelo portal. */
export const FONTES = {
  regulamento: envelope(
    z.object({
      fases: z.array(z.string()),
      faseClassificacao: z.string(),
      pontos: z.object({ vitoria: inteiro, empate: inteiro, derrota: inteiro }),
      criteriosDesempate: z.array(z.string()),
      zonas: z.array(z.object({ nome: z.string(), tipo: z.string(), de: inteiro, ate: inteiro })),
      mataMata: z.array(
        z.object({
          fase: z.string(),
          jogosPorConfronto: inteiro.nullable(),
          confrontos: z.array(z.object({ nome: z.string().nullable(), participantes: z.array(z.string()), posicoes: z.array(inteiro) })),
          regras: z.array(z.string()),
        }),
      ),
    }),
  ),
  clubes: envelope(z.array(z.object({ id: z.string(), nome: z.string(), sigla: z.string().optional() }))),
  institucional: envelope(
    z.array(
      z.object({
        clube: z.string(),
        escudo: z.string().nullish(),
        informacoes: z.array(z.object({ rotulo: z.string(), valor: z.string() })).default([]),
        elenco: z.array(z.object({ nome: z.string(), posicao: z.string().nullish(), numero: inteiro.nullish() })).default([]),
        comissao: z.array(z.object({ nome: z.string(), funcao: z.string() })).default([]),
      }),
    ),
  ),
  jogos: envelope(
    z.array(
      z.object({
        id: z.string(),
        fase: z.string(),
        rodada: inteiro,
        data: z.union([z.iso.date(), z.iso.datetime({ offset: true })]).nullable(),
        mandante: z.string(),
        visitante: z.string(),
        situacao: z.string(),
        placar: lados(inteiro).nullable(),
        cartoes: lados(z.object({ amarelos: inteiro, vermelhos: inteiro })).nullish(),
        estadio: z.string().nullish(),
        remarcada: z.boolean().default(false),
      }),
    ),
  ),
  /** Só existe depois que a FPF publica a primeira tabela. */
  classificacao: envelope(
    z.object({
      rodada: inteiro,
      linhas: z.array(
        z.object({ clube: z.string(), posicao: inteiro, pontos: inteiro, j: inteiro, v: inteiro, e: inteiro, d: inteiro, gp: inteiro, gc: inteiro, sg: inteiro }),
      ),
    }),
  ).nullable(),
  ranking: envelope(
    z.object({
      referencia: z.iso.date(),
      linhas: z.array(
        z.object({ nome: z.string(), clube: z.string().optional(), posicaoSP: inteiro.nullable(), posicaoBR: inteiro.nullable(), pontos: inteiro, variacao: inteiro.nullable() }),
      ),
    }),
  ),
};

export type Fontes = { [K in keyof typeof FONTES]: z.infer<(typeof FONTES)[K]> };

const normalizar = (nome: string) =>
  nome.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const diaEmSaoPaulo = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' });

/** Separa o dia do jogo em São Paulo do horário em UTC, que é nulo quando a fonte só traz a data. */
export function converterData(data: string | null): { data: string | null; inicioUtc: string | null } {
  if (data === null || !data.includes('T')) return { data, inicioUtc: null };
  const inicio = new Date(data);
  return { data: diaEmSaoPaulo.format(inicio), inicioUtc: inicio.toISOString() };
}

/**
 * Clubes cujo site ainda mostrava a comissão do técnico anterior na coleta. Deles, só o técnico é confirmado.
 * Retirar o clube da lista quando a fonte for atualizada.
 */
const COMISSAO_NAO_CONFIRMADA = ['sao-paulo'];

const comissaoConfirmada = ({ clube, comissao }: Fontes['institucional']['dados'][number]) =>
  COMISSAO_NAO_CONFIRMADA.includes(clube) ? comissao.filter((i) => i.funcao === 'Técnico') : comissao;

/** Quantos integrantes da comissão técnica de cada clube não são carregados por falta de confirmação. */
export const integrantesNaoConfirmados = ({ institucional }: Fontes): { clube: string; total: number }[] =>
  institucional.dados.map((c) => ({ clube: c.clube, total: c.comissao.length - comissaoConfirmada(c).length })).filter((c) => c.total > 0);

const procedencia = (fonte: { origem: string; coletadoEm: string }, dataReferencia = fonte.coletadoEm) => ({
  origem: fonte.origem,
  coletadoEm: fonte.coletadoEm,
  dataReferencia,
});

/** Converte fontes/dados nos conjuntos do seed. O resultado ainda precisa passar por validarConjuntos. */
export function converter(fontes: Fontes): Record<keyof Conjuntos, unknown> {
  const { regulamento, clubes, institucional, jogos, classificacao, ranking } = fontes;
  const publicacao = /publicação (\d+)/.exec(regulamento.origem)?.[1];
  if (!publicacao) throw new Error('A origem do regulamento não identifica o número da publicação.');
  const porClube = new Map(institucional.dados.map((c) => [c.clube, c]));
  const estadios = [...new Set(jogos.dados.flatMap((j) => j.estadio ?? []))].sort((a, b) => a.localeCompare(b, 'pt-BR'));

  return {
    regulamento: { ...procedencia(regulamento), dados: { id: 'paulista-a1-2027', versao: `Publicação ${publicacao} da FPF`, ...regulamento.dados } },
    clubes: {
      ...procedencia(institucional),
      origem: `${clubes.origem}; ${institucional.origem}`,
      dados: clubes.dados.map((c) => {
        const info = porClube.get(c.id);
        const valor = (rotulo: string) => info?.informacoes.find((i) => i.rotulo === rotulo)?.valor ?? null;
        return {
          id: c.id,
          nome: c.nome,
          sigla: c.sigla ?? null,
          nomeOficial: valor('Nome no regulamento'),
          cidade: valor('Cidade'),
          site: valor('Site oficial'),
          fundacao: valor('Fundação'),
          escudo: info?.escudo ?? null,
        };
      }),
    },
    estadios: { ...procedencia(jogos), dados: estadios.map((nome) => ({ id: normalizar(nome), nome })) },
    jogadores: {
      ...procedencia(institucional),
      // As fontes só trazem a idade em 2026: a data de nascimento não é estimada.
      dados: institucional.dados.flatMap((c) =>
        c.elenco.map((a) => ({
          id: `${c.clube}/${normalizar(a.nome)}`,
          clubeId: c.clube,
          nome: a.nome,
          posicao: a.posicao ?? null,
          numero: a.numero ?? null,
          dataNascimento: null,
          gols: null,
          participacoes: null,
        })),
      ),
    },
    comissao: {
      ...procedencia(institucional),
      dados: institucional.dados.flatMap((c) => comissaoConfirmada(c).map(({ nome, funcao }, i) => ({ clubeId: c.clube, ordem: i + 1, nome, funcao }))),
    },
    jogos: {
      ...procedencia(jogos),
      dados: jogos.dados.map((j) => ({
        id: j.id,
        fase: j.fase,
        rodada: j.rodada,
        ...converterData(j.data),
        mandanteId: j.mandante,
        visitanteId: j.visitante,
        estadioId: j.estadio ? normalizar(j.estadio) : null,
        situacao: j.situacao,
        remarcada: j.remarcada,
        placar: j.placar,
        cartoes: j.cartoes
          ? {
              amarelosMandante: j.cartoes.mandante.amarelos,
              vermelhosMandante: j.cartoes.mandante.vermelhos,
              amarelosVisitante: j.cartoes.visitante.amarelos,
              vermelhosVisitante: j.cartoes.visitante.vermelhos,
            }
          : null,
      })),
    },
    'classificacao-publicada': classificacao
      ? {
          ...procedencia(classificacao),
          dados: classificacao.dados.linhas.map((l) => ({
            rodada: classificacao.dados.rodada,
            clubeId: l.clube,
            posicao: l.posicao,
            pontos: l.pontos,
            jogos: l.j,
            vitorias: l.v,
            empates: l.e,
            derrotas: l.d,
            golsPro: l.gp,
            golsContra: l.gc,
            saldoGols: l.sg,
          })),
        }
      : { origem: null, coletadoEm: null, dataReferencia: null, dados: [] },
    'ranking-fpf': {
      ...procedencia(ranking, ranking.dados.referencia),
      dados: ranking.dados.linhas.map((l) => ({
        nome: l.nome,
        clubeId: l.clube ?? null,
        posicaoSp: l.posicaoSP,
        posicaoBr: l.posicaoBR,
        pontos: l.pontos,
        variacao: l.variacao,
      })),
    },
  };
}
