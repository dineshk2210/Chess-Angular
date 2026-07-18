import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChessPiecesComponent } from '../chess-pieces/chess-pieces';

interface Piece {
  type: string;
  color: string;
  symbol: string;
  hasMoved?: boolean;
}

interface Square {
  piece?: Piece;
}

interface Puzzle {
  id: number;
  title: string;
  description: string;
  difficulty: string;
  board: (Piece | undefined)[];
  playerColor: string;
  solution: { from: number; to: number }[];
}

@Component({
  selector: 'app-puzzles',
  standalone: true,
  imports: [CommonModule, ChessPiecesComponent],
  templateUrl: './puzzles.html',
  styleUrls: ['./puzzles.css']
})
export class PuzzlesComponent {

  squares: Square[] = [];
  selectedSquare: number | null = null;
  validMoves: number[] = [];
  currentPuzzleIndex: number = 0;
  solutionStep: number = 0;
  puzzleStatus: string = '';
  puzzleSolved: boolean = false;
  playerColor: string = 'WHITE';
  showHint: boolean = false;
  ranks: string[] = ['8', '7', '6', '5', '4', '3', '2', '1'];
  files: string[] = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

  puzzles: Puzzle[] = [
    {
      id: 1,
      title: 'Back Rank Mate',
      description: 'White to move. Mate in 1.',
      difficulty: 'Easy',
      playerColor: 'WHITE',
      board: this.createEmptyBoard([
        { pos: 0, piece: { type: 'ROOK', color: 'BLACK', symbol: '♜' } },
        { pos: 6, piece: { type: 'KING', color: 'BLACK', symbol: '♚' } },
        { pos: 8, piece: { type: 'PAWN', color: 'BLACK', symbol: '♟' } },
        { pos: 9, piece: { type: 'PAWN', color: 'BLACK', symbol: '♟' } },
        { pos: 14, piece: { type: 'PAWN', color: 'BLACK', symbol: '♟' } },
        { pos: 48, piece: { type: 'PAWN', color: 'WHITE', symbol: '♙' } },
        { pos: 49, piece: { type: 'PAWN', color: 'WHITE', symbol: '♙' } },
        { pos: 54, piece: { type: 'PAWN', color: 'WHITE', symbol: '♙' } },
        { pos: 56, piece: { type: 'ROOK', color: 'WHITE', symbol: '♖' } },
        { pos: 62, piece: { type: 'KING', color: 'WHITE', symbol: '♔' } },
      ]),
      solution: [{ from: 56, to: 0 }]
    },
    {
      id: 2,
      title: 'Queen Sacrifice',
      description: 'White to move. Mate in 1.',
      difficulty: 'Easy',
      playerColor: 'WHITE',
      board: this.createEmptyBoard([
        { pos: 1, piece: { type: 'KING', color: 'BLACK', symbol: '♚' } },
        { pos: 8, piece: { type: 'PAWN', color: 'BLACK', symbol: '♟' } },
        { pos: 9, piece: { type: 'PAWN', color: 'BLACK', symbol: '♟' } },
        { pos: 10, piece: { type: 'PAWN', color: 'BLACK', symbol: '♟' } },
        { pos: 27, piece: { type: 'QUEEN', color: 'WHITE', symbol: '♕' } },
        { pos: 54, piece: { type: 'KING', color: 'WHITE', symbol: '♔' } },
      ]),
      solution: [{ from: 27, to: 1 }]
    },
    {
      id: 3,
      title: 'Knight Fork',
      description: 'White to move. Win the queen with a fork!',
      difficulty: 'Medium',
      playerColor: 'WHITE',
      board: this.createEmptyBoard([
        { pos: 4, piece: { type: 'KING', color: 'BLACK', symbol: '♚' } },
        { pos: 3, piece: { type: 'QUEEN', color: 'BLACK', symbol: '♛' } },
        { pos: 8, piece: { type: 'PAWN', color: 'BLACK', symbol: '♟' } },
        { pos: 12, piece: { type: 'PAWN', color: 'BLACK', symbol: '♟' } },
        { pos: 13, piece: { type: 'PAWN', color: 'BLACK', symbol: '♟' } },
        { pos: 36, piece: { type: 'KNIGHT', color: 'WHITE', symbol: '♘' } },
        { pos: 60, piece: { type: 'KING', color: 'WHITE', symbol: '♔' } },
      ]),
      solution: [{ from: 36, to: 21 }]
    },
    {
      id: 4,
      title: 'Smothered Mate',
      description: 'White to move. Mate in 2.',
      difficulty: 'Hard',
      playerColor: 'WHITE',
      board: this.createEmptyBoard([
        { pos: 0, piece: { type: 'ROOK', color: 'BLACK', symbol: '♜' } },
        { pos: 1, piece: { type: 'ROOK', color: 'BLACK', symbol: '♜' } },
        { pos: 6, piece: { type: 'KING', color: 'BLACK', symbol: '♚' } },
        { pos: 7, piece: { type: 'BISHOP', color: 'BLACK', symbol: '♝' } },
        { pos: 13, piece: { type: 'PAWN', color: 'BLACK', symbol: '♟' } },
        { pos: 14, piece: { type: 'PAWN', color: 'BLACK', symbol: '♟' } },
        { pos: 15, piece: { type: 'PAWN', color: 'BLACK', symbol: '♟' } },
        { pos: 20, piece: { type: 'KNIGHT', color: 'WHITE', symbol: '♘' } },
        { pos: 33, piece: { type: 'QUEEN', color: 'WHITE', symbol: '♕' } },
        { pos: 62, piece: { type: 'KING', color: 'WHITE', symbol: '♔' } },
      ]),
      solution: [
        { from: 20, to: 14 },
        { from: 33, to: 7 }
      ]
    },
    {
      id: 5,
      title: 'Pin and Win',
      description: 'White to move. Win material with a pin!',
      difficulty: 'Medium',
      playerColor: 'WHITE',
      board: this.createEmptyBoard([
        { pos: 4, piece: { type: 'KING', color: 'BLACK', symbol: '♚' } },
        { pos: 11, piece: { type: 'PAWN', color: 'BLACK', symbol: '♟' } },
        { pos: 12, piece: { type: 'PAWN', color: 'BLACK', symbol: '♟' } },
        { pos: 28, piece: { type: 'KNIGHT', color: 'BLACK', symbol: '♞' } },
        { pos: 49, piece: { type: 'BISHOP', color: 'WHITE', symbol: '♗' } },
        { pos: 52, piece: { type: 'PAWN', color: 'WHITE', symbol: '♙' } },
        { pos: 60, piece: { type: 'KING', color: 'WHITE', symbol: '♔' } },
      ]),
      solution: [{ from: 49, to: 42 }]
    },
    {
      id: 6,
      title: 'Discovered Attack',
      description: 'White to move. Win the queen!',
      difficulty: 'Medium',
      playerColor: 'WHITE',
      board: this.createEmptyBoard([
        { pos: 2, piece: { type: 'KING', color: 'BLACK', symbol: '♚' } },
        { pos: 35, piece: { type: 'QUEEN', color: 'BLACK', symbol: '♛' } },
        { pos: 27, piece: { type: 'BISHOP', color: 'WHITE', symbol: '♗' } },
        { pos: 36, piece: { type: 'ROOK', color: 'WHITE', symbol: '♖' } },
        { pos: 62, piece: { type: 'KING', color: 'WHITE', symbol: '♔' } },
      ]),
      solution: [{ from: 27, to: 20 }]
    },
  ];

