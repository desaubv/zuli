import { getDatabase } from "database/database";

async function createTask(idGroup, content, dueDate = null) {
    const db = await getDatabase();
    const now = Date.now();

    const result = await db.runAsync(`
        INSERT INTO task (
            id_task_group,
            content,
            due_date,
            done,
            created_at,
            updated_at
        )
        VALUES (?, ?, ?, 0, ?, ?);
    `, [idGroup, content, dueDate, now, now]);

    return result;
}

async function getAllTasks() {
    const db = await getDatabase();

    const result = await db.getAllAsync(`
        SELECT *
        FROM task;
    `);

    return result;
}

async function getPendingTasks() {
    const db = await getDatabase();

    const result = await db.getAllAsync(`
        SELECT *
        FROM task
        WHERE done = 0
        ORDER BY updated_at DESC;
    `);

    return result;
}

async function getCompletedTasks() {
    const db = await getDatabase();

    const result = await db.getAllAsync(`
        SELECT *
        FROM task
        WHERE done = 1
        ORDER BY updated_at DESC;
    `);

    return result;
}

async function updateProgressTask(id, done) {
    const db = await getDatabase();
    const now = Date.now();

    const result = await db.runAsync(
        `UPDATE task
        SET done = ?,  updated_at = ?
        WHERE id_task = ?`,
        [done, now, id]
    );

    return result;
}

async function deleteTask(id) {
    const db = await getDatabase();
    const result = await db.runAsync(`DELETE FROM task WHERE id_task = ?`, [id]);

    return result;
}

async function getNoteById(id) {
    const db = await getDatabase();
    const result = await db.getFirstAsync(`SELECT * FROM note WHERE id_note = ?`, [id]);

    return result;
}

async function updateNoteById(id, title, content) {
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

const TaskRepository = {
    createTask,

    getAllTasks,
    getPendingTasks,
    getCompletedTasks,

    updateProgressTask,

    deleteTask,
};

export default TaskRepository;