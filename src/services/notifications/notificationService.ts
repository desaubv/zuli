import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import {
    notificationRepository,
    type NotificationWithScheduleRow,
} from "repositories/notification.repository";
import { recurringDateRepository } from "repositories/recurringDate.repository";
import { recurringDateTimeRepository } from "repositories/recurringDateTime.repository";
import type { RecurrenceType } from "schemas/recurring_date.schema";
import type { NotificationType } from "schemas/notification.schema";
import { computeNextOccurrences } from "./recurrenceEngine";
import notificationActions, {
    type NotificationActionHandler,
    type NotificationRawData,
} from "./notificationActions";
import {
    initAndroidNotifications,
    scheduleAndroidNotification,
    cancelAndroidNotifications,
    type ResolvedActionConfig,
    type ScheduledPlatformEntry,
} from "./platform/androidAdapter";
import {
    initWebNotifications,
    scheduleWebNotification,
    cancelWebNotifications,
    type NavigateHandler,
} from "./platform/webAdapter";

export interface NotificationActionInput {
    action?: string;
    identifier?: string;
    label?: string;
    title?: string;
    opensApp?: boolean;
}

export interface RecurrenceInput {
    type?: RecurrenceType;
    every?: number;
    jump?: number;
    start_date?: string | null;
    end_date?: string | null;
    stop_at?: number | null;
    value?: string | null;
    times?: string[];
}

export interface CreateNotificationParams {
    title: string;
    body?: string | null;
    type?: NotificationType;
    route?: string | null;
    data?: Record<string, unknown> | null;
    actions?: NotificationActionInput[] | null;
    recurrence?: RecurrenceInput;
}

export interface BaseNotificationParams {
    title: string;
    body?: string | null;
    type?: NotificationType;
    route?: string | null;
    data?: Record<string, unknown> | null;
    actions?: NotificationActionInput[] | null;
    time?: string | null;
    times?: string[] | null;
}

export interface CreateOnceNotificationParams extends BaseNotificationParams {
    date?: string | null;
}

export interface CreateRecurringNotificationParams
    extends BaseNotificationParams {
    start_date?: string | null;
    end_date?: string | null;
    stop_at?: number | null;
    every?: number;
    jump?: number;
}

export interface CreateWeeklyOrMonthlyNotificationParams
    extends CreateRecurringNotificationParams {
    days?: number[] | string | null;
}

export interface CreateYearlyNotificationParams
    extends CreateRecurringNotificationParams {
    dates?: string[] | string | null;
}

const WINDOW_SIZE = 10;
const actionHandlers = new Map<string, NotificationActionHandler>(
    Object.entries(notificationActions)
);
let routerNavigateFn: NavigateHandler | null = null;
let responseSubscription: Notifications.EventSubscription | null = null;

