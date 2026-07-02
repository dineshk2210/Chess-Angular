import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiGame, ApiPlayerColor, CompletedLocalGamePayload, GameHistoryItem, StartedLocalGamePayload } from '../models/api-game.model';

const API_URL = 'http://localhost:3000/api';

@Injectable({ providedIn: 'root' })
export class GameApiService {
  private readonly http = inject(HttpClient);

  createGame(payload: {
    opponentId: string;
    playerColor: ApiPlayerColor;
    initialTime: number;
  }): Observable<{ success: boolean; game: ApiGame }> {
    return this.http.post<{ success: boolean; game: ApiGame }>(`${API_URL}/games`, payload);
  }

  getGame(id: string): Observable<{ success: boolean; game: ApiGame }> {
    return this.http.get<{ success: boolean; game: ApiGame }>(`${API_URL}/games/${id}`);
  }

  getHistory(): Observable<{ success: boolean; history: GameHistoryItem[] }> {
    return this.http.get<{ success: boolean; history: GameHistoryItem[] }>(`${API_URL}/games/history`);
  }

  recordCompletedLocalGame(payload: CompletedLocalGamePayload): Observable<{ success: boolean; game: ApiGame }> {
    return this.http.post<{ success: boolean; game: ApiGame }>(`${API_URL}/games/local-completed`, payload);
  }

  createStartedLocalGame(payload: StartedLocalGamePayload): Observable<{ success: boolean; game: ApiGame }> {
    return this.http.post<{ success: boolean; game: ApiGame }>(`${API_URL}/games/local-started`, payload);
  }

  saveGame(id: string): Observable<{ success: boolean; game: ApiGame }> {
    return this.http.put<{ success: boolean; game: ApiGame }>(`${API_URL}/games/${id}/save`, {});
  }
}
