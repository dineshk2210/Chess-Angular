import { Routes } from '@angular/router';
import { ChessBoardComponent } from './chess-board/chess-board';
import { PuzzlesComponent } from './puzzles/puzzles';
import { LobbyComponent } from './lobby/lobby';
import { MultiplayerBoardComponent } from './multiplayer-board/multiplayer-board';

export const routes: Routes = [
  { path: '', component: ChessBoardComponent },
  { path: 'puzzles', component: PuzzlesComponent },
  { path: 'lobby', component: LobbyComponent },
  { path: 'multiplayer/:code', component: MultiplayerBoardComponent },
];
