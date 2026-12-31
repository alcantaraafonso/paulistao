CREATE TABLE `classificacao_publicada` (
	`rodada` integer NOT NULL,
	`clube_id` text NOT NULL,
	`posicao` integer NOT NULL,
	`pontos` integer NOT NULL,
	`jogos` integer NOT NULL,
	`vitorias` integer NOT NULL,
	`empates` integer NOT NULL,
	`derrotas` integer NOT NULL,
	`gols_pro` integer NOT NULL,
	`gols_contra` integer NOT NULL,
	`saldo_gols` integer NOT NULL,
	PRIMARY KEY(`rodada`, `clube_id`),
	FOREIGN KEY (`clube_id`) REFERENCES `clube`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `clube` (
	`id` text PRIMARY KEY NOT NULL,
	`nome` text NOT NULL,
	`sigla` text,
	`nome_oficial` text,
	`cidade` text,
	`site` text,
	`fundacao` text,
	`escudo` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `clube_nome_unique` ON `clube` (`nome`);--> statement-breakpoint
CREATE TABLE `conjunto_dados` (
	`nome` text PRIMARY KEY NOT NULL,
	`origem` text,
	`coletado_em` text,
	`data_referencia` text
);
--> statement-breakpoint
CREATE TABLE `estadio` (
	`id` text PRIMARY KEY NOT NULL,
	`nome` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `estadio_nome_unique` ON `estadio` (`nome`);--> statement-breakpoint
CREATE TABLE `jogador` (
	`id` text PRIMARY KEY NOT NULL,
	`clube_id` text NOT NULL,
	`nome` text NOT NULL,
	`posicao` text,
	`numero` integer,
	`data_nascimento` text,
	`gols` integer,
	`participacoes` integer,
	FOREIGN KEY (`clube_id`) REFERENCES `clube`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "jogador_numeros" CHECK(coalesce("jogador"."numero", 1) >= 1 AND coalesce("jogador"."gols", 0) >= 0 AND coalesce("jogador"."participacoes", 0) >= 0)
);
--> statement-breakpoint
CREATE INDEX `jogador_clube` ON `jogador` (`clube_id`);--> statement-breakpoint
CREATE TABLE `jogo` (
	`id` text PRIMARY KEY NOT NULL,
	`fase` text NOT NULL,
	`rodada` integer NOT NULL,
	`data` text,
	`inicio_utc` text,
	`mandante_id` text NOT NULL,
	`visitante_id` text NOT NULL,
	`estadio_id` text,
	`situacao` text NOT NULL,
	`remarcada` integer DEFAULT false NOT NULL,
	`gols_mandante` integer,
	`gols_visitante` integer,
	`amarelos_mandante` integer,
	`vermelhos_mandante` integer,
	`amarelos_visitante` integer,
	`vermelhos_visitante` integer,
	FOREIGN KEY (`mandante_id`) REFERENCES `clube`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`visitante_id`) REFERENCES `clube`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`estadio_id`) REFERENCES `estadio`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "jogo_clubes" CHECK("jogo"."mandante_id" <> "jogo"."visitante_id"),
	CONSTRAINT "jogo_rodada_valida" CHECK("jogo"."rodada" >= 1),
	CONSTRAINT "jogo_placar" CHECK(("jogo"."situacao" IN ('encerrada', 'em_andamento') AND "jogo"."gols_mandante" IS NOT NULL AND "jogo"."gols_visitante" IS NOT NULL AND "jogo"."gols_mandante" >= 0 AND "jogo"."gols_visitante" >= 0)
        OR ("jogo"."situacao" IN ('agendada', 'adiada') AND "jogo"."gols_mandante" IS NULL AND "jogo"."gols_visitante" IS NULL)),
	CONSTRAINT "jogo_cartoes" CHECK(("jogo"."amarelos_mandante" IS NULL AND "jogo"."vermelhos_mandante" IS NULL AND "jogo"."amarelos_visitante" IS NULL AND "jogo"."vermelhos_visitante" IS NULL)
        OR ("jogo"."amarelos_mandante" IS NOT NULL AND "jogo"."vermelhos_mandante" IS NOT NULL AND "jogo"."amarelos_visitante" IS NOT NULL AND "jogo"."vermelhos_visitante" IS NOT NULL
          AND min("jogo"."amarelos_mandante", "jogo"."vermelhos_mandante", "jogo"."amarelos_visitante", "jogo"."vermelhos_visitante") >= 0)),
	CONSTRAINT "jogo_inicio" CHECK("jogo"."inicio_utc" IS NULL OR "jogo"."data" IS NOT NULL)
);
--> statement-breakpoint
CREATE INDEX `jogo_rodada` ON `jogo` (`fase`,`rodada`);--> statement-breakpoint
CREATE TABLE `ranking_fpf` (
	`nome` text PRIMARY KEY NOT NULL,
	`clube_id` text,
	`posicao_sp` integer,
	`posicao_br` integer,
	`pontos` integer NOT NULL,
	`variacao` integer,
	FOREIGN KEY (`clube_id`) REFERENCES `clube`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ranking_fpf_clube_id_unique` ON `ranking_fpf` (`clube_id`);--> statement-breakpoint
CREATE TABLE `regulamento` (
	`id` text PRIMARY KEY NOT NULL,
	`versao` text NOT NULL,
	`fase_classificacao` text NOT NULL,
	`fases` text NOT NULL,
	`pontos` text NOT NULL,
	`criterios_desempate` text NOT NULL,
	`zonas` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `simulacao` (
	`id` text PRIMARY KEY NOT NULL,
	`visitante_id` text NOT NULL,
	`rodada` integer NOT NULL,
	`nome` text,
	`criada_em` text NOT NULL,
	`atualizada_em` text NOT NULL,
	CONSTRAINT "simulacao_visitante_informado" CHECK("simulacao"."visitante_id" <> '')
);
--> statement-breakpoint
CREATE INDEX `simulacao_visitante` ON `simulacao` (`visitante_id`);--> statement-breakpoint
CREATE TABLE `simulacao_classificacao` (
	`simulacao_id` text NOT NULL,
	`clube_id` text NOT NULL,
	`posicao` integer NOT NULL,
	`posicao_fim` integer NOT NULL,
	`pontos` integer NOT NULL,
	`jogos` integer NOT NULL,
	`vitorias` integer NOT NULL,
	`empates` integer NOT NULL,
	`derrotas` integer NOT NULL,
	`gols_pro` integer NOT NULL,
	`gols_contra` integer NOT NULL,
	`saldo_gols` integer NOT NULL,
	PRIMARY KEY(`simulacao_id`, `clube_id`),
	FOREIGN KEY (`simulacao_id`) REFERENCES `simulacao`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`clube_id`) REFERENCES `clube`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "simulacao_classificacao_faixa" CHECK("simulacao_classificacao"."posicao" >= 1 AND "simulacao_classificacao"."posicao_fim" >= "simulacao_classificacao"."posicao")
);
--> statement-breakpoint
CREATE TABLE `simulacao_jogo` (
	`simulacao_id` text NOT NULL,
	`jogo_id` text NOT NULL,
	`gols_mandante` integer NOT NULL,
	`gols_visitante` integer NOT NULL,
	PRIMARY KEY(`simulacao_id`, `jogo_id`),
	FOREIGN KEY (`simulacao_id`) REFERENCES `simulacao`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`jogo_id`) REFERENCES `jogo`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "simulacao_jogo_gols" CHECK("simulacao_jogo"."gols_mandante" >= 0 AND "simulacao_jogo"."gols_visitante" >= 0)
);
