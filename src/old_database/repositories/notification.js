import { getDatabase } from "database/database";

async function insertNotification({
    id_recurring_date = null,
    service_id = "[]",
    title = "Notificación sin título",
    body = null,
    type = "simple",
    route = null,
    data = null,
    actions = null,
    enabled = 1,
}) {
    const db = await getDatabase();
    const now = new Date().toISOString();

    const serializedServiceId =
        typeof service_id === "string" ? service_id : JSON.stringify(service_id);
    const serializedData =
        data && typeof data !== "string" ? JSON.stringify(data) : data;
    const serializedActions =
        actions && typeof actions !== "string" ? JSON.stringify(actions) : actions;

    return await db.runAsync(
        `INSERT INTO notification (
            id_recurring_date, service_id, title, body, type, route, data, actions, enabled, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        [
            id_recurring_date,
            serializedServiceId,
            title,
            body,
            type,
            route,
            serializedData,
            serializedActions,
            enabled ? 1 : 0,
            now,
            now,
        ]
    );
}

async function getNotifications() {
    const db = await getDatabase();
    return await db.getAllAsync(`
        SELECT
            n.*,
            rd.type AS recurrence_type,
            rd.every,
            rd.jump,
            rd.start_date,
            rd.end_date,
            rd.stop_at,
            rd.value AS recurrence_value,
            (
                SELECT json_group_array(rdt.time)
                FROM recurring_date_time rdt
                WHERE rdt.id_recurring_date = n.id_recurring_date
                ORDER BY rdt.time ASC
            ) AS times
        FROM notification n
        LEFT JOIN recurring_date rd ON rd.id_recurring_date = n.id_recurring_date
        ORDER BY n.id_notification DESC;
    `);
}

async function getEnabledNotificationsWithSchedule() {
    const db = await getDatabase();
    return await db.getAllAsync(`
        SELECT
            n.*,
            rd.type AS recurrence_type,
            rd.every,
            rd.jump,
            rd.start_date,
            rd.end_date,
            rd.stop_at,
            rd.value AS recurrence_value,
            (
                SELECT json_group_array(rdt.time)
                FROM recurring_date_time rdt
                WHERE rdt.id_recurring_date = n.id_recurring_date
                ORDER BY rdt.time ASC
            ) AS times
        FROM notification n
        LEFT JOIN recurring_date rd ON rd.id_recurring_date = n.id_recurring_date
        WHERE n.enabled = 1;
    `);
}

async function getNotificationById(id) {
    const db = await getDatabase();
    return await db.getFirstAsync(
        `SELECT
            n.*,
            rd.type AS recurrence_type,
            rd.every,
            rd.jump,
            rd.start_date,
            rd.end_date,
            rd.stop_at,
            rd.value AS recurrence_value,
            (
                SELECT json_group_array(rdt.time)
                FROM recurring_date_time rdt
                WHERE rdt.id_recurring_date = n.id_recurring_date
                ORDER BY rdt.time ASC
            ) AS times
         FROM notification n
         LEFT JOIN recurring_date rd ON rd.id_recurring_date = n.id_recurring_date
         WHERE n.id_notification = ?;`,
        [id]
    );
}

async function updateNotification(id, fields) {
    const db = await getDatabase();
    const now = new Date().toISOString();

    const serializedData =
        fields.data !== undefined && fields.data !== null && typeof fields.data !== "string"
            ? JSON.stringify(fields.data)
            : fields.data ?? null;
    const serializedActions =
        fields.actions !== undefined && fields.actions !== null && typeof fields.actions !== "string"
            ? JSON.stringify(fields.actions)
            : fields.actions ?? null;

    return await db.runAsync(
        `UPDATE notification
         SET title = ?, body = ?, type = ?, route = ?, data = ?, actions = ?, enabled = ?, updated_at = ?
         WHERE id_notification = ?;`,
        [
            fields.title,
            fields.body ?? null,
            fields.type ?? "simple",
            fields.route ?? null,
            serializedData,
            serializedActions,
            fields.enabled ? 1 : 0,
            now,
            id,
        ]
    );
}

async function updateSchedulingState(
    id,
    { service_id, execution_count, eval_index, last_scheduled_at }
) {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const serializedServiceId =
        typeof service_id === "string" ? service_id : JSON.stringify(service_id);

    return await db.runAsync(
        `UPDATE notification
         SET service_id = ?, execution_count = ?, eval_index = ?, last_scheduled_at = ?, updated_at = ?
         WHERE id_notification = ?;`,
        [serializedServiceId, execution_count, eval_index, last_scheduled_at, now, id]
    );
}

async function setNotificationEnabled(id, enabled) {
    const db = await getDatabase();
    const now = new Date().toISOString();
    return await db.runAsync(
        `UPDATE notification SET enabled = ?, updated_at = ? WHERE id_notification = ?;`,
        [enabled ? 1 : 0, now, id]
    );
}

async function deleteNotification(id) {
    const db = await getDatabase();
    return await db.runAsync(
        `DELETE FROM notification WHERE id_notification = ?;`,
        [id]
    );
}

const NotificationRepository = {
    insertNotification,
    getNotifications,
    getEnabledNotificationsWithSchedule,
    getNotificationById,
    updateNotification,
    updateSchedulingState,
    setNotificationEnabled,
    deleteNotification,
};

export default NotificationRepository;
