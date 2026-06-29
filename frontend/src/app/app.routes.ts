import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';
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
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: 'signup',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/signup/signup').then((m) => m.Signup),
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.DashboardComponent),
  },
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () => import('./features/profile/profile').then((m) => m.ProfileComponent),
    title: 'Profile',
  },
  {
    path: 'history',
    canActivate: [authGuard],
    loadComponent: () => import('./features/game-history/game-history').then((m) => m.GameHistoryComponent),
    title: 'Game History',
  },
  {
    path: 'saved-games',
    canActivate: [authGuard],
    loadComponent: () => import('./features/saved-games/saved-games').then((m) => m.SavedGamesComponent),
    title: 'Saved Games',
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
