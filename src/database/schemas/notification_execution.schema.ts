import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { defaults } from "./defaults";
import { notificationSchema } from "./notification.schema";

export type NotificationExecutionStatus =
    | "pending"
    | "scheduled"
    | "delivered"
    | "completed"
    | "cancelled"
    | "failed";

export const notificationExecutionSchema = sqliteTable(
    "notification_execution",
    {
        id_notification_execution: integer()
            .notNull()
            .primaryKey({ autoIncrement: true }),
        id_notification: integer()
            .notNull()
            .references(() => notificationSchema.id_notification, {
                onDelete: "cascade",
                onUpdate: "cascade",
            }),

        scheduled_at: text().notNull(),
        executed_at: text(),
        status: text().notNull().default("pending"),
        platform_id: text(),

        ...defaults,
    }
);

export type NotificationExecutionRow =
    typeof notificationExecutionSchema.$inferSelect;
export type NewNotificationExecutionRow =
    typeof notificationExecutionSchema.$inferInsert;
