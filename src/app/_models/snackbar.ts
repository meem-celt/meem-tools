export class Snack {
    id?: string;
    msg: string;
    timeout?: number;
    iconClass?: string;
    html?: string;
    color?: string;
    background?: string;
    customClass?: any;
    action?: Array<SnackAction>;
    onAdd?: Function;
    onRemove?: Function;
    timeoutObj?: any
}

class SnackAction {
    text: string;
    onClick?: Function;
    color?: string
}

export class SnackBarMessage {
    title: string;
    icon_class: string;
    message: string;
    time_out: number;
    description: string;
}
