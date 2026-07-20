export interface CompletedLocalMoveDto {
  moveNumber: number;
  from: string;
  to: string;
  san: string;
  player: 'white' | 'black';
  fenAfterMove?: string;
}

export interface CompletedLocalGameDto {
  gameId?: string;
  localHistoryId: string;
  whitePlayerName: string;
  blackPlayerName: string;
  winnerName: string;
  resultType: string;
  totalMoves: number;
  initialTime: number;
  duration: number;
  ratingChange?: number;
  fen: string;
  winnerColorPiece: 'white' | 'black' | 'NONE';
  whiteRemainingTime: number;
  blackRemainingTime: number;
  moves: CompletedLocalMoveDto[];
}
