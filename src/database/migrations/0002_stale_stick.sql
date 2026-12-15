PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_task` (
	`id_task` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`id_task_group` integer NOT NULL,
	`id_notification` integer,
	`content` text DEFAULT '' NOT NULL,
	`done` integer DEFAULT 0 NOT NULL,
	`due_date` text,
	`created_at` integer,
	`updated_at` integer,
	FOREIGN KEY (`id_task_group`) REFERENCES `task_group`(`id_task_group`) ON UPDATE cascade ON DELETE cascade,
	FOREIGN KEY (`id_notification`) REFERENCES `notification`(`id_notification`) ON UPDATE cascade ON DELETE set null
);
--> statement-breakpoint
INSERT INTO `__new_task`("id_task", "id_task_group", "id_notification", "content", "done", "due_date", "created_at", "updated_at") SELECT "id_task", "id_task_group", "id_notification", "content", "done", "due_date", "created_at", "updated_at" FROM `task`;--> statement-breakpoint
DROP TABLE `task`;--> statement-breakpoint
ALTER TABLE `__new_task` RENAME TO `task`;--> statement-breakpoint
PRAGMA foreign_keys=ON;