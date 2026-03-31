import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { MedicineService } from '../core/services/medicine.service';
import { ScheduleService } from '../core/services/schedule.service';
import { Medicine } from '../models/medicine.model';
import { ScheduleItem } from '../models/schedule.model';

@Component({
  selector: 'app-schedule-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="page-shell">
      <article class="page-hero">
        <div>
          <p class="eyebrow">Schedules</p>
          <h1 class="page-title">Build routines for every medicine.</h1>
          <p class="page-subtitle">Morning, afternoon, night, or custom timing with recurring frequency rules.</p>
        </div>
        <article class="hero-note-card">
          <span class="hero-note-label">Routine builder</span>
          <strong class="hero-note-value">Use clear time slots for the most readable daily tracker.</strong>
          <p class="hero-note-copy">Recurring schedules become much easier to review once medicines already have dosage and stock set.</p>
        </article>
      </article>

      <section class="board-grid">
        <article class="panel">
          <div class="section-heading">
            <div>
              <p class="eyebrow">Create schedule</p>
              <h2>Timing details</h2>
            </div>
          </div>

          @if (medicines().length === 0) {
            <p class="status-text">Create at least one medicine before defining schedules.</p>
          } @else {
            <form [formGroup]="form" (ngSubmit)="submit()" class="form-grid">
              <label class="field full-span">
                <span>Medicine</span>
                <select formControlName="medicine_id">
                  @for (medicine of medicines(); track medicine.id) {
                    <option [value]="medicine.id">{{ medicine.medicine_name }} - {{ medicine.member_name }}</option>
                  }
                </select>
              </label>

              <label class="field">
                <span>Time slot</span>
                <select formControlName="time_slot">
                  <option value="morning">Morning</option>
                  <option value="afternoon">Afternoon</option>
                  <option value="night">Night</option>
                  <option value="custom">Custom</option>
                </select>
              </label>

              <label class="field">
                <span>Time</span>
                <input type="time" formControlName="scheduled_time" />
              </label>

              <label class="field">
                <span>Start date</span>
                <input type="date" formControlName="start_date" />
              </label>

              <label class="field">
                <span>End date</span>
                <input type="date" formControlName="end_date" />
              </label>

              <label class="field full-span">
                <span>Frequency</span>
                <select formControlName="frequency">
                  <option value="daily">Daily</option>
                  <option value="weekdays">Weekdays</option>
                  <option value="alternate-days">Alternate days</option>
                </select>
              </label>

              @if (error()) {
                <p class="status-text error-text full-span">{{ error() }}</p>
              }

              <button class="primary-button full-span" type="submit" [disabled]="form.invalid || saving()">
                {{ saving() ? 'Saving...' : 'Create schedule' }}
              </button>
            </form>
          }
        </article>

        <article class="table-shell">
          <div class="section-heading">
            <div>
              <p class="eyebrow">Today</p>
              <h2>Active schedules</h2>
            </div>
          </div>

          @if (todaySchedule().length === 0) {
            <div class="panel soft-panel status-text">No active schedules found for today.</div>
          } @else {
            <div class="data-table">
              <div class="table-head table-cols-schedule">
                <div>Medicine</div>
                <div>Person and Time</div>
                <div>Frequency</div>
                <div>Status</div>
              </div>
              @for (item of todaySchedule(); track item.id) {
                <article class="data-row table-cols-schedule">
                  <div>
                    <strong>{{ item.medicine_name }}</strong>
                    <p>{{ item.dosage }} - {{ item.time_slot | titlecase }}</p>
                  </div>
                  <div>
                    <strong>{{ item.member_name }}</strong>
                    <p>{{ item.scheduled_time }}</p>
                  </div>
                  <span class="pill">{{ item.frequency }}</span>
                  <span class="pill" [class.success]="item.today_status === 'taken'" [class.warning]="!item.today_status">{{ item.today_status || 'Pending' }}</span>
                </article>
              }
            </div>
          }
        </article>
      </section>
    </section>
  `
})
export class SchedulePage {
  private readonly fb = inject(FormBuilder);
  private readonly medicineService = inject(MedicineService);
  private readonly scheduleService = inject(ScheduleService);

  protected readonly medicines = signal<Medicine[]>([]);
  protected readonly todaySchedule = signal<ScheduleItem[]>([]);
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly form = this.fb.nonNullable.group({
    medicine_id: [0, Validators.required],
    time_slot: ['morning' as 'morning' | 'afternoon' | 'night' | 'custom', Validators.required],
    scheduled_time: ['08:00', Validators.required],
    start_date: [this.today, Validators.required],
    end_date: [''],
    frequency: ['daily' as 'daily' | 'weekdays' | 'alternate-days', Validators.required]
  });

  private get today(): string {
    return new Date().toISOString().slice(0, 10);
  }

  constructor() {
    this.load();
  }

  protected load(): void {
    forkJoin({
      medicines: this.medicineService.list(),
      schedule: this.scheduleService.getToday()
    }).subscribe({
      next: ({ medicines, schedule }) => {
        this.medicines.set(medicines);
        this.todaySchedule.set(schedule);

        if (medicines.length && !this.form.value.medicine_id) {
          this.form.patchValue({ medicine_id: medicines[0].id });
        }
      },
      error: (error) => this.error.set(error.error?.message || 'Unable to load schedules.')
    });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.error.set('');

    this.scheduleService.create(this.form.getRawValue()).subscribe({
      next: () => {
        this.saving.set(false);
        this.form.patchValue({
          time_slot: 'morning',
          scheduled_time: '08:00',
          start_date: this.today,
          end_date: '',
          frequency: 'daily'
        });
        this.load();
      },
      error: (error) => {
        this.saving.set(false);
        this.error.set(error.error?.message || 'Unable to save the schedule.');
      }
    });
  }
}
