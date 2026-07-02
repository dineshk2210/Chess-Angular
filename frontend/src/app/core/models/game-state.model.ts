import type { PieceSymbol, Square } from 'chess.js';
import { ChessMove } from './chess-move.model';
import { GameResult } from './game-result.model';

export type GameColor = 'white' | 'black';

export interface BoardPiece {
  square: Square;
  type: PieceSymbol;
  color: GameColor;
}

export interface BoardSquare {
  square: Square;
  file: string;
  rank: string;
  index: number;
  piece: BoardPiece | null;
}

export interface CapturedPieces {
  white: PieceSymbol[];
  black: PieceSymbol[];
}

export interface GameStatus {
  winnerColorPiece: GameColor;
  inCheck: boolean;
  isCheckmate: boolean;
  isDraw: boolean;
  isStalemate: boolean;
  isThreefoldRepetition: boolean;
  isInsufficientMaterial: boolean;
  isFiftyMoveRule: boolean;
  message: string;
}

export interface ChessGameState {
  fen: string;
  board: BoardSquare[];
  selectedSquare: Square | null;
  validMoves: Square[];
  lastMove: { from: Square; to: Square } | null;
  moveHistory: ChessMove[];
  capturedPieces: CapturedPieces;
  status: GameStatus;
  result: GameResult | null;
  startedAt: number | null;
  endedAt: number | null;
}
