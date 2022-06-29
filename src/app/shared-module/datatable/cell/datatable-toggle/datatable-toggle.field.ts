import { InputFieldConfig } from '../../../_config/input-field.config';
import { BaseInputField } from '../../../custom-forms/base-input-field';

export class DatatableToggleField extends BaseInputField<string> {
  controlType = InputFieldConfig.datatableToggle;
  type: string;

  constructor(options: {} = {}) {
    super(options);
    this.type = options['type'] || '';
  }
}