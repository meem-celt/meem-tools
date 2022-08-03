import { UiElement } from '../../_model/tab.model';

export class Page {
    id: number;
    created_date: Date;
    modified_date: Date;
    is_deleted: boolean;
    name: string;
}

export class Column {
    id: number;
    created_date: Date;
    modified_date: Date;
    is_deleted: boolean;
    name: string;
    dataKey: string;
    isSortable: boolean;
    orderingField: string;
    width: number;
    orderingNumber: number;
    columnType: string;
    isShownAlways: boolean;
}

export class HoverIcon {
    icon: string;
    action: string;
}

export class DTMeta {
    type: string;
    key: string;
    value: string;
    default: string;
}

export class RowAction {
    controlType: string;
    key: string;
    id_selector: string;
}

export class DataTableConfirgurations {
    id: number;
    created_date: Date;
    modified_date: Date;
    is_deleted: boolean;
    name: string;
    dataURL: string;
    isExpandable: boolean;
    isBulkArchivable: boolean;
    isBulkEditable: boolean;
    isShowTerminology: boolean;
    isCheckBox: boolean;
    isDraggable: boolean;
    isActive: boolean;
    minColumnsShowable: number;
    maxColumnsShowable: number;
    columns: Column[];
    columnSelection: boolean;
    search: boolean;
    filters: boolean;
    download: boolean;
    ui_element: UiElement;
    footerTitle: string;
    hiddenFields: string;
    hoverIcons: HoverIcon[];
    metaFilters: DTMeta[];
    meta: any;
    rowAction: RowAction;
    displayName: string;
}

// export class DataTableConfirgurations {
//     id: number;
//     created_date: Date;
//     modified_date: Date;
//     is_deleted: boolean;
//     orderingNumber: number;
//     isActive: boolean;
//     page: Page;
//     dataTable: DataTable;
// }