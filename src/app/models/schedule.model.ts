export interface ScheduleItem {
  id: number;
  medicine_id: number;
  time_slot: 'morning' | 'afternoon' | 'night' | 'custom';
  scheduled_time: string;
  start_date: string;
  end_date: string | null;
  frequency: 'daily' | 'weekdays' | 'alternate-days';
  medicine_name?: string;
  dosage?: string;
  member_name?: string;
  today_status?: 'taken' | 'missed' | 'skipped' | null;
  notes?: string | null;
  taken_at?: string | null;
}
