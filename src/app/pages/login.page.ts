import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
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
        <article class="auth-panel auth-panel-login">
          <div class="auth-brand">
            <span class="auth-brand-mark" aria-hidden="true">
              <span class="brand-capsule brand-capsule-gold"></span>
              <span class="brand-capsule brand-capsule-rose"></span>
            </span>
            <div>
              <strong>DoseCare</strong>
              <small>Care routines simplified</small>
            </div>
          </div>

          <div class="auth-copy">
            <p class="eyebrow">Flexible sign in</p>
            <h1 class="auth-title">
              Your care plan,
              <span class="auth-highlight">always within reach.</span>
            </h1>
            <p class="auth-note">
              Sign in with a password or a one-time code and keep medicine schedules, reminders, and family updates in
              one place.
            </p>
          </div>

          <div class="auth-step-list">
            <article class="auth-step">
              <span class="auth-step-index">01</span>
              <div>
                <strong>OTP-ready access</strong>
                <p class="auth-note">Useful for caregivers or shared devices when you want a lighter login flow.</p>
              </div>
            </article>
            <article class="auth-step">
              <span class="auth-step-index">02</span>
              <div>
                <strong>Medicine timeline</strong>
                <p class="auth-note">Track doses, schedule slots, and stock changes from the same dashboard.</p>
              </div>
            </article>
            <article class="auth-step">
              <span class="auth-step-index">03</span>
              <div>
                <strong>Family-linked records</strong>
                <p class="auth-note">Stay coordinated with relatives, patients, and caregivers more comfortably.</p>
              </div>
            </article>
          </div>

          <div class="auth-glass-card">
            <strong>Care made simpler</strong>
            <p class="auth-note">
              Keep daily routines, reminders, and caregiver access organized without losing the calm feel of a simple sign-in flow.
            </p>
          </div>
        </article>

        <article class="auth-form-panel">
          <div>
            <p class="eyebrow">Welcome back</p>
            <h2>Sign in</h2>
            <p class="muted-copy">Choose a password or request a one-time code for quicker caregiver access.</p>
          </div>

          <div class="auth-tabs">
            <button
              type="button"
              class="auth-tab"
              [class.active]="mode() === 'password'"
              (click)="switchMode('password')"
            >
              Email & Password
            </button>
            <button
              type="button"
              class="auth-tab"
              [class.active]="mode() === 'otp'"
              (click)="switchMode('otp')"
            >
              Email & OTP
            </button>
          </div>

          <form [formGroup]="form" (ngSubmit)="submit()" class="form-grid">
            <label class="field full-span">
              <span>Email address</span>
              <input type="email" formControlName="email" placeholder="you@example.com" />
            </label>

            @if (mode() === 'password') {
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
            } @else {
              @if (!otpSent()) {
                <div class="otp-panel full-span">
                  <strong>Request your one-time code</strong>
                  <p class="muted-copy">We will send a 6-digit OTP to your email for quick sign in.</p>
                </div>
              } @else {
                <label class="field full-span">
                  <div class="aligned-row">
                    <span>One-time password</span>
                    <button type="button" class="link-button" (click)="requestOtp()">Resend code</button>
                  </div>
                  <input type="text" maxlength="6" formControlName="otp" placeholder="Enter 6-digit OTP" />
                </label>

                <div class="otp-panel full-span">
                  <strong>Code sent</strong>
                  <p class="muted-copy">{{ otpStatus() }}</p>
                  @if (otpHint()) {
                    <p class="otp-hint">Demo OTP: {{ otpHint() }}</p>
                  }
                </div>
              }
            }

            @if (success()) {
              <p class="status-text success-text full-span">{{ success() }}</p>
            }

            @if (error()) {
              <p class="status-text error-text full-span">{{ error() }}</p>
            }

            @if (mode() === 'password') {
              <button class="primary-button auth-action full-span" type="submit" [disabled]="passwordDisabled()">
                {{ loading() ? 'Signing in...' : 'Sign In to Dashboard' }}
              </button>
            } @else if (!otpSent()) {
              <button class="primary-button auth-action full-span" type="button" [disabled]="otpRequestDisabled()" (click)="requestOtp()">
                {{ loading() ? 'Sending OTP...' : 'Send OTP' }}
              </button>
            } @else {
              <div class="auth-inline-grid full-span">
                <button class="outline-button auth-action" type="button" (click)="switchMode('password')">Use Password</button>
                <button class="primary-button auth-action" type="submit" [disabled]="otpVerifyDisabled()">
                  {{ loading() ? 'Verifying...' : 'Verify OTP' }}
                </button>
              </div>
            }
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

  protected readonly mode = signal<'password' | 'otp'>('password');
  protected readonly loading = signal(false);
  protected readonly otpSent = signal(false);
  protected readonly error = signal('');
  protected readonly success = signal('');
  protected readonly otpHint = signal('');
  protected readonly otpStatus = signal('');
  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    otp: ['', [Validators.minLength(6)]]
  });

  protected readonly passwordDisabled = computed(() => {
    const emailControl = this.form.controls.email;
    const passwordControl = this.form.controls.password;
    return this.loading() || emailControl.invalid || passwordControl.invalid;
  });

  protected readonly otpRequestDisabled = computed(() => {
    const emailControl = this.form.controls.email;
    return this.loading() || emailControl.invalid;
  });

  protected readonly otpVerifyDisabled = computed(() => {
    const emailControl = this.form.controls.email;
    const otpControl = this.form.controls.otp;
    return this.loading() || emailControl.invalid || otpControl.value.trim().length !== 6;
  });

  protected switchMode(mode: 'password' | 'otp'): void {
    this.mode.set(mode);
    this.error.set('');
    this.success.set('');
    this.otpHint.set('');
    this.otpStatus.set('');
    this.otpSent.set(false);
    this.form.controls.otp.setValue('');
  }

  protected requestOtp(): void {
    const emailControl = this.form.controls.email;
    emailControl.markAsTouched();

    if (emailControl.invalid) {
      this.error.set('Enter a valid email address before requesting OTP.');
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.success.set('');

    this.authService.requestOtp(emailControl.value).subscribe({
      next: (response) => {
        this.loading.set(false);
        this.otpSent.set(true);
        this.otpStatus.set(response.message);
        this.otpHint.set(response.debugOtp || '');
        this.success.set('OTP sent successfully.');
      },
      error: (error) => {
        this.loading.set(false);
        this.error.set(error.error?.message || 'Unable to send OTP right now.');
      }
    });
  }

  protected submit(): void {
    if (this.mode() === 'otp') {
      this.verifyOtp();
      return;
    }

    if (this.form.controls.email.invalid || this.form.controls.password.invalid) {
      this.form.controls.email.markAsTouched();
      this.form.controls.password.markAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.success.set('');

    this.authService
      .login({
        email: this.form.controls.email.value,
        password: this.form.controls.password.value
      })
      .subscribe({
        next: () => this.loading.set(false),
        error: (error) => {
          this.loading.set(false);
          this.error.set(error.error?.message || 'Unable to sign in right now.');
        }
      });
  }

  private verifyOtp(): void {
    if (!this.otpSent()) {
      this.requestOtp();
      return;
    }

    const emailControl = this.form.controls.email;
    const otpControl = this.form.controls.otp;
    emailControl.markAsTouched();
    otpControl.markAsTouched();

    if (emailControl.invalid || otpControl.value.trim().length !== 6) {
      this.error.set('Enter the 6-digit OTP sent to your email.');
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.success.set('');

    this.authService
      .verifyOtp({
        email: emailControl.value,
        otp: otpControl.value.trim()
      })
      .subscribe({
        next: () => this.loading.set(false),
        error: (error) => {
          this.loading.set(false);
          this.error.set(error.error?.message || 'Unable to verify OTP right now.');
        }
      });
  }
}
