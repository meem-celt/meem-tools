import { BaseInputField } from '../base-input-field';


export class TypeheadDropdownField extends BaseInputField<string> {
  controlType = 'typeheadDropdown';
  options: {key: string, value: string}[] = [];

  constructor(options: {} = {}) {
    super(options);
    this.options = options['options'] || [];
  }
}
