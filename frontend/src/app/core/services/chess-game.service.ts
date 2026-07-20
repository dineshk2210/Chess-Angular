import { Injectable, computed, inject, signal } from '@angular/core';
import { Chess, PieceSymbol, Square } from 'chess.js';
import { FILES } from '../constants/chess.constants';
import { BoardSquare, CapturedPieces, ChessGameState, GameColor, GameStatus } from '../models/game-state.model';
import { ChessMove } from '../models/chess-move.model';
import { GameResult, GameResultType } from '../models/game-result.model';
import { PlayerService } from './player.service';

@Injectable({ providedIn: 'root' })
export class ChessGameService {
  private readonly playerService = inject(PlayerService);
  private game = new Chess();

  private readonly stateSignal = signal<ChessGameState>(this.createState());

  readonly boardOrientation = signal<GameColor>('white');
  readonly autoFlipBoard = signal(false);
  readonly state = this.stateSignal.asReadonly();
  readonly board = computed(() => this.stateSignal().board);
  readonly status = computed(() => this.stateSignal().status);
  readonly moveHistory = computed(() => this.stateSignal().moveHistory);
  readonly capturedPieces = computed(() => this.stateSignal().capturedPieces);
  readonly result = computed(() => this.stateSignal().result);

  readonly activeBackendGameId = signal<string | null>(null);
  readonly whiteTime = signal(60);
  readonly blackTime = signal(60);
  readonly autoAbortRemaining = signal<number | null>(null);
  readonly autoAbortVisible = computed(() => {
    const remaining = this.autoAbortRemaining();

    return remaining !== null && remaining <= this.getAutoAbortSeconds() - 5;
  });

  private gameTimeSeconds = 600;

  private activeClock: GameColor = 'white';
  private timerId?: number;
  private autoAbortTimerId?: number;

  startGame(): void {
    this.game = new Chess();
    this.activeBackendGameId.set(null);
    this.whiteTime.set(this.gameTimeSeconds);
    this.blackTime.set(this.gameTimeSeconds);

    this.activeClock = 'white';
    this.stateSignal.set(this.createState(Date.now()));

    this.startClock();
    this.startAutoAbortCountdown();
  }

  resetGame(): void {
    this.startGame();
  }

  setGameTime(minutes: number): void {
    this.gameTimeSeconds = minutes * 60;
  }

  getGameTimeMinutes(): number {
    return Math.round(this.gameTimeSeconds / 60);
  }

  setAutoFlip(enabled: boolean): void {
    this.autoFlipBoard.set(enabled);
    if (enabled) {
      this.boardOrientation.set(
        this.game.turn() === 'w'
          ? 'white'
          : 'black'
      );
    } else {
      this.boardOrientation.set('white');
    }
  }

  toggleAutoFlip(): void {
    this.autoFlipBoard.update(v => !v);
  }

  selectSquare(square: Square): void {
    const selectedSquare = this.stateSignal().selectedSquare;
    const validMoves = this.stateSignal().validMoves;

    if (selectedSquare && validMoves.includes(square)) {
      this.makeMove(selectedSquare, square);
      return;
    }

    const piece = this.game.get(square);
    if (!piece || piece.color !== this.game.turn()) {
      this.clearSelection();
      return;
    }

    this.stateSignal.update((state) => ({
      ...state,
      selectedSquare: square,
      validMoves: this.getLegalTargets(square),
    }));
  }

  clearSelection(): void {
    this.stateSignal.update((state) => ({
      ...state,
      selectedSquare: null,
      validMoves: [],
    }));
  }

  makeMove(from: Square, to: Square, promotion: PieceSymbol = 'q'): boolean {
    if (this.game.isGameOver() || this.stateSignal().result) {
      return false;
    }

    const move = this.game.move({ from, to, promotion });
    if (!move) {
      this.clearSelection();
      return false;
    }
    if (this.autoFlipBoard()) {
      this.boardOrientation.set(
        this.game.turn() === 'w'
          ? 'white'
          : 'black'
      );
    }
    this.activeClock = this.activeClock === 'white' ? 'black' : 'white';
    this.syncState({ from: move.from, to: move.to });
    this.updateAutoAbortCountdown();
    return true;
  }

  resign(color: GameColor): void {
    this.stopClock();
    this.stopAutoAbortCountdown();
    const winnerColor = color === 'white' ? 'black' : 'white';
    const result = this.createResult('manual', winnerColor);
    this.stateSignal.update((state) => ({
      ...state,
      result,
      endedAt: Date.now(),
      status: {
        ...state.status,
        message: `${this.playerService.getPlayerName(winnerColor)} wins by resignation.`,
      },
    }));
  }

  getwinnerColorPiece(): GameColor {
    return this.toGameColor(this.game.turn());
  }

