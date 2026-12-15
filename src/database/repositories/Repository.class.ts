import { getDatabase, type AppDatabase } from "database/database";
import { eq } from "drizzle-orm";
import type { SQLiteColumn, SQLiteTable } from "drizzle-orm/sqlite-core";

export class Repository<TTable extends SQLiteTable> {
    readonly tableName: string;
    readonly schema: TTable;
    protected db: AppDatabase | null = null;

    constructor(tableName: string, schema: TTable) {
        this.tableName = tableName;
        this.schema = schema;
    }

    getTableName(): string {
        return this.tableName;
    }

    getSchema(): TTable {
        return this.schema;
    }

    async getDB(): Promise<AppDatabase> {
        if (!this.db) {
            this.db = await getDatabase();
        }

        return this.db;
    }

    protected _getIdFieldName(): string {
        return `id_${this.getTableName()}`;
    }

    protected _getIdColumn(): SQLiteColumn {
        const idFieldName = this._getIdFieldName();
        return (this.schema as unknown as Record<string, SQLiteColumn>)[
            idFieldName
        ];
    }

    async create(data: TTable["$inferInsert"]): Promise<TTable["$inferSelect"]> {
        const db = await this.getDB();
        const schema = this.getSchema();

        const result = await db.insert(schema).values(data).returning();
        return result[0] as TTable["$inferSelect"];
    }

    async findAll(): Promise<TTable["$inferSelect"][]> {
        const db = await this.getDB();
        const schema = this.getSchema();

        return (await db.select().from(schema)) as TTable["$inferSelect"][];
    }

    async findById(id: number): Promise<TTable["$inferSelect"] | null> {
        const db = await this.getDB();
        const schema = this.getSchema();
        const idColumn = this._getIdColumn();

        const result = await db
            .select()
            .from(schema)
            .where(eq(idColumn, id))
            .limit(1);

        return (result[0] as TTable["$inferSelect"] | undefined) ?? null;
    }

    async update(
        id: number,
        data: Partial<TTable["$inferInsert"]>
    ): Promise<TTable["$inferSelect"] | null> {
        const db = await this.getDB();
        const schema = this.getSchema();
        const idColumn = this._getIdColumn();

        const result = await db
            .update(schema)
            .set(data)
            .where(eq(idColumn, id))
            .returning();

        return (result[0] as TTable["$inferSelect"] | undefined) ?? null;
    }

    async delete(id: number) {
        const db = await this.getDB();
        const schema = this.getSchema();
        const idColumn = this._getIdColumn();

        return await db.delete(schema).where(eq(idColumn, id));
    }
}
