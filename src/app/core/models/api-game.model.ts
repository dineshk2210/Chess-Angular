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
  whitePlayer: User;
  blackPlayer: User;
  winner?: User;
  currentTurn: 'white' | 'black';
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
