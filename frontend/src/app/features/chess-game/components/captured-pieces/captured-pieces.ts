import { Component, input } from '@angular/core';
import type { PieceSymbol } from 'chess.js';
import { PIECE_GLYPHS } from '../../../../core/constants/chess.constants';
import { CapturedPieces } from '../../../../core/models/game-state.model';

@Component({
  selector: 'app-captured-pieces',
  standalone: true,
  templateUrl: './captured-pieces.html',
  styleUrl: './captured-pieces.scss',
})
export class CapturedPiecesComponent {
  readonly captured = input.required<CapturedPieces>();
  readonly glyphs = PIECE_GLYPHS;

  pieceLabel(piece: PieceSymbol): string {
    return piece.toUpperCase();
  }
}
