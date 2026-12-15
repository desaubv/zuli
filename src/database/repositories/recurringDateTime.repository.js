import { noteSchema } from "schemas/index";
import { Repository } from "./Repository.class";
import { recurringDateTimeSchema } from "schemas/recurring_date_time.schema";

class RecurringDateTimeRepository extends Repository {
    constructor() {
        super("recurring_date_time", recurringDateTimeSchema);
    }
}

export function recurringDateTimeRepository() {
    return new RecurringDateTimeRepository();
}