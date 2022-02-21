class Action {
    text: string;
    enableComments?:boolean;
    onClick?: Function;
    class: string;
    closeable?: boolean;
    submit?: boolean;
}

export class DialogModel {
    icon?: string;
    title?: string;
    irreversible?: boolean;
    message?: string;
    actions: Array<Action>;
    isBackdropDisabled?: boolean;
    formName?: string;
    id?: string;
    duplicateData?: boolean;
    enableComments?: any;
}
