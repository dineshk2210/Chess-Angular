import { Routes } from '@angular/router';
import { playersReadyGuard } from './core/guards/players-ready.guard';
import { HomeComponent } from './features/home/home';
import { PlayerSetupComponent } from './features/player-setup/player-setup';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    title: 'Chess',
  },
  {
      path: 'login',
      loadComponent: () =>
          import('./features/auth/login/login')
              .then(m => m.Login)
  },
  {
      path: 'signup',
      loadComponent: () =>
          import('./features/auth/signup/signup')
              .then(m => m.Signup)
  },
  {
    path: 'setup',
    component: PlayerSetupComponent,
    title: 'Player Setup',
  },
  {
    path: 'game',
    canActivate: [playersReadyGuard],
    loadComponent: () => import('./features/chess-game/chess-game').then((m) => m.ChessGameComponent),
    title: 'Chess Game',
  },
  {
    path: 'result',
    loadComponent: () => import('./features/game-result/game-result').then((m) => m.GameResultComponent),
    title: 'Game Result',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
