# Chess Angular Project Onboarding Guide

## 1. Purpose

This document explains the Chess Angular application for a new team member. It covers the project structure, libraries, components, services, models, game logic, data flow, and the internal payload shapes passed between screens, components, and services.

The application is a local two-player chess game. It does not currently call a backend API. All match data is stored in Angular services in browser memory, and chess rules are handled by the `chess.js` library.

## 2. Technology And Libraries

| Library / Tool | Version In `package.json` | Purpose |
|---|---:|---|
| Angular | `^22.0.0` | Main frontend framework. The app uses standalone components, modern template syntax, routing, signals, and reactive forms. |
| Angular Router | `^22.0.0` | Handles navigation between home, setup, game, and result pages. |
| Angular Forms | `^22.0.0` | Used by the player setup form with validation. |
| Angular CDK | `^22.0.2` | Installed dependency. No direct usage is visible in the current source files. |
| `chess.js` | `^1.4.0` | Core chess engine for legal moves, board state, FEN, check, checkmate, stalemate, draw detection, and move history. |
| RxJS | `~7.8.0` | Used for the match timer with `interval(1000)`. |
| TypeScript | `~6.0.2` | Type-safe application code. |
| Vitest / jsdom | `^4.0.8` / `^28.0.0` | Test environment dependencies. |
| Prettier | `^3.8.1` | Code formatting. |

## 3. High-Level Architecture

The project follows a feature-based structure:

```text
src/app
  core/
    constants/
    guards/
    models/
    services/
  features/
    home/
    player-setup/
    chess-game/
      components/
    game-result/
  shared/
    pipes/
    styles/
```

### Main Design Idea

The app keeps the game state in services:

| Service | Responsibility |
|---|---|
| `PlayerService` | Stores the two players, their names, and assigned colors. |
| `ChessGameService` | Owns the `chess.js` game instance, creates the board view model, validates moves, tracks move history, computes status, and produces result data. |

Feature components read signals from these services and render the UI. User actions are sent back to the services through method calls or Angular component outputs.

## 4. Route Map

Source file: `src/app/app.routes.ts`

```mermaid
flowchart LR
  A["/ HomeComponent"] -->|Start Game| B["/setup PlayerSetupComponent"]
  B -->|Valid form + Start Match| C["/game ChessGameComponent"]
  C -->|Game ends in modal| C
  C -->|New Match| B
  C -->|Optional result route| D["/result GameResultComponent"]
  X["Unknown route **"] --> A

  G["playersReadyGuard"] --> C
  G -->|No players| B
```

| Path | Component | Notes |
|---|---|---|
| `/` | `HomeComponent` | Landing/home screen with chess preview and start action. |
| `/setup` | `PlayerSetupComponent` | Collects two player names and color selection. |
| `/game` | Lazy-loaded `ChessGameComponent` | Main match screen. Protected by `playersReadyGuard`. |
| `/result` | Lazy-loaded `GameResultComponent` | Summary page for the current finished game state. |
| `**` | Redirect | Sends unknown routes back to `/`. |

## 5. Runtime Component Tree

The active gameplay page is composed like this:

```mermaid
flowchart TD
  App["App<br/>router-outlet"] --> Router["Angular Router"]
  Router --> Home["HomeComponent"]
  Router --> Setup["PlayerSetupComponent"]
  Router --> Game["ChessGameComponent"]
  Router --> ResultPage["GameResultComponent"]

  Game --> Board["GameChessBoardComponent"]
  Game --> Status["GameStatusComponent"]
  Game --> Captured["CapturedPiecesComponent"]
  Game --> History["MoveHistoryComponent"]
  Game --> Controls["GameControlsComponent"]
  Game --> WhiteCard["PlayerCardComponent - white"]
  Game --> BlackCard["PlayerCardComponent - black"]
  Game --> Modal["ResultModalComponent"]
```

## 6. Core Data Models

