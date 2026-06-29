import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

// import {
//   Trophy,
//   History,
//   Save,
//   User,
//   Play,
//   ChevronRight,
//   Clock3,
//   Star,
//   Swords,
//   LucideAngularModule
// } from 'lucide-angular';

import { AuthService } from '../../core/services/auth';
import { GameApiService } from '../../core/services/game-api.service';

interface DashboardStat {
  title: string;
  value: number | string;
  icon: any;
  color: string;
}

interface QuickAction {
  title: string;
  subtitle: string;
  icon: any;
  route: string;
}

interface RecentGame {
  opponent: string;
  color: 'White' | 'Black';
  result: 'Win' | 'Loss' | 'Draw';
  date: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule
    // LucideAngularModule
  ],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss']
})
export class DashboardComponent {

  private readonly authService = inject(AuthService);
  private readonly gameApi = inject(GameApiService);
  private readonly router = inject(Router);

  // Lucide Icons

//   readonly Trophy = Trophy;
//   readonly History = History;
//   readonly Save = Save;
//   readonly User = User;
//   readonly Play = Play;
//   readonly ChevronRight = ChevronRight;
//   readonly Clock3 = Clock3;
//   readonly Star = Star;
//   readonly Swords = Swords;

  // Logged in user

  readonly currentUser = this.authService.currentUser;

  readonly username = computed(() =>
    this.currentUser()?.username ?? 'Player'
  );

  // Statistics
  // Later these will come from backend

  readonly stats = signal<DashboardStat[]>([
    {
      title: 'Rating',
      value: 1240,
      icon: '👤',
      color: '#FACC15'
    },
    {
      title: 'Games',
      value: 53,
      icon: '👤',
      color: '#3B82F6'
    },
    {
      title: 'Wins',
      value: 28,
      icon: '👤',
      color: '#10B981'
    },
    {
      title: 'Win Rate',
      value: '53%',
      icon: '👤',
      color: '#8B5CF6'
    }
  ]);

  // Quick Action Cards

  readonly actions = signal<QuickAction[]>([
    {
      title: 'New Game',
      subtitle: 'Start a new chess match',
      icon: 'Play',
      route: '/setup'
    },
    {
      title: 'Saved Games',
      subtitle: 'Continue previous games',
      icon: 'Save',
      route: '/saved-games'
    },
    {
      title: 'Game History',
      subtitle: 'View all completed games',
      icon: History,
      route: '/history'
    },
    {
      title: 'Profile',
      subtitle: 'Manage your account',
      icon: 'User',
      route: '/profile'
    }
  ]);

  // Dummy Recent Games

  readonly recentGames = signal<RecentGame[]>([
    {
      opponent: 'Rahul',
      color: 'White',
      result: 'Win',
      date: 'Today'
    },
    {
      opponent: 'Aman',
      color: 'Black',
      result: 'Loss',
      date: 'Yesterday'
    },
    {
      opponent: 'Saksham',
      color: 'White',
      result: 'Draw',
      date: '2 days ago'
    }
  ]);

  // Continue Game Card

  readonly hasSavedGame = signal(true);

  readonly savedGame = signal({
    opponent: 'Rahul',
    move: 31,
    whiteTime: '04:15',
    blackTime: '03:42'
  });

  navigate(route: string): void {
    this.router.navigate([route]);
  }

  continueGame(): void {

    // Later we'll load game from backend

    this.router.navigate(['/saved-games']);

  }

  logout(): void {

    this.authService.logout();

    this.router.navigate(['/']);

  }

}