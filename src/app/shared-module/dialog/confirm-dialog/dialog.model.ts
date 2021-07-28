export class ConfirmDialog {
    id?: string | Array<string> = ''; 
    title: string;
    message: string;
    button: string;
    cancel: string;
    url?: string = '';
    type?: string = 'others';
    icon?: string = 'icon2-warning';
}