import { Chess } from 'chess.js';
import { Repository } from 'typeorm';

import { AppDataSource } from '../config/datasource';

import { Game } from '../entities/game.entity';
import { Move } from '../entities/move.entity';
import { User } from '../entities/user.entity';

import { AppError } from '../exceptions/AppError';

import { PlayerColor } from '../enums/player-color.enum';
import { GameStatus } from '../enums/game-status.enum';
import { CompletedLocalGameDto } from '../dto/game/completed-local-game.dto';

export class GameService {
  private readonly gameRepository: Repository<Game>;
  private readonly userRepository: Repository<User>;
  private readonly moveRepository: Repository<Move>;

  constructor() {
    this.gameRepository = AppDataSource.getRepository(Game);
    this.userRepository = AppDataSource.getRepository(User);
    this.moveRepository = AppDataSource.getRepository(Move);
  }
  async createGame(
    currentUserId: string,
    opponentId: string,
    playerColor: 'white' | 'black' | 'random',
    initialTime: number
    ) {

    const currentUser = await this.userRepository.findOne({
        where: {
        id: currentUserId,
        },
    });

    if (!currentUser) {
        throw new AppError(404, 'Current user not found');
    }

    const opponent = await this.userRepository.findOne({
        where: {
        id: opponentId,
        },
    });

    if (!opponent) {
        throw new AppError(404, 'Opponent not found');
    }

    const chess = new Chess();

    let whitePlayerName: string;
    let blackPlayerName: string;

    if (playerColor === 'random') {

        if (Math.random() < 0.5) {
        whitePlayerName = currentUser.username;
        blackPlayerName = opponent.username;
        } else {
        whitePlayerName = opponent.username;
        blackPlayerName = currentUser.username;
        }

    } else if (playerColor === 'white') {

        whitePlayerName = currentUser.username;
        blackPlayerName = opponent.username;

    } else {

        whitePlayerName = opponent.username;
        blackPlayerName = currentUser.username;

    }

    const game = this.gameRepository.create({

        userId: currentUserId,

        localWhitePlayerName: whitePlayerName,

        localBlackPlayerName: blackPlayerName,

        currentTurn: PlayerColor.WHITE,

        status: GameStatus.ACTIVE,

        fen: chess.fen(),

        initialTime,

        whiteRemainingTime: initialTime * 60,

        blackRemainingTime: initialTime * 60,

    });

    await this.gameRepository.save(game);

    return game;
    }

    async createLocalGame(
        userId: string,
        input: {
            whitePlayerName: string;
            blackPlayerName: string;
            initialTime: number;
            fen: string;
            currentTurn: 'white' | 'black';
            whiteRemainingTime: number;
            blackRemainingTime: number;
        }
    ) {

        const currentUser = await this.userRepository.findOne({
            where: {
                id: userId,
            },
        });

        if (!currentUser) {
            throw new AppError(404, 'Current user not found');
        }

        const game = this.gameRepository.create({
            userId,
            currentTurn:
                input.currentTurn === 'white'
                    ? PlayerColor.WHITE
                    : PlayerColor.BLACK,
            status: GameStatus.ACTIVE,
            fen: input.fen,
            initialTime: input.initialTime,
            whiteRemainingTime: input.whiteRemainingTime,
            blackRemainingTime: input.blackRemainingTime,
            isLocalGame: true,
            localWhitePlayerName: input.whitePlayerName,
            localBlackPlayerName: input.blackPlayerName,
            duration: 0,
            ratingChange: 0,
        });

        await this.gameRepository.save(game);

        return game;
    }

    async makeMove(
        gameId: string,
        from: string,
        to: string,
        promotion = 'q'
    ) {

        const game = await this.gameRepository.findOne({
            where: {
                id: gameId,
            },
        });

        if (!game) {
            throw new AppError(404, 'Game not found');
        }

        const chess = new Chess(game.fen);

        const move = chess.move({
            from,
            to,
            promotion,
        });

        if (!move) {
            throw new AppError(400, 'Illegal move');
        }

        game.fen = chess.fen();

        game.currentTurn =
            chess.turn() === 'w'
                ? PlayerColor.WHITE
                : PlayerColor.BLACK;

        await this.gameRepository.save(game);

        const moveEntity = this.moveRepository.create({

            game,

            moveNumber: chess.history().length,

            from: move.from,

            to: move.to,

            san: move.san,

            fenAfterMove: chess.fen(),

            player:
                move.color === 'w'
                    ? PlayerColor.WHITE
                    : PlayerColor.BLACK,
        });

        await this.moveRepository.save(moveEntity);

        return {

            move,

            fen: game.fen,

            currentTurn: game.currentTurn,

        };

    }

    async getGame(gameId: string) {

        const game = await this.gameRepository.findOne({

            where: {
                id: gameId,
            },

            relations: {
                moves: true,
            },

        });

        if (!game) {
            throw new AppError(
                404,
                'Game not found'
            );
        }

        return game;

    }

