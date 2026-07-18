import { Injectable } from '@angular/core';
import { db } from './firebase';
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  onSnapshot,
  Unsubscribe
} from 'firebase/firestore';

export interface GamePiece {
  type: string;
  color: string;
  symbol: string;
  hasMoved?: boolean;
}

export interface GameState {
  board: (GamePiece | null)[];
  currentTurn: string;
  players: { white: string | null; black: string | null };
  status: 'waiting' | 'active' | 'checkmate' | 'stalemate' | 'draw';
  lastMove: { from: number; to: number } | null;
  enPassantTarget: number | null;
  winner: string | null;
  gameCode: string;
}

@Injectable({
  providedIn: 'root'
})
export class GameService {

  private playerId: string;
  private unsubscribe: Unsubscribe | null = null;

  constructor() {
    this.playerId = this.getOrCreatePlayerId();
    // Warm up Firestore connection on service init (fire and forget)
    this.warmUp();
  }

  private async warmUp(): Promise<void> {
    try {
      await getDoc(doc(db, 'games', '__warmup__'));
    } catch (e) {
      // Ignore - just warming up the connection
    }
  }

  private getOrCreatePlayerId(): string {
    // Use sessionStorage so each browser tab/window gets its own ID
    let id = sessionStorage.getItem('chess-player-id');
    if (!id) {
      id = this.generateId(12);
      sessionStorage.setItem('chess-player-id', id);
    }
    return id;
  }

  getPlayerId(): string {
    return this.playerId;
  }

  generateGameCode(): string {
    return this.generateId(6).toUpperCase();
  }

  private generateId(length: number): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  getInitialBoard(): (GamePiece | null)[] {
    const board: (GamePiece | null)[] = [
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

      ...Array(32).fill(null),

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
    return board;
  }

  async createGame(): Promise<string> {
    const gameCode = this.generateGameCode();

    const gameState: GameState = {
      board: this.getInitialBoard(),
      currentTurn: 'WHITE',
      players: { white: this.playerId, black: null },
      status: 'waiting',
      lastMove: null,
      enPassantTarget: null,
      winner: null,
      gameCode: gameCode
    };

    await setDoc(doc(db, 'games', gameCode), gameState);
    return gameCode;
  }

  async joinGame(gameCode: string): Promise<{ success: boolean; error?: string; playerColor?: string }> {
    const gameRef = doc(db, 'games', gameCode);
    const gameSnap = await getDoc(gameRef);

    if (!gameSnap.exists()) {
      return { success: false, error: 'Game not found. Check the code and try again.' };
    }

    const gameData = gameSnap.data() as GameState;

    // Check if player is already in the game
    if (gameData.players.white === this.playerId) {
      return { success: true, playerColor: 'WHITE' };
    }
    if (gameData.players.black === this.playerId) {
      return { success: true, playerColor: 'BLACK' };
    }

    // Check if game is full
    if (gameData.players.black !== null) {
      return { success: false, error: 'Game is already full.' };
    }

    // Join as black
    await updateDoc(gameRef, {
      'players.black': this.playerId,
      'status': 'active'
    });

    return { success: true, playerColor: 'BLACK' };
  }

  listenToGame(gameCode: string, callback: (gameState: GameState) => void): void {
    this.stopListening();
    const gameRef = doc(db, 'games', gameCode);
    this.unsubscribe = onSnapshot(gameRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data() as GameState;
        console.log('Game state updated:', data.status, 'turn:', data.currentTurn);
        callback(data);
      }
    }, (error) => {
      console.error('Firestore listen error:', error);
    });
  }

  stopListening(): void {
    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = null;
    }
  }

  async makeMove(gameCode: string, gameState: Partial<GameState>): Promise<void> {
    const gameRef = doc(db, 'games', gameCode);
    await updateDoc(gameRef, gameState as any);
  }

  getPlayerColor(gameState: GameState): string | null {
    if (gameState.players.white === this.playerId) return 'WHITE';
    if (gameState.players.black === this.playerId) return 'BLACK';
    return null;
  }
}
