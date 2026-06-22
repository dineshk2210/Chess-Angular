import { Component, output } from '@angular/core';

@Component({
  selector: 'app-game-controls',
  standalone: true,
  templateUrl: './game-controls.html',
  styleUrl: './game-controls.scss',
})
export class GameControlsComponent {
  readonly reset = output<void>();
  readonly newMatch = output<void>();
  readonly resign = output<void>();
}
