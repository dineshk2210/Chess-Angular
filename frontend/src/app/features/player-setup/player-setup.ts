import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PlayerColor } from '../../core/models/player.model';
import { AuthService } from '../../core/services/auth';
import { ChessGameService } from '../../core/services/chess-game.service';
import { GameApiService } from '../../core/services/game-api.service';
import { PlayerService } from '../../core/services/player.service';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header';

type TimeMode = 'rapid' | 'blitz' | 'bullet';

@Component({
  selector: 'app-player-setup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, PageHeaderComponent],
  templateUrl: './player-setup.html',
  styleUrl: './player-setup.scss',
})
export class PlayerSetupComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly games = inject(GameApiService);
  private readonly players = inject(PlayerService);
  private readonly chess = inject(ChessGameService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly currentUser = this.auth.currentUser;
  error = '';

  readonly setupForm = this.fb.nonNullable.group({
    playerOne: ['', [Validators.required, Validators.minLength(3)]],
    playerTwo: ['', [Validators.required, Validators.minLength(3)]],
    playerOneColor: ['random' as PlayerColor, Validators.required],
    timeMode: ['rapid' as TimeMode, Validators.required],
    gameTime: [10, Validators.required],
  });

  readonly timeOptions: Record<TimeMode, { label: string; value: number }[]> = {
    rapid: [
      { label: '10 min', value: 10 },
      { label: '15 min', value: 15 },
      { label: '20 min', value: 20 },
    ],
    blitz: [
      { label: '3 min', value: 3 },
      { label: '4 min', value: 4 },
      { label: '5 min', value: 5 },
    ],
    bullet: [
      { label: '30 sec', value: 0.5 },
      { label: '1 min', value: 1 },
      { label: '2 min', value: 2 },
    ],
  };

  ngOnInit(): void {
    const user = this.currentUser();

    if (user?.username) {
      this.setupForm.controls.playerOne.setValue(user.username);
      this.setupForm.controls.playerOne.disable();
    }

    const requestedMode = this.route.snapshot.queryParamMap.get('mode') as TimeMode | null;
    const requestedTime = Number(this.route.snapshot.queryParamMap.get('time'));

    if (requestedMode && requestedMode in this.timeOptions) {
      this.selectTimeMode(requestedMode);
    }

    if (this.allTimes().includes(requestedTime)) {
      this.setupForm.controls.timeMode.setValue(this.modeForTime(requestedTime));
      this.setupForm.controls.gameTime.setValue(requestedTime);
    }
  }

  get playerTwoColor(): PlayerColor {
    return this.setupForm.controls.playerOneColor.value === 'white' ? 'black' : 'white';
  }

  get backRoute(): string {
    return this.currentUser() ? '/dashboard' : '/';
  }

  get selectedTimeOptions(): { label: string; value: number }[] {
    return this.timeOptions[this.setupForm.controls.timeMode.value];
  }

  selectTimeMode(mode: TimeMode): void {
    this.setupForm.controls.timeMode.setValue(mode);
    this.setupForm.controls.gameTime.setValue(this.timeOptions[mode][0].value);
  }

  startMatch(): void {
    if (this.setupForm.invalid) {
      this.setupForm.markAllAsTouched();
      return;
    }

    const value = this.setupForm.getRawValue();

    const playerOneColor =
      value.playerOneColor === 'random'
        ? (Math.random() < 0.5 ? 'white' : 'black')
        : value.playerOneColor;
    this.players.setPlayers(value.playerOne, value.playerTwo, playerOneColor);
    this.chess.setGameTime(value.gameTime);
    this.chess.startGame();

    if (!this.auth.isLoggedIn()) {
      void this.router.navigateByUrl('/game');
      return;
    }

    this.games.createStartedLocalGame({
      whitePlayerName: this.players.whitePlayer()?.name ?? 'White',
      blackPlayerName: this.players.blackPlayer()?.name ?? 'Black',
      initialTime: this.chess.getGameTimeMinutes(),
      fen: this.chess.state().fen,
      winnerColorPiece: this.chess.status().winnerColorPiece,
      whiteRemainingTime: this.chess.whiteTime(),
      blackRemainingTime: this.chess.blackTime(),
    }).subscribe({
      next: (response) => {
        this.chess.setActiveBackendGameId(response.game.id);
        void this.router.navigateByUrl('/game');
      },
      error: () => {
        void this.router.navigateByUrl('/game');
      },
    });
  }

  private allTimes(): number[] {
    return Object.values(this.timeOptions).flat().map((option) => option.value);
  }

  private modeForTime(time: number): TimeMode {
    return (Object.entries(this.timeOptions).find(([, options]) =>
      options.some((option) => option.value === time),
    )?.[0] ?? 'rapid') as TimeMode;
  }
}
