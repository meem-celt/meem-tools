export interface DailyInventoryAndImpression {
       day: string;
       impressions__sum: number;
       inventory__sum: number;
   }

export class Notch {
       new_campaigns: number;
       delivered_revenue: number | string;
       booked_revenue: number | string;
       target: number | string;
       impressions: number | string;
       inventory: number | string;
       fill_rate: number;
       daily_inventory_and_impressions: DailyInventoryAndImpression[];
   }
