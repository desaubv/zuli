import { notebookSchema } from "schemas/notebook.schema";
import { noteSchema } from "schemas/note.schema";
import { Repository } from "./Repository.class";

import { getTableColumns, sql } from "drizzle-orm";

class NotebookRepository extends Repository {
    constructor() {
        super("notebook", notebookSchema);
    }

    // Obtener todos los notebooks con sus respectivos notes en JSON
    async findAllWithNotes() {
        const db = await this.getDB();
        const notebook = this.getSchema();

        return await db.select({
            ...getTableColumns(notebook),

            notes: sql`
            (
                SELECT json_group_array(
                    json_object(
                        'id_note', n.id_note,
                        'title', n.title,
                        'content', n.content,
                        'created_at', n.created_at,
                        'updated_at', n.updated_at
                    )
                )
                FROM ${noteSchema} AS n
                WHERE n.id_notebook = ${sql.raw('"notebook"."id_notebook"')}
            )
        `.as("notes")
        }).from(notebook);
    }
}

export function notebookRepository() {
    return new NotebookRepository();
}