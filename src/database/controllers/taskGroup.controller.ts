import {
    taskGroupRepository,
    type TaskGroupWithTasksRow,
} from "repositories/taskGroup.repository";
import type { TaskGroupRow } from "schemas/task_group.schema";

export class TaskGroupController {
    static async create(
        name: string,
        color: string,
        icon: string | null = null
    ): Promise<TaskGroupRow | undefined> {
        const repository = taskGroupRepository();

        try {
            const result = await repository.create({ name, color, icon });
            return result;
        } catch (err) {
            console.log(err);
            return undefined;
        }
    }

    static async update(
        id: number,
        name: string,
        color: string,
        icon: string | null = null
    ): Promise<TaskGroupRow | null | undefined> {
        const repository = taskGroupRepository();

        try {
            const result = await repository.update(id, { name, color, icon });
            return result;
        } catch (err) {
            console.log(err);
            return undefined;
        }
    }

    static async delete(id: number) {
        const repository = taskGroupRepository();

        try {
            const result = await repository.delete(id);
            return result;
        } catch (err) {
            console.log(err);
            return undefined;
        }
    }

    static async findAll(): Promise<TaskGroupWithTasksRow[] | undefined> {
        const repository = taskGroupRepository();

        try {
            const results = await repository.findAllWithTasks();
            return results;
        } catch (err) {
            console.log(err);
            return undefined;
        }
    }
}
