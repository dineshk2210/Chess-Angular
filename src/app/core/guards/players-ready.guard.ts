import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { PlayerService } from '../services/player.service';

export const playersReadyGuard: CanActivateFn = () => {
  const players = inject(PlayerService);
  const router = inject(Router);

  return players.hasPlayers() || router.createUrlTree(['/setup']);
};
