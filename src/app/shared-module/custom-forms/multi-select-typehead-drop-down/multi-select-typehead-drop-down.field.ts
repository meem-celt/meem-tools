import { InputFieldConfig } from '../../../_config/input-field.config';
import { BaseInputField } from '../base-input.field';


export class MultiSelectTypeheadDropdownField extends BaseInputField<string> {
  controlType = InputFieldConfig.multiSelectDropDown;
  options: {key: string, value: string}[] = [];

  constructor(options: {} = {}) {
    super(options);
    this.options = options['options'] || [];
  }
}