function getLocalDateString(dateObj = new Date()): string {
    const yyyy = dateObj.getFullYear();
    const mm = String(dateObj.getMonth() + 1).padStart(2, "0");
    const dd = String(dateObj.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
}

function resolveTimes(
    time?: string | null,
    times?: string[] | null
): string[] {
    if (Array.isArray(times) && times.length > 0) return times;
    if (typeof time === "string" && time.trim()) return [time.trim()];
    return ["09:00:00"];
}

function resolveValue(val?: number[] | string[] | string | null): string | null {
    if (Array.isArray(val)) return val.join(",");
    return val ?? null;
}

function resolveActionsConfig(
    actions?: NotificationActionInput[] | null
): ResolvedActionConfig[] | null | undefined {
    if (!Array.isArray(actions)) return actions;

    return actions.map((item) => {
        const actionKey = item.action || item.identifier || "";
        if (actionKey && !notificationActions[actionKey]) {
            console.warn(
                `La acción "${actionKey}" no existe en notificationActions.ts`
            );
        }

        return {
            identifier: actionKey,
            title: item.label || item.title || actionKey,
            opensApp: item.opensApp ?? false,
        };
    });
}

function parseScheduledList(serviceIdText?: string | null): ScheduledPlatformEntry[] {
    try {
        const parsed: unknown = JSON.parse(serviceIdText || "[]");
        return Array.isArray(parsed) ? (parsed as ScheduledPlatformEntry[]) : [];
    } catch {
        return [];
    }
}

async function cancelPlatformIds(
    scheduledEntries: ScheduledPlatformEntry[]
): Promise<void> {
    if (Platform.OS === "web") {
        cancelWebNotifications(scheduledEntries);
    } else if (Platform.OS === "android") {
        await cancelAndroidNotifications(scheduledEntries);
    }
}

async function schedulePlatformAt(
    notificationRow: NotificationWithScheduleRow,
    triggerAtMs: number
): Promise<string | null> {
    if (Platform.OS === "web") {
        return scheduleWebNotification(
            notificationRow,
            triggerAtMs,
            routerNavigateFn
        );
    }
    if (Platform.OS === "android") {
        return await scheduleAndroidNotification(notificationRow, triggerAtMs);
    }
    return null;
}

async function initNotifications({
    onNavigate,
}: { onNavigate?: NavigateHandler } = {}): Promise<boolean> {
    routerNavigateFn = onNavigate || null;

    let granted = false;
    if (Platform.OS === "web") {
        granted = await initWebNotifications();
    } else {
        granted = await initAndroidNotifications();
    }

    if (Platform.OS !== "web" && !responseSubscription) {
        responseSubscription =
            Notifications.addNotificationResponseReceivedListener(
                async (response) => {
                    const { actionIdentifier, notification } = response;
                    const data = (notification?.request?.content?.data ||
                        {}) as NotificationRawData;

                    if (
                        actionIdentifier &&
                        actionIdentifier !==
                            Notifications.DEFAULT_ACTION_IDENTIFIER
                    ) {
                        const handler = actionHandlers.get(actionIdentifier);
                        if (handler) {
                            await handler(data.payload || {}, data);
                        }
                        return;
                    }

                    if (
                        data.type === "redirect" &&
                        data.route &&
                        routerNavigateFn
                    ) {
                        routerNavigateFn(data.route, data.payload || {});
                    }
                }
            );
    }

    if (granted) {
        await syncAllNotifications();
    }

    return granted;
}

function registerActionHandler(
    actionIdentifier: string,
    handlerFn: NotificationActionHandler
): void {
    actionHandlers.set(actionIdentifier, handlerFn);
}

async function createNotification({
    title,
    body = null,
    type = "simple",
    route = null,
    data = null,
    actions = null,
    recurrence = { type: "once", start_date: null, times: ["09:00"] },
}: CreateNotificationParams): Promise<number> {
    const rdRepo = recurringDateRepository();
    const rdtRepo = recurringDateTimeRepository();
    const notifRepo = notificationRepository();

    const createdRd = await rdRepo.create({
        type: recurrence.type || "once",
        every: recurrence.every ?? 1,
        jump: recurrence.jump ?? 0,
        start_date: recurrence.start_date || getLocalDateString(),
        end_date: recurrence.end_date ?? null,
        stop_at: recurrence.stop_at ?? null,
        value: recurrence.value ?? null,
    });

    const idRecurringDate = createdRd.id_recurring_date;
    const times =
        Array.isArray(recurrence.times) && recurrence.times.length > 0
            ? recurrence.times
            : ["09:00"];

    await rdtRepo.insertManyTimes(idRecurringDate, times);

    const createdNotif = await notifRepo.createNotification({
        id_recurring_date: idRecurringDate,
        title,
        body,
        type,
        route,
        data,
        actions: resolveActionsConfig(actions),
        enabled: 1,
    });

    const idNotification = createdNotif.id_notification;
    await syncNotificationById(idNotification);

    return idNotification;
}

async function createOnceNotification({
    title,
    body = null,
    type = "simple",
    route = null,
    data = null,
    actions = null,
    date = null,
    time = null,
    times = null,
}: CreateOnceNotificationParams): Promise<number> {
    return createNotification({
        title,
        body,
        type,
        route,
        data,
        actions,
        recurrence: {
            type: "once",
            start_date: date || getLocalDateString(),
            times: resolveTimes(time, times),
        },
    });
}

async function createDailyNotification({
    title,
    body = null,
    type = "simple",
    route = null,
    data = null,
    actions = null,
    time = null,
    times = null,
    start_date = null,
    end_date = null,
    stop_at = null,
    every = 1,
    jump = 0,
}: CreateRecurringNotificationParams): Promise<number> {
    return createNotification({
        title,
        body,
        type,
        route,
        data,
        actions,
        recurrence: {
            type: "daily",
            start_date: start_date || getLocalDateString(),
            end_date,
            stop_at,
            every,
            jump,
            times: resolveTimes(time, times),
        },
    });
}

async function createWeeklyNotification({
    title,
    body = null,
    type = "simple",
    route = null,
    data = null,
    actions = null,
    days = null,
    time = null,
    times = null,
    start_date = null,
    end_date = null,
    stop_at = null,
    every = 1,
    jump = 0,
}: CreateWeeklyOrMonthlyNotificationParams): Promise<number> {
    return createNotification({
        title,
        body,
        type,
        route,
        data,
        actions,
        recurrence: {
            type: "weekly",
            value: resolveValue(days),
            start_date: start_date || getLocalDateString(),
            end_date,
            stop_at,
            every,
            jump,
            times: resolveTimes(time, times),
        },
    });
}

async function createMonthlyNotification({
    title,
    body = null,
    type = "simple",
    route = null,
    data = null,
    actions = null,
    days = null,
    time = null,
    times = null,
    start_date = null,
    end_date = null,
    stop_at = null,
    every = 1,
    jump = 0,
}: CreateWeeklyOrMonthlyNotificationParams): Promise<number> {
    return createNotification({
        title,
        body,
        type,
        route,
        data,
        actions,
        recurrence: {
            type: "monthly",
            value: resolveValue(days),
            start_date: start_date || getLocalDateString(),
            end_date,
            stop_at,
            every,
            jump,
            times: resolveTimes(time, times),
        },
    });
}

async function createYearlyNotification({
    title,
    body = null,
    type = "simple",
    route = null,
    data = null,
    actions = null,
    dates = null,
    time = null,
    times = null,
    start_date = null,
    end_date = null,
    stop_at = null,
    every = 1,
    jump = 0,
}: CreateYearlyNotificationParams): Promise<number> {
    return createNotification({
        title,
        body,
        type,
        route,
        data,
        actions,
        recurrence: {
            type: "yearly",
            value: resolveValue(dates),
            start_date: start_date || getLocalDateString(),
            end_date,
            stop_at,
            every,
            jump,
            times: resolveTimes(time, times),
        },
    });
}

async function syncNotificationById(idNotification: number): Promise<void> {
    const notifRepo = notificationRepository();
    const row = await notifRepo.findByIdWithSchedule(idNotification);
    if (!row) return;

    const nowMs = Date.now();
    const currentScheduled = parseScheduledList(row.service_id);

    if (!row.enabled) {
        if (currentScheduled.length > 0) {
            await cancelPlatformIds(currentScheduled);
            await notifRepo.updateSchedulingState(idNotification, {
                service_id: [],
                execution_count: row.execution_count || 0,
                eval_index: row.eval_index || 0,
                last_scheduled_at: row.last_scheduled_at || null,
            });
        }
        return;
    }

    const stillPending = currentScheduled.filter((item) => item.at > nowMs);
    const missingSlots = Math.max(0, WINDOW_SIZE - stillPending.length);

    if (missingSlots === 0) {
        if (stillPending.length !== currentScheduled.length) {
            await notifRepo.updateSchedulingState(idNotification, {
                service_id: stillPending,
                execution_count: row.execution_count || 0,
                eval_index: row.eval_index || 0,
                last_scheduled_at: row.last_scheduled_at || null,
            });
        }
        return;
    }

    const { timestamps, nextExecutionCount, nextEvalIndex, lastScheduledAt } =
        computeNextOccurrences(row, {
            nowMs,
            maxCount: missingSlots,
        });

    const newlyScheduled: ScheduledPlatformEntry[] = [];
    for (const ts of timestamps) {
        const osId = await schedulePlatformAt(row, ts);
        if (osId) {
            newlyScheduled.push({ id: osId, at: ts });
        }
    }

    await notifRepo.updateSchedulingState(idNotification, {
        service_id: [...stillPending, ...newlyScheduled],
        execution_count: nextExecutionCount,
        eval_index: nextEvalIndex,
        last_scheduled_at: lastScheduledAt,
    });
}

async function syncAllNotifications(): Promise<void> {
    const notifRepo = notificationRepository();
    const rows = await notifRepo.findEnabledWithSchedule();
    for (const row of rows) {
        await syncNotificationById(row.id_notification);
    }
}

async function toggleNotification(
    idNotification: number,
    enabled: boolean | number
): Promise<void> {
    const notifRepo = notificationRepository();
    await notifRepo.setEnabled(idNotification, enabled);
    await syncNotificationById(idNotification);
}

async function deleteNotification(idNotification: number): Promise<void> {
    const notifRepo = notificationRepository();
    const rdRepo = recurringDateRepository();

    const row = await notifRepo.findByIdWithSchedule(idNotification);
    if (row) {
        const scheduled = parseScheduledList(row.service_id);
        await cancelPlatformIds(scheduled);
        await notifRepo.delete(idNotification);
        if (row.id_recurring_date) {
            await rdRepo.delete(row.id_recurring_date);
        }
    }
}

const NotificationService = {
    initNotifications,
    registerActionHandler,
    createNotification,
    createOnceNotification,
    createDailyNotification,
    createWeeklyNotification,
    createMonthlyNotification,
    createYearlyNotification,
    syncNotificationById,
    syncAllNotifications,
    toggleNotification,
    deleteNotification,
};

export default NotificationService;
