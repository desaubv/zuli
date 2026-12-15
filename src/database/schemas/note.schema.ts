import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { notebookSchema } from "./notebook.schema";
import { defaults } from "./defaults";

export const noteSchema = sqliteTable("note", {
    id_note: integer().notNull().primaryKey({ autoIncrement: true }),
    id_notebook: integer()
        .notNull()
        .references(() => notebookSchema.id_notebook, {
            onDelete: "cascade",
            onUpdate: "cascade",
        }),

    title: text().notNull().default("Sin título"),
    content: text().notNull().default(""),

    ...defaults,
});

export type NoteRow = typeof noteSchema.$inferSelect;
export type NewNoteRow = typeof noteSchema.$inferInsert;
