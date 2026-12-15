import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { defaults } from "./defaults";

export const notebookSchema = sqliteTable("notebook", {
    id_notebook: integer().primaryKey({ autoIncrement: true }),

    title: text().notNull().default("Libro"),
    icon: text().notNull().default("Book"),
    color: text().notNull().default("#0F766E"),

    ...defaults,
});

export type NotebookRow = typeof notebookSchema.$inferSelect;
export type NewNotebookRow = typeof notebookSchema.$inferInsert;
