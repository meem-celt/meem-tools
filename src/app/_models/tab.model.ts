export class Tab {
    id: number;
    controlType: string;
    created_date: Date;
    modified_date: Date;
    is_deleted: boolean;
    name: string;
    displayName: string;
    dataConfig: number;
    orderingNumber: number;
    isActive: boolean;
}

export class UiElement {
    id: number;
    created_date: Date;
    modified_date: Date;
    is_deleted: boolean;
    name: string;
}

export class Tabs {
    id: number;
    tab: Tab[];
    created_date: Date;
    modified_date: Date;
    is_deleted: boolean;
    name: string;
    orderingNumber: number;
    isActive: boolean;
    uiElement: UiElement;
}

