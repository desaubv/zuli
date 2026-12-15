import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { defaults } from "./defaults";
import { recurringDateSchema } from "./recurring_date.schema";

export type NotificationType = "simple" | "redirect" | "action";

export const notificationSchema = sqliteTable("notification", {
    id_notification: integer().notNull().primaryKey({ autoIncrement: true }),
    id_recurring_date: integer()
        .notNull()
        .references(() => recurringDateSchema.id_recurring_date, {
            onDelete: "cascade",
            onUpdate: "cascade",
        }),

    service_id: text().notNull().default("[]"),
    title: text().notNull().default("Notificación sin título"),
    body: text(),
    type: text().notNull().default("simple"),
    /**
     * 'simple', 'redirect', 'action'
     */
    route: text(),
    data: text(),
    actions: text(),
    enabled: integer().notNull().default(1),
    execution_count: integer().notNull().default(0),
    eval_index: integer().notNull().default(0),
    last_scheduled_at: integer(),

    ...defaults,
});

export type NotificationRow = typeof notificationSchema.$inferSelect;
export type NewNotificationRow = typeof notificationSchema.$inferInsert;
