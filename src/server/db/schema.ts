import { sql } from 'drizzle-orm';
import { check, index, integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import type { CriterioDesempate } from '../../shared/classificacao/criterios.ts';
import type { Pontos, Zona } from '../../shared/types/classificacao.ts';
import type { FaseMataMata } from '../../shared/types/jogos.ts';

/** Procedência de cada conjunto de dados carregado. */
export const conjuntoDados = sqliteTable('conjunto_dados', {
  nome: text().primaryKey(),
  origem: text(),
  coletadoEm: text('coletado_em'),
  dataReferencia: text('data_referencia'),
});

export const regulamento = sqliteTable('regulamento', {
  id: text().primaryKey(),
  versao: text().notNull(),
  faseClassificacao: text('fase_classificacao').notNull(),
  fases: text({ mode: 'json' }).$type<string[]>().notNull(),
  pontos: text({ mode: 'json' }).$type<Pontos>().notNull(),
  criteriosDesempate: text('criterios_desempate', { mode: 'json' }).$type<CriterioDesempate[]>().notNull(),
  zonas: text({ mode: 'json' }).$type<Zona[]>().notNull(),
  mataMata: text('mata_mata', { mode: 'json' }).$type<FaseMataMata[]>().notNull().default([]),
});

export const clube = sqliteTable('clube', {
  id: text().primaryKey(),
  nome: text().notNull().unique(),
  sigla: text(),
  nomeOficial: text('nome_oficial'),
  cidade: text(),
  site: text(),
  fundacao: text(),
  escudo: text(),
});

export const estadio = sqliteTable('estadio', {
  id: text().primaryKey(),
  nome: text().notNull().unique(),
});

export const jogador = sqliteTable(
  'jogador',
  {
    id: text().primaryKey(),
    clubeId: text('clube_id').notNull().references(() => clube.id),
    nome: text().notNull(),
    posicao: text(),
    numero: integer(),
    dataNascimento: text('data_nascimento'),
    gols: integer(),
    participacoes: integer(),
  },
  (t) => [
    index('jogador_clube').on(t.clubeId),
    check('jogador_numeros', sql`coalesce(${t.numero}, 1) >= 1 AND coalesce(${t.gols}, 0) >= 0 AND coalesce(${t.participacoes}, 0) >= 0`),
  ],
);

/** Só integrantes que a fonte confirma como atuais. A ordem é a da fonte, a partir de 1. */
export const comissao = sqliteTable(
  'comissao',
  {
    clubeId: text('clube_id').notNull().references(() => clube.id),
    ordem: integer().notNull(),
    nome: text().notNull(),
    funcao: text().notNull(),
  },
  (t) => [primaryKey({ columns: [t.clubeId, t.ordem] })],
);

export const jogo = sqliteTable(
  'jogo',
  {
    id: text().primaryKey(),
    fase: text().notNull(),
    rodada: integer().notNull(),
    /** Dia do jogo em São Paulo (AAAA-MM-DD). */
    data: text(),
    /** Início em UTC; nulo quando o horário não foi definido. */
    inicioUtc: text('inicio_utc'),
    mandanteId: text('mandante_id').notNull().references(() => clube.id),
    visitanteId: text('visitante_id').notNull().references(() => clube.id),
    estadioId: text('estadio_id').references(() => estadio.id),
    situacao: text({ enum: ['agendada', 'em_andamento', 'encerrada', 'adiada'] }).notNull(),
    remarcada: integer({ mode: 'boolean' }).notNull().default(false),
    golsMandante: integer('gols_mandante'),
    golsVisitante: integer('gols_visitante'),
    amarelosMandante: integer('amarelos_mandante'),
    vermelhosMandante: integer('vermelhos_mandante'),
    amarelosVisitante: integer('amarelos_visitante'),
    vermelhosVisitante: integer('vermelhos_visitante'),
  },
  (t) => [
    index('jogo_rodada').on(t.fase, t.rodada),
    check('jogo_clubes', sql`${t.mandanteId} <> ${t.visitanteId}`),
    check('jogo_rodada_valida', sql`${t.rodada} >= 1`),
    check(
      'jogo_placar',
      sql`(${t.situacao} IN ('encerrada', 'em_andamento') AND ${t.golsMandante} IS NOT NULL AND ${t.golsVisitante} IS NOT NULL AND ${t.golsMandante} >= 0 AND ${t.golsVisitante} >= 0)
        OR (${t.situacao} IN ('agendada', 'adiada') AND ${t.golsMandante} IS NULL AND ${t.golsVisitante} IS NULL)`,
    ),
    check(
      'jogo_cartoes',
      sql`(${t.amarelosMandante} IS NULL AND ${t.vermelhosMandante} IS NULL AND ${t.amarelosVisitante} IS NULL AND ${t.vermelhosVisitante} IS NULL)
        OR (${t.amarelosMandante} IS NOT NULL AND ${t.vermelhosMandante} IS NOT NULL AND ${t.amarelosVisitante} IS NOT NULL AND ${t.vermelhosVisitante} IS NOT NULL
          AND min(${t.amarelosMandante}, ${t.vermelhosMandante}, ${t.amarelosVisitante}, ${t.vermelhosVisitante}) >= 0)`,
    ),
    check('jogo_inicio', sql`${t.inicioUtc} IS NULL OR ${t.data} IS NOT NULL`),
  ],
);

const estatisticas = () => ({
  pontos: integer().notNull(),
  jogos: integer().notNull(),
  vitorias: integer().notNull(),
  empates: integer().notNull(),
  derrotas: integer().notNull(),
  golsPro: integer('gols_pro').notNull(),
  golsContra: integer('gols_contra').notNull(),
  saldoGols: integer('saldo_gols').notNull(),
});

/** Tabela divulgada pela FPF, por rodada. */
export const classificacaoPublicada = sqliteTable(
  'classificacao_publicada',
  {
    rodada: integer().notNull(),
    clubeId: text('clube_id').notNull().references(() => clube.id),
    posicao: integer().notNull(),
    ...estatisticas(),
  },
  (t) => [primaryKey({ columns: [t.rodada, t.clubeId] })],
);

/** Pontuação do Ranking Nacional de Clubes da CBF. Clube nulo: não disputa o Paulistão 2027. */
export const rankingFpf = sqliteTable('ranking_fpf', {
  nome: text().primaryKey(),
  clubeId: text('clube_id').unique().references(() => clube.id),
  posicaoSp: integer('posicao_sp'),
  posicaoBr: integer('posicao_br'),
  pontos: integer().notNull(),
  variacao: integer(),
});

/** Conta do visitante. Não há senha: a entrada é pelo Google ou por um código enviado ao e-mail. */
export const usuario = sqliteTable('usuario', {
  id: text().primaryKey(),
  /** Em minúsculas e sem espaços nas pontas. */
  email: text().notNull().unique(),
  /** Identificador permanente da conta Google; nulo para quem só usou o código. */
  googleId: text('google_id').unique(),
  criadoEm: text('criado_em').notNull(),
});

export const sessao = sqliteTable(
  'sessao',
  {
    /** SHA-256 do valor guardado no cookie. */
    tokenHash: text('token_hash').primaryKey(),
    usuarioId: text('usuario_id').notNull().references(() => usuario.id, { onDelete: 'cascade' }),
    criadaEm: text('criada_em').notNull(),
    expiraEm: text('expira_em').notNull(),
    /** O e-mail atual da conta Google pertence a outra conta do portal. */
    emailGoogleEmUso: integer('email_google_em_uso', { mode: 'boolean' }).notNull().default(false),
  },
  (t) => [index('sessao_usuario').on(t.usuarioId)],
);

export const simulacao = sqliteTable(
  'simulacao',
  {
    id: text().primaryKey(),
    /** Identificador anônimo do navegador. */
    visitanteId: text('visitante_id').notNull(),
    rodada: integer().notNull(),
    nome: text(),
    criadaEm: text('criada_em').notNull(),
    atualizadaEm: text('atualizada_em').notNull(),
  },
  (t) => [index('simulacao_visitante').on(t.visitanteId), check('simulacao_visitante_informado', sql`${t.visitanteId} <> ''`)],
);

export const simulacaoJogo = sqliteTable(
  'simulacao_jogo',
  {
    simulacaoId: text('simulacao_id').notNull().references(() => simulacao.id, { onDelete: 'cascade' }),
    jogoId: text('jogo_id').notNull().references(() => jogo.id),
    golsMandante: integer('gols_mandante').notNull(),
    golsVisitante: integer('gols_visitante').notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.simulacaoId, t.jogoId] }),
    check('simulacao_jogo_gols', sql`${t.golsMandante} >= 0 AND ${t.golsVisitante} >= 0`),
  ],
);

export const simulacaoClassificacao = sqliteTable(
  'simulacao_classificacao',
  {
    simulacaoId: text('simulacao_id').notNull().references(() => simulacao.id, { onDelete: 'cascade' }),
    clubeId: text('clube_id').notNull().references(() => clube.id),
    /** Faixa de posições: início e fim só diferem quando há empate pendente. */
    posicao: integer().notNull(),
    posicaoFim: integer('posicao_fim').notNull(),
    ...estatisticas(),
  },
  (t) => [
    primaryKey({ columns: [t.simulacaoId, t.clubeId] }),
    check('simulacao_classificacao_faixa', sql`${t.posicao} >= 1 AND ${t.posicaoFim} >= ${t.posicao}`),
  ],
);
