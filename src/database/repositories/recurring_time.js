import { getDatabase } from "database/database";

`
    id_recurring_date    INTEGER NOT NULL  PRIMARY KEY  ,
	type                 TEXT NOT NULL DEFAULT 'once'   ,
	every                INTEGER NOT NULL DEFAULT 1   ,
	jump                 INTEGER NOT NULL DEFAULT 0   ,
	start_date           TEXT NOT NULL DEFAULT CURRENT_DATE   ,
	end_date             TEXT     ,
	stop_at              INTEGER     ,
	value                TEXT     ,
	CHECK ( type IN ('once', 'daily', 'weekly', 'monthly', 'yearly') ),
	CHECK ( every >= 1 ),
	CHECK ( jump >= 0 ),
	CHECK ( stop_at IS NULL OR stop_at > 0 ),
	CHECK ( end_date IS NULL OR end_date >= start_date )
`
const types = ['once', 'daily', 'weekly', 'monthly', 'yearly'];

async function insertRecurringTime(type, start_date, time, every=1, jump=0, end_date=null, stop_at=null, value=null) {
    const db = await getDatabase();
    

    const result = await db.runAsync(
        `INSERT INTO "recurring_time" (type, start_date, time, every, jump, end_date, stop_at, value)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
        [type, start_date, time, every, jump, end_date, stop_at, value]
    );

    return result;
}



async function getNotebooks() {
    const db = await getDatabase();

    const result = await db.getAllAsync(`
        SELECT
            notebook.*,
            (
                SELECT json_group_array(
                    json_object(
                        'id_note', note.id_note,
                        'title', note.title,
                        'content', note.content,
                        'created_at', note.created_at,
                        'updated_at', note.updated_at
                    )
                )
                FROM note
                WHERE note.id_notebook = notebook.id_notebook
            ) AS notes
        FROM notebook;
    `);

    return result;
}

async function deleteNotebook(id) {
    const db = await getDatabase();
    await db.runAsync(`DELETE FROM note WHERE id_notebook = ?`, [id]);
    const result = await db.runAsync(`DELETE FROM notebook WHERE id_notebook = ?`, [id]);

    return result;
}

async function updateNotebook(id, title, color, icon) {
    const db = await getDatabase();

    const now = Date.now();
    const result = await db.runAsync(
        `UPDATE notebook
        SET title = ?, color = ?, icon = ?, updated_at = ?
        WHERE id_notebook = ?`,
        [title, color, icon, now, id]
    );

    return result;
}

const RecurringTimeRepository = {

};

export default RecurringTimeRepository;