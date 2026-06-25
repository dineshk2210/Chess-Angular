import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';

const authService = new AuthService();

export class AuthController {

    async signup(
        req: Request,
        res: Response,
        next: NextFunction
    ) {

        try {

            const result = await authService.signup(req.body);

            res.status(201).json({

                success: true,

                ...result,

            });

        } catch (error) {

            next(error);

        }

    }

    async login(
        req: Request,
        res: Response,
        next: NextFunction
    ) {

        try {

            const result = await authService.login(req.body);

            res.json({

                success: true,

                ...result,

            });

        } catch (error) {

            next(error);

        }

    }

    async me(
        req: Request,
        res: Response,
        next: NextFunction
    ) {

        try {

            const result = await authService.getCurrentUser(
                req.user!.id
            );

            res.json({
                success: true,
                user: result
            });

        } catch (error) {

            next(error);

        }

    }

}

export const authController = new AuthController();