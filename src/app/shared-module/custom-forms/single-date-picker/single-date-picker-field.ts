import { BaseInputField } from '../base-input-field';

export class SingleDatePickerField extends BaseInputField<string> {
  controlType = 'singleDatePicker';
  type: string;

  constructor(options: {} = {}) {
    super(options);
    this.type = options['type'] || '';
  }
}
