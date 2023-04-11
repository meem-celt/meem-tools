import { BaseInputField } from '../base-input.field';
import { InputFieldConfig } from  '../../../_config/input-field.config';


export class MultiSelectCheckBoxOptionField extends BaseInputField<string> {
  controlType = InputFieldConfig.multiSelectCheckboxOption;
  options: {key: string, value: string}[] = [];
  maxCheckable: number = 1000;

  constructor(options: {} = {}) {
    super(options);
    this.options = options['maxCheckable'];
    this.options = options['options'];
  }

}
