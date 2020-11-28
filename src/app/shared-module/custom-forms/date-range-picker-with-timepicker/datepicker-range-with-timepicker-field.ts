import { BaseInputField } from '../base-input-field';

export class DatePickerRangeWithTimepickerField extends BaseInputField<string> {
  controlType = 'datepickerRangeWithTimepicker';
  type: string;

  constructor(options: {} = {}) {
    super(options);
    this.type = options['type'] || '';
  }
}
