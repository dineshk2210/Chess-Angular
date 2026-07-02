import { Request, Response, NextFunction } from 'express';

import { GameService } from '../services/game.service';

const gameService = new GameService();

export class GameController {

  async createGame(
    req: Request,
    res: Response,
    next: NextFunction
  ) {

    try {

      const {
        opponentId,
        playerColor,
        initialTime
      } = req.body;

      const game = await gameService.createGame(
        req.user!.id,
        opponentId,
        playerColor,
        initialTime
      );

      res.status(201).json({
        success: true,
        game
      });

    } catch (error) {

      next(error);

    }

  }

  async createLocalGame(
    req: Request,
    res: Response,
    next: NextFunction
  ) {

    try {

      const game = await gameService.createLocalGame(
        req.user!.id,
        req.body
      );

      res.status(201).json({
        success: true,
        game,
      });

    } catch (error) {

      next(error);

    }

  }

  async recordCompletedLocalGame(
    req: Request,
    res: Response,
    next: NextFunction
  ) {

    try {

      const game = await gameService.recordCompletedLocalGame(
        req.user!.id,
        req.body
      );

      res.status(201).json({
        success: true,
        game,
      });

    } catch (error) {

      next(error);

    }

  }

  async makeMove(
        req: Request,
        res: Response,
        next: NextFunction
    ) {

        try {

            const { from, to, promotion } = req.body;

            const gameId = req.params.id as string;

            const result = await gameService.makeMove(
                gameId,
                from,
                to,
                promotion
            );

            res.json({

                success: true,

                ...result,

            });

        }

        catch (error) {

            next(error);

        }

    }

    async getGame(
        req: Request,
        res: Response,
        next: NextFunction
    ) {

        try {

            const gameId = req.params.id as string;

            const game = await gameService.getGame(gameId);

            res.json({

                success: true,

                game,

            });

        } catch (error) {

            next(error);

        }

    }

    async resignGame(
        req: Request,
        res: Response,
        next: NextFunction
    ) {

        try {

            const result = await gameService.resignGame(
                req.params.id as string,
                req.user!.id
            );

            res.json({
                success: true,
                ...result,
            });

        } catch (error) {

            next(error);

        }

    }

    async getHistory(
        req: Request,
        res: Response,
        next: NextFunction
    ) {

        try {

            const history = await gameService.getGameHistory(
                req.user!.id
            );

            res.json({

                success: true,

                history,

            });

        }

        catch (error) {

            next(error);

        }

    }

    async saveGame(
        req: Request,
        res: Response,
        next: NextFunction
    ) {

        try {

            const game = await gameService.saveGame(
                req.params.id as string
            );

            res.json({

                success: true,

                game,

            });

        }

        catch (error) {

            next(error);

        }

    }

}

export const gameController = new GameController();
