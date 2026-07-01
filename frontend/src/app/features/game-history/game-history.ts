import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, of, timeout } from 'rxjs';
import { GameHistoryItem } from '../../core/models/api-game.model';
import { GameApiService } from '../../core/services/game-api.service';
import { LocalGameHistoryService } from '../../core/services/local-game-history.service';

@Component({
  selector: 'app-game-history',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './game-history.html',
  styleUrl: './game-history.scss',
})
export class GameHistoryComponent implements OnInit {
  private readonly games = inject(GameApiService);
  private readonly localHistory = inject(LocalGameHistoryService);
  readonly pageSize = 10;
  history: GameHistoryItem[] = [];
  currentPage = 1;
  error = '';
  loading = true;

  ngOnInit(): void {
    const localGames = this.localHistory.getHistory();
    this.history = localGames;
    this.loading = false;

    this.games.getHistory().pipe(
      timeout(2500),
      catchError(() => of({ success: false, history: [] as GameHistoryItem[] })),
    ).subscribe({
      next: (response) => {
        this.history = this.mergeHistory(response.history, localGames);
        this.currentPage = 1;
      },
    });
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.history.length / this.pageSize));
  }

  get visibleHistory(): GameHistoryItem[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.history.slice(start, start + this.pageSize);
  }

  get pageStart(): number {
    return this.history.length === 0 ? 0 : (this.currentPage - 1) * this.pageSize + 1;
  }

  get pageEnd(): number {
    return Math.min(this.currentPage * this.pageSize, this.history.length);
  }

  nextPage(): void {
    this.currentPage = Math.min(this.currentPage + 1, this.totalPages);
  }

  previousPage(): void {
    this.currentPage = Math.max(this.currentPage - 1, 1);
  }

  isLocalGame(game: GameHistoryItem): boolean {
    return game.source === 'local' || game.id.startsWith('local-');
  }

  playersLabel(game: GameHistoryItem): string {
    const white = game.whitePlayer ?? (game.color === 'White' ? 'You' : game.opponent);
    const black = game.blackPlayer ?? (game.color === 'Black' ? 'You' : game.opponent);

    return `${white ?? 'White'} vs ${black ?? 'Black'}`;
  }

  ratingLabel(game: GameHistoryItem): string {
    if (!game.ratingChange) {
      return '0';
    }

    return game.ratingChange > 0 ? `+${game.ratingChange}` : String(game.ratingChange);
  }

  private mergeHistory(backendGames: GameHistoryItem[], localGames: GameHistoryItem[]): GameHistoryItem[] {
    const localIds = new Set(localGames.map((game) => game.id));
    const remoteOnlyGames = backendGames.filter((game) => !game.localHistoryId || !localIds.has(game.localHistoryId));

    return [
      ...localGames,
      ...remoteOnlyGames.map((game) => ({ ...game, source: 'backend' as const })),
    ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
}
