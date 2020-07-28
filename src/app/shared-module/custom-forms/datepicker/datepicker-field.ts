import { BaseInputField } from '../base-input-field';

export class ComboDatepickerField extends BaseInputField<string> {
  controlType = 'comboDatepicker';
  type: string;

  constructor(options: {} = {}) {
    super(options);
    this.type = options['type'] || '';
  }
}
