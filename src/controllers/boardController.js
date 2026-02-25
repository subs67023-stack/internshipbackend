const prisma = require('../utils/prisma');

const createBoard = async (req, res) => {
    const { title, visibility } = req.body;
    const owner_id = req.user.id;

    try {
        const board = await prisma.board.create({
            data: {
                title,
                visibility: visibility || 'private',
                owner_id,
                members: {
                    create: {
                        user_id: owner_id,
                        role: 'owner',
                    },
                },
                notes: {
                    create: {
                        content: '',
                        updated_by: owner_id,
                    },
                },
            },
            include: {
                members: true,
                notes: true,
            },
        });

        res.status(201).json(board);
    } catch (error) {
        res.status(500).json({ message: 'Failed to create board', error: error.message });
    }
};

const getUserBoards = async (req, res) => {
    const user_id = req.user.id;

    try {
        const boards = await prisma.board.findMany({
            where: {
                members: {
                    some: {
                        user_id: user_id,
                    },
                },
            },
            include: {
                owner: {
                    select: { name: true, email: true },
                },
            },
        });

        res.json(boards);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch boards', error: error.message });
    }
};

const getBoardById = async (req, res) => {
    const { id } = req.params;
    const user_id = req.user.id;

    try {
        const board = await prisma.board.findUnique({
            where: { id },
            include: {
                members: {
                    include: {
                        user: { select: { id: true, name: true, email: true } },
                    },
                },
                notes: true,
                tasks: true,
            },
        });

        if (!board) {
            return res.status(404).json({ message: 'Board not found' });
        }

        const isMember = board.members.some((m) => m.user_id === user_id);
        if (!isMember && board.visibility === 'private') {
            return res.status(403).json({ message: 'Access denied' });
        }

        res.json(board);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch board', error: error.message });
    }
};

const inviteMember = async (req, res) => {
    const { id: board_id } = req.params;
    const { email, role } = req.body;
    const current_user_id = req.user.id;

    try {
        const board = await prisma.board.findUnique({
            where: { id: board_id },
            include: { members: true },
        });

        if (!board) return res.status(404).json({ message: 'Board not found' });

        const currentUserMember = board.members.find((m) => m.user_id === current_user_id);
        if (!currentUserMember || (currentUserMember.role !== 'owner' && currentUserMember.role !== 'editor')) {
            return res.status(403).json({ message: 'Permission denied to invite members' });
        }

        const targetUser = await prisma.user.findUnique({ where: { email } });
        if (!targetUser) return res.status(404).json({ message: 'User not found' });

        const existingMember = board.members.find((m) => m.user_id === targetUser.id);
        if (existingMember) return res.status(400).json({ message: 'User is already a member' });

        await prisma.boardMember.create({
            data: {
                board_id,
                user_id: targetUser.id,
                role: role || 'viewer',
            },
        });

        res.json({ message: 'Member invited successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to invite member', error: error.message });
    }
};

module.exports = { createBoard, getUserBoards, getBoardById, inviteMember };
