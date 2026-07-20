import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, of, timeout } from 'rxjs';
import { GameHistoryItem } from '../../core/models/api-game.model';
import { GameApiService } from '../../core/services/game-api.service';
import { LocalGameHistoryService } from '../../core/services/local-game-history.service';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header';

@Component({
  selector: 'app-saved-games',
  standalone: true,
  imports: [CommonModule, RouterLink, PageHeaderComponent],
  templateUrl: './saved-games.html',
  styleUrl: './saved-games.scss',
})
export class SavedGamesComponent implements OnInit {
  private readonly games = inject(GameApiService);
  private readonly localHistory = inject(LocalGameHistoryService);
  private readonly allGames = signal<GameHistoryItem[]>([]);
  readonly savedGames = computed(() => this.allGames().filter((game) => game.status.toLowerCase() === 'saved'));
  error = '';
  loading = true;

  ngOnInit(): void {
    const localGames = this.localHistory.getHistory();
    this.allGames.set(localGames);
    this.loading = false;

    this.games.getHistory().pipe(
      timeout(2500),
      catchError(() => of({ success: false, history: [] as GameHistoryItem[] })),
    ).subscribe({
      next: (response) => {
        this.allGames.set([...localGames, ...response.history]);
      },
    });
  }
}
