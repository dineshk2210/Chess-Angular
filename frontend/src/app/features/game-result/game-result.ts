import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ChessGameService } from '../../core/services/chess-game.service';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header';
import { DurationPipe } from '../../shared/pipes/duration.pipe';

@Component({
  selector: 'app-game-result',
  standalone: true,
  imports: [DurationPipe, RouterLink, PageHeaderComponent],
  templateUrl: './game-result.html',
  styleUrl: './game-result.scss',
})
export class GameResultComponent {
  private readonly chess = inject(ChessGameService);
  private readonly router = inject(Router);

  readonly result = this.chess.result;
  readonly moves = this.chess.moveHistory;

  playAgain(): void {
    this.chess.resetGame();
    void this.router.navigateByUrl('/game');
  }
}
