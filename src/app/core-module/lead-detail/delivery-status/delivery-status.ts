
export interface GoalDeliveryState {
    name: string;
    id: number;
    progress: number;
    bookedRevenue: number;
    deliveredRevenue: number;
    state: string[];
}
