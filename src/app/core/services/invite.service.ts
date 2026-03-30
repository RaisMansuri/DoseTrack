import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '../config/api.config';

@Injectable({ providedIn: 'root' })
export class InviteService {
  private readonly http = inject(HttpClient);

  createCaregiverInvite(payload: { caregiver_email: string }) {
    return this.http.post<{ message: string; invite_token: string }>(`${API_BASE_URL}/invites/caregiver`, payload);
  }
}