  constructor() {
    this.loadPuzzle(0);
  }

  createEmptyBoard(pieces: { pos: number; piece: Piece }[]): (Piece | undefined)[] {
    const board: (Piece | undefined)[] = Array(64).fill(undefined);
    for (const p of pieces) {
      board[p.pos] = p.piece;
    }
    return board;
  }

  loadPuzzle(index: number): void {
    this.currentPuzzleIndex = index;
    this.solutionStep = 0;
    this.puzzleStatus = '';
    this.puzzleSolved = false;
    this.selectedSquare = null;
    this.validMoves = [];
    this.showHint = false;

    const puzzle = this.puzzles[index];
    this.playerColor = puzzle.playerColor;

    this.squares = [];
    for (let i = 0; i < 64; i++) {
      this.squares.push({
        piece: puzzle.board[i] ? { ...puzzle.board[i]! } : undefined
      });
    }
  }

  get currentPuzzle(): Puzzle {
    return this.puzzles[this.currentPuzzleIndex];
  }

  onSquareClick(index: number): void {
    if (this.puzzleSolved) return;

    const clickedSquare = this.squares[index];

    // Select own piece
    if (clickedSquare.piece && clickedSquare.piece.color === this.playerColor) {
      this.selectedSquare = index;
      this.validMoves = this.getValidMoves(index);
      return;
    }

    if (this.selectedSquare === null) return;

    if (!this.validMoves.includes(index)) {
      this.selectedSquare = null;
      this.validMoves = [];
      return;
    }

    // Check if move matches solution
    const expectedMove = this.currentPuzzle.solution[this.solutionStep];
    if (this.selectedSquare === expectedMove.from && index === expectedMove.to) {
      // Correct move
      this.squares[index].piece = this.squares[this.selectedSquare].piece;
      this.squares[this.selectedSquare].piece = undefined;
      this.selectedSquare = null;
      this.validMoves = [];
      this.solutionStep++;

      if (this.solutionStep >= this.currentPuzzle.solution.length) {
        this.puzzleStatus = '✓ Puzzle Solved!';
        this.puzzleSolved = true;
      } else {
        this.puzzleStatus = 'Correct! Find the next move...';
        // Simulate opponent response after a short delay
        setTimeout(() => this.simulateOpponentMove(), 500);
      }
    } else {
      // Wrong move
      this.puzzleStatus = '✗ Wrong move. Try again!';
      this.selectedSquare = null;
      this.validMoves = [];
    }
  }

