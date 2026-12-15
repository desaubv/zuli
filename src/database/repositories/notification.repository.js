import { Repository } from "./Repository.class";
import { notificationSchema } from "schemas/notification.schema";

class NotificationRepository extends Repository {
    constructor() {
        super("notification", notificationSchema);
    }
}

export function notificationRepository() {
    return new NotificationRepository();
}