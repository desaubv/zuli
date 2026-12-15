import { Platform } from "react-native";
import * as SQLite from "expo-sqlite";
import { drizzle, type ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";

import * as schema from "./schemas";

export type AppDatabase = ExpoSQLiteDatabase<typeof schema>;

let sqlite: SQLite.SQLiteDatabase | null = null;
let db: AppDatabase | null = null;
let dbPromise: Promise<AppDatabase> | null = null;

const DATABASE_NAME = "DEV_TEST_1";

async function configureSQLite(
    connection: SQLite.SQLiteDatabase
): Promise<void> {
    if (Platform.OS !== "web") {
        await connection.execAsync(`
            PRAGMA journal_mode = WAL;
            PRAGMA foreign_keys = ON;
        `);
    } else {
        await connection.execAsync(`PRAGMA foreign_keys = ON;`);
    }
}

export async function getDatabase(): Promise<AppDatabase> {
    if (db) return db;

    if (!dbPromise) {
        dbPromise = (async () => {
            sqlite = await SQLite.openDatabaseAsync(DATABASE_NAME);
            await configureSQLite(sqlite);

            db = drizzle(sqlite, { schema });
            return db;
        })().catch((error: unknown) => {
            sqlite = null;
            db = null;
            dbPromise = null;

            throw error;
        });
    }

    return dbPromise;
}

export async function testSQLite(): Promise<void> {
    try {
        const connection = await SQLite.openDatabaseAsync(DATABASE_NAME);
        const result = await connection.getFirstAsync<{ result: number }>(
            "SELECT 1 AS result"
        );
        console.log("SQLite OK:", result);
        await connection.closeAsync();
    } catch (error) {
        console.error("SQLite ERROR:", error);
    }
}

export async function resetDatabase(): Promise<AppDatabase> {
    if (sqlite) {
        await sqlite.closeAsync();
    }
    sqlite = null;
    db = null;
    dbPromise = null;

    await SQLite.deleteDatabaseAsync(DATABASE_NAME);
    return getDatabase();
}
