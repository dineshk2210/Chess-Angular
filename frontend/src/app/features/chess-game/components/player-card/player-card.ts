import { Component, input } from '@angular/core';
import { Player } from '../../../../core/models/player.model';

@Component({
  selector: 'app-player-card',
  standalone: true,
  templateUrl: './player-card.html',
  styleUrl: './player-card.scss',
})
export class PlayerCardComponent {
  readonly player = input.required<Player | undefined>();
  readonly active = input(false);
  readonly inCheck = input(false);
}
