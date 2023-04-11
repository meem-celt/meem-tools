import { BaseInputField } from '../base-input.field';
import { InputFieldConfig } from '../../../_config/input-field.config';


export class MultiSelectCheckboxDropdownTogglableField extends BaseInputField<string> {
  controlType = InputFieldConfig.multiSelectCheckboxDropdownTogglable;
  options: {key: string, value: string}[] = [];

  constructor(options: {} = {}) {
    super(options);
    this.options = options['options'] || [];
  }
}
