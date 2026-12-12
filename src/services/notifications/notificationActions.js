// Diccionario centralizado: { [actionName]: async (payload, rawData) => void }
const notificationActions = {
    pause_task: async (payload) => {
        console.log("Pausando tarea:", payload.taskId);
    },

    complete_task: async (payload) => {
        console.log("Completando tarea:", payload.taskId);
    },

    snooze_10m: async (payload, rawData) => {
        console.log("Posponiendo notificación:", rawData.id_notification);
    },
};

export default notificationActions;
