import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { MemberService } from '../core/services/member.service';
import { MedicineService } from '../core/services/medicine.service';
import { FamilyMember } from '../models/member.model';
import { Medicine } from '../models/medicine.model';

@Component({
  selector: 'app-medicines-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="page-shell">
      <article class="page-hero">
        <div>
          <p class="eyebrow">Medicines</p>
          <h1 class="page-title">Track medicines for every family member.</h1>
          <p class="page-subtitle">Inventory, dosage, reminder slot, and low-stock visibility in one place.</p>
        </div>
        <article class="hero-note-card">
          <span class="hero-note-label">Inventory health</span>
          <strong class="hero-note-value">Link every medicine to a person and a low-stock threshold.</strong>
          <p class="hero-note-copy">That gives the dashboard and tracker cleaner, more trustworthy context.</p>
        </article>
      </article>

      <section class="stats-grid">
        <article class="hero-stat-card">
          <div class="hero-stat-top"><span class="icon-bubble">RX</span></div>
          <strong>{{ medicines().length }}</strong>
          <span>Total Medicines</span>
        </article>
        <article class="hero-stat-card">
          <div class="hero-stat-top"><span class="icon-bubble icon-success">OK</span></div>
          <strong>{{ medicines().length }}</strong>
          <span>Active Daily</span>
        </article>
        <article class="hero-stat-card">
          <div class="hero-stat-top"><span class="icon-bubble icon-warning">AL</span></div>
          <strong>{{ lowStockCount() }}</strong>
          <span>Low Stock</span>
        </article>
        <article class="hero-stat-card">
          <div class="hero-stat-top"><span class="icon-bubble">PE</span></div>
          <strong>{{ members().length }}</strong>
          <span>People Covered</span>
        </article>
      </section>

      <section class="board-grid">
        <article class="table-shell">
          <div class="table-toolbar">
            <div class="toolbar-note">
              <strong>Medicine overview</strong>
              <p class="muted-copy">A clean list of current prescriptions, assigned members, dosage details, and stock status.</p>
            </div>
            <div class="toolbar-stat-group">
              <div class="toolbar-stat">
                <span>People covered</span>
                <strong>{{ members().length }}</strong>
              </div>
              <div class="toolbar-stat">
                <span>Low stock</span>
                <strong>{{ lowStockCount() }}</strong>
              </div>
            </div>
          </div>

          @if (medicines().length === 0) {
            <div class="panel soft-panel status-text">No medicines yet. Add one from the side panel to populate this list.</div>
          } @else {
            <div class="data-table">
              <div class="table-head table-cols-medicines">
                <div>Medicine Name</div>
                <div>Person</div>
                <div>Dosage</div>
                <div>Stock</div>
                <div>Status</div>
              </div>
              @for (medicine of medicines(); track medicine.id) {
                <article class="data-row table-cols-medicines">
                  <div>
                    <strong>{{ medicine.medicine_name }}</strong>
                    <p>{{ medicine.instructions || 'No special instructions yet.' }}</p>
                  </div>
                  <span class="pill">{{ medicine.member_name }}</span>
                  <div>
                    <strong>{{ medicine.dosage }}</strong>
                    <p>Daily schedule ready</p>
                  </div>
                  <div>
                    <strong>{{ medicine.stock_quantity }} left</strong>
                    <p>Threshold {{ medicine.low_stock_threshold }}</p>
                  </div>
                  <span class="pill" [class.warning]="medicine.stock_quantity <= medicine.low_stock_threshold" [class.success]="medicine.stock_quantity > medicine.low_stock_threshold">
                    {{ medicine.stock_quantity <= medicine.low_stock_threshold ? 'Low' : 'OK' }}
                  </span>
                </article>
              }
            </div>
          }
        </article>

        <article class="panel">
          <div class="section-heading">
            <div>
              <p class="eyebrow">Medicine list</p>
              <h2>Add or update medicine</h2>
            </div>
          </div>

          @if (members().length === 0) {
            <p class="status-text">Add a family member first so this medicine can belong to someone.</p>
          } @else {
            <form [formGroup]="form" (ngSubmit)="submit()" class="form-grid">
              <label class="field full-span">
                <span>Member</span>
                <select formControlName="member_id">
                  @for (member of members(); track member.id) {
                    <option [value]="member.id">{{ member.member_name }}</option>
                  }
                </select>
              </label>

              <label class="field full-span">
                <span>Medicine name</span>
                <input type="text" formControlName="medicine_name" placeholder="Metformin XR" />
              </label>

              <label class="field">
                <span>Dosage</span>
                <input type="text" formControlName="dosage" placeholder="500mg - once daily" />
              </label>

              <label class="field">
                <span>Stock quantity</span>
                <input type="number" formControlName="stock_quantity" />
              </label>

              <label class="field">
                <span>Low stock threshold</span>
                <input type="number" formControlName="low_stock_threshold" />
              </label>

              <label class="field full-span">
                <span>Instructions</span>
                <textarea rows="4" formControlName="instructions" placeholder="Take after breakfast"></textarea>
              </label>

              @if (error()) {
                <p class="status-text error-text full-span">{{ error() }}</p>
              }

              <button class="primary-button full-span" type="submit" [disabled]="form.invalid || saving()">
                {{ saving() ? 'Saving...' : 'Add medicine' }}
              </button>
            </form>
          }
        </article>
      </section>
    </section>
  `
})
export class MedicinesPage {
  private readonly fb = inject(FormBuilder);
  private readonly memberService = inject(MemberService);
  private readonly medicineService = inject(MedicineService);

  protected readonly members = signal<FamilyMember[]>([]);
  protected readonly medicines = signal<Medicine[]>([]);
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly lowStockCount = signal(0);
  protected readonly form = this.fb.nonNullable.group({
    member_id: [0, Validators.required],
    medicine_name: ['', [Validators.required, Validators.minLength(2)]],
    dosage: ['', [Validators.required, Validators.minLength(1)]],
    stock_quantity: [30, [Validators.required, Validators.min(0)]],
    low_stock_threshold: [5, [Validators.required, Validators.min(0)]],
    instructions: ['']
  });

  constructor() {
    this.load();
  }

  protected load(): void {
    forkJoin({
      members: this.memberService.list(),
      medicines: this.medicineService.list()
    }).subscribe({
      next: ({ members, medicines }) => {
        this.members.set(members);
        this.medicines.set(medicines);
        this.lowStockCount.set(medicines.filter((medicine) => medicine.stock_quantity <= medicine.low_stock_threshold).length);

        if (members.length && !this.form.value.member_id) {
          this.form.patchValue({ member_id: members[0].id });
        }
      },
      error: (error) => this.error.set(error.error?.message || 'Unable to load medicines.')
    });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.error.set('');

    this.medicineService.create(this.form.getRawValue()).subscribe({
      next: () => {
        this.saving.set(false);
        this.form.patchValue({
          medicine_name: '',
          dosage: '',
          stock_quantity: 30,
          low_stock_threshold: 5,
          instructions: ''
        });
        this.load();
      },
      error: (error) => {
        this.saving.set(false);
        this.error.set(error.error?.message || 'Unable to save the medicine.');
      }
    });
  }
}
