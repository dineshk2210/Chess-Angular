import { Injectable, inject } from '@angular/core';
import { GameHistoryItem } from '../models/api-game.model';
import { GameResult } from '../models/game-result.model';
import { Player } from '../models/player.model';
import { AuthService } from './auth';

const HISTORY_KEY = 'chess.localHistory';

@Injectable({ providedIn: 'root' })
export class LocalGameHistoryService {
  private readonly auth = inject(AuthService);

  saveCompletedGame(input: {
    result: GameResult;
    whitePlayer?: Player;
    blackPlayer?: Player;
    initialTime: number;
    endedAt: number;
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

    if (!username || (white !== username && black !== username) || winner === 'Draw') {
      return 0;
    }

    return winner === username ? 10 : -10;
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