  setActiveBackendGameId(gameId: string | null): void {
    this.activeBackendGameId.set(gameId);
  }

  isCheck(): boolean {
    return this.game.isCheck();
  }

  isCheckmate(): boolean {
    return this.game.isCheckmate();
  }

  isDraw(): boolean {
    return this.game.isDraw();
  }

  isStalemate(): boolean {
    return this.game.isStalemate();
  }

  getMoveHistory(): ChessMove[] {
    return this.stateSignal().moveHistory;
  }

  getLegalTargets(square: Square): Square[] {
    return this.game.moves({ square, verbose: true }).map((move) => move.to);
  }

  private syncState(lastMove: { from: Square; to: Square } | null = null): void {
    const startedAt = this.stateSignal().startedAt ?? Date.now();
    const result = this.computeResult(startedAt);

    if (result) {
      this.stopClock();
      this.stopAutoAbortCountdown();
    }

    this.stateSignal.set(this.createState(startedAt, lastMove, result));
  }

  private createState(
    startedAt: number | null = null,
    lastMove: { from: Square; to: Square } | null = null,
    result: GameResult | null = null,
  ): ChessGameState {
    const endedAt = result ? Date.now() : null;

    return {
      fen: this.game.fen(),
      board: this.mapBoard(),
      selectedSquare: null,
      validMoves: [],
      lastMove,
      moveHistory: this.mapHistory(),
      capturedPieces: this.mapCapturedPieces(),
      status: this.createStatus(result),
      result,
      startedAt,
      endedAt,
    };
  }

  private mapBoard(): BoardSquare[] {
    const board = this.game.board();
    const squares: BoardSquare[] = [];

    for (let rankIndex = 0; rankIndex < 8; rankIndex += 1) {
      const rank = String(8 - rankIndex);
      for (let fileIndex = 0; fileIndex < 8; fileIndex += 1) {
        const file = FILES[fileIndex];
        const square = `${file}${rank}` as Square;
        const piece = board[rankIndex][fileIndex];

        squares.push({
          square,
          file,
          rank,
          index: rankIndex * 8 + fileIndex,
          piece: piece
            ? {
                square,
                type: piece.type,
                color: this.toGameColor(piece.color),
              }
            : null,
        });
      }
    }

    return squares;
  }

  private mapHistory(): ChessMove[] {
    return this.game.history({ verbose: true }).map((move, index) => ({
      from: move.from,
      to: move.to,
      piece: move.piece,
      notation: move.san,
      color: this.toGameColor(move.color),
      captured: move.captured,
      promotion: move.promotion,
      moveNumber: Math.floor(index / 2) + 1,
    }));
  }

  private mapCapturedPieces(): CapturedPieces {
    const captured: CapturedPieces = { white: [], black: [] };

    for (const move of this.game.history({ verbose: true })) {
      if (!move.captured) {
        continue;
      }

      const capturedColor = move.color === 'w' ? 'black' : 'white';
      captured[capturedColor].push(move.captured);
    }

    return captured;
  }

  private createStatus(result: GameResult | null): GameStatus {
    const winnerColorPiece = this.getwinnerColorPiece();
    const inCheck = this.game.isCheck();
    const isCheckmate = this.game.isCheckmate();
    const isStalemate = this.game.isStalemate();
    const isThreefoldRepetition = this.game.isThreefoldRepetition();
    const isInsufficientMaterial = this.game.isInsufficientMaterial();
    const isDraw = this.game.isDraw();
    const isFiftyMoveRule = this.isFiftyMoveRule();

    return {
      winnerColorPiece,
      inCheck,
      isCheckmate,
      isDraw,
      isStalemate,
      isThreefoldRepetition,
      isInsufficientMaterial,
      isFiftyMoveRule,
      message: this.getStatusMessage({
        winnerColorPiece,
        inCheck,
        isCheckmate,
        isDraw,
        isStalemate,
        isThreefoldRepetition,
        isInsufficientMaterial,
        isFiftyMoveRule,
        result,
      }),
    };
  }

  private getStatusMessage(input: {
    winnerColorPiece: GameColor;
    inCheck: boolean;
    isCheckmate: boolean;
    isDraw: boolean;
    isStalemate: boolean;
    isThreefoldRepetition: boolean;
    isInsufficientMaterial: boolean;
    isFiftyMoveRule: boolean;
    result: GameResult | null;
  }): string {
    if (input.result) {
      if (input.result.resultType === 'aborted') {
        return 'Game aborted because the first move timer expired.';
      }

      return input.result.winner === 'Draw'
        ? `Draw by ${this.formatResultType(input.result.resultType)}.`
        : `${input.result.winner} wins by ${this.formatResultType(input.result.resultType)}.`;
    }

    if (input.isCheckmate) {
      return 'Checkmate.';
    }

    if (input.isStalemate) {
      return 'Stalemate.';
    }

    if (input.isThreefoldRepetition) {
      return 'Draw available by threefold repetition.';
    }

    if (input.isInsufficientMaterial) {
      return 'Draw by insufficient material.';
    }

    if (input.isFiftyMoveRule) {
      return 'Draw by the fifty move rule.';
    }

    if (input.isDraw) {
      return 'Draw.';
    }

    if (input.inCheck) {
      return `${this.playerService.getPlayerName(input.winnerColorPiece)} is in check.`;
    }

    return `${this.playerService.getPlayerName(input.winnerColorPiece)} to move.`;
  }

