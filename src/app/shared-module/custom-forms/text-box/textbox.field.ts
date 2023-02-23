import { InputFieldConfig } from '../../../_config/input-field.config';
import { BaseInputField } from '../base-input.field';

export class TextboxField extends BaseInputField<string> {
  controlType = InputFieldConfig.textbox;
  type: string;

  constructor(options: {} = {}) {
    super(options);
    this.type = options['type'] || '';
  }
}
