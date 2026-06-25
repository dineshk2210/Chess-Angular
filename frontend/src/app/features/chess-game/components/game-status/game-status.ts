import { Component, input } from '@angular/core';
import { TitleCasePipe } from '@angular/common';
import { GameStatus } from '../../../../core/models/game-state.model';

@Component({
  selector: 'app-game-status',
  standalone: true,
  imports: [TitleCasePipe],
  templateUrl: './game-status.html',
  styleUrl: './game-status.scss',
})
export class GameStatusComponent {
  readonly status = input.required<GameStatus>();
}
