import { taskSchema } from "schemas/task.schema";
import { Repository } from "./Repository.class";

class TaskRepository extends Repository<typeof taskSchema> {
    constructor() {
        super("task", taskSchema);
    }
}

export function taskRepository(): TaskRepository {
    return new TaskRepository();
}
