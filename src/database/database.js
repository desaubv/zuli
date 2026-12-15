
import * as SQLite from "expo-sqlite";
import { drizzle } from "drizzle-orm/expo-sqlite";

import * as schema from "./schemas";

let sqlite = null;
let db = null;
let dbPromise = null;

const DATABASE_NAME = "DEV_TEST_1";

export async function getDatabase() {
    if (db) return db;

    if (!dbPromise) {
        dbPromise = (async () => {
            sqlite = await SQLite.openDatabaseAsync(DATABASE_NAME);

            await sqlite.execAsync(`
                PRAGMA journal_mode = WAL;
                PRAGMA foreign_keys = ON;
            `);

            db = drizzle(sqlite, { schema });

            return db;
        })().catch(error => {
            sqlite = null;
            db = null;
            dbPromise = null;

            throw error;
        });
    }

    return dbPromise;
}

export async function testSQLite() {
    try {
        const db = await SQLite.openDatabaseAsync(DATABASE_NAME);

        const result = await db.getFirstAsync(
            "SELECT 1 AS result"
        );

        console.log("SQLite OK:", result);

        await db.closeAsync();
    } catch (error) {
        console.error("SQLite ERROR:", error);
    }
}

export async function resetDatabase() {
    await SQLite.deleteDatabaseAsync(DATABASE_NAME);

    const db = await SQLite.openDatabaseAsync(DATABASE_NAME);

    await db.execAsync(`
        PRAGMA journal_mode = WAL;
        PRAGMA foreign_keys = ON;
    `);

    return db;
}