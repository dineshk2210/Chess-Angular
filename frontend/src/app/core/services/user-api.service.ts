import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { User, UserResponse, UsersResponse } from '../models/user.model';

const API_URL = 'http://localhost:3000/api';

@Injectable({ providedIn: 'root' })
export class UserApiService {
  private readonly http = inject(HttpClient);

  getProfile(): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${API_URL}/users/profile`);
  }

  getUsers(): Observable<UsersResponse> {
    return this.http.get<UsersResponse>(`${API_URL}/users`);
  }

  getUser(id: string): Observable<{ success: boolean; user: User }> {
    return this.http.get<{ success: boolean; user: User }>(`${API_URL}/users/${id}`);
  }
}
