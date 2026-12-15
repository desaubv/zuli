import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { defaults } from "./defaults";
import { recurringDateSchema } from "./recurring_date.schema";

export const taskGroupSchema = sqliteTable("task_group", {
    id_task_group: integer().notNull().primaryKey({ autoIncrement: true }),
    
    name: text().notNull().default("Grupo de tareas"),
    icon: text(),
    color: text().notNull().default("#0F766E"),

    ...defaults,

})