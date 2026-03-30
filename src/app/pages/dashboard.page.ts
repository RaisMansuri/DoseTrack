import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { DashboardService } from '../core/services/dashboard.service';
import { ScheduleService } from '../core/services/schedule.service';
import { DashboardSummary } from '../models/dashboard-summary.model';
import { ScheduleItem } from '../models/schedule.model';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page-shell">
      <article class="page-hero">
        <div>
          <p class="eyebrow">Dashboard overview</p>
          <h1 class="page-title">Good to see you, {{ authName() }}.</h1>
          <p class="page-subtitle">A cleaner daily snapshot of people, medicines, schedules, and low-stock risk.</p>
        </div>
        <div class="aligned-row wrap">
          <a class="outline-button" routerLink="/tracker">Log dose</a>
          <a class="primary-button" routerLink="/medicines">Add medicine</a>
        </div>
      </article>

      @if (error()) {
        <article class="panel status-text error-text">{{ error() }}</article>
      }

      @if (summary(); as data) {
        <section class="stats-grid">
          <article class="hero-stat-card">
            <div class="hero-stat-top">
              <span class="icon-bubble">PE</span>
            </div>
            <strong>{{ data.familyMembers }}</strong>
            <span>Total People</span>
          </article>
          <article class="hero-stat-card">
            <div class="hero-stat-top">
              <span class="icon-bubble">RX</span>
            </div>
            <strong>{{ data.medicines }}</strong>
            <span>Active Medicines</span>
          </article>
          <article class="hero-stat-card">
            <div class="hero-stat-top">
              <span class="icon-bubble icon-success">TD</span>
            </div>
            <strong>{{ data.dosesTakenToday }}</strong>
            <span>Doses Taken Today</span>
          </article>
          <article class="hero-stat-card">
            <div class="hero-stat-top">
              <span class="icon-bubble icon-danger">AL</span>
            </div>
            <strong>{{ data.lowStockCount }}</strong>
            <span>Low Stock Alerts</span>
          </article>
        </section>
      }

      <section class="quick-actions">
        <a class="action-chip" routerLink="/tracker">
          <span class="icon-bubble icon-success">OK</span>
          <div>
            <strong>Log Dose</strong>
            <span class="muted-copy">Track today's medicines</span>
          </div>
        </a>
        <a class="action-chip" routerLink="/medicines">
          <span class="icon-bubble">AD</span>
          <div>
            <strong>Add Medicine</strong>
            <span class="muted-copy">Create medicine profiles</span>
          </div>
        </a>
        <a class="action-chip" routerLink="/members">
          <span class="icon-bubble">PE</span>
          <div>
            <strong>Add Person</strong>
            <span class="muted-copy">Manage family members</span>
          </div>
        </a>
        <a class="action-chip" routerLink="/settings">
          <span class="icon-bubble">SH</span>
          <div>
            <strong>Share Access</strong>
            <span class="muted-copy">Prepare caregiver invites</span>
          </div>
        </a>
      </section>

      <section class="board-grid">
        <article class="table-shell">
          <div class="section-heading">
            <div>
              <p class="eyebrow">Today's medicines</p>
              <h2>Upcoming and completed doses</h2>
            </div>
            <a routerLink="/tracker">Open tracker</a>
          </div>

          @if (loading()) {
            <div class="panel soft-panel status-text">Loading dashboard...</div>
          } @else if (todaySchedule().length === 0) {
            <div class="panel soft-panel status-text">No schedules yet. Add your first medicine and schedule to populate this view.</div>
          } @else {
            <div class="data-table">
              <div class="table-head" style="grid-template-columns: 1.3fr 1fr 0.9fr;">
                <div>Medicine</div>
                <div>Person and Time</div>
                <div>Status</div>
              </div>
              @for (item of todaySchedule(); track item.id) {
                <article class="data-row" style="grid-template-columns: 1.3fr 1fr 0.9fr;">
                  <div>
                    <strong>{{ item.medicine_name }}</strong>
                    <p>{{ item.dosage }} - {{ item.time_slot | titlecase }}</p>
                  </div>
                  <div>
                    <strong>{{ item.member_name }}</strong>
                    <p>{{ item.scheduled_time }}</p>
                  </div>
                  <span class="pill" [class.success]="item.today_status === 'taken'" [class.warning]="!item.today_status">
                    {{ item.today_status || 'Pending' }}
                  </span>
                </article>
              }
            </div>
          }
        </article>

        <article class="panel soft-panel">
          <div class="section-heading">
            <div>
              <p class="eyebrow">Adherence snapshot</p>
              <h2>What to focus on next</h2>
            </div>
            <button class="outline-button" type="button" (click)="load()">Refresh</button>
          </div>

          @if (summary(); as data) {
            <div class="list-stack">
              <div class="info-card">
                <div class="aligned-row">
                  <strong>Tracked today</strong>
                  <span class="pill">{{ data.trackedToday }}</span>
                </div>
                <p class="card-note">Taken {{ data.dosesTakenToday }} and missed {{ data.dosesMissedToday }} so far.</p>
              </div>
              <div class="info-card">
                <div class="aligned-row">
                  <strong>Low stock watch</strong>
                  <span class="pill warning">{{ data.lowStockCount }}</span>
                </div>
                <p class="card-note">Use the medicines page to update stock and thresholds.</p>
              </div>
              <div class="info-card">
                <div class="aligned-row">
                  <strong>Next improvement</strong>
                  <span class="pill">Phase 2</span>
                </div>
                <p class="card-note">Add notifications, PWA install prompts, and a proper caregiver invite flow.</p>
              </div>
            </div>
          }
        </article>
      </section>
    </section>
  `
})
export class DashboardPage {
  private readonly dashboardService = inject(DashboardService);
  private readonly scheduleService = inject(ScheduleService);

  protected readonly summary = signal<DashboardSummary | null>(null);
  protected readonly todaySchedule = signal<ScheduleItem[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly authName = signal('Care Team');

  constructor() {
    const storedUser = localStorage.getItem('medtracker_user');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser) as { name?: string };
        this.authName.set(user.name || 'Care Team');
      } catch {
        this.authName.set('Care Team');
      }
    }

    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set('');

    forkJoin({
      summary: this.dashboardService.summary(),
      schedule: this.scheduleService.getToday()
    }).subscribe({
      next: ({ summary, schedule }) => {
        this.summary.set(summary);
        this.todaySchedule.set(schedule);
        this.loading.set(false);
      },
      error: (error) => {
        this.loading.set(false);
        this.error.set(error.error?.message || 'Unable to load the dashboard yet.');
      }
    });
  }
}
