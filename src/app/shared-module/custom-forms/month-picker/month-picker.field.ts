import { BaseInputField } from '../base-input.field';

export class MonthPickerField extends BaseInputField<string> {
  controlType = 'monthPicker';
  type: string;

  constructor(options: {} = {}) {
    super(options);
    this.type = options['type'] || '';
  }
}
