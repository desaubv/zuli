import { Repository } from "./Repository.class";
import { taskGroupSchema } from "schemas/task_group.schema";

class TaskGroupRepository extends Repository {
    constructor() {
        super("task_group", taskGroupSchema);
    }
}

export function taskGroupRepository() {
    return new TaskGroupRepository();
}