const prisma = require('../utils/prisma');

const createTask = async (req, res) => {
    const { board_id, title, description, assigned_to, due_date } = req.body;

    try {
        const task = await prisma.task.create({
            data: {
                board_id,
                title,
                description,
                assigned_to,
                due_date: due_date ? new Date(due_date) : null,
            },
        });
        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({ message: 'Failed to create task', error: error.message });
    }
};

const updateTask = async (req, res) => {
    const { id } = req.params;
    const { title, description, assigned_to, status, due_date } = req.body;

    try {
        const task = await prisma.task.update({
            where: { id },
            data: {
                title,
                description,
                assigned_to,
                status,
                due_date: due_date ? new Date(due_date) : null,
            },
        });
        res.json(task);
    } catch (error) {
        res.status(500).json({ message: 'Failed to update task', error: error.message });
    }
};

const deleteTask = async (req, res) => {
    const { id } = req.params;

    try {
        await prisma.task.delete({ where: { id } });
        res.json({ message: 'Task deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to delete task', error: error.message });
    }
};

module.exports = { createTask, updateTask, deleteTask };
