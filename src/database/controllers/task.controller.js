import NotificationService from "notifications/notificationService";
import { taskRepository } from "repositories/task.repository";
import { dateToString } from "services/datetime";
import LocalStorage from "services/storage/LocalStorage";

function makeTitle(notifyBefore = 0) {
    if (notifyBefore == 0) return "La tarea ha expirado";
    return `La tarea expirará en ${notifyBefore} minutos`;
}

async function scheduleTaskNotification(content, dueDate) {
    const config = await LocalStorage.getConfig();
    const notifyBefore = config.tasks?.notifyBefore || 0;

    const dateObj = new Date(dueDate);
    dateObj.setMinutes(dateObj.getMinutes() - notifyBefore);

    const date = dateToString(dateObj, "YYYY-MM-DD");
    const time = dateToString(dateObj, "HH:mm:ss");

    return await NotificationService.createOnceNotification({
        title: makeTitle(notifyBefore),
        body: content,
        route: "/tasks",
        type: "redirect",
        date,
        time,
    });
}

export class TaskController {
    static async create(id_task_group, content, due_date = null) {
        const repository = taskRepository();

        try {
            const result = await repository.create({ id_task_group, content, due_date });

            if (due_date) {
                const newNotification = await scheduleTaskNotification(content, due_date);
                return await repository.update(result.id_task, {
                    id_notification: newNotification,
                });
            }

            return result;
        } catch (err) {
            console.log(err);
        }
    }

    static async updateProgress(id, done) {
        const repository = taskRepository();

        try {
            const task = await this.findById(id);
            if (!task) return null;

            const doneValue = done ? 1 : 0;

            if (task.due_date) {
                if (doneValue) {
                    if (task.id_notification) {
                        try {
                            await NotificationService.deleteNotification(task.id_notification);
                        } catch (error) {
                            console.log(error);
                        }
                    }

                    return await repository.update(id, {
                        done: doneValue,
                        id_notification: null,
                    });
                } else {
                    const newNotification = await scheduleTaskNotification(
                        task.content,
                        task.due_date
                    );

                    return await repository.update(id, {
                        done: doneValue,
                        id_notification: newNotification,
                    });
                }
            }

            return await repository.update(id, { done: doneValue });
        } catch (err) {
            console.log(err);
        }
    }

    static async delete(id) {
        const repository = taskRepository();

        try {
            const task = await this.findById(id);

            if (task?.id_notification) {
                try {
                    await NotificationService.deleteNotification(task.id_notification);
                } catch (error) {
                    console.log(error);
                }
            }

            return await repository.delete(id);
        } catch (err) {
            console.log(err);
        }
    }

    static async findAll() {
        const repository = taskRepository();

        try {
            return await repository.findAll();
        } catch (err) {
            console.log(err);
        }
    }

    static async findById(id) {
        const repository = taskRepository();

        try {
            return await repository.findById(id);
        } catch (err) {
            console.log(err);
        }
    }
}