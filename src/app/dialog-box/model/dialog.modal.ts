class Action {
    text: string;
    onClick?: Function;
    class?: string;
    closeable?: boolean;
}

export class DialogModel {
    icon: string;
    title: string;
    message: string;
    actions: Array<Action>;
}