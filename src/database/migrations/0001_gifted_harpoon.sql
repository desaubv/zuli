CREATE TABLE `notification_execution` (
	`id_notification_execution` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`id_notification` integer NOT NULL,
	`scheduled_at` text NOT NULL,
	`executed_at` text,
	`status` text DEFAULT 'pending' NOT NULL,
	`platform_id` text,
	`created_at` integer,
	`updated_at` integer,
	FOREIGN KEY (`id_notification`) REFERENCES `notification`(`id_notification`) ON UPDATE cascade ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `notification` (
	`id_notification` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`id_recurring_date` integer NOT NULL,
	`service_id` text DEFAULT '[]' NOT NULL,
	`title` text DEFAULT 'Notificación sin título' NOT NULL,
	`body` text,
	`type` text DEFAULT 'simple' NOT NULL,
	`route` text,
	`data` text,
	`actions` text,
	`enabled` integer DEFAULT 1 NOT NULL,
	`execution_count` integer DEFAULT 0 NOT NULL,
	`eval_index` integer DEFAULT 0 NOT NULL,
	`last_scheduled_at` integer,
	`created_at` integer,
	`updated_at` integer,
	FOREIGN KEY (`id_recurring_date`) REFERENCES `recurring_date`(`id_recurring_date`) ON UPDATE cascade ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `recurring_date_time` (
	`id_recurring_date_time` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`id_recurring_date` integer NOT NULL,
	`time` text DEFAULT '00:00:00' NOT NULL,
	`created_at` integer,
	`updated_at` integer,
	FOREIGN KEY (`id_recurring_date`) REFERENCES `recurring_date`(`id_recurring_date`) ON UPDATE cascade ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `recurring_date` (
	`id_recurring_date` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`type` text DEFAULT 'once' NOT NULL,
	`every` integer DEFAULT 1 NOT NULL,
	`jump` integer DEFAULT 0 NOT NULL,
	`start_date` text NOT NULL,
	`end_date` text,
	`stop_at` integer,
	`value` text,
	`created_at` integer,
	`updated_at` integer
);
--> statement-breakpoint
CREATE TABLE `task_group` (
	`id_task_group` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text DEFAULT 'Grupo de tareas' NOT NULL,
	`icon` text,
	`color` text DEFAULT '#0F766E' NOT NULL,
	`created_at` integer,
	`updated_at` integer
);
--> statement-breakpoint
CREATE TABLE `task` (
	`id_task` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`id_task_group` integer NOT NULL,
	`id_notification` integer NOT NULL,
	`content` text DEFAULT '' NOT NULL,
	`done` integer DEFAULT 0 NOT NULL,
	`due_date` text,
	`created_at` integer,
	`updated_at` integer,
	FOREIGN KEY (`id_task_group`) REFERENCES `task_group`(`id_task_group`) ON UPDATE cascade ON DELETE cascade,
	FOREIGN KEY (`id_notification`) REFERENCES `notification`(`id_notification`) ON UPDATE cascade ON DELETE set null
);
