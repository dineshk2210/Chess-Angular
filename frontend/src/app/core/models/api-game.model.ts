import { User } from './user.model';

export type ApiPlayerColor = 'white' | 'black' | 'random';

export interface ApiMove {
  id?: string;
  moveNumber: number;
  from: string;
  to: string;
  san: string;
  player: 'white' | 'black';
  createdAt?: string;
}

export interface ApiGame {
  id: string;
  userId?: string;
  whitePlayerName?: string;
  blackPlayerName?: string;
  winnerName?: string;
  winner?: User;
  winnerColorPiece: 'white' | 'black' | 'NONE';
  status: string;
  fen: string;
  initialTime: number;
  whiteRemainingTime: number;
  blackRemainingTime: number;
  moves?: ApiMove[];
  createdAt: string;
  updatedAt: string;
}

export interface GameHistoryItem {
  id: string;
  userId?: string;
  localHistoryId?: string;
  opponent?: string;
  whitePlayer?: string;
  blackPlayer?: string;
  color?: string;
  status: string;
  winner: string;
  totalMoves: number;
  createdAt: string;
  initialTime: number;
  duration?: number;
  resultType?: string;
  ratingChange?: number;
  source?: 'backend' | 'local';
}

export interface CompletedLocalGamePayload {
  gameId?: string;
  localHistoryId: string;
  whitePlayerName: string;
  blackPlayerName: string;
  winnerName: string;
  resultType: string;
  totalMoves: number;
  initialTime: number;
  duration: number;
  ratingChange: number;
  fen: string;
  winnerColorPiece: 'white' | 'black' | 'NONE';
  whiteRemainingTime: number;
  blackRemainingTime: number;
  moves: {
    moveNumber: number;
    from: string;
    to: string;
    san: string;
    player: 'white' | 'black';
  }[];
}

export interface StartedLocalGamePayload {
  whitePlayerName: string;
  blackPlayerName: string;
  initialTime: number;
  fen: string;
  winnerColorPiece: 'white' | 'black';
  whiteRemainingTime: number;
  blackRemainingTime: number;
}
