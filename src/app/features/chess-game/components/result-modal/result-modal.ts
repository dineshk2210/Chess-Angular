import { Component, input, output } from '@angular/core';
import { GameResult } from '../../../../core/models/game-result.model';
import { DurationPipe } from '../../../../shared/pipes/duration.pipe';

@Component({
  selector: 'app-result-modal',
  standalone: true,
  imports: [DurationPipe],
  templateUrl: './result-modal.html',
  styleUrl: './result-modal.scss',
})
export class ResultModalComponent {
  readonly result = input.required<GameResult | null>();
  readonly playAgain = output<void>();
  readonly newMatch = output<void>();
  readonly profile = output<void>();
}
