import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <section class="auth-layout">
      <div class="auth-stage">
        <article class="auth-panel">
          <div class="auth-brand">
            <span class="auth-brand-mark" aria-hidden="true">
              <span class="brand-capsule brand-capsule-gold"></span>
              <span class="brand-capsule brand-capsule-rose"></span>
            </span>
            <div>
              <strong>DoseCare</strong>
              <small>Health management</small>
            </div>
          </div>

          <div class="auth-copy">
            <p class="eyebrow">Create your account</p>
            <h1 class="auth-title">
              Start your
              <span class="auth-highlight">health journey.</span>
            </h1>
            <p class="auth-note">
              Build routines, add medicines, and share access with caregivers from one clean workspace.
            </p>
          </div>

          <div class="auth-step-list">
            <article class="auth-step">
              <span class="auth-step-index">1</span>
              <div>
                <strong>Create account</strong>
                <p class="auth-note">Quick setup with secure JWT authentication.</p>
              </div>
            </article>
            <article class="auth-step">
              <span class="auth-step-index">2</span>
              <div>
                <strong>Add medicines</strong>
                <p class="auth-note">Capture dosage, stock quantity, and reminder timing.</p>
              </div>
            </article>
            <article class="auth-step">
              <span class="auth-step-index">3</span>
              <div>
                <strong>Stay on track</strong>
                <p class="auth-note">Monitor progress and invite family support later.</p>
              </div>
            </article>
          </div>

          <p class="auth-footer">A strong portfolio starter with space to grow into a full PWA.</p>
        </article>

        <article class="auth-form-panel">
          <div>
            <p class="eyebrow">Create account</p>
            <h2>Get started</h2>
            <p class="muted-copy">Use the same backend flow with a more polished registration experience.</p>
          </div>

          <form [formGroup]="form" (ngSubmit)="submit()" class="form-grid">
            <div class="auth-inline-grid full-span">
              <label class="field">
                <span>Full name</span>
                <input type="text" formControlName="name" placeholder="Jane Doe" />
              </label>

              <label class="field">
                <span>Phone</span>
                <input type="tel" formControlName="phone" placeholder="+91 98765 43210" />
              </label>
            </div>

            <label class="field full-span">
              <span>Email address</span>
              <input type="email" formControlName="email" placeholder="you@example.com" />
            </label>

            <div class="auth-inline-grid full-span">
              <label class="field">
                <span>Password</span>
                <input type="password" formControlName="password" placeholder="Min. 8 characters" />
              </label>

              <label class="field">
                <span>Confirm password</span>
                <input type="password" formControlName="confirmPassword" placeholder="Re-enter password" />
              </label>
            </div>

            <label class="field full-span">
              <span>Role</span>
              <select formControlName="role">
                <option value="owner">Owner</option>
                <option value="caregiver">Caregiver</option>
              </select>
            </label>

            <label class="auth-agreement full-span">
              <input type="checkbox" checked />
              <span>I agree to the Terms of Service and Privacy Policy.</span>
            </label>

            @if (error()) {
              <p class="status-text error-text full-span">{{ error() }}</p>
            }

            <button class="primary-button auth-action full-span" type="submit" [disabled]="form.invalid || loading()">
              {{ loading() ? 'Creating account...' : 'Create Account' }}
            </button>
          </form>

          <p class="auth-helper">
            Already have an account?
            <a routerLink="/login">Sign in</a>
          </p>
        </article>
      </div>
    </section>
  `
})
export class RegisterPage {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);

  protected readonly loading = signal(false);
  protected readonly error = signal('');
  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    phone: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', [Validators.required, Validators.minLength(8)]],
    role: ['owner' as 'owner' | 'caregiver', Validators.required]
  });

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set('');

    const value = this.form.getRawValue();
    if (value.password !== value.confirmPassword) {
      this.loading.set(false);
      this.error.set('Password and confirm password must match.');
      return;
    }

    this.authService
      .register({
        name: value.name,
        email: value.email,
        password: value.password,
        role: value.role
      })
      .subscribe({
      next: () => this.loading.set(false),
      error: (error) => {
        this.loading.set(false);
        this.error.set(error.error?.message || 'Unable to create account right now.');
      }
      });
  }
}
