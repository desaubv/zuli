import type { NotificationWithScheduleRow } from "repositories/notification.repository";
import type {
    ResolvedActionConfig,
    ScheduledPlatformEntry,
} from "./androidAdapter";

export type NavigateHandler = (
    route: string,
    payload: Record<string, unknown>
) => void;

const activeTimers = new Map<string, ReturnType<typeof setTimeout>>();
const MAX_TIMEOUT_MS = 2147483647;

export async function initWebNotifications(): Promise<boolean> {
    if (typeof window === "undefined" || !("Notification" in window)) {
        return false;
    }

    if (Notification.permission === "default") {
        const perm = await Notification.requestPermission();
        return perm === "granted";
    }

    return Notification.permission === "granted";
}

async function showWebNotificationNow(
    notificationRow: NotificationWithScheduleRow,
    onNavigate?: NavigateHandler | null
): Promise<void> {
    if (typeof window === "undefined" || Notification.permission !== "granted") {
        return;
    }

    const actions: ResolvedActionConfig[] = notificationRow.actions
        ? typeof notificationRow.actions === "string"
            ? (JSON.parse(notificationRow.actions) as ResolvedActionConfig[])
            : (notificationRow.actions as unknown as ResolvedActionConfig[])
        : [];

    const extraData: Record<string, unknown> = notificationRow.data
        ? typeof notificationRow.data === "string"
            ? (JSON.parse(notificationRow.data) as Record<string, unknown>)
            : (notificationRow.data as unknown as Record<string, unknown>)
        : {};

    if ("serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) {
            await reg.showNotification(notificationRow.title, {
                body: notificationRow.body || "",
                data: {
                    id_notification: notificationRow.id_notification,
                    type: notificationRow.type,
                    route: notificationRow.route || null,
                    payload: extraData,
                },
                actions:
                    notificationRow.type === "action"
                        ? actions.map((a) => ({
                              action: a.identifier,
                              title: a.title,
                          }))
                        : [],
            } as NotificationOptions);
            return;
        }
    }

    const notif = new Notification(notificationRow.title, {
        body: notificationRow.body || "",
    });

    notif.onclick = () => {
        window.focus();
        if (
            notificationRow.type === "redirect" &&
            notificationRow.route &&
            onNavigate
        ) {
            onNavigate(notificationRow.route, extraData);
        }
        notif.close();
    };
}

export function scheduleWebNotification(
    notificationRow: NotificationWithScheduleRow,
    triggerAtMs: number,
    onNavigate?: NavigateHandler | null
): string | null {
    const delay = triggerAtMs - Date.now();
    if (delay <= 0 || delay > MAX_TIMEOUT_MS) return null;

    const timerKey = `web_${notificationRow.id_notification}_${triggerAtMs}`;
    if (activeTimers.has(timerKey)) {
        clearTimeout(activeTimers.get(timerKey));
    }

    const timeoutId = setTimeout(() => {
        activeTimers.delete(timerKey);
        void showWebNotificationNow(notificationRow, onNavigate);
    }, delay);

    activeTimers.set(timerKey, timeoutId);
    return timerKey;
}

export function cancelWebNotifications(
    scheduledEntries: Array<string | ScheduledPlatformEntry> = []
): void {
    for (const entry of scheduledEntries) {
        const key = typeof entry === "string" ? entry : entry.id;
        if (key && activeTimers.has(key)) {
            clearTimeout(activeTimers.get(key));
            activeTimers.delete(key);
        }
    }
}
