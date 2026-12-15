import { Repository } from "./Repository.class";
import { notificationExecutionSchema } from "schemas/notification_execution.schema";

class NotificationExecutionRepository extends Repository {
    constructor() {
        super("note", notificationExecutionSchema);
    }
}

export function notificationExecutionRepository() {
    return new NotificationExecutionRepository();
}