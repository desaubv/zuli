import { Repository } from "./Repository.class";
import { recurringDateSchema } from "schemas/recurring_date.schema";

class RecurringDateRepository extends Repository {
    constructor() {
        super("recurring_date", recurringDateSchema);
    }
}

export function recurringDateRepository() {
    return new RecurringDateRepository();
}