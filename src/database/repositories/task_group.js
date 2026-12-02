import { getDatabase } from "database/database";

async function createTaskGroup(name, color, icon) {
    const db = await getDatabase();
    const now = Date.now();

    const result = await db.runAsync(`
        INSERT INTO task_group (
            name,
            color,
            icon,
            created_at,
            updated_at
        )
        VALUES (?, ?, ?, ?, ?);
    `, [name, color, icon, now, now]);

    return result;
}

async function getTaskGroups() {
    const db = await getDatabase();

    const result = await db.getAllAsync(`
        SELECT
            task_group.*,
            (
                SELECT json_group_array(
                    json_object(
                        'id_task', t.id_task,
                        'content', t.content,
                        'done', t.done,
                        'due_date', t.due_date,
                        'created_at', t.created_at,
                        'updated_at', t.updated_at
                    )
                )
                FROM (
                    SELECT *
                    FROM task
                    WHERE task.id_task_group = task_group.id_task_group
                    ORDER BY done ASC
                ) AS t
            ) AS tasks
        FROM task_group;
    `);

    return result;
}

async function updateTaskGroup(id, name, color, icon) {
    const db = await getDatabase();
    const now = Date.now();

    const result = await db.runAsync(
        `UPDATE task_group
        SET name = ?, color = ?, icon = ?, updated_at = ?
        WHERE id_task_group = ?`,
        [name, color, icon, now, id]
    );

    return result;
}

async function deleteTaskGroup(id) {
    const db = await getDatabase();
    
    await db.runAsync(`DELETE FROM task WHERE id_task_group = ?`, [id]);
    const result = await db.runAsync(`DELETE FROM task_group WHERE id_task_group = ?`, [id]);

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

const TaskGroupRepository = {
    createTaskGroup,

    getTaskGroups,

    updateTaskGroup,

    deleteTaskGroup,
};

export default TaskGroupRepository;