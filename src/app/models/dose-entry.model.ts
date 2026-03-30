export interface DoseEntry {
  id: number;
  schedule_id: number;
  dose_date: string;
  status: 'taken' | 'missed' | 'skipped';
  notes?: string | null;
  taken_at: string;
  time_slot: string;
  scheduled_time: string;
  medicine_name: string;
  dosage: string;
  member_name: string;
}
