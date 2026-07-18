import { Routes } from '@angular/router';
import { ChessBoardComponent } from './chess-board/chess-board';
import { PuzzlesComponent } from './puzzles/puzzles';

export const routes: Routes = [
  { path: '', component: ChessBoardComponent },
  { path: 'puzzles', component: PuzzlesComponent },
];
