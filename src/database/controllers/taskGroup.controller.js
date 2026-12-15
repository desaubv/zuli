import { taskGroupRepository } from "repositories/taskGroup.repository";

export class TaskGroupController {
    static async create(name, color, icon) {
        const repository = taskGroupRepository();

        try {
            const result = await repository.create({ name, color, icon });
            return result;
        } catch (err) {
            console.log(err);
        }
    }

    static async update(id, name, color, icon) {
        const repository = taskGroupRepository();

        try {
            const result = await repository.update(id, { name, color, icon })
            return result;
        } catch (err) {
            console.log(err);
        }
    }

    static async delete(id) {
        const repository = taskGroupRepository();

        try {
            const result = await repository.delete(id);
            return result;
        } catch (err) {
            console.log(err);
        }
    }

    static async findAll() {
        const repository = taskGroupRepository();

        try {
            const results = await repository.findAllWithTasks();
            return results;
        } catch (err) {
            console.log(err);
        }
    }

}