### Player

Source file: `src/app/core/models/player.model.ts`

```ts
export type PlayerColor = 'white' | 'black';

export interface Player {
  id: string;
  name: string;
  color: PlayerColor;
}
```

Example internal payload:

```json
{
  "id": "generated-by-crypto-randomUUID",
  "name": "Alice",
  "color": "white"
}
```

### Board Piece And Board Square

Source file: `src/app/core/models/game-state.model.ts`

```ts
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
```

Example square payload:

```json
{
  "square": "e4",
  "file": "e",
  "rank": "4",
  "index": 36,
  "piece": {
    "square": "e4",
    "type": "p",
    "color": "white"
  }
}
```

Piece types come from `chess.js`:

| Symbol | Piece |
|---|---|
| `p` | Pawn |
| `n` | Knight |
| `b` | Bishop |
| `r` | Rook |
| `q` | Queen |
| `k` | King |

### Chess Move

Source file: `src/app/core/models/chess-move.model.ts`

```ts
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
```

Example move payload:

```json
{
  "from": "e2",
  "to": "e4",
  "piece": "p",
  "notation": "e4",
  "color": "white",
  "moveNumber": 1
}
```

Example capture payload:

```json
{
  "from": "e4",
  "to": "d5",
  "piece": "p",
  "notation": "exd5",
  "color": "white",
  "captured": "p",
  "moveNumber": 3
}
```

### Game Status

```ts
export interface GameStatus {
  currentTurn: GameColor;
  inCheck: boolean;
  isCheckmate: boolean;
  isDraw: boolean;
  isStalemate: boolean;
  isThreefoldRepetition: boolean;
  isInsufficientMaterial: boolean;
  isFiftyMoveRule: boolean;
  message: string;
}
```

Example status payload:

```json
{
  "currentTurn": "black",
  "inCheck": false,
  "isCheckmate": false,
  "isDraw": false,
  "isStalemate": false,
  "isThreefoldRepetition": false,
  "isInsufficientMaterial": false,
  "isFiftyMoveRule": false,
  "message": "Bob to move."
}
```

### Full Chess Game State

```ts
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
```

Important fields:

| Field | Meaning |
|---|---|
| `fen` | The current board position as a FEN string from `chess.js`. |
| `board` | A 64-item UI-friendly array generated from `chess.js` board data. |
| `selectedSquare` | The square currently selected by the user, such as `e2`. |
| `validMoves` | Legal target squares for the selected piece. |
| `lastMove` | Last successful move, used to highlight board squares. |
| `moveHistory` | Display-ready move list. |
| `capturedPieces` | Captured piece symbols grouped by captured color. |
| `status` | Current turn, check/draw/checkmate flags, and human-readable message. |
| `result` | Final result after checkmate, draw, stalemate, resignation, etc. |
| `startedAt` / `endedAt` | Millisecond timestamps used for duration display. |

## 7. Service Responsibilities

## 7.1 `PlayerService`

Source file: `src/app/core/services/player.service.ts`

`PlayerService` stores the current local players in an Angular signal.

```mermaid
flowchart LR
  Setup["PlayerSetupComponent"] -->|setPlayers(name1, name2, color)| PS["PlayerService"]
  PS -->|players signal| Game["ChessGameComponent"]
  PS -->|whitePlayer computed| WhiteCard["PlayerCardComponent"]
  PS -->|blackPlayer computed| BlackCard["PlayerCardComponent"]
  Guard["playersReadyGuard"] -->|hasPlayers computed| PS
```

Public API:

| Method / Signal | Type | Purpose |
|---|---|---|
| `players` | readonly signal | Full player array. |
| `whitePlayer` | computed signal | Player assigned to white. |
| `blackPlayer` | computed signal | Player assigned to black. |
| `hasPlayers` | computed signal | `true` only when two players are set. |
| `setPlayers(playerOneName, playerTwoName, playerOneColor)` | method | Creates two players and assigns opposite colors. |
| `getPlayerByColor(color)` | method | Finds the player for a color. |
| `getPlayerName(color)` | method | Returns player name, falling back to `White` or `Black`. |
| `clearPlayers()` | method | Removes players from memory. |

