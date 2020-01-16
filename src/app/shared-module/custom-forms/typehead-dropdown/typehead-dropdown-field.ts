import { BaseInputField } from '../base-input-field';


export class TypeheadDropdownField extends BaseInputField<string> {
  controlType = 'dropdown';
  options: {key: string, value: string}[] = [];

  constructor(options: {} = {}) {
    super(options);
    this.options = options['options'] || [];
  }
}
