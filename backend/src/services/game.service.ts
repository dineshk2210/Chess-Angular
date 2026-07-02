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

    let whitePlayer: User;
    let blackPlayer: User;

    if (playerColor === 'random') {

        if (Math.random() < 0.5) {
        whitePlayer = currentUser;
        blackPlayer = opponent;
        } else {
        whitePlayer = opponent;
        blackPlayer = currentUser;
        }

    } else if (playerColor === 'white') {

        whitePlayer = currentUser;
        blackPlayer = opponent;

    } else {

        whitePlayer = opponent;
        blackPlayer = currentUser;

    }

    const game = this.gameRepository.create({

        userId: currentUserId,

        whitePlayer,

        blackPlayer,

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

        const winner =
            game.whitePlayer.id === userId
                ? game.blackPlayer
                : game.whitePlayer;

        game.winner = winner;

        game.status = GameStatus.COMPLETED;

        await this.gameRepository.save(game);

        return {
            winner: winner.username,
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
                    whitePlayer: {
                        id: userId,
                    },
                },
                {
                    blackPlayer: {
                        id: userId,
                    },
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
                game.isLocalGame
                    ? game.localWhitePlayerName
                    : game.whitePlayer.username,

            blackPlayer:
                game.isLocalGame
                    ? game.localBlackPlayerName
                    : game.blackPlayer.username,

            opponent:
                game.isLocalGame
                    ? this.getLocalOpponentName(game, currentUser.username)
                    : game.whitePlayer.id === userId
                    ? game.blackPlayer.username
                    : game.whitePlayer.username,

            color:
                game.isLocalGame
                    ? this.getLocalPlayerColor(game, currentUser.username)
                    : game.whitePlayer.id === userId
                    ? 'White'
                    : 'Black',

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

        const game = this.gameRepository.create({
            userId,
            whitePlayer: currentUser,
            blackPlayer: currentUser,
            winner: input.winnerName === currentUser.username ? currentUser : undefined,
            currentTurn:
                input.currentTurn === 'white'
                    ? PlayerColor.WHITE
                    : PlayerColor.BLACK,
            status: GameStatus.COMPLETED,
            fen: input.fen,
            initialTime: input.initialTime,
            whiteRemainingTime: input.whiteRemainingTime,
            blackRemainingTime: input.blackRemainingTime,
            isLocalGame: true,
            localHistoryId: input.localHistoryId,
            localWhitePlayerName: input.whitePlayerName,
            localBlackPlayerName: input.blackPlayerName,
            localWinnerName: input.winnerName,
            resultType: input.resultType,
            duration: input.duration,
            ratingChange: input.ratingChange ?? 0,
        });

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
