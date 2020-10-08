export class BaseInputField<T> {
  value: T;
  key: string;
  showLabel: boolean;
  label: string;
  required: boolean;
  order: number;
  controlType: string;
  placeHolder: string;
  url: String;
  queryOperator: String;
  metaData: JSON;
  disabled: boolean;
  showIsOptional: boolean;
  showIsRequired: boolean;

  constructor(options: {
    value?: T,
    key?: string,
    showLabel?: boolean,
    label?: string,
    required?: boolean,
    order?: number,
    controlType?: string,
    placeHolder?: string,
    url?: String,
    queryOperator?: String,
    metaData?: JSON,
    disabled?: boolean,
    showIsOptional?: boolean
    showIsRequired?: boolean
  } = {}) {
    this.value = options.value;
    this.key = options.key || '';
    this.label = options.label || '';
    this.showLabel = options.showLabel;
    this.required = !!options.required;
    this.order = options.order === undefined ? 1 : options.order;
    this.controlType = options.controlType || '';
    this.placeHolder = options.placeHolder || '';
    this.url = options.url || '';
    this.queryOperator = options.queryOperator || '';
    this.metaData = options.metaData || JSON;
    this.disabled = options.disabled || false;
    this.showIsOptional = options.showIsOptional || false;
    this.showIsRequired = options.showIsRequired || false;
  }
}