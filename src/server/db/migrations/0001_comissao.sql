CREATE TABLE `comissao` (
	`clube_id` text NOT NULL,
	`ordem` integer NOT NULL,
	`nome` text NOT NULL,
	`funcao` text NOT NULL,
	PRIMARY KEY(`clube_id`, `ordem`),
	FOREIGN KEY (`clube_id`) REFERENCES `clube`(`id`) ON UPDATE no action ON DELETE no action
);
