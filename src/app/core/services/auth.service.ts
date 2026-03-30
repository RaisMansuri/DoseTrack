import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, defer, of, tap, throwError } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { User } from '../../models/user.model';
import { environment } from '../../../environments/environment';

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

interface OtpRequestResponse {
  message: string;
  debugOtp?: string;
}

interface OtpVerifyPayload {
  email: string;
  otp: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly tokenState = signal<string | null>(localStorage.getItem('dosecare_token'));
  private readonly userState = signal<User | null>(this.readStoredUser());

  readonly currentUser = this.userState.asReadonly();
  readonly token = this.tokenState.asReadonly();
  readonly isAuthenticated = computed(() => !!this.tokenState());
  readonly isMockOtpEnabled = environment.enableMockOtpLogin;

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

  requestOtp(email: string) {
    if (this.isMockOtpEnabled) {
      return defer(() => {
        const otp = `${Math.floor(100000 + Math.random() * 900000)}`;
        sessionStorage.setItem(
          this.otpStorageKey(email),
          JSON.stringify({
            otp,
            expiresAt: Date.now() + 5 * 60 * 1000
          })
        );

        return of({
          message: 'OTP sent. For local preview, use the demo code below.',
          debugOtp: otp
        } satisfies OtpRequestResponse);
      });
    }

    return this.http.post<OtpRequestResponse>(`${API_BASE_URL}/auth/otp/request`, { email });
  }

  verifyOtp(payload: OtpVerifyPayload) {
    if (this.isMockOtpEnabled) {
      return defer(() => {
        const stored = sessionStorage.getItem(this.otpStorageKey(payload.email));
        if (!stored) {
          throw new Error('OTP expired or not requested yet.');
        }

        const otpRecord = JSON.parse(stored) as { otp: string; expiresAt: number };
        if (otpRecord.expiresAt < Date.now()) {
          sessionStorage.removeItem(this.otpStorageKey(payload.email));
          throw new Error('OTP expired. Please request a new code.');
        }

        if (otpRecord.otp !== payload.otp) {
          throw new Error('Invalid OTP. Please check the code and try again.');
        }

        sessionStorage.removeItem(this.otpStorageKey(payload.email));

        return of(this.buildMockOtpSession(payload.email)).pipe(
          tap((response) => this.persistSession(response))
        );
      }).pipe(
        catchError((error) =>
          throwError(() => ({
            error: {
              message: error.message || 'Unable to verify OTP right now.'
            }
          }))
        )
      );
    }

    return this.http.post<AuthResponse>(`${API_BASE_URL}/auth/otp/verify`, payload).pipe(
      tap((response) => this.persistSession(response))
    );
  }

  loadCurrentUser() {
    return this.http.get<User>(`${API_BASE_URL}/auth/me`).pipe(
      tap((user) => {
        this.userState.set(user);
        localStorage.setItem('dosecare_user', JSON.stringify(user));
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
    localStorage.setItem('dosecare_token', response.token);
    localStorage.setItem('dosecare_user', JSON.stringify(response.user));
    this.router.navigateByUrl('/dashboard');
  }

  private clearSession(redirect: boolean): void {
    this.tokenState.set(null);
    this.userState.set(null);
    localStorage.removeItem('dosecare_token');
    localStorage.removeItem('dosecare_user');

    if (redirect) {
      this.router.navigateByUrl('/login');
    }
  }

  private readStoredUser(): User | null {
    const stored = localStorage.getItem('dosecare_user');
    if (!stored) {
      return null;
    }

    try {
      return JSON.parse(stored) as User;
    } catch {
      localStorage.removeItem('dosecare_user');
      return null;
    }
  }

  private otpStorageKey(email: string): string {
    return `dosecare_otp_${email.trim().toLowerCase()}`;
  }

  private buildMockOtpSession(email: string): AuthResponse {
    const cleanEmail = email.trim().toLowerCase();
    const name = cleanEmail
      .split('@')[0]
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (letter) => letter.toUpperCase());

    return {
      token: `dosecare-demo-otp-${Date.now()}`,
      user: {
        id: Date.now(),
        name: name || 'DoseCare User',
        email: cleanEmail,
        role: 'owner',
        created_at: new Date().toISOString()
      }
    };
  }
}
