import {
    Request,
    Response,
    NextFunction
} from 'express';

import { UserService } from '../services/user.service';

const userService = new UserService();

export class UserController {

    async getProfile(
        req: Request,
        res: Response,
        next: NextFunction
    ) {

        try {

            const user =
                await userService.getProfile(
                    req.user!.id
                );

            res.json({

                success: true,

                user,

            });

        }

        catch (error) {

            next(error);

        }

    }

    async getUsers(
        req: Request,
        res: Response,
        next: NextFunction
    ) {

        try {

            const users = await userService.getAllUsers(
                req.user!.id
            );

            res.json({
                success: true,
                users,
            });

        } catch (error) {

            next(error);

        }

    }

    async getUserById(
        req: Request,
        res: Response,
        next: NextFunction
    ) {

        try {

            const user = await userService.getUserById(
                req.params.id as string
            );

            res.json({
                success: true,
                user,
            });

        } catch (error) {

            next(error);

        }

    }

}

export const userController =
    new UserController();