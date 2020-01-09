export interface DailyInventoryAndImpression {
       day: string;
       impressions__sum: number;
       inventory__sum: number;
   }

export class Notch {
       new_campaigns: number;
       delivered_revenue: number;
       booked_revenue: number;
       target: number;
       impressions: number;
       inventory: number;
       fill_rate: number;
       daily_inventory_and_impressions: DailyInventoryAndImpression[];
   }
