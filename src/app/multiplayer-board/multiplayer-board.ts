import { Component, OnInit, OnDestroy, NgZone, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ChessPiecesComponent } from '../chess-pieces/chess-pieces';
import { GameService, GameState, GamePiece } from '../game.service';

interface Square {
  piece?: GamePiece;
}

@Component({
  selector: 'app-multiplayer-board',
  standalone: true,
  imports: [CommonModule, ChessPiecesComponent],
  templateUrl: './multiplayer-board.html',
  styleUrls: ['./multiplayer-board.css']
})
export class MultiplayerBoardComponent implements OnInit, OnDestroy {

  squares: Square[] = [];
  selectedSquare: number | null = null;
  validMoves: number[] = [];
  currentTurn: string = 'WHITE';
  gameStatus: string = '';
  enPassantTarget: number | null = null;
  lastMoveFrom: number | null = null;
  lastMoveTo: number | null = null;

  gameCode: string = '';
  playerColor: string | null = null;
  opponentJoined: boolean = false;
  ranks: string[] = ['8', '7', '6', '5', '4', '3', '2', '1'];
  files: string[] = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

  showPromotionDialog: boolean = false;
  promotionSquare: number | null = null;
  pendingPromotionFrom: number | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private gameService: GameService,
    private ngZone: NgZone,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.gameCode = this.route.snapshot.params['code'];
    if (!this.gameCode) {
      this.router.navigate(['/lobby']);
      return;
    }

