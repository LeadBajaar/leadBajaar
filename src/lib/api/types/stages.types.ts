export interface Stage {
  id: number;
  company_id: number;
  name: string;
  /** open = being worked, won = a sale, lost = closed without a sale. Set by the company. */
  type: 'open' | 'won' | 'lost';
  color: string;
  icon: string;
  order: number;
  created_at: string;
  updated_at: string;
}
