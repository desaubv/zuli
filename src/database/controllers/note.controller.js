import { noteRepository } from "repositories/note.repository";

export class NoteController {
    static async create(idNotebook) {
        const repository = noteRepository();

        try {
            const result = await repository.create({ id_notebook: idNotebook, title: "", content: "" });
            return result;
        } catch (err) {
            console.log(err);
        }
    }

    static async findById(id) {
        const repository = noteRepository();      
        
        try {
            const result = await repository.findById(id);
            return result;
        } catch (err) {
            console.log(err);
        }
    }

    static async update(id, title, content) {
        const repository = noteRepository();

        try {
            const result = await repository.update(id, { title, content })
            return result;
        } catch (err) {
            console.log(err);
        }
    }

    static async delete(id) {
        const repository = noteRepository();

        try {
            const result = await repository.delete(id);
            return result;
        } catch (err) {
            console.log(err);
        }
    }
}

