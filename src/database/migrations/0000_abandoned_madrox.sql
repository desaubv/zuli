CREATE TABLE `note` (
	`id_note` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`id_notebook` integer NOT NULL,
	`title` text DEFAULT 'Sin título' NOT NULL,
	`content` text DEFAULT '' NOT NULL,
	`created_at` integer,
	`updated_at` integer,
	FOREIGN KEY (`id_notebook`) REFERENCES `notebook`(`id_notebook`) ON UPDATE cascade ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `notebook` (
	`id_notebook` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text DEFAULT 'Libro' NOT NULL,
	`icon` text DEFAULT 'Book' NOT NULL,
	`color` text DEFAULT '#0F766E' NOT NULL,
	`created_at` integer,
	`updated_at` integer
);
