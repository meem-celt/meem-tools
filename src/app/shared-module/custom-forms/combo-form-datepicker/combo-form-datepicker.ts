import { BaseInputField } from '../base-input-field';

export class ComboFormDatepickerField extends BaseInputField<string> {
  controlType = 'comboFormDatepicker';
  type: string;

  constructor(options: {} = {}) {
    super(options);
    this.type = options['type'] || '';
  }
}