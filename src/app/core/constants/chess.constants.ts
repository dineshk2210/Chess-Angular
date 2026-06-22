import type { PieceSymbol } from 'chess.js';

export const PIECE_GLYPHS: Record<'white' | 'black', Record<PieceSymbol, string>> = {
  white: {
    p: '\u2659',
    n: '\u2658',
    b: '\u2657',
    r: '\u2656',
    q: '\u2655',
    k: '\u2654',
  },
  black: {
    p: '\u265f',
    n: '\u265e',
    b: '\u265d',
    r: '\u265c',
    q: '\u265b',
    k: '\u265a',
  },
};

export const PIECE_NAMES: Record<PieceSymbol, string> = {
  p: 'Pawn',
  n: 'Knight',
  b: 'Bishop',
  r: 'Rook',
  q: 'Queen',
  k: 'King',
};

export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
