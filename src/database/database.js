import { Platform } from "react-native";
import * as SQLite from "expo-sqlite";
import { drizzle } from "drizzle-orm/expo-sqlite";

import * as schema from "./schemas";

let sqlite = null;
let db = null;
let dbPromise = null;

const DATABASE_NAME = "DEV_TEST_1";

async function configureSQLite(connection) {
    if (Platform.OS !== "web") {
        await connection.execAsync(`
            PRAGMA journal_mode = WAL;
            PRAGMA foreign_keys = ON;
        `);
    } else {
        await connection.execAsync(`PRAGMA foreign_keys = ON;`);
    }
}

export async function getDatabase() {
    if (db) return db;

    if (!dbPromise) {
        dbPromise = (async () => {
            sqlite = await SQLite.openDatabaseAsync(DATABASE_NAME);
            await configureSQLite(sqlite);

            db = drizzle(sqlite, { schema });
            return db;
        })().catch((error) => {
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
        const connection = await SQLite.openDatabaseAsync(DATABASE_NAME);
        const result = await connection.getFirstAsync("SELECT 1 AS result");
        console.log("SQLite OK:", result);
        await connection.closeAsync();
    } catch (error) {
        console.error("SQLite ERROR:", error);
    }
}

export async function resetDatabase() {
    if (sqlite) {
        await sqlite.closeAsync();
    }
    sqlite = null;
    db = null;
    dbPromise = null;

    await SQLite.deleteDatabaseAsync(DATABASE_NAME);
    return getDatabase();
}