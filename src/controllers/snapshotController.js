const prisma = require('../utils/prisma');

const createSnapshot = async (req, res) => {
    const { id: board_id } = req.params;

    try {
        const board = await prisma.board.findUnique({
            where: { id: board_id },
            include: {
                notes: true,
                tasks: true,
            },
        });

        if (!board) return res.status(404).json({ message: 'Board not found' });

        const snapshotData = JSON.stringify({
            title: board.title,
            notes: board.notes,
            tasks: board.tasks,
        });

        const snapshot = await prisma.boardSnapshot.create({
            data: {
                board_id,
                snapshot_data: snapshotData,
            },
        });

        res.status(201).json(snapshot);
    } catch (error) {
        res.status(500).json({ message: 'Failed to create snapshot', error: error.message });
    }
};

const getSnapshots = async (req, res) => {
    const { board_id } = req.params;

    try {
        const snapshots = await prisma.boardSnapshot.findMany({
            where: { board_id },
            orderBy: { created_at: 'desc' },
        });
        res.json(snapshots);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch snapshots', error: error.message });
    }
};

module.exports = { createSnapshot, getSnapshots };
