import { InputFieldConfig } from 'src/app/_config/input-field.config';
import { BaseInputField } from '../base-input.field';

export class MultiDatepickerField extends BaseInputField<string> {
  controlType = InputFieldConfig.multiDatepicker;
  type: string;

  constructor(options: {} = {}) {
    super(options);
    this.type = options['type'] || '';
  }
}
