import { BaseInputField } from '../base-input-field';


export class MultiSelectCheckboxDropdownField extends BaseInputField<string> {
  controlType = 'multiSelectCheckboxDropdown';
  options: {key: string, value: string}[] = [];

  constructor(options: {} = {}) {
    super(options);
    this.options = options['options'] || [];
  }
}
