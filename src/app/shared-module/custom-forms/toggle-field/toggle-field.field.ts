import { InputFieldConfig } from '../../../_config/input-field.config';
import { BaseInputField } from '../base-input.field';

export class ToggleField extends BaseInputField<string> {
  controlType = InputFieldConfig.toggle;
  type: string;

  constructor(options: {} = {}) {
    super(options);
    this.type = options['type'] || '';
  }
}
