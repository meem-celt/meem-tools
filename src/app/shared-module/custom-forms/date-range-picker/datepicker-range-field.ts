import { BaseInputField } from '../base-input-field';

export class DatePickerRangeField extends BaseInputField<string> {
  controlType = 'datepickerRange';
  type: string;

  constructor(options: {} = {}) {
    super(options);
    this.type = options['type'] || '';
  }
}
