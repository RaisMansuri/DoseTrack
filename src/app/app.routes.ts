import { Routes } from '@angular/router';
import { authGuard, publicOnlyGuard } from './core/guards/auth.guard';
import { DashboardPage } from './pages/dashboard.page';
import { LoginPage } from './pages/login.page';
import { MedicinesPage } from './pages/medicines.page';
import { MembersPage } from './pages/members.page';
import { RegisterPage } from './pages/register.page';
import { SchedulePage } from './pages/schedule.page';
import { SettingsPage } from './pages/settings.page';
import { TrackerPage } from './pages/tracker.page';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'dashboard'
  },
  {
    path: 'login',
    component: LoginPage,
    canActivate: [publicOnlyGuard]
  },
  {
    path: 'register',
    component: RegisterPage,
    canActivate: [publicOnlyGuard]
  },
  {
    path: 'dashboard',
    component: DashboardPage,
    canActivate: [authGuard]
  },
  {
    path: 'members',
    component: MembersPage,
    canActivate: [authGuard]
  },
  {
    path: 'medicines',
    component: MedicinesPage,
    canActivate: [authGuard]
  },
  {
    path: 'schedule',
    component: SchedulePage,
    canActivate: [authGuard]
  },
  {
    path: 'tracker',
    component: TrackerPage,
    canActivate: [authGuard]
  },
  {
    path: 'settings',
    component: SettingsPage,
    canActivate: [authGuard]
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];
