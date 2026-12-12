import * as Notifications from "expo-notifications";

const DEFAULT_CHANNEL_ID = "zuli_default";
let channelAvailable = false;

export async function initAndroidNotifications() {
    Notifications.setNotificationHandler({
        handleNotification: async () => ({
            shouldShowBanner: true,
            shouldShowList: true,
            shouldPlaySound: true,
            shouldSetBadge: false,
        }),
    });

    try {
        await Notifications.setNotificationChannelAsync(DEFAULT_CHANNEL_ID, {
            name: "Notificaciones",
            importance: Notifications.AndroidImportance.HIGH,
            vibrationPattern: [0, 250, 250, 250],
        });
        channelAvailable = true;
    } catch (error) {
        channelAvailable = false;
        console.warn("Canales deshabilitados en este entorno (Expo Go):", error?.message);
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        return status === "granted";
    }
    return true;
}

async function ensureCategoryForActions(notificationId, actions = []) {
    if (!Array.isArray(actions) || actions.length === 0) return undefined;

    const categoryId = `zuli_cat_${notificationId}`;
    try {
        await Notifications.setNotificationCategoryAsync(
            categoryId,
            actions.map((act) => ({
                identifier: act.identifier,
                buttonTitle: act.title,
                options: {
                    opensAppToForeground: act.opensApp ?? false,
                },
            }))
        );
        return categoryId;
    } catch (error) {
        console.warn("Categorías de acción no disponibles en Expo Go:", error?.message);
        return undefined;
    }
}

export async function scheduleAndroidNotification(notificationRow, triggerAtMs) {
    const actions = notificationRow.actions
        ? typeof notificationRow.actions === "string"
            ? JSON.parse(notificationRow.actions)
            : notificationRow.actions
        : [];

    const extraData = notificationRow.data
        ? typeof notificationRow.data === "string"
            ? JSON.parse(notificationRow.data)
            : notificationRow.data
        : {};

    const categoryIdentifier =
        notificationRow.type === "action"
            ? await ensureCategoryForActions(notificationRow.id_notification, actions)
            : undefined;

    const trigger = {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(triggerAtMs),
    };

    if (channelAvailable) {
        trigger.channelId = DEFAULT_CHANNEL_ID;
    }

    const osId = await Notifications.scheduleNotificationAsync({
        content: {
            title: notificationRow.title,
            body: notificationRow.body || "",
            categoryIdentifier,
            data: {
                id_notification: notificationRow.id_notification,
                type: notificationRow.type,
                route: notificationRow.route || null,
                payload: extraData,
            },
        },
        trigger,
    });

    return osId;
}

export async function cancelAndroidNotifications(scheduledEntries = []) {
    for (const entry of scheduledEntries) {
        const id = typeof entry === "string" ? entry : entry.id;
        if (id) {
            await Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
        }
    }
}