`setPlayers()` input payload:

```json
{
  "playerOneName": "Alice",
  "playerTwoName": "Bob",
  "playerOneColor": "white"
}
```

`PlayerService` stores:

```json
[
  {
    "id": "uuid-1",
    "name": "Alice",
    "color": "white"
  },
  {
    "id": "uuid-2",
    "name": "Bob",
    "color": "black"
  }
]
```

## 7.2 `ChessGameService`

Source file: `src/app/core/services/chess-game.service.ts`

`ChessGameService` is the main game engine adapter. It owns a private `Chess` instance from `chess.js`, converts engine data into UI data, and exposes readonly Angular signals.

```mermaid
flowchart TD
  User["User click / keyboard / drag-drop"] --> Board["GameChessBoardComponent"]
  Board -->|selectSquare(square)| Service["ChessGameService"]
  Board -->|makeMove(from, to)| Service
  Service --> Engine["chess.js Chess instance"]
  Engine -->|board(), fen(), history(), status checks| Service
  Service -->|state signal| Game["ChessGameComponent"]
  Service -->|board computed| Board
  Service -->|status computed| Status["GameStatusComponent"]
  Service -->|moveHistory computed| History["MoveHistoryComponent"]
  Service -->|capturedPieces computed| Captured["CapturedPiecesComponent"]
  Service -->|result computed| Modal["ResultModalComponent"]
```

Public API:

| Method / Signal | Purpose |
|---|---|
| `state` | Full readonly game state. |
| `board` | Computed 64-square board array. |
| `status` | Computed status object. |
| `moveHistory` | Computed move history. |
| `capturedPieces` | Computed captured pieces. |
| `result` | Computed game result. |
| `startGame()` | Creates a new `Chess` engine and initializes state with `startedAt`. |
| `resetGame()` | Starts a fresh game using the same players. |
| `selectSquare(square)` | Selects a piece or completes a move if the selected piece can move to that square. |
| `clearSelection()` | Clears selected square and valid targets. |
| `makeMove(from, to, promotion = 'q')` | Attempts a legal move through `chess.js`. Returns `true` or `false`. |
| `resign(color)` | Ends game manually and gives the opposite player the win. |
| `getCurrentTurn()` | Returns `white` or `black`. |
| `isCheck()` / `isCheckmate()` / `isDraw()` / `isStalemate()` | Convenience wrappers around `chess.js`. |
| `getMoveHistory()` | Returns current mapped move history. |
| `getLegalTargets(square)` | Returns legal target squares for a selected square. |

## 8. User Flow And Data Flow

### 8.1 Starting A Match

```mermaid
sequenceDiagram
  actor User
  participant Home as HomeComponent
  participant Setup as PlayerSetupComponent
  participant PlayerService
  participant ChessGameService
  participant Router
  participant Game as ChessGameComponent

  User->>Home: Click Start
  Home->>Router: navigateByUrl('/setup')
  User->>Setup: Enter names and choose color
  Setup->>Setup: Validate Reactive Form
  Setup->>PlayerService: setPlayers(playerOne, playerTwo, playerOneColor)
  Setup->>ChessGameService: startGame()
  ChessGameService->>ChessGameService: new Chess()
  ChessGameService->>ChessGameService: createState(Date.now())
  Setup->>Router: navigateByUrl('/game')
  Router->>Game: render game screen
```

Form data shape in `PlayerSetupComponent`:

```json
{
  "playerOne": "Alice",
  "playerTwo": "Bob",
  "playerOneColor": "white"
}
```

Validation:

