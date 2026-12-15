import { getTableColumns, sql } from "drizzle-orm";
import { Repository } from "./Repository.class";
import { taskGroupSchema } from "schemas/task_group.schema";
import { taskSchema } from "schemas/task.schema";

class TaskGroupRepository extends Repository {
    constructor() {
        super("task_group", taskGroupSchema);
    }

    // Obtener todos los grupos con sus respectivas tareas en JSON
    async findAllWithTasks() {
        const db = await this.getDB();
        const taskGroup = this.getSchema();

        return await db.select({
            ...getTableColumns(taskGroup),

            tasks: sql`
                (
                    SELECT json_group_array(
                        json_object(
                            'id_task', t.id_task,
                            'content', t.content,
                            'done', t.done,
                            'due_date', t.due_date,
                            'created_at', t.created_at,
                            'updated_at', t.updated_at
                        )
                    )
                    FROM (
                        SELECT *
                        FROM ${taskSchema}
                        WHERE ${taskSchema.id_task_group} = ${sql.raw('"task_group"."id_task_group"')}
                        ORDER BY ${taskSchema.done} ASC
                    ) AS t
                )
            `.as("tasks")
        }).from(taskGroup);
    }
}

export function taskGroupRepository() {
    return new TaskGroupRepository();
}