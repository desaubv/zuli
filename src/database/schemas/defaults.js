import { integer } from "drizzle-orm/sqlite-core";

export const defaults = {
    created_at: integer("created_at")
        .$defaultFn(() => Date.now()),

    updated_at: integer("updated_at")
        .$defaultFn(() => Date.now())
        .$onUpdateFn(() => Date.now())
}