| Field | Validation |
|---|---|
| `playerOne` | Required, minimum 3 characters. |
| `playerTwo` | Required, minimum 3 characters. |
| `playerOneColor` | Required, either `white` or `black`. |

### 8.2 Selecting A Piece

```mermaid
sequenceDiagram
  actor User
  participant Board as GameChessBoardComponent
  participant Service as ChessGameService
  participant Engine as chess.js

  User->>Board: Click square e2
  Board->>Service: selectSquare('e2')
  Service->>Engine: get('e2')
  Service->>Engine: turn()
  Service->>Engine: moves({ square: 'e2', verbose: true })
  Service->>Service: state.selectedSquare = 'e2'
  Service->>Service: state.validMoves = ['e3', 'e4']
```

Selection payload:

```json
{
  "selectedSquare": "e2",
  "validMoves": ["e3", "e4"]
}
```

Rules:

| Condition | Result |
|---|---|
| Selected square has no piece | Selection is cleared. |
| Piece belongs to the other player | Selection is cleared. |
| Piece belongs to current turn | Square becomes selected and legal targets are calculated. |
| A selected piece already exists and clicked square is valid | `makeMove(from, to)` is called. |

### 8.3 Making A Move

```mermaid
sequenceDiagram
  actor User
  participant Board as GameChessBoardComponent
  participant Service as ChessGameService
  participant Engine as chess.js
  participant UI as Dependent Components

  User->>Board: Click valid target e4 or drop piece on e4
  Board->>Service: makeMove('e2', 'e4', 'q')
  Service->>Engine: move({ from: 'e2', to: 'e4', promotion: 'q' })
  alt Valid move
    Engine-->>Service: verbose move object
    Service->>Service: syncState({ from: 'e2', to: 'e4' })
    Service->>Service: createState(startedAt, lastMove, result)
    Service-->>UI: signals update automatically
  else Invalid move
    Engine-->>Service: null / invalid
    Service->>Service: clearSelection()
  end
```

Move request shape:

```json
{
  "from": "e2",
  "to": "e4",
  "promotion": "q"
}
```

Move response behavior:

| Case | Service Return | UI Effect |
|---|---|---|
| Legal move | `true` | Board, status, history, captured pieces, and result refresh through signals. |
| Illegal move | `false` | Selection is cleared. |
| Game already over | `false` | No move is made. |

The app does not send this payload to a server. It is passed from the board component into `ChessGameService`, then into `chess.js`.

### 8.4 Updating State After A Move

After a successful move, `ChessGameService.syncState()` does the following:

```mermaid
flowchart TD
  A["makeMove succeeds"] --> B["syncState(lastMove)"]
  B --> C["computeResult(startedAt)"]
  C --> D["createState(startedAt, lastMove, result)"]
  D --> E["fen = game.fen()"]
  D --> F["board = mapBoard()"]
  D --> G["moveHistory = mapHistory()"]
  D --> H["capturedPieces = mapCapturedPieces()"]
  D --> I["status = createStatus(result)"]
  D --> J["stateSignal.set(newState)"]
  J --> K["Angular UI updates"]
```

## 9. Component Details

## 9.1 `App`

Source files:

| File | Purpose |
|---|---|
| `src/app/app.ts` | Root standalone component. |
| `src/app/app.html` | Contains only `<router-outlet />`. |
| `src/app/app.config.ts` | Provides router and global browser error listeners. |

`App` does not hold business logic. It is the routing shell.

## 9.2 `HomeComponent`

Source files:

| File | Purpose |
|---|---|
| `src/app/features/home/home.ts` | Creates a decorative 64-square preview board and navigates to setup. |
| `src/app/features/home/home.html` | Home page template. |
| `src/app/features/home/home.scss` | Home styling. |

Main logic:

| Method / Property | Purpose |
|---|---|
| `previewSquares` | Static board preview data for the home page. |
| `startGame()` | Navigates to `/setup`. |
| `pieceAt(index)` | Returns the display symbol for the preview piece at an index. |

Note: this preview board is not connected to `chess.js`; it is visual only.

## 9.3 `PlayerSetupComponent`

Source files:

| File | Purpose |
|---|---|
| `src/app/features/player-setup/player-setup.ts` | Reactive form, validation, player creation, game start. |
| `src/app/features/player-setup/player-setup.html` | Player setup form. |
| `src/app/features/player-setup/player-setup.scss` | Setup page styling. |

Dependencies:

| Dependency | Why It Is Used |
|---|---|
| `FormBuilder` | Builds the non-nullable reactive form. |
| `ReactiveFormsModule` | Enables `[formGroup]` and `formControlName`. |
| `PlayerService` | Saves players. |
| `ChessGameService` | Starts a fresh game. |
| `Router` | Navigates to `/game`. |

Submit logic:

```mermaid
flowchart TD
  A["Submit setup form"] --> B{"Form valid?"}
  B -->|No| C["markAllAsTouched()"]
  B -->|Yes| D["getRawValue()"]
  D --> E["PlayerService.setPlayers(...)"]
  E --> F["ChessGameService.startGame()"]
  F --> G["Router.navigateByUrl('/game')"]
```

## 9.4 `ChessGameComponent`

Source files:

| File | Purpose |
|---|---|
| `src/app/features/chess-game/chess-game.ts` | Main gameplay container. |
| `src/app/features/chess-game/chess-game.html` | Layout for board, side panels, controls, and result modal. |
| `src/app/features/chess-game/chess-game.scss` | Gameplay styling. |

Responsibilities:

| Responsibility | Detail |
|---|---|
| Read game state | Uses `ChessGameService.state` and `ChessGameService.status`. |
| Read players | Uses `PlayerService.whitePlayer` and `PlayerService.blackPlayer`. |
| Timer | Uses `interval(1000)` and `takeUntilDestroyed()` to update elapsed duration. |
| Start game if needed | In `ngOnInit()`, starts a game if `startedAt` is missing. |
| Handle control events | Receives reset, new match, and resign events from child components. |
| Render result modal | Passes `state().result` into `ResultModalComponent`. |

Child input/output bindings:

| Child Component | Data Sent In | Events Sent Back |
|---|---|---|
| `PlayerCardComponent` | `player`, `active`, `inCheck` | None |
| `GameStatusComponent` | `status` | None |
| `CapturedPiecesComponent` | `captured` | None |
| `GameChessBoardComponent` | None directly; it injects `ChessGameService` | None |
| `MoveHistoryComponent` | `moves` | None |
| `GameControlsComponent` | None | `reset`, `newMatch`, `resign` |
| `ResultModalComponent` | `result` | `playAgain`, `newMatch` |

## 9.5 `GameChessBoardComponent`

Source files:

| File | Purpose |
|---|---|
| `src/app/features/chess-game/components/chess-board/chess-board.ts` | Active chess board behavior. |
| `src/app/features/chess-game/components/chess-board/chess-board.html` | 64-square board template. |
| `src/app/features/chess-game/components/chess-board/chess-board.scss` | Board interaction styling. |
| `src/app/shared/styles/_chess-board.scss` | Shared board surface styles used by gameplay and landing boards. |

Important: this is the active gameplay board. The old prototype board files were removed so there is only one game board implementation.

Main behavior:

| Method | Trigger | Purpose |
|---|---|---|
| `select(square)` | Click or keyboard | Calls `ChessGameService.selectSquare(square)`. |
| `onKeydown(event, square)` | `Enter` or `Space` | Supports keyboard selection. |
| `onDragStart(event, square)` | Start dragging piece | Stores dragged square and selects the piece. |
| `onDrop(event, target)` | Drop piece | Calls `ChessGameService.makeMove(from, target)`. |
| `allowDrop(event)` | Drag over square | Prevents browser default so drop works. |
| `pieceGlyph(square)` | Template rendering | Converts piece type/color to display glyph. |
| `squareLabel(square)` | Accessibility | Creates readable ARIA label. |
| `isSelected(square)` | Template class | Highlights selected square. |
| `isValidTarget(square)` | Template class | Highlights legal destination squares. |
| `isLastMove(square)` | Template class | Highlights last move origin and target. |
| `isCheckedKing(square)` | Template class | Highlights king when in check. |

Board data comes from `ChessGameService.board`, which is a computed signal derived from the full service state.

## 9.6 `GameStatusComponent`

Source files:

| File | Purpose |
|---|---|
| `src/app/features/chess-game/components/game-status/game-status.ts` | Receives and displays `GameStatus`. |
| `src/app/features/chess-game/components/game-status/game-status.html` | Status template. |

Input payload:

```ts
readonly status = input.required<GameStatus>();
```

This component is display-only. It does not mutate state.

## 9.7 `CapturedPiecesComponent`

Source files:

| File | Purpose |
|---|---|
| `src/app/features/chess-game/components/captured-pieces/captured-pieces.ts` | Displays captured pieces grouped by color. |
| `src/app/features/chess-game/components/captured-pieces/captured-pieces.html` | Captured piece template. |

Input payload:

```json
{
  "white": ["p", "n"],
  "black": ["q"]
}
```

Meaning:

| Key | Meaning |
|---|---|
| `white` | White pieces that have been captured. |
| `black` | Black pieces that have been captured. |

## 9.8 `MoveHistoryComponent`

Source files:

| File | Purpose |
|---|---|
| `src/app/features/chess-game/components/move-history/move-history.ts` | Displays moves in move-number rows. |
| `src/app/features/chess-game/components/move-history/move-history.html` | Move history template. |

Input:

```ts
readonly moves = input.required<ChessMove[]>();
```

Behavior:

| Method | Purpose |
|---|---|
| `ngAfterViewChecked()` | Scrolls the move list to the latest move. |
| `whiteMoveAt(moveNumber)` | Finds white move for a row. |
| `blackMoveAt(moveNumber)` | Finds black move for a row. |
| `moveNumbers()` | Creates row numbers from the latest move count. |

## 9.9 `GameControlsComponent`

Source files:

| File | Purpose |
|---|---|
| `src/app/features/chess-game/components/game-controls/game-controls.ts` | Emits game control actions. |
| `src/app/features/chess-game/components/game-controls/game-controls.html` | Buttons for restart, new match, resign. |

Outputs:

```ts
readonly reset = output<void>();
readonly newMatch = output<void>();
readonly resign = output<void>();
```

Output event handling:

```mermaid
flowchart LR
  Controls["GameControlsComponent"] -->|reset| Game["ChessGameComponent.playAgain()"]
  Controls -->|newMatch| NewMatch["ChessGameComponent.newMatch()"]
  Controls -->|resign| Resign["ChessGameComponent.resign()"]
  Game --> Service["ChessGameService / Router"]
```

## 9.10 `PlayerCardComponent`

Source files:

| File | Purpose |
|---|---|
| `src/app/features/chess-game/components/player-card/player-card.ts` | Displays one player's name, color, active state, and check state. |

Inputs:

```ts
readonly player = input.required<Player | undefined>();
readonly active = input(false);
readonly inCheck = input(false);
```

Payload example:

```json
{
  "player": {
    "id": "uuid-1",
    "name": "Alice",
    "color": "white"
  },
  "active": true,
  "inCheck": false
}
```

## 9.11 `ResultModalComponent`

Source files:

| File | Purpose |
|---|---|
| `src/app/features/chess-game/components/result-modal/result-modal.ts` | Displays final result as an overlay and emits next actions. |

Input:

```ts
readonly result = input.required<GameResult | null>();
```

Outputs:

```ts
readonly playAgain = output<void>();
readonly newMatch = output<void>();
```

Result payload example:

```json
{
  "winner": "Alice",
  "resultType": "checkmate",
  "moveCount": 47,
  "duration": 514000
}
```

## 9.12 `GameResultComponent`

Source files:

| File | Purpose |
|---|---|
| `src/app/features/game-result/game-result.ts` | Reads final result and move history from `ChessGameService`. |
| `src/app/features/game-result/game-result.html` | Result summary page. |

This page reads:

| Signal | Data |
|---|---|
| `result` | Final `GameResult` object or `null`. |
| `moves` | Full move history. |

`playAgain()` resets the game and navigates back to `/game`.

## 10. Guard

Source file: `src/app/core/guards/players-ready.guard.ts`

The guard protects `/game`.

```mermaid
flowchart TD
  A["Navigate to /game"] --> B{"PlayerService.hasPlayers()?"}
  B -->|Yes| C["Allow game route"]
  B -->|No| D["Redirect to /setup"]
```

This prevents the game screen from opening without player data.

## 11. Constants And Pipe

### `chess.constants.ts`

Source file: `src/app/core/constants/chess.constants.ts`

| Constant | Purpose |
|---|---|
| `PIECE_GLYPHS` | Maps color and piece symbol to rendered chess glyph. |
| `PIECE_NAMES` | Maps piece symbol to readable piece name. |
| `FILES` | Board file labels: `a` through `h`. |

### `DurationPipe`

Source file: `src/app/shared/pipes/duration.pipe.ts`

Converts milliseconds into `m:ss`.

Example:

| Input | Output |
|---:|---|
| `0` | `0:00` |
| `65000` | `1:05` |
| `514000` | `8:34` |

Used by:

| Component | Usage |
|---|---|
| `ChessGameComponent` | Live timer display. |
| `ResultModalComponent` | Final duration display. |
| `GameResultComponent` | Result summary duration. |

## 12. Chess Logic Details

### 12.1 Board Mapping

`ChessGameService.mapBoard()` reads the engine board:

```ts
const board = this.game.board();
```

Then it loops through ranks and files to create 64 `BoardSquare` objects.

Important transformations:

| From `chess.js` | To App Model |
|---|---|
| `w` / `b` | `white` / `black` |
| `piece.type` | `p`, `n`, `b`, `r`, `q`, or `k` |
| engine board row/column | square name like `a8`, `e4`, `h1` |
| `null` square | `piece: null` |

### 12.2 Move Validation

The app does not manually implement chess rules in the active board. It delegates legal move validation to `chess.js`.

Legal target lookup:

```ts
this.game.moves({ square, verbose: true }).map((move) => move.to);
```

Move execution:

```ts
this.game.move({ from, to, promotion });
```

Default promotion is queen:

```ts
promotion: 'q'
```

### 12.3 Result Detection

After each successful move, `computeResult()` checks:

| Rule | `chess.js` / App Check | Result Type |
|---|---|---|
| Checkmate | `this.game.isCheckmate()` | `checkmate` |
| Stalemate | `this.game.isStalemate()` | `stalemate` |
| Threefold repetition | `this.game.isThreefoldRepetition()` | `threefold-repetition` |
| Insufficient material | `this.game.isInsufficientMaterial()` | `insufficient-material` |
| Fifty-move rule | FEN halfmove clock `>= 100` | `fifty-move-rule` |
| General draw | `this.game.isDraw()` | `draw` |
| Resignation | Manual app action | `manual` |

### 12.4 Resignation Logic

When the active player resigns:

```ts
resign(color: GameColor): void
```

The service:

1. Calculates the opposite color as winner.
2. Creates a manual `GameResult`.
3. Sets `endedAt`.
4. Updates the status message.

Payload example:

```json
{
  "resigningColor": "white",
  "winnerColor": "black",
  "resultType": "manual"
}
```

## 13. Internal Payload Flow Summary

The application has no external API payloads right now. The following table explains internal payload movement.

| Source | Destination | Payload | Transport |
|---|---|---|---|
| `PlayerSetupComponent` | `PlayerService` | player names and selected color | Method call: `setPlayers(...)` |
| `PlayerSetupComponent` | `ChessGameService` | none | Method call: `startGame()` |
| `GameChessBoardComponent` | `ChessGameService` | selected square such as `e2` | Method call: `selectSquare(square)` |
| `GameChessBoardComponent` | `ChessGameService` | `{ from, to, promotion }` | Method call: `makeMove(from, to, promotion)` |
| `ChessGameService` | Child components | `ChessGameState`, `BoardSquare[]`, `GameStatus`, `ChessMove[]`, `CapturedPieces`, `GameResult` | Angular signals and component inputs |
| `GameControlsComponent` | `ChessGameComponent` | no body; action event only | Angular `output<void>()` |
| `ResultModalComponent` | `ChessGameComponent` | no body; action event only | Angular `output<void>()` |
| `ChessGameComponent` | Router | route URL string | `navigateByUrl(...)` |

## 14. Important State Lifecycle

```mermaid
stateDiagram-v2
  [*] --> NoPlayers
  NoPlayers --> Setup: user opens setup
  Setup --> Playing: valid form + startGame()
  Playing --> Playing: legal move
  Playing --> Finished: checkmate / draw / stalemate / resign
  Finished --> Playing: playAgain() / resetGame()
  Finished --> Setup: newMatch()
```

## 15. Structure Notes

The active chess-game child components live under their owning feature:

```text
src/app/features/chess-game/components/
```

This keeps game-specific UI close to `ChessGameComponent`. Shared pieces that are not tied to one page live under `src/app/shared`, such as `DurationPipe` and the shared board SCSS mixin.

The older prototype board and piece components were removed to avoid duplicate chess-board implementations.

## 16. How To Run The Project

Install dependencies:

```bash
npm install
```

Start development server:

```bash
npm start
```

Build:

```bash
npm run build
```

Run tests:

```bash
npm test
```

## 17. New Member Checklist

Before making feature changes, understand these files:

| Step | File |
|---:|---|
| 1 | `src/app/app.routes.ts` |
| 2 | `src/app/core/models/game-state.model.ts` |
| 3 | `src/app/core/services/player.service.ts` |
| 4 | `src/app/core/services/chess-game.service.ts` |
| 5 | `src/app/features/player-setup/player-setup.ts` |
| 6 | `src/app/features/chess-game/chess-game.ts` |
| 7 | `src/app/features/chess-game/components/chess-board/chess-board.ts` |

## 18. Common Extension Points

| Requirement | Recommended Place To Change |
|---|---|
| Add backend save/load | Add an API service under `core/services`, then call it from `ChessGameService` or a container component. |
| Add clocks per player | Extend `ChessGameState` and `ChessGameComponent` timer logic. |
| Add promotion choice UI | Update `GameChessBoardComponent` to collect promotion piece before calling `makeMove()`. |
| Add result history | Persist `GameResult` and `moveHistory` in a new service or backend. |
| Improve result route | Navigate to `/result` after `state().result` is set, or keep modal and page both available. |
| Remove prototype code | Delete old top-level `chess-board` and `chess-pieces` after confirming tests are updated. |

## 19. Key Takeaways

1. `chess.js` is the source of truth for chess legality and board rules.
2. `ChessGameService` is the app-level source of truth for current game state.
3. `PlayerService` is the source of truth for player names and colors.
4. Components are mostly UI-only and communicate through signals, `input()`, `output()`, and service method calls.
5. There is no backend payload yet; all payloads described here are internal frontend data structures.
6. The active game implementation lives in `src/app/features/chess-game`, with reusable pipes and styles under `src/app/shared`.
