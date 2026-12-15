import { Repository } from "./Repository.class";
import {
    recurringDateTimeSchema,
    type RecurringDateTimeRow,
} from "schemas/recurring_date_time.schema";
import { asc, eq } from "drizzle-orm";

class RecurringDateTimeRepository extends Repository<
    typeof recurringDateTimeSchema
> {
    constructor() {
        super("recurring_date_time", recurringDateTimeSchema);
    }

    async insertManyTimes(
        id_recurring_date: number,
        times: string[] = ["00:00"]
    ): Promise<RecurringDateTimeRow[]> {
        const db = await this.getDB();
        const schema = this.getSchema();
        const rows = times.map((time) => ({ id_recurring_date, time }));

        if (rows.length === 0) return [];

        return await db.insert(schema).values(rows).returning();
    }

    async findByRecurringDate(
        id_recurring_date: number
    ): Promise<RecurringDateTimeRow[]> {
        const db = await this.getDB();
        const schema = this.getSchema();

        return await db
            .select()
            .from(schema)
            .where(eq(schema.id_recurring_date, id_recurring_date))
            .orderBy(asc(schema.time));
    }

    async replaceForRecurringDate(
        id_recurring_date: number,
        times: string[] = []
    ): Promise<RecurringDateTimeRow[]> {
        const db = await this.getDB();
        const schema = this.getSchema();

        await db
            .delete(schema)
            .where(eq(schema.id_recurring_date, id_recurring_date));

        return await this.insertManyTimes(id_recurring_date, times);
    }
}

export function recurringDateTimeRepository(): RecurringDateTimeRepository {
    return new RecurringDateTimeRepository();
}
