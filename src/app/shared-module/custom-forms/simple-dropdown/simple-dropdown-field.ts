import { BaseInputField } from '../base-input-field';


export class SimpleDropdownField extends BaseInputField<string> {
  controlType = 'simpleDropDown';
  options: {key: string, value: string}[] = [];

  constructor(options: {} = {}) {
    super(options);
    this.options = options['options'] || [];
  }
}
