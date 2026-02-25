const prisma = require('../utils/prisma');

const socketHandler = (io) => {
    io.on('connection', (socket) => {
        console.log('New client connected:', socket.id);

        socket.on('join_board', async ({ board_id, user_id }) => {
            // Basic check: is user a member?
            const member = await prisma.boardMember.findFirst({
                where: { board_id, user_id }
            });

            if (member) {
                socket.join(board_id);
                console.log(`User ${user_id} joined board ${board_id}`);

                // Broadcast presence
                socket.to(board_id).emit('presence_update', {
                    user_id,
                    status: 'online'
                });
            }
        });

        socket.on('leave_board', ({ board_id, user_id }) => {
            socket.leave(board_id);
            console.log(`User ${user_id} left board ${board_id}`);

            socket.to(board_id).emit('presence_update', {
                user_id,
                status: 'offline'
            });
        });

        socket.on('note_update', (data) => {
            // data: { board_id, note_id, content, updated_by }
            socket.to(data.board_id).emit('note_update', data);
        });

        socket.on('task_update', (data) => {
            // data: { board_id, task_id, status, ... }
            socket.to(data.board_id).emit('task_update', data);
        });

        socket.on('disconnect', () => {
            console.log('Client disconnected:', socket.id);
        });
    });
};

module.exports = socketHandler;
