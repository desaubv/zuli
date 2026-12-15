
import { getDatabase } from "./database";
import { migrate } from "drizzle-orm/expo-sqlite/migrator";

import migrations from "./migrations/migrations";

let initializationPromise = null;

export async function initializeDatabase() {
    if (!initializationPromise) {
        initializationPromise = (async () => {
            const db = await getDatabase();

            await migrate(db, migrations);

            return db;
        })().catch(error => {
            initializationPromise = null;
            throw error;
        });
    }

    return initializationPromise;
}

export { getDatabase };
