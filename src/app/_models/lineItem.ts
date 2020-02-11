export interface LineItemMetaData {
    id: number;
    created_date: Date;
    modified_date: Date;
    rate: number;
    originalRate: number;
    customDuration: number;
    quantity: number;
    value: number;
    startDate: string;
    endDate?: any;
    rateDetails: string;
    pushed: boolean;
    calculateMonthlySplit: boolean;
    name: string;
    xaxisCPID: string;
    is_deleted: boolean;
    lead: number;
    rateCard: number;
    segment?: any;
    property?: any;
    product?: any;
    lineItemOption: any[];
    object_state: any[];
}
