const express = require('express');
const { createBoard, getUserBoards, getBoardById, inviteMember } = require('../controllers/boardController');
const { createSnapshot, getSnapshots } = require('../controllers/snapshotController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.post('/', createBoard);
router.get('/', getUserBoards);
router.get('/:id', getBoardById);
router.post('/:id/invite', inviteMember);
router.post('/:id/snapshots', createSnapshot);
router.get('/:id/snapshots', getSnapshots);

module.exports = router;
