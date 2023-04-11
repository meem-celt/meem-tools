import { BaseInputField } from '../base-input.field';

export class YearRangePickerField extends BaseInputField<string> {
  controlType = 'yearRangePicker';
  type: string;

  constructor(options: {} = {}) {
    super(options);
    this.type = options['type'] || '';
  }
}
