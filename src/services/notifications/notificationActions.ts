export interface NotificationActionPayload {
    taskId?: number;
    [key: string]: unknown;
}

export interface NotificationRawData {
    id_notification?: number;
    type?: string;
    route?: string | null;
    payload?: NotificationActionPayload;
    [key: string]: unknown;
}

export type NotificationActionHandler = (
    payload: NotificationActionPayload,
    rawData: NotificationRawData
) => Promise<void>;

const notificationActions: Record<string, NotificationActionHandler> = {
    pause_task: async (payload) => {
        console.log("Pausando tarea:", payload.taskId);
    },

    complete_task: async (payload) => {
        console.log("Completando tarea:", payload.taskId);
    },

    snooze_10m: async (_payload, rawData) => {
        console.log("Posponiendo notificación:", rawData.id_notification);
    },
};

export default notificationActions;
