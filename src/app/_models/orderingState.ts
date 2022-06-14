import { Subscription } from "rxjs";

export class OrderingState {
    key: string;
    orderingNumber: number;
    formOrder?: number;
    parentKey?: any;
    isDynamic?: boolean;
}

export class dynamicSubscription {
    key: string;
    subscription: Subscription;
}
