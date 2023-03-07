import { BaseInputField } from '../base-input.field';
import { InputFieldConfig } from '../../../_config/input-field.config';


export class MultiSelectCheckboxDropdownField extends BaseInputField<string> {
  controlType = InputFieldConfig.multiSelectCheckboxDropdown;
  options: {key: string, value: string}[] = [];

  constructor(options: {} = {}) {
    super(options);
    this.options = options['options'] || [];
  }
}
