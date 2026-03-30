import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <section class="auth-layout">
      <div class="auth-stage">
        <article class="auth-panel">
          <div class="auth-brand">
            <span class="auth-brand-mark">M</span>
            <div>
              <strong>MedTracker</strong>
              <small>Health management</small>
            </div>
          </div>

          <div class="auth-copy">
            <p class="eyebrow">Secure access</p>
            <h1 class="auth-title">
              Your health,
              <span class="auth-highlight">always in sight.</span>
            </h1>
            <p class="auth-note">
              A calmer way to manage reminders, family medicines, and daily treatment routines from one private space.
            </p>
          </div>

          <div class="auth-step-list">
            <article class="auth-step">
              <span class="auth-step-index">RM</span>
              <div>
                <strong>Daily reminders</strong>
                <p class="auth-note">Track time-sensitive doses without opening multiple apps.</p>
              </div>
            </article>
            <article class="auth-step">
              <span class="auth-step-index">ST</span>
              <div>
                <strong>Smart stock view</strong>
                <p class="auth-note">See low-stock medicines before a refill becomes urgent.</p>
              </div>
            </article>
            <article class="auth-step">
              <span class="auth-step-index">SH</span>
              <div>
                <strong>Family sharing</strong>
                <p class="auth-note">Keep caregivers and loved ones aligned around one schedule.</p>
              </div>
            </article>
          </div>

          <p class="auth-footer">Built for portfolio presentation and real-world healthcare flows.</p>
        </article>

        <article class="auth-form-panel">
          <div>
            <p class="eyebrow">Welcome back</p>
            <h2>Sign in</h2>
            <p class="muted-copy">Access your secure medication dashboard.</p>
          </div>

          <div class="auth-tabs">
            <div class="auth-tab active">Email & Password</div>
            <div class="auth-tab disabled">Email & OTP</div>
          </div>

          <form [formGroup]="form" (ngSubmit)="submit()" class="form-grid">
            <label class="field full-span">
              <span>Email address</span>
              <input type="email" formControlName="email" placeholder="you@example.com" />
            </label>

            <label class="field full-span">
              <div class="aligned-row">
                <span>Password</span>
                <a routerLink="/register">Need an account?</a>
              </div>
              <input type="password" formControlName="password" placeholder="Enter your password" />
            </label>

            <label class="auth-agreement full-span">
              <input type="checkbox" checked />
              <span>Keep me signed in on this device.</span>
            </label>

            @if (error()) {
              <p class="status-text error-text full-span">{{ error() }}</p>
            }

            <button class="primary-button auth-action full-span" type="submit" [disabled]="form.invalid || loading()">
              {{ loading() ? 'Signing in...' : 'Sign In to Dashboard' }}
            </button>
          </form>

          <p class="auth-helper">
            Do not have an account?
            <a routerLink="/register">Register now</a>
          </p>
        </article>
      </div>
    </section>
  `
})
export class LoginPage {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);

  protected readonly loading = signal(false);
  protected readonly error = signal('');
  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]]
  });

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set('');

    this.authService.login(this.form.getRawValue()).subscribe({
      next: () => this.loading.set(false),
      error: (error) => {
        this.loading.set(false);
        this.error.set(error.error?.message || 'Unable to sign in right now.');
      }
    });
  }
}
