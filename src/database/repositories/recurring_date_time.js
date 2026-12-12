import { getDatabase } from "database/database";

async function insertTime(id_recurring_date, time = "00:00") {
    const db = await getDatabase();
    return await db.runAsync(
        `INSERT INTO recurring_date_time (id_recurring_date, time)
         VALUES (?, ?);`,
        [id_recurring_date, time]
    );
}

async function insertManyTimes(id_recurring_date, times = ["00:00"]) {
    const db = await getDatabase();
    const insertedIds = [];

    for (const time of times) {
        const res = await db.runAsync(
            `INSERT INTO recurring_date_time (id_recurring_date, time)
             VALUES (?, ?);`,
            [id_recurring_date, time]
        );
        insertedIds.push(res.lastInsertRowId);
    }

    return insertedIds;
}

async function getTimesByRecurringDate(id_recurring_date) {
    const db = await getDatabase();
    return await db.getAllAsync(
        `SELECT * FROM recurring_date_time
         WHERE id_recurring_date = ?
         ORDER BY time ASC;`,
        [id_recurring_date]
    );
}

async function replaceTimesForRecurringDate(id_recurring_date, times = []) {
    const db = await getDatabase();
    await db.runAsync(
        `DELETE FROM recurring_date_time WHERE id_recurring_date = ?;`,
        [id_recurring_date]
    );
    return await insertManyTimes(id_recurring_date, times);
}

async function deleteTime(id) {
    const db = await getDatabase();
    return await db.runAsync(
        `DELETE FROM recurring_date_time WHERE id_recurring_date_time = ?;`,
        [id]
    );
}

const RecurringDateTimeRepository = {
    insertTime,
    insertManyTimes,
    getTimesByRecurringDate,
    replaceTimesForRecurringDate,
    deleteTime,
};

export default RecurringDateTimeRepository;
