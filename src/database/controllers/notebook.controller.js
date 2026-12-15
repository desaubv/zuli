import { notebookRepository } from "repositories/notebook.repository";

export class NotebookController {
    static async create(title, color, icon) {
        const repository = notebookRepository();

        try {
            const result = await repository.create({ title, color, icon });
            return result;
        } catch (err) {
            console.log(err);
        }
    }

    static async update(id, title, color, icon) {
        const repository = notebookRepository();

        try {
            const result = await repository.update(id, { title, color, icon })
            return result;
        } catch (err) {
            console.log(err);
        }
    }

    static async delete(id) {
        const repository = notebookRepository();

        try {
            const result = await repository.delete(id);
            return result;
        } catch (err) {
            console.log(err);
        }
    }

    static async findAll() {
        const repository = notebookRepository();

        try {
            const results = await repository.findAllWithNotes();
            return results;
        } catch (err) {
            console.log(err);
        }
    }

}
