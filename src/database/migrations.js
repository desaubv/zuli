
import { getDatabase } from "./database";
import * as SQLite from "expo-sqlite";

export async function initializeDatabase() {
    const db = await getDatabase();
    const dropTables = false;

    dropTables ? await deleteAllTables(db) : null;
    await db.execAsync(`
        CREATE TABLE IF NOT EXISTS "notebook" (
            "id_notebook" INTEGER NOT NULL,
            "title" TEXT NOT NULL,
            "icon" TEXT NOT NULL,
            "color" TEXT NOT NULL,
            "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            "updated_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY("id_notebook")
        );

        CREATE TABLE IF NOT EXISTS "note" (
            "id_note" INTEGER NOT NULL,
            "id_notebook" INTEGER NOT NULL,
            "title" TEXT NOT NULL DEFAULT 'Sin título',
            "content" TEXT NOT NULL,
            "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            "updated_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY("id_note"),
            FOREIGN KEY ("id_notebook") REFERENCES "notebook"("id_notebook")
            ON UPDATE CASCADE ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS "task_group" (
            "id_task_group" INTEGER NOT NULL,
            "name" TEXT NOT NULL,
            "icon" TEXT,
            "color" TEXT NOT NULL,
            "created_at" DATETIME,
            "updated_at" DATETIME,
            PRIMARY KEY("id_task_group")
        );

        CREATE TABLE IF NOT EXISTS "task" (
            "id_task" INTEGER NOT NULL,
            "id_task_group" INTEGER NOT NULL,
            "content" TEXT NOT NULL,
            "done" BOOLEAN NOT NULL DEFAULT 0,
            "due_date" DATETIME,
            "created_at" DATETIME,
            "updated_at" DATETIME,
            PRIMARY KEY("id_task"),
            FOREIGN KEY ("id_task_group") REFERENCES "task_group"("id_task_group")
            ON UPDATE NO ACTION ON DELETE NO ACTION
        );

        CREATE TABLE IF NOT EXISTS "recurring_date" (
            "id_recurring_date" INTEGER NOT NULL,
            -- once, daily, weekly, weekdays, monthly, custom
            "type" TEXT NOT NULL,
            -- Cada cuantos se va a ejecutar, por ejemplo, si es daily, y este valor es 1, se repetirá uno si, uno no:
            -- 
            -- Si, no, si, no, ...
            "each" INTEGER DEFAULT 0,
            "start_date" DATE NOT NULL,
            -- Fecha en la que terminará la recurencia [OPCIONAL]
            "end_date" DATE,
            -- Parar a las n repeticiones
            "stop_at" INTEGER,
            "value" TEXT,
            PRIMARY KEY("id_recurring_date")
        );

        CREATE TABLE IF NOT EXISTS "recurring_date_time" (
            "id_recurring_date_time" INTEGER NOT NULL,
            "id_recurring_date" INTEGER NOT NULL,
            "time" TIME,
            PRIMARY KEY("id_recurring_date_time"),
            FOREIGN KEY ("id_recurring_date") REFERENCES "recurring_date"("id_recurring_date")
            ON UPDATE NO ACTION ON DELETE NO ACTION
        );

        CREATE TABLE IF NOT EXISTS "recurring_date_weekday" (
            "id_recurring_date_weekday" INTEGER NOT NULL,
            "recurring_date" INTEGER,
            -- Dia de la semana:
            -- 0 - Lunes
            -- 1 - Martes
            -- 2 - Miércoles
            -- . . .
            -- 6 - Domingo
            "day" INTEGER,
            PRIMARY KEY("id_recurring_date_weekday"),
            FOREIGN KEY ("recurring_date") REFERENCES "recurring_date"("id_recurring_date")
            ON UPDATE NO ACTION ON DELETE NO ACTION
        );

        CREATE TABLE IF NOT EXISTS "notification" (
            "id_notification" INTEGER NOT NULL,
            PRIMARY KEY("id_notification")
        );

    `);
}

const deleteAllTables = async (db) => {
    const tables = await db.getAllAsync(`
        SELECT name
        FROM sqlite_master
        WHERE type = 'table'
        AND name NOT LIKE 'sqlite_%';
    `);

    for (const table of tables) {
        await db.execAsync(`DROP TABLE IF EXISTS "${table.name}";`);
    }
};