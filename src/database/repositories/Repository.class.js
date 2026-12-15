import { getDatabase } from "database/database";
import { eq } from "drizzle-orm";


export class Repository {
    constructor(tableName, schema) {
        this.tableName = tableName;
        this.schema = schema;
        this.db = null;
    }

    // Getter de tableName
    getTableName() {
        return this.tableName;
    }

    // Getter de schema
    getSchema() {
        return this.schema;
    }

    // Obtener objeto de DB
    async getDB() {
        if (!this.db) {
            this.db = await getDatabase();
        }

        return this.db;
    }

    // Obtener el nombre del campo del id principal
    _getIdFieldName() {
        return `id_${this.getTableName()}`;
    }

    // [C] Crear nuevo elemento
    async create(data) {
        const db = await this.getDB();
        const schema = this.getSchema();

        const result = await db.insert(schema)
            .values(data)
            .returning();

        return result[0];
    }
 
    // [R] Leer todos
    async findAll() {
        const db = await this.getDB();
        const schema = this.getSchema();

        return await db.select()
            .from(schema);
    }

    // [R] Leer uno en particular
    async findById(id) {        
        const db = await this.getDB();
        const schema = this.getSchema();
        const idFieldName = this._getIdFieldName();
        
        
        const result = await db.select()
        .from(schema)
        .where(eq(schema[idFieldName], id))
        .limit(1);

        return result[0] ?? null;
    }

    // [U] Actualizar elemento
    async update(id, data) {
        const db = await this.getDB();
        const schema = this.getSchema();
        const idFieldName = this._getIdFieldName();
        
        const result = await db.update(schema)
            .set(data)
            .where(eq(schema[idFieldName], id))
            .returning();

        return result[0] ?? null;
    }

    // [D] Eliminar elemento
    async delete(id) {
        const db = await this.getDB();
        const schema = this.getSchema();
        const idFieldName = this._getIdFieldName();
        
        return await db.delete(schema)
            .where(eq(schema[idFieldName], id));
    }
}