  simulateOpponentMove(): void {
    // For multi-move puzzles, the opponent's response is predetermined
    // In this simplified version, we just let the player continue
    this.puzzleStatus = 'Your move...';
  }

  getValidMoves(index: number): number[] {
    const piece = this.squares[index].piece;
    if (!piece) return [];

    const moves: number[] = [];

    switch (piece.type) {
      case 'PAWN':
        return this.getPawnMoves(index, piece);
      case 'ROOK':
        return this.getSlidingMoves(index, piece, [
          { dr: -1, dc: 0 }, { dr: 1, dc: 0 },
          { dr: 0, dc: -1 }, { dr: 0, dc: 1 }
        ]);
      case 'BISHOP':
        return this.getSlidingMoves(index, piece, [
          { dr: -1, dc: -1 }, { dr: -1, dc: 1 },
          { dr: 1, dc: -1 }, { dr: 1, dc: 1 }
        ]);
      case 'QUEEN':
        return this.getSlidingMoves(index, piece, [
          { dr: -1, dc: 0 }, { dr: 1, dc: 0 },
          { dr: 0, dc: -1 }, { dr: 0, dc: 1 },
          { dr: -1, dc: -1 }, { dr: -1, dc: 1 },
          { dr: 1, dc: -1 }, { dr: 1, dc: 1 }
        ]);
      case 'KNIGHT':
        return this.getKnightMoves(index, piece);
      case 'KING':
        return this.getKingMoves(index, piece);
      default:
        return moves;
    }
  }

  getPawnMoves(index: number, piece: Piece): number[] {
    const moves: number[] = [];
    const direction = piece.color === 'WHITE' ? -8 : 8;
    const startRow = piece.color === 'WHITE' ? 6 : 1;
    const row = Math.floor(index / 8);
    const col = index % 8;

    const oneStep = index + direction;
    if (oneStep >= 0 && oneStep < 64 && !this.squares[oneStep].piece) {
      moves.push(oneStep);
      if (row === startRow) {
        const twoStep = index + direction * 2;
        if (twoStep >= 0 && twoStep < 64 && !this.squares[twoStep].piece) {
          moves.push(twoStep);
        }
      }
    }

    const captureOffsets = piece.color === 'WHITE' ? [-9, -7] : [7, 9];
    for (const offset of captureOffsets) {
      const target = index + offset;
      if (target < 0 || target >= 64) continue;
      const targetCol = target % 8;
      if (Math.abs(targetCol - col) !== 1) continue;
      const targetPiece = this.squares[target].piece;
      if (targetPiece && targetPiece.color !== piece.color) {
        moves.push(target);
      }
    }

    return moves;
  }

