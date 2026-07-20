import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { catchError, of, switchMap } from 'rxjs';
import { GameHistoryItem } from '../../core/models/api-game.model';
import { User } from '../../core/models/user.model';
import { AuthService } from '../../core/services/auth';
import { GameApiService } from '../../core/services/game-api.service';
import { UserApiService } from '../../core/services/user-api.service';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterLink, PageHeaderComponent],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class ProfileComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly games = inject(GameApiService);
  private readonly router = inject(Router);
  private readonly users = inject(UserApiService);
  readonly profile = signal<User | null>(this.auth.currentUser());
  readonly recentGames = signal<GameHistoryItem[]>([]);
  readonly localGameCount = signal(0);
  readonly wins = signal(0);
  readonly losses = signal(0);
  readonly draws = signal(0);
  readonly error = signal('');

  ngOnInit(): void {
    this.refreshGameStats();

    this.users.getProfile().subscribe({
      next: (response) => {
        this.profile.set(this.auth.withLocalRating(response.user));
        this.refreshGameStats();
      },
      error: () => {
        this.error.set('Unable to load profile right now.');
      },
    });
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/');
  }

  get winRate(): number {
    return this.localGameCount() === 0 ? 0 : Math.round((this.wins() / this.localGameCount()) * 100);
  }

  get formLabel(): string {
    if (this.recentGames().length === 0) {
      return 'No games yet';
    }

    return this.recentGames()
      .slice(0, 5)
      .map((game) => {
        if (game.winner === 'Draw') {
          return 'D';
        }

        if (game.winner === 'NONE') {
          return 'A';
        }

        return game.winner === this.profile()?.username ? 'W' : 'L';
      })
      .join(' ');
  }

  get latestOpponent(): string {
    return this.recentGames()[0]?.opponent ?? 'Start a match';
  }

  resultClass(game: GameHistoryItem): string {
    if (game.winner === 'Draw') {
      return 'draw';
    }

    if (game.winner === 'NONE') {
      return 'draw';
    }

    return game.winner === this.profile()?.username ? 'win' : 'loss';
  }

  resultLabel(game: GameHistoryItem): string {
    if (game.winner === 'Draw') {
      return 'Draw';
    }

    if (game.winner === 'NONE') {
      return 'Aborted';
    }

    return game.winner === this.profile()?.username ? 'Win' : 'Loss';
  }

  private refreshGameStats(): void {
    this.auth.getCurrentUser().pipe(
      switchMap(() => this.games.getHistory()),
      catchError((error) => {
        this.error.set(error?.error?.message ?? 'Unable to load game history.');
        return of({ success: false, history: [] as GameHistoryItem[] });
      }),
    ).subscribe((response) => {
      if (response.success) {
        this.error.set('');
      }

      this.applyGameStats(response.history);
    });
  }

  private applyGameStats(games: GameHistoryItem[]): void {
    const username = this.profile()?.username;

    this.recentGames.set(games.slice(0, 4));
    this.localGameCount.set(games.length);
    this.draws.set(games.filter((game) => game.winner === 'Draw').length);
    this.wins.set(username ? games.filter((game) => game.winner === username).length : 0);
    this.losses.set(Math.max(0, this.localGameCount() - this.wins() - this.draws() - games.filter((game) => game.winner === 'NONE').length));
  }
}
