import {
    notebookRepository,
    type NotebookWithNotesRow,
} from "repositories/notebook.repository";
import type { NotebookRow } from "schemas/notebook.schema";

export class NotebookController {
    static async create(
        title: string,
        color: string,
        icon: string
    ): Promise<NotebookRow | undefined> {
        const repository = notebookRepository();

        try {
            const result = await repository.create({ title, color, icon });
            return result;
        } catch (err) {
            console.log(err);
            return undefined;
        }
    }

    static async update(
        id: number,
        title: string,
        color: string,
        icon: string
    ): Promise<NotebookRow | null | undefined> {
        const repository = notebookRepository();

        try {
            const result = await repository.update(id, { title, color, icon });
            return result;
        } catch (err) {
            console.log(err);
            return undefined;
        }
    }

    static async delete(id: number) {
        const repository = notebookRepository();

        try {
            const result = await repository.delete(id);
            return result;
        } catch (err) {
            console.log(err);
            return undefined;
        }
    }

    static async findAll(): Promise<NotebookWithNotesRow[] | undefined> {
        const repository = notebookRepository();

        try {
            const results = await repository.findAllWithNotes();
            return results;
        } catch (err) {
            console.log(err);
            return undefined;
        }
    }
}