  getSlidingMoves(index: number, piece: Piece, directions: { dr: number; dc: number }[]): number[] {
    const moves: number[] = [];
    const row = Math.floor(index / 8);
    const col = index % 8;

    for (const dir of directions) {
      let r = row + dir.dr;
      let c = col + dir.dc;
      while (r >= 0 && r < 8 && c >= 0 && c < 8) {
        const targetIndex = r * 8 + c;
        const targetPiece = this.squares[targetIndex].piece;
        if (!targetPiece) {
          moves.push(targetIndex);
        } else {
          if (targetPiece.color !== piece.color) moves.push(targetIndex);
          break;
        }
        r += dir.dr;
        c += dir.dc;
      }
    }

    return moves;
  }

  getKnightMoves(index: number, piece: Piece): number[] {
    const moves: number[] = [];
    const row = Math.floor(index / 8);
    const col = index % 8;
    const offsets = [
      { dr: -2, dc: -1 }, { dr: -2, dc: 1 },
      { dr: -1, dc: -2 }, { dr: -1, dc: 2 },
      { dr: 1, dc: -2 }, { dr: 1, dc: 2 },
      { dr: 2, dc: -1 }, { dr: 2, dc: 1 }
    ];

    for (const o of offsets) {
      const r = row + o.dr;
      const c = col + o.dc;
      if (r < 0 || r >= 8 || c < 0 || c >= 8) continue;
      const targetIndex = r * 8 + c;
      const targetPiece = this.squares[targetIndex].piece;
      if (!targetPiece || targetPiece.color !== piece.color) {
        moves.push(targetIndex);
      }
    }

    return moves;
  }

  getKingMoves(index: number, piece: Piece): number[] {
    const moves: number[] = [];
    const row = Math.floor(index / 8);
    const col = index % 8;
    const offsets = [
      { dr: -1, dc: -1 }, { dr: -1, dc: 0 }, { dr: -1, dc: 1 },
      { dr: 0, dc: -1 },                      { dr: 0, dc: 1 },
      { dr: 1, dc: -1 }, { dr: 1, dc: 0 }, { dr: 1, dc: 1 }
    ];

    for (const o of offsets) {
      const r = row + o.dr;
      const c = col + o.dc;
      if (r < 0 || r >= 8 || c < 0 || c >= 8) continue;
      const targetIndex = r * 8 + c;
      const targetPiece = this.squares[targetIndex].piece;
      if (!targetPiece || targetPiece.color !== piece.color) {
        moves.push(targetIndex);
      }
    }

    return moves;
  }

  isLightSquare(index: number): boolean {
    const row = Math.floor(index / 8);
    const col = index % 8;
    return (row + col) % 2 === 0;
  }

  nextPuzzle(): void {
    const next = (this.currentPuzzleIndex + 1) % this.puzzles.length;
    this.loadPuzzle(next);
  }

  prevPuzzle(): void {
    const prev = (this.currentPuzzleIndex - 1 + this.puzzles.length) % this.puzzles.length;
    this.loadPuzzle(prev);
  }

  resetPuzzle(): void {
    this.loadPuzzle(this.currentPuzzleIndex);
  }

  toggleHint(): void {
    this.showHint = !this.showHint;
  }

  getHintText(): string {
    const move = this.currentPuzzle.solution[this.solutionStep];
    const piece = this.squares[move.from].piece;
    if (!piece) return '';
    const files = 'abcdefgh';
    const fromFile = files[move.from % 8];
    const fromRank = 8 - Math.floor(move.from / 8);
    return `Try moving the ${piece.type.toLowerCase()} on ${fromFile}${fromRank}`;
  }
}
