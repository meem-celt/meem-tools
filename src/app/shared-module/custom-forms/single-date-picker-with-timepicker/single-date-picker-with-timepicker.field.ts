import { InputFieldConfig } from '../../../_config/input-field.config';
import { BaseInputField } from '../base-input.field';

export class SingleDatePickerWithTimePickerField extends BaseInputField<string> {
  controlType = InputFieldConfig.singleDatePickerWithTimePicker;
  type: string;

  constructor(options: {} = {}) {
    super(options);
    this.type = options['type'] || '';
  }
}
