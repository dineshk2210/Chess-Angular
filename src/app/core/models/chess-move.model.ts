export interface ChessMove {
  from: string;
  to: string;
  piece: string;
  notation: string;
  color: 'white' | 'black';
  captured?: string;
  promotion?: string;
  moveNumber: number;
}
