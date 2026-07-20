import { Injectable, inject } from '@angular/core';
import { EMPTY, catchError } from 'rxjs';
import { CompletedLocalGamePayload, GameHistoryItem } from '../models/api-game.model';
import { ChessMove } from '../models/chess-move.model';
import { GameResult } from '../models/game-result.model';
import { GameColor } from '../models/game-state.model';
import { Player } from '../models/player.model';
import { AuthService } from './auth';
import { GameApiService } from './game-api.service';

const HISTORY_KEY = 'chess.localHistory';

@Injectable({ providedIn: 'root' })
export class LocalGameHistoryService {
  private readonly auth = inject(AuthService);
  private readonly gameApi = inject(GameApiService);

  saveCompletedGame(input: {
    gameId?: string | null;
    result: GameResult;
    whitePlayer?: Player;
    blackPlayer?: Player;
    initialTime: number;
    endedAt: number;
    fen: string;
    winnerColorPiece: GameColor;
    whiteRemainingTime: number;
    blackRemainingTime: number;
    moves: ChessMove[];
  }): GameHistoryItem {
    const user = this.auth.currentUser();
    const games = this.getHistory();
    const ratingChange = this.getRatingChange(
      input.result.winner,
      input.whitePlayer?.name,
      input.blackPlayer?.name,
    );
    const item: GameHistoryItem = {
      id: `local-${input.endedAt}-${crypto.randomUUID()}`,
      whitePlayer: input.whitePlayer?.name ?? 'White',
      blackPlayer: input.blackPlayer?.name ?? 'Black',
      opponent: this.getOpponentName(input.whitePlayer?.name, input.blackPlayer?.name),
      status: 'Completed',
      winner: input.result.winner,
      totalMoves: input.result.moveCount,
      createdAt: new Date(input.endedAt).toISOString(),
      initialTime: input.initialTime,
      duration: input.result.duration,
      resultType: input.result.resultType,
      ratingChange,
      source: 'local',
    };

    this.auth.applyRatingDelta(ratingChange);
    this.saveHistory([item, ...games], user?.id);
    this.saveCompletedGameToDatabase(input, item.id, ratingChange);
    return item;
  }

  getHistory(): GameHistoryItem[] {
    const user = this.auth.currentUser();
    const stored = this.readAll();
    return stored[user?.id ?? 'guest'] ?? [];
  }

  private getOpponentName(white?: string, black?: string): string {
    const username = this.auth.currentUser()?.username;

    if (!username) {
      return black ?? 'Player 2';
    }

    return white === username ? (black ?? 'Player 2') : (white ?? 'Player 1');
  }

  private getRatingChange(winner: string, white?: string, black?: string): number {
    const username = this.auth.currentUser()?.username;

    if (!username || (white !== username && black !== username) || winner === 'Draw' || winner === 'NONE') {
      return 0;
    }

    return winner === username ? 10 : -10;
  }

  private saveCompletedGameToDatabase(
    input: {
      gameId?: string | null;
      result: GameResult;
      whitePlayer?: Player;
      blackPlayer?: Player;
      initialTime: number;
      fen: string;
      winnerColorPiece: GameColor;
      whiteRemainingTime: number;
      blackRemainingTime: number;
      moves: ChessMove[];
    },
    localHistoryId: string,
    ratingChange: number,
  ): void {
    if (!this.auth.isLoggedIn()) {
      return;
    }

    const payload: CompletedLocalGamePayload = {
      localHistoryId,
      gameId: input.gameId ?? undefined,
      whitePlayerName: input.whitePlayer?.name ?? 'White',
      blackPlayerName: input.blackPlayer?.name ?? 'Black',
      winnerName: input.result.winner,
      resultType: input.result.resultType,
      totalMoves: input.result.moveCount,
      initialTime: input.initialTime,
      duration: input.result.duration,
      ratingChange,
      fen: input.fen,
      winnerColorPiece: input.result.resultType === 'aborted' ? 'NONE' : input.winnerColorPiece,
      whiteRemainingTime: input.whiteRemainingTime,
      blackRemainingTime: input.blackRemainingTime,
      moves: input.moves.map((move) => ({
        moveNumber: move.moveNumber,
        from: move.from,
        to: move.to,
        san: move.notation,
        player: move.color,
      })),
    };

    this.gameApi.recordCompletedLocalGame(payload).pipe(
      catchError((error) => {
        console.error('Failed to save completed game to database', error);
        return EMPTY;
      }),
    ).subscribe();
  }

  private saveHistory(history: GameHistoryItem[], userId = 'guest'): void {
    const stored = this.readAll();
    stored[userId] = history;
    localStorage.setItem(HISTORY_KEY, JSON.stringify(stored));
  }

  private readAll(): Record<string, GameHistoryItem[]> {
    const raw = localStorage.getItem(HISTORY_KEY);

    if (!raw) {
      return {};
    }

    try {
      return JSON.parse(raw) as Record<string, GameHistoryItem[]>;
    } catch {
      localStorage.removeItem(HISTORY_KEY);
      return {};
    }
  }
}