  private computeResult(startedAt: number): GameResult | null {
    if (this.game.isCheckmate()) {
      const winnerColor = this.game.turn() === 'w' ? 'black' : 'white';
      return this.createResult('checkmate', winnerColor, startedAt);
    }

    if (this.game.isStalemate()) {
      return this.createResult('stalemate', null, startedAt);
    }

    if (this.game.isThreefoldRepetition()) {
      return this.createResult('threefold-repetition', null, startedAt);
    }

    if (this.game.isInsufficientMaterial()) {
      return this.createResult('insufficient-material', null, startedAt);
    }

    if (this.isFiftyMoveRule()) {
      return this.createResult('fifty-move-rule', null, startedAt);
    }

    if (this.game.isDraw()) {
      return this.createResult('draw', null, startedAt);
    }

    return null;
  }

  private createResult(resultType: GameResultType, winnerColor: GameColor | null, startedAt = this.stateSignal().startedAt ?? Date.now()): GameResult {
    const now = Date.now();

    return {
      winner: winnerColor ? this.playerService.getPlayerName(winnerColor) : resultType === 'aborted' ? 'NONE' : 'Draw',
      resultType,
      moveCount: this.game.history().length,
      duration: Math.max(0, now - startedAt),
    };
  }

  private isFiftyMoveRule(): boolean {
    const fenParts = this.game.fen().split(' ');
    const halfMoveClock = Number(fenParts[4] ?? 0);
    return halfMoveClock >= 100;
  }

  private toGameColor(color: 'w' | 'b'): GameColor {
    return color === 'w' ? 'white' : 'black';
  }

  private formatResultType(resultType: GameResultType): string {
    return resultType.replaceAll('-', ' ');
  }

  private startClock(): void {
    this.stopClock();

    this.timerId = window.setInterval(() => {
      if (this.activeClock === 'white') {
        const remaining = this.whiteTime();

        if (remaining <= 0) {
          this.stopClock();
          this.resign('white');
          return;
        }

        this.whiteTime.set(remaining - 1);
      } else {
        const remaining = this.blackTime();

        if (remaining <= 0) {
          this.stopClock();
          this.resign('black');
          return;
        }

        this.blackTime.set(remaining - 1);
      }
    }, 1000);
  }

  private stopClock(): void {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = undefined;
    }
  }

  private startAutoAbortCountdown(): void {
    this.stopAutoAbortCountdown();
    this.autoAbortRemaining.set(this.getAutoAbortSeconds());

    this.autoAbortTimerId = window.setInterval(() => {
      const remaining = this.autoAbortRemaining();

      if (remaining === null) {
        this.stopAutoAbortCountdown();
        return;
      }

      if (remaining <= 1) {
        this.abortGame();
        return;
      }

      this.autoAbortRemaining.set(remaining - 1);
    }, 1000);
  }

  private updateAutoAbortCountdown(): void {
    if (this.currentPlayerHasMoved() || this.stateSignal().result) {
      this.stopAutoAbortCountdown();
      return;
    }

    this.startAutoAbortCountdown();
  }

  private abortGame(): void {
    this.stopClock();
    this.stopAutoAbortCountdown();

    const result = this.createResult('aborted', null);

    this.stateSignal.update((state) => ({
      ...state,
      result,
      endedAt: Date.now(),
      selectedSquare: null,
      validMoves: [],
      status: this.createStatus(result),
    }));
  }

  private stopAutoAbortCountdown(): void {
    if (this.autoAbortTimerId) {
      clearInterval(this.autoAbortTimerId);
      this.autoAbortTimerId = undefined;
    }

    this.autoAbortRemaining.set(null);
  }

  private currentPlayerHasMoved(): boolean {
    const activeColor = this.game.turn();

    return this.game.history({ verbose: true }).some((move) => move.color === activeColor);
  }

  private getAutoAbortSeconds(): number {
    const gameTimeMinutes = this.gameTimeSeconds / 60;

    if (gameTimeMinutes <= 1) {
      return 10;
    }

    if (gameTimeMinutes <= 3) {
      return 15;
    }

    return Math.round(this.gameTimeSeconds * 0.1);
  }

}
