import { getDatabase } from "database/database";

function getLocalDateString(dateObj = new Date()) {
    const yyyy = dateObj.getFullYear();
    const mm = String(dateObj.getMonth() + 1).padStart(2, "0");
    const dd = String(dateObj.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
}

async function insertRecurringDate({
    type = "once",
    every = 1,
    jump = 0,
    start_date,
    end_date = null,
    stop_at = null,
    value = null,
}) {
    const db = await getDatabase();
    const startDateValue = start_date || getLocalDateString();

    const result = await db.runAsync(
        `INSERT INTO recurring_date (type, every, jump, start_date, end_date, stop_at, value)
         VALUES (?, ?, ?, ?, ?, ?, ?);`,
        [type, every, jump, startDateValue, end_date, stop_at, value]
    );

    return result;
}

async function getRecurringDates() {
    const db = await getDatabase();
    return await db.getAllAsync(`
        SELECT
            recurring_date.*,
            (
                SELECT json_group_array(
                    json_object(
                        'id_recurring_date_time', rdt.id_recurring_date_time,
                        'id_recurring_date', rdt.id_recurring_date,
                        'time', rdt.time
                    )
                )
                FROM recurring_date_time rdt
                WHERE rdt.id_recurring_date = recurring_date.id_recurring_date
                ORDER BY rdt.time ASC
            ) AS times
        FROM recurring_date;
    `);
}

async function getRecurringDateById(id) {
    const db = await getDatabase();
    return await db.getFirstAsync(
        `SELECT * FROM recurring_date WHERE id_recurring_date = ?;`,
        [id]
    );
}

async function updateRecurringDate(
    id,
    { type, every, jump, start_date, end_date = null, stop_at = null, value = null }
) {
    const db = await getDatabase();
    return await db.runAsync(
        `UPDATE recurring_date
         SET type = ?, every = ?, jump = ?, start_date = ?, end_date = ?, stop_at = ?, value = ?
         WHERE id_recurring_date = ?;`,
        [type, every, jump, start_date, end_date, stop_at, value, id]
    );
}

async function deleteRecurringDate(id) {
    const db = await getDatabase();
    return await db.runAsync(
        `DELETE FROM recurring_date WHERE id_recurring_date = ?;`,
        [id]
    );
}

const RecurringDateRepository = {
    insertRecurringDate,
    getRecurringDates,
    getRecurringDateById,
    updateRecurringDate,
    deleteRecurringDate,
};

export default RecurringDateRepository;
