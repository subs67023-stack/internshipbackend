const prisma = require('../utils/prisma');

const createNote = async (req, res) => {
    const { board_id, content } = req.body;
    const user_id = req.user.id;

    try {
        const note = await prisma.note.create({
            data: {
                board_id,
                content,
                updated_by: user_id,
            },
        });
        res.status(201).json(note);
    } catch (error) {
        res.status(500).json({ message: 'Failed to create note', error: error.message });
    }
};

const updateNote = async (req, res) => {
    const { id } = req.params;
    const { content } = req.body;
    const user_id = req.user.id;

    try {
        const note = await prisma.note.update({
            where: { id },
            data: {
                content,
                updated_by: user_id,
            },
        });
        res.json(note);
    } catch (error) {
        res.status(500).json({ message: 'Failed to update note', error: error.message });
    }
};

const deleteNote = async (req, res) => {
    const { id } = req.params;

    try {
        await prisma.note.delete({ where: { id } });
        res.json({ message: 'Note deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to delete note', error: error.message });
    }
};

module.exports = { createNote, updateNote, deleteNote };
