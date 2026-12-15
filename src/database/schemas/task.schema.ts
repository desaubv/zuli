import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { defaults } from "./defaults";
import { taskGroupSchema } from "./task_group.schema";
import { notificationSchema } from "./notification.schema";

export const taskSchema = sqliteTable("task", {
    id_task: integer().notNull().primaryKey({ autoIncrement: true }),
    id_task_group: integer()
        .notNull()
        .references(() => taskGroupSchema.id_task_group, {
            onDelete: "cascade",
            onUpdate: "cascade",
        }),
    id_notification: integer().references(
        () => notificationSchema.id_notification,
        {
            onDelete: "set null",
            onUpdate: "cascade",
        }
    ),

    content: text().notNull().default(""),
    done: integer().notNull().default(0),
    due_date: text(),

    ...defaults,
});

export type TaskRow = typeof taskSchema.$inferSelect;
export type NewTaskRow = typeof taskSchema.$inferInsert;
