import { Router } from 'express';

import { gameController } from '../controllers/game.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.post(
    '/',
    authMiddleware,
    gameController.createGame
);

router.get(
    '/history',
    authMiddleware,
    gameController.getHistory
);

router.post(
    '/local-completed',
    authMiddleware,
    gameController.recordCompletedLocalGame
);

router.post(
    '/local-started',
    authMiddleware,
    gameController.createLocalGame
);

router.put(
    '/:id/move',
    authMiddleware,
    gameController.makeMove
);

router.get(
    '/:id',
    authMiddleware,
    gameController.getGame
);

router.put(
    '/:id/resign',
    authMiddleware,
    gameController.resignGame
);

router.put(
    '/:id/save',
    authMiddleware,
    gameController.saveGame
);

export default router;
