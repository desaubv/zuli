import { getDatabase } from "database/database";

// async function createEmptyNote (idNotebook) {
//     const db = await getDatabase();
//     const now = Date.now();

//     const result = await db.runAsync(`
//         INSERT INTO note (
//             id_notebook,
//             title,
//             content,
//             created_at,
//             updated_at
//         )
//         VALUES (?, '', '', ?, ?);
//     `, [idNotebook, now, now]);

//     return result;
// }

async function deleteNote (id) {
    const db = await getDatabase();
    const result = await db.runAsync(`DELETE FROM note WHERE id_note = ?`, [id]);

    return result;
}

// async function getNoteById (id) {
//     const db = await getDatabase();
//     const result = await db.getFirstAsync(`SELECT * FROM note WHERE id_note = ?`, [id]);

//     return result;
// }

async function updateNoteById (id, title, content) {
    const db = await getDatabase();
    const now = Date.now();
    const result = await db.runAsync(
        `UPDATE note
        SET title = ?, content = ?, updated_at = ?
        WHERE id_note = ?`,
        [title, content, now, id]
    );

    return result;
}

const NoteRepository = {
    // createEmptyNote,
    deleteNote,
    // getNoteById,
    updateNoteById,
};



export default NoteRepository;