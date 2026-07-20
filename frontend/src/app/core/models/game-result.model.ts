export type GameResultType =
  | 'checkmate'
  | 'stalemate'
  | 'draw'
  | 'threefold-repetition'
  | 'fifty-move-rule'
  | 'insufficient-material'
  | 'manual'
  | 'aborted';

export interface GameResult {
  winner: string;
  resultType: GameResultType;
  moveCount: number;
  duration: number;
}
