
import { getDatabase } from "./database";
import * as SQLite from "expo-sqlite";

export async function initializeDatabase() {
    const db = await getDatabase();
    const dropTables = false;

    dropTables ? await deleteAllTables(db) : null;
    await db.execAsync(`
        ---------------------------------------------------
        ---                  notebook                   ---
        ---------------------------------------------------
        CREATE TABLE IF NOT EXISTS notebook ( 
            id_notebook          INTEGER NOT NULL  PRIMARY KEY  ,
            title                TEXT NOT NULL DEFAULT 'Libro'   ,
            icon                 TEXT NOT NULL DEFAULT 'Book'   ,
            color                TEXT NOT NULL DEFAULT '0F766E'   ,
            created_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP   ,
            updated_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP   
        );

        ---------------------------------------------------
        ---                    note                     ---
        ---------------------------------------------------
        CREATE TABLE IF NOT EXISTS note ( 
            id_note              INTEGER NOT NULL  PRIMARY KEY  ,
            id_notebook          INTEGER NOT NULL    ,
            title                TEXT NOT NULL DEFAULT 'Sin título'   ,
            content              TEXT NOT NULL DEFAULT ''   ,
            created_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP   ,
            updated_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP   ,
            FOREIGN KEY ( id_notebook ) REFERENCES notebook( id_notebook ) ON DELETE CASCADE ON UPDATE CASCADE
        );

        ---------------------------------------------------
        ---               recurring_date                ---
        ---------------------------------------------------
        CREATE TABLE IF NOT EXISTS recurring_date ( 
            id_recurring_date    INTEGER NOT NULL  PRIMARY KEY  ,
            type                 TEXT NOT NULL DEFAULT 'once'   ,
            every                INTEGER NOT NULL DEFAULT 1   ,
            jump                 INTEGER NOT NULL DEFAULT 0   ,
            start_date           TEXT NOT NULL DEFAULT CURRENT_DATE   ,
            end_date             TEXT     ,
            stop_at              INTEGER     ,
            value                TEXT     ,
            CHECK ( type IN ('once', 'daily', 'weekly', 'monthly', 'yearly') ),
            CHECK ( every >= 1 ),
            CHECK ( jump >= 0 ),
            CHECK ( stop_at IS NULL OR stop_at > 0 ),
            CHECK ( end_date IS NULL OR end_date >= start_date )
        );

        ---------------------------------------------------
        ---                notification                 ---
        ---------------------------------------------------
        CREATE TABLE IF NOT EXISTS notification ( 
            id_notification      INTEGER NOT NULL  PRIMARY KEY  ,
            id_recurring_date    INTEGER     ,
            service_id           TEXT NOT NULL    ,
            title                TEXT NOT NULL DEFAULT 'Notificación sin título'   ,
            body                 TEXT     ,
            type                 TEXT NOT NULL DEFAULT 'simple'   ,
            route                TEXT     ,
            data                 TEXT     ,
            actions              TEXT     ,
            enabled              INTEGER NOT NULL DEFAULT 1   ,
            created_at           TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP   ,
            updated_at           TEXT     ,
            FOREIGN KEY ( id_recurring_date ) REFERENCES recurring_date( id_recurring_date ) ON DELETE CASCADE ON UPDATE CASCADE
        );

        ---------------------------------------------------
        ---           notification_execution            ---
        ---------------------------------------------------
        CREATE TABLE IF NOT EXISTS notification_execution ( 
            id_notification_execution INTEGER NOT NULL  PRIMARY KEY  ,
            id_notification      INTEGER NOT NULL    ,
            scheduled_at         TEXT NOT NULL    ,
            executed_at          TEXT     ,
            status               TEXT NOT NULL DEFAULT 'pending'   ,
            platform_id          TEXT     ,
            FOREIGN KEY ( id_notification ) REFERENCES notification( id_notification ) ON DELETE CASCADE ON UPDATE CASCADE,
            CHECK ( 
                    status IN (
                        'pending',
                        'scheduled',
                        'delivered',
                        'completed',
                        'cancelled',
                        'failed') )
        );

        ---------------------------------------------------
        ---             recurring_date_time             ---
        ---------------------------------------------------
        CREATE TABLE IF NOT EXISTS recurring_date_time ( 
            id_recurring_date_time INTEGER NOT NULL  PRIMARY KEY  ,
            id_recurring_date    INTEGER NOT NULL    ,
            time                 TEXT NOT NULL DEFAULT '00:00'   ,
            FOREIGN KEY ( id_recurring_date ) REFERENCES recurring_date( id_recurring_date ) ON DELETE CASCADE ON UPDATE CASCADE
        );

        ---------------------------------------------------
        ---                 task_group                  ---
        ---------------------------------------------------
        CREATE TABLE IF NOT EXISTS task_group ( 
            id_task_group        INTEGER NOT NULL  PRIMARY KEY  ,
            name                 TEXT NOT NULL DEFAULT 'Grupo de Tareas'   ,
            icon                 TEXT     ,
            color                TEXT NOT NULL DEFAULT '#0F766E'   ,
            created_at           DATETIME     ,
            updated_at           DATETIME     
        );

        ---------------------------------------------------
        ---                    task                     ---
        ---------------------------------------------------
        CREATE TABLE IF NOT EXISTS task ( 
            id_task              INTEGER NOT NULL  PRIMARY KEY  ,
            id_task_group        INTEGER NOT NULL    ,
            content              TEXT NOT NULL DEFAULT ''   ,
            done                 NUMERIC NOT NULL DEFAULT 0   ,
            due_date             DATETIME     ,
            id_notification      INTEGER     ,
            created_at           DATETIME     ,
            updated_at           DATETIME     ,
            FOREIGN KEY ( id_task_group ) REFERENCES task_group( id_task_group ) ON DELETE CASCADE ON UPDATE CASCADE,
            FOREIGN KEY ( id_notification ) REFERENCES notification( id_notification ) ON DELETE CASCADE ON UPDATE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_recurring_date_time
        ON recurring_date_time(id_recurring_date);

        CREATE INDEX IF NOT EXISTS idx_notification_execution_notification
        ON notification_execution(id_notification);

        CREATE INDEX IF NOT EXISTS idx_notification_execution_status
        ON notification_execution(status);

        CREATE INDEX IF NOT EXISTS idx_notification_execution_date
        ON notification_execution(scheduled_at);

        CREATE UNIQUE INDEX IF NOT EXISTS idx_notification_execution_unique
        ON notification_execution(id_notification, scheduled_at);

        CREATE INDEX IF NOT EXISTS idx_notification_enabled
        ON notification(enabled);

        CREATE INDEX IF NOT EXISTS idx_notification_service
        ON notification(service_id);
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
        try{

            await db.execAsync(`DROP TABLE IF EXISTS "${table.name}";`);
        }catch(err){

        }
    }
};