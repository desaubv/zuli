import { noteRepository } from "repositories/note.repository";
import type { NoteRow } from "schemas/note.schema";

export class NoteController {
    static async create(idNotebook: number): Promise<NoteRow | undefined> {
        const repository = noteRepository();

        try {
            const result = await repository.create({
                id_notebook: idNotebook,
                title: "",
                content: "",
            });
            return result;
        } catch (err) {
            console.log(err);
            return undefined;
        }
    }

    static async findById(id: number): Promise<NoteRow | null | undefined> {
        const repository = noteRepository();

        try {
            const result = await repository.findById(id);
            return result;
        } catch (err) {
            console.log(err);
            return undefined;
        }
    }

    static async update(
        id: number,
        title: string,
        content: string
    ): Promise<NoteRow | null | undefined> {
        const repository = noteRepository();

        try {
            const result = await repository.update(id, { title, content });
            return result;
        } catch (err) {
            console.log(err);
            return undefined;
        }
    }

    static async delete(id: number) {
        const repository = noteRepository();

        try {
            const result = await repository.delete(id);
            return result;
        } catch (err) {
            console.log(err);
            return undefined;
        }
    }
}
