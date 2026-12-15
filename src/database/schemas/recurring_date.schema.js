import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { defaults } from "./defaults";

export const recurringDateSchema = sqliteTable("recurring_date", {
    id_recurring_date: integer().primaryKey({ autoIncrement: true }),
    
    type: text().notNull().default("once"),
    every: integer().notNull().default(1),
    jump: integer().notNull().default(0),
    start_date: text().notNull(),
    end_date: text(),
    stop_at: integer(),
    value: text(),

    ...defaults,
});