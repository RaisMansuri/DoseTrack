import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MemberService } from '../core/services/member.service';
import { FamilyMember } from '../models/member.model';

@Component({
  selector: 'app-members-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="page-shell">
      <article class="page-hero">
        <div>
          <p class="eyebrow">People</p>
          <h1 class="page-title">Manage family members and caregivers.</h1>
          <p class="page-subtitle">Create profiles first, then assign medicines, schedules, and shared access.</p>
        </div>
        <article class="hero-note-card">
          <span class="hero-note-label">Recommended flow</span>
          <strong class="hero-note-value">Add a person before medicines and schedules.</strong>
          <p class="hero-note-copy">These profiles become the foundation for stock tracking, reminders, and daily dose logs.</p>
        </article>
      </article>

      <section class="stats-grid">
        <article class="hero-stat-card">
          <div class="hero-stat-top"><span class="icon-bubble">PE</span></div>
          <strong>{{ members().length }}</strong>
          <span>Total People</span>
        </article>
        <article class="hero-stat-card">
          <div class="hero-stat-top"><span class="icon-bubble icon-success">HM</span></div>
          <strong>{{ householdCount() }}</strong>
          <span>Household Profiles</span>
        </article>
        <article class="hero-stat-card">
          <div class="hero-stat-top"><span class="icon-bubble">AG</span></div>
          <strong>{{ averageAge() }}</strong>
          <span>Average Age</span>
        </article>
        <article class="hero-stat-card">
          <div class="hero-stat-top"><span class="icon-bubble">PL</span></div>
          <strong>{{ members().length }}</strong>
          <span>Ready for medicine plans</span>
        </article>
      </section>

      <section class="board-grid">
        <article class="panel">
          <div class="section-heading">
            <div>
              <p class="eyebrow">Add person</p>
              <h2>Create a profile</h2>
            </div>
          </div>

          <form [formGroup]="form" (ngSubmit)="submit()" class="form-grid">
            <label class="field full-span">
              <span>Name</span>
              <input type="text" formControlName="member_name" placeholder="Rahul Patel" />
            </label>

            <label class="field">
              <span>Age</span>
              <input type="number" formControlName="age" placeholder="65" />
            </label>

            <label class="field">
              <span>Relation</span>
              <input type="text" formControlName="relation" placeholder="Father" />
            </label>

            @if (error()) {
              <p class="status-text error-text full-span">{{ error() }}</p>
            }

            <button class="primary-button full-span" type="submit" [disabled]="form.invalid || saving()">
              {{ saving() ? 'Saving...' : 'Add family member' }}
            </button>
          </form>
        </article>

        <article class="table-shell">
          <div class="section-heading">
            <div>
              <p class="eyebrow">Current members</p>
              <h2>Profiles</h2>
            </div>
          </div>

          @if (members().length === 0) {
            <div class="panel soft-panel status-text">No profiles yet. Create your first family member to start assigning medicines.</div>
          } @else {
            <div class="data-table">
              <div class="table-head table-cols-members">
                <div>Person</div>
                <div>Relation</div>
                <div>Age</div>
                <div>Status</div>
              </div>
              @for (member of members(); track member.id) {
                <article class="data-row table-cols-members">
                  <div>
                    <strong>{{ member.member_name }}</strong>
                    <p>Created for ongoing medicine tracking</p>
                  </div>
                  <span class="pill">{{ member.relation }}</span>
                  <div>
                    <strong>{{ member.age ?? 'Not set' }}</strong>
                    <p>{{ member.age ? 'years old' : 'Age pending' }}</p>
                  </div>
                  <span class="pill success">Active</span>
                </article>
              }
            </div>
          }
        </article>
      </section>
    </section>
  `
})
export class MembersPage {
  private readonly fb = inject(FormBuilder);
  private readonly memberService = inject(MemberService);

  protected readonly members = signal<FamilyMember[]>([]);
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly form = this.fb.group({
    member_name: ['', [Validators.required, Validators.minLength(2)]],
    age: [null as number | null],
    relation: ['Parent', [Validators.required, Validators.minLength(2)]]
  });

  constructor() {
    this.load();
  }

  protected householdCount(): number {
    return this.members().filter((member) => member.relation.toLowerCase() !== 'caregiver').length;
  }

  protected averageAge(): number {
    const agedMembers = this.members().filter((member) => member.age !== null);
    if (agedMembers.length === 0) {
      return 0;
    }

    const total = agedMembers.reduce((sum, member) => sum + (member.age || 0), 0);
    return Math.round(total / agedMembers.length);
  }

  protected load(): void {
    this.memberService.list().subscribe({
      next: (members) => this.members.set(members),
      error: (error) => this.error.set(error.error?.message || 'Unable to load family members.')
    });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    this.saving.set(true);
    this.error.set('');

    this.memberService
      .create({
        member_name: value.member_name ?? '',
        age: value.age ? Number(value.age) : null,
        relation: value.relation ?? ''
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.form.reset({ member_name: '', age: null, relation: 'Parent' });
          this.load();
        },
        error: (error) => {
          this.saving.set(false);
          this.error.set(error.error?.message || 'Unable to save this family member.');
        }
      });
  }
}
