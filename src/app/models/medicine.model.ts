export interface Medicine {
  id: number;
  member_id: number;
  member_name?: string;
  medicine_name: string;
  dosage: string;
  stock_quantity: number;
  low_stock_threshold: number;
  instructions?: string | null;
  created_at: string;
}
