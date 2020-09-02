import { BaseInputField } from '../base-input-field';
import { InputFieldConfig } from  '../../_config/input-field.config';


export class MultiSelectCheckboxDropdownSmallField extends BaseInputField<string> {
  controlType = InputFieldConfig.multiSelectCheckboxDropdownSmall;
  options: {key: string, value: string}[] = [];
  maxCheckable: number = 1000;

  constructor(options: {} = {}) {
    super(options);
    this.options = options['maxCheckable'];
    this.options = options['options'];
  }
}
