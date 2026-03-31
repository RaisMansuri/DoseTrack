import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { DoseService } from '../core/services/dose.service';
import { ScheduleService } from '../core/services/schedule.service';
import { DoseEntry } from '../models/dose-entry.model';
import { ScheduleItem } from '../models/schedule.model';

@Component({
  selector: 'app-tracker-page',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="page-shell">
      <article class="page-hero">
        <div>
          <p class="eyebrow">Today's medicines</p>
          <h1 class="page-title">Track doses across the day.</h1>
          <p class="page-subtitle">Review each scheduled dose by time of day and update it as taken, missed, or skipped.</p>
        </div>
        <div class="aligned-row wrap">
          <button class="outline-button" type="button" (click)="load()">Refresh</button>
          <button class="primary-button" type="button" (click)="markAllTaken()">Mark All Taken</button>
        </div>
      </article>

      @if (error()) {
        <article class="panel status-text error-text">{{ error() }}</article>
      }

      <section class="stats-grid">
        <article class="hero-stat-card">
          <div class="hero-stat-top"><span class="icon-bubble icon-warning">PG</span></div>
          <strong>{{ completionPercentage() }}%</strong>
          <span>Today's Progress</span>
        </article>
        <article class="hero-stat-card">
          <div class="hero-stat-top"><span class="icon-bubble icon-success">OK</span></div>
          <strong>{{ takenCount() }}</strong>
          <span>Taken</span>
        </article>
        <article class="hero-stat-card">
          <div class="hero-stat-top"><span class="icon-bubble">PD</span></div>
          <strong>{{ pendingCount() }}</strong>
          <span>Pending</span>
        </article>
        <article class="hero-stat-card">
          <div class="hero-stat-top"><span class="icon-bubble icon-danger">MS</span></div>
          <strong>{{ missedCount() }}</strong>
          <span>Missed</span>
        </article>
      </section>

      <article class="panel">
        <div class="aligned-row wrap">
          <strong>Today's adherence</strong>
          <span class="muted-copy">{{ takenCount() }} of {{ todaySchedule().length }} completed</span>
        </div>
        <div class="progress-bar" style="margin-top: 1rem;">
          <span [style.width.%]="completionPercentage()"></span>
        </div>
      </article>

      <section class="slot-grid">
        <article class="slot-column">
          <div class="section-heading">
            <div>
              <p class="eyebrow">Morning</p>
              <h2>{{ countSlot('morning') }} doses</h2>
            </div>
          </div>
          @if (slotItems('morning').length === 0) {
            <div class="empty-state compact">No morning doses scheduled for today.</div>
          } @else {
            @for (item of slotItems('morning'); track item.id) {
              <article class="slot-card">
                <div class="space-between">
                  <div>
                    <strong>{{ item.medicine_name }}</strong>
                    <p>{{ item.member_name }} - {{ item.scheduled_time }}</p>
                  </div>
                  <span class="pill" [class.success]="item.today_status === 'taken'" [class.warning]="!item.today_status">{{ item.today_status || 'Pending' }}</span>
                </div>
                <div class="row-actions" style="margin-top: 0.9rem;">
                  <button class="mini-button" type="button" (click)="mark(item.id, 'taken')">Taken</button>
                  <button class="mini-button" type="button" (click)="mark(item.id, 'missed')">Missed</button>
                  <button class="mini-button" type="button" (click)="mark(item.id, 'skipped')">Skipped</button>
                </div>
              </article>
            }
          }
        </article>

        <article class="slot-column">
          <div class="section-heading">
            <div>
              <p class="eyebrow">Afternoon</p>
              <h2>{{ countSlot('afternoon') }} doses</h2>
            </div>
          </div>
          @if (slotItems('afternoon').length === 0) {
            <div class="empty-state compact">No afternoon doses scheduled for today.</div>
          } @else {
            @for (item of slotItems('afternoon'); track item.id) {
              <article class="slot-card">
                <div class="space-between">
                  <div>
                    <strong>{{ item.medicine_name }}</strong>
                    <p>{{ item.member_name }} - {{ item.scheduled_time }}</p>
                  </div>
                  <span class="pill" [class.success]="item.today_status === 'taken'" [class.warning]="!item.today_status">{{ item.today_status || 'Pending' }}</span>
                </div>
                <div class="row-actions" style="margin-top: 0.9rem;">
                  <button class="mini-button" type="button" (click)="mark(item.id, 'taken')">Taken</button>
                  <button class="mini-button" type="button" (click)="mark(item.id, 'missed')">Missed</button>
                  <button class="mini-button" type="button" (click)="mark(item.id, 'skipped')">Skipped</button>
                </div>
              </article>
            }
          }
        </article>

        <article class="slot-column">
          <div class="section-heading">
            <div>
              <p class="eyebrow">Night</p>
              <h2>{{ countSlot('night') }} doses</h2>
            </div>
          </div>
          @if (slotItems('night').length === 0) {
            <div class="empty-state compact">No night doses scheduled for today.</div>
          } @else {
            @for (item of slotItems('night'); track item.id) {
              <article class="slot-card">
                <div class="space-between">
                  <div>
                    <strong>{{ item.medicine_name }}</strong>
                    <p>{{ item.member_name }} - {{ item.scheduled_time }}</p>
                  </div>
                  <span class="pill" [class.success]="item.today_status === 'taken'" [class.warning]="!item.today_status">{{ item.today_status || 'Pending' }}</span>
                </div>
                <div class="row-actions" style="margin-top: 0.9rem;">
                  <button class="mini-button" type="button" (click)="mark(item.id, 'taken')">Taken</button>
                  <button class="mini-button" type="button" (click)="mark(item.id, 'missed')">Missed</button>
                  <button class="mini-button" type="button" (click)="mark(item.id, 'skipped')">Skipped</button>
                </div>
              </article>
            }
          }
        </article>

        <article class="slot-column">
          <div class="section-heading">
            <div>
              <p class="eyebrow">Custom</p>
              <h2>{{ countSlot('custom') }} doses</h2>
            </div>
          </div>
          @if (slotItems('custom').length === 0) {
            <div class="empty-state compact">No custom-time doses scheduled for today.</div>
          } @else {
            @for (item of slotItems('custom'); track item.id) {
              <article class="slot-card">
                <div class="space-between">
                  <div>
                    <strong>{{ item.medicine_name }}</strong>
                    <p>{{ item.member_name }} - {{ item.scheduled_time }}</p>
                  </div>
                  <span class="pill" [class.success]="item.today_status === 'taken'" [class.warning]="!item.today_status">{{ item.today_status || 'Pending' }}</span>
                </div>
                <div class="row-actions" style="margin-top: 0.9rem;">
                  <button class="mini-button" type="button" (click)="mark(item.id, 'taken')">Taken</button>
                  <button class="mini-button" type="button" (click)="mark(item.id, 'missed')">Missed</button>
                  <button class="mini-button" type="button" (click)="mark(item.id, 'skipped')">Skipped</button>
                </div>
              </article>
            }
          }
        </article>

        <article class="slot-column dark">
          <div class="section-heading">
            <div>
              <p class="eyebrow">History</p>
              <h2>Last 7 days</h2>
            </div>
          </div>

          @if (history().length === 0) {
            <div class="empty-state compact">Dose history will appear here after the first tracked action.</div>
          } @else {
            @for (entry of history(); track entry.id) {
              <article class="slot-card">
                <div class="space-between">
                  <div>
                    <strong>{{ entry.medicine_name }}</strong>
                    <p>{{ entry.member_name }} - {{ entry.dose_date }}</p>
                  </div>
                  <span class="pill" [class.success]="entry.status === 'taken'" [class.warning]="entry.status !== 'taken'">{{ entry.status | titlecase }}</span>
                </div>
              </article>
            }
          }
        </article>
      </section>
    </section>
  `
})
export class TrackerPage {
  private readonly doseService = inject(DoseService);
  private readonly scheduleService = inject(ScheduleService);

  protected readonly todaySchedule = signal<ScheduleItem[]>([]);
  protected readonly history = signal<DoseEntry[]>([]);
  protected readonly error = signal('');

  private get today(): string {
    return new Date().toISOString().slice(0, 10);
  }

  constructor() {
    this.load();
  }

  protected slotItems(slot: 'morning' | 'afternoon' | 'night' | 'custom'): ScheduleItem[] {
    return this.todaySchedule().filter((item) => item.time_slot === slot);
  }

  protected countSlot(slot: 'morning' | 'afternoon' | 'night' | 'custom'): number {
    return this.slotItems(slot).length;
  }

  protected takenCount(): number {
    return this.todaySchedule().filter((item) => item.today_status === 'taken').length;
  }

  protected missedCount(): number {
    return this.todaySchedule().filter((item) => item.today_status === 'missed').length;
  }

  protected pendingCount(): number {
    return this.todaySchedule().filter((item) => !item.today_status).length;
  }

  protected completionPercentage(): number {
    if (this.todaySchedule().length === 0) {
      return 0;
    }

    return Math.round((this.takenCount() / this.todaySchedule().length) * 100);
  }

  protected load(): void {
    this.error.set('');

    forkJoin({
      schedule: this.scheduleService.getToday(),
      history: this.doseService.history()
    }).subscribe({
      next: ({ schedule, history }) => {
        this.todaySchedule.set(schedule);
        this.history.set(history);
      },
      error: (error) => this.error.set(error.error?.message || 'Unable to load the tracker.')
    });
  }

  protected mark(scheduleId: number, status: 'taken' | 'missed' | 'skipped'): void {
    this.doseService
      .mark({
        schedule_id: scheduleId,
        dose_date: this.today,
        status
      })
      .subscribe({
        next: () => this.load(),
        error: (error) => this.error.set(error.error?.message || 'Unable to update dose status.')
      });
  }

  protected markAllTaken(): void {
    this.todaySchedule()
      .filter((item) => item.today_status !== 'taken')
      .forEach((item) => this.mark(item.id, 'taken'));
  }
}
