import { BaseInputField } from '../base-input-field';

export class BooleanCheckboxField extends BaseInputField<string> {
  controlType = 'booleanCheckbox';
  type: string;

  constructor(options: {} = {}) {
    super(options);
    this.type = options['type'] || '';
  }
}