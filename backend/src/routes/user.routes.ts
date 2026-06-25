import { Router } from 'express';

import { userController } from '../controllers/user.controller';

import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.get(
    '/profile',
    authMiddleware,
    userController.getProfile
);

router.get(
    '/',
    authMiddleware,
    userController.getUsers
);

router.get(
    '/:id',
    authMiddleware,
    userController.getUserById
);

export default router;