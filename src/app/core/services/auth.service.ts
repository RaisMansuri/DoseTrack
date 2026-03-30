import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, tap, throwError } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { User } from '../../models/user.model';

interface AuthResponse {
  token: string;
  user: User;
}

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: 'owner' | 'caregiver';
}

interface LoginPayload {
  email: string;
  password: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly tokenState = signal<string | null>(localStorage.getItem('medtracker_token'));
  private readonly userState = signal<User | null>(this.readStoredUser());

  readonly currentUser = this.userState.asReadonly();
  readonly token = this.tokenState.asReadonly();
  readonly isAuthenticated = computed(() => !!this.tokenState());

  register(payload: RegisterPayload) {
    return this.http.post<AuthResponse>(`${API_BASE_URL}/auth/register`, payload).pipe(
      tap((response) => this.persistSession(response))
    );
  }

  login(payload: LoginPayload) {
    return this.http.post<AuthResponse>(`${API_BASE_URL}/auth/login`, payload).pipe(
      tap((response) => this.persistSession(response))
    );
  }

  loadCurrentUser() {
    return this.http.get<User>(`${API_BASE_URL}/auth/me`).pipe(
      tap((user) => {
        this.userState.set(user);
        localStorage.setItem('medtracker_user', JSON.stringify(user));
      }),
      catchError((error) => {
        this.clearSession(false);
        return throwError(() => error);
      })
    );
  }

  logout(redirect = true): void {
    this.clearSession(redirect);
  }

  private persistSession(response: AuthResponse): void {
    this.tokenState.set(response.token);
    this.userState.set(response.user);
    localStorage.setItem('medtracker_token', response.token);
    localStorage.setItem('medtracker_user', JSON.stringify(response.user));
    this.router.navigateByUrl('/dashboard');
  }

  private clearSession(redirect: boolean): void {
    this.tokenState.set(null);
    this.userState.set(null);
    localStorage.removeItem('medtracker_token');
    localStorage.removeItem('medtracker_user');

    if (redirect) {
      this.router.navigateByUrl('/login');
    }
  }

  private readStoredUser(): User | null {
    const stored = localStorage.getItem('medtracker_user');
    if (!stored) {
      return null;
    }

    try {
      return JSON.parse(stored) as User;
    } catch {
      localStorage.removeItem('medtracker_user');
      return null;
    }
  }
}
