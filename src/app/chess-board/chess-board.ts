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
  currentTurn: string = 'WHITE';
  gameStatus: string = '';
  enPassantTarget: number | null = null;
  promotionSquare: number | null = null;
  showPromotionDialog: boolean = false;

  // UI state
  lastMoveFrom: number | null = null;
  lastMoveTo: number | null = null;
  capturedWhite: string[] = [];
  capturedBlack: string[] = [];
  ranks: string[] = ['8', '7', '6', '5', '4', '3', '2', '1'];
  files: string[] = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

  constructor() {
    this.initializeBoard();
  }

  isLightSquare(index: number): boolean {
    const row = this.getRow(index);
    const col = this.getCol(index);
    return (row + col) % 2 === 0;
  }

  isKingInCheck(index: number): boolean {
    const piece = this.squares[index].piece;
    if (!piece || piece.type !== 'KING') return false;
    if (piece.color !== this.currentTurn) return false;
    return this.isInCheck(piece.color);
  }

  // ─── BOARD INITIALIZATION ───────────────────────────────────────────

  initializeBoard(): void {
    this.squares = [];
    this.selectedSquare = null;
    this.validMoves = [];
    this.currentTurn = 'WHITE';
    this.gameStatus = '';
    this.enPassantTarget = null;
    this.promotionSquare = null;
    this.showPromotionDialog = false;
    this.lastMoveFrom = null;
    this.lastMoveTo = null;
    this.capturedWhite = [];
    this.capturedBlack = [];

    const initialPieces: (Piece | undefined)[] = [
      { type: 'ROOK', color: 'BLACK', symbol: '♜', hasMoved: false },
      { type: 'KNIGHT', color: 'BLACK', symbol: '♞' },
      { type: 'BISHOP', color: 'BLACK', symbol: '♝' },
      { type: 'QUEEN', color: 'BLACK', symbol: '♛' },
      { type: 'KING', color: 'BLACK', symbol: '♚', hasMoved: false },
      { type: 'BISHOP', color: 'BLACK', symbol: '♝' },
      { type: 'KNIGHT', color: 'BLACK', symbol: '♞' },
      { type: 'ROOK', color: 'BLACK', symbol: '♜', hasMoved: false },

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

      { type: 'ROOK', color: 'WHITE', symbol: '♖', hasMoved: false },
      { type: 'KNIGHT', color: 'WHITE', symbol: '♘' },
      { type: 'BISHOP', color: 'WHITE', symbol: '♗' },
      { type: 'QUEEN', color: 'WHITE', symbol: '♕' },
      { type: 'KING', color: 'WHITE', symbol: '♔', hasMoved: false },
      { type: 'BISHOP', color: 'WHITE', symbol: '♗' },
      { type: 'KNIGHT', color: 'WHITE', symbol: '♘' },
      { type: 'ROOK', color: 'WHITE', symbol: '♖', hasMoved: false }
    ];

    for (let i = 0; i < 64; i++) {
      const row = Math.floor(i / 8);
      this.squares.push({
        isGreen: (row + i) % 2 === 0,
        piece: initialPieces[i]
      });
    }
  }

  // ─── CLICK HANDLER ──────────────────────────────────────────────────

  onSquareClick(index: number): void {
    if (this.showPromotionDialog) {
      return;
    }

    if (this.gameStatus) {
      return;
    }

    const clickedSquare = this.squares[index];

    // If clicking on own piece, select it
    if (clickedSquare.piece && clickedSquare.piece.color === this.currentTurn) {
      this.selectedSquare = index;
      this.validMoves = this.getLegalMoves(index);
      return;
    }

    // No piece selected yet
    if (this.selectedSquare === null) {
      return;
    }

    // Attempt move
    if (!this.validMoves.includes(index)) {
      this.selectedSquare = null;
      this.validMoves = [];
      return;
    }

    this.executeMove(this.selectedSquare, index);

    this.selectedSquare = null;
    this.validMoves = [];
  }

  // ─── MOVE EXECUTION ─────────────────────────────────────────────────

  executeMove(from: number, to: number): void {
    const piece = this.squares[from].piece!;
    const targetPiece = this.squares[to].piece;

    // Track captured piece
    if (targetPiece) {
      if (targetPiece.color === 'WHITE') {
        this.capturedWhite.push(targetPiece.symbol);
      } else {
        this.capturedBlack.push(targetPiece.symbol);
      }
    }

    // Handle en passant capture
    if (piece.type === 'PAWN' && to === this.enPassantTarget) {
      const capturedPawnIndex = piece.color === 'WHITE' ? to + 8 : to - 8;
      const capturedPawn = this.squares[capturedPawnIndex].piece;
      if (capturedPawn) {
        if (capturedPawn.color === 'WHITE') {
          this.capturedWhite.push(capturedPawn.symbol);
        } else {
          this.capturedBlack.push(capturedPawn.symbol);
        }
      }
      this.squares[capturedPawnIndex].piece = undefined;
    }

    // Handle castling
    if (piece.type === 'KING' && Math.abs(this.getCol(from) - this.getCol(to)) === 2) {
      const isKingside = this.getCol(to) > this.getCol(from);
      const rookFrom = isKingside ? from + 3 : from - 4;
      const rookTo = isKingside ? from + 1 : from - 1;
      this.squares[rookTo].piece = this.squares[rookFrom].piece;
      this.squares[rookFrom].piece = undefined;
      if (this.squares[rookTo].piece) {
        this.squares[rookTo].piece!.hasMoved = true;
      }
    }

    // Set en passant target
    if (piece.type === 'PAWN' && Math.abs(from - to) === 16) {
      this.enPassantTarget = (from + to) / 2;
    } else {
      this.enPassantTarget = null;
    }

    // Move the piece
    this.squares[to].piece = piece;
    this.squares[from].piece = undefined;
    piece.hasMoved = true;

    // Track last move for highlighting
    this.lastMoveFrom = from;
    this.lastMoveTo = to;

    // Handle pawn promotion
    const destRow = this.getRow(to);
    if (piece.type === 'PAWN' && (destRow === 0 || destRow === 7)) {
      this.promotionSquare = to;
      this.showPromotionDialog = true;
      return; // Don't switch turns yet
    }

    this.finishTurn();
  }

  promotePawn(pieceType: string): void {
    if (this.promotionSquare === null) return;

    const piece = this.squares[this.promotionSquare].piece!;
    const symbols: { [key: string]: { WHITE: string; BLACK: string } } = {
      'QUEEN': { WHITE: '♕', BLACK: '♛' },
      'ROOK': { WHITE: '♖', BLACK: '♜' },
      'BISHOP': { WHITE: '♗', BLACK: '♝' },
      'KNIGHT': { WHITE: '♘', BLACK: '♞' }
    };

    piece.type = pieceType;
    piece.symbol = symbols[pieceType][piece.color as 'WHITE' | 'BLACK'];

    this.showPromotionDialog = false;
    this.promotionSquare = null;
    this.finishTurn();
  }

  finishTurn(): void {
    this.currentTurn = this.currentTurn === 'WHITE' ? 'BLACK' : 'WHITE';

    // Check game state
    if (this.isCheckmate(this.currentTurn)) {
      const winner = this.currentTurn === 'WHITE' ? 'BLACK' : 'WHITE';
      this.gameStatus = `Checkmate! ${winner} wins!`;
    } else if (this.isStalemate(this.currentTurn)) {
      this.gameStatus = 'Stalemate! Draw!';
    } else if (this.isInCheck(this.currentTurn)) {
      this.gameStatus = `${this.currentTurn} is in check!`;
    } else {
      this.gameStatus = '';
    }
  }

  // ─── LEGAL MOVES (filtered by check) ───────────────────────────────

  getLegalMoves(index: number): number[] {
    const piece = this.squares[index].piece;
    if (!piece) return [];

    const pseudoMoves = this.getPseudoLegalMoves(index);
    const legalMoves: number[] = [];

    for (const move of pseudoMoves) {
      if (!this.wouldLeaveKingInCheck(index, move, piece.color)) {
        legalMoves.push(move);
      }
    }

    return legalMoves;
  }

  wouldLeaveKingInCheck(from: number, to: number, color: string): boolean {
    // Simulate the move
    const fromPiece = this.squares[from].piece;
    const toPiece = this.squares[to].piece;

    // Handle en passant simulation
    let enPassantCapturedIndex: number | null = null;
    let enPassantCapturedPiece: Piece | undefined;
    if (fromPiece?.type === 'PAWN' && to === this.enPassantTarget) {
      enPassantCapturedIndex = color === 'WHITE' ? to + 8 : to - 8;
      enPassantCapturedPiece = this.squares[enPassantCapturedIndex].piece;
      this.squares[enPassantCapturedIndex].piece = undefined;
    }

    this.squares[to].piece = fromPiece;
    this.squares[from].piece = undefined;

    const inCheck = this.isInCheck(color);

    // Undo the move
    this.squares[from].piece = fromPiece;
    this.squares[to].piece = toPiece;

    if (enPassantCapturedIndex !== null) {
      this.squares[enPassantCapturedIndex].piece = enPassantCapturedPiece;
    }

    return inCheck;
  }

  // ─── CHECK DETECTION ────────────────────────────────────────────────

  isInCheck(color: string): boolean {
    const kingIndex = this.findKing(color);
    if (kingIndex === -1) return false;

    const opponentColor = color === 'WHITE' ? 'BLACK' : 'WHITE';

    for (let i = 0; i < 64; i++) {
      const piece = this.squares[i].piece;
      if (piece && piece.color === opponentColor) {
        const moves = this.getPseudoLegalMoves(i, true);
        if (moves.includes(kingIndex)) {
          return true;
        }
      }
    }

    return false;
  }

  findKing(color: string): number {
    for (let i = 0; i < 64; i++) {
      const piece = this.squares[i].piece;
      if (piece && piece.type === 'KING' && piece.color === color) {
        return i;
      }
    }
    return -1;
  }

  // ─── CHECKMATE & STALEMATE ──────────────────────────────────────────

  isCheckmate(color: string): boolean {
    if (!this.isInCheck(color)) return false;
    return !this.hasAnyLegalMove(color);
  }

  isStalemate(color: string): boolean {
    if (this.isInCheck(color)) return false;
    return !this.hasAnyLegalMove(color);
  }

  hasAnyLegalMove(color: string): boolean {
    for (let i = 0; i < 64; i++) {
      const piece = this.squares[i].piece;
      if (piece && piece.color === color) {
        const moves = this.getLegalMoves(i);
        if (moves.length > 0) return true;
      }
    }
    return false;
  }

  // ─── PSEUDO-LEGAL MOVES (ignoring check) ───────────────────────────

  getPseudoLegalMoves(index: number, attackOnly: boolean = false): number[] {
    const piece = this.squares[index].piece;
    if (!piece) return [];

    switch (piece.type) {
      case 'PAWN':
        return this.getPawnMoves(index, attackOnly);
      case 'ROOK':
        return this.getRookMoves(index);
      case 'KNIGHT':
        return this.getKnightMoves(index);
      case 'BISHOP':
        return this.getBishopMoves(index);
      case 'QUEEN':
        return this.getQueenMoves(index);
      case 'KING':
        return this.getKingMoves(index, attackOnly);
      default:
        return [];
    }
  }

  // ─── PAWN MOVES ────────────────────────────────────────────────────

  getPawnMoves(index: number, attackOnly: boolean = false): number[] {
    const moves: number[] = [];
    const piece = this.squares[index].piece;
    if (!piece) return moves;

    const direction = piece.color === 'WHITE' ? -8 : 8;
    const startRow = piece.color === 'WHITE' ? 6 : 1;
    const currentRow = this.getRow(index);
    const col = this.getCol(index);

    // Forward moves (not when calculating attacks for check detection)
    if (!attackOnly) {
      const oneStep = index + direction;
      if (oneStep >= 0 && oneStep < 64 && !this.squares[oneStep].piece) {
        moves.push(oneStep);

        // Two-step from starting position
        if (currentRow === startRow) {
          const twoStep = index + direction * 2;
          if (twoStep >= 0 && twoStep < 64 && !this.squares[twoStep].piece) {
            moves.push(twoStep);
          }
        }
      }
    }

    // Diagonal captures
    const captureOffsets = piece.color === 'WHITE' ? [-9, -7] : [7, 9];
    for (const offset of captureOffsets) {
      const target = index + offset;
      if (target < 0 || target >= 64) continue;

      const targetCol = this.getCol(target);
      // Ensure we don't wrap around the board
      if (Math.abs(targetCol - col) !== 1) continue;

      if (attackOnly) {
        // For check detection, include all attack squares
        moves.push(target);
      } else {
        // Normal capture
        const targetPiece = this.squares[target].piece;
        if (targetPiece && targetPiece.color !== piece.color) {
          moves.push(target);
        }

        // En passant capture
        if (target === this.enPassantTarget) {
          moves.push(target);
        }
      }
    }

    return moves;
  }

  // ─── ROOK MOVES ────────────────────────────────────────────────────

  getRookMoves(index: number): number[] {
    return this.getSlidingMoves(index, [
      { dr: -1, dc: 0 },  // up
      { dr: 1, dc: 0 },   // down
      { dr: 0, dc: -1 },  // left
      { dr: 0, dc: 1 }    // right
    ]);
  }

  // ─── BISHOP MOVES ──────────────────────────────────────────────────

  getBishopMoves(index: number): number[] {
    return this.getSlidingMoves(index, [
      { dr: -1, dc: -1 },  // up-left
      { dr: -1, dc: 1 },   // up-right
      { dr: 1, dc: -1 },   // down-left
      { dr: 1, dc: 1 }     // down-right
    ]);
  }

  // ─── QUEEN MOVES ───────────────────────────────────────────────────

  getQueenMoves(index: number): number[] {
    return this.getSlidingMoves(index, [
      { dr: -1, dc: 0 },   // up
      { dr: 1, dc: 0 },    // down
      { dr: 0, dc: -1 },   // left
      { dr: 0, dc: 1 },    // right
      { dr: -1, dc: -1 },  // up-left
      { dr: -1, dc: 1 },   // up-right
      { dr: 1, dc: -1 },   // down-left
      { dr: 1, dc: 1 }     // down-right
    ]);
  }

  // ─── SLIDING PIECE HELPER ──────────────────────────────────────────

  getSlidingMoves(index: number, directions: { dr: number; dc: number }[]): number[] {
    const moves: number[] = [];
    const piece = this.squares[index].piece;
    if (!piece) return moves;

    const row = this.getRow(index);
    const col = this.getCol(index);

    for (const dir of directions) {
      let r = row + dir.dr;
      let c = col + dir.dc;

      while (r >= 0 && r < 8 && c >= 0 && c < 8) {
        const targetIndex = r * 8 + c;
        const targetPiece = this.squares[targetIndex].piece;

        if (!targetPiece) {
          moves.push(targetIndex);
        } else {
          if (targetPiece.color !== piece.color) {
            moves.push(targetIndex); // capture
          }
          break; // blocked
        }

        r += dir.dr;
        c += dir.dc;
      }
    }

    return moves;
  }

  // ─── KNIGHT MOVES ──────────────────────────────────────────────────

  getKnightMoves(index: number): number[] {
    const moves: number[] = [];
    const piece = this.squares[index].piece;
    if (!piece) return moves;

    const row = this.getRow(index);
    const col = this.getCol(index);

    const offsets = [
      { dr: -2, dc: -1 }, { dr: -2, dc: 1 },
      { dr: -1, dc: -2 }, { dr: -1, dc: 2 },
      { dr: 1, dc: -2 }, { dr: 1, dc: 2 },
      { dr: 2, dc: -1 }, { dr: 2, dc: 1 }
    ];

    for (const offset of offsets) {
      const r = row + offset.dr;
      const c = col + offset.dc;

      if (r < 0 || r >= 8 || c < 0 || c >= 8) continue;

      const targetIndex = r * 8 + c;
      const targetPiece = this.squares[targetIndex].piece;

      if (!targetPiece || targetPiece.color !== piece.color) {
        moves.push(targetIndex);
      }
    }

    return moves;
  }

  // ─── KING MOVES ────────────────────────────────────────────────────

  getKingMoves(index: number, attackOnly: boolean = false): number[] {
    const moves: number[] = [];
    const piece = this.squares[index].piece;
    if (!piece) return moves;

    const row = this.getRow(index);
    const col = this.getCol(index);

    const offsets = [
      { dr: -1, dc: -1 }, { dr: -1, dc: 0 }, { dr: -1, dc: 1 },
      { dr: 0, dc: -1 },                      { dr: 0, dc: 1 },
      { dr: 1, dc: -1 }, { dr: 1, dc: 0 }, { dr: 1, dc: 1 }
    ];

    for (const offset of offsets) {
      const r = row + offset.dr;
      const c = col + offset.dc;

      if (r < 0 || r >= 8 || c < 0 || c >= 8) continue;

      const targetIndex = r * 8 + c;
      const targetPiece = this.squares[targetIndex].piece;

      if (!targetPiece || targetPiece.color !== piece.color) {
        moves.push(targetIndex);
      }
    }

    // Castling (not when calculating attacks)
    if (!attackOnly && !piece.hasMoved && !this.isInCheck(piece.color)) {
      // Kingside castling
      const kingsideRookIndex = piece.color === 'WHITE' ? 63 : 7;
      const kingsideRook = this.squares[kingsideRookIndex].piece;
      if (kingsideRook && kingsideRook.type === 'ROOK' && !kingsideRook.hasMoved) {
        const between1 = index + 1;
        const between2 = index + 2;
        if (
          !this.squares[between1].piece &&
          !this.squares[between2].piece &&
          !this.isSquareAttacked(between1, piece.color) &&
          !this.isSquareAttacked(between2, piece.color)
        ) {
          moves.push(index + 2);
        }
      }

      // Queenside castling
      const queensideRookIndex = piece.color === 'WHITE' ? 56 : 0;
      const queensideRook = this.squares[queensideRookIndex].piece;
      if (queensideRook && queensideRook.type === 'ROOK' && !queensideRook.hasMoved) {
        const between1 = index - 1;
        const between2 = index - 2;
        const between3 = index - 3;
        if (
          !this.squares[between1].piece &&
          !this.squares[between2].piece &&
          !this.squares[between3].piece &&
          !this.isSquareAttacked(between1, piece.color) &&
          !this.isSquareAttacked(between2, piece.color)
        ) {
          moves.push(index - 2);
        }
      }
    }

    return moves;
  }

  // ─── SQUARE ATTACKED CHECK ─────────────────────────────────────────

  isSquareAttacked(squareIndex: number, byColor: string): boolean {
    const opponentColor = byColor === 'WHITE' ? 'BLACK' : 'WHITE';

    for (let i = 0; i < 64; i++) {
      const piece = this.squares[i].piece;
      if (piece && piece.color === opponentColor) {
        const moves = this.getPseudoLegalMoves(i, true);
        if (moves.includes(squareIndex)) {
          return true;
        }
      }
    }

    return false;
  }

  // ─── HELPERS ────────────────────────────────────────────────────────

  getRow(index: number): number {
    return Math.floor(index / 8);
  }

  getCol(index: number): number {
    return index % 8;
  }

  startGame(): void {
    this.initializeBoard();
  }
}
