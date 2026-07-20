import { Component, DestroyRef, OnInit, computed, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { interval } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CapturedPiecesComponent } from './components/captured-pieces/captured-pieces';
import { GameChessBoardComponent } from './components/chess-board/chess-board';
import { GameControlsComponent } from './components/game-controls/game-controls';
import { GameStatusComponent } from './components/game-status/game-status';
import { MoveHistoryComponent } from './components/move-history/move-history';
import { PlayerCardComponent } from './components/player-card/player-card';
import { ChessClock } from './components/chess-clock/chess-clock';
import { ResultModalComponent } from './components/result-modal/result-modal';
import { ChessGameService } from '../../core/services/chess-game.service';
import { LocalGameHistoryService } from '../../core/services/local-game-history.service';
import { PlayerService } from '../../core/services/player.service';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header';
import { DurationPipe } from '../../shared/pipes/duration.pipe';

@Component({
  selector: 'app-chess-game',
  standalone: true,
  imports: [
    CapturedPiecesComponent,
    DurationPipe,
    GameChessBoardComponent,
    GameControlsComponent,
    GameStatusComponent,
    MoveHistoryComponent,
    PlayerCardComponent,
    PageHeaderComponent,
    ChessClock,
    ResultModalComponent,
  ],
  templateUrl: './chess-game.html',
  styleUrl: './chess-game.scss',
})
export class ChessGameComponent implements OnInit {
  private readonly chess = inject(ChessGameService);
  private readonly history = inject(LocalGameHistoryService);
  private readonly players = inject(PlayerService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private savedResultKey = '';
  readonly whiteTime = this.chess.whiteTime;
  readonly blackTime = this.chess.blackTime;
  readonly autoAbortRemaining = this.chess.autoAbortRemaining;
  readonly autoAbortVisible = this.chess.autoAbortVisible;
  readonly autoFlipBoard = this.chess.autoFlipBoard;

  readonly state = this.chess.state;
  readonly status = this.chess.status;
  readonly whitePlayer = this.players.whitePlayer;
  readonly blackPlayer = this.players.blackPlayer;
  readonly elapsed = signal(0);
  readonly activePlayer = computed(() => (this.status().winnerColorPiece === 'white' ? this.whitePlayer() : this.blackPlayer()));

  constructor() {
    interval(1000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.tickTimer());

    effect(() => {
      const state = this.state();

      if (!state.result || !state.endedAt) {
        return;
      }

      const resultKey = `${state.endedAt}-${state.result.resultType}-${state.result.moveCount}`;
      if (this.savedResultKey === resultKey) {
        return;
      }

      this.savedResultKey = resultKey;
      this.history.saveCompletedGame({
        gameId: this.chess.activeBackendGameId(),
        result: state.result,
        whitePlayer: this.whitePlayer(),
        blackPlayer: this.blackPlayer(),
        initialTime: this.chess.getGameTimeMinutes(),
        endedAt: state.endedAt,
        fen: state.fen,
        winnerColorPiece: state.status.winnerColorPiece,
        whiteRemainingTime: this.whiteTime(),
        blackRemainingTime: this.blackTime(),
        moves: state.moveHistory,
      });
    });
  }

  ngOnInit(): void {
    if (!this.state().startedAt) {
      this.chess.startGame();
    }
    this.tickTimer();
  }

  playAgain(): void {
    this.savedResultKey = '';
    this.chess.resetGame();
    this.tickTimer();
  }

  toggleAutoFlip(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;

    this.chess.setAutoFlip(checked);
  }

  newMatch(): void {
    void this.router.navigateByUrl('/setup');
  }

  goToProfile(): void {
    void this.router.navigateByUrl('/profile');
  }

  resign(): void {
    this.chess.resign(this.status().winnerColorPiece);
  }

  private tickTimer(): void {
    const startedAt = this.state().startedAt;
    if (!startedAt) {
      this.elapsed.set(0);
      return;
    }

    this.elapsed.set((this.state().endedAt ?? Date.now()) - startedAt);
  }
}
