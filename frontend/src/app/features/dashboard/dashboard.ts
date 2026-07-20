import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { catchError, of, switchMap } from 'rxjs';
import { FILES, PIECE_GLYPHS } from '../../core/constants/chess.constants';
import { GameHistoryItem } from '../../core/models/api-game.model';
import { AuthService } from '../../core/services/auth';
import { GameApiService } from '../../core/services/game-api.service';

type PlayModeId = 'rapid' | 'blitz' | 'bullet';

interface PlayMode {
  id: PlayModeId;
  name: string;
  title: string;
  description: string;
  accent: string;
  options: TimeOption[];
}

interface TimeOption {
  label: string;
  minutes: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss'],
})
export class DashboardComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly games = inject(GameApiService);
  private readonly router = inject(Router);

  readonly currentUser = this.auth.currentUser;
  readonly sidebarOpen = signal(false);
  readonly selectedMode = signal<PlayModeId>('rapid');
  readonly selectedTime = signal(10);
  readonly localGames = signal<GameHistoryItem[]>([]);
  readonly historyError = signal('');
  private readonly blackBackRank = [
    PIECE_GLYPHS.black.r,
    PIECE_GLYPHS.black.n,
    PIECE_GLYPHS.black.b,
    PIECE_GLYPHS.black.q,
    PIECE_GLYPHS.black.k,
    PIECE_GLYPHS.black.b,
    PIECE_GLYPHS.black.n,
    PIECE_GLYPHS.black.r,
  ];

  private readonly whiteBackRank = [
    PIECE_GLYPHS.white.r,
    PIECE_GLYPHS.white.n,
    PIECE_GLYPHS.white.b,
    PIECE_GLYPHS.white.q,
    PIECE_GLYPHS.white.k,
    PIECE_GLYPHS.white.b,
    PIECE_GLYPHS.white.n,
    PIECE_GLYPHS.white.r,
  ];

  readonly modes: PlayMode[] = [
    {
      id: 'rapid',
      name: 'Rapid',
      title: 'Deep plans, clean finishes',
      description: 'Balanced clocks for calculation, development, and endgame practice.',
      accent: 'rapid',
      options: [
        { label: '10 min', minutes: 10 },
        { label: '15 min', minutes: 15 },
        { label: '20 min', minutes: 20 },
      ],
    },
    {
      id: 'blitz',
      name: 'Blitz',
      title: 'Fast decisions under pressure',
      description: 'Sharper clocks for instinct, tactics, and time-management training.',
      accent: 'blitz',
      options: [
        { label: '3 min', minutes: 3 },
        { label: '4 min', minutes: 4 },
        { label: '5 min', minutes: 5 },
      ],
    },
    {
      id: 'bullet',
      name: 'Bullet',
      title: 'Pure speed and pattern play',
      description: 'Tiny clocks for fast pattern recognition and fearless attacking chess.',
      accent: 'bullet',
      options: [
        { label: '30 sec', minutes: 0.5 },
        { label: '1 min', minutes: 1 },
        { label: '2 min', minutes: 2 },
      ],
    },
  ];

  readonly activeMode = computed(() => this.modes.find((mode) => mode.id === this.selectedMode()) ?? this.modes[0]);
  readonly wins = computed(() => this.localGames().filter((game) => game.winner === this.currentUser()?.username).length);
  readonly draws = computed(() => this.localGames().filter((game) => game.winner === 'Draw').length);
  readonly aborted = computed(() => this.localGames().filter((game) => game.winner === 'NONE').length);
  readonly losses = computed(() => Math.max(0, this.localGames().length - this.wins() - this.draws() - this.aborted()));
  readonly winRate = computed(() => this.localGames().length ? Math.round((this.wins() / this.localGames().length) * 100) : 0);
  readonly recentGames = computed(() => this.localGames().slice(0, 4));
  readonly previewSquares = Array.from({ length: 64 }, (_, index) => {
    const rank = String(8 - Math.floor(index / 8));

    return {
      index,
      file: FILES[index % 8],
      rank,
      light: (index + Number(rank)) % 2 === 0,
      piece: this.pieceAt(index),
    };
  });

  ngOnInit(): void {
    this.auth.getCurrentUser().pipe(
      switchMap(() => this.games.getHistory()),
      catchError((error) => {
        this.historyError.set(error?.error?.message ?? 'Unable to load game history.');
        return of({ success: false, history: [] as GameHistoryItem[] });
      }),
    ).subscribe((response) => {
      if (response.success) {
        this.historyError.set('');
      }

      this.localGames.set(response.history);
    });
  }

  selectMode(mode: PlayMode): void {
    this.selectedMode.set(mode.id);
    this.selectedTime.set(mode.options[0].minutes);
  }

  selectTime(option: TimeOption): void {
    this.selectedTime.set(option.minutes);
  }

  startGame(): void {
    void this.router.navigate(['/setup'], {
      queryParams: {
        time: this.selectedTime(),
        mode: this.selectedMode(),
      },
    });
  }

  navigate(route: string): void {
    this.sidebarOpen.set(false);
    void this.router.navigate([route]);
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/']);
  }

  private pieceAt(index: number): string {
    if (index < 8) {
      return this.blackBackRank[index];
    }

    if (index >= 8 && index < 16) {
      return PIECE_GLYPHS.black.p;
    }

    if (index >= 48 && index < 56) {
      return PIECE_GLYPHS.white.p;
    }

    if (index >= 56) {
      return this.whiteBackRank[index - 56];
    }

    return '';
  }
}
