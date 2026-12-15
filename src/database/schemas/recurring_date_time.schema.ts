import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { defaults } from "./defaults";
import { recurringDateSchema } from "./recurring_date.schema";

export const recurringDateTimeSchema = sqliteTable("recurring_date_time", {
    id_recurring_date_time: integer()
        .notNull()
        .primaryKey({ autoIncrement: true }),
    id_recurring_date: integer()
        .notNull()
        .references(() => recurringDateSchema.id_recurring_date, {
            onDelete: "cascade",
            onUpdate: "cascade",
        }),

    time: text().notNull().default("00:00:00"),

    ...defaults,
});

export type RecurringDateTimeRow = typeof recurringDateTimeSchema.$inferSelect;
export type NewRecurringDateTimeRow = typeof recurringDateTimeSchema.$inferInsert;
