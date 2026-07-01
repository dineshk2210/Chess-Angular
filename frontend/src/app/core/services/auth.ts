import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { AuthResponse, User, UserResponse } from '../models/user.model';

const API_URL = 'http://localhost:3000/api';
const TOKEN_KEY = 'chess.jwt';
const USER_KEY = 'chess.user';
const HISTORY_KEY = 'chess.localHistory';
const LOCAL_RATINGS_KEY = 'chess.localRatings';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly tokenSignal = signal<string | null>(localStorage.getItem(TOKEN_KEY));
  private readonly currentUserSignal = signal<User | null>(this.readStoredUser());

  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly isLoggedIn = computed(() => Boolean(this.tokenSignal()));

  signup(payload: { username: string; email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_URL}/auth/signup`, payload);
  }

  login(payload: { email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_URL}/auth/login`, payload).pipe(
      tap((response) => this.setSession(response.token, response.user)),
    );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(HISTORY_KEY);
    this.tokenSignal.set(null);
    this.currentUserSignal.set(null);
  }

  getCurrentUser(): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${API_URL}/auth/me`).pipe(
      tap((response) => this.currentUserSignal.set(this.withLocalRating(response.user))),
    );
  }

  token(): string | null {
    return this.tokenSignal();
  }

  applyRatingDelta(delta: number): User | null {
    const user = this.currentUserSignal();

    if (!user || delta === 0) {
      return user;
    }

    const ratings = this.readLocalRatings();
    const nextRating = Math.max(100, (user.rating ?? 1200) + delta);
    ratings[user.id] = nextRating;
    localStorage.setItem(LOCAL_RATINGS_KEY, JSON.stringify(ratings));

    const nextUser = {
      ...user,
      rating: nextRating,
    };

    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    this.currentUserSignal.set(nextUser);
    return nextUser;
  }

  withLocalRating(user: User): User {
    const rating = this.readLocalRatings()[user.id];

    if (typeof rating !== 'number') {
      return user;
    }

    return {
      ...user,
      rating,
    };
  }

  private setSession(token: string, user: User): void {
    const nextUser = this.withLocalRating(user);
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    this.tokenSignal.set(token);
    this.currentUserSignal.set(nextUser);
  }

  private readStoredUser(): User | null {
    const raw = localStorage.getItem(USER_KEY);

    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as User;
    } catch {
      localStorage.removeItem(USER_KEY);
      return null;
    }
  }

  private readLocalRatings(): Record<string, number> {
    const raw = localStorage.getItem(LOCAL_RATINGS_KEY);

    if (!raw) {
      return {};
    }

    try {
      return JSON.parse(raw) as Record<string, number>;
    } catch {
      localStorage.removeItem(LOCAL_RATINGS_KEY);
      return {};
    }
  }
}
