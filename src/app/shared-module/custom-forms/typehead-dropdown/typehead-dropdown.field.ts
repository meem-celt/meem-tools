import { BaseInputField } from '../base-input.field';
import { InputFieldConfig } from '../../../_config/input-field.config';


export class TypeheadDropdownField extends BaseInputField<string> {
  controlType = InputFieldConfig.typeheadDropdown;
  options: {key: string, value: string}[] = [];

  constructor(options: {} = {}) {
    super(options);
    this.options = options['options'] || [];
  }
}
