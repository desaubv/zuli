import { noteSchema } from "schemas/index";
import { Repository } from "./Repository.class";

class NoteRepository extends Repository {
    constructor() {
        super("note", noteSchema);
    }
}

export function noteRepository() {
    return new NoteRepository();
}