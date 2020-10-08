import { BaseInputField } from '../base-input-field';

export class MonthRangePickerField extends BaseInputField<string> {
  controlType = 'monthRangePicker';
  type: string;

  constructor(options: {} = {}) {
    super(options);
    this.type = options['type'] || '';
  }
}
