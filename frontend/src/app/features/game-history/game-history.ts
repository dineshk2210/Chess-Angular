import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { switchMap } from 'rxjs';
import { GameHistoryItem } from '../../core/models/api-game.model';
import { AuthService } from '../../core/services/auth';
import { GameApiService } from '../../core/services/game-api.service';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header';

@Component({
  selector: 'app-game-history',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent],
  templateUrl: './game-history.html',
  styleUrl: './game-history.scss',
})
export class GameHistoryComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly games = inject(GameApiService);
  readonly pageSize = 10;
  readonly history = signal<GameHistoryItem[]>([]);
  readonly currentPage = signal(1);
  readonly error = signal('');
  readonly loading = signal(true);

  ngOnInit(): void {
    this.auth.getCurrentUser().pipe(
      switchMap(() => this.games.getHistory()),
    ).subscribe({
      next: (response) => {
        this.history.set(response.history.map((game) => ({ ...game, source: 'backend' as const })));
        this.currentPage.set(1);
        this.error.set('');
        this.loading.set(false);
      },
      error: () => {
        this.history.set([]);
        this.error.set('Unable to load game history.');
        this.loading.set(false);
      },
    });
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.history().length / this.pageSize));
  }

  get visibleHistory(): GameHistoryItem[] {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.history().slice(start, start + this.pageSize);
  }

  get pageStart(): number {
    return this.history().length === 0 ? 0 : (this.currentPage() - 1) * this.pageSize + 1;
  }

  get pageEnd(): number {
    return Math.min(this.currentPage() * this.pageSize, this.history().length);
  }

  nextPage(): void {
    this.currentPage.set(Math.min(this.currentPage() + 1, this.totalPages));
  }

  previousPage(): void {
    this.currentPage.set(Math.max(this.currentPage() - 1, 1));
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
}
