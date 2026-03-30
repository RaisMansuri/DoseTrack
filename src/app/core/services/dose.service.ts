import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '../config/api.config';
import { DoseEntry } from '../../models/dose-entry.model';

@Injectable({ providedIn: 'root' })
export class DoseService {
  private readonly http = inject(HttpClient);

  mark(payload: {
    schedule_id: number;
    dose_date: string;
    status: 'taken' | 'missed' | 'skipped';
    notes?: string;
  }) {
    return this.http.post(`${API_BASE_URL}/doses/mark-taken`, payload);
  }

  history(dateFrom?: string, dateTo?: string) {
    let params = new HttpParams();
    if (dateFrom) {
      params = params.set('dateFrom', dateFrom);
    }
    if (dateTo) {
      params = params.set('dateTo', dateTo);
    }

    return this.http.get<DoseEntry[]>(`${API_BASE_URL}/doses/history`, { params });
  }
}
