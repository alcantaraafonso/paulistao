CREATE TABLE `simulacao` (
	`id` text PRIMARY KEY NOT NULL,
	`usuario_id` text NOT NULL,
	`nome` text NOT NULL,
	`rodada` integer NOT NULL,
	`criada_em` text NOT NULL,
	`atualizada_em` text NOT NULL,
	FOREIGN KEY (`usuario_id`) REFERENCES `usuario`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "simulacao_valida" CHECK("simulacao"."nome" <> '' AND "simulacao"."rodada" >= 1)
);
--> statement-breakpoint
CREATE INDEX `simulacao_usuario` ON `simulacao` (`usuario_id`);--> statement-breakpoint
CREATE TABLE `simulacao_jogo` (
	`simulacao_id` text NOT NULL,
	`jogo_id` text NOT NULL,
	`gols_mandante` integer NOT NULL,
	`gols_visitante` integer NOT NULL,
	PRIMARY KEY(`simulacao_id`, `jogo_id`),
	FOREIGN KEY (`simulacao_id`) REFERENCES `simulacao`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`jogo_id`) REFERENCES `jogo`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "simulacao_jogo_gols" CHECK("simulacao_jogo"."gols_mandante" BETWEEN 0 AND 99 AND "simulacao_jogo"."gols_visitante" BETWEEN 0 AND 99)
);
--> statement-breakpoint
CREATE INDEX `simulacao_jogo_jogo` ON `simulacao_jogo` (`jogo_id`);