# Chess Application Onboarding Guide

## Purpose

This project is an Angular 22 chess frontend connected to a Node.js, Express, TypeScript, TypeORM, PostgreSQL backend. The current product supports account signup, login, and profile through the backend, while actual chess gameplay remains a local two-player match in the browser.

Current scope:

- A registered user can sign in and become Player 1 on the setup page.
- Player 2 is typed manually on the setup page.
- The chess board, timers, captured pieces, move history, board flip, result modal, and local chess rules remain frontend-driven.
- Completed local matches are saved in browser storage for the current signed-in user and shown in Game History.
- Local match results adjust the signed-in user's displayed rating in browser storage: win `+10`, loss `-10`, draw `0`.
- Real-time multiplayer and backend-driven move syncing are not implemented yet.

## Repository Layout

```text
D:\Projects\Chess Game
  Chess-Angular/
    frontend/
      src/app/
        core/
          guards/
          interceptors/
          models/
          services/
        features/
          auth/
          chess-game/
          game-history/
          game-result/
          home/
          player-setup/
          profile/
          saved-games/
        shared/
      docs/
        PROJECT_ONBOARDING.md

    backend/
      src/
        config/
        controllers/
        dto/
        entities/
        enums/
        middleware/
        routes/
        services/
        utils/
```

## Technology Stack

Frontend:

- Angular 22 standalone components
- Angular Router
- Angular Reactive Forms
- Angular signals
- Angular HTTP client and interceptor
- `chess.js` for local chess rules
- Dark chess UI theme

Backend:

- Node.js and Express
- TypeScript
- TypeORM
- PostgreSQL
- JWT bearer authentication
- bcrypt password hashing
- `chess.js` available in backend game service for future server-side move validation

## Current User Workflow

```mermaid
flowchart TD
  Home["/ landing page"] --> Signup["/signup"]
  Home --> Login["/login"]
  Signup --> BackendSignup["POST /api/auth/signup"]
  Login --> BackendLogin["POST /api/auth/login"]
  BackendLogin --> Profile["/profile"]
  Profile --> Setup["/setup"]
  Home --> Setup
  Setup --> LocalGame["/game"]
  LocalGame --> Result["Result modal or /result"]
```

The setup page intentionally stays simple:

- Player 1 is filled from the logged-in username when available.
- Player 1 is readonly for logged-in users.
- Player 2 is a manually typed name.
- Color and timer selection use the existing UI.
- Starting the match uses existing local Angular chess logic.

## Route Map

Source: `frontend/src/app/app.routes.ts`

| Route | Component | Guard | Purpose |
|---|---|---|---|
| `/` | `HomeComponent` | None | Landing page with preview board, local start, login, signup. |
| `/login` | `Login` | None | Backend email/password login. |
| `/signup` | `Signup` | None | Backend account creation. |
| `/profile` | `ProfileComponent` | `authGuard` | Account profile and navigation cards. |
| `/history` | `GameHistoryComponent` | `authGuard` | Shows completed local matches and merges backend history when available. |
| `/saved-games` | `SavedGamesComponent` | `authGuard` | Reads backend history and filters saved games. |
| `/setup` | `PlayerSetupComponent` | None | Local match setup. |
| `/game` | `ChessGameComponent` | `playersReadyGuard` | Local chess game screen. |
| `/result` | `GameResultComponent` | None | Result summary page. |

There is no `/game/:id` online route in the current frontend flow.

## Frontend Core Services

### `AuthService`

Source: `frontend/src/app/core/services/auth.ts`

Responsibilities:

- `signup()` calls `POST /api/auth/signup`.
- `login()` calls `POST /api/auth/login`.
- Stores JWT in `localStorage`.
- Stores the current user in `localStorage`.
- Exposes `currentUser` as a signal.
- Exposes `isLoggedIn` as a computed signal.
- `logout()` clears local auth state.
- `getCurrentUser()` calls `GET /api/auth/me`.

### `authInterceptor`

Source: `frontend/src/app/core/interceptors/auth.interceptor.ts`

Adds this header to backend requests when a token exists:

```http
Authorization: Bearer <token>
```

The interceptor is registered in `app.config.ts` through `provideHttpClient(withInterceptors(...))`.

### `UserApiService`

Source: `frontend/src/app/core/services/user-api.service.ts`

Responsibilities:

- `getProfile()` calls `GET /api/users/profile`.
- `getUsers()` calls `GET /api/users`.
- `getUser(id)` calls `GET /api/users/:id`.

`getUsers()` exists for future user discovery, but the current setup page does not use it for multiplayer.

### `GameApiService`

Source: `frontend/src/app/core/services/game-api.service.ts`

Responsibilities:

- `getHistory()` calls `GET /api/games/history`.
- `saveGame(id)` calls `PUT /api/games/:id/save`.
- `getGame(id)` and `createGame()` are available for backend game integration later.

Current local chess gameplay does not call `createGame()` or `makeMove()` on the backend.

### `PlayerService`

Source: `frontend/src/app/core/services/player.service.ts`

Stores two local players in Angular signals:

- Player names
- Assigned colors
- Computed white player
- Computed black player
- `hasPlayers` flag used by `playersReadyGuard`

### `ChessGameService`

Source: `frontend/src/app/core/services/chess-game.service.ts`

This is the local game engine adapter:

- Owns the `chess.js` instance.
- Creates the board view model.
- Validates and applies local moves.
- Tracks FEN, turn, move history, captured pieces, clocks, game result, and board flip.
- Computes check, checkmate, stalemate, draw, fifty-move rule, and resignation result.

## Backend API Map

Base URL used by the Angular app:

```text
http://localhost:3000/api
```

Authentication:

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/api/auth/signup` | Create user account. |
| `POST` | `/api/auth/login` | Login and return JWT. |
| `GET` | `/api/auth/me` | Return current user from JWT. |

Users:

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/users/profile` | Authenticated profile details. |
| `GET` | `/api/users` | List other users. Future multiplayer support. |
| `GET` | `/api/users/:id` | Get one user. |

Games:

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/api/games` | Create backend game. Future online flow. |
| `GET` | `/api/games/history` | Authenticated game history. |
| `GET` | `/api/games/:id` | Get backend game. |
| `PUT` | `/api/games/:id/move` | Make backend move. Future online flow. |
| `PUT` | `/api/games/:id/resign` | Resign backend game. |
| `PUT` | `/api/games/:id/save` | Mark backend game saved. |

Note: `GET /api/games/history` must be registered before `GET /api/games/:id`; otherwise Express treats `history` as an ID.

## Auth Data Flow

```mermaid
sequenceDiagram
  actor User
  participant Login as Login Component
  participant Auth as AuthService
  participant API as Backend Auth API
  participant Router

  User->>Login: Enter email/password
  Login->>Auth: login(formValue)
  Auth->>API: POST /api/auth/login
  API-->>Auth: token + user
  Auth->>Auth: store token and user
  Auth-->>Login: success
  Login->>Router: navigate /profile
```

Protected request flow:

```mermaid
flowchart LR
  Component --> Service
  Service --> HttpClient
  HttpClient --> Interceptor["authInterceptor"]
  Interceptor --> Backend["Express API with Bearer token"]
```

## Local Match Data Flow

```mermaid
sequenceDiagram
  actor User
  participant Setup as PlayerSetupComponent
  participant Players as PlayerService
  participant Chess as ChessGameService
  participant Game as ChessGameComponent

  User->>Setup: Enter Player 2, choose color/time
  Setup->>Players: setPlayers(playerOne, playerTwo, color)
  Setup->>Chess: setGameTime(minutes)
  Setup->>Chess: startGame()
  Setup-->>Game: Router navigates to /game
  User->>Game: Move pieces
  Game->>Chess: selectSquare/makeMove
  Chess->>Chess: validate through chess.js
  Chess-->>Game: signals update board/status/history
```

## Backend Domain Model

Main entities:

- `User`: username, email, hashed password, avatar, rating, online flag, timestamps.
- `Game`: white player, black player, winner, current turn, status, FEN, clocks, timestamps.
- `Move`: linked game, move number, from/to, SAN, FEN after move, player color.

The backend has enough structure for future multiplayer or persisted games, but the frontend currently does not route local moves through these entities.

## How To Run

Frontend:

```bash
cd Chess-Angular/frontend
npm install
npm start
```

Backend:

```bash
cd Chess-Angular/backend
npm install
npm run dev
```

Backend environment variables are loaded with `dotenv`. Ensure PostgreSQL connection settings and JWT secret are configured in the backend `.env`.

## Verification Commands

Frontend production build:

```bash
cd Chess-Angular/frontend
npm run build
```

Backend TypeScript build:

```bash
cd Chess-Angular/backend
npm run build
```

On Windows PowerShell, use `npm.cmd` if script execution policy blocks `npm.ps1`.

## Current Extension Points

Recommended future order:

1. Replace browser-only local history with backend persistence for completed local games.
2. Add a backend endpoint that can save a local game by player names, move history, FEN, result, and duration.
3. Only after that, add real multiplayer with `/game/:id`, polling or WebSockets, and backend-authoritative moves.
4. Keep local chess mode intact while adding multiplayer as a separate mode.

## New Team Member Checklist

Read these files first:

| Step | File |
|---:|---|
| 1 | `frontend/src/app/app.routes.ts` |
| 2 | `frontend/src/app/core/services/auth.ts` |
| 3 | `frontend/src/app/core/interceptors/auth.interceptor.ts` |
| 4 | `frontend/src/app/features/player-setup/player-setup.ts` |
| 5 | `frontend/src/app/core/services/player.service.ts` |
| 6 | `frontend/src/app/core/services/chess-game.service.ts` |
| 7 | `backend/src/app.ts` |
| 8 | `backend/src/routes/auth.routes.ts` |
| 9 | `backend/src/routes/user.routes.ts` |
| 10 | `backend/src/routes/game.routes.ts` |

## Key Takeaways

- Backend integration is currently real for auth/profile and prepared for game history.
- Gameplay is currently local and browser-driven.
- The logged-in user is Player 1; Player 2 is typed manually.
- Do not add online opponent selection until real multiplayer is intentionally implemented.
- `chess.js` remains the rule source for local gameplay.