    async resignGame(
        gameId: string,
        userId: string
    ) {

        const game = await this.gameRepository.findOne({
            where: {
                id: gameId,
            },
        });

        if (!game) {
            throw new AppError(
                404,
                'Game not found'
            );
        }

        if (game.userId !== userId) {
            throw new AppError(
                403,
                'You can only resign your own games'
            );
        }

        const currentUser = await this.userRepository.findOne({
            where: {
                id: userId,
            },
        });

        if (!currentUser) {
            throw new AppError(404, 'Current user not found');
        }

        const userIsWhite = game.localWhitePlayerName === currentUser.username;
        const winnerName = userIsWhite
            ? game.localBlackPlayerName ?? 'Black'
            : game.localWhitePlayerName ?? 'White';

        game.winner = winnerName === currentUser.username
            ? currentUser
            : undefined;

        game.localWinnerName = winnerName;

        game.status = GameStatus.COMPLETED;

        await this.gameRepository.save(game);

        return {
            winner: winnerName,
            status: game.status,
        };
    }

    async getGameHistory(userId: string) {

        const currentUser = await this.userRepository.findOne({
            where: {
                id: userId,
            },
        });

        if (!currentUser) {
            throw new AppError(404, 'Current user not found');
        }

        const games = await this.gameRepository.find({

            where: [
                {
                    userId,
                },
                {
                    isLocalGame: true,
                    localWhitePlayerName: currentUser.username,
                },
                {
                    isLocalGame: true,
                    localBlackPlayerName: currentUser.username,
                },
            ],

            order: {
                createdAt: 'DESC',
            },

            relations: {
                moves: true,
            },

        });

        const uniqueGames = Array.from(
            new Map(games.map(game => [game.id, game])).values()
        );

        return uniqueGames.map(game => ({

            id: game.id,

            userId: game.userId,

            localHistoryId: game.localHistoryId,

            whitePlayer:
                game.localWhitePlayerName,

            blackPlayer:
                game.localBlackPlayerName,

            opponent:
                this.getLocalOpponentName(game, currentUser.username),

            color:
                this.getLocalPlayerColor(game, currentUser.username),

            status: game.status,

            winner: game.localWinnerName ?? game.winner?.username ?? 'Draw',

            totalMoves: game.moves?.length ?? 0,

            createdAt: game.createdAt,

            initialTime: game.initialTime,

            duration: game.duration,

            resultType: game.resultType,

            ratingChange: game.ratingChange,

            source: 'backend',

        }));

    }

    async recordCompletedLocalGame(userId: string, input: CompletedLocalGameDto) {

        const currentUser = await this.userRepository.findOne({
            where: {
                id: userId,
            },
        });

        if (!currentUser) {
            throw new AppError(404, 'Current user not found');
        }

        const existingGame = input.gameId
            ? await this.gameRepository.findOne({
                where: {
                    id: input.gameId,
                    userId,
                },
            })
            : null;

        const game = existingGame ?? this.gameRepository.create({ userId });

        game.winner = input.winnerName === currentUser.username ? currentUser : undefined;
        game.currentTurn =
            input.currentTurn === 'white'
                ? PlayerColor.WHITE
                : PlayerColor.BLACK;
        game.status = GameStatus.COMPLETED;
        game.fen = input.fen;
        game.initialTime = input.initialTime;
        game.whiteRemainingTime = input.whiteRemainingTime;
        game.blackRemainingTime = input.blackRemainingTime;
        game.isLocalGame = true;
        game.localHistoryId = input.localHistoryId;
        game.localWhitePlayerName = input.whitePlayerName;
        game.localBlackPlayerName = input.blackPlayerName;
        game.localWinnerName = input.winnerName;
        game.resultType = input.resultType;
        game.duration = input.duration;
        game.ratingChange = input.ratingChange ?? 0;

        await this.gameRepository.save(game);

        const moves = input.moves.map(move =>
            this.moveRepository.create({
                game,
                moveNumber: move.moveNumber,
                from: move.from,
                to: move.to,
                san: move.san,
                fenAfterMove: move.fenAfterMove ?? input.fen,
                player: move.player,
            })
        );

        if (moves.length > 0) {
            await this.moveRepository.save(moves);
        }

        return this.getGame(game.id);
    }

    async saveGame(gameId: string) {

        const game = await this.gameRepository.findOne({

            where: {
                id: gameId,
            },

        });

        if (!game) {

            throw new AppError(
                404,
                'Game not found'
            );

        }

        game.status = GameStatus.SAVED;

        await this.gameRepository.save(game);

        return game;

    }

    private getLocalOpponentName(game: Game, username: string): string {
        const userIsWhite = game.localWhitePlayerName === username;

        return userIsWhite
            ? game.localBlackPlayerName ?? 'Player 2'
            : game.localWhitePlayerName ?? 'Player 1';
    }

    private getLocalPlayerColor(game: Game, username: string): 'White' | 'Black' {
        return game.localWhitePlayerName === username
            ? 'White'
            : 'Black';
    }
}
