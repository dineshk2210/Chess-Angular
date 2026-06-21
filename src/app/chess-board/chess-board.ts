import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChessPiecesComponent } from '../chess-pieces/chess-pieces';
interface Piece {
  type: string;
  color: string;
  symbol: string;
}

interface Square {
  isGreen: boolean;
  piece?: Piece;
}
@Component({
  selector: 'app-chess-board',
  imports: [CommonModule, ChessPiecesComponent],
  templateUrl: './chess-board.html',
  styleUrls: ['./chess-board.css']
})


export class ChessBoardComponent {

  squares: Square[] = [];

  selectedSquare: number | null = null;
  validMoves: number[] = [];

  constructor() {
    console.log('Squares length:', this.squares.length);
    console.log('Squares:', this.squares);
    this.initializeBoard();
  }

  onSquareClick(index: number): void {

    const clickedSquare = this.squares[index];

    // Selecting a piece
    if (clickedSquare.piece) {

      this.selectedSquare = index;

      this.validMoves = this.getValidMoves(index);

      // if (clickedSquare.piece.type === 'PAWN') {
      //   this.validMoves = this.getPawnMoves(index);
      // }

      console.log(this.validMoves);

      return;
    }

    // No selected piece
    if (this.selectedSquare === null) {
      return;
    }

    // Temporary move logic
    if (!this.validMoves.includes(index)) {
      return;
    }

    clickedSquare.piece = this.squares[this.selectedSquare].piece;

    this.squares[this.selectedSquare].piece = undefined;

    this.selectedSquare = null;
    this.validMoves = [];
  }

  getRow(index: number): number {
    return Math.floor(index / 8);
  }

  getCol(index: number): number {
    return index % 8;
  }

  getValidMoves(index: number): number[] {

    const piece = this.squares[index].piece;

    if (!piece) {
      return [];
    }

    switch (piece.type) {

      case 'PAWN':
        return this.getPawnMoves(index);

      default:
        return [];
    }
  }

  getPawnMoves(index: number): number[] {

    const moves: number[] = [];

    const piece = this.squares[index].piece;

    if (!piece) {
      return moves;
    }

    if (piece.type !== 'PAWN') {
      return moves;
    }

    const direction =
      piece.color === 'WHITE'
        ? -8
        : 8;

    const nextSquare =
      index + direction;

    if (
      nextSquare >= 0 &&
      nextSquare < 64 &&
      !this.squares[nextSquare].piece
    ) {
      moves.push(nextSquare);
    }

    const startRow =
      piece.color === 'WHITE'
        ? 6
        : 1;

    const currentRow =
      this.getRow(index);

    if (currentRow === startRow) {

      const twoStepSquare =
        index + (direction * 2);

      if (
        twoStepSquare >= 0 &&
        twoStepSquare < 64 &&
        !this.squares[nextSquare].piece &&
        !this.squares[twoStepSquare].piece
      ) {
        moves.push(twoStepSquare);
      }
    }

    return moves;
  }


  initializeBoard(): void {

    const initialPieces: (Piece | undefined)[] = [

      { type: 'ROOK', color: 'BLACK', symbol: '♜' },
      { type: 'KNIGHT', color: 'BLACK', symbol: '♞' },
      { type: 'BISHOP', color: 'BLACK', symbol: '♝' },
      { type: 'QUEEN', color: 'BLACK', symbol: '♛' },
      { type: 'KING', color: 'BLACK', symbol: '♚' },
      { type: 'BISHOP', color: 'BLACK', symbol: '♝' },
      { type: 'KNIGHT', color: 'BLACK', symbol: '♞' },
      { type: 'ROOK', color: 'BLACK', symbol: '♜' },

      { type: 'PAWN', color: 'BLACK', symbol: '♟' },
      { type: 'PAWN', color: 'BLACK', symbol: '♟' },
      { type: 'PAWN', color: 'BLACK', symbol: '♟' },
      { type: 'PAWN', color: 'BLACK', symbol: '♟' },
      { type: 'PAWN', color: 'BLACK', symbol: '♟' },
      { type: 'PAWN', color: 'BLACK', symbol: '♟' },
      { type: 'PAWN', color: 'BLACK', symbol: '♟' },
      { type: 'PAWN', color: 'BLACK', symbol: '♟' },

      ...Array(32).fill(undefined),

      { type: 'PAWN', color: 'WHITE', symbol: '♙' },
      { type: 'PAWN', color: 'WHITE', symbol: '♙' },
      { type: 'PAWN', color: 'WHITE', symbol: '♙' },
      { type: 'PAWN', color: 'WHITE', symbol: '♙' },
      { type: 'PAWN', color: 'WHITE', symbol: '♙' },
      { type: 'PAWN', color: 'WHITE', symbol: '♙' },
      { type: 'PAWN', color: 'WHITE', symbol: '♙' },
      { type: 'PAWN', color: 'WHITE', symbol: '♙' },

      { type: 'ROOK', color: 'WHITE', symbol: '♖' },
      { type: 'KNIGHT', color: 'WHITE', symbol: '♘' },
      { type: 'BISHOP', color: 'WHITE', symbol: '♗' },
      { type: 'QUEEN', color: 'WHITE', symbol: '♕' },
      { type: 'KING', color: 'WHITE', symbol: '♔' },
      { type: 'BISHOP', color: 'WHITE', symbol: '♗' },
      { type: 'KNIGHT', color: 'WHITE', symbol: '♘' },
      { type: 'ROOK', color: 'WHITE', symbol: '♖' }
    ];

    for (let i = 0; i < 64; i++) {

      const row = Math.floor(i / 8);

      this.squares.push({
        isGreen: (row + i) % 2 === 0,
        piece: initialPieces[i]
      });
    }
  }

  startGame(): void {
    alert('Chess Game Started!');
  }
}