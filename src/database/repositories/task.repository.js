import { taskSchema } from "schemas/task.schema";
import { Repository } from "./Repository.class";

class TaskRepository extends Repository {
    constructor() {
        super("task", taskSchema);
    }
}

export function taskRepository() {
    return new TaskRepository();
}