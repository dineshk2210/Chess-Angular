import { Injectable, computed, signal } from '@angular/core';
import { Player, PlayerColor } from '../models/player.model';

@Injectable({ providedIn: 'root' })
export class PlayerService {
  private readonly playersSignal = signal<Player[]>([]);

  readonly players = this.playersSignal.asReadonly();
  readonly whitePlayer = computed(() => this.getPlayerByColor('white'));
  readonly blackPlayer = computed(() => this.getPlayerByColor('black'));
  readonly hasPlayers = computed(() => this.playersSignal().length === 2);

  setPlayers(playerOneName: string, playerTwoName: string, playerOneColor: PlayerColor): void {
    const playerTwoColor: PlayerColor = playerOneColor === 'white' ? 'black' : 'white';

    this.playersSignal.set([
      {
        id: crypto.randomUUID(),
        name: playerOneName.trim(),
        color: playerOneColor,
      },
      {
        id: crypto.randomUUID(),
        name: playerTwoName.trim(),
        color: playerTwoColor,
      },
    ]);
  }

  getPlayerByColor(color: PlayerColor): Player | undefined {
    return this.playersSignal().find((player) => player.color === color);
  }

  getPlayerName(color: PlayerColor): string {
    return this.getPlayerByColor(color)?.name ?? (color === 'white' ? 'White' : 'Black');
  }

  clearPlayers(): void {
    this.playersSignal.set([]);
  }
}
