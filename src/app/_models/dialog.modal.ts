class Action {
    text: string;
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
    formData?: any;
    darkForm?: boolean;
    id?: string;
    duplicateData?: boolean;
}
