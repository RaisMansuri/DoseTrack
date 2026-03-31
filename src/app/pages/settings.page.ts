import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { API_BASE_URL } from '../core/config/api.config';
import { InviteService } from '../core/services/invite.service';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="page-shell">
      <article class="page-hero">
        <div>
          <p class="eyebrow">Shared access</p>
          <h1 class="page-title">Grant caregiver access with a clear workflow.</h1>
          <p class="page-subtitle">Invite caregivers, confirm the current API target, and keep access notes in one place.</p>
        </div>
        <article class="hero-note-card">
          <span class="hero-note-label">Current capability</span>
          <strong class="hero-note-value">Invites are generated as secure tokens from the backend.</strong>
          <p class="hero-note-copy">Email delivery can be layered on later without changing this screen's overall flow.</p>
        </article>
      </article>

      <section class="board-grid">
        <article class="panel">
          <div class="section-heading">
            <div>
              <p class="eyebrow">Invite someone</p>
              <h2>Store caregiver token</h2>
            </div>
          </div>

          <form [formGroup]="form" (ngSubmit)="submit()" class="form-grid">
            <label class="field full-span">
              <span>Caregiver email</span>
              <input type="email" formControlName="caregiver_email" placeholder="brother@example.com" />
            </label>

            <label class="field full-span">
              <span>Permission level</span>
              <select>
                <option>Manage medicines</option>
                <option>View only</option>
                <option>Manage stock</option>
              </select>
            </label>

            @if (message()) {
              <p class="status-text success-text full-span">{{ message() }}</p>
            }

            @if (inviteToken()) {
              <div class="token-card full-span">
                <strong>Latest invite token</strong>
                <code class="token-value">{{ inviteToken() }}</code>
              </div>
            }

            @if (error()) {
              <p class="status-text error-text full-span">{{ error() }}</p>
            }

            <button class="primary-button full-span" type="submit" [disabled]="form.invalid || saving()">
              {{ saving() ? 'Saving...' : 'Send Invitation' }}
            </button>
          </form>
        </article>

        <article class="panel soft-panel">
          <div class="section-heading">
            <div>
              <p class="eyebrow">Sharing notes</p>
              <h2>Current setup</h2>
            </div>
            <span class="pill success">1 active</span>
          </div>

          <div class="list-stack">
            <div class="info-card">
              <div class="aligned-row">
                <strong>Configured API target</strong>
                <span class="pill success">Ready</span>
              </div>
              <p class="card-note">{{ apiBaseUrl }}</p>
            </div>

            <div class="info-card">
              <div class="aligned-row">
                <strong>Invite delivery</strong>
                <span class="pill warning">Manual send</span>
              </div>
              <p class="card-note">The current flow creates and returns a token. SMTP or Resend can be added later for email delivery.</p>
            </div>

            <div class="info-card">
              <div class="aligned-row">
                <strong>Backend note</strong>
                <span class="pill">Supabase</span>
              </div>
              <p class="card-note">The API is expected to use <code>DATABASE_URL</code> on the server side for persistence.</p>
            </div>
          </div>
        </article>
      </section>
    </section>
  `
})
export class SettingsPage {
  private readonly fb = inject(FormBuilder);
  private readonly inviteService = inject(InviteService);

  protected readonly apiBaseUrl = API_BASE_URL;
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly message = signal('');
  protected readonly inviteToken = signal('');
  protected readonly form = this.fb.nonNullable.group({
    caregiver_email: ['', [Validators.required, Validators.email]]
  });

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.error.set('');
    this.message.set('');
    this.inviteToken.set('');

    this.inviteService.createCaregiverInvite(this.form.getRawValue()).subscribe({
      next: (response) => {
        this.saving.set(false);
        this.message.set(response.message);
        this.inviteToken.set(response.invite_token);
        this.form.reset({ caregiver_email: '' });
      },
      error: (error) => {
        this.saving.set(false);
        this.error.set(error.error?.message || 'Unable to create caregiver invite.');
      }
    });
  }
}
