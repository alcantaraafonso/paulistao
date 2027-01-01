CREATE TABLE `sessao` (
	`token_hash` text PRIMARY KEY NOT NULL,
	`usuario_id` text NOT NULL,
	`criada_em` text NOT NULL,
	`expira_em` text NOT NULL,
	`email_google_em_uso` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`usuario_id`) REFERENCES `usuario`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `sessao_usuario` ON `sessao` (`usuario_id`);--> statement-breakpoint
CREATE TABLE `usuario` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`google_id` text,
	`criado_em` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `usuario_email_unique` ON `usuario` (`email`);--> statement-breakpoint
CREATE UNIQUE INDEX `usuario_google_id_unique` ON `usuario` (`google_id`);