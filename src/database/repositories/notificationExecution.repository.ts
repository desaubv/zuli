import { Repository } from "./Repository.class";
import { notificationExecutionSchema } from "schemas/notification_execution.schema";

class NotificationExecutionRepository extends Repository<
    typeof notificationExecutionSchema
> {
    constructor() {
        super("notification_execution", notificationExecutionSchema);
    }
}

export function notificationExecutionRepository(): NotificationExecutionRepository {
    return new NotificationExecutionRepository();
}
