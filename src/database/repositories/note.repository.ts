import { noteSchema } from "schemas/index";
import { Repository } from "./Repository.class";

class NoteRepository extends Repository<typeof noteSchema> {
    constructor() {
        super("note", noteSchema);
    }
}

export function noteRepository(): NoteRepository {
    return new NoteRepository();
}
