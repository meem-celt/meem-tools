export interface DailyInventoryAndImpression {
    day: string;
    impressions__sum: number;
    inventory__sum: number;
}

export class Notch {
    new_campaigns: any;
    delivered_revenue: number | string;
    booked_revenue: number | string;
    target: number | string;
    impressions: number | string;
    inventory: number | string;
    fill_rate: number;
    daily_inventory_and_impressions: DailyInventoryAndImpression[];
    today_revenue?: number = 0;
    constructor() {
        this.new_campaigns = { value: '', objectStatusKey: "new_campaigns_today" };
    }
}
