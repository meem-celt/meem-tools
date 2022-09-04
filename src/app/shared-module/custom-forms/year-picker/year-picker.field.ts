import { BaseInputField } from '../base-input.field';

export class YearPickerField extends BaseInputField<string> {
  controlType = 'yearPicker';
  type: string;

  constructor(options: {} = {}) {
    super(options);
    this.type = options['type'] || '';
  }
}
