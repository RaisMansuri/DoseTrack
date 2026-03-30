import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '../config/api.config';
import { Medicine } from '../../models/medicine.model';

@Injectable({ providedIn: 'root' })
export class MedicineService {
  private readonly http = inject(HttpClient);

  list(memberId?: number) {
    let params = new HttpParams();
    if (memberId) {
      params = params.set('memberId', memberId);
    }

    return this.http.get<Medicine[]>(`${API_BASE_URL}/medicines`, { params });
  }

  create(payload: {
    member_id: number;
    medicine_name: string;
    dosage: string;
    stock_quantity: number;
    low_stock_threshold: number;
    instructions?: string;
  }) {
    return this.http.post<Medicine>(`${API_BASE_URL}/medicines`, payload);
  }
}
