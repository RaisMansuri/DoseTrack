import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '../config/api.config';
import { ScheduleItem } from '../../models/schedule.model';

@Injectable({ providedIn: 'root' })
export class ScheduleService {
  private readonly http = inject(HttpClient);

  getToday(date?: string) {
    let params = new HttpParams();
    if (date) {
      params = params.set('date', date);
    }

    return this.http.get<ScheduleItem[]>(`${API_BASE_URL}/schedules/today`, { params });
  }

  create(payload: {
    medicine_id: number;
    time_slot: 'morning' | 'afternoon' | 'night' | 'custom';
    scheduled_time: string;
    start_date: string;
    end_date?: string;
    frequency: 'daily' | 'weekdays' | 'alternate-days';
  }) {
    return this.http.post<ScheduleItem>(`${API_BASE_URL}/schedules`, payload);
  }
}
