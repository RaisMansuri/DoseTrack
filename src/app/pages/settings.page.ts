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
          <h1 class="page-title">Grant caregiver access with a cleaner workflow.</h1>
          <p class="page-subtitle">Styled after your references, but simplified around the current invite-token backend.</p>
        </div>
        <button class="outline-button" type="button">Shared With Me</button>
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

            @if (error()) {
              <p class="status-text error-text full-span">{{ error() }}</p>
            }

            <button class="primary-button full-span" type="submit" [disabled]="form.invalid || saving()">
              {{ saving() ? 'Saving...' : 'Send Invitation' }}
            </button>
          </form>
        </article>

        <article class="table-shell">
          <div class="section-heading">
            <div>
              <p class="eyebrow">People with access</p>
              <h2>Project notes</h2>
            </div>
            <span class="pill success">1 active</span>
          </div>

          <div class="data-table">
            <div class="table-head" style="grid-template-columns: 1.1fr 1fr 0.8fr 0.9fr;">
              <div>User</div>
              <div>Permission</div>
              <div>Status</div>
              <div>Notes</div>
            </div>
            <article class="data-row" style="grid-template-columns: 1.1fr 1fr 0.8fr 0.9fr;">
              <div>
                <strong>Configured environment</strong>
                <p>{{ apiBaseUrl }}</p>
              </div>
              <span class="pill">Manage medicines</span>
              <span class="pill success">Ready</span>
              <p class="muted-copy">Supabase uses <code>DATABASE_URL</code> on the Express side.</p>
            </article>
            <article class="data-row" style="grid-template-columns: 1.1fr 1fr 0.8fr 0.9fr;">
              <div>
                <strong>Email delivery</strong>
                <p>Resend or SMTP next</p>
              </div>
              <span class="pill warning">Pending</span>
              <span class="pill warning">Todo</span>
              <p class="muted-copy">The current flow stores the invite token and returns it to the UI.</p>
            </article>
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

    this.inviteService.createCaregiverInvite(this.form.getRawValue()).subscribe({
      next: (response) => {
        this.saving.set(false);
        this.message.set(`${response.message} Invite token: ${response.invite_token}`);
        this.form.reset({ caregiver_email: '' });
      },
      error: (error) => {
        this.saving.set(false);
        this.error.set(error.error?.message || 'Unable to create caregiver invite.');
      }
    });
  }
}
