import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-chess-clock',
  imports: [],
  templateUrl: './chess-clock.html',
  styleUrl: './chess-clock.css',
})
export class ChessClock {
  @Input({ required: true })
  time = 0;

  get formattedTime(): string {
    const minutes = Math.floor(this.time / 60);
    const seconds = this.time % 60;

    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }
}
