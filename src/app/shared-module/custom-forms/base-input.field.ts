export class BaseInputField<T> {
  id: number;
  value: T;
  key: string;
  showLabel: boolean;
  label: string;
  required: boolean;
  order: number;
  orderingNumber: number;
  controlType: string;
  placeHolder: string;
  url: String;
  queryOperator: String;
  metaData: JSON;
  disabled: boolean;
  showIsOptional: boolean;
  showIsRequired: boolean;
  errorLabel: string;
  minLength: number;
  maxLength: number;
  regex: string;
  isDisabledOnUpdate: boolean;
  custome_display_key: String;
  formURL: String;
  isDynamic: boolean;

  constructor(options: {
    id?: number,
    value?: T,
    key?: string,
    showLabel?: boolean,
    label?: string,
    required?: boolean,
    order?: number,
    orderingNumber?: number,
    controlType?: string,
    placeHolder?: string,
    url?: String,
    queryOperator?: String,
    metaData?: JSON,
    disabled?: boolean,
    showIsOptional?: boolean,
    showIsRequired?: boolean,
    errorLabel?: string,
    minLength?: number,
    maxLength?: number,
    regex?: string,
    isDisabledOnUpdate?: boolean,
    custome_display_key?: String,
    formURL?: String,
    isDynamic?: boolean
  } = {}) {
    this.id = options.id;
    this.value = options.value;
    this.key = options.key || '';
    this.label = options.label || '';
    this.showLabel = options.showLabel;
    this.required = !!options.required;
    this.order = options.order === undefined ? 1 : options.order;
    this.orderingNumber = options.orderingNumber === undefined ? 1 : options.orderingNumber;
    this.controlType = options.controlType || '';
    this.placeHolder = options.placeHolder || '';
    this.url = options.url || '';
    this.queryOperator = options.queryOperator || '';
    this.metaData = options.metaData || JSON;
    this.disabled = options.disabled || false;
    this.showIsOptional = options.showIsOptional || false;
    this.showIsRequired = options.showIsRequired || false;
    this.errorLabel = options.errorLabel || '';
    this.minLength = options.minLength || 0;
    this.maxLength = options.maxLength || 0;
    this.regex = options.regex || '';
    this.isDisabledOnUpdate = options.isDisabledOnUpdate || false;
    this.custome_display_key = options.custome_display_key || '';
    this.formURL = options.formURL || '';
    this.isDynamic = options.isDynamic || false;
  }
}
