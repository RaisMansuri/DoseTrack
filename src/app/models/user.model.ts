export interface User {
  id: number;
  name: string;
  email: string;
  role: 'owner' | 'caregiver';
  created_at: string;
}