    // Listen to real-time game updates
    this.gameService.listenToGame(this.gameCode, (gameState: GameState) => {
      this.ngZone.run(() => {
        this.onGameStateUpdate(gameState);
        this.cdr.detectChanges();
      });
    });
  }

  ngOnDestroy(): void {
    this.gameService.stopListening();
  }

  onGameStateUpdate(gameState: GameState): void {
    // Determine player color
    this.playerColor = this.gameService.getPlayerColor(gameState);

    // Update board
    this.squares = [];
    for (let i = 0; i < 64; i++) {
      this.squares.push({
        piece: gameState.board[i] || undefined
      });
    }

    this.currentTurn = gameState.currentTurn;
    this.enPassantTarget = gameState.enPassantTarget;
    this.opponentJoined = gameState.status !== 'waiting';

    // Last move highlighting
    if (gameState.lastMove) {
      this.lastMoveFrom = gameState.lastMove.from;
      this.lastMoveTo = gameState.lastMove.to;
    }

    // Game status
    if (gameState.status === 'checkmate') {
      this.gameStatus = `Checkmate! ${gameState.winner} wins!`;
    } else if (gameState.status === 'stalemate') {
      this.gameStatus = 'Stalemate! Draw!';
    } else if (this.isInCheck(this.currentTurn)) {
      this.gameStatus = `${this.currentTurn} is in check!`;
    } else {
      this.gameStatus = '';
    }

    // Clear selection when it's not our turn
    if (this.currentTurn !== this.playerColor) {
      this.selectedSquare = null;
      this.validMoves = [];
    }
  }

  isMyTurn(): boolean {
    return this.currentTurn === this.playerColor;
  }

  onSquareClick(index: number): void {
    if (this.showPromotionDialog) return;
    if (!this.opponentJoined) return;
    if (!this.isMyTurn()) return;
    if (this.gameStatus && !this.gameStatus.includes('check!')) return;

    const clickedSquare = this.squares[index];

    // Select own piece
    if (clickedSquare.piece && clickedSquare.piece.color === this.playerColor) {
      this.selectedSquare = index;
      this.validMoves = this.getLegalMoves(index);
      return;
    }

    if (this.selectedSquare === null) return;

    if (!this.validMoves.includes(index)) {
      this.selectedSquare = null;
      this.validMoves = [];
      return;
    }

    this.executeMove(this.selectedSquare, index);
  }

  async executeMove(from: number, to: number): Promise<void> {
    const piece = this.squares[from].piece!;

    // Handle en passant capture
    let enPassantCapture: number | null = null;
    if (piece.type === 'PAWN' && to === this.enPassantTarget) {
      enPassantCapture = piece.color === 'WHITE' ? to + 8 : to - 8;
      this.squares[enPassantCapture].piece = undefined;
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
    let newEnPassantTarget: number | null = null;
    if (piece.type === 'PAWN' && Math.abs(from - to) === 16) {
      newEnPassantTarget = (from + to) / 2;
    }

    // Move piece
    this.squares[to].piece = piece;
    this.squares[from].piece = undefined;
    piece.hasMoved = true;

    // Check for pawn promotion
    const destRow = this.getRow(to);
    if (piece.type === 'PAWN' && (destRow === 0 || destRow === 7)) {
      this.promotionSquare = to;
      this.pendingPromotionFrom = from;
      this.showPromotionDialog = true;
      // Store state temporarily — will sync after promotion choice
      return;
    }

    // Determine next turn
    const nextTurn = this.currentTurn === 'WHITE' ? 'BLACK' : 'WHITE';

    // Check game end conditions
    let status: 'active' | 'checkmate' | 'stalemate' = 'active';
    let winner: string | null = null;

    if (this.isCheckmate(nextTurn)) {
      status = 'checkmate';
      winner = this.currentTurn;
    } else if (this.isStalemate(nextTurn)) {
      status = 'stalemate';
    }

    // Build board array for Firestore
    const board = this.squares.map(sq => sq.piece || null);

    // Sync to Firebase
    await this.gameService.makeMove(this.gameCode, {
      board: board,
      currentTurn: nextTurn,
      lastMove: { from, to },
      enPassantTarget: newEnPassantTarget,
      status: status,
      winner: winner
    });

    this.selectedSquare = null;
    this.validMoves = [];
  }

  async promotePawn(pieceType: string): Promise<void> {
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

    const nextTurn = this.currentTurn === 'WHITE' ? 'BLACK' : 'WHITE';
    let status: 'active' | 'checkmate' | 'stalemate' = 'active';
    let winner: string | null = null;

    if (this.isCheckmate(nextTurn)) {
      status = 'checkmate';
      winner = this.currentTurn;
    } else if (this.isStalemate(nextTurn)) {
      status = 'stalemate';
    }

    const board = this.squares.map(sq => sq.piece || null);

    await this.gameService.makeMove(this.gameCode, {
      board: board,
      currentTurn: nextTurn,
      lastMove: { from: this.pendingPromotionFrom!, to: this.promotionSquare },
      enPassantTarget: null,
      status: status,
      winner: winner
    });

    this.promotionSquare = null;
    this.pendingPromotionFrom = null;
    this.selectedSquare = null;
    this.validMoves = [];
  }

  // ─── MOVE LOGIC (same as single player) ────────────────────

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
    const fromPiece = this.squares[from].piece;
    const toPiece = this.squares[to].piece;
    let enPassantCapturedIndex: number | null = null;
    let enPassantCapturedPiece: GamePiece | undefined;

    if (fromPiece?.type === 'PAWN' && to === this.enPassantTarget) {
      enPassantCapturedIndex = color === 'WHITE' ? to + 8 : to - 8;
      enPassantCapturedPiece = this.squares[enPassantCapturedIndex].piece;
      this.squares[enPassantCapturedIndex].piece = undefined;
    }

    this.squares[to].piece = fromPiece;
    this.squares[from].piece = undefined;
    const inCheck = this.isInCheck(color);
    this.squares[from].piece = fromPiece;
    this.squares[to].piece = toPiece;

    if (enPassantCapturedIndex !== null) {
      this.squares[enPassantCapturedIndex].piece = enPassantCapturedPiece;
    }
    return inCheck;
  }

  isInCheck(color: string): boolean {
    const kingIndex = this.findKing(color);
    if (kingIndex === -1) return false;
    const opponentColor = color === 'WHITE' ? 'BLACK' : 'WHITE';
    for (let i = 0; i < 64; i++) {
      const piece = this.squares[i].piece;
      if (piece && piece.color === opponentColor) {
        const moves = this.getPseudoLegalMoves(i, true);
        if (moves.includes(kingIndex)) return true;
      }
    }
    return false;
  }

  findKing(color: string): number {
    for (let i = 0; i < 64; i++) {
      const piece = this.squares[i].piece;
      if (piece && piece.type === 'KING' && piece.color === color) return i;
    }
    return -1;
  }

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
        if (this.getLegalMoves(i).length > 0) return true;
      }
    }
    return false;
  }

  getPseudoLegalMoves(index: number, attackOnly: boolean = false): number[] {
    const piece = this.squares[index].piece;
    if (!piece) return [];
    switch (piece.type) {
      case 'PAWN': return this.getPawnMoves(index, attackOnly);
      case 'ROOK': return this.getSlidingMoves(index, [{dr:-1,dc:0},{dr:1,dc:0},{dr:0,dc:-1},{dr:0,dc:1}]);
      case 'BISHOP': return this.getSlidingMoves(index, [{dr:-1,dc:-1},{dr:-1,dc:1},{dr:1,dc:-1},{dr:1,dc:1}]);
      case 'QUEEN': return this.getSlidingMoves(index, [{dr:-1,dc:0},{dr:1,dc:0},{dr:0,dc:-1},{dr:0,dc:1},{dr:-1,dc:-1},{dr:-1,dc:1},{dr:1,dc:-1},{dr:1,dc:1}]);
      case 'KNIGHT': return this.getKnightMoves(index);
      case 'KING': return this.getKingMoves(index, attackOnly);
      default: return [];
    }
  }

  getPawnMoves(index: number, attackOnly: boolean = false): number[] {
    const moves: number[] = [];
    const piece = this.squares[index].piece;
    if (!piece) return moves;
    const direction = piece.color === 'WHITE' ? -8 : 8;
    const startRow = piece.color === 'WHITE' ? 6 : 1;
    const col = this.getCol(index);

    if (!attackOnly) {
      const oneStep = index + direction;
      if (oneStep >= 0 && oneStep < 64 && !this.squares[oneStep].piece) {
        moves.push(oneStep);
        if (this.getRow(index) === startRow) {
          const twoStep = index + direction * 2;
          if (twoStep >= 0 && twoStep < 64 && !this.squares[twoStep].piece) {
            moves.push(twoStep);
          }
        }
      }
    }

    const captureOffsets = piece.color === 'WHITE' ? [-9, -7] : [7, 9];
    for (const offset of captureOffsets) {
      const target = index + offset;
      if (target < 0 || target >= 64) continue;
      if (Math.abs(this.getCol(target) - col) !== 1) continue;
      if (attackOnly) {
        moves.push(target);
      } else {
        const targetPiece = this.squares[target].piece;
        if (targetPiece && targetPiece.color !== piece.color) moves.push(target);
        if (target === this.enPassantTarget) moves.push(target);
      }
    }
    return moves;
  }

  getSlidingMoves(index: number, directions: {dr:number;dc:number}[]): number[] {
    const moves: number[] = [];
    const piece = this.squares[index].piece;
    if (!piece) return moves;
    const row = this.getRow(index);
    const col = this.getCol(index);
    for (const dir of directions) {
      let r = row + dir.dr, c = col + dir.dc;
      while (r >= 0 && r < 8 && c >= 0 && c < 8) {
        const ti = r * 8 + c;
        const tp = this.squares[ti].piece;
        if (!tp) { moves.push(ti); }
        else { if (tp.color !== piece.color) moves.push(ti); break; }
        r += dir.dr; c += dir.dc;
      }
    }
    return moves;
  }

  getKnightMoves(index: number): number[] {
    const moves: number[] = [];
    const piece = this.squares[index].piece;
    if (!piece) return moves;
    const row = this.getRow(index), col = this.getCol(index);
    const offsets = [{dr:-2,dc:-1},{dr:-2,dc:1},{dr:-1,dc:-2},{dr:-1,dc:2},{dr:1,dc:-2},{dr:1,dc:2},{dr:2,dc:-1},{dr:2,dc:1}];
    for (const o of offsets) {
      const r = row+o.dr, c = col+o.dc;
      if (r<0||r>=8||c<0||c>=8) continue;
      const ti = r*8+c;
      const tp = this.squares[ti].piece;
      if (!tp || tp.color !== piece.color) moves.push(ti);
    }
    return moves;
  }

  getKingMoves(index: number, attackOnly: boolean = false): number[] {
    const moves: number[] = [];
    const piece = this.squares[index].piece;
    if (!piece) return moves;
    const row = this.getRow(index), col = this.getCol(index);
    const offsets = [{dr:-1,dc:-1},{dr:-1,dc:0},{dr:-1,dc:1},{dr:0,dc:-1},{dr:0,dc:1},{dr:1,dc:-1},{dr:1,dc:0},{dr:1,dc:1}];
    for (const o of offsets) {
      const r = row+o.dr, c = col+o.dc;
      if (r<0||r>=8||c<0||c>=8) continue;
      const ti = r*8+c;
      const tp = this.squares[ti].piece;
      if (!tp || tp.color !== piece.color) moves.push(ti);
    }

    if (!attackOnly && !piece.hasMoved && !this.isInCheck(piece.color)) {
      const kingsideRookIndex = piece.color === 'WHITE' ? 63 : 7;
      const kingsideRook = this.squares[kingsideRookIndex].piece;
      if (kingsideRook && kingsideRook.type === 'ROOK' && !kingsideRook.hasMoved) {
        if (!this.squares[index+1].piece && !this.squares[index+2].piece &&
            !this.isSquareAttacked(index+1, piece.color) && !this.isSquareAttacked(index+2, piece.color)) {
          moves.push(index+2);
        }
      }
      const queensideRookIndex = piece.color === 'WHITE' ? 56 : 0;
      const queensideRook = this.squares[queensideRookIndex].piece;
      if (queensideRook && queensideRook.type === 'ROOK' && !queensideRook.hasMoved) {
        if (!this.squares[index-1].piece && !this.squares[index-2].piece && !this.squares[index-3].piece &&
            !this.isSquareAttacked(index-1, piece.color) && !this.isSquareAttacked(index-2, piece.color)) {
          moves.push(index-2);
        }
      }
    }
    return moves;
  }

  isSquareAttacked(squareIndex: number, byColor: string): boolean {
    const opponentColor = byColor === 'WHITE' ? 'BLACK' : 'WHITE';
    for (let i = 0; i < 64; i++) {
      const piece = this.squares[i].piece;
      if (piece && piece.color === opponentColor) {
        if (this.getPseudoLegalMoves(i, true).includes(squareIndex)) return true;
      }
    }
    return false;
  }

  isLightSquare(index: number): boolean {
    return (this.getRow(index) + this.getCol(index)) % 2 === 0;
  }

  isKingInCheck(index: number): boolean {
    const piece = this.squares[index].piece;
    if (!piece || piece.type !== 'KING') return false;
    if (piece.color !== this.currentTurn) return false;
    return this.isInCheck(piece.color);
  }

  getRow(index: number): number { return Math.floor(index / 8); }
  getCol(index: number): number { return index % 8; }

  goToLobby(): void {
    this.router.navigate(['/lobby']);
  }
}
