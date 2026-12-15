import { Repository } from "./Repository.class";
import { recurringDateSchema } from "schemas/recurring_date.schema";

class RecurringDateRepository extends Repository<typeof recurringDateSchema> {
    constructor() {
        super("recurring_date", recurringDateSchema);
    }
}

export function recurringDateRepository(): RecurringDateRepository {
    return new RecurringDateRepository();
}
