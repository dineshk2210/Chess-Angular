import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PlayerColor } from '../../core/models/player.model';
import { ChessGameService } from '../../core/services/chess-game.service';
import { PlayerService } from '../../core/services/player.service';

@Component({
  selector: 'app-player-setup',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './player-setup.html',
  styleUrl: './player-setup.scss',
})
export class PlayerSetupComponent {
  private readonly fb = inject(FormBuilder);
  private readonly players = inject(PlayerService);
  private readonly chess = inject(ChessGameService);
  private readonly router = inject(Router);

  readonly setupForm = this.fb.nonNullable.group({
    playerOne: ['', [Validators.required, Validators.minLength(3)]],
    playerTwo: ['', [Validators.required, Validators.minLength(3)]],
    playerOneColor: ['random' as PlayerColor, Validators.required],

    gameTime: [10, Validators.required],
  });

  get playerTwoColor(): PlayerColor {
    return this.setupForm.controls.playerOneColor.value === 'white' ? 'black' : 'white';
  }

  startMatch(): void {
    if (this.setupForm.invalid) {
      this.setupForm.markAllAsTouched();
      return;
    }

    const value = this.setupForm.getRawValue();

    const playerOneColor =value.playerOneColor === 'random' ? (Math.random() < 0.5 ? 'white' : 'black') : value.playerOneColor;
    this.players.setPlayers(value.playerOne, value.playerTwo, playerOneColor);
    this.chess.setGameTime(value.gameTime);
    this.chess.startGame();
    void this.router.navigateByUrl('/game');
  }
}
