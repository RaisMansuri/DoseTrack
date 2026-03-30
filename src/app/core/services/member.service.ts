import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '../config/api.config';
import { FamilyMember } from '../../models/member.model';

@Injectable({ providedIn: 'root' })
export class MemberService {
  private readonly http = inject(HttpClient);

  list() {
    return this.http.get<FamilyMember[]>(`${API_BASE_URL}/members`);
  }

  create(payload: { member_name: string; age: number | null; relation: string }) {
    return this.http.post<FamilyMember>(`${API_BASE_URL}/members`, payload);
  }
}
