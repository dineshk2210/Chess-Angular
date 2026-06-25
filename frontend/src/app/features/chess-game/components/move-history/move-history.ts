import { AfterViewChecked, Component, ElementRef, input, viewChild } from '@angular/core';
import { ChessMove } from '../../../../core/models/chess-move.model';

@Component({
  selector: 'app-move-history',
  standalone: true,
  templateUrl: './move-history.html',
  styleUrl: './move-history.scss',
})
export class MoveHistoryComponent implements AfterViewChecked {
  readonly moves = input.required<ChessMove[]>();
  readonly scrollPanel = viewChild<ElementRef<HTMLElement>>('scrollPanel');

  ngAfterViewChecked(): void {
    const panel = this.scrollPanel()?.nativeElement;
    if (panel) {
      panel.scrollTop = panel.scrollHeight;
    }
  }

  readonly whiteMoveAt = (moveNumber: number): ChessMove | undefined =>
    this.moves().find((move) => move.moveNumber === moveNumber && move.color === 'white');

  readonly blackMoveAt = (moveNumber: number): ChessMove | undefined =>
    this.moves().find((move) => move.moveNumber === moveNumber && move.color === 'black');

  readonly moveNumbers = (): number[] => {
    const maxMove = this.moves().at(-1)?.moveNumber ?? 0;
    return Array.from({ length: maxMove }, (_, index) => index + 1);
  };
}
