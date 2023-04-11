import { InputFieldConfig } from '../../../_config/input-field.config';
import { BaseInputField } from '../base-input.field';

export class MultiInputFieldsField extends BaseInputField<string> {
  controlType = InputFieldConfig.multiInputFields;
  type: string;

  constructor(options: {} = {}) {
    super(options);
    this.type = options['type'] || '';
  }
}
