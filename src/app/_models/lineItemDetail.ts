
export interface TimeUnit {
    id: number;
    name: string;
}

export interface Included {
    timeUnit: TimeUnit;
    impressions: number;
    id: number;
    name: string;
}

export interface Excluded {
    id: number;
    name: string;
}

export interface LineItemDetail {
    displayName: string;
    key: string;
    included: Included[];
    excluded: Excluded[];
}

export interface LineItemTargetingObject {
    lineItemDetails: LineItemDetail[];
    activePresetType: string[];
}
