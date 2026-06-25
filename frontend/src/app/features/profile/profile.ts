import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { GameHistoryItem } from '../../core/models/api-game.model';
import { User } from '../../core/models/user.model';
import { AuthService } from '../../core/services/auth';
import { LocalGameHistoryService } from '../../core/services/local-game-history.service';
import { UserApiService } from '../../core/services/user-api.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class ProfileComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly history = inject(LocalGameHistoryService);
  private readonly router = inject(Router);
  private readonly users = inject(UserApiService);
  profile: User | null = this.auth.currentUser();
  recentGames: GameHistoryItem[] = [];
  localGameCount = 0;
  wins = 0;
  losses = 0;
  draws = 0;
  error = '';

  ngOnInit(): void {
    this.refreshLocalStats();

    this.users.getProfile().subscribe({
      next: (response) => {
        this.profile = this.auth.withLocalRating(response.user);
      },
      error: () => {
        this.error = 'Unable to load profile right now.';
      },
    });
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/');
  }

  get winRate(): number {
    return this.localGameCount === 0 ? 0 : Math.round((this.wins / this.localGameCount) * 100);
  }

  get formLabel(): string {
    if (this.recentGames.length === 0) {
      return 'No games yet';
    }

    return this.recentGames
      .slice(0, 5)
      .map((game) => {
        if (game.winner === 'Draw') {
          return 'D';
        }

        return game.winner === this.profile?.username ? 'W' : 'L';
      })
      .join(' ');
  }

  get latestOpponent(): string {
    return this.recentGames[0]?.opponent ?? 'Start a match';
  }

  resultClass(game: GameHistoryItem): string {
    if (game.winner === 'Draw') {
      return 'draw';
    }

    return game.winner === this.profile?.username ? 'win' : 'loss';
  }

  resultLabel(game: GameHistoryItem): string {
    if (game.winner === 'Draw') {
      return 'Draw';
    }

    return game.winner === this.profile?.username ? 'Win' : 'Loss';
  }

  private refreshLocalStats(): void {
    const games = this.history.getHistory();
    const username = this.profile?.username;

    this.recentGames = games.slice(0, 4);
    this.localGameCount = games.length;
    this.draws = games.filter((game) => game.winner === 'Draw').length;
    this.wins = username ? games.filter((game) => game.winner === username).length : 0;
    this.losses = Math.max(0, this.localGameCount - this.wins - this.draws);
  }
}
