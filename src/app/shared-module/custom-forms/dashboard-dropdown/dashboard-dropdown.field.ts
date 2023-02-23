import { BaseInputField } from '../base-input.field';
import { InputFieldConfig } from '../../../_config/input-field.config';


export class DashboardDropdownField extends BaseInputField<string> {
  controlType = InputFieldConfig.dashboardDropdown;
  options: {key: string, value: string}[] = [];

  constructor(options: {} = {}) {
    super(options);
    this.options = options['options'] || [];
  }
}
