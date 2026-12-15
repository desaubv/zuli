import { getDatabase } from "database/database";
import { dateToString, timestampToDate } from "services/datetime";
import NotificationService from "services/notifications/notificationService";
import LocalStorage from "services/storage/LocalStorage";


function makeTitle(notifyBefore = 0) {
    if (notifyBefore == 0) return "La tarea ha expirado";
    return `La tarea expirará en ${notifyBefore} minutos`;
}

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
        VALUES 
            (?, ?, ?, 0, ?, ?);
    `, [idGroup, content, dueDate, now, now]);

    if (dueDate) {
        const config = await LocalStorage.getConfig();
        const notifyBefore = config.tasks?.notifyBefore || 0;

        const dateObj = new Date(dueDate);
        dateObj.setMinutes(dateObj.getMinutes() - notifyBefore);

        const date = dateToString(dateObj, "YYYY-MM-DD");
        const time = dateToString(dateObj, "HH:mm:ss");

        const now = Date.now();

        const newNotification = await NotificationService.createOnceNotification({
            title: makeTitle(notifyBefore),
            body: content,
            route: "/tasks",

            date: date,
            time: time
        });

        await db.runAsync(
            `UPDATE task
                SET 
                    id_notification = ?,  
                    updated_at = ?
                WHERE 
                    id_task = ?`,
            [newNotification, now, result.lastInsertRowId]
        );
    }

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

    const task = await db.getFirstAsync("SELECT * FROM task WHERE id_task = ?", [id]);
    if (task.due_date) {
        if (done) {
            if (task.id_notification) {
                try {
                    NotificationService.deleteNotification(task.id_notification);
                } catch (error) {
                    console.log(error);
                }
            }
        } else {
            const config = await LocalStorage.getConfig();
            const notifyBefore = config.tasks?.notifyBefore || 0;

            const dateObj = new Date(task.due_date);
            dateObj.setMinutes(dateObj.getMinutes() - notifyBefore);

            const date = dateToString(dateObj, "YYYY-MM-DD");
            const time = dateToString(dateObj, "HH:mm:ss");

            const newNotification = await NotificationService.createOnceNotification({
                title: makeTitle(notifyBefore),
                body: task.content,
                route: "/tasks",

                date: date,
                time: time
            });

            const result = await db.runAsync(
                `UPDATE task
                SET 
                    done = ?, 
                    id_notification = ?, 
                    updated_at = ?
                WHERE 
                    id_task = ?`,
                [done, newNotification, now, id]
            );

            return result;
        }
    }

    const result = await db.runAsync(
        `UPDATE task
        SET 
            done = ?,  
            updated_at = ?
        WHERE 
            id_task = ?`,
        [done, now, id]
    );
    return result;
}

async function deleteTask(id) {
    const db = await getDatabase();
    const task = await db.getFirstAsync("SELECT * FROM task WHERE id_task = ?", [id]);

    if (task.id_notification) {
        try {
            NotificationService.deleteNotification(task.id_notification);
        } catch (error) {
            console.log(error);
        }
    }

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