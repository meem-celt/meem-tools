import { BaseInputField } from '../../shared-module/custom-forms/base-input-field';
import { InputFieldConfig } from  '../../shared-module/_config/input-field.config';


export class MultiSelectCheckboxDropdownSmallField extends BaseInputField<string> {
  controlType = InputFieldConfig.multiSelectCheckboxDropdownSmall;
  options: {key: string, value: string}[] = [];
  maxCheckAble: number = 1000;
  metaData: any;
  constructor(options: {} = {}) {
    super(options);
    this.maxCheckAble = options['maxCheckAble'];
    this.options = options['options'];
    this.metaData = options['metaData'];
  }
}
