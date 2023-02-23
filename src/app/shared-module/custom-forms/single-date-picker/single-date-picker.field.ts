import { InputFieldConfig } from '../../../_config/input-field.config';
import { BaseInputField } from '../base-input.field';

export class SingleDatePickerField extends BaseInputField<string> {
  controlType = InputFieldConfig.singleDatePicker;
  type: string;

  constructor(options: {} = {}) {
    super(options);
    this.type = options['type'] || '';
  }
}
