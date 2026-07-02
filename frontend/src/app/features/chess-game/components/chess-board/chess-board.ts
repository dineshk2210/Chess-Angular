import { Component, computed, inject } from '@angular/core';
import { Square } from 'chess.js';
import { PIECE_GLYPHS, PIECE_NAMES } from '../../../../core/constants/chess.constants';
import { BoardSquare } from '../../../../core/models/game-state.model';
import { ChessGameService } from '../../../../core/services/chess-game.service';

@Component({
  selector: 'app-game-chess-board',
  standalone: true,
  templateUrl: './chess-board.html',
  styleUrl: './chess-board.scss',
})
export class GameChessBoardComponent {
  private readonly chess = inject(ChessGameService);
  readonly glyphs = PIECE_GLYPHS;
  // readonly board = this.chess.board;
  // readonly orientation = this.chess.boardOrientation;
  readonly state = this.chess.state;
  readonly status = this.chess.status;
  readonly selectedSquare = computed(() => this.state().selectedSquare);
  readonly validMoves = computed(() => this.state().validMoves);
  private draggedSquare: Square | null = null;

  readonly board = computed(() => {
    const board = this.chess.board();
    const orientation = this.chess.boardOrientation();

    return orientation === 'white'
      ? board
      : [...board].reverse();
  });

  select(square: Square): void {
    this.chess.selectSquare(square);
  }

  onKeydown(event: KeyboardEvent, square: Square): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.select(square);
    }
  }

  onDragStart(event: DragEvent, square: BoardSquare): void {
    if (!square.piece || this.state().result) {
      event.preventDefault();
      return;
    }

    this.draggedSquare = square.square;
    event.dataTransfer?.setData('text/plain', square.square);
    event.dataTransfer?.setDragImage(event.target as Element, 24, 24);
    this.chess.selectSquare(square.square);
  }

  onDrop(event: DragEvent, target: Square): void {
    event.preventDefault();
    const from = this.draggedSquare ?? (event.dataTransfer?.getData('text/plain') as Square | '');
    if (from) {
      this.chess.makeMove(from, target);
    }
    this.draggedSquare = null;
  }

  allowDrop(event: DragEvent): void {
    event.preventDefault();
  }

  pieceGlyph(square: BoardSquare): string {
    return square.piece ? this.glyphs[square.piece.color][square.piece.type] : '';
  }

  squareLabel(square: BoardSquare): string {
    if (!square.piece) {
      return `${square.square} empty`;
    }

    return `${square.square} ${square.piece.color} ${PIECE_NAMES[square.piece.type]}`;
  }

  isSelected(square: Square): boolean {
    return this.selectedSquare() === square;
  }

  isValidTarget(square: Square): boolean {
    return this.validMoves().includes(square);
  }

  isLastMove(square: Square): boolean {
    const lastMove = this.state().lastMove;
    return lastMove?.from === square || lastMove?.to === square;
  }

  isCheckedKing(square: BoardSquare): boolean {
    return Boolean(
      this.status().inCheck &&
        square.piece?.type === 'k' &&
        square.piece.color === this.status().winnerColorPiece,
    );
  }
}
