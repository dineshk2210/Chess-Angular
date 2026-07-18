import { Component, NgZone, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { GameService } from '../game.service';

@Component({
  selector: 'app-lobby',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './lobby.html',
  styleUrls: ['./lobby.css']
})
export class LobbyComponent {

  joinCode: string = '';
  createdGameCode: string | null = null;
  errorMessage: string = '';
  isLoading: boolean = false;

  constructor(
    private gameService: GameService,
    private router: Router,
    private ngZone: NgZone,
    private cdr: ChangeDetectorRef
  ) {}

  createGame(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.gameService.createGame().then((gameCode) => {
      this.ngZone.run(() => {
        this.createdGameCode = gameCode;
        this.isLoading = false;
        this.cdr.detectChanges();
        console.log('Game created:', gameCode);
      });
    }).catch((err) => {
      this.ngZone.run(() => {
        this.errorMessage = 'Failed to create game: ' + err.message;
        this.isLoading = false;
        this.cdr.detectChanges();
        console.error('Create game error:', err);
      });
    });
  }

  joinGame(): void {
    if (!this.joinCode.trim()) {
      this.errorMessage = 'Please enter a game code.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    const code = this.joinCode.trim().toUpperCase();

    this.gameService.joinGame(code).then((result) => {
      this.ngZone.run(() => {
        if (result.success) {
          console.log('Joined game as:', result.playerColor);
          this.router.navigate(['/multiplayer', code]);
        } else {
          this.errorMessage = result.error || 'Failed to join game.';
        }
        this.isLoading = false;
        this.cdr.detectChanges();
      });
    }).catch((err) => {
      this.ngZone.run(() => {
        this.errorMessage = 'Failed to join: ' + err.message;
        this.isLoading = false;
        this.cdr.detectChanges();
        console.error('Join game error:', err);
      });
    });
  }

  enterCreatedGame(): void {
    if (this.createdGameCode) {
      this.router.navigate(['/multiplayer', this.createdGameCode]);
    }
  }

  copyCode(): void {
    if (this.createdGameCode) {
      navigator.clipboard.writeText(this.createdGameCode);
    }
  }
}
