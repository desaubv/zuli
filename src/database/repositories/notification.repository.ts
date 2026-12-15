import { Repository } from "./Repository.class";
import {
    notificationSchema,
    type NotificationRow,
    type NotificationType,
} from "schemas/notification.schema";
import { recurringDateSchema } from "schemas/recurring_date.schema";
import { recurringDateTimeSchema } from "schemas/recurring_date_time.schema";
import { desc, eq, getTableColumns, sql } from "drizzle-orm";

export interface CreateNotificationInput {
    id_recurring_date: number;
    service_id?: string | unknown[];
    title?: string;
    body?: string | null;
    type?: NotificationType | string;
    route?: string | null;
    data?: unknown;
    actions?: unknown;
    enabled?: number | boolean;
}

export interface UpdateNotificationInput {
    title: string;
    body?: string | null;
    type?: NotificationType | string;
    route?: string | null;
    data?: unknown;
    actions?: unknown;
    enabled?: number | boolean;
}

export interface UpdateSchedulingStateInput {
    service_id: string | unknown[];
    execution_count: number;
    eval_index: number;
    last_scheduled_at: number | null;
}

export interface NotificationWithScheduleRow extends NotificationRow {
    recurrence_type: string | null;
    every: number | null;
    jump: number | null;
    start_date: string | null;
    end_date: string | null;
    stop_at: number | null;
    recurrence_value: string | null;
    times: string;
}

function serializeField(value: unknown): string | null {
    if (value === undefined || value === null) return null;
    return typeof value === "string" ? value : JSON.stringify(value);
}

class NotificationRepository extends Repository<typeof notificationSchema> {
    constructor() {
        super("notification", notificationSchema);
    }

    async createNotification({
        id_recurring_date,
        service_id = "[]",
        title = "Notificación sin título",
        body = null,
        type = "simple",
        route = null,
        data = null,
        actions = null,
        enabled = 1,
    }: CreateNotificationInput): Promise<NotificationRow> {
        return await this.create({
            id_recurring_date,
            service_id:
                typeof service_id === "string"
                    ? service_id
                    : JSON.stringify(service_id),
            title,
            body,
            type,
            route,
            data: serializeField(data),
            actions: serializeField(actions),
            enabled: enabled ? 1 : 0,
        });
    }

    private _baseScheduleSelect(db: Awaited<ReturnType<Repository<typeof notificationSchema>["getDB"]>>) {
        const n = this.getSchema();

        return db
            .select({
                ...getTableColumns(n),
                recurrence_type: recurringDateSchema.type,
                every: recurringDateSchema.every,
                jump: recurringDateSchema.jump,
                start_date: recurringDateSchema.start_date,
                end_date: recurringDateSchema.end_date,
                stop_at: recurringDateSchema.stop_at,
                recurrence_value: recurringDateSchema.value,
                times: sql<string>`(
                    SELECT json_group_array(time)
                    FROM (
                        SELECT rdt.time AS time
                        FROM ${recurringDateTimeSchema} AS rdt
                        WHERE rdt.id_recurring_date = ${sql.raw('"notification"."id_recurring_date"')}
                        ORDER BY rdt.time ASC
                    )
                )`.as("times"),
            })
            .from(n)
            .leftJoin(
                recurringDateSchema,
                eq(recurringDateSchema.id_recurring_date, n.id_recurring_date)
            );
    }

    async findAllWithSchedule(): Promise<NotificationWithScheduleRow[]> {
        const db = await this.getDB();
        const n = this.getSchema();
        return await this._baseScheduleSelect(db).orderBy(
            desc(n.id_notification)
        );
    }

    async findEnabledWithSchedule(): Promise<NotificationWithScheduleRow[]> {
        const db = await this.getDB();
        const n = this.getSchema();
        return await this._baseScheduleSelect(db).where(eq(n.enabled, 1));
    }

    async findByIdWithSchedule(
        id: number
    ): Promise<NotificationWithScheduleRow | null> {
        const db = await this.getDB();
        const n = this.getSchema();
        const result = await this._baseScheduleSelect(db)
            .where(eq(n.id_notification, id))
            .limit(1);

        return result[0] ?? null;
    }

    async updateNotification(
        id: number,
        fields: UpdateNotificationInput
    ): Promise<NotificationRow | null> {
        return await this.update(id, {
            title: fields.title,
            body: fields.body ?? null,
            type: fields.type ?? "simple",
            route: fields.route ?? null,
            data: serializeField(fields.data),
            actions: serializeField(fields.actions),
            enabled: fields.enabled ? 1 : 0,
        });
    }

    async updateSchedulingState(
        id: number,
        {
            service_id,
            execution_count,
            eval_index,
            last_scheduled_at,
        }: UpdateSchedulingStateInput
    ): Promise<NotificationRow | null> {
        return await this.update(id, {
            service_id:
                typeof service_id === "string"
                    ? service_id
                    : JSON.stringify(service_id),
            execution_count,
            eval_index,
            last_scheduled_at,
        });
    }

    async setEnabled(
        id: number,
        enabled: number | boolean
    ): Promise<NotificationRow | null> {
        return await this.update(id, { enabled: enabled ? 1 : 0 });
    }
}

export function notificationRepository(): NotificationRepository {
    return new NotificationRepository();
}
