import { getDatabase, type AppDatabase } from "./database";
import { migrate } from "drizzle-orm/expo-sqlite/migrator";

import migrations from "./migrations/migrations";

let initializationPromise: Promise<AppDatabase> | null = null;

export async function initializeDatabase(): Promise<AppDatabase> {
    if (!initializationPromise) {
        initializationPromise = (async () => {
            const db = await getDatabase();
            await migrate(db, migrations);
            return db;
        })().catch((error: unknown) => {
            initializationPromise = null;
            throw error;
        });
    }

    return initializationPromise;
}

export { getDatabase, type AppDatabase